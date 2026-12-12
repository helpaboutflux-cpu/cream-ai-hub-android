/* ============================================================
   Lemon Clip · 크리미 브라우저 연동 (clip-creamy.js)
   ------------------------------------------------------------
   Lemon Clip 화면에서 Creamy Browser 의 북마크 · 방문기록 · Bag 을
   읽어 보여 주고, 필요한 항목만 스크랩으로 담게 한다.

   · 로그인   : LK 계정(lemon-cloud.js) 세션이 있어야 읽는다.
                비로그인이면 화면 안쪽 인라인 안내만 띄운다(모달 없음).
   · Drive    : PC 크리미 브라우저가 내 드라이브의
                  Soft Hub Backup/creamy-browser-sync.json
                에 병합해 둔 { bookmarks, history } 를 읽는다.
                토큰은 이 출처의 기존 LemonGDrive 연결(lemon_gdrive_token_v1) 또는
                LK Google 로그인이 함께 받아 온 drive.file 토큰을 그대로 쓴다.
                (엔진을 새로 불러 자동 백업·복원을 돌리지 않는다 — 읽기만 한다)
   · 계정     : Supabase user_sync_data 의 'creamy…' 키(예: creamy:sync,
                creamy:bag)가 있으면 함께 읽는다. 값의 모양은 관대하게 받는다.
                  { bookmarks:[], history:[], bag:[] }  또는 항목 배열
   · 쓰기     : 없다. 이 파일은 읽기만 하고, '담기' 는 Lemon Clip 자신의
                IndexedDB(lemon_clip_v1)에 스크랩을 만드는 일만 한다.
   · 화면     : #cv* 요소를 그리고, 담기는 opts.onImport 로 넘긴다.
   ============================================================ */
(function () {
  'use strict';

  if (window.LemonCreamy && window.LemonCreamy.__v) return;

  var DRIVE_API = 'https://www.googleapis.com/drive/v3/files';
  var FOLDER_NAME = 'Soft Hub Backup';
  var SYNC_FILE = 'creamy-browser-sync.json';
  var TOKEN_KEY = 'lemon_gdrive_token_v1';
  var TABLE = 'user_sync_data';
  var READ_TIMEOUT = 12000;

  var KIND_LABEL = { bookmark: '북마크', history: '방문기록', bag: 'Bag' };
  var BAG_TYPE_LABEL = { link: '링크', text: '글', image: '이미지', page: '페이지' };

  var ICON = {
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"></path></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 1.8"></path></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.3 11.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8z"></path><path d="M9 8V6.2a3 3 0 0 1 6 0V8"></path></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"></path><polyline points="21 3 21 9 15 9"></polyline></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19a4.5 4.5 0 0 0 .4-8.98A6 6 0 0 0 6.1 9.6 3.7 3.7 0 0 0 6.8 19z"></path></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2.4"></rect><path d="M8 10V7.6a4 4 0 0 1 8 0V10"></path></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.6-3.6"></path></svg>'
  };

  var hooks = { onImport: null, onCount: null };
  var S = {
    ready: false, signedIn: false, email: '', name: '',
    loading: false, loaded: false, at: 0,
    filter: 'all', q: '',
    items: [], sources: [],
    error: '', errorKind: '',
    driveTokenSrc: ''
  };
  var imported = {};
  var busy = false;

  /* ---------------- 작은 도구 ---------------- */
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
  }
  function normUrl(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    if (!/^https?:\/\//i.test(s)) {
      if (/^[\w-]+(\.[\w-]+)+/.test(s)) s = 'https://' + s;
      else return '';
    }
    try {
      var x = new URL(s);
      if (!x.hostname || x.hostname.indexOf('.') < 0) return '';
      return x.href;
    } catch (e) { return ''; }
  }
  function toast(m, t) {
    try { if (window.Lemon && Lemon.toast) { Lemon.toast(m, t || 'ok'); return; } } catch (e) { }
  }
  function stamp(ms) {
    ms = num(ms);
    if (!ms) return '';
    try {
      var d = new Date(ms), n = new Date();
      var hh = String(d.getHours()), mm = String(d.getMinutes());
      if (hh.length < 2) hh = '0' + hh;
      if (mm.length < 2) mm = '0' + mm;
      if (d.toDateString() === n.toDateString()) return hh + ':' + mm;
      return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hh + ':' + mm;
    } catch (e) { return ''; }
  }
  function nowLabel() {
    var d = new Date();
    var hh = String(d.getHours()), mm = String(d.getMinutes());
    if (hh.length < 2) hh = '0' + hh;
    if (mm.length < 2) mm = '0' + mm;
    return hh + ':' + mm;
  }
  function lc() { return window.LemonCloud || null; }
  function userOf() {
    try { var c = lc(); return c && c.sessionUser ? c.sessionUser() : null; } catch (e) { return null; }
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

  /* ---------------- 토큰 ---------------- */
  /* 이 출처에서 이미 연결된 Drive 토큰을 그대로 쓴다. 없으면 LK Google 로그인 토큰. */
  function driveToken() {
    var g = window.LemonGDrive;
    if (g && typeof g.accessToken === 'function') {
      try {
        var t = g.accessToken();
        if (t) return { token: t, src: 'drive-engine' };
      } catch (e) { }
    }
    try {
      var rec = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
      if (rec && rec.access_token) {
        var exp = num(rec.expires_at);
        if (!exp || exp - 60000 > Date.now()) return { token: rec.access_token, src: 'drive-link' };
      }
    } catch (e) { }
    try {
      var c = lc();
      var p = c && c.providerToken ? c.providerToken() : null;
      if (p && p.access_token) return { token: p.access_token, src: 'lk-google' };
    } catch (e) { }
    return null;
  }

  function gfetch(url, token) {
    var init = { method: 'GET', headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' };
    var ac = null, timer = null;
    if (typeof AbortController === 'function') {
      try { ac = new AbortController(); init.signal = ac.signal; } catch (e) { ac = null; }
    }
    timer = setTimeout(function () { if (ac) { try { ac.abort(); } catch (e) { } } }, READ_TIMEOUT);
    return fetch(url, init).then(function (r) {
      if (timer) { clearTimeout(timer); timer = null; }
      return r.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        if (!r.ok) {
          var err = new Error('HTTP ' + r.status);
          err.status = r.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    }, function (e) {
      if (timer) { clearTimeout(timer); timer = null; }
      var err = new Error('network');
      err.code = 'network';
      throw err;
    });
  }

  /* ---------------- Drive 읽기 ---------------- */
  function readDrive(token) {
    var q1 = "name = '" + FOLDER_NAME + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    var u1 = DRIVE_API + '?q=' + encodeURIComponent(q1) +
      '&fields=' + encodeURIComponent('files(id,name)') + '&pageSize=5&spaces=drive';
    return gfetch(u1, token).then(function (d) {
      var folder = (d && d.files && d.files[0]) || null;
      if (!folder || !folder.id) return { ok: true, empty: 'no-folder' };
      var q2 = "name = '" + SYNC_FILE + "' and '" + folder.id + "' in parents and trashed = false";
      var u2 = DRIVE_API + '?q=' + encodeURIComponent(q2) +
        '&fields=' + encodeURIComponent('files(id,name,size,modifiedTime)') + '&pageSize=5';
      return gfetch(u2, token).then(function (d2) {
        var file = (d2 && d2.files && d2.files[0]) || null;
        if (!file || !file.id) return { ok: true, empty: 'no-file' };
        return gfetch(DRIVE_API + '/' + encodeURIComponent(file.id) + '?alt=media', token)
          .then(function (data) {
            return { ok: true, data: data, file: file };
          });
      });
    });
  }

  function driveReason(err) {
    var st = num(err && err.status);
    if (st === 401) return 'drive-expired';
    if (st === 403) return 'drive-scope';
    if (st === 404) return 'drive-missing';
    if (st === 429) return 'drive-limit';
    if ((err && err.code) === 'network') return 'network';
    return 'drive-error';
  }

  /* ---------------- LK 계정 저장소 읽기 ---------------- */
  function readAccount() {
    var c = lc();
    if (!c || !c.init || !c.tableGet) return Promise.resolve({ ok: false, error: 'cloud-unavailable' });
    return c.init().then(function () {
      var u = userOf();
      if (!u || !u.id) return { ok: false, error: 'signed-out' };
      return c.tableGet(TABLE, '?select=key,value,updated_at&key=like.creamy*').then(function (rows) {
        return { ok: true, rows: Array.isArray(rows) ? rows : [] };
      });
    }).then(function (r) { return r; }, function (err) {
      var st = num(err && err.status);
      return { ok: false, error: st === 401 || st === 403 ? 'account-auth' : 'account-error' };
    });
  }

  function ingestValue(v, out) {
    if (!v) return;
    if (typeof v === 'string') {
      try { v = JSON.parse(v); } catch (e) { return; }
    }
    if (Array.isArray(v)) { v.forEach(function (x) { ingestValue(x, out); }); return; }
    if (typeof v !== 'object') return;
    if (Array.isArray(v.bookmarks)) out.bookmarks = out.bookmarks.concat(v.bookmarks);
    if (Array.isArray(v.history)) out.history = out.history.concat(v.history);
    if (Array.isArray(v.bag)) out.bag = out.bag.concat(v.bag);
    if (Array.isArray(v.bags)) out.bag = out.bag.concat(v.bags);
    if (Array.isArray(v.items)) v.items.forEach(function (x) { ingestValue(x, out); });
    var k = String(v.kind || v.category || '');
    if (k === 'bookmark') out.bookmarks.push(v);
    else if (k === 'history') out.history.push(v);
    else if (k === 'bag') out.bag.push(v);
  }

  function ingestRows(rows) {
    var out = { bookmarks: [], history: [], bag: [] };
    (rows || []).forEach(function (row) {
      if (!row) return;
      ingestValue(row.value, out);
    });
    return out;
  }

  /* ---------------- 항목 만들기 ---------------- */
  function newState() {
    return { map: {}, order: [] };
  }
  function putItem(st, item) {
    if (!item || !item.kind) return;
    var key = item.kind + '|' + (item.url ? item.url : 't:' + item.title.toLowerCase().slice(0, 120));
    var prev = st.map[key];
    if (!prev) {
      st.map[key] = item;
      st.order.push(key);
      return;
    }
    /* 같은 항목이 여러 출처에 있으면 더 최근 시각·더 긴 제목을 남긴다. */
    if (num(item.time) > num(prev.time)) prev.time = item.time;
    if (!prev.url && item.url) prev.url = item.url;
    if ((item.title || '').length > (prev.title || '').length) prev.title = item.title;
    if ((item.note || '').length > (prev.note || '').length) prev.note = item.note;
    if (prev.origin !== item.origin) prev.both = true;
  }

  function addBookmarks(st, list, origin) {
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      var url = normUrl(raw.url || raw.href || raw.link);
      if (!url) return;
      putItem(st, {
        kind: 'bookmark',
        url: url,
        title: String(raw.title || raw.name || hostOf(url)).trim().slice(0, 300),
        folder: String(raw.folder || raw.group || '').trim(),
        note: '',
        time: num(raw.ts || raw.time || raw.createdAt || raw.id),
        origin: origin
      });
    });
  }

  function addHistory(st, list, origin) {
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      var url = normUrl(raw.url || raw.href);
      if (!url) return;
      putItem(st, {
        kind: 'history',
        url: url,
        title: String(raw.title || hostOf(url)).trim().slice(0, 300),
        folder: '',
        note: '',
        time: num(raw.time || raw.ts || raw.visitedAt || raw.id),
        origin: origin
      });
    });
  }

  function addBag(st, list, origin) {
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      var url = normUrl(raw.url || raw.sourceUrl || raw.link || '');
      var title = String(raw.title || raw.name || '').trim();
      var note = String(raw.excerpt || raw.content || raw.text || raw.note || '').trim();
      if (!url && !title && !note) return;
      if (!title) title = url ? hostOf(url) : (note.slice(0, 60) || 'Bag 항목');
      putItem(st, {
        kind: 'bag',
        url: url,
        title: title.slice(0, 300),
        folder: '',
        note: note.slice(0, 320),
        bagType: String(raw.type || '').trim(),
        time: num(raw.timestamp || raw.date || raw.time || raw.ts || raw.id),
        origin: origin
      });
    });
  }

  function collectItems(driveData, accountData) {
    var st = newState();
    if (driveData && typeof driveData === 'object') {
      addBookmarks(st, driveData.bookmarks, 'drive');
      addHistory(st, driveData.history, 'drive');
      addBag(st, driveData.bag || driveData.bags, 'drive');
    }
    if (accountData) {
      addBookmarks(st, accountData.bookmarks, 'account');
      addHistory(st, accountData.history, 'account');
      addBag(st, accountData.bag, 'account');
    }
    return st.order.map(function (k) { return st.map[k]; });
  }

  function counts(items) {
    var c = { all: 0, bookmark: 0, history: 0, bag: 0 };
    (items || []).forEach(function (it) {
      c.all++;
      if (c[it.kind] !== undefined) c[it.kind]++;
    });
    return c;
  }

  function visibleList() {
    var q = S.q ? S.q.toLowerCase() : '';
    return S.items.filter(function (it) {
      if (S.filter !== 'all' && it.kind !== S.filter) return false;
      if (!q) return true;
      var hay = [it.title, it.url, it.note, it.folder, KIND_LABEL[it.kind]].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  /* ---------------- 화면 ---------------- */
  function sourceChip(src) {
    var cls = src.state === 'ok' ? 'on' : (src.state === 'warn' ? 'warn' : '');
    return '<span class="cv-chip ' + cls + '"><i></i>' + esc(src.label) + (src.note ? ' · ' + esc(src.note) : '') + '</span>';
  }

  function renderHead() {
    var sub = el('cvSub');
    if (sub) {
      var bits = [];
      if (S.signedIn) bits.push(S.name || S.email || 'LK 계정');
      else bits.push('LK 계정 로그인 전');
      if (S.loaded) bits.push(nowLabel() + ' 기준');
      else if (S.loading) bits.push('불러오는 중');
      sub.textContent = bits.join(' · ');
    }
    var srcs = el('cvSources');
    if (srcs) srcs.innerHTML = (S.sources || []).map(sourceChip).join('');
    var all = el('cvImportAll');
    if (all) {
      var n = visibleList().length;
      all.disabled = !S.ready || !S.signedIn || S.loading || n === 0;
      all.style.opacity = all.disabled ? '.55' : '';
    }
    var rf = el('cvRefreshLbl');
    if (rf) rf.textContent = S.loading ? '불러오는 중…' : '새로고침';
    var rfb = el('cvRefresh');
    if (rfb) rfb.disabled = S.loading || !S.signedIn;
    if (rfb) rfb.style.opacity = rfb.disabled ? '.55' : '';
  }

  function renderGate() {
    var gate = el('cvGate');
    if (!gate) return;
    var body = el('cvBody');
    if (!S.signedIn) {
      gate.classList.remove('hidden');
      if (body) body.classList.add('hidden');
      gate.innerHTML =
        '<div class="cv-gate">' +
        '<p class="cv-gate-t">' + ICON.lock + 'LK 계정으로 로그인하면 크리미 브라우저 기록이 여기에 모입니다</p>' +
        '<p>PC 크리미 브라우저는 북마크와 방문기록을 내 Google Drive의 <b>Soft Hub Backup</b> 폴더에 ' +
        '<span class="font-mono">creamy-browser-sync.json</span> 으로 보관합니다. 그 파일과 LK 계정 저장소를 읽어 보여 줍니다.</p>' +
        '<a class="primary-btn !text-[11.5px] !py-2 !px-3" href="auth.html?next=clip.html">LK 계정으로 로그인</a>' +
        '</div>';
      return;
    }
    gate.classList.add('hidden');
    if (body) body.classList.remove('hidden');
  }

  function renderList() {
    var box = el('cvList');
    var empty = el('cvEmpty');
    if (!box) return;
    var list = visibleList();
    var c = counts(S.items);

    var pills = el('cvPills');
    if (pills) {
      Array.prototype.forEach.call(pills.querySelectorAll('[data-cv]'), function (b) {
        var k = b.getAttribute('data-cv');
        var n = b.querySelector('b');
        if (n) n.textContent = c[k] !== undefined ? c[k] : 0;
        b.classList.toggle('on', k === S.filter);
      });
    }

    if (!list.length) {
      box.innerHTML = '';
      if (empty) {
        empty.classList.remove('hidden');
        var msg;
        if (S.loading) msg = '크리미 브라우저 기록을 불러오는 중입니다.';
        else if (S.error) msg = S.error;
        else if (!S.items.length) msg = '아직 불러온 기록이 없습니다. PC 크리미 브라우저에서 LK 계정으로 동기화하면 북마크와 방문기록이 여기에 나타납니다.';
        else if (S.filter === 'bag') msg = '아직 Bag 기록이 없습니다. 크리미 브라우저 PC가 Bag을 동기화 파일에 담기 시작하면 여기에 함께 표시됩니다.';
        else if (S.filter === 'bookmark') msg = '조건에 맞는 북마크가 없습니다.';
        else if (S.filter === 'history') msg = '조건에 맞는 방문기록이 없습니다.';
        else msg = '조건에 맞는 항목이 없습니다.';
        var needDrive = S.errorKind === 'no-drive-token' || S.errorKind === 'drive-expired' || S.errorKind === 'drive-scope';
        empty.innerHTML = '<span>' + esc(msg) + '</span>' +
          (needDrive ? '<span class="cv-empty-act"><a class="primary-btn !text-[11.5px] !py-2 !px-3" href="auth.html?next=clip.html">Google Drive 연결하기</a></span>' : '');
      }
    } else {
      if (empty) empty.classList.add('hidden');
      box.innerHTML = list.map(rowHTML).join('');
    }

    var meta = el('cvMeta');
    if (meta) {
      var bits = [];
      if (S.filter !== 'all') bits.push(KIND_LABEL[S.filter] || S.filter);
      if (S.q) bits.push('"' + S.q + '"');
      bits.push('최근 순');
      bits.push(list.length + '개');
      if (list.length !== S.items.length) bits.push('전체 ' + S.items.length + '개');
      meta.textContent = bits.join(' · ');
    }
  }

  function rowHTML(it) {
    var key = it.kind + '|' + (it.url || it.title);
    var done = imported[key];
    var sub = [];
    if (it.url) sub.push(hostOf(it.url));
    if (it.folder) sub.push(it.folder);
    if (it.kind === 'bag' && it.bagType) sub.push(BAG_TYPE_LABEL[it.bagType] || it.bagType);
    if (it.time) sub.push(stamp(it.time));
    var h = '<article class="cv-item" data-key="' + esc(key) + '">';
    h += '<span class="cv-ico ' + it.kind + '">' + (ICON[it.kind] || ICON.bookmark) + '</span>';
    h += '<div class="cv-main">';
    h += '<p class="cv-t">' + esc(it.title) + '</p>';
    if (sub.length) h += '<p class="cv-s">' + esc(sub.join(' · ')) + '</p>';
    if (it.note) h += '<p class="cv-x">' + esc(it.note) + '</p>';
    h += '</div>';
    h += '<div class="cv-acts">';
    if (it.url) {
      h += '<a class="cv-btn" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer" aria-label="새 탭에서 열기" title="새 탭에서 열기">' + ICON.open + '</a>';
    }
    var copyVal = it.url || it.note || it.title;
    if (copyVal) {
      h += '<button class="cv-btn" data-cvcopy="' + esc(key) + '" aria-label="복사" title="복사">' + ICON.copy + '</button>';
    }
    h += '<button class="cv-btn primary" data-cvimp="' + esc(key) + '"' + (done ? ' disabled' : '') + ' aria-label="Lemon Clip에 담기" title="Lemon Clip에 담기">' +
      (done ? ICON.check : ICON.plus) + '<span class="cv-lbl">' + (done ? '담김' : '담기') + '</span></button>';
    h += '</div></article>';
    return h;
  }

  function paint() {
    renderHead();
    renderGate();
    renderList();
    var n = S.items.length;
    if (hooks.onCount) { try { hooks.onCount(n); } catch (e) { } }
  }

  /* ---------------- 불러오기 ---------------- */
  function fail(kind, text) {
    S.error = text;
    S.errorKind = kind;
  }

  function messageFor(kind) {
    if (kind === 'drive-expired' || kind === 'drive-scope') {
      return 'Google Drive 연결이 만료되었거나 권한이 없습니다. 계정 설정에서 Drive를 다시 연결하면 바로 읽습니다.';
    }
    if (kind === 'no-drive-token') {
      return 'Google Drive 연결이 없어 동기화 파일을 읽지 못했습니다. 계정 설정에서 Google Drive를 연결해 주세요.';
    }
    if (kind === 'network') return 'Google Drive에 연결하지 못했습니다. 잠시 뒤 새로고침해 주세요.';
    if (kind === 'account-auth') return 'LK 계정 저장소를 읽지 못했습니다. 다시 로그인하면 이어서 읽습니다.';
    return '';
  }

  function reload() {
    if (busy) return Promise.resolve({ ok: false, error: 'busy' });
    var u = userOf();
    S.signedIn = !!(u && u.id);
    S.email = String((u && u.email) || '');
    S.name = displayName(u);
    if (!S.signedIn) {
      S.items = []; S.loaded = false; S.sources = []; S.error = ''; S.errorKind = '';
      paint();
      return Promise.resolve({ ok: false, error: 'signed-out' });
    }

    busy = true;
    S.loading = true;
    S.error = '';
    S.errorKind = '';
    paint();

    var tok = driveToken();
    S.driveTokenSrc = tok ? tok.src : '';
    var driveP = tok
      ? readDrive(tok.token).then(function (r) {
        if (r.empty === 'no-folder') return { ok: true, empty: 'no-folder', data: null };
        if (r.empty === 'no-file') return { ok: true, empty: 'no-file', data: null };
        return { ok: true, data: r.data, file: r.file };
      }, function (err) { return { ok: false, error: driveReason(err) }; })
      : Promise.resolve({ ok: false, error: 'no-drive-token' });

    var accP = readAccount();

    return Promise.all([driveP, accP]).then(function (res) {
      var drive = res[0], acc = res[1];
      var sources = [];
      var driveData = null, accData = null;

      if (drive.ok) {
        driveData = drive.data;
        var nB = (driveData && Array.isArray(driveData.bookmarks)) ? driveData.bookmarks.length : 0;
        var nH = (driveData && Array.isArray(driveData.history)) ? driveData.history.length : 0;
        if (driveData) {
          sources.push({
            label: 'Google Drive · ' + SYNC_FILE, state: 'ok',
            note: '북마크 ' + nB + ' · 방문기록 ' + nH + (drive.file && drive.file.modifiedTime ? ' · ' + stamp(Date.parse(drive.file.modifiedTime)) : '')
          });
        } else if (drive.empty === 'no-folder') {
          sources.push({ label: 'Google Drive · ' + FOLDER_NAME, state: 'warn', note: '폴더 없음' });
          fail('no-folder', '내 드라이브에 Soft Hub Backup 폴더가 아직 없습니다. PC 크리미 브라우저에서 한 번 동기화하면 만들어집니다.');
        } else {
          sources.push({ label: 'Google Drive · ' + SYNC_FILE, state: 'warn', note: '파일 없음' });
          fail('no-file', '크리미 브라우저 동기화 파일이 아직 없습니다. PC 크리미 브라우저에서 LK 계정을 연결하고 동기화하면 만들어집니다.');
        }
      } else {
        sources.push({ label: 'Google Drive', state: 'warn', note: messageFor(drive.error) ? '연결 필요' : '읽지 못함' });
        fail(drive.error, messageFor(drive.error) || 'Google Drive의 크리미 브라우저 기록을 읽지 못했습니다.');
      }

      if (acc.ok) {
        accData = ingestRows(acc.rows);
        var n = accData.bookmarks.length + accData.history.length + accData.bag.length;
        sources.push({
          label: 'LK 계정 저장소 · ' + TABLE, state: n ? 'ok' : 'idle',
          note: n ? '항목 ' + n : '저장된 키 없음'
        });
      } else if (acc.error !== 'cloud-unavailable') {
        sources.push({ label: 'LK 계정 저장소', state: 'warn', note: acc.error === 'account-auth' ? '로그인 필요' : '읽지 못함' });
      }

      S.sources = sources;
      S.items = collectItems(driveData, accData).sort(function (a, b) {
        if (num(b.time) !== num(a.time)) return num(b.time) - num(a.time);
        return String(a.title).localeCompare(String(b.title), 'ko');
      });
      /* 첫 실패만 화면 문구로 남기고, 항목이 있으면 문구를 지운다. */
      if (S.items.length) { S.error = ''; S.errorKind = ''; }
      S.loading = false;
      S.loaded = true;
      S.at = Date.now();
      busy = false;
      paint();
      return { ok: true, total: S.items.length };
    }, function (err) {
      S.loading = false;
      busy = false;
      fail('unexpected', '기록을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.');
      paint();
      return { ok: false, error: String((err && err.message) || err) };
    });
  }

  /* ---------------- 담기 · 복사 ---------------- */
  function findItem(key) {
    for (var i = 0; i < S.items.length; i++) {
      var it = S.items[i];
      if (it.kind + '|' + (it.url || it.title) === key) return it;
    }
    return null;
  }

  function exportItem(it) {
    return {
      kind: it.kind,
      title: it.title,
      url: it.url,
      note: it.note,
      folder: it.folder,
      time: it.time
    };
  }

  function doImport(items, all) {
    var fn = hooks.onImport;
    if (typeof fn !== 'function') return;
    if (!items.length) return;
    var p;
    try { p = fn(items.map(exportItem)); } catch (e) { p = null; }
    Promise.resolve(p).then(function (r) {
      var added = num(r && r.added), skipped = num(r && r.skipped);
      items.forEach(function (it) { imported[it.kind + '|' + (it.url || it.title)] = 1; });
      paint();
      if (all) {
        if (added) toast(added + '개를 스크랩에 담았습니다' + (skipped ? ' · 이미 담긴 ' + skipped + '개는 건너뜀' : ''), 'ok');
        else toast(skipped ? '보이는 항목은 이미 모두 담겨 있습니다' : '담을 항목이 없습니다', skipped ? 'info' : 'err');
      } else if (added) {
        toast('스크랩에 담았습니다' + (skipped ? ' · 이미 담긴 항목은 건너뜀' : ''), 'ok');
      } else {
        toast(skipped ? '이미 담긴 항목입니다' : '담지 못했습니다', skipped ? 'info' : 'err');
      }
    }, function () { toast('담지 못했습니다', 'err'); });
  }

  function copyText(text, okMsg) {
    if (!text) return;
    var done = function () { toast(okMsg || '복사했습니다', 'ok'); };
    var bad = function () { toast('복사하지 못했습니다', 'err'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text) ? done() : bad(); });
      return;
    }
    legacyCopy(text) ? done() : bad();
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* ---------------- 이벤트 ---------------- */
  function bind() {
    var pills = el('cvPills');
    if (pills) {
      pills.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-cv]') : null;
        if (!b) return;
        S.filter = b.getAttribute('data-cv') || 'all';
        Array.prototype.forEach.call(pills.querySelectorAll('[data-cv]'), function (x) {
          x.classList.toggle('on', x === b);
        });
        renderList();
        renderHead();
      });
    }

    var q = el('cvSearch');
    if (q) {
      var t = null;
      q.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          S.q = String(q.value || '').trim();
          renderList();
          renderHead();
        }, 140);
      });
    }

    var rf = el('cvRefresh');
    if (rf) rf.addEventListener('click', function () { reload(); });

    var body = el('cvBody');
    if (body) {
      body.addEventListener('click', function (e) {
        var imp = e.target.closest ? e.target.closest('[data-cvimp]') : null;
        if (imp && !imp.disabled) {
          var it = findItem(imp.getAttribute('data-cvimp'));
          if (it) doImport([it], false);
          return;
        }
        var cp = e.target.closest ? e.target.closest('[data-cvcopy]') : null;
        if (cp) {
          var item = findItem(cp.getAttribute('data-cvcopy'));
          if (item) copyText(item.url || item.note || item.title, '주소를 복사했습니다');
        }
      });
    }

    var all = el('cvImportAll');
    if (all) all.addEventListener('click', function () {
      var list = visibleList().filter(function (it) { return !imported[it.kind + '|' + (it.url || it.title)]; });
      doImport(list, true);
    });

    try {
      window.addEventListener('lemoncloud:signed-in', function () { reload(); });
      window.addEventListener('lemoncloud:signed-out', function () {
        S.signedIn = false; S.items = []; S.loaded = false; S.sources = [];
        paint();
      });
    } catch (e) { }
  }

  function syncAuth() {
    var u = userOf();
    S.signedIn = !!(u && u.id);
    S.email = String((u && u.email) || '');
    S.name = displayName(u);
    return S.signedIn;
  }

  /* ---------------- 공개 ---------------- */
  function init(opts) {
    opts = opts || {};
    if (typeof opts.onImport === 'function') hooks.onImport = opts.onImport;
    if (typeof opts.onCount === 'function') hooks.onCount = opts.onCount;
    if (S.ready) { paint(); return Promise.resolve({ ok: true }); }
    S.ready = true;
    bind();
    paint();
    var c = lc();
    var boot = (c && c.init) ? c.init() : Promise.resolve();
    return Promise.resolve(boot).then(function () {
      syncAuth();
      paint();
      return { ok: true };
    }, function () {
      syncAuth();
      paint();
      return { ok: false, error: 'cloud-init' };
    });
  }

  /* 탭이 크리미 브라우저로 바뀔 때 부른다. 처음 한 번만 읽고, 이후엔 새로고침이 읽는다. */
  function activate() {
    syncAuth();
    paint();
    if (!S.signedIn || S.loaded || S.loading) return Promise.resolve({ ok: true, skipped: 'cached' });
    return reload();
  }

  window.LemonCreamy = {
    __v: 1,
    init: init,
    activate: activate,
    refresh: function () { return reload(); },
    state: function () {
      return {
        ready: S.ready, signedIn: S.signedIn, email: S.email, name: S.name,
        loading: S.loading, loaded: S.loaded, at: S.at,
        filter: S.filter, q: S.q, total: S.items.length, counts: counts(S.items),
        sources: S.sources.map(function (s) { return { label: s.label, state: s.state, note: s.note }; }),
        error: S.error, errorKind: S.errorKind, driveTokenSrc: S.driveTokenSrc
      };
    },
    items: function () {
      return S.items.map(function (it) {
        return { kind: it.kind, title: it.title, url: it.url, note: it.note, folder: it.folder, time: it.time, origin: it.origin };
      });
    }
  };
})();
