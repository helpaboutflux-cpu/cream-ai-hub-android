/* ============================================================
   Creamy Browser for Windows — LK 계정 · 클라우드 동기화 (sync.js)
   ------------------------------------------------------------
   · 기본 동기화 : LK 계정(soft-hub Supabase `user_sync_data`)의 한 줄
                   (`creamy:*` 키)로 북마크 · 방문기록 · My Bag · 열린 탭 ·
                   Send to Device 받은 항목 · 설정 · Lemon Pass 금고 암호문을
                   양방향으로 맞춘다. Google Drive 는 1시간짜리 토큰이라 선택적
                   보조 백업으로만 남긴다.
   · 토큰 갱신   : lkSession.access_token 은 만료 5분 전과 HTTP 401 응답 때
                   single-flight 잠금으로 POST /auth/v1/token?grant_type=refresh_token
                   을 호출하고, 회전된 refresh_token 까지 creamy-sync.json 에 저장한다.
                   로그인은 크리미 브라우저가 켜져 있는 동안 스스로 유지된다.
   · 인증 브리지 : 127.0.0.1 의 1회성 HTTP 서버(랜덤 포트 · 1회성 state · 5분 제한)를
                   열고 크리미 브라우저 안의 인증 탭에 desktop-auth.html 을 띄운다. 그
                   페이지가 LK 세션과 Google Drive 토큰을 POST 하면 저장하고 브리지를
                   닫는다. 외부(시스템) 브라우저로 여는 경로는 두지 않는다 — 로그인은
                   크리미 브라우저 안에서만 끝난다.
   · Drive       : REST v3 + drive.file 범위. Soft Hub Backup 폴더 안의
                     creamy-browser-sync.json  — 북마크 · 방문기록 병합본
                     soft-hub-snapshot.json    — Lemon Pass 금고(암호문)만 갱신,
                                                 다른 키는 그대로 보존
   · 저장 위치   : userData/creamy-sync.json (mode 0600). 토큰·금고 암호문만 담고
                   마스터 비밀번호·평문은 어디에도 남기지 않는다.
   ============================================================ */
'use strict';

var fs = require('fs');
var path = require('path');
var http = require('http');
var https = require('https');
var crypto = require('crypto');
var merge = require('./sync-merge');

var FOLDER_NAME = 'Soft Hub Backup';
var SYNC_NAME = 'creamy-browser-sync.json';
var SNAP_NAME = 'soft-hub-snapshot.json';
var PASS_KEY = 'lemon_pass_vault';
var SYNC_SCHEMA = 1;

var DEFAULT_AUTH_URL = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/desktop-auth.html';
var DEFAULT_API_BASE = 'https://www.googleapis.com';
/* LK 계정(soft-hub) Supabase 프로젝트 — VeloMusic·Velo Maps·모바일 v2.5.0 과 같은 곳. */
var DEFAULT_SUPABASE_URL = 'https://dgqagaiaykmrmmyxqtol.supabase.co';
var DEFAULT_SUPABASE_ANON = 'sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY';

var AUTH_TIMEOUT = 5 * 60 * 1000;
var BODY_LIMIT = 512 * 1024;
var LK_REFRESH_MARGIN = 5 * 60 * 1000;
var LK_REFRESH_RETRY_MS = 60 * 1000;
var INBOX_CAP = 30;
var INBOX_TTL = 7 * 24 * 3600 * 1000;
var TABS_DEVICE_TTL = 30 * 24 * 3600 * 1000;
var PAIR_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var DEVICE_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/* user_sync_data 키 — 모바일 Creamy Browser v2.5.0 (LkCloud.kt) 과 같은 이름. */
var KEYS = {
  sync: 'creamy:sync',
  bag: 'creamy:bag',
  tabs: 'creamy:tabs',
  settings: 'creamy:settings',
  inbox: 'creamy:inbox',
  pass: 'creamy:pass',
  pair: 'creamy:pair'
};

function gerr(code, detail) {
  var e = new Error(detail || code);
  e.code = code;
  return e;
}

function request(method, url, headers, body) {
  return new Promise(function (resolve, reject) {
    var target;
    try { target = new URL(url); } catch (e) { reject(gerr('bad-url', String(url))); return; }
    var lib = target.protocol === 'http:' ? http : https;
    var req = lib.request({
      hostname: target.hostname,
      port: target.port || (target.protocol === 'http:' ? 80 : 443),
      path: target.pathname + target.search,
      method: method,
      headers: headers || {}
    }, function (res) {
      var chunks = [];
      res.on('data', function (c) { chunks.push(c); });
      res.on('end', function () {
        var buf = Buffer.concat(chunks);
        resolve({ status: res.statusCode || 0, headers: res.headers || {}, body: buf, text: buf.toString('utf8') });
      });
    });
    req.on('error', function (e) { reject(gerr('network', (e && e.message) || 'network')); });
    req.setTimeout(45000, function () { req.destroy(gerr('network', 'timeout')); });
    if (body) req.write(body);
    req.end();
  });
}

function driveError(res) {
  var code = 'server-error';
  if (res.status === 401) code = 'drive-expired';
  else if (res.status === 403) code = 'forbidden';
  else if (res.status === 404) code = 'not-found';
  else if (res.status === 429) code = 'rate-limit';
  else if (res.status >= 400 && res.status < 500) code = 'drive-error';
  return gerr(code, 'HTTP ' + res.status);
}

function parseJsonText(text, fallback) {
  try { return JSON.parse(text); } catch (e) { return fallback; }
}

function jwtExpiresAt(token) {
  try {
    var parts = String(token || '').split('.');
    if (parts.length < 2) return 0;
    var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    var pad = b64 + new Array((4 - (b64.length % 4)) % 4 + 1).join('=');
    var payload = JSON.parse(Buffer.from(pad, 'base64').toString('utf8'));
    var exp = Number(payload && payload.exp);
    return isFinite(exp) && exp > 0 ? exp * 1000 : 0;
  } catch (e) { return 0; }
}

function makePairCode() {
  var bytes = crypto.randomBytes(8);
  var raw = '';
  for (var i = 0; i < 8; i++) raw += PAIR_ALPHABET.charAt(bytes[i] % PAIR_ALPHABET.length);
  return raw.slice(0, 4) + '-' + raw.slice(4);
}

function makeDeviceId() {
  var bytes = crypto.randomBytes(12);
  var raw = '';
  for (var i = 0; i < 12; i++) raw += DEVICE_ALPHABET.charAt(bytes[i] % DEVICE_ALPHABET.length);
  return 'pc_' + raw;
}

function createSync(opts) {
  opts = opts || {};

  var userDataPath = typeof opts.userDataPath === 'function'
    ? opts.userDataPath
    : function () { return opts.userDataPathDir || ''; };
  // 인증 페이지는 크리미 브라우저 안의 전용 탭에서만 연다.
  // openAuthUrl 이 없으면 시스템 브라우저로 대신 열지 않고 실패로 알린다.
  var openAuthUrl = typeof opts.openAuthUrl === 'function' ? opts.openAuthUrl : null;
  var focusWindow = opts.focusWindow || function () { };
  var onUpdate = opts.onUpdate || function () { };
  var onInbox = typeof opts.onInbox === 'function' ? opts.onInbox : null;
  var authUrl = opts.authUrl || DEFAULT_AUTH_URL;
  var apiBase = String(opts.apiBase || DEFAULT_API_BASE).replace(/\/+$/, '');
  var supabaseBase = String(opts.supabaseUrl || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  var supabaseKey = String(opts.supabaseAnonKey || DEFAULT_SUPABASE_ANON);
  var authTimeout = Number(opts.timeoutMs) > 0 ? Number(opts.timeoutMs) : AUTH_TIMEOUT;
  var autoRefresh = opts.autoRefresh !== false;

  var busy = false;
  var authServer = null;
  var authPromise = null;
  var authState = '';
  var authTarget = '';
  var pendingAuthFinish = null;
  var refreshPromise = null;
  var tokenTimer = null;
  var refreshRetryTimer = null;

  var store = {
    lkUser: null,
    lkSession: null,
    lkExpired: false,
    gdriveToken: null,
    gdriveEmail: '',
    lastSyncAt: 0,
    lastSync: null,
    passSyncEnabled: false,
    passVault: '',
    lastError: '',
    deviceId: '',
    deviceName: 'Creamy Browser · Windows',
    pairCode: '',
    pairUpdatedAt: 0,
    settingsSeen: {},
    settingsLocalAt: 0,
    devices: [],
    otherTabs: [],
    inboxSeen: []
  };

  function filePath() {
    return path.join(userDataPath(), 'creamy-sync.json');
  }

  function load() {
    try {
      var raw = fs.readFileSync(filePath(), 'utf8');
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        store.lkUser = parsed.lkUser && typeof parsed.lkUser === 'object' ? parsed.lkUser : null;
        store.lkSession = parsed.lkSession && typeof parsed.lkSession === 'object' ? parsed.lkSession : null;
        store.lkExpired = parsed.lkExpired === true;
        store.gdriveToken = parsed.gdriveToken && typeof parsed.gdriveToken === 'object' ? parsed.gdriveToken : null;
        store.gdriveEmail = typeof parsed.gdriveEmail === 'string' ? parsed.gdriveEmail : '';
        store.lastSyncAt = Number(parsed.lastSyncAt) || 0;
        store.lastSync = parsed.lastSync && typeof parsed.lastSync === 'object' ? parsed.lastSync : null;
        store.passSyncEnabled = parsed.passSyncEnabled === true;
        store.passVault = typeof parsed.passVault === 'string' ? parsed.passVault : '';
        store.lastError = typeof parsed.lastError === 'string' ? parsed.lastError : '';
        store.deviceId = typeof parsed.deviceId === 'string' && parsed.deviceId ? parsed.deviceId : '';
        store.deviceName = typeof parsed.deviceName === 'string' && parsed.deviceName ? parsed.deviceName : store.deviceName;
        store.pairCode = typeof parsed.pairCode === 'string' ? parsed.pairCode : '';
        store.pairUpdatedAt = Number(parsed.pairUpdatedAt) || 0;
        store.settingsSeen = parsed.settingsSeen && typeof parsed.settingsSeen === 'object' && !Array.isArray(parsed.settingsSeen) ? parsed.settingsSeen : {};
        store.settingsLocalAt = Number(parsed.settingsLocalAt) || 0;
        store.devices = Array.isArray(parsed.devices) ? parsed.devices : [];
        store.otherTabs = Array.isArray(parsed.otherTabs) ? parsed.otherTabs : [];
        store.inboxSeen = Array.isArray(parsed.inboxSeen) ? parsed.inboxSeen : [];
      }
    } catch (e) { /* first run */ }

    var changed = false;
    if (!store.deviceId) { store.deviceId = makeDeviceId(); changed = true; }
    if (!store.pairCode) { store.pairCode = makePairCode(); store.pairUpdatedAt = Date.now(); changed = true; }
    /* v1.3.1 저장값에 expires_at 이 비어 있으면 access_token(JWT)의 exp 로 채운다. */
    if (store.lkSession && store.lkSession.access_token && !Number(store.lkSession.expires_at)) {
      var exp = jwtExpiresAt(store.lkSession.access_token);
      if (exp) { store.lkSession.expires_at = exp; changed = true; }
    }
    if (changed) save();
    scheduleTokenRefresh();
    return store;
  }

  function save() {
    try {
      fs.writeFileSync(filePath(), JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 384 });
      return true;
    } catch (e) {
      return false;
    }
  }

  function tokenValue() {
    return (store.gdriveToken && store.gdriveToken.access_token) || '';
  }

  function tokenExpired() {
    if (!tokenValue()) return true;
    var exp = Number(store.gdriveToken && store.gdriveToken.expires_at) || 0;
    if (!exp) return false;
    return Date.now() > (exp - 60000);
  }

  /* ---------------- LK 세션 · 토큰 갱신 ---------------- */

  function sessionExpiry() {
    var s = store.lkSession;
    if (!s) return 0;
    var exp = Number(s.expires_at) || 0;
    if (!exp && s.access_token) exp = jwtExpiresAt(s.access_token);
    return exp;
  }

  function hasLkSession() {
    var s = store.lkSession;
    return !!(s && (s.access_token || s.refresh_token));
  }

  /* 만료 5분 전부터 '갱신이 필요하다'로 본다. 만료 시각을 모르는 옛 세션은
     refresh_token 이 없으면 그대로 시도하고(401 이면 만료로 표시), 있으면 갱신한다. */
  function sessionFresh() {
    var s = store.lkSession;
    if (!s || !s.access_token) return false;
    var exp = sessionExpiry();
    if (!exp) return !s.refresh_token;
    return Date.now() < exp - LK_REFRESH_MARGIN;
  }

  function bindLkSession(j, prev) {
    var s = store.lkSession && typeof store.lkSession === 'object' ? store.lkSession : {};
    s.access_token = String(j.access_token || '');
    if (j.refresh_token) s.refresh_token = String(j.refresh_token);
    else if (!s.refresh_token && prev && prev.refresh_token) s.refresh_token = String(prev.refresh_token);
    var expiresIn = Number(j.expires_in);
    if (!(expiresIn > 0)) expiresIn = 3600;
    s.expires_at = Date.now() + expiresIn * 1000;
    if (!s.user_id && j.user && j.user.id) s.user_id = String(j.user.id);
    store.lkSession = s;
    if (j.user && typeof j.user === 'object') {
      var u = j.user;
      var meta = u.user_metadata && typeof u.user_metadata === 'object' ? u.user_metadata : {};
      var prevUser = store.lkUser && typeof store.lkUser === 'object' ? store.lkUser : {};
      var email = String(u.email || prevUser.email || '');
      var name = String(meta.display_name || meta.name || meta.full_name || prevUser.name || (email ? email.split('@')[0] : ''));
      store.lkUser = { id: String(u.id || prevUser.id || s.user_id || ''), email: email, name: name };
      if (!s.user_id && store.lkUser.id) s.user_id = store.lkUser.id;
    }
    return store.lkSession;
  }

  function supaRequest(method, pathAndQuery, bodyObj, opt) {
    var headers = {
      apikey: supabaseKey,
      'Content-Type': 'application/json; charset=utf-8',
      Accept: 'application/json'
    };
    if (opt && opt.token) headers.Authorization = 'Bearer ' + opt.token;
    if (opt && opt.prefer) headers.Prefer = opt.prefer;
    var payload = null;
    if (bodyObj !== undefined) {
      payload = Buffer.from(JSON.stringify(bodyObj), 'utf8');
      headers['Content-Length'] = payload.length;
    }
    return request(method, supabaseBase + pathAndQuery, headers, payload);
  }

  /* single-flight: 동시에 여러 요청이 401 을 받아도 refresh HTTP 는 한 번만 나간다.
     Supabase refresh_token 은 회전(1회용)이므로 두 번 나가면 두 번째가 실패한다. */
  function refreshLkToken(opt) {
    opt = opt || {};
    var failedToken = opt.failedToken || '';
    var sess = store.lkSession;
    if (refreshPromise) return refreshPromise;
    if (failedToken && sess && sess.access_token && sess.access_token !== failedToken && sessionFresh()) {
      /* 다른 요청이 이미 갱신을 마쳤다 — 새 토큰을 그대로 다시 쓴다. */
      return Promise.resolve(sess.access_token);
    }
    if (!opt.force && sessionFresh()) return Promise.resolve(sess.access_token);
    if (!sess || !sess.refresh_token) {
      store.lkExpired = true;
      save();
      emit();
      return Promise.reject(gerr('lk-expired'));
    }
    var usedRefresh = String(sess.refresh_token);
    refreshPromise = supaRequest('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: usedRefresh })
      .then(function (res) {
        var j = parseJsonText(res.text, {}) || {};
        if (res.status === 400 || res.status === 401 || res.status === 422) {
          /* invalid_grant 등 — refresh_token 자체가 더 이상 유효하지 않다. 다시 로그인해야 한다. */
          store.lkExpired = true;
          store.lastError = 'lk-expired';
          save();
          emit();
          throw gerr('lk-expired', j.error_description || j.msg || j.error || ('HTTP ' + res.status));
        }
        if (res.status === 429) throw gerr('rate-limit', 'HTTP 429');
        if (res.status !== 200) throw gerr('lk-refresh-failed', 'HTTP ' + res.status);
        if (!j.access_token) throw gerr('lk-refresh-failed', 'no access_token');
        var cur = store.lkSession;
        /* 그 사이 다른 경로(인증 탭)가 새 세션을 저장했으면 덮어쓰지 않는다. */
        if (cur && cur.refresh_token && String(cur.refresh_token) !== usedRefresh && cur.access_token && String(cur.access_token) !== failedToken && sessionFresh() && !opt.force) {
          return cur.access_token;
        }
        bindLkSession(j, { refresh_token: usedRefresh });
        store.lkExpired = false;
        if (store.lastError === 'lk-expired') store.lastError = '';
        save();
        emit();
        scheduleTokenRefresh();
        return store.lkSession.access_token;
      })
      .then(function (tok) { refreshPromise = null; return tok; }, function (err) {
        refreshPromise = null;
        if ((err && err.code) !== 'lk-expired' && autoRefresh) scheduleRefreshRetry();
        throw err;
      });
    return refreshPromise;
  }

  function ensureLkToken(opt) {
    opt = opt || {};
    var sess = store.lkSession;
    if (!sess || (!sess.access_token && !sess.refresh_token)) return Promise.reject(gerr('not-linked'));
    if (!opt.force && sessionFresh()) return Promise.resolve(sess.access_token);
    if (opt.force && opt.failedToken && sess.access_token && sess.access_token !== opt.failedToken && sessionFresh()) {
      return Promise.resolve(sess.access_token);
    }
    return refreshLkToken(opt);
  }

  function clearTimers() {
    if (tokenTimer) { clearTimeout(tokenTimer); tokenTimer = null; }
    if (refreshRetryTimer) { clearTimeout(refreshRetryTimer); refreshRetryTimer = null; }
  }

  /* 만료 5분 전에 미리 갱신한다 — 앱이 켜져 있는 동안 로그인이 끊기지 않게. */
  function scheduleTokenRefresh() {
    if (!autoRefresh) return;
    if (tokenTimer) { clearTimeout(tokenTimer); tokenTimer = null; }
    if (!store.lkSession || !store.lkSession.refresh_token || store.lkExpired === true) return;
    var exp = sessionExpiry();
    var now = Date.now();
    var wait = exp ? (exp - LK_REFRESH_MARGIN - now) : LK_REFRESH_MARGIN;
    if (wait < 1500) wait = 1500;
    if (wait > 6 * 3600 * 1000) wait = 6 * 3600 * 1000;
    tokenTimer = setTimeout(function () {
      tokenTimer = null;
      if (!store.lkSession || !store.lkSession.refresh_token) return;
      refreshLkToken({}).then(function () { /* scheduleTokenRefresh 는 성공 안에서 불린다 */ }, function () { /* 실패는 재시도 타이머가 맡는다 */ });
    }, wait);
    if (tokenTimer && typeof tokenTimer.unref === 'function') tokenTimer.unref();
  }

  function scheduleRefreshRetry() {
    if (refreshRetryTimer) { clearTimeout(refreshRetryTimer); refreshRetryTimer = null; }
    refreshRetryTimer = setTimeout(function () {
      refreshRetryTimer = null;
      if (!store.lkSession || !store.lkSession.refresh_token || store.lkExpired === true) return;
      refreshLkToken({}).then(function () { }, function () { /* 위 타이머가 다시 예약 */ });
    }, LK_REFRESH_RETRY_MS);
    if (refreshRetryTimer && typeof refreshRetryTimer.unref === 'function') refreshRetryTimer.unref();
  }

  /* 인증된 Supabase REST 요청. 401 이면 토큰을 강제 갱신해 한 번만 다시 보낸다.
     HTTP 오류는 절대 삼키지 않고 코드가 붙은 오류로 돌려준다. */
  function lkRest(method, pathAndQuery, bodyObj, prefer) {
    function attempt(token) {
      return supaRequest(method, pathAndQuery, bodyObj, { token: token, prefer: prefer });
    }
    return ensureLkToken({}).then(function (tok) {
      return attempt(tok).then(function (res) {
        if (res.status !== 401) return res;
        return ensureLkToken({ force: true, failedToken: tok }).then(function (tok2) {
          return attempt(tok2);
        });
      });
    }).then(function (res) {
      if (res.status >= 200 && res.status < 300) return res;
      var j = parseJsonText(res.text, {}) || {};
      var detail = String(j.message || j.msg || j.error_description || j.error || j.hint || '').slice(0, 160);
      if (res.status === 401) {
        store.lkExpired = true;
        store.lastError = 'lk-expired';
        save();
        emit();
        throw gerr('lk-expired', detail || 'HTTP 401');
      }
      if (res.status === 429) throw gerr('rate-limit', detail || 'HTTP 429');
      if (res.status === 403) throw gerr('lk-forbidden', detail || 'HTTP 403');
      throw gerr('lk-http-' + res.status, detail || ('HTTP ' + res.status));
    });
  }

  function ensureUserId() {
    var uid = (store.lkSession && store.lkSession.user_id) || (store.lkUser && store.lkUser.id) || '';
    if (uid) return Promise.resolve(String(uid));
    function fetchWith(tok) { return supaRequest('GET', '/auth/v1/user', undefined, { token: tok }); }
    return ensureLkToken({}).then(function (tok) {
      return fetchWith(tok).then(function (res) {
        if (res.status === 401) {
          return ensureLkToken({ force: true, failedToken: tok }).then(function (tok2) { return fetchWith(tok2); });
        }
        return res;
      });
    }).then(function (res) {
      if (res.status !== 200) throw gerr(res.status === 401 ? 'lk-expired' : 'lk-http-' + res.status, 'HTTP ' + res.status);
      var u = parseJsonText(res.text, {}) || {};
      var id = String(u.id || '');
      if (!id) throw gerr('lk-no-user');
      if (!store.lkSession) store.lkSession = { access_token: '', refresh_token: '', expires_at: 0, user_id: '' };
      store.lkSession.user_id = id;
      if (!store.lkUser) store.lkUser = { id: id, email: String(u.email || ''), name: String(u.email || '').split('@')[0] };
      else if (!store.lkUser.id) store.lkUser.id = id;
      save();
      return id;
    });
  }

  /* ---------------- user_sync_data 행 읽기·쓰기 ---------------- */

  function readRow(key) {
    var query = '/rest/v1/user_sync_data?select=key,value,updated_at&key=eq.' + encodeURIComponent(key);
    return lkRest('GET', query).then(function (res) {
      var arr = parseJsonText(res.text, null);
      if (!Array.isArray(arr) || !arr.length) return { row: null, value: null, updatedAt: 0 };
      var row = arr[0] || {};
      var v = row.value;
      if (typeof v === 'string') v = parseJsonText(v, null);
      return { row: row, value: v, updatedAt: Date.parse(row.updated_at) || 0 };
    });
  }

  function writeRow(key, value) {
    return ensureLkToken({}).then(function () { return ensureUserId(); }).then(function (uid) {
      var row = { user_id: String(uid), key: key, value: value };
      return lkRest('POST', '/rest/v1/user_sync_data?on_conflict=user_id,key', [row],
        'resolution=merge-duplicates,return=minimal').then(function () { return true; });
    });
  }

  /* ---------------- 상태 스냅샷 ---------------- */

  function pairingSnapshot() {
    return {
      code: store.pairCode,
      updatedAt: store.pairUpdatedAt || 0,
      deviceId: store.deviceId,
      deviceName: store.deviceName
    };
  }

  function stateSnapshot() {
    var hasSession = hasLkSession();
    return {
      linked: !!(store.lkUser && store.lkSession && (store.lkSession.access_token || store.lkSession.refresh_token || store.lkUser.email)),
      lkUser: store.lkUser ? {
        id: String(store.lkUser.id || ''),
        email: String(store.lkUser.email || ''),
        name: String(store.lkUser.name || '')
      } : null,
      lkExpired: store.lkExpired === true,
      lkSignedIn: hasSession && store.lkExpired !== true,
      drive: {
        connected: !!tokenValue() && !tokenExpired(),
        wasConnected: !!tokenValue(),
        expired: !!tokenValue() && tokenExpired(),
        reconnectNeeded: !tokenValue() || tokenExpired(),
        email: store.gdriveEmail || '',
        expiresAt: Number(store.gdriveToken && store.gdriveToken.expires_at) || 0
      },
      pairing: pairingSnapshot(),
      devices: Array.isArray(store.devices) ? store.devices : [],
      otherTabs: Array.isArray(store.otherTabs) ? store.otherTabs : [],
      passSyncEnabled: store.passSyncEnabled === true,
      passVaultCount: merge.vaultCount(store.passVault),
      lastSyncAt: store.lastSyncAt || 0,
      lastSync: store.lastSync || null,
      lastError: store.lastError || '',
      busy: busy,
      pendingAuth: !!authServer
    };
  }

  function emit() {
    try { onUpdate(stateSnapshot()); } catch (e) { }
  }

  /* ---------------- 인증 브리지 ---------------- */

  function closeAuthServer() {
    if (!authServer) return;
    try { authServer.close(); } catch (e) { }
    authServer = null;
    authState = '';
  }

  function corsHeaders(origin) {
    var allowed = /^https:\/\/helpaboutflux-cpu\.github\.io$/.test(origin || '') ? origin : 'https://helpaboutflux-cpu.github.io';
    return {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Private-Network': 'true',
      'Access-Control-Max-Age': '600',
      'Cache-Control': 'no-store',
      'Vary': 'Origin'
    };
  }

  function startAuth() {
    if (authServer) return Promise.reject(gerr('busy', '이미 연결 창이 열려 있습니다.'));
    if (!openAuthUrl) return Promise.reject(gerr('no-auth-opener', '인증 탭을 열 수 없습니다.'));
    var seq = crypto.randomBytes(16).toString('hex');
    authState = seq;

    return new Promise(function (resolve) {
      var settled = false;
      var timer = null;

      function finish(result) {
        if (settled) return;
        settled = true;
        if (pendingAuthFinish === finish) pendingAuthFinish = null;
        if (timer) { clearTimeout(timer); timer = null; }
        closeAuthServer();
        authTarget = '';
        emit();
        resolve(result);
      }

      pendingAuthFinish = finish;

      var server = http.createServer(function (req, res) {
        var origin = req.headers.origin || '';
        var headers = corsHeaders(origin);

        if (req.method === 'OPTIONS') {
          res.writeHead(204, headers);
          res.end();
          return;
        }

        var url;
        try { url = new URL(req.url, 'http://127.0.0.1'); } catch (e) { url = null; }
        var p = url ? url.pathname : '';

        if (req.method === 'GET' && p === '/') {
          res.writeHead(200, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, headers));
          res.end('Creamy Browser 연결 브리지가 실행 중입니다.');
          return;
        }

        if (req.method !== 'POST' || p !== '/callback') {
          res.writeHead(404, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, headers));
          res.end(JSON.stringify({ ok: false, error: 'not-found' }));
          return;
        }

        var chunks = [];
        var size = 0;
        var aborted = false;
        req.on('data', function (chunk) {
          if (aborted) return;
          size = size + chunk.length;
          if (size > BODY_LIMIT) {
            aborted = true;
            res.writeHead(413, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, headers));
            res.end(JSON.stringify({ ok: false, error: 'too-large' }));
            return;
          }
          chunks.push(chunk);
        });
        req.on('end', function () {
          if (aborted) return;
          var body = null;
          try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { body = null; }
          if (!body || typeof body !== 'object') {
            res.writeHead(400, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, headers));
            res.end(JSON.stringify({ ok: false, error: 'bad-body' }));
            return;
          }
          if (String(body.state || '') !== seq) {
            res.writeHead(403, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, headers));
            res.end(JSON.stringify({ ok: false, error: 'bad-state' }));
            return;
          }
          acceptAuthPayload(body);
          res.writeHead(200, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, headers));
          res.end(JSON.stringify({ ok: true }));
          try { focusWindow(); } catch (e) { }
          finish({ ok: true, state: stateSnapshot() });
        });
      });

      server.on('error', function (e) {
        closeAuthServer();
        finish({ ok: false, error: 'server-error', detail: String((e && e.message) || e) });
      });

      server.listen(0, '127.0.0.1', function () {
        var addr = server.address();
        var port = addr && addr.port ? addr.port : 0;
        if (!port) {
          closeAuthServer();
          finish({ ok: false, error: 'server-error' });
          return;
        }
        var sep = authUrl.indexOf('?') >= 0 ? '&' : '?';
        var target = authUrl + sep + 'port=' + port + '&state=' + seq;
        authTarget = target;
        var opened = false;
        try {
          opened = openAuthUrl(target);
        } catch (e) {
          closeAuthServer();
          finish({ ok: false, error: 'open-failed', detail: String((e && e.message) || e) });
          return;
        }
        if (opened === false) {
          /* 열어 줄 탭이 없다고 알려 왔으면 브리지를 유지하지 않는다(외부 브라우저로 대체하지 않음). */
          closeAuthServer();
          finish({ ok: false, error: 'open-failed' });
          return;
        }
        emit();
      });

      timer = setTimeout(function () {
        finish({ ok: false, error: 'timeout' });
      }, authTimeout);
      if (timer && typeof timer.unref === 'function') timer.unref();

      authServer = server;
    });
  }

  function acceptAuthPayload(body) {
    var user = body.lkUser && typeof body.lkUser === 'object' ? body.lkUser : null;
    var sess = body.lkSession && typeof body.lkSession === 'object' ? body.lkSession : null;
    var tok = body.gdriveToken && typeof body.gdriveToken === 'object' ? body.gdriveToken : null;

    store.lkUser = user ? {
      id: String(user.id || ''),
      email: String(user.email || ''),
      name: String(user.name || '')
    } : null;

    if (sess) {
      var expiresAt = Number(sess.expires_at) || 0;
      if (!expiresAt && sess.access_token) expiresAt = jwtExpiresAt(sess.access_token);
      if (!expiresAt) expiresAt = Date.now() + 3600 * 1000;
      store.lkSession = {
        access_token: String(sess.access_token || ''),
        refresh_token: String(sess.refresh_token || ''),
        expires_at: expiresAt,
        user_id: String(sess.user_id || (user && user.id) || '')
      };
      store.lkExpired = false;
    } else {
      store.lkSession = null;
    }

    store.gdriveToken = tok && tok.access_token ? {
      access_token: String(tok.access_token),
      expires_at: Number(tok.expires_at) || 0
    } : null;

    store.gdriveEmail = String(body.gdriveEmail || (user && user.email) || '');
    store.lastError = '';
    save();
    scheduleTokenRefresh();
    emit();
  }

  /* ---------------- Drive (선택 백업) ---------------- */

  function authHeaders(extra) {
    return Object.assign({
      Authorization: 'Bearer ' + tokenValue()
    }, extra || {});
  }

  function apiGet(pathAndQuery) {
    return request('GET', apiBase + pathAndQuery, authHeaders()).then(function (res) {
      if (res.status !== 200) throw driveError(res);
      try { return JSON.parse(res.text || '{}'); } catch (e) { throw gerr('bad-response'); }
    });
  }

  function apiSend(method, pathAndQuery, body, optHeaders) {
    var payload = Buffer.from(JSON.stringify(body || {}), 'utf8');
    var headers = authHeaders(Object.assign({
      'Content-Type': 'application/json; charset=UTF-8',
      'Content-Length': payload.length
    }, optHeaders || {}));
    return request(method, apiBase + pathAndQuery, headers, payload).then(function (res) {
      if (res.status !== 200 && res.status !== 201) throw driveError(res);
      try { return JSON.parse(res.text || '{}'); } catch (e) { return {}; }
    });
  }

  function findFolder() {
    var q = "name = '" + FOLDER_NAME + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    var url = '/drive/v3/files?q=' + encodeURIComponent(q) +
      '&fields=' + encodeURIComponent('files(id,name,trashed)') + '&pageSize=5';
    return apiGet(url).then(function (d) {
      var files = (d && d.files) || [];
      return files.length ? files[0].id : '';
    });
  }

  function ensureFolder() {
    return findFolder().then(function (id) {
      if (id) return id;
      return apiSend('POST', '/drive/v3/files?fields=id', {
        name: FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder'
      }).then(function (d) { return d && d.id ? d.id : ''; });
    });
  }

  function findFile(folderId, name) {
    var q = "name = '" + name + "' and '" + folderId + "' in parents and trashed = false";
    var url = '/drive/v3/files?q=' + encodeURIComponent(q) +
      '&fields=' + encodeURIComponent('files(id,name,size,modifiedTime)') + '&pageSize=5';
    return apiGet(url).then(function (d) {
      var files = (d && d.files) || [];
      return files.length ? files[0] : null;
    });
  }

  function downloadText(fileId) {
    return request('GET', apiBase + '/drive/v3/files/' + encodeURIComponent(fileId) + '?alt=media', authHeaders()).then(function (res) {
      if (res.status !== 200) throw driveError(res);
      return res.text;
    });
  }

  function multipartBody(metadata, content, mime) {
    var boundary = 'creamy' + crypto.randomBytes(12).toString('hex');
    var head = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) + '\r\n--' + boundary + '\r\nContent-Type: ' + mime + '\r\n\r\n';
    var tail = '\r\n--' + boundary + '--\r\n';
    return {
      boundary: boundary,
      body: Buffer.concat([Buffer.from(head, 'utf8'), Buffer.from(content, 'utf8'), Buffer.from(tail, 'utf8')])
    };
  }

  function createJsonFile(folderId, name, text) {
    var mp = multipartBody({ name: name, parents: [folderId] }, text, 'application/json');
    var headers = authHeaders({
      'Content-Type': 'multipart/related; boundary=' + mp.boundary,
      'Content-Length': mp.body.length
    });
    return request('POST', apiBase + '/upload/drive/v3/files?uploadType=multipart&fields=' +
      encodeURIComponent('id,name,modifiedTime'), headers, mp.body).then(function (res) {
      if (res.status !== 200 && res.status !== 201) throw driveError(res);
      try { return JSON.parse(res.text || '{}'); } catch (e) { return {}; }
    });
  }

  function updateJsonFile(fileId, text) {
    var payload = Buffer.from(text, 'utf8');
    var headers = authHeaders({
      'Content-Type': 'application/json; charset=UTF-8',
      'Content-Length': payload.length
    });
    return request('PATCH', apiBase + '/upload/drive/v3/files/' + encodeURIComponent(fileId) +
      '?uploadType=media&fields=' + encodeURIComponent('id,name,modifiedTime'), headers, payload)
      .then(function (res) {
        if (res.status !== 200) throw driveError(res);
        try { return JSON.parse(res.text || '{}'); } catch (e) { return {}; }
      });
  }

  function writeJsonFile(folderId, name, existing, value) {
    var text = JSON.stringify(value);
    if (existing && existing.id) return updateJsonFile(existing.id, text).then(function (d) { return d && d.id ? d : { id: existing.id }; });
    return createJsonFile(folderId, name, text);
  }

  function readJsonFile(folderId, name) {
    return findFile(folderId, name).then(function (f) {
      if (!f || !f.id) return { file: null, data: null };
      return downloadText(f.id).then(function (txt) {
        var data = null;
        try { data = JSON.parse(txt); } catch (e) { data = null; }
        return { file: f, data: data };
      });
    });
  }

  /* ---------------- LK 클라우드 동기화 조각들 ---------------- */

  function syncBookmarksLk(out) {
    return readRow(KEYS.sync).then(function (remote) {
      var rd = (remote.value && typeof remote.value === 'object' && !Array.isArray(remote.value)) ? remote.value : {};
      var bm = merge.mergeBookmarks(out.bookmarks, rd.bookmarks);
      var hs = merge.mergeHistory(out.history, rd.history);
      out.bookmarks = bm.list;
      out.history = hs.list;
      out.bookmarksPulled = bm.pulled;
      out.historyPulled = hs.pulled;
      var mergedHas = out.bookmarks.length > 0 || out.history.length > 0;
      /* 빈 로컬 목록으로 클라우드를 덮어쓰지 않는다. 올릴 내용도 없으면 행을 만들지 않는다. */
      if (!mergedHas) return null;
      var same = !!(remote.row && Array.isArray(rd.bookmarks) && Array.isArray(rd.history) &&
        JSON.stringify(rd.bookmarks) === JSON.stringify(out.bookmarks) &&
        JSON.stringify(rd.history) === JSON.stringify(out.history));
      if (same) return null;
      var payload = {
        app: 'creamy-browser',
        schema: SYNC_SCHEMA,
        origin: 'creamy-browser-pc',
        deviceId: store.deviceId,
        updatedAt: Date.now(),
        bookmarks: out.bookmarks,
        history: out.history
      };
      return writeRow(KEYS.sync, payload).then(function () { out.pushed = true; });
    });
  }

  function syncBagLk(out) {
    return readRow(KEYS.bag).then(function (remote) {
      var rd = remote.value;
      /* 모바일 v2.5.0 은 `bag` 키에 배열을 담고, `bags` 도 읽는다. 옛/야외 형식도 너그럽게 읽는다. */
      var remoteItems = Array.isArray(rd) ? rd : (rd && Array.isArray(rd.bag) ? rd.bag : (rd && Array.isArray(rd.bags) ? rd.bags : (rd && Array.isArray(rd.items) ? rd.items : [])));
      var bm = merge.mergeBag(out.bag, remoteItems);
      out.bag = bm.list;
      out.bagPulled = bm.pulled;
      if (!out.bag.length) return null;
      var same = !!(remote.row && JSON.stringify(remoteItems) === JSON.stringify(out.bag));
      if (same) return null;
      var payload = {
        bag: out.bag,
        updatedAt: Date.now(),
        deviceId: store.deviceId,
        origin: 'creamy-browser-pc'
      };
      return writeRow(KEYS.bag, payload).then(function () { out.pushed = true; });
    });
  }

  function normalizeOpenTabs(tabs) {
    var list = [];
    var seen = {};
    (Array.isArray(tabs) ? tabs : []).forEach(function (t) {
      if (!t || typeof t !== 'object') return;
      var url = String(t.url || '').trim();
      if (!/^https?:\/\//i.test(url)) return;
      if (url.indexOf('desktop-auth.html') >= 0) return;
      var key = url.replace(/\/+$/, '');
      if (seen[key]) return;
      seen[key] = 1;
      list.push({ url: url.slice(0, 4096), title: String(t.title || url).slice(0, 300), active: t.active === true });
      if (list.length >= 100) return;
    });
    return list;
  }

  function syncTabsLk(input, out) {
    var openTabs = normalizeOpenTabs(input.tabs);
    return readRow(KEYS.tabs).then(function (remote) {
      var rd = (remote.value && typeof remote.value === 'object' && !Array.isArray(remote.value)) ? remote.value : {};
      var devices = (rd.devices && typeof rd.devices === 'object' && !Array.isArray(rd.devices)) ? rd.devices : {};
      var now = Date.now();
      var nextDevices = {};
      Object.keys(devices).forEach(function (k) {
        var d = devices[k];
        if (!d || typeof d !== 'object') return;
        var ts = Number(d.updatedAt) || 0;
        if (k !== store.deviceId && ts && now - ts > TABS_DEVICE_TTL) return;
        if (k === store.deviceId) return;
        nextDevices[k] = d;
      });
      nextDevices[store.deviceId] = {
        deviceId: store.deviceId,
        name: store.deviceName,
        platform: 'windows',
        app: 'creamy-browser-pc',
        updatedAt: now,
        tabs: openTabs
      };
      var otherTabs = Object.keys(nextDevices).filter(function (k) { return k !== store.deviceId; }).map(function (k) {
        var d = nextDevices[k];
        return { deviceId: String(d.deviceId || k), name: String(d.name || ''), platform: String(d.platform || ''), app: String(d.app || ''), updatedAt: Number(d.updatedAt) || 0, tabs: Array.isArray(d.tabs) ? d.tabs : [] };
      });
      otherTabs.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
      out.otherTabs = otherTabs;
      var allDevices = otherTabs.map(function (d) { return { deviceId: d.deviceId, name: d.name, platform: d.platform, app: d.app, updatedAt: d.updatedAt, tabCount: d.tabs.length, thisPc: false }; });
      allDevices.unshift({ deviceId: store.deviceId, name: store.deviceName, platform: 'windows', app: 'creamy-browser-pc', updatedAt: now, tabCount: openTabs.length, thisPc: true });
      out.devices = allDevices;
      store.devices = allDevices;
      store.otherTabs = otherTabs;
      /* 이 기기의 열린 탭은 매번 최신으로 올린다(다른 기기의 항목은 그대로). */
      return writeRow(KEYS.tabs, { devices: nextDevices, updatedAt: now }).then(function () { out.pushed = true; });
    });
  }

  function syncSettingsLk(inputSettings, out) {
    if (!inputSettings || typeof inputSettings !== 'object') return Promise.resolve();
    var now = Date.now();
    var fields = {};
    merge.SETTINGS_KEYS.forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(inputSettings, k)) return;
      var v = merge.sanitizeSettingValue(k, inputSettings[k]);
      if (v !== undefined) fields[k] = v;
    });
    if (!Object.keys(fields).length) return Promise.resolve();

    /* 로컬 설정이 마지막으로 맞춘 값(settingsSeen)과 다르면 이번이 로컬 변경이다.
       첫 동기화(기준값 없음)는 로컬 변경으로 보지 않아 모바일 설정을 덮어쓰지 않는다. */
    var hasSeen = Object.keys(store.settingsSeen || {}).length > 0;
    var localChanged = false;
    Object.keys(fields).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(store.settingsSeen || {}, k) || store.settingsSeen[k] !== fields[k]) localChanged = true;
    });
    if (!store.settingsLocalAt) {
      if (hasSeen && localChanged) store.settingsLocalAt = now;
      store.settingsSeen = Object.assign({}, store.settingsSeen || {}, fields);
    } else if (localChanged) {
      store.settingsLocalAt = now;
      store.settingsSeen = Object.assign({}, store.settingsSeen || {}, fields);
    }

    return readRow(KEYS.settings).then(function (remote) {
      var rd = (remote.value && typeof remote.value === 'object' && !Array.isArray(remote.value)) ? remote.value : null;
      var remoteUpdatedAt = Number(rd && rd.updatedAt) || 0;
      var remoteDevice = String((rd && rd.deviceId) || '');
      var localAt = Number(store.settingsLocalAt) || 0;

      /* 모바일 v2.5.0 과 같은 규칙: 상대 기기가 더 최신이고 남의 기기면 그 설정을 받아온다. */
      if (rd && remoteUpdatedAt > localAt && remoteDevice !== store.deviceId) {
        var remoteFields = merge.fromCloudSettings(rd);
        var merged = Object.assign({}, fields, remoteFields);
        out.settings = merged;
        out.settingsPulled = merge.countSettingsDiff(fields, merged);
        store.settingsSeen = Object.assign({}, fields, remoteFields);
        store.settingsLocalAt = remoteUpdatedAt;
        save();
        return null;
      }

      if (rd && localAt <= remoteUpdatedAt) {
        /* 이 PC 가 마지막으로 올린 그대로거나 판단할 시각이 없다 — 아무것도 하지 않는다. */
        out.settings = fields;
        return null;
      }

      var myPayload = merge.toCloudSettings(fields, store.deviceId, localAt || now);
      if (rd && !merge.cloudSettingsDiffer(rd, myPayload)) {
        out.settings = fields;
        return null;
      }
      if (!rd && !localAt) {
        /* 올릴 내용도 없고 상대 설정도 없으면 빈 행을 만들지 않는다. */
        if (merge.cloudSettingsDiffer(myPayload, merge.toCloudSettings({}, '', 0))) return null;
      }
      return writeRow(KEYS.settings, myPayload).then(function () {
        if (!store.settingsLocalAt) store.settingsLocalAt = myPayload.updatedAt;
        store.settingsSeen = Object.assign({}, fields);
        save();
        out.settings = fields;
        out.pushed = true;
      });
    });
  }

  function syncVaultLk(out) {
    if (!store.passSyncEnabled) { out.passAction = 'off'; return Promise.resolve(); }
    return readRow(KEYS.pass).then(function (remote) {
      /* 모바일 v2.5.0 은 { lemon_pass_vault: vault, updatedAt } 로 저장한다. 옛 확인을 위해 벗은 값도 받는다. */
      var v = remote.value;
      var remoteVault = null;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        if (v.lemon_pass_vault && typeof v.lemon_pass_vault === 'object') remoteVault = v.lemon_pass_vault;
        else if (typeof v.salt === 'string' && typeof v.ct === 'string') remoteVault = v;
      }
      var decision = merge.decideVault(store.passVault, remoteVault);
      out.passAction = decision.action;
      if (decision.action === 'push') {
        var payload = { lemon_pass_vault: decision.vault, updatedAt: Date.now(), deviceId: store.deviceId };
        return writeRow(KEYS.pass, payload).then(function () {
          out.passPushed = true;
          out.pushed = true;
        });
      }
      if (decision.action === 'pull') {
        store.passVault = JSON.stringify(decision.vault);
        out.passVault = store.passVault;
        save();
      }
      return null;
    });
  }

  function pairPayload() {
    return {
      code: store.pairCode,
      deviceId: store.deviceId,
      deviceName: store.deviceName,
      platform: 'windows',
      app: 'creamy-browser-pc',
      updatedAt: store.pairUpdatedAt || Date.now()
    };
  }

  function syncPairLk() {
    if (!store.pairCode) { store.pairCode = makePairCode(); store.pairUpdatedAt = Date.now(); save(); }
    var payload = pairPayload();
    return readRow(KEYS.pair).then(function (remote) {
      var rd = (remote.value && typeof remote.value === 'object' && !Array.isArray(remote.value)) ? remote.value : null;
      if (rd && rd.code === payload.code && rd.deviceId === payload.deviceId && Number(rd.updatedAt) === Number(payload.updatedAt)) return null;
      return writeRow(KEYS.pair, payload);
    });
  }

  /* 모바일 v2.5.0 의 creamy-pair QR 문구: creamy-pair:#access_token=...&refresh_token=...&expires_in=...&email=...
     모바일 handlePairingPayload 가 이 문자열(또는 QR)을 그대로 읽어 LK 세션을 이어받는다. */
  function sessionExpiresIn() {
    var exp = sessionExpiry();
    if (!exp) return 3600;
    var sec = Math.round((exp - Date.now()) / 1000);
    return sec > 0 ? sec : 1;
  }

  function pairText() {
    var s = store.lkSession || {};
    var user = store.lkUser || {};
    var parts = ['access_token=' + encodeURIComponent(s.access_token || '')];
    if (s.refresh_token) parts.push('refresh_token=' + encodeURIComponent(s.refresh_token));
    parts.push('expires_in=' + sessionExpiresIn());
    if (user.email) parts.push('email=' + encodeURIComponent(user.email));
    return 'creamy-pair:#' + parts.join('&');
  }

  /* 만료 5분 전이면 먼저 갱신한 뒤 최신 토큰으로 QR 문구를 만든다.
     force=true 면 refresh_token 을 한 번 회전해 새 QR 을 만든다(예전 QR은 무효가 된다). */
  function getPairPayload(force) {
    if (!hasLkSession()) return Promise.resolve({ ok: false, error: 'not-linked', pairing: pairingSnapshot() });
    function build() { return { ok: true, payload: pairText(), pairing: pairingSnapshot() }; }
    return ensureLkToken({ force: force === true }).then(function () { return build(); }, function (e) {
      if (e && e.code === 'lk-expired') return { ok: false, error: 'lk-expired', pairing: pairingSnapshot() };
      if (e && e.code === 'network') return build();
      return { ok: false, error: (e && e.code) || 'lk-refresh-failed', pairing: pairingSnapshot() };
    });
  }

  function normalizeInboxItem(it) {
    var kind = String(it.kind || '');
    var hasContent = it.content !== undefined && it.content !== null;
    var content = String(hasContent ? it.content : (it.text || it.url || '')).trim();
    var url = '';
    if (/^https?:\/\//i.test(String(it.url || ''))) url = String(it.url).trim();
    else if (kind === 'url' && /^https?:\/\//i.test(content)) url = content;
    var ts = Number(it.ts || it.createdAt || it.time) || 0;
    return {
      id: String(it.id || ''),
      kind: url ? 'url' : (kind || 'text'),
      url: url,
      title: String(it.title || ''),
      content: content,
      text: url ? '' : content,
      fromId: String(it.fromId || it.from || ''),
      fromName: String(it.fromName || ''),
      ts: ts,
      consumed: Array.isArray(it.consumed) ? it.consumed.slice() : []
    };
  }

  function readInbox() {
    return readRow(KEYS.inbox).then(function (r) {
      var v = r.value;
      var items = Array.isArray(v) ? v : (v && Array.isArray(v.items) ? v.items : []);
      return { items: items.filter(function (x) { return x && typeof x === 'object'; }), updatedAt: Number(v && v.updatedAt) || r.updatedAt || 0 };
    });
  }

  /* 이 PC 가 아직 받지 않은 받은 항목(다른 기기가 보낸 것). */
  function pendingInboxItems(inbox) {
    var now = Date.now();
    var seen = Array.isArray(store.inboxSeen) ? store.inboxSeen : [];
    var out = [];
    (inbox.items || []).forEach(function (raw) {
      var it = normalizeInboxItem(raw);
      if (!it.id) return;
      if (it.fromId === store.deviceId) return;
      if (it.consumed.indexOf(store.deviceId) >= 0) return;
      if (seen.indexOf(it.id) >= 0) return;
      if (it.ts && now - it.ts > INBOX_TTL) return;
      if (!it.url && !it.content) return;
      out.push(it);
    });
    return out;
  }

  function pollInbox() {
    if (!hasLkSession()) return Promise.resolve({ ok: false, error: 'not-linked', items: [] });
    return readInbox().then(function (inbox) {
      var items = pendingInboxItems(inbox);
      if (items.length) {
        var seen = (Array.isArray(store.inboxSeen) ? store.inboxSeen.slice() : []);
        items.forEach(function (it) { if (seen.indexOf(String(it.id)) < 0) seen.push(String(it.id)); });
        store.inboxSeen = seen.slice(-200);
        save();
        try { if (onInbox) onInbox(items); } catch (e) { }
      }
      return { ok: true, items: items };
    }, function (e) {
      return { ok: false, error: (e && e.code) || 'network', items: [] };
    });
  }

  function consumeInbox(id) {
    var itemId = String(id || '');
    if (!itemId) return Promise.resolve({ ok: false, error: 'bad-id' });
    if (!hasLkSession()) return Promise.resolve({ ok: false, error: 'not-linked' });
    return readInbox().then(function (inbox) {
      var found = false;
      var items = inbox.items.map(function (it) {
        if (String(it.id || '') !== itemId) return it;
        var consumed = Array.isArray(it.consumed) ? it.consumed.slice() : [];
        if (consumed.indexOf(store.deviceId) < 0) consumed.push(store.deviceId);
        found = true;
        var copy = {};
        Object.keys(it).forEach(function (k) { copy[k] = it[k]; });
        copy.consumed = consumed;
        return copy;
      });
      if (!found) return { ok: true, found: false };
      return writeRow(KEYS.inbox, { items: items, updatedAt: Date.now() }).then(function () {
        return { ok: true, found: true };
      });
    });
  }

  function sendToDevice(input) {
    input = input || {};
    var url = String(input.url || '').trim().slice(0, 4096);
    var text = String(input.text || '').trim().slice(0, 4000);
    var title = String(input.title || '').trim().slice(0, 300);
    if (!url && !text) return Promise.resolve({ ok: false, error: 'empty' });
    if (!hasLkSession()) return Promise.resolve({ ok: false, error: 'not-linked' });
    return readInbox().then(function (inbox) {
      /* 모바일 v2.5.0 이 읽는 필드: id · fromId · fromName · kind(url|text) · title · content · ts · consumed */
      var item = {
        id: 'pc_' + Date.now().toString(36) + '_' + crypto.randomBytes(4).toString('hex'),
        fromId: store.deviceId,
        fromName: store.deviceName,
        kind: url ? 'url' : 'text',
        title: title,
        content: url || text,
        ts: Date.now(),
        consumed: []
      };
      var items = [item].concat(inbox.items.filter(function (x) { return x && String(x.id || '') !== item.id; })).slice(0, INBOX_CAP);
      return writeRow(KEYS.inbox, { items: items, updatedAt: Date.now() }).then(function () {
        return { ok: true, item: normalizeInboxItem(item) };
      });
    }).catch(function (e) {
      return { ok: false, error: (e && e.code) || 'lk-network', detail: String((e && e.message) || '') };
    });
  }

  function regeneratePair() {
    store.pairCode = makePairCode();
    store.pairUpdatedAt = Date.now();
    save();
    emit();
    var base = { ok: true, pairing: pairingSnapshot() };
    if (!hasLkSession()) return Promise.resolve(base);
    return writeRow(KEYS.pair, pairPayload()).then(function () {
      return base;
    }, function (e) {
      return { ok: true, synced: false, error: (e && e.code) || 'lk-network', pairing: pairingSnapshot() };
    });
  }

  /* ---------------- Drive 백업 실행 ---------------- */

  function runDriveBackup(input, out) {
    return ensureFolder().then(function (folderId) {
      if (!folderId) throw gerr('folder-create-failed');
      var chain = Promise.resolve();
      if (!input.passOnly) {
        chain = readJsonFile(folderId, SYNC_NAME).then(function (remote) {
          var remoteData = (remote.data && typeof remote.data === 'object') ? remote.data : {};
          var bm = merge.mergeBookmarks(out.bookmarks, remoteData.bookmarks);
          var hs = merge.mergeHistory(out.history, remoteData.history);
          out.bookmarks = bm.list;
          out.history = hs.list;
          if (!out.bookmarksPulled) out.bookmarksPulled = bm.pulled;
          if (!out.historyPulled) out.historyPulled = hs.pulled;
          var remoteHas = (Array.isArray(remoteData.bookmarks) && remoteData.bookmarks.length > 0) ||
            (Array.isArray(remoteData.history) && remoteData.history.length > 0);
          var mergedHas = out.bookmarks.length > 0 || out.history.length > 0;
          /* 빈 목록으로 Drive 백업을 덮어쓰지 않는다. */
          if (remoteHas && !mergedHas) return null;
          if (!mergedHas) return null;
          var payload = {
            app: 'creamy-browser',
            schema: SYNC_SCHEMA,
            origin: 'creamy-browser-pc',
            updatedAt: Date.now(),
            bookmarks: out.bookmarks,
            history: out.history
          };
          return writeJsonFile(folderId, SYNC_NAME, remote.file, payload).then(function () {
            out.pushed = true;
          });
        });
      }

      return chain.then(function () {
        if (!store.passSyncEnabled) { if (out.passAction === 'off' || !out.passAction) out.passAction = 'off'; return null; }
        return readJsonFile(folderId, SNAP_NAME).then(function (remote) {
          var snap = (remote.data && typeof remote.data === 'object') ? remote.data : null;
          var remoteVault = snap && snap.keys ? snap.keys[PASS_KEY] : null;
          var decision = merge.decideVault(store.passVault, remoteVault);
          if (out.passAction === 'off' || !out.passAction) out.passAction = decision.action;
          if (decision.action === 'push') {
            var next = merge.withVault(snap, decision.vault);
            return writeJsonFile(folderId, SNAP_NAME, remote.file, next).then(function () {
              out.passPushed = true;
            });
          }
          if (decision.action === 'pull') {
            store.passVault = JSON.stringify(decision.vault);
            out.passVault = store.passVault;
            out.passAction = 'pull';
            save();
          }
          return null;
        });
      });
    });
  }

  /* ---------------- 동기화 실행 ---------------- */

  function run(input) {
    input = input || {};
    if (busy) return Promise.resolve({ ok: false, error: 'busy' });
    var lkReady = hasLkSession();
    if (!store.lkUser && !store.lkSession) return Promise.resolve({ ok: false, error: 'not-linked' });
    if (!lkReady && !tokenValue()) return Promise.resolve({ ok: false, error: 'not-linked' });

    busy = true;
    emit();
    var out = {
      ok: false,
      bookmarks: Array.isArray(input.bookmarks) ? input.bookmarks : [],
      history: Array.isArray(input.history) ? input.history : [],
      bag: Array.isArray(input.bag) ? input.bag : [],
      settings: null,
      devices: null,
      otherTabs: null,
      passVault: store.passVault || '',
      passAction: 'off',
      bookmarksPulled: 0,
      historyPulled: 0,
      bagPulled: 0,
      settingsPulled: 0,
      lkSynced: false,
      driveBackup: false,
      driveSkipped: '',
      pushed: false,
      passPushed: false,
      inbox: []
    };

    var chain = Promise.resolve();

    /* 1. LK 클라우드 — 기본 동기화 */
    if (lkReady && input.driveOnly !== true) {
      chain = chain.then(function () {
        return ensureLkToken({});
      }).then(function () {
        if (input.passOnly) return syncVaultLk(out);
        return syncBookmarksLk(out)
          .then(function () { return syncBagLk(out); })
          .then(function () { return syncTabsLk(input, out); })
          .then(function () { return syncSettingsLk(input.settings, out); })
          .then(function () { return syncVaultLk(out); })
          .then(function () { return syncPairLk(); });
      }).then(function () {
        out.lkSynced = true;
        return pollInbox().then(function (r) {
          out.inbox = Array.isArray(r.items) ? r.items : [];
        });
      });
    }

    /* 2. Google Drive — 선택적 보조 백업. 토큰이 없거나 만료면 조용히 건너뛴다. */
    chain = chain.then(function () {
      if (input.lkOnly === true) { out.driveSkipped = 'off'; return null; }
      if (!tokenValue()) { out.driveSkipped = 'drive-missing'; return null; }
      if (tokenExpired()) { out.driveSkipped = 'drive-expired'; return null; }
      return runDriveBackup(input, out).then(function () {
        out.driveBackup = true;
      }, function (e) {
        out.driveBackup = false;
        out.driveSkipped = (e && e.code) || 'drive-error';
      });
    });

    return chain.then(function () {
      busy = false;
      out.ok = true;
      store.lastSyncAt = Date.now();
      store.lastSync = {
        ts: store.lastSyncAt,
        bookmarks: out.bookmarks.length,
        history: out.history.length,
        bag: out.bag.length,
        lk: out.lkSynced,
        drive: out.driveBackup,
        bookmarksPulled: out.bookmarksPulled,
        historyPulled: out.historyPulled,
        bagPulled: out.bagPulled,
        settingsPulled: out.settingsPulled,
        passAction: out.passAction,
        inbox: out.inbox.length
      };
      store.lastError = '';
      save();
      emit();
      return out;
    }, function (e) {
      busy = false;
      var code = (e && e.code) || 'sync-failed';
      store.lastError = code;
      save();
      emit();
      out.ok = false;
      out.error = code;
      out.detail = String((e && e.message) || '');
      return out;
    });
  }

  function logout() {
    clearTimers();
    store.lkUser = null;
    store.lkSession = null;
    store.lkExpired = false;
    store.gdriveToken = null;
    store.gdriveEmail = '';
    store.passSyncEnabled = false;
    store.lastError = '';
    store.devices = [];
    store.otherTabs = [];
    save();
    emit();
    return { ok: true, state: stateSnapshot() };
  }

  function setPassSync(enabled) {
    store.passSyncEnabled = enabled === true;
    save();
    emit();
    return { ok: true, state: stateSnapshot() };
  }

  function getVault() {
    return {
      ok: true,
      vault: store.passVault || '',
      passSyncEnabled: store.passSyncEnabled === true,
      count: merge.vaultCount(store.passVault),
      updatedAt: merge.vaultUpdatedAt(store.passVault)
    };
  }

  function saveVault(raw) {
    var text = typeof raw === 'string' ? raw : (raw && typeof raw === 'object' ? JSON.stringify(raw) : '');
    if (text.length > 4 * 1024 * 1024) return { ok: false, error: 'too-large' };
    var parsed = merge.parseVault(text);
    if (!parsed) return { ok: false, error: 'invalid-vault' };
    store.passVault = text;
    save();
    emit();
    return {
      ok: true,
      count: merge.vaultCount(text),
      updatedAt: merge.vaultUpdatedAt(text),
      passSyncEnabled: store.passSyncEnabled === true
    };
  }

  function clearVault() {
    store.passVault = '';
    save();
    emit();
    return { ok: true };
  }

  function cancelAuth() {
    var finish = pendingAuthFinish;
    pendingAuthFinish = null;
    closeAuthServer();
    authTarget = '';
    if (finish) finish({ ok: false, error: 'canceled' });
    emit();
    return { ok: true };
  }

  /* 진행 중인 인증 탭의 주소(없으면 ''). 인증 탭을 닫았다가 다시 열 때 쓴다. */
  function pendingAuthTarget() {
    return authServer ? authTarget : '';
  }

  /* 지금 토큰이 얼마나 남았는지 — 진단·테스트용. */
  function tokenInfo() {
    var s = store.lkSession;
    return {
      hasAccess: !!(s && s.access_token),
      hasRefresh: !!(s && s.refresh_token),
      expiresAt: sessionExpiry(),
      fresh: sessionFresh(),
      expired: store.lkExpired === true
    };
  }

  return {
    load: load,
    state: stateSnapshot,
    startAuth: startAuth,
    cancelAuth: cancelAuth,
    pendingAuthTarget: pendingAuthTarget,
    run: run,
    logout: logout,
    setPassSync: setPassSync,
    getVault: getVault,
    saveVault: saveVault,
    clearVault: clearVault,
    pollInbox: pollInbox,
    consumeInbox: consumeInbox,
    sendToDevice: sendToDevice,
    regeneratePair: regeneratePair,
    getPairPayload: getPairPayload,
    refreshToken: function (force) { return ensureLkToken({ force: force === true }); },
    tokenInfo: tokenInfo,
    device: function () { return { deviceId: store.deviceId, deviceName: store.deviceName }; }
  };
}

module.exports = {
  createSync: createSync,
  DEFAULT_AUTH_URL: DEFAULT_AUTH_URL,
  DEFAULT_SUPABASE_URL: DEFAULT_SUPABASE_URL,
  DEFAULT_SUPABASE_ANON: DEFAULT_SUPABASE_ANON,
  FOLDER_NAME: FOLDER_NAME,
  SYNC_NAME: SYNC_NAME,
  SNAP_NAME: SNAP_NAME,
  PASS_KEY: PASS_KEY,
  KEYS: KEYS
};
