/* Rainbow Class — LK ID 로그인·동기화
 * Soft Hub 와 같은 Supabase 프로젝트(dgqagaiaykmrmmyxqtol)의 LK ID 를 그대로 쓴다.
 * · 이메일 6자리 인증 코드: POST /auth/v1/otp → POST /auth/v1/verify (type: email)
 * · Google OAuth: GET /auth/v1/authorize?provider=google&redirect_to=현재 페이지
 * · 세션 토큰: access_token · refresh_token · expires_at (POST /auth/v1/token?grant_type=refresh_token)
 * · 사용자별 저장: user_sync_data (key = rainbowclass:v1, RLS = 본인 행만)
 */
(function () {
  'use strict';

  var PROJECT = 'https://dgqagaiaykmrmmyxqtol.supabase.co';
  var ANON = 'sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY';
  var K_SESSION = 'rainbowclass.lk_session';
  var K_NEXT = 'rainbowclass.auth_next';
  var KEY_ROW = 'rainbowclass:v1';
  var REFRESH_MARGIN = 90 * 1000;

  var session = null;

  function emit() {
    try { window.dispatchEvent(new CustomEvent('lkauth:change', { detail: info() })); } catch (e) { }
  }
  function saveSession(s) {
    session = s || null;
    try {
      if (session) localStorage.setItem(K_SESSION, JSON.stringify(session));
      else localStorage.removeItem(K_SESSION);
    } catch (e) { }
  }
  function readSession() {
    try {
      var raw = localStorage.getItem(K_SESSION);
      session = raw ? JSON.parse(raw) : null;
    } catch (e) { session = null; }
    if (session && !session.access_token) session = null;
    return session;
  }
  function fresh(s) {
    return !!(s && s.access_token && (!s.expires_at || Date.now() < s.expires_at - REFRESH_MARGIN));
  }
  function headers(token) {
    return { apikey: ANON, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  }
  function friendly(raw, code) {
    if (!raw) return code === 429 ? '요청이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요' : '요청을 처리하지 못했습니다 (' + code + ')';
    if (/invalid login/i.test(raw)) return '이메일 또는 비밀번호가 맞지 않습니다';
    if (/email not confirmed/i.test(raw)) return '이메일 인증이 필요합니다';
    if (/otp_disabled|signups not allowed/i.test(raw)) return '이 이메일은 아직 LK ID에 가입되어 있지 않습니다';
    if (/rate limit|security purposes/i.test(raw)) return '메일 전송이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요';
    if (/token has expired|expired/i.test(raw)) return '인증 코드가 만료되었습니다. 코드를 다시 받아 주세요';
    if (/invalid/i.test(raw)) return '인증 정보가 맞지 않습니다';
    return raw;
  }
  async function jsonOrThrow(resp) {
    var text = await resp.text();
    var data = null;
    try { data = JSON.parse(text); } catch (e) { }
    if (!resp.ok) {
      var raw = (data && (data.msg || data.error_description || data.message || data.error)) || '';
      throw new Error(friendly(raw, resp.status));
    }
    return data;
  }
  function nameOf(user) {
    var meta = (user && user.user_metadata) || {};
    var mail = String((user && user.email) || '').trim();
    return String(meta.full_name || meta.name || meta.display_name || meta.nickname || '').trim() || mail.split('@')[0] || mail;
  }
  function adopt(json) {
    if (!json || !json.access_token) throw new Error('로그인 응답에 세션이 없습니다');
    var u = json.user || {};
    var meta = u.user_metadata || {};
    var prev = session || {};
    var s = {
      access_token: json.access_token,
      refresh_token: json.refresh_token || prev.refresh_token || '',
      expires_at: Date.now() + (Number(json.expires_in) || 3600) * 1000,
      user_id: u.id || prev.user_id || '',
      email: u.email || prev.email || '',
      name: nameOf(u) || prev.name || '',
      avatar: meta.avatar_url || prev.avatar || '',
      lastSync: prev.lastSync || 0,
      signedAt: prev.signedAt || Date.now()
    };
    saveSession(s);
    return s;
  }
  function info() {
    if (!session) return { signedIn: false, user: null };
    return {
      signedIn: true,
      user: { id: session.user_id || '', email: session.email || '', name: session.name || (session.email || '').split('@')[0] || '', avatar: session.avatar || '' }
    };
  }
  function currentUser() { return info().user; }
  function hasSession() { return !!session; }

  async function fetchUserWith(token) {
    var r = await fetch(PROJECT + '/auth/v1/user', { headers: headers(token) });
    if (!r.ok) return null;
    try { return await r.json(); } catch (e) { return null; }
  }

  async function refresh() {
    if (!session || !session.refresh_token) return null;
    var r = await fetch(PROJECT + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    if (!r.ok) { saveSession(null); return null; }
    var j = await r.json();
    return adopt(j);
  }

  async function token() {
    if (!session) return null;
    if (fresh(session)) return session.access_token;
    var s = await refresh();
    return s ? s.access_token : null;
  }

  function safeHash(h) {
    var v = String(h || '');
    if (!v || v.charAt(0) !== '#') return '';
    if (/access_token=|refresh_token=|error=/.test(v)) return '';
    return v;
  }

  async function init() {
    readSession();
    try {
      if (location.hash && /(^#|&)(access_token|error)=/.test(location.hash)) {
        var p = new URLSearchParams(location.hash.slice(1));
        var at = p.get('access_token');
        var err = p.get('error');
        var next = '';
        try { next = safeHash(sessionStorage.getItem(K_NEXT)) || '#/class'; sessionStorage.removeItem(K_NEXT); } catch (e) { next = '#/class'; }
        history.replaceState(null, '', location.pathname + location.search);
        if (at) {
          var user = await fetchUserWith(at);
          adopt({ access_token: at, refresh_token: p.get('refresh_token') || '', expires_in: parseInt(p.get('expires_in'), 10) || 3600, user: user || {} });
        } else if (err) {
          try { sessionStorage.setItem('rainbowclass.auth_error', String(p.get('error_description') || err)); } catch (e) { }
        }
        if (next && (!location.hash || location.hash === '#/' || location.hash === '#')) location.hash = next;
      }
    } catch (e) { /* 해시 처리 실패 시에도 저장된 세션으로 계속 */ }
    if (session) {
      if (!fresh(session)) { try { await refresh(); } catch (e) { saveSession(null); } }
      if (session) {
        try {
          var u = await fetchUserWith(session.access_token);
          if (u && u.id) {
            session.user_id = u.id;
            session.email = u.email || session.email;
            session.name = nameOf(u) || session.name;
            session.avatar = (u.user_metadata && u.user_metadata.avatar_url) || session.avatar || '';
            saveSession(session);
          }
        } catch (e) { }
      }
    }
    emit();
    return info();
  }

  async function sendCode(email) {
    var mail = String(email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw new Error('이메일 주소를 정확히 입력해 주세요');
    var r = await fetch(PROJECT + '/auth/v1/otp', {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: mail, create_user: true })
    });
    await jsonOrThrow(r);
    try { sessionStorage.setItem('rainbowclass.last_email', mail); } catch (e) { }
    return true;
  }

  async function verifyCode(email, code) {
    var mail = String(email || '').trim();
    var tok = String(code || '').replace(/\D/g, '').slice(0, 8);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw new Error('이메일 주소를 정확히 입력해 주세요');
    if (tok.length < 6) throw new Error('메일로 받은 6자리 인증 코드를 입력해 주세요');
    var r = await fetch(PROJECT + '/auth/v1/verify', {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'email', email: mail, token: tok })
    });
    var j = await jsonOrThrow(r);
    adopt(j);
    emit();
    return info();
  }

  function google(nextHash) {
    try { sessionStorage.setItem(K_NEXT, safeHash(nextHash) || safeHash(location.hash) || '#/class'); } catch (e) { }
    var redirect = location.origin + location.pathname;
    location.href = PROJECT + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(redirect);
  }

  async function signOut() {
    var tok = session && session.access_token;
    if (tok) {
      try {
        await fetch(PROJECT + '/auth/v1/logout', { method: 'POST', headers: headers(tok), body: '{}' });
      } catch (e) { }
    }
    saveSession(null);
    emit();
    return true;
  }

  function authError() {
    try {
      var e = sessionStorage.getItem('rainbowclass.auth_error') || '';
      if (e) { sessionStorage.removeItem('rainbowclass.auth_error'); return e; }
    } catch (err) { }
    return '';
  }

  /* ---------- 사용자별 학습 데이터 (user_sync_data) ---------- */
  async function fetchState() {
    var tok = await token();
    if (!tok) return null;
    var r = await fetch(PROJECT + '/rest/v1/user_sync_data?select=value,updated_at&key=eq.' + encodeURIComponent(KEY_ROW), { headers: headers(tok) });
    if (!r.ok) return null;
    var arr = await r.json();
    var row = Array.isArray(arr) ? arr[0] : null;
    return row && row.value ? row.value : null;
  }

  async function putState(payload) {
    var tok = await token();
    if (!tok || !session) return false;
    var row = { user_id: session.user_id, key: KEY_ROW, value: payload };
    var r = await fetch(PROJECT + '/rest/v1/user_sync_data?on_conflict=user_id,key', {
      method: 'POST',
      headers: { apikey: ANON, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([row])
    });
    if (r.ok) {
      session.lastSync = Date.now();
      saveSession(session);
    }
    return r.ok;
  }

  window.LKAuth = {
    init: init,
    state: info,
    currentUser: currentUser,
    hasSession: hasSession,
    session: function () { return session; },
    token: token,
    sendCode: sendCode,
    verifyCode: verifyCode,
    google: google,
    signOut: signOut,
    authError: authError,
    fetchState: fetchState,
    putState: putState
  };
})();
