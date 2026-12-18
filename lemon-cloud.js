/* ============================================================
   Lemon soft · Cloud engine  (lemon-cloud.js)
   ------------------------------------------------------------
   Supabase 를 쓰기 위한 의존성 없는 경량 REST/Auth 래퍼.

   · 설정(Project URL · anon key)이 없으면 아무 오류 없이 로컬 모드로 동작한다.
       - 로컬 모드: 로그인 UI 는 "클라우드 미연결" 안내, 공유 링크는 이 기기의
         localStorage 에만 남는다.
   · 설정이 있으면
       1) 공용 로그인/회원가입/로그아웃 (이메일·비밀번호 + Google OAuth)
          — 짧은 공유 링크의 작성자 확인과 관리자 콘솔 로그인에만 쓴다.
       2) 짧은 공유 링크 — shared_pages 테이블 + view.html?id=짧은코드
       3) 원격 설정/광고 — site_config / site_ads 를 읽어 전 방문자에게 반영

   · 개인 작업물의 백업·복원은 이 파일이 하지 않는다.
     이용자 본인의 Google Drive 로 옮긴다(lemon-gdrive.js).

   설정 우선순위
     window.LEMON_CLOUD_CONFIG  (lemon-cloud-config.js 로 배포)
     > localStorage['lemon_cloud_cfg']  (관리자 콘솔에서 저장)
   스키마는 supabase_schema.sql 한 번 실행으로 끝난다.
   ============================================================ */
(function () {
  'use strict';

  if (window.LemonCloud && window.LemonCloud.__v) return;

  var doc = document;

  var K_CFG = 'lemon_cloud_cfg';
  var K_SESSION = 'lemon_cloud_session';
  var K_LOCAL_SHARES = 'lemon_shares_v1';
  /* LK Google 로그인이 함께 받아 오는 Google Drive 접근 범위.
     한 번의 로그인으로 개인 백업까지 이어지도록 drive.file 을 함께 요청한다. */
  var DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
  var K_PROVIDER = 'lemon_cloud_provider_v1';   /* sessionStorage — Drive 엔진으로 넘기는 토큰 인계 */
  var K_OAUTH_DRIVE = 'lemon_cloud_oauth_drive'; /* sessionStorage — drive 범위를 요청한 로그인이었는지 */

  /* ---------------- 상태 ---------------- */
  var cfg = null;
  var session = null;
  var initP = null;
  var remoteReady = false;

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
  function drop(key) { try { localStorage.removeItem(key); } catch (e) { } }

  /* 탭을 닫으면 사라지는 임시 값 — 토큰 인계와 재시도 표시에만 쓴다. */
  function sread(key, fb) {
    try {
      var raw = sessionStorage.getItem(key);
      if (!raw) return fb;
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fb : v;
    } catch (e) { return fb; }
  }
  function swrite(key, val) {
    try { sessionStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function sdrop(key) { try { sessionStorage.removeItem(key); } catch (e) { } }

  function utf8Bytes(str) {
    str = String(str === null || str === undefined ? '' : str);
    try { if (window.TextEncoder) return new TextEncoder().encode(str).length; } catch (e) { }
    try { return unescape(encodeURIComponent(str)).length; } catch (e) { }
    return str.length;
  }
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function normUrl(u) {
    var s = String(u || '').trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(s)) return '';
    return s;
  }
  function isConfigured(c) { return !!(c && normUrl(c.url) && String(c.anonKey || '').trim()); }
  /* init() 전에 다른 함수가 먼저 불려도 설정을 스스로 읽는다. */
  function cfgReady() { if (!cfg) cfg = loadConfig(); return isConfigured(cfg); }

  function loadConfig() {
    /* 이 브라우저에서 직접 저장한 설정이 있으면 그것을 먼저 쓰고,
       없으면 배포된 공용 설정(lemon-cloud-config.js)을 쓴다. */
    var local = readJSON(K_CFG, null);
    if (isConfigured(local)) return { url: normUrl(local.url), anonKey: String(local.anonKey).trim() };
    var c = window.LEMON_CLOUD_CONFIG;
    if (isConfigured(c)) return { url: normUrl(c.url), anonKey: String(c.anonKey).trim() };
    return { url: '', anonKey: '' };
  }

  function ensureConfigFile() {
    /* 배포된 공용 설정 파일(lemon-cloud-config.js)을 한 번 읽어본다.
       파일이 없거나 비어 있으면 조용히 넘어간다. */
    if (window.LEMON_CLOUD_CONFIG) return Promise.resolve();
    return new Promise(function (resolve) {
      var base = scriptBase();
      var s = doc.createElement('script');
      s.src = base + 'lemon-cloud-config.js';
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      (doc.head || doc.documentElement).appendChild(s);
      setTimeout(resolve, 1800);
    });
  }

  function scriptBase() {
    try {
      var cs = doc.currentScript;
      if (!cs || !cs.src) {
        /* ?v= 같은 캐시 버스팅 쿼리가 붙어도 찾도록 부분 일치로 본다. */
        var list = doc.querySelectorAll('script[src*="lemon-cloud.js"]');
        cs = list[list.length - 1];
      }
      return String(cs && cs.src || '').replace(/[?#].*$/, '').replace(/[^/]*$/, '');
    } catch (e) { return ''; }
  }

  /* ---------------- 세션 ---------------- */
  function saveSession(s) { session = s; writeJSON(K_SESSION, s); }
  function loadSession() {
    var s = readJSON(K_SESSION, null);
    session = s && s.access_token ? s : null;
    return session;
  }
  function clearSession() { session = null; drop(K_SESSION); emit('signed-out'); }

  /* 다른 탭(auth.html 등)에서 로그인/로그아웃하면 이 탭의 메모리 세션은 낡는다.
     저장된 세션과 메모리 세션이 다르면 다시 읽어 맞춘다. */
  function loadSessionIfChanged() {
    var cur = session && session.access_token;
    var raw = readJSON(K_SESSION, null);
    var tok = raw && raw.access_token;
    if (tok && tok !== cur) { session = raw; }
    return session;
  }
  function reloadSession() {
    var prev = session && session.access_token;
    loadSession();
    var now = session && session.access_token;
    if (prev === now) return session;
    if (now) emit('signed-in', sessionUser());
    else emit('signed-out');
    return session;
  }
  function watchSession() {
    try {
      window.addEventListener('storage', function (e) {
        if (!e || e.key === K_SESSION || e.key === null) reloadSession();
      });
    } catch (e) { }
    try {
      window.addEventListener('focus', function () { reloadSession(); });
      doc.addEventListener('visibilitychange', function () {
        if (doc.visibilityState !== 'hidden') reloadSession();
      });
    } catch (e) { }
  }

  function emit(name, detail) {
    try { window.dispatchEvent(new CustomEvent('lemoncloud:' + name, { detail: detail || {} })); } catch (e) { }
  }

  function sessionUser() {
    if (!session) return null;
    return session.user || null;
  }

  function tokenExpired() {
    if (!session) return true;
    if (!session.expires_at) return false;
    return Date.now() > (session.expires_at - 60000);
  }

  /* ---------------- HTTP ---------------- */
  function headers(extra) {
    var h = { apikey: cfg.anonKey, 'Content-Type': 'application/json' };
    var tok = session && session.access_token;
    h.Authorization = 'Bearer ' + (tok || cfg.anonKey);
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  var REQUEST_TIMEOUT_MS = 15000;

  function timeoutError() {
    var e = new Error('request-timeout');
    e.status = 0;
    e.code = 'request-timeout';
    return e;
  }

  function request(path, opts) {
    opts = opts || {};
    if (!cfgReady()) {
      return Promise.reject(new Error('cloud-not-configured'));
    }
    var url = cfg.url + path;
    var init = {
      method: opts.method || 'GET',
      headers: headers(opts.headers || {}),
      cache: 'no-store'
    };
    if (opts.body !== undefined) init.body = JSON.stringify(opts.body);
    var ms = (typeof opts.timeout === 'number' && opts.timeout > 0) ? opts.timeout : REQUEST_TIMEOUT_MS;
    /* 응답이 끝나지 않아도 무한 대기하지 않도록 15초 상한을 둔다. */
    var aborter = null;
    if (typeof AbortController === 'function') {
      try { aborter = new AbortController(); init.signal = aborter.signal; } catch (e) { aborter = null; delete init.signal; }
    }
    var timer = null;
    var timedOut = false;
    var work = fetch(url, init).then(function (r) {
      return r.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!r.ok) {
          var err = new Error((data && (data.message || data.error_description || data.msg || data.hint)) || ('HTTP ' + r.status));
          err.status = r.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
    var guard = new Promise(function (resolve, reject) {
      timer = setTimeout(function () {
        timedOut = true;
        if (aborter) { try { aborter.abort(); } catch (e) { } }
        reject(timeoutError());
      }, ms);
    });
    return Promise.race([work, guard]).then(function (data) {
      if (timer) { clearTimeout(timer); timer = null; }
      return data;
    }, function (err) {
      if (timer) { clearTimeout(timer); timer = null; }
      if (timedOut) throw timeoutError();
      throw err;
    });
  }

  function refreshToken() {
    if (!session || !session.refresh_token) return Promise.reject(new Error('no-refresh-token'));
    return request('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', body: { refresh_token: session.refresh_token }
    }).then(function (d) {
      var u = session.user;
      var rec = {
        access_token: d.access_token,
        refresh_token: d.refresh_token || session.refresh_token,
        expires_at: d.expires_in ? Date.now() + d.expires_in * 1000 : 0,
        user: d.user || u
      };
      /* 세션을 새로 받아도 LK Google 로그인이 넘긴 Drive 토큰은 남은 시간 동안 유지한다. */
      if (session.provider_token && Number(session.provider_expires_at) > Date.now()) {
        rec.provider_token = session.provider_token;
        rec.provider_refresh_token = session.provider_refresh_token || '';
        rec.provider_got_at = session.provider_got_at || 0;
        rec.provider_expires_at = session.provider_expires_at || 0;
      }
      saveSession(rec);
      return session;
    });
  }

  function ensureToken() {
    if (!session) return Promise.resolve(null);
    if (!tokenExpired()) return Promise.resolve(session);
    return refreshToken().catch(function () { clearSession(); return null; });
  }

  function rest(path, opts) {
    loadSessionIfChanged();
    return ensureToken().then(function () { return request(path, opts); });
  }

  /* ---------------- 인증 ---------------- */

  /* Google OAuth 가 함께 돌려준 provider_token 을 세션에 남긴다.
     drive.file 범위를 함께 승인받았다면 이 토큰으로 Google Drive 백업이 곧바로 열린다.
     만료(약 1시간)가 지나면 쓰지 않는다 — 이후에는 기존 Drive 엔진의 갱신·재연결을 따른다. */
  function providerFields(d) {
    var got = Date.now();
    var sec = Number(d.provider_expires_in) > 0 ? Number(d.provider_expires_in) : 3600;
    return {
      provider_token: String(d.provider_token || ''),
      provider_refresh_token: String(d.provider_refresh_token || ''),
      provider_got_at: got,
      provider_expires_at: got + sec * 1000
    };
  }

  function storeAuth(d) {
    var u = d.user || null;
    var rec = {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: d.expires_in ? Date.now() + d.expires_in * 1000 : 0,
      user: u
    };
    if (d.provider_token) {
      var pf = providerFields(d);
      rec.provider_token = pf.provider_token;
      rec.provider_refresh_token = pf.provider_refresh_token;
      rec.provider_got_at = pf.provider_got_at;
      rec.provider_expires_at = pf.provider_expires_at;
    } else if (session && session.provider_token && Number(session.provider_expires_at) > Date.now()) {
      rec.provider_token = session.provider_token;
      rec.provider_refresh_token = session.provider_refresh_token || '';
      rec.provider_got_at = session.provider_got_at || 0;
      rec.provider_expires_at = session.provider_expires_at || 0;
    }
    saveSession(rec);
    /* 방금 로그인한 세션이다 — 이 기기의 기존 기록이 원격 로그아웃 상태였더라도 되살린다. */
    freshAuth = true;
    emit('signed-in', u);
    return u;
  }

  /* provider_token 인계 — sessionStorage 에 한 벌 남기고, Drive 엔진에는 곧바로 알린다.
     화면이 늦게 로드되어도 같은 탭에서 이어받을 수 있고, 다른 페이지로 옮겨도
     세션 기록의 토큰으로 adoptFromSession() 이 자동 연결한다. */
  function handoffProvider(rec) {
    var info = {
      access_token: String(rec.provider_token || ''),
      expires_at: Number(rec.provider_expires_at) || 0,
      got_at: Number(rec.provider_got_at) || Date.now(),
      email: String((rec.user && rec.user.email) || '')
    };
    if (!info.access_token) return null;
    swrite(K_PROVIDER, info);
    try {
      window.dispatchEvent(new CustomEvent('lemoncloud:provider-token', {
        detail: { accountEmail: info.email, expires_at: info.expires_at }
      }));
    } catch (e) { }
    return info;
  }

  /* 지금 쓸 수 있는 provider_token — 세션 기록 우선, 없으면 이 탭의 인계값. */
  function providerToken() {
    var now = Date.now();
    var p = null;
    if (session && session.provider_token) {
      p = {
        access_token: String(session.provider_token),
        expires_at: Number(session.provider_expires_at) || 0,
        got_at: Number(session.provider_got_at) || 0,
        email: String((session.user && session.user.email) || '')
      };
    }
    if (!p || !p.access_token || (p.expires_at && now > (Number(p.expires_at) - 60000))) {
      var st = sread(K_PROVIDER, null);
      p = (st && st.access_token) ? {
        access_token: String(st.access_token),
        expires_at: Number(st.expires_at) || 0,
        got_at: Number(st.got_at) || 0,
        email: String(st.email || '')
      } : null;
    }
    if (!p || !p.access_token) return null;
    if (p.expires_at && now > (Number(p.expires_at) - 60000)) return null;
    return p;
  }

  var lastAuthErr = null;

  function consumeRedirect() {
    try {
      var h = location.hash && location.hash.charAt(0) === '#' ? location.hash.slice(1) : '';
      if (!h) return null;
      var p = new URLSearchParams(h);
      var at = p.get('access_token');
      var err = p.get('error');
      /* OAuth 실패(범위 거부 등)도 확인한다 — drive 범위 요청이 막힌 경우를 화면이 안내한다. */
      if (!at && !err) return null;
      var d = {
        access_token: at || '',
        refresh_token: p.get('refresh_token') || '',
        expires_in: parseInt(p.get('expires_in'), 10) || 3600,
        provider_token: p.get('provider_token') || '',
        provider_refresh_token: p.get('provider_refresh_token') || '',
        user: null
      };
      if (err) {
        d.error = String(err);
        d.error_description = String(p.get('error_description') || p.get('error_code') || '');
      }
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      return d;
    } catch (e) { return null; }
  }

  /* 회원가입 — 이메일 확인이 필요한지 확실히 구분해 돌려준다.
     Supabase 는 확인이 필요하면 session(access_token) 없이 user 만 돌려주고,
     이미 가입된 미확인 계정이면 identities 가 빈 배열로 온다. 두 경우 모두 pending. */
  /* 인증 메일의 'Confirm email address' 링크가 돌아올 주소.
     지정하지 않으면 이 페이지가 있는 폴더의 auth.html 로 돌려보낸다.
     (Supabase 대시보드의 Redirect URLs 에 이 주소가 등록되어 있어야 한다) */
  function defaultEmailRedirect() {
    try {
      var base = location.origin + location.pathname.replace(/[^/]*$/, '');
      return base + 'auth.html';
    } catch (e) { return 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/auth.html'; }
  }

  function signUp(email, password, opts) {
    opts = opts || {};
    var redirect = String(opts.emailRedirectTo || defaultEmailRedirect());
    var body = { email: email, password: password };
    body.options = { emailRedirectTo: redirect };
    if (opts.data && typeof opts.data === 'object') body.data = opts.data;
    return request('/auth/v1/signup', { method: 'POST', body: body })
      .then(function (d) {
        var u = (d && d.user) || null;
        var ids = (u && Array.isArray(u.identities)) ? u.identities : null;
        var unconfirmed = !!(u && !u.email_confirmed_at && ids && ids.length === 0);
        if (d && d.access_token && !unconfirmed) {
          storeAuth(d);
          return { ok: true, pending: false, user: u };
        }
        return { ok: true, pending: true, user: u, needsConfirm: true };
      });
  }

  /* 인증 코드 확인(6~8자리) — 성공하면 세션을 저장해 바로 로그인 상태가 된다.
     Supabase 메일 템플릿에 {{ .Token }} 이 있어야 숫자 코드가 발송된다.
     OTP 길이 설정이 8자리였던 시기에 발송된 코드도 들어올 수 있어 8자리까지 받는다. */
  function verifySignupCode(email, token) {
    var mail = String(email || '').trim();
    var code = String(token || '').replace(/\D/g, '').slice(0, 8);
    if (!mail) return Promise.reject(new Error('email-required'));
    if (!code) return Promise.reject(new Error('token-required'));
    return request('/auth/v1/verify', {
      method: 'POST',
      body: { type: 'signup', email: mail, token: code }
    }).then(function (d) {
      if (d && d.access_token) {
        storeAuth(d);
        return { ok: true, user: d.user || null, session: true };
      }
      return { ok: true, user: (d && d.user) || null, session: false };
    });
  }

  /* 인증 메일 다시 보내기 */
  function resendConfirm(email) {
    return request('/auth/v1/resend', {
      method: 'POST',
      body: { type: 'signup', email: String(email || '').trim() }
    });
  }

  function signIn(email, password) {
    return request('/auth/v1/token?grant_type=password', {
      method: 'POST', body: { email: email, password: password }
    }).then(function (d) {
      var u = storeAuth(d);
      return { ok: true, user: u };
    });
  }

  function signOut() {
    /* 이 기기의 세션 기록도 끝난 것으로 남겨, 다른 기기 목록에서 사라지게 한다. */
    var had = !!session;
    var rev = had ? revokeDeviceSession(getDeviceId()).catch(function () { }) : Promise.resolve(null);
    var p = rev.then(function () {
      return had ? request('/auth/v1/logout', { method: 'POST' }).catch(function () { }) : null;
    });
    return p.then(function () { stopSessionTracking(); clearSession(); return { ok: true }; });
  }

  /* 다른 기기의 로그인 세션만 만료시킨다 — 이 기기의 세션은 그대로 남긴다.
     Supabase Auth(GoTrue) 의 logout?scope=others 를 그대로 쓴다. */
  function signOutOthers() {
    if (!session) return Promise.reject(loginRequired());
    return rest('/auth/v1/logout?scope=others', { method: 'POST' }).then(function () {
      return { ok: true };
    });
  }

  function recover(email) {
    return request('/auth/v1/recover', { method: 'POST', body: { email: email } });
  }

  /* 계정 정보 갱신 — 표시 이름(user_metadata) · 비밀번호.
     Supabase Auth 의 PUT /auth/v1/user 를 그대로 쓴다. */
  function updateUser(patch) {
    if (!session) return Promise.reject(new Error('login-required'));
    return rest('/auth/v1/user', { method: 'PUT', body: patch || {} }).then(function (u) {
      if (u && u.id) {
        session.user = u;
        saveSession(session);
        emit('user-updated', u);
      }
      return u;
    });
  }

  /* Google 로그인 — 기본으로 drive.file 범위를 함께 요청한다.
     opts.drive === false 면 LK 계정 로그인만 한다(범위 요청이 거부됐을 때의 대비책). */
  function signInWithGoogle(opts) {
    opts = opts || {};
    if (!cfgReady()) return false;
    var back = String(opts.redirectTo || (location.origin + location.pathname));
    var url = cfg.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(back);
    if (opts.drive === false) {
      sdrop(K_OAUTH_DRIVE);
    } else {
      url += '&scopes=' + encodeURIComponent(DRIVE_SCOPE);
      swrite(K_OAUTH_DRIVE, '1');
    }
    location.href = url;
    return true;
  }

  /* 방금 Google 로그인이 drive 범위를 요청했는지 — 실패 안내와 재시도 판단에 쓴다. */
  function googleDriveScopeRequested() {
    return sread(K_OAUTH_DRIVE, '') === '1';
  }
  function clearGoogleDriveScope() { sdrop(K_OAUTH_DRIVE); }

  function authError() {
    if (lastAuthErr) return lastAuthErr;
    var e = sread('lemon_cloud_auth_error_v1', null);
    return e && e.error ? e : null;
  }

  function getUser() {
    if (!session) return Promise.resolve(null);
    return rest('/auth/v1/user').then(function (u) {
      if (u) { session.user = u; saveSession(session); }
      return u;
    });
  }

  /* ---------------- 원격 설정 / 광고 ---------------- */
  function fetchSiteData() {
    if (!cfgReady()) return Promise.resolve(null);
    return rest('/rest/v1/site_config?select=id,value')
      .then(function (rows) {
        var config = {};
        (rows || []).forEach(function (r) {
          if (!r || !r.id) return;
          if (r.id === 'notice' || r.id === 'home') config[r.id] = r.value;
          if (r.id === 'ads') config.ads = r.value;
          if (r.id === 'cloudinary') config.cloudinary = r.value;
        });
        return rest('/rest/v1/site_ads?select=id,data,enabled&order=sort_order.asc').then(function (adRows) {
          var ads = (adRows || []).map(function (r) {
            var d = r.data && typeof r.data === 'object' ? r.data : {};
            d.id = d.id || r.id;
            if (r.enabled === false) d.enabled = false;
            return d;
          });
          return { config: config, ads: ads };
        });
      });
  }

  function upsert(table, rows, conflict) {
    return rest('/rest/v1/' + table + (conflict ? '?on_conflict=' + conflict : ''), {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: rows
    });
  }

  function getConfigRow(id) {
    if (!isConfigured(cfg)) return Promise.resolve(null);
    return rest('/rest/v1/site_config?select=value&id=eq.' + encodeURIComponent(id))
      .then(function (rows) { return rows && rows[0] ? rows[0].value : null; }, function () { return null; });
  }

  function saveConfigRow(id, value) {
    if (!isConfigured(cfg) || !session) return Promise.resolve(null);
    return upsert('site_config', [{ id: id, value: value, updated_at: new Date().toISOString() }], 'id')
      .catch(function () { return null; });
  }

  function saveSiteData(config, ads) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(new Error('admin-login-required'));
    var rows = [];
    ['notice', 'home'].forEach(function (k) {
      if (config && config[k]) rows.push({ id: k, value: config[k], updated_at: new Date().toISOString() });
    });
    if (config && config.ads) rows.push({ id: 'ads', value: config.ads, updated_at: new Date().toISOString() });
    var p = rows.length ? upsert('site_config', rows, 'id') : Promise.resolve();

    return p.then(function () {
      if (!Array.isArray(ads)) return null;
      var payload = ads.map(function (a, i) {
        return {
          id: String(a.id || ('ad-' + i)),
          data: a,
          enabled: a.enabled !== false,
          position: a.position || 'feed',
          sort_order: a.order || i + 1,
          updated_at: new Date().toISOString()
        };
      });
      return upsert('site_ads', payload, 'id').then(function () {
        /* 원격에서 지워진 광고 정리 */
        return rest('/rest/v1/site_ads?select=id').then(function (cur) {
          var keep = {};
          payload.forEach(function (r) { keep[r.id] = 1; });
          var gone = (cur || []).filter(function (r) { return !keep[r.id]; });
          if (!gone.length) return null;
          return Promise.all(gone.map(function (r) {
            return rest('/rest/v1/site_ads?id=eq.' + encodeURIComponent(r.id), { method: 'DELETE' });
          }));
        });
      });
    });
  }

  function testConnection(url, key) {
    var u = normUrl(url), k = String(key || '').trim();
    if (!u || !k) return Promise.resolve({ ok: false, error: 'URL 과 anon key 를 모두 입력하세요.' });
    return fetch(u + '/rest/v1/site_config?select=id&limit=1', {
      headers: { apikey: k, Authorization: 'Bearer ' + k }, cache: 'no-store'
    }).then(function (r) {
      if (r.status === 401 || r.status === 403) return { ok: false, error: 'anon key 가 올바르지 않습니다 (HTTP ' + r.status + ').' };
      if (r.status === 404) {
        return { ok: true, schema: false, note: '연결은 되었지만 site_config 테이블이 없습니다. supabase_schema.sql 을 실행하세요.' };
      }
      if (!r.ok) return { ok: false, error: 'HTTP ' + r.status };
      return { ok: true, schema: true, note: '연결되었습니다.' };
    }).catch(function (e) {
      return { ok: false, error: '연결 실패: ' + (e && e.message ? e.message : '네트워크 오류') };
    });
  }

  /* ---------------- 관리자 전용: LK ID 계정 목록 ---------------- */
  /* auth.users 는 브라우저에서 직접 읽을 수 없다.
     supabase_schema.sql 의 admin_list_lk_accounts() 가
     관리자 이메일(public.admin_users)로 로그인한 세션에만 목록을 돌려준다. */
  function listAccounts() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) {
      var err = new Error('admin-login-required');
      err.status = 401;
      return Promise.reject(err);
    }
    return rest('/rest/v1/rpc/admin_list_lk_accounts', { method: 'POST', body: {} });
  }

  /* ---------------- 짧은 공유 링크 ---------------- */
  function shortId(n) {
    var abc = 'abcdefghijkmnpqrstuvwxyz23456789';
    var out = '';
    var arr = new Uint8Array(n || 8);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (var i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < arr.length; j++) out += abc[arr[j] % abc.length];
    return out;
  }

  function localShares() { return readJSON(K_LOCAL_SHARES, {}) || {}; }
  function saveLocalShare(rec) {
    var all = localShares();
    all[rec.id] = rec;
    /* 60개까지만 유지 */
    var ids = Object.keys(all);
    if (ids.length > 60) {
      ids.sort(function (a, b) { return (all[a].ts || 0) - (all[b].ts || 0); });
      while (ids.length > 60) delete all[ids.shift()];
    }
    writeJSON(K_LOCAL_SHARES, all);
  }

  function hitShare(id) {
    if (!isConfigured(cfg) || !id) return Promise.resolve(null);
    return request('/rest/v1/rpc/share_view_hit', { method: 'POST', body: { p_id: id } })
      .catch(function () { return null; });
  }

  function createShare(share) {
    share = share || {};
    var payload = share.payload === undefined ? {} : share.payload;
    var json = '';
    try { json = JSON.stringify(payload); } catch (e) { return Promise.resolve({ ok: false, error: '공유할 데이터를 직렬화하지 못했습니다.' }); }
    if (utf8Bytes(json) > 180000) return Promise.resolve({ ok: false, error: '공유할 내용이 너무 큽니다(180KB 초과).' });

    var rec = {
      id: shortId(8),
      kind: String(share.kind || 'page').slice(0, 40),
      title: String(share.title || 'Shared page').slice(0, 120),
      payload: payload,
      ts: Date.now()
    };

    if (isConfigured(cfg)) {
      return rest('/rest/v1/shared_pages', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: [{
          id: rec.id, kind: rec.kind, title: rec.title, payload: rec.payload,
          created_at: new Date().toISOString(),
          expires_at: share.ttlMinutes ? new Date(Date.now() + share.ttlMinutes * 60000).toISOString() : null
        }]
      }).then(function () {
        return { ok: true, id: rec.id, url: 'view.html?id=' + rec.id, local: false };
      }).catch(function (e) {
        saveLocalShare(rec);
        return { ok: true, id: rec.id, url: 'view.html?id=' + rec.id, local: true, warning: (e && e.message) || 'remote-failed' };
      });
    }
    saveLocalShare(rec);
    return Promise.resolve({ ok: true, id: rec.id, url: 'view.html?id=' + rec.id, local: true });
  }

  function getShare(id) {
    id = String(id || '').trim();
    if (!/^[a-z0-9]{4,24}$/i.test(id)) return Promise.resolve({ ok: false, error: 'invalid-id' });
    var localAll = localShares();
    var localRec = localAll[id] || null;
    if (isConfigured(cfg)) {
      return rest('/rest/v1/shared_pages?select=id,kind,title,payload,created_at&id=eq.' + encodeURIComponent(id))
        .then(function (rows) {
          if (rows && rows[0]) return { ok: true, share: rows[0], source: 'cloud' };
          if (localRec) return { ok: true, share: localRec, source: 'local' };
          return { ok: false, error: 'not-found' };
        })
        .catch(function () {
          if (localRec) return { ok: true, share: localRec, source: 'local', warning: 'offline' };
          return { ok: false, error: 'network' };
        });
    }
    if (localRec) return Promise.resolve({ ok: true, share: localRec, source: 'local' });
    return Promise.resolve({ ok: false, error: 'not-found' });
  }

  /* ---------------- 커뮤니티 앱(portal.html · index.html · admin.html) ----------------
     community_apps 테이블 — 개발자 포털에서 등록(pending) → 관리자 승인(approved).
     로그인하지 않은 방문자도 승인된 앱 목록은 읽을 수 있다. */
  var COMMUNITY_COLS = 'id,owner_id,author_name,name,description,url,category,icon_id,color,screenshot_url,status,reject_reason,created_at,updated_at';

  function loginRequired() {
    var e = new Error('login-required');
    e.status = 401;
    return e;
  }

  function currentUid() {
    loadSessionIfChanged();
    return (session && session.user && session.user.id) ? String(session.user.id) : '';
  }

  /* 서버로 보내는 값은 여기서 정한다. 화면 검증을 건너뛴 값도 안전한 형태로 줄인다. */
  function communityPayload(p) {
    p = p || {};
    function s(v, n) {
      return String(v === null || v === undefined ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
    }
    var color = s(p.color, 7);
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) color = '#3b82f6';
    var cat = s(p.category, 20);
    if (['utility', 'productivity', 'media', 'game', 'dev', 'etc'].indexOf(cat) < 0) cat = 'utility';
    return {
      name: s(p.name, 60),
      description: s(p.description, 400),
      url: s(p.url, 400),
      category: cat,
      icon_id: s(p.icon_id, 40) || 'globe',
      color: color,
      screenshot_url: s(p.screenshot_url, 600),
      author_name: s(p.author_name, 60)
    };
  }

  /* 승인된 앱 — 누구나(비로그인 포함) */
  function listApprovedCommunityApps(limit) {
    var n = Math.min(Math.max(parseInt(limit, 10) || 200, 1), 500);
    return rest('/rest/v1/community_apps?select=' + COMMUNITY_COLS +
      '&status=eq.approved&order=created_at.desc&limit=' + n);
  }

  /* 승인된 앱 한 건 — tool.html 전용 상세 페이지 */
  function getApprovedCommunityApp(id) {
    id = String(id || '').trim();
    if (!/^[0-9a-zA-Z-]{1,40}$/.test(id)) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    return rest('/rest/v1/community_apps?select=' + COMMUNITY_COLS +
      '&id=eq.' + encodeURIComponent(id) + '&status=eq.approved&limit=1')
      .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
  }

  /* ---------------- 발견 탭 배너 (site_config 'home' 행의 discover 값) ----------------
     'home' 행은 이미 공개 읽기 대상이라 표를 새로 만들지 않아도 전 방문자가 읽는다. */
  function getDiscoverBanner() {
    if (!cfgReady()) return Promise.resolve(null);
    return getConfigRow('home').then(function (v) {
      var d = v && typeof v === 'object' ? v.discover : null;
      return d && typeof d === 'object' ? d : null;
    }, function () { return null; });
  }

  function saveDiscoverBanner(value) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(new Error('admin-login-required'));
    var v = (value && typeof value === 'object') ? value : {};
    return getConfigRow('home').then(function (cur) {
      var home = (cur && typeof cur === 'object') ? cur : {};
      home.discover = v;
      return upsert('site_config', [{ id: 'home', value: home, updated_at: new Date().toISOString() }], 'id')
        .then(function () { return home.discover; });
    });
  }

  /* ---------------- 도구 신호 (유용함 · 신고) ----------------
     표(public.tool_signals)는 선택 사항이다. 없으면 조용히 실패하고 화면은 이 기기 기록으로 동작한다. */
  function countUsefulSignals(appId) {
    appId = String(appId || '').trim();
    if (!cfgReady() || !appId) return Promise.resolve(null);
    return rest('/rest/v1/tool_signals?select=id&kind=eq.useful&app_id=eq.' +
      encodeURIComponent(appId) + '&limit=1000')
      .then(function (rows) { return Array.isArray(rows) ? rows.length : null; }, function () { return null; });
  }

  function addToolSignal(appId, kind, note) {
    appId = String(appId || '').trim();
    kind = String(kind || 'useful');
    if (!cfgReady() || !appId) return Promise.reject(new Error('cloud-not-configured'));
    if (kind !== 'useful' && kind !== 'report') return Promise.reject(new Error('invalid-kind'));
    return rest('/rest/v1/tool_signals', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: [{ app_id: appId, kind: kind, note: String(note || '').slice(0, 500) }]
    });
  }

  /* 내가 등록한 앱 — 로그인 필수 */
  function listMyCommunityApps() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    var uid = currentUid();
    if (!uid) return Promise.reject(loginRequired());
    return rest('/rest/v1/community_apps?select=' + COMMUNITY_COLS +
      '&owner_id=eq.' + encodeURIComponent(uid) + '&order=created_at.desc');
  }

  /* 등록 — 항상 pending 으로만 올라간다(RLS 도 같은 규칙을 건다). */
  function submitCommunityAdminRow(uid, authorName, payload) {
    var row = communityPayload(payload);
    row.owner_id = uid;
    row.status = 'pending';
    row.reject_reason = '';
    if (authorName) row.author_name = String(authorName).trim().slice(0, 60);
    return rest('/rest/v1/community_apps', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: [row]
    }).then(function (rows) { return rows && rows[0] ? rows[0] : row; });
  }

  function submitCommunityApp(payload) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    var uid = currentUid();
    if (!uid) return Promise.reject(loginRequired());
    var u = session.user || {};
    var meta = (u.user_metadata && typeof u.user_metadata === 'object') ? u.user_metadata : {};
    var author = meta.full_name || meta.name || meta.display_name || meta.nickname || (u.email ? String(u.email).split('@')[0] : '');
    return submitCommunityAdminRow(uid, author, payload);
  }

  /* 수정 — 본인 앱만, 수정하면 다시 승인 대기(pending)로 돌아간다. */
  function updateMyCommunityApp(id, payload) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!currentUid()) return Promise.reject(loginRequired());
    var row = communityPayload(payload);
    row.status = 'pending';
    row.reject_reason = '';
    return rest('/rest/v1/community_apps?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: row
    }).then(function (rows) { return rows && rows[0] ? rows[0] : row; });
  }

  /* 삭제 — 본인 또는 관리자(RLS 가 판단) */
  function deleteCommunityApp(id) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!currentUid()) return Promise.reject(loginRequired());
    return rest('/rest/v1/community_apps?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' }
    });
  }

  /* 관리자 — 상태별 전체 목록 */
  function adminListCommunityApps(statusFilter) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!session) return Promise.reject(loginRequired());
    var q = '/rest/v1/community_apps?select=' + COMMUNITY_COLS + '&order=created_at.desc';
    var st = String(statusFilter || '').trim();
    if (st && st !== 'all') q += '&status=eq.' + encodeURIComponent(st);
    return rest(q);
  }

  /* 관리자 — 승인 / 반려 */
  function adminReviewCommunityApp(id, status, rejectReason) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    var st = String(status || '').trim();
    if (st !== 'approved' && st !== 'rejected' && st !== 'pending') return Promise.reject(new Error('invalid-status'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/community_apps?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: { status: st, reject_reason: st === 'rejected' ? String(rejectReason || '').trim().slice(0, 200) : '' }
    }).then(function (rows) { return rows && rows[0] ? rows[0] : null; });
  }

  /* 원격 설정 한 줄 저장 — 실패를 그대로 돌려준다(관리자 콘솔 저장 확인용). */
  function saveRemoteConfigRow(id, value) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(new Error('admin-login-required'));
    return upsert('site_config', [{ id: id, value: value, updated_at: new Date().toISOString() }], 'id');
  }

  /* ---------------- 개발자 포털 — 소식 · 전역 제어 -------------
     site_config 의 공개 행 두 개를 쓴다(추가 표를 만들지 않는다).
       portal_notices   { items: [ { id, title, tag, body, at } ] }  최신순
       portal_controls  { block_new_apps, disable_api, updated_at }
     두 행은 anon·authenticated 읽기 + is_site_admin() 쓰기 정책을 따른다.
     값이 없거나 망가져 있으면 기본값으로 돌려주므로 화면은 항상 뜬다. */
  var NOTICE_TAGS = ['notice', 'alert', 'update', 'maintenance', 'event'];

  function noticeTag(tag) {
    var t = String(tag || '').trim().toLowerCase();
    return NOTICE_TAGS.indexOf(t) >= 0 ? t : 'notice';
  }

  function normNoticeObj(n) {
    if (!n || typeof n !== 'object') return null;
    var title = String(n.title || '').trim().slice(0, 120);
    var body = String(n.body || '').trim().slice(0, 4000);
    if (!title && !body) return null;
    var at = String(n.at || n.created_at || '').trim();
    if (!at || isNaN(new Date(at).getTime())) at = new Date().toISOString();
    var out = {
      id: String(n.id || ('n' + new Date(at).getTime() + Math.random().toString(36).slice(2, 6))).slice(0, 40),
      title: title || '제목 없는 소식',
      tag: noticeTag(n.tag),
      body: body,
      at: at,
      /* 관리자 콘솔 확장 필드 — 없던 소식은 전체 공개로 읽는다 */
      target: String(n.target || 'all').trim().slice(0, 64) || 'all',
      visible: n.visible !== false
    };
    var upd = String(n.updatedAt || n.updated_at || '').trim();
    if (upd && !isNaN(new Date(upd).getTime())) out.updatedAt = upd;
    return out;
  }

  function normNotices(value) {
    var raw = value && typeof value === 'object' ? value : {};
    var items = Array.isArray(raw) ? raw : (Array.isArray(raw.items) ? raw.items : []);
    var out = [], seen = {};
    items.forEach(function (n) {
      var v = normNoticeObj(n);
      if (!v || seen[v.id]) return;
      seen[v.id] = 1;
      out.push(v);
    });
    out.sort(function (a, b) { return new Date(b.at).getTime() - new Date(a.at).getTime(); });
    return out.slice(0, 200);
  }

  function normControls(value) {
    var raw = value && typeof value === 'object' ? value : {};
    return {
      block_new_apps: raw.block_new_apps === true,
      disable_api: raw.disable_api === true,
      updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : ''
    };
  }

  /* opts.visibleOnly === true 이면 노출 중인 소식만 돌려준다. 기본은 전체(관리자 목록용). */
  function getPortalNotices(opts) {
    if (!cfgReady()) return Promise.resolve([]);
    var visibleOnly = !!(opts && opts.visibleOnly === true);
    return getConfigRow('portal_notices').then(function (v) {
      var list = normNotices(v);
      return visibleOnly ? list.filter(function (n) { return n.visible !== false; }) : list;
    }, function () { return []; });
  }

  function getPortalControls() {
    if (!cfgReady()) return Promise.resolve(normControls(null));
    return getConfigRow('portal_controls').then(function (v) { return normControls(v); }, function () { return normControls(null); });
  }

  function savePortalNotices(items) {
    var list = normNotices(items);
    return saveRemoteConfigRow('portal_notices', { items: list, updated_at: new Date().toISOString() })
      .then(function () { return list; });
  }

  function savePortalControls(next) {
    var v = normControls(next);
    v.updated_at = new Date().toISOString();
    return saveRemoteConfigRow('portal_controls', v).then(function () { return v; });
  }

  /* 지금 로그인한 계정이 사이트 관리자인지 — is_site_admin() 은 anon 도 호출할 수 있다. */
  function isSiteAdmin() {
    if (!cfgReady()) return Promise.resolve(false);
    return rpc('is_site_admin', {}).then(function (v) { return v === true; }, function () { return false; });
  }
  /* ---------------- LK 로그인 API (OAuth 앱) ----------------
     외부 정적 웹앱이 'LK 계정으로 로그인'을 붙일 때 쓰는 얇은 래퍼.
       · oauth_clients   앱 등록(내 것만 읽고 쓴다 · RLS)
       · oauth_codes     일회용 코드(직접 접근 불가 · 함수만)
       · oauth_reports   의심 서비스 신고(누구나 한 줄, 관리자만 읽기)
     표가 없으면 함수는 그대로 오류를 돌려주고 화면이 안내를 띄운다. */
  function rpc(name, body) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    return rest('/rest/v1/rpc/' + name, { method: 'POST', body: body || {} });
  }

  var OAUTH_CLIENT_COLS = 'id,client_id,owner_id,app_name,app_url,redirect_uris,scope,is_active,is_approved,login_count,last_used_at,created_at';
  var OAUTH_SCOPES = ['profile:basic', 'drive:app', 'share:create', 'push:send', 'theme:read'];

  /* 허용 스코프 문자열 만들기 — profile:basic 은 항상 포함, 나머지는 고른 것만 */
  function cleanScopes(list) {
    var has = {};
    (Array.isArray(list) ? list : []).forEach(function (x) { has[String(x)] = 1; });
    has['profile:basic'] = 1;
    var out = [];
    OAUTH_SCOPES.forEach(function (s) { if (has[s]) out.push(s); });
    return out.join(' ');
  }

  function hasScope(scope, want) {
    return (' ' + String(scope || '') + ' ').indexOf(' ' + want + ' ') >= 0;
  }

  function oauthListMyClients() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    var uid = currentUid();
    if (!uid) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_clients?select=' + OAUTH_CLIENT_COLS +
      '&owner_id=eq.' + encodeURIComponent(uid) + '&order=created_at.desc');
  }

  function newOauthClientId() {
    var abc = 'abcdefghijkmnopqrstuvwxyz23456789';
    var out = 'lkc_';
    var arr = new Uint8Array(24);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (var i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < arr.length; j++) out += abc[arr[j] % abc.length];
    return out;
  }

  function cleanUris(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (u) {
      var s = String(u || '').trim();
      if (!s || seen[s]) return;
      seen[s] = 1;
      out.push(s.slice(0, 300));
    });
    return out.slice(0, 10);
  }

  function oauthCreateClient(p) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    var uid = currentUid();
    if (!uid) return Promise.reject(loginRequired());
    p = p || {};
    var row = {
      client_id: String(p.client_id || '').trim() || newOauthClientId(),
      owner_id: uid,
      app_name: String(p.app_name || '').trim().slice(0, 60),
      app_url: String(p.app_url || '').trim().slice(0, 300),
      redirect_uris: cleanUris(p.redirect_uris),
      scope: cleanScopes(p.scopes || p.scope),
      is_active: true
    };
    return rest('/rest/v1/oauth_clients', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: [row]
    }).then(function (rows) { return rows && rows[0] ? rows[0] : row; });
  }

  function oauthUpdateClient(id, patch) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!currentUid()) return Promise.reject(loginRequired());
    patch = patch || {};
    var row = {};
    if (patch.app_name !== undefined) row.app_name = String(patch.app_name || '').trim().slice(0, 60);
    if (patch.app_url !== undefined) row.app_url = String(patch.app_url || '').trim().slice(0, 300);
    if (patch.redirect_uris !== undefined) row.redirect_uris = cleanUris(patch.redirect_uris);
    if (patch.scopes !== undefined || patch.scope !== undefined) row.scope = cleanScopes(patch.scopes || patch.scope);
    if (patch.is_active !== undefined) row.is_active = !!patch.is_active;
    return rest('/rest/v1/oauth_clients?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: row
    }).then(function (rows) { return rows && rows[0] ? rows[0] : row; });
  }

  function oauthRegenerateClientId(id, nextId) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!currentUid()) return Promise.reject(loginRequired());
    var row = { client_id: String(nextId || '').trim() || newOauthClientId() };
    return rest('/rest/v1/oauth_clients?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: row
    }).then(function (rows) { return rows && rows[0] ? rows[0] : row; });
  }

  function oauthDeleteClient(id) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!currentUid()) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_clients?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' }
    });
  }

  /* 로그인·동의 화면(oauth.html)이 부르는 공개 정보 — 소유자 정보는 나오지 않는다. */
  function oauthClientPublic(clientId) {
    clientId = String(clientId || '').trim();
    if (!clientId) return Promise.reject(new Error('invalid-client'));
    return rpc('oauth_client_public', { p_client_id: clientId }).then(function (rows) {
      return rows && rows[0] ? rows[0] : null;
    });
  }

  /* 동의하면 일회용 code 를 받는다(로그인 세션 필요 · 5분 만료). */
  function oauthIssueCode(clientId, redirectUri, scope) {
    return rpc('oauth_issue_code', {
      p_client_id: String(clientId || '').trim(),
      p_redirect_uri: String(redirectUri || '').trim(),
      p_scope: String(scope || 'profile:basic').trim()
    });
  }

  /* 외부 앱(콜백)이 code 로 프로필을 받아 가는 함수 — 안내·예제용. */
  function oauthExchangeCode(code, clientId, redirectUri) {
    return rpc('oauth_exchange_code', {
      p_code: String(code || '').trim(),
      p_client_id: String(clientId || '').trim(),
      p_redirect_uri: String(redirectUri || '').trim()
    });
  }

  /* 의심 서비스 신고 — 로그인 없이도 한 줄 남길 수 있다. */
  function oauthReport(payload) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    payload = payload || {};
    var row = {
      client_id: String(payload.client_id || '').slice(0, 120),
      redirect_uri: String(payload.redirect_uri || '').slice(0, 300),
      reason: String(payload.reason || 'other').slice(0, 30),
      note: String(payload.note || '').slice(0, 300)
    };
    return rest('/rest/v1/oauth_reports', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: [row]
    });
  }



  /* ---------------- LK API 4종 (외부 앱이 직접 호출) ----------------
     share:create · push:send 는 anon 키로 RPC 를 부른다. 앱 검증·한도는 서버 함수가 한다.
     drive:app · theme:read 는 이 출처의 브리지(drive-bridge.html · theme-bridge.html)를 거친다. */
  function oauthCreateShare(clientId, title, payload, kind) {
    return rpc('oauth_create_share', {
      p_client_id: String(clientId || '').trim(),
      p_title: String(title || '공유').slice(0, 120),
      p_payload: (payload && typeof payload === 'object') ? payload : {},
      p_kind: String(kind || 'app').slice(0, 20)
    });
  }

  function oauthSendPush(clientId, sub, title, body, url) {
    return rpc('oauth_send_push', {
      p_client_id: String(clientId || '').trim(),
      p_sub: String(sub || '').trim(),
      p_title: String(title || '').slice(0, 80),
      p_body: String(body || '').slice(0, 240),
      p_url: String(url || '').slice(0, 400)
    });
  }

  function oauthListNotifications(limit) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    var n = Math.min(Math.max(parseInt(limit, 10) || 40, 1), 200);
    return rest('/rest/v1/notifications?select=id,client_id,title,body,url,read_at,created_at' +
      '&order=created_at.desc&limit=' + n);
  }

  function oauthMarkNotificationRead(id) {
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/notifications?id=eq.' + encodeURIComponent(String(id)), {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: { read_at: new Date().toISOString() }
    });
  }

  function oauthListNotifyPrefs() {
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/notification_prefs?select=client_id,enabled,updated_at');
  }

  function oauthSetNotifyPref(clientId, enabled) {
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/notification_prefs?on_conflict=user_id,client_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: [{
        user_id: currentUid(),
        client_id: String(clientId || ''),
        enabled: !!enabled,
        updated_at: new Date().toISOString()
      }]
    });
  }


  /* ---------------- 승인 · 연결(권한) 관리 ---------------- */
  function oauthIsOwner(clientId) {
    if (!session) return Promise.resolve(false);
    return rpc('oauth_is_owner', { p_client_id: String(clientId || '') }).then(function (v) {
      return v === true || v === 'true';
    }, function () { return false; });
  }

  function oauthListMyGrants() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    return rpc('oauth_my_grants', {});
  }

  function oauthRevokeGrant(clientId) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    var uid = currentUid();
    if (!uid) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_grants?user_id=eq.' + encodeURIComponent(uid) +
      '&client_id=eq.' + encodeURIComponent(String(clientId || '')), {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: { revoked_at: new Date().toISOString() }
    });
  }

  function adminSetOauthClientApproved(clientId, approved) {
    clientId = String(clientId || '').trim();
    if (!clientId) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_clients?client_id=eq.' + encodeURIComponent(clientId), {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: { is_approved: !!approved, approved_at: approved ? new Date().toISOString() : null }
    });
  }

  /* ---------------- 관리자: 접수된 신고 (OAuth 로그인 · 도구) ---------------- */
  function adminListOauthReports() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_reports?select=id,client_id,redirect_uri,reason,note,status,handled_at,created_at' +
      '&order=created_at.desc&limit=300');
  }

  function adminResolveOauthReport(id) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_reports?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: { status: 'done', handled_at: new Date().toISOString() }
    });
  }

  function adminListToolReports() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/tool_signals?select=id,app_id,note,created_at&kind=eq.report&order=created_at.desc&limit=300');
  }

  function adminListOauthClients() {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_clients?select=id,client_id,app_name,is_active,owner_id,created_at&limit=500');
  }

  function adminSetOauthClientActive(clientId, active) {
    clientId = String(clientId || '').trim();
    if (!clientId) return Promise.reject(new Error('invalid-id'));
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    if (!session) return Promise.reject(loginRequired());
    return rest('/rest/v1/oauth_clients?client_id=eq.' + encodeURIComponent(clientId), {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: { is_active: !!active }
    });
  }

  /* ---------------- 기기·세션 (user_sessions) ----------------
     로그인한 기기마다 user_sessions 에 한 줄을 두고 last_seen_at 을 갱신한다.
     Google Drive 백업을 거치지 않고도 다른 기기의 로그인 상태를 바로 볼 수 있고,
     다른 기기에서 원격 로그아웃(revoked_at)하면 그 기기는 다음 확인 때 스스로 끝난다.
     클라우드가 없거나 테이블이 없으면(404) 아무것도 하지 않고 조용히 로컬 동작만 한다. */
  var K_DEVICE = 'lemon_lk_device_v1';
  var T_SESSIONS = 'user_sessions';
  var SESS_POLL_MS = 20000;      /* 다른 기기 목록·원격 로그아웃 확인 주기 */
  var SESS_TIMEOUT_MS = 9000;
  var sessTableMissing = false;  /* 테이블이 아직 없으면(404) 더 묻지 않는다 */
  var sessTrack = null;          /* { appName, deviceId, timer } */
  var freshAuth = false;         /* 방금 로그인 — 이 기기 행의 revoked_at 을 비운다 */

  /* 이 브라우저를 가리키는 기기 ID — auth.html 의 lemon_lk_device_v1 과 같은 키·형식. */
  function getDeviceId() {
    var id = '';
    try { id = String(localStorage.getItem(K_DEVICE) || ''); } catch (e) { }
    if (/^[a-z0-9]{10,24}$/.test(id)) return id;
    var abc = 'abcdefghijkmnopqrstuvwxyz23456789', out = '', i;
    try {
      var arr = new Uint8Array(16);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
      else for (i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
      for (i = 0; i < arr.length; i++) out += abc[arr[i] % abc.length];
    } catch (e) { out = 'dev' + String(Date.now()).slice(-10); }
    try { localStorage.setItem(K_DEVICE, out); } catch (e) { }
    return out;
  }

  function detectOs(ua) {
    if (/Windows NT 10/i.test(ua)) return 'Windows 10·11';
    if (/Windows/i.test(ua)) return 'Windows';
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
    if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
    if (/CrOS/i.test(ua)) return 'ChromeOS';
    if (/Linux/i.test(ua)) return 'Linux';
    return '알 수 없음';
  }
  function detectBrowser(ua) {
    if (/SamsungBrowser\/([\d.]+)/i.test(ua)) return 'Samsung Internet ' + RegExp.$1.split('.')[0];
    if (/Whale\/([\d.]+)/i.test(ua)) return 'Whale ' + RegExp.$1.split('.')[0];
    if (/EdgA?\/([\d.]+)/i.test(ua)) return 'Edge ' + RegExp.$1.split('.')[0];
    if (/OPR\/([\d.]+)/i.test(ua)) return 'Opera ' + RegExp.$1.split('.')[0];
    if (/Firefox\/([\d.]+)/i.test(ua)) return 'Firefox ' + RegExp.$1.split('.')[0];
    if (/Chrome\/([\d.]+)/i.test(ua)) return 'Chrome ' + RegExp.$1.split('.')[0];
    if (/Safari\/([\d.]+)/i.test(ua)) return 'Safari ' + RegExp.$1.split('.')[0];
    return '브라우저';
  }
  /* auth.html 의 deviceInfo() 와 같은 값을 같은 이름으로 돌려준다. */
  function detectDeviceInfo() {
    var ua = String(navigator.userAgent || '');
    var w = Number(window.screen && screen.width) || 0;
    var h = Number(window.screen && screen.height) || 0;
    var touch = ('ontouchstart' in window) || Number(navigator.maxTouchPoints) > 0;
    var mobileUa = /Android|iPhone|iPod|Mobile/i.test(ua);
    var type = mobileUa ? '모바일' : (/iPad|Tablet/i.test(ua) || (!touch && /Android/i.test(ua)) ? '태블릿' : (touch && w >= 700 ? '태블릿' : '데스크톱'));
    var lang = String(navigator.language || '');
    var tz = '';
    try { tz = String(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { }
    return {
      type: type, os: detectOs(ua), browser: detectBrowser(ua),
      screen: w && h ? w + ' × ' + h : '-',
      dpr: Number(window.devicePixelRatio) || 1,
      lang: lang || '-', tz: tz || '-', touch: touch,
      ua: ua.slice(0, 180)
    };
  }

  function sessTableUrl(uid, dev) {
    return '/rest/v1/' + T_SESSIONS + '?user_id=eq.' + encodeURIComponent(uid) +
      '&device_id=eq.' + encodeURIComponent(dev);
  }

  function sessRow(appName, dev, info, now) {
    var s = function (v, n) {
      return String(v === null || v === undefined ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
    };
    return {
      device_id: s(dev, 64),
      device_type: s(info.type, 20),
      os: s(info.os, 40),
      browser: s(info.browser, 40),
      screen: s(info.screen, 40),
      tz: s(info.tz, 60),
      user_agent: s(info.ua, 180),
      app_name: s(appName || 'Soft Hub', 60) || 'Soft Hub',
      last_seen_at: now
    };
  }

  /* 원격 로그아웃된 기기 — 세션과 Google Drive 토큰을 지우고 화면에 알린다. */
  function revokeLocal(dev) {
    sdrop(K_PROVIDER);
    drop('lemon_gdrive_token_v1');
    if (sessTrack && sessTrack.timer) { try { clearInterval(sessTrack.timer); } catch (e) { } sessTrack.timer = null; }
    clearSession();
    emit('session-revoked', { device_id: String(dev || '') });
  }

  /* 이 기기가 다른 기기에서 원격 로그아웃되었는지 확인한다. */
  function checkSessionRevoked(dev) {
    if (!cfgReady()) return Promise.resolve(null);
    loadSessionIfChanged();
    if (!session || sessTableMissing) return Promise.resolve(null);
    var uid = currentUid();
    if (!uid) return Promise.resolve(null);
    dev = String(dev || getDeviceId());
    return request(sessTableUrl(uid, dev) + '&select=id,revoked_at', { timeout: SESS_TIMEOUT_MS })
      .then(function (rows) {
        var row = (rows && rows[0]) || null;
        return { exists: !!row, revoked: !!(row && row.revoked_at), revoked_at: (row && row.revoked_at) || null };
      }, function (err) {
        if (err && err.status === 404) sessTableMissing = true;
        throw err;
      });
  }

  /* 이 기기의 세션 기록을 남기거나 갱신한다.
     이미 원격 로그아웃된 기기라면 덮어쓰지 않고 곧바로 로컬 세션을 끝낸다. */
  function syncCurrentSession(appName, opts) {
    opts = opts || {};
    if (!cfgReady() || sessTableMissing) return Promise.resolve({ ok: false, reason: 'unavailable' });
    loadSessionIfChanged();
    if (!session) return Promise.resolve({ ok: false, reason: 'no-session' });
    var uid = currentUid();
    if (!uid) return Promise.resolve({ ok: false, reason: 'no-session' });
    var dev = String(opts.deviceId || getDeviceId());
    var name = String(appName || opts.appName || 'Soft Hub');
    var now = new Date().toISOString();
    var info = detectDeviceInfo();

    return request(sessTableUrl(uid, dev) + '&select=id,revoked_at', { timeout: SESS_TIMEOUT_MS })
      .then(function (rows) {
        var row = (rows && rows[0]) || null;
        if (row && row.revoked_at && !freshAuth) {
          revokeLocal(dev);
          return { ok: false, reason: 'revoked', revoked: true };
        }
        var body = sessRow(name, dev, info, now);
        if (row) {
          if (freshAuth) body.revoked_at = null;
          return request(sessTableUrl(uid, dev), {
            method: 'PATCH',
            headers: { Prefer: 'return=minimal' },
            body: body,
            timeout: SESS_TIMEOUT_MS
          }).then(function () {
            freshAuth = false;
            return { ok: true, created: false, device_id: dev };
          });
        }
        body.user_id = uid;
        body.first_seen_at = now;
        body.revoked_at = null;
        return request('/rest/v1/' + T_SESSIONS + '?on_conflict=user_id,device_id', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: [body],
          timeout: SESS_TIMEOUT_MS
        }).then(function () {
          freshAuth = false;
          return { ok: true, created: true, device_id: dev };
        });
      })
      .catch(function (err) {
        if (err && err.status === 404) { sessTableMissing = true; return { ok: false, reason: 'table-missing' }; }
        return { ok: false, reason: 'error', error: String((err && err.message) || '') };
      });
  }

  /* 내 기기 목록 — 최근 확인 순. 실패하거나 테이블이 없으면 null(화면은 로컬 기록으로 물러난다). */
  function listUserSessions(opts) {
    opts = opts || {};
    if (!cfgReady() || sessTableMissing) return Promise.resolve(null);
    loadSessionIfChanged();
    if (!session) return Promise.resolve(null);
    var uid = currentUid();
    if (!uid) return Promise.resolve(null);
    var limit = Math.max(1, Math.min(50, parseInt(opts.limit, 10) || 20));
    var q = '/rest/v1/' + T_SESSIONS +
      '?select=device_id,device_type,os,browser,screen,tz,app_name,first_seen_at,last_seen_at,revoked_at' +
      '&user_id=eq.' + encodeURIComponent(uid) + '&order=last_seen_at.desc&limit=' + limit;
    return request(q, { timeout: SESS_TIMEOUT_MS }).then(function (rows) {
      var list = Array.isArray(rows) ? rows : [];
      /* 오래된(60일 넘은) 원격 로그아웃 기록은 목록에서 뺀다. */
      var cut = Date.now() - 60 * 86400000;
      return list.filter(function (r) {
        if (!r || !r.revoked_at) return true;
        var t = Date.parse(r.revoked_at) || 0;
        return t > cut;
      });
    }, function (err) {
      if (err && err.status === 404) sessTableMissing = true;
      return null;
    });
  }

  /* 특정 기기의 로그인 세션을 끝낸다(revoked_at). 그 기기는 다음 확인 때 로그아웃된다. */
  function revokeDeviceSession(deviceId) {
    var dev = String(deviceId || '');
    if (!dev) return Promise.reject(new Error('device-required'));
    if (!cfgReady() || sessTableMissing) return Promise.reject(new Error('cloud-unavailable'));
    loadSessionIfChanged();
    var uid = currentUid();
    if (!session || !uid) return Promise.reject(loginRequired());
    var now = new Date().toISOString();
    return request(sessTableUrl(uid, dev), {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: { revoked_at: now },
      timeout: SESS_TIMEOUT_MS
    }).then(function () {
      return { ok: true, device_id: dev, revoked_at: now };
    }, function (err) {
      if (err && err.status === 404) sessTableMissing = true;
      throw err;
    });
  }

  /* 이 기기만 남기고 나머지 기기의 세션을 끝낸다.
     Supabase Auth 의 logout?scope=others 도 함께 불러 다른 기기의 토큰을 무효로 만든다. */
  function revokeOtherSessions(currentDeviceId) {
    if (!cfgReady()) return Promise.reject(new Error('cloud-not-configured'));
    loadSessionIfChanged();
    var uid = currentUid();
    if (!session || !uid) return Promise.reject(loginRequired());
    var me = String(currentDeviceId || getDeviceId());
    var now = new Date().toISOString();
    var rowsP = sessTableMissing ? Promise.resolve(null)
      : request('/rest/v1/' + T_SESSIONS + '?user_id=eq.' + encodeURIComponent(uid) +
        '&device_id=neq.' + encodeURIComponent(me) + '&revoked_at=is.null', {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: { revoked_at: now },
        timeout: SESS_TIMEOUT_MS
      }).catch(function (err) {
        if (err && err.status === 404) { sessTableMissing = true; return null; }
        throw err;
      });
    return rowsP.then(function () {
      return request('/auth/v1/logout?scope=others', { method: 'POST', timeout: SESS_TIMEOUT_MS })
        .catch(function () { return null; });
    }).then(function () {
      return { ok: true, device_id: me, revoked_at: now };
    });
  }

  /* 이 기기의 접속을 계속 알린다 — 화면이 보이는 동안만 주기적으로 확인한다. */
  function sessBeat() {
    if (!sessTrack) return Promise.resolve(null);
    loadSessionIfChanged();
    if (!session) {
      if (sessTrack.timer) { try { clearInterval(sessTrack.timer); } catch (e) { } sessTrack.timer = null; }
      return Promise.resolve(null);
    }
    return syncCurrentSession(sessTrack.appName, { deviceId: sessTrack.deviceId });
  }

  function armSessionTimer() {
    if (!sessTrack || sessTrack.timer) return;
    var ms = Number(window.LEMON_SESSION_POLL_MS) > 0 ? Number(window.LEMON_SESSION_POLL_MS) : SESS_POLL_MS;
    sessTrack.timer = setInterval(function () {
      try { if (doc.visibilityState === 'hidden') return; } catch (e) { }
      sessBeat();
    }, Math.max(1000, ms));
  }

  function startSessionTracking(appName, opts) {
    opts = opts || {};
    if (sessTrack) {
      if (appName) sessTrack.appName = String(appName);
      if (opts.deviceId) sessTrack.deviceId = String(opts.deviceId);
      armSessionTimer();
      sessBeat();
      return sessTrack;
    }
    sessTrack = {
      appName: String(appName || opts.appName || 'Soft Hub'),
      deviceId: String(opts.deviceId || ''),
      timer: null
    };
    armSessionTimer();
    sessBeat();
    try {
      window.addEventListener('focus', function () { sessBeat(); });
      doc.addEventListener('visibilitychange', function () {
        if (doc.visibilityState !== 'hidden') sessBeat();
      });
    } catch (e) { }
    return sessTrack;
  }

  function stopSessionTracking() {
    if (!sessTrack) return;
    if (sessTrack.timer) { try { clearInterval(sessTrack.timer); } catch (e) { } }
    sessTrack = null;
  }

  /* ---------------- init ---------------- */
  function init() {
    if (initP) return initP;
    loadSession();
    watchSession();
    /* 로그인하면 이 기기의 세션 기록을 자동으로 남기고, 로그아웃하면 멈춘다.
       (다른 기기의 원격 로그아웃도 어느 화면에 있든 다음 확인 때 알아챈다) */
    try {
      window.addEventListener('lemoncloud:signed-in', function () { startSessionTracking(); });
    } catch (e) { }
    initP = Promise.resolve()
      .then(function () { return ensureConfigFile(); })
      .then(function () {
        cfg = loadConfig();
        remoteReady = isConfigured(cfg);
        var redir = consumeRedirect();
        if (redir && redir.error) {
          /* OAuth 화면에서 돌아온 실패 — 세션은 그대로 두고 화면이 안내한다. */
          var errText = String(redir.error) + ' ' + String(redir.error_description || '');
          var scopeish = /scope|invalid_request/i.test(errText) && !/access_denied|cancel/i.test(errText);
          /* 함께 요청한 drive.file 범위 때문에 실패했다면, 다음 시도는 LK 로그인만 하도록 표시를 지운다. */
          if (scopeish) sdrop(K_OAUTH_DRIVE);
          lastAuthErr = {
            error: redir.error, description: redir.error_description || '',
            driveScope: scopeish, at: Date.now()
          };
          swrite('lemon_cloud_auth_error_v1', lastAuthErr);
          emit('auth-error', lastAuthErr);
          return null;
        }
        if (redir && redir.access_token) {
          sdrop('lemon_cloud_auth_error_v1');
          lastAuthErr = null;
          loadSession();
          storeAuth(redir);
          /* 사용자 정보(이메일)가 붙은 뒤에 Drive 엔진으로 넘긴다 — 연결 계정 표시에 쓴다. */
          return getUser().catch(function () { }).then(function () {
            if (session && session.provider_token) handoffProvider(session);
            startSessionTracking();
            return null;
          });
        }
        loadSession();
        if (session && cfg.url) {
          return getUser().catch(function () { }).then(function () {
            startSessionTracking();
            return null;
          });
        }
        return null;
      })
      .then(function () { return cfg; });
    return initP;
  }

  window.LemonCloud = {
    __v: 3,
    init: init,
    configured: function () { return cfgReady(); },
    config: function () { return cfg ? { url: cfg.url, anonKey: cfg.anonKey } : { url: '', anonKey: '' }; },
    setConfig: function (url, key) {
      var c = { url: normUrl(url), anonKey: String(key || '').trim() };
      writeJSON(K_CFG, c);
      cfg = c;
      remoteReady = isConfigured(c);
      return c;
    },
    clearConfig: function () { drop(K_CFG); cfg = loadConfig(); },
    testConnection: testConnection,

    signUp: signUp,
    resendConfirm: resendConfirm,
    verifySignupCode: verifySignupCode,
    defaultEmailRedirect: defaultEmailRedirect,
    signIn: signIn,
    signOut: signOut,
    signOutOthers: signOutOthers,
    recover: recover,
    updateUser: updateUser,
    signInWithGoogle: signInWithGoogle,
    driveScope: function () { return DRIVE_SCOPE; },
    providerToken: providerToken,
    googleDriveScopeRequested: googleDriveScopeRequested,
    clearGoogleDriveScope: clearGoogleDriveScope,
    authError: authError,
    clearAuthError: function () { lastAuthErr = null; sdrop('lemon_cloud_auth_error_v1'); },
    getUser: getUser,
    sessionUser: sessionUser,
    /* 다른 출처(크리미 브라우저 PC 브리지 등)로 세션을 넘겨야 하는 화면용.
       표시 이름·비밀번호가 아닌 토큰 필드만 돌려준다. */
    session: function () {
      if (!session) return null;
      return {
        access_token: session.access_token || '',
        refresh_token: session.refresh_token || '',
        expires_at: Number(session.expires_at || 0),
        user_id: (session.user && session.user.id) || ''
      };
    },
    hasSession: function () { return !!session; },

    /* 기기·세션 (user_sessions) — 로그인한 기기 목록과 기기별 원격 로그아웃 */
    getDeviceId: getDeviceId,
    detectDeviceInfo: detectDeviceInfo,
    syncCurrentSession: syncCurrentSession,
    checkSessionRevoked: checkSessionRevoked,
    listUserSessions: listUserSessions,
    revokeDeviceSession: revokeDeviceSession,
    revokeOtherSessions: revokeOtherSessions,
    startSessionTracking: startSessionTracking,
    stopSessionTracking: stopSessionTracking,

    fetchSiteData: fetchSiteData,
    saveSiteData: saveSiteData,
    getConfigRow: getConfigRow,
    saveConfigRow: saveConfigRow,
    listAccounts: listAccounts,

    /* 표 한 줄 읽기·쓰기 — RLS가 허용한 행만 오간다.
       (예: VeloMusic의 user_sync_data 'velomusic:v1'·'velomusic:settings') */
    tableGet: function (table, query) { return rest('/rest/v1/' + String(table || '') + (query || '')); },
    tableUpsert: function (table, rows, conflict) { return upsert(String(table || ''), rows, conflict); },
    tableDelete: function (table, query) {
      return rest('/rest/v1/' + String(table || '') + (query || ''), { method: 'DELETE' });
    },

    listApprovedCommunityApps: listApprovedCommunityApps,
    getApprovedCommunityApp: getApprovedCommunityApp,
    getDiscoverBanner: getDiscoverBanner,
    saveDiscoverBanner: saveDiscoverBanner,
    countUsefulSignals: countUsefulSignals,
    addToolSignal: addToolSignal,
    listMyCommunityApps: listMyCommunityApps,
    submitCommunityApp: submitCommunityApp,
    updateMyCommunityApp: updateMyCommunityApp,
    deleteCommunityApp: deleteCommunityApp,
    adminListCommunityApps: adminListCommunityApps,
    adminReviewCommunityApp: adminReviewCommunityApp,
    adminListOauthReports: adminListOauthReports,
    adminResolveOauthReport: adminResolveOauthReport,
    adminListToolReports: adminListToolReports,
    adminListOauthClients: adminListOauthClients,
    adminSetOauthClientActive: adminSetOauthClientActive,
    adminSetOauthClientApproved: adminSetOauthClientApproved,
    oauthIsOwner: oauthIsOwner,
    oauthListMyGrants: oauthListMyGrants,
    oauthRevokeGrant: oauthRevokeGrant,
    saveRemoteConfigRow: saveRemoteConfigRow,
    getPortalNotices: getPortalNotices,
    getPortalControls: getPortalControls,
    savePortalNotices: savePortalNotices,
    savePortalControls: savePortalControls,
    isSiteAdmin: isSiteAdmin,
    noticeTag: noticeTag,
    NOTICE_TAGS: NOTICE_TAGS,

    oauthListMyClients: oauthListMyClients,
    oauthCreateClient: oauthCreateClient,
    oauthUpdateClient: oauthUpdateClient,
    oauthRegenerateClientId: oauthRegenerateClientId,
    oauthDeleteClient: oauthDeleteClient,
    oauthClientPublic: oauthClientPublic,
    oauthIssueCode: oauthIssueCode,
    oauthExchangeCode: oauthExchangeCode,
    oauthReport: oauthReport,
    oauthCreateShare: oauthCreateShare,
    oauthSendPush: oauthSendPush,
    oauthListNotifications: oauthListNotifications,
    oauthMarkNotificationRead: oauthMarkNotificationRead,
    oauthListNotifyPrefs: oauthListNotifyPrefs,
    oauthSetNotifyPref: oauthSetNotifyPref,
    oauthScopes: OAUTH_SCOPES,
    hasScope: hasScope,
    cleanScopes: cleanScopes,
    newOauthClientId: newOauthClientId,

    createShare: createShare,
    getShare: getShare,
    hitShare: hitShare,

    fmtBytes: fmtBytes,

    escape: function (s) {
      return String(s === null || s === undefined ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
  };
})();
