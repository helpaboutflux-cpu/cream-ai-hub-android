/* ============================================================
   Soft Hub · Web Launcher — LK 계정 동기화 (web-launcher-sync.js)
   ------------------------------------------------------------
   Web Launcher 의 배포 기록(내 프로젝트)과 설정을 LK 계정에 묶는다.

   · 저장 위치 : soft-hub Supabase `user_sync_data` 한 줄
       key  launcher:projects     { v, projects, deleted, settings, updatedAt, deviceId }
       key  launcher:settings     { v, statsCollect, updatedAt, deviceId }
     로그인 세션은 lemon-cloud.js 가 관리한다(이 파일은 토큰을 직접 다루지 않는다).
   · 로그인 상태 : 저장·수정·삭제 때 자동으로 계정과 맞춘다.
       push 전에 원격을 한 번 읽어 합치므로 다른 기기에서 추가한 항목을 덮어쓰지 않는다.
       (2.5초 디바운스 + 최소 15초 간격)
   · 비로그인 상태 : 아무 것도 하지 않는다 — 이 기기의 저장(flux_unified_projects)은 그대로.
   · 처음 열 때 : 로그인 상태면 원격과 합쳐 이 기기에도 채운다(복원과 같은 결과).
   · 지운 항목 : `launcher_deleted_v1` 에 시각을 남겨 다른 기기의 옛 목록을 되살리지 않는다.
   · 배포한 HTML 원본(launcher_src_*)은 여기로 올리지 않는다(용량).
       그 원본은 이 기기와 Google Drive 개인 백업(lemon-gdrive.js)이 맡는다.

   화면: Web Launcher 안의 [LK 계정 동기화] 카드 (#launcherSyncCard)
     - 로그인 전 : "이 기기에만 저장" + LK 로그인 이동
     - 로그인 후 : 계정 표시 + 마지막 동기화 시각 + 지금 동기화 · 계정 설정
     팝업(모달·alert·confirm)을 쓰지 않는다. 안내는 카드 안 인라인 문장으로만.
   ============================================================ */
(function () {
  'use strict';

  if (window.WebLauncherSync && window.WebLauncherSync.__v) return;

  var K_LOCAL = 'flux_unified_projects';     /* index.html 이 쓰는 프로젝트 목록 키 */
  var K_LEGACY = 'web_launcher_sites';       /* 예전 웹런처 사이트 키(마이그레이션용) */
  var K_DELETED = 'launcher_deleted_v1';     /* { id: 삭제시각(ms) } — 이 기기 + 계정 공유 */
  var K_META = 'launcher_sync_meta_v1';      /* { lastAt, remoteAt } — 이 기기에만 */
  var K_STATS = 'launcher_stats_collect';    /* 배포 시 통계 수집 on/off */
  var K_ROW_PROJECTS = 'launcher:projects';
  var K_ROW_SETTINGS = 'launcher:settings';
  var TABLE = 'user_sync_data';

  var PUSH_DEBOUNCE = 2500;
  var MIN_GAP = 15000;            /* 자동 동기화 최소 간격 */
  var MAX_ITEMS = 400;            /* 계정에 보관하는 최대 프로젝트 수 */
  var TOMB_TTL = 90 * 86400000;   /* 삭제 표시는 90일만 남긴다 */
  var USER_MSG_CLEAR = 6000;

  var state = {
    ready: false,
    signedIn: false,
    email: '',
    name: '',
    syncing: false,
    applying: false,
    pending: false,
    lastAt: 0,
    error: '',
    notice: '',
    codeNote: false
  };
  var listeners = [];
  var timer = null, lastRun = 0, running = null, msgTimer = null;
  var wrappedSetter = false;

  /* ---------------- 작은 도구 ---------------- */
  function readJSON(key, fb) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fb;
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fb : v;
    } catch (e) { return fb; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function storeRaw(key, fb) {
    try {
      if (window.Lemon && Lemon.store && Lemon.store.raw) return Lemon.store.raw(key, fb);
      return localStorage.getItem(key);
    } catch (e) { return fb; }
  }
  function storeRawSet(key, text) {
    try {
      if (window.Lemon && Lemon.store && Lemon.store.rawSet) return Lemon.store.rawSet(key, text);
      localStorage.setItem(key, text);
      return true;
    } catch (e) { return false; }
  }
  function storeRemove(key) {
    try {
      if (window.Lemon && Lemon.store && Lemon.store.remove) return Lemon.store.remove(key);
      localStorage.removeItem(key);
      return true;
    } catch (e) { return false; }
  }
  function lc() { return window.LemonCloud || null; }
  function nowISO() { return new Date().toISOString(); }
  function nowMs() { return Date.now(); }

  function tsOf(p) {
    if (!p || typeof p !== 'object') return 0;
    var t = Date.parse(p.updatedAt || p.modifiedAt || p.createdAt || '') || 0;
    return t;
  }
  function deviceId() {
    try {
      var c = lc();
      if (c && c.getDeviceId) return String(c.getDeviceId() || '');
    } catch (e) { }
    return '';
  }
  function hhmm(ms) {
    try {
      var d = new Date(Number(ms));
      if (!isFinite(d.getTime())) return '';
      var h = String(d.getHours()), m = String(d.getMinutes());
      return (h.length < 2 ? '0' + h : h) + ':' + (m.length < 2 ? '0' + m : m);
    } catch (e) { return ''; }
  }
  function dayLabel(ms) {
    try {
      var d = new Date(Number(ms)), n = new Date();
      if (d.toDateString() === n.toDateString()) return hhmm(ms);
      return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hhmm(ms);
    } catch (e) { return ''; }
  }

  function emit() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](publicState()); } catch (e) { }
    }
    render();
  }
  function publicState() {
    return {
      signedIn: state.signedIn, email: state.email, name: state.name,
      syncing: state.syncing, pending: state.pending,
      lastAt: state.lastAt, error: state.error, notice: state.notice
    };
  }

  /* ---------------- 프로젝트 목록 읽기·쓰기 ---------------- */
  function localProjects() {
    try {
      if (typeof window.getStoredUnifiedProjects === 'function') {
        var list = window.getStoredUnifiedProjects();
        return Array.isArray(list) ? list : [];
      }
    } catch (e) { }
    var v = null;
    try { v = window.Lemon && Lemon.store ? Lemon.store.get(K_LOCAL, null) : readJSON(K_LOCAL, null); } catch (e) { v = null; }
    return Array.isArray(v) ? v : [];
  }

  function writeLocalProjects(list) {
    state.applying = true;
    try {
      if (typeof window.setStoredUnifiedProjects === 'function') {
        window.setStoredUnifiedProjects(list);
      } else {
        writeJSON(K_LOCAL, list);
      }
    } catch (e) { }
    state.applying = false;
    refreshViews();
  }

  function refreshViews() {
    try { if (typeof window.renderUnifiedProjects === 'function') window.renderUnifiedProjects(); } catch (e) { }
    try { if (typeof window.renderLauncherRecentList === 'function') window.renderLauncherRecentList(); } catch (e) { }
    try { if (typeof window.updateProjectCountBadges === 'function') window.updateProjectCountBadges(); } catch (e) { }
    try { if (typeof window.renderHomeRecentProjects === 'function') window.renderHomeRecentProjects(); } catch (e) { }
  }

  /* ---------------- 삭제 표시 ---------------- */
  function tombs() {
    var t = readJSON(K_DELETED, {});
    return (t && typeof t === 'object' && !Array.isArray(t)) ? t : {};
  }
  function saveTombs(t) {
    var cut = nowMs() - TOMB_TTL;
    var out = {};
    Object.keys(t || {}).forEach(function (id) {
      var v = Number(t[id]) || 0;
      if (v > cut) out[id] = v;
    });
    writeJSON(K_DELETED, out);
    return out;
  }
  /* 저장된 목록에서 사라진 id 를 삭제로 기록한다(다른 기기의 옛 목록이 되살리지 않게). */
  function noteRemoved(prev, next) {
    var keep = {};
    (next || []).forEach(function (p) { if (p && p.id) keep[p.id] = 1; });
    var t = tombs(), changed = false, at = nowMs();
    (prev || []).forEach(function (p) {
      if (!p || !p.id || keep[p.id]) return;
      t[p.id] = at;
      changed = true;
    });
    if (changed) saveTombs(t);
    return changed;
  }

  /* ---------------- 합치기 ---------------- */
  /* 규칙
     · 같은 id 는 더 최근에 손댄 쪽(createdAt·updatedAt)을 남긴다.
     · 삭제 표시가 항목 시각보다 나중이면 그 항목은 다시 넣지 않는다.
     · 결과는 최근 순. 계정에는 MAX_ITEMS 까지만 둔다. */
  function mergeLists(local, remote, tomb) {
    var map = {}, order = [];
    function put(p, fromRemote) {
      if (!p || !p.id) return;
      var cur = map[p.id];
      if (!cur) {
        map[p.id] = { p: p, remote: !!fromRemote };
        order.push(p.id);
        return;
      }
      var a = tsOf(cur.p), b = tsOf(p);
      if (b > a) { map[p.id] = { p: p, remote: !!fromRemote }; }
      else if (b === a && fromRemote && !cur.remote) { /* 같으면 이 기기 것을 유지 */ }
    }
    (local || []).forEach(function (p) { put(p, false); });
    (remote || []).forEach(function (p) { put(p, true); });

    var out = [];
    order.forEach(function (id) {
      var rec = map[id];
      if (!rec) return;
      var p = rec.p;
      var delAt = Number(tomb && tomb[id]) || 0;
      if (delAt && delAt >= tsOf(p)) return;   /* 지운 뒤 다시 만든 항목은 남는다 */
      out.push(p);
    });
    out.sort(function (a, b) { return tsOf(b) - tsOf(a); });
    return out.slice(0, MAX_ITEMS);
  }

  function signature(list) {
    return (list || []).map(function (p) {
      return String((p && p.id) || '') + ':' + tsOf(p);
    }).sort().join('|');
  }

  /* ---------------- 설정 ---------------- */
  function localStats() {
    var v = storeRaw(K_STATS, null);
    if (v === '0' || v === 'false') return false;
    if (v === '1' || v === 'true') return true;
    return null;   /* 아직 고르지 않음 */
  }
  function applyRemoteStats(on) {
    if (typeof on !== 'boolean') return false;
    if (localStats() !== null) return false;   /* 이 기기에서 고른 값이 있으면 건드리지 않는다 */
    storeRawSet(K_STATS, on ? '1' : '0');
    try { if (typeof window.applyStatsToggleUI === 'function') window.applyStatsToggleUI(); } catch (e) { }
    return true;
  }

  /* ---------------- 서버 ---------------- */
  function friendly(err) {
    var code = err && err.status;
    var msg = String((err && err.message) || '');
    if (code === 401 || code === 403) return 'LK 로그인이 만료되었습니다. 다시 로그인하면 이어서 동기화합니다.';
    if (code === 0 || /timeout|network|fetch/i.test(msg)) return '동기화 서버에 연결하지 못했습니다. 잠시 뒤 다시 시도합니다.';
    if (code === 404 || /does not exist|schema/i.test(msg)) return '계정 동기화 저장소를 아직 쓰지 못합니다. 계정 설정에서 로그인 상태를 확인해 주세요.';
    if (code === 413) return '계정에 담기에는 목록이 너무 큽니다. 오래된 배포 기록을 정리한 뒤 다시 시도해 주세요.';
    return '동기화하지 못했습니다. ' + (msg || '잠시 뒤 다시 시도합니다.');
  }

  function userOf() {
    try { return lc() ? lc().sessionUser() : null; } catch (e) { return null; }
  }
  function displayName(u) {
    var m = (u && u.user_metadata && typeof u.user_metadata === 'object') ? u.user_metadata : {};
    var keys = ['full_name', 'name', 'display_name', 'nickname'];
    for (var i = 0; i < keys.length; i++) {
      var v = m[keys[i]];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    var mail = String((u && u.email) || '');
    return mail.indexOf('@') > 0 ? mail.split('@')[0] : '';
  }

  function fetchRow(key) {
    var c = lc();
    if (!c || !c.tableGet) return Promise.resolve(null);
    return c.tableGet(TABLE, '?select=value,updated_at&key=eq.' + encodeURIComponent(key))
      .then(function (rows) {
        var row = Array.isArray(rows) ? rows[0] : null;
        return row || null;
      });
  }

  function putRow(key, value) {
    var c = lc();
    var u = userOf();
    if (!c || !c.tableUpsert || !u || !u.id) return Promise.reject(new Error('login-required'));
    return c.tableUpsert(TABLE, [{
      user_id: u.id,
      key: key,
      value: value,
      updated_at: nowISO()
    }], 'user_id,key');
  }

  function settingsPayload() {
    return { v: 1, statsCollect: localStats(), updatedAt: nowISO(), deviceId: deviceId() };
  }

  /* ---------------- 동기화 ---------------- */
  /* 로그인 상태에서만 돈다. pull → merge → (다르면) push. */
  function syncNow(opts) {
    opts = opts || {};
    if (running && !opts.force) return running;
    var c = lc();
    var u = userOf();
    if (!c || !u || !u.id) {
      state.syncing = false;
      state.pending = false;
      emit();
      return Promise.resolve({ ok: false, reason: 'signed-out' });
    }
    state.syncing = true;
    state.error = '';
    state.pending = false;
    emit();

    var local = localProjects();
    var tomb = saveTombs(tombs());
    lastRun = nowMs();

    running = fetchRow(K_ROW_PROJECTS)
      .catch(function () { return null; })   /* 표·네트워크 문제는 push 단계에서 안내한다 */
      .then(function (row) {
        var remoteVal = (row && row.value && typeof row.value === 'object') ? row.value : null;
        var remoteList = remoteVal && Array.isArray(remoteVal.projects) ? remoteVal.projects : [];
        var remoteTomb = (remoteVal && remoteVal.deleted && typeof remoteVal.deleted === 'object') ? remoteVal.deleted : {};
        var mergedTomb = saveTombs(Object.assign({}, remoteTomb, tomb));
        var merged = mergeLists(local, remoteList, mergedTomb);
        var remoteAt = Date.parse((row && row.updated_at) || '') || 0;

        if (remoteVal && remoteVal.settings) applyRemoteStats(remoteVal.settings.statsCollect);

        var changedLocal = signature(merged) !== signature(local);
        if (changedLocal) writeLocalProjects(merged);

        var needPush = !remoteVal ||
          signature(merged) !== signature(remoteList) ||
          Object.keys(mergedTomb).length !== Object.keys(remoteTomb).length;

        /* 계정에도 이 기기에도 아무것도 없으면 빈 줄을 만들지 않는다. */
        if (!remoteVal && !merged.length && !Object.keys(mergedTomb).length) {
          return { ok: true, wrote: false };
        }

        if (!needPush) {
          state.lastAt = remoteAt || state.lastAt || nowMs();
          saveMeta(state.lastAt);
          return { ok: true, wrote: false };
        }

        var payload = {
          v: 1,
          projects: merged,
          deleted: mergedTomb,
          settings: settingsPayload(),
          updatedAt: nowISO(),
          deviceId: deviceId()
        };
        return putRow(K_ROW_PROJECTS, payload)
          .then(function () {
            return putRow(K_ROW_SETTINGS, payload.settings).catch(function () { return null; });
          })
          .then(function () {
            state.lastAt = nowMs();
            saveMeta(state.lastAt);
            return { ok: true, wrote: true, count: merged.length };
          });
      })
      .then(function (res) {
        state.syncing = false;
        state.error = '';
        emit();
        running = null;
        return res;
      }, function (err) {
        state.syncing = false;
        state.error = friendly(err);
        emit();
        running = null;
        return { ok: false, error: state.error };
      });
    return running;
  }
  function saveMeta(ts) {
    writeJSON(K_META, { lastAt: Number(ts) || 0, at: nowMs() });
  }
  function loadMeta() {
    var m = readJSON(K_META, null);
    state.lastAt = (m && Number(m.lastAt)) || 0;
  }

  function schedule() {
    if (state.applying) return;
    var u = userOf();
    if (!u || !u.id) return;         /* 비로그인: 로컬 저장만 */
    state.pending = true;
    emit();
    if (timer) clearTimeout(timer);
    var wait = Math.max(PUSH_DEBOUNCE, MIN_GAP - (nowMs() - lastRun));
    timer = setTimeout(function () {
      timer = null;
      syncNow();
    }, wait);
  }

  /* ---------------- 저장 경로 연결 ---------------- */
  /* index.html 의 setStoredUnifiedProjects 는 프로젝트 목록을 쓰는 유일한 통로다.
     (배포 완료 · 단축 링크 갱신 · 삭제 · 기록 지우기 모두 이 함수를 지난다) */
  function hookSetter() {
    if (wrappedSetter) return;
    var orig = window.setStoredUnifiedProjects;
    if (typeof orig !== 'function') return;
    wrappedSetter = true;
    window.setStoredUnifiedProjects = function (list) {
      var prev = null;
      try { prev = localProjects(); } catch (e) { prev = null; }
      var out = orig.apply(window, arguments);
      if (!state.applying) {
        try { if (noteRemoved(prev, list)) { /* 삭제 표시가 늘었다 */ } } catch (e) { }
        schedule();
      }
      return out;
    };
  }

  /* ---------------- 화면 ---------------- */
  function cardEl(id) { return document.getElementById(id); }

  function render() {
    var card = cardEl('launcherSyncCard');
    if (!card) return;
    var dot = cardEl('launcherSyncDot');
    var title = cardEl('launcherSyncTitle');
    var who = cardEl('launcherSyncWho');
    var meta = cardEl('launcherSyncMeta');
    var loginBtn = cardEl('launcherSyncLoginBtn');
    var nowBtn = cardEl('launcherSyncNowBtn');
    var setLink = cardEl('launcherSyncSettingsLink');
    var msg = cardEl('launcherSyncMsg');

    var tone = '#d4d4d4';
    var label = '이 기기에만 저장';
    var whoText = '';
    var metaText = 'LK 계정으로 로그인하면 배포 기록이 계정에 함께 저장됩니다';

    if (state.signedIn) {
      tone = state.error ? '#f59e0b' : '#10b981';
      label = state.error ? 'LK 계정 동기화 확인 필요' : 'LK 계정에 저장';
      whoText = state.name || state.email || 'LK 계정';
      if (state.syncing) metaText = '동기화 중';
      else if (state.error) metaText = '잠시 뒤 다시 시도합니다';
      else if (state.pending) metaText = '변경 내용 저장 대기';
      else if (state.lastAt) metaText = '마지막 동기화 ' + dayLabel(state.lastAt);
      else metaText = '아직 계정과 맞춘 기록이 없습니다';
    }

    if (dot) dot.style.background = tone;
    if (title) title.textContent = label;
    if (who) { who.textContent = whoText; who.className = whoText ? 'text-[11px] text-neutral-600 dark:text-neutral-400 truncate max-w-[180px]' : 'hidden'; }
    if (meta) meta.textContent = metaText;
    if (loginBtn) loginBtn.className = state.signedIn ? 'hidden' : (loginBtn.getAttribute('data-on') || '');
    if (nowBtn) nowBtn.className = state.signedIn ? (nowBtn.getAttribute('data-on') || '') : 'hidden';
    if (setLink) setLink.className = state.signedIn ? (setLink.getAttribute('data-on') || '') : 'hidden';

    if (msg) {
      var text = state.error || state.notice || '';
      if (text) {
        msg.textContent = text;
        msg.className = 'pt-2 text-[11px] leading-relaxed ' +
          (state.error ? 'text-amber-700 dark:text-amber-300' : 'text-neutral-500 dark:text-neutral-400');
      } else {
        msg.textContent = '';
        msg.className = 'hidden';
      }
    }
    card.setAttribute('data-sync-state', state.signedIn ? (state.error ? 'warn' : 'on') : 'off');
  }

  function notice(text, ms) {
    state.notice = String(text || '');
    emit();
    if (msgTimer) clearTimeout(msgTimer);
    if (text) msgTimer = setTimeout(function () { state.notice = ''; emit(); }, ms || USER_MSG_CLEAR);
  }

  function loginHref() {
    var file = 'index.html';
    try {
      var name = String(location.pathname || '').split('/').pop() || 'index.html';
      if (/\.html$/i.test(name)) file = name;
    } catch (e) { }
    return 'auth.html?next=' + encodeURIComponent(file + '?tab=launcher');
  }

  function wireCard() {
    var nowBtn = cardEl('launcherSyncNowBtn');
    if (nowBtn && !nowBtn.__wired) {
      nowBtn.__wired = true;
      nowBtn.addEventListener('click', function () {
        if (nowBtn.disabled) return;
        nowBtn.disabled = true;
        syncNow({ force: false }).then(function (res) {
          nowBtn.disabled = false;
          if (res && res.ok) notice(res.wrote ? '계정과 맞췄습니다. 다른 기기에서도 같은 배포 기록이 보입니다.' : '이미 계정과 같은 상태입니다.', 4000);
        }, function () { nowBtn.disabled = false; });
      });
    }
  }

  /* 다른 화면(헤더 LK 계정 버튼)과 같은 동작 — 팝업 없이 이동한다. */
  window.openLauncherLkLogin = function () {
    location.href = loginHref();
  };
  window.syncLauncherNow = function () {
    var btn = cardEl('launcherSyncNowBtn');
    if (btn) btn.click();
    else syncNow();
  };

  /* ---------------- 상태 맞추기 ---------------- */
  function syncAuthState() {
    var u = userOf();
    var was = state.signedIn;
    state.signedIn = !!(u && u.id);
    state.email = String((u && u.email) || '');
    state.name = displayName(u);
    if (!state.signedIn) {
      state.error = '';
      state.pending = false;
    }
    emit();
    return { was: was, now: state.signedIn };
  }

  function boot() {
    hookSetter();
    wireCard();
    loadMeta();
    var c = lc();
    var ready = (c && c.init) ? c.init() : Promise.resolve();
    Promise.resolve(ready).then(function () {
      state.ready = true;
      var s = syncAuthState();
      if (s.now) syncNow();
    }, function () {
      state.ready = true;
      syncAuthState();
    });
  }

  try {
    window.addEventListener('lemoncloud:signed-in', function () {
      var s = syncAuthState();
      if (s.now) syncNow();
    });
    window.addEventListener('lemoncloud:signed-out', function () {
      syncAuthState();
      notice('로그아웃했습니다. 이 기기에 저장된 목록은 그대로 남습니다.', 5000);
    });
    window.addEventListener('lemoncloud:session-revoked', function () {
      syncAuthState();
      notice('다른 기기에서 로그아웃되어 계정 동기화를 멈췄습니다.', 6000);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        if (state.pending && timer) { clearTimeout(timer); timer = null; syncNow(); }
      } else {
        syncAuthState();
      }
    });
  } catch (e) { }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.WebLauncherSync = {
    __v: 1,
    state: publicState,
    on: function (fn) { if (typeof fn === 'function') listeners.push(fn); return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; },
    syncNow: function () { return syncNow({}); },
    pull: function () { return syncNow({}); },
    schedule: schedule,
    loginHref: loginHref,
    rows: { projects: K_ROW_PROJECTS, settings: K_ROW_SETTINGS }
  };
})();
