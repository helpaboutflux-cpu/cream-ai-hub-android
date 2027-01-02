/* ============================================================
   LK 계정 — auth.html 동작 (Obsidian Black + GOLD SHIELD)
   기존 lemon-cloud.js · lemon-gdrive.js · oauth/logic 는 그대로 쓰고
   화면 구조와 새 기능(보안 점수 · 패스키 상태 · 2단계 인증 · SSO ·
   동기화 허브 · 권한 스코프 · QR 딥링크)을 이 파일이 맡는다.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var mode = 'signin';
  var busy = false;
  var NEXT_KEY = 'lk_auth_next';
  var K_DEV = 'lemon_lk_device_v1';
  var K_SESS = 'lk_device_sessions_v1';

  var state = {
    user: null, route: 'home', opened: false,
    sessRemote: null, sessRemoteAt: 0, loggingOut: false,
    pk: { browser: false, platform: null, server: null, serverKnown: false, serverErr: false },
    mfa: { factors: null, err: '', enroll: null, busy: false },
    sync: { rows: null, at: 0, err: '', loading: false },
    sso: { cloud: false, notify: false },
    svc: null, storeChecked: false, store: null,
    grants: [], grantsErr: ''
  };

  function cfg() { try { return (window.LemonCloud && LemonCloud.config()) ? LemonCloud.config() : { url: '', anonKey: '' }; } catch (e) { return { url: '', anonKey: '' }; } }
  function cloudOk() { return !!(window.LemonCloud && LemonCloud.configured && LemonCloud.configured()); }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
    return (n / 1073741824).toFixed(2) + ' GB';
  }
  function when(ts) {
    if (!ts) return '';
    try { return new Date(ts).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function whenFull(ts) {
    if (!ts) return '-';
    try { return new Date(ts).toLocaleString('ko-KR'); } catch (e) { return '-'; }
  }
  function ago(ts) {
    if (!ts) return '';
    var d = Date.now() - Number(ts);
    if (d < 0) d = 0;
    var m = Math.floor(d / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return m + '분 전';
    var h = Math.floor(m / 60);
    if (h < 24) return h + '시간 전';
    var day = Math.floor(h / 24);
    if (day < 30) return day + '일 전';
    return when(ts);
  }

  /* ---------------- 인증 메일 링크로 돌아온 흔적 ---------------- */
  var verifyInfo = (function () {
    try {
      var h = String(location.hash || '').replace(/^#/, '');
      var q = String(location.search || '').replace(/^\?/, '');
      var p = new URLSearchParams(h || q);
      var ph = new URLSearchParams(h);
      return {
        type: p.get('type') || ph.get('type') || '',
        error: p.get('error_description') || ph.get('error_description') || p.get('error') || ph.get('error') || '',
        errorDescription: p.get('error_description') || ph.get('error_description') || '',
        errorCode: p.get('error_code') || ph.get('error_code') || '',
        hasToken: /(^|&)access_token=/.test(h)
      };
    } catch (e) { return { type: '', error: '', errorDescription: '', errorCode: '', hasToken: false }; }
  })();

  function lastSignupEmail() { try { return String(localStorage.getItem('lk_last_signup_email') || ''); } catch (e) { return ''; } }
  function rememberSignupEmail(mail) { try { localStorage.setItem('lk_last_signup_email', String(mail || '')); } catch (e) { } }

  function showVerify(kind, text, actionLabel, action) {
    var el = $('verifyBanner');
    if (!el) return;
    el.hidden = false;
    el.className = 'lk-verify lk-verify--' + kind;
    var icon = kind === 'ok'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5.2"/><circle cx="12" cy="16.3" r=".9" fill="currentColor" stroke="none"/></svg>';
    el.innerHTML = icon + '<div><div>' + text + '</div>' +
      (actionLabel ? '<button class="lk-verify__act" type="button" id="verifyAct">' + actionLabel + '</button>' : '') + '</div>';
    if (actionLabel) {
      var b = $('verifyAct');
      if (b) b.addEventListener('click', function () { action && action(); });
    }
  }
  function paintVerifiedBanner() {
    var b2 = $('verifyBanner2');
    if (!b2) return;
    b2.hidden = false;
    b2.className = 'lk-verify lk-verify--ok';
    b2.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>' +
      '<div><b>이메일 인증이 완료되었습니다!</b> 이제 LK 계정을 바로 사용할 수 있어요.</div>';
  }
  function hideVerify() { var el = $('verifyBanner'); if (el) { el.hidden = true; el.innerHTML = ''; } }

  function safeNext(raw) {
    try {
      var u = new URL(String(raw || ''), location.href);
      if (u.origin !== location.origin) return '';
      var rel = u.pathname.replace(/^.*\//, '') + u.search + u.hash;
      if (!/^[A-Za-z0-9._-]+\.html($|[?#])/.test(rel)) return '';
      if (rel.indexOf('auth.html') === 0) return '';
      return rel;
    } catch (e) { return ''; }
  }
  function readNext() {
    var fromUrl = '', stored = '';
    try { fromUrl = safeNext(new URLSearchParams(location.search).get('next')); } catch (e) { }
    try { stored = safeNext(sessionStorage.getItem(NEXT_KEY)); } catch (e) { }
    if (fromUrl) { try { sessionStorage.setItem(NEXT_KEY, fromUrl); } catch (e) { } return fromUrl; }
    return stored;
  }
  function clearNext() { try { sessionStorage.removeItem(NEXT_KEY); } catch (e) { } }
  var nextTarget = readNext();
  var settingsIntent = (function () { try { return /[?&]settings=1(&|$)/.test(location.search || ''); } catch (e) { return false; } })();
  if (settingsIntent) { nextTarget = ''; clearNext(); }
  function goNext(delay) {
    if (!nextTarget) return false;
    setTimeout(function () { location.replace(nextTarget); }, delay || 420);
    clearNext();
    return true;
  }

  function msg(text, kind) {
    var el = $('msg');
    if (!el) return;
    if (!text) { el.className = 'lk-msg'; el.textContent = ''; return; }
    var tag = kind === 'err' ? '오류' : kind === 'ok' ? '완료' : '안내';
    el.className = 'lk-msg lk-msg--' + (kind || 'info') + ' on';
    el.innerHTML = '<span class="lk-msg__tag">' + tag + '</span><span class="lk-msg__text">' + esc(text) + '</span>';
  }
  function sMsg(text, kind) {
    var el = $('sMsg');
    if (!el) return;
    if (!text) { el.className = 'lks-msg'; el.textContent = ''; return; }
    el.className = 'lks-msg on' + (kind === 'err' ? ' err' : kind === 'ok' ? ' ok' : '');
    el.textContent = text;
  }
  function note(id, text, kind) {
    var el = $(id);
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('on', !!text);
    el.classList.remove('ok', 'err');
    if (kind) el.classList.add(kind);
  }
  function badge(id, text, tone) {
    var el = $(id);
    if (!el) return;
    el.textContent = text;
    el.className = 'lk-badge' + (tone ? ' ' + tone : '');
  }

  /* ---------------- 인라인 확인 상자 (팝업 금지) ---------------- */
  var askPending = null;
  function ask(text, label, fn) {
    var box = $('askBox');
    if (!box) { if (fn) fn(); return; }
    askPending = fn || null;
    $('askText').textContent = String(text || '');
    $('askGo').textContent = String(label || '실행');
    box.classList.remove('hidden');
    try { box.scrollIntoView({ block: 'nearest' }); } catch (e) { }
  }
  function askClose(run) {
    var fn = askPending;
    askPending = null;
    var box = $('askBox');
    if (box) box.classList.add('hidden');
    if (run && fn) fn();
  }

  /* ---------------- 로그인 화면 상태 전환 ---------------- */
  var loginPanel = 'main';
  var codeKind = 'signup';
  function setLoginPanel(which) {
    loginPanel = which;
    var mainBits = ['otpForm', 'orRow', 'altBtns'];
    mainBits.forEach(function (id) { var el = $(id); if (el) el.classList.toggle('hidden', which !== 'main'); });
    $('pwBox').classList.toggle('hidden', which !== 'pw');
    $('confirmBox').classList.toggle('hidden', which !== 'code');
    var pt = $('pwToggleBtn');
    if (pt) {
      pt.classList.toggle('hidden', which === 'code');
      pt.textContent = which === 'pw' ? '이메일 코드로 로그인' : '비밀번호로 로그인 · 회원가입';
    }
    var ttl = $('pageTitle'), sub = $('pageSub'), eye = $('loginEyebrow');
    if (which === 'code') {
      if (ttl) ttl.classList.add('hidden');
      if (sub) sub.classList.add('hidden');
      if (eye) eye.classList.add('hidden');
    } else {
      if (ttl) ttl.classList.remove('hidden');
      if (sub) sub.classList.remove('hidden');
      if (eye) eye.classList.remove('hidden');
    }
    if (which !== 'main') { try { qrCloseBox(); } catch (e) { var qb = $('qrBox'); if (qb) qb.classList.add('hidden'); var qbtn = $('qrLoginBtn'); if (qbtn) qbtn.setAttribute('aria-expanded', 'false'); } }
    if (which === 'pw') applyMode(mode);
    msg('');
  }
  function applyMode(m) {
    mode = m;
    Array.prototype.forEach.call($('tabs').children, function (b) {
      var on = b.getAttribute('data-mode') === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('submitLabel').textContent = m === 'signin' ? '로그인' : '가입하기';
    $('forgotBtn').classList.toggle('hidden', m !== 'signin');
    $('pw').autocomplete = m === 'signin' ? 'current-password' : 'new-password';
    $('pw').placeholder = m === 'signin' ? '비밀번호' : '비밀번호 (8자 이상)';
    msg('');
  }

  function showAuth() {
    $('settingsShell').classList.add('hidden');
    $('authShell').classList.remove('hidden');
    setLoginPanel(loginPanel === 'code' ? 'main' : loginPanel);
    if (!cloudOk()) {
      $('localBox').classList.remove('hidden');
      $('loginWrap').classList.add('hidden');
    } else {
      $('localBox').classList.add('hidden');
      $('loginWrap').classList.remove('hidden');
    }
  }

  /* ---------------- 이메일 8자리 코드 ---------------- */
  var codeBusy = false;
  function codeMsg(text, kind) {
    var el = $('codeMsg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'lk-msg' + (text ? ' on' : '') + (kind === 'err' ? ' lk-msg--err' : kind === 'ok' ? ' lk-msg--ok' : ' lk-msg--info');
  }
  function confirmMsg(text, kind) {
    var el = $('confirmMsg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'lk-msg' + (text ? ' on' : '') + (kind === 'err' ? ' lk-msg--err' : kind === 'ok' ? ' lk-msg--ok' : ' lk-msg--info');
  }
  function showConfirm(email, kind) {
    codeKind = kind === 'login' ? 'login' : 'signup';
    $('confirmMail').textContent = String(email || '').trim() || '입력한 이메일';
    if (codeKind === 'login') {
      $('confirmTitle').textContent = '이메일로 로그인 코드를 보냈습니다';
      $('confirmDesc').innerHTML = '메일함(또는 스팸함)에서 <b>8자리 코드</b>를 확인해 아래에 넣어 주세요. 코드를 넣으면 바로 로그인됩니다.';
      $('resendLabel').textContent = '로그인 코드 다시 보내기';
    } else {
      $('confirmTitle').textContent = '이메일 주소를 확인해 주세요';
      $('confirmDesc').innerHTML = '인증 메일을 보냈습니다. 메일함(또는 스팸함)에서 <b>8자리 코드</b>를 확인해 아래에 넣어 주세요.';
      $('resendLabel').textContent = '인증 메일 다시 보내기';
    }
    confirmMsg('');
    codeMsg('');
    $('codeInput').value = '';
    $('codeBtn').disabled = true;
    $('codeBtn').textContent = '인증 완료';
    setLoginPanel('code');
    try { $('codeInput').focus({ preventScroll: true }); } catch (e) { }
  }
  function hideConfirm() {
    setLoginPanel('pw');
    applyMode('signin');
  }

  function authPost(path, body) {
    var c = cfg();
    return fetch(c.url + path, {
      method: 'POST',
      headers: { apikey: c.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        if (!r.ok) {
          var m = (d && (d.msg || d.error_description || d.error || d.message)) || ('HTTP ' + r.status);
          var err = new Error(m);
          err.status = r.status;
          err.code = d && (d.error_code || d.code);
          throw err;
        }
        return d || {};
      });
    });
  }
  function authHeaders(extra) {
    var s = (window.LemonCloud && LemonCloud.session) ? LemonCloud.session() : null;
    var h = { apikey: cfg().anonKey, 'Content-Type': 'application/json', Authorization: 'Bearer ' + ((s && s.access_token) || '') };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }
  function authErrText(err, fallback) {
    var m = String((err && (err.message || err.code)) || '');
    if (/rate|too many|security purposes/i.test(m)) {
      var w = m.match(/after\s+(\d+)\s+second/i);
      return '너무 자주 요청했습니다. ' + (w ? w[1] + '초 뒤' : '잠시 뒤') + ' 다시 시도해 주세요.';
    }
    if (/signups? not allowed|user not found|unable to send|otp_disabled/i.test(m)) return '이 이메일로 가입된 LK 계정을 찾지 못했거나 코드를 보낼 수 없습니다. 회원가입으로 계정을 먼저 만들어 주세요.';
    if (/expired|invalid|not found/i.test(m)) return '코드가 맞지 않거나 만료되었습니다. 인증 코드를 다시 받아 주세요.';
    if (/network|failed to fetch|load failed/i.test(m)) return '네트워크 오류입니다. 연결을 확인한 뒤 다시 시도해 주세요.';
    return fallback || '요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
  }
  function adoptSession(d) {
    if (!d || !d.access_token) return false;
    var rec = {
      access_token: d.access_token,
      refresh_token: d.refresh_token || '',
      expires_at: d.expires_in ? Date.now() + Number(d.expires_in) * 1000 : 0,
      user: d.user || null
    };
    try { localStorage.setItem('lemon_cloud_session', JSON.stringify(rec)); } catch (e) { }
    return true;
  }
  function reloadAfterLogin() {
    try { if (location.hash === '#login') history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    setTimeout(function () { location.reload(); }, 120);
  }

  function sendOtp(email) {
    return authPost('/auth/v1/otp', { email: email, create_user: false });
  }
  function verifyEmailOtp(email, code) {
    return authPost('/auth/v1/verify', { type: 'email', email: email, token: code });
  }

  /* ---------------- QR · 딥링크 기기 간편 로그인 (서버 승인 채널) ---------------- */
  /* PC auth.html 이 lk_qr_create 로 서버에 승인 코드를 만들고,
     휴대폰 LK 계정 앱이 lkid://login?approve=<CODE> 를 읽어 lk_qr_approve 로 승인하면,
     이 브라우저가 2.5초마다 lk_qr_consume(code, poll_secret) 으로 결과를 받아
     Supabase 세션(refresh_token)으로 교환한다. poll_secret 은 이 브라우저 밖으로 나가지 않는다. */
  var QR = { code: '', exp: 0, timer: null, pollSecret: '', status: 'idle', busy: false, polling: false, pollTimer: null, seq: 0, err: '' };

  function qrApi(name, body) {
    var c = cfg();
    return fetch(c.url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { apikey: c.anonKey, Authorization: 'Bearer ' + c.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        if (!r.ok) {
          var err = new Error((d && (d.message || d.msg || d.error_description || d.error)) || ('HTTP ' + r.status));
          err.status = r.status; err.data = d; throw err;
        }
        return d || {};
      });
    });
  }
  function qrErrText(err) {
    var m = String((err && (err.message || err.code)) || '');
    if (/rate_limited|too many/i.test(m)) return '승인 코드를 너무 자주 만들었습니다. 잠시 뒤 다시 시도해 주세요.';
    if (/network|failed to fetch|load failed|timeout/i.test(m) || (err && err.status === 0)) return '네트워크 오류로 승인 코드를 만들지 못했습니다. 연결을 확인해 주세요.';
    return '승인 코드를 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
  }
  function qrLabel() {
    var ua = String(navigator.userAgent || '');
    var os = /Windows NT|Windows/i.test(ua) ? 'Windows' : /iPhone|iPad|iOS/i.test(ua) ? 'iPhone' : /Android/i.test(ua) ? 'Android' : /Mac OS X|Macintosh/i.test(ua) ? 'Mac' : /Linux/i.test(ua) ? 'Linux' : '';
    var br = /Edg\//i.test(ua) ? 'Edge' : /OPR\//i.test(ua) ? 'Opera' : /Firefox\//i.test(ua) ? 'Firefox' : /Chrome\//i.test(ua) ? 'Chrome' : /Safari\//i.test(ua) ? 'Safari' : '브라우저';
    return os ? (br + ' · ' + os) : br;
  }
  function qrCode8() { return String(QR.code || '').replace(/[^A-Z0-9]/gi, '').toUpperCase(); }
  function qrLink() { return 'lkid://login?approve=' + (qrCode8() || '--------'); }
  function qrVisible() {
    try {
      if (document.visibilityState === 'hidden') return false;
      var qb = $('qrBox'), a = $('authShell');
      if (qb && !qb.classList.contains('hidden') && a && !a.classList.contains('hidden')) return true;
      if (state.opened && (state.route === 'home' || state.route === 'security' || state.route === 'devices')) return true;
    } catch (e) { }
    return false;
  }
  function stopQrPoll() { if (QR.pollTimer) { clearInterval(QR.pollTimer); QR.pollTimer = null; } }
  function cancelQrCode() {
    if (QR.status === 'pending' && qrCode8() && QR.pollSecret) {
      var c8 = qrCode8(), sec = QR.pollSecret;
      QR.pollSecret = '';
      try { qrApi('lk_qr_cancel', { p_code: c8, p_poll_secret: sec }).catch(function () { }); } catch (e) { }
    }
  }
  function qrCloseBox() {
    var box = $('qrBox'), btn = $('qrLoginBtn');
    if (box) box.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (QR.status === 'pending' || QR.status === 'approved' || QR.status === 'creating') {
      cancelQrCode(); stopQrPoll(); QR.seq++; QR.busy = false; QR.polling = false;
      QR.status = 'idle'; QR.code = ''; QR.exp = 0; QR.pollSecret = ''; QR.err = '';
      paintQr(true);
    }
  }
  function qrCountdown() {
    var left = Math.max(0, Math.ceil(((QR.exp || 0) - Date.now()) / 1000));
    return { left: left, mm: String(Math.floor(left / 60)).padStart(2, '0'), ss: String(left % 60).padStart(2, '0') };
  }
  function qrStatusText() {
    if (QR.status === 'creating') return '승인 코드를 만드는 중…';
    if (QR.status === 'pending') { var cd = qrCountdown(); return cd.left > 0 ? ('승인 대기 중 · 만료까지 ' + cd.mm + ':' + cd.ss) : '만료됨'; }
    if (QR.status === 'approved' || QR.status === 'consumed') return '휴대폰에서 승인했습니다. 로그인하는 중…';
    if (QR.status === 'expired') return '만료되었습니다. 새 코드를 만듭니다…';
    if (QR.status === 'denied') return '취소된 코드입니다. 새 코드를 만들어 주세요.';
    if (QR.status === 'error') return QR.err || '승인 코드를 만들지 못했습니다.';
    return 'QR 코드로 모바일에서 승인';
  }
  function paintQr(redraw) {
    var c8 = qrCode8();
    var hasCode = !!c8;
    var codeTxt = hasCode ? (c8.slice(0, 4) + '-' + c8.slice(4)) : '---- ----';
    ['qrLoginCode', 'homeQrCode'].forEach(function (id) { var el = $(id); if (el) el.textContent = codeTxt; });
    var dl = $('devDeepLink');
    if (dl) dl.textContent = hasCode ? qrLink() : 'lkid://login?approve=--------';
    var cd = qrCountdown();
    var shortTxt = QR.status === 'pending' ? (cd.mm + ':' + cd.ss) : QR.status === 'approved' || QR.status === 'consumed' ? '승인됨' : QR.status === 'creating' ? '…' : QR.status === 'error' ? '오류' : QR.status === 'denied' ? '취소됨' : QR.status === 'expired' ? '만료됨' : '–';
    var t1 = $('qrLoginTimer'); if (t1) t1.textContent = qrStatusText();
    ['homeQrTimer', 'devQrTimer'].forEach(function (id) { var el = $(id); if (el) el.textContent = shortTxt; });
    var bt = QR.status === 'pending' ? '승인 대기' : (QR.status === 'approved' || QR.status === 'consumed') ? '승인됨' : QR.status === 'creating' ? '준비 중' : QR.status === 'error' ? '오류' : QR.status === 'denied' ? '취소됨' : QR.status === 'expired' ? '만료됨' : '준비됨';
    var tone = QR.status === 'pending' ? 'gold' : (QR.status === 'approved' || QR.status === 'consumed') ? 'ok' : QR.status === 'error' ? 'err' : QR.status === 'creating' ? '' : QR.status === 'idle' ? '' : 'warn';
    badge('homeQrBadge', bt, tone);
    if (QR.status === 'idle') badge('devQrBadge', '서버 승인 연결됨', 'ok');
    else if (QR.status === 'pending') badge('devQrBadge', '서버 승인 연결됨 · 대기', 'gold');
    else badge('devQrBadge', bt, tone);
    if (redraw) {
      [['qrLoginFrame', 118], ['homeQrFrame', 126], ['devQrFrame', 134]].forEach(function (pair) {
        var host = $(pair[0]);
        if (!host) return;
        var box = host.closest ? host.closest('.hidden') : null;
        if (box) return;
        if (!hasCode || (QR.status !== 'pending' && QR.status !== 'approved')) { host.innerHTML = ''; return; }
        if (window.QRCode) {
          try {
            host.innerHTML = '';
            new QRCode(host, { text: qrLink(), width: pair[1], height: pair[1], colorDark: '#111827', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
          } catch (e) { host.textContent = codeTxt; }
        } else { host.textContent = codeTxt; }
      });
    }
  }
  function newQrCode() {
    if (QR.busy) return;
    cancelQrCode();
    stopQrPoll();
    var seq = ++QR.seq;
    QR.busy = true; QR.polling = false;
    QR.status = 'creating'; QR.code = ''; QR.exp = 0; QR.pollSecret = ''; QR.err = '';
    paintQr(true);
    qrApi('lk_qr_create', { p_label: qrLabel(), p_ua: String(navigator.userAgent || '').slice(0, 200) }).then(function (d) {
      if (seq !== QR.seq) return;
      QR.busy = false;
      if (!d || !d.code || !d.poll_secret) { QR.status = 'error'; QR.err = '승인 코드를 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.'; paintQr(false); return; }
      QR.code = String(d.code).toUpperCase();
      QR.pollSecret = String(d.poll_secret);
      var exp = Date.parse(String(d.expires_at || '').replace(/(\.\d{3})\d+/, '$1'));
      QR.exp = (isFinite(exp) && exp > Date.now()) ? exp : (Date.now() + 180000);
      QR.status = 'pending';
      paintQr(true);
      startQrPoll();
    }, function (err) {
      if (seq !== QR.seq) return;
      QR.busy = false;
      QR.status = 'error'; QR.err = qrErrText(err);
      paintQr(false);
    });
  }
  function startQrPoll() {
    stopQrPoll();
    if (!QR.pollSecret) return;
    QR.pollTimer = setInterval(qrPollTick, 2500);
  }
  function qrPollTick() {
    if (!QR.pollSecret || !QR.code) { stopQrPoll(); return; }
    if (QR.status !== 'pending' && QR.status !== 'approved') return;
    if (document.visibilityState && document.visibilityState === 'hidden') return;
    if (QR.polling) return;
    QR.polling = true;
    var seq = QR.seq, code8 = qrCode8(), sec = QR.pollSecret;
    qrApi('lk_qr_consume', { p_code: code8, p_poll_secret: sec }).then(function (d) {
      QR.polling = false;
      if (seq !== QR.seq) return;
      onQrConsume(d);
    }, function () {
      QR.polling = false; /* 네트워크가 잠시 끊겨도 만료까지 계속 시도한다. */
    });
  }
  function onQrConsume(d) {
    var st = d && d.status;
    if (st === 'pending') { if (QR.status !== 'pending') { QR.status = 'pending'; paintQr(false); } return; }
    if (st === 'approved') { if (QR.status !== 'approved') { QR.status = 'approved'; paintQr(false); } return; }
    if (st === 'consumed') {
      stopQrPoll();
      QR.pollSecret = '';
      if (d && d.refresh_token) { QR.status = 'consumed'; QR.busy = true; paintQr(false); finishQrLogin(String(d.refresh_token)); }
      else { QR.busy = false; QR.status = 'error'; QR.err = '이미 사용된 승인 코드입니다. 새 코드를 만들어 주세요.'; paintQr(false); }
      return;
    }
    if (st === 'expired') { stopQrPoll(); QR.pollSecret = ''; QR.status = 'expired'; QR.exp = 0; paintQr(true); return; }
    if (st === 'denied') { stopQrPoll(); QR.pollSecret = ''; QR.status = 'denied'; paintQr(true); return; }
    stopQrPoll(); QR.pollSecret = ''; QR.status = 'error'; QR.err = '승인 코드를 확인하지 못했습니다. 새 코드를 만들어 주세요.'; paintQr(true);
  }
  function finishQrLogin(refreshToken) {
    var c = cfg();
    fetch(c.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: c.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken })
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { }
        if (!r.ok || !d || !d.access_token) throw new Error((d && (d.msg || d.error_description || d.error || d.message)) || ('HTTP ' + r.status));
        return d;
      });
    }).then(function (d) {
      QR.busy = false;
      if (!adoptSession(d)) { QR.status = 'error'; QR.err = '로그인 세션을 받지 못했습니다. 다시 시도해 주세요.'; paintQr(false); return; }
      QR.status = 'consumed';
      paintQr(false);
      reloadAfterLogin();
    }, function () {
      QR.busy = false;
      QR.status = 'error'; QR.err = '승인되었지만 로그인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'; paintQr(false);
    });
  }
  function startQrTimer() {
    if (QR.timer) return;
    QR.timer = setInterval(function () {
      if (QR.status === 'pending' && QR.exp && Date.now() > QR.exp) {
        stopQrPoll(); QR.pollSecret = ''; QR.status = 'expired'; QR.exp = 0; paintQr(true);
      } else if (QR.status === 'expired' && qrVisible() && !QR.busy && !QR.polling) {
        newQrCode(); return;
      }
      if (QR.status !== 'idle') paintQr(false);
    }, 1000);
  }
  function refreshQrEverywhere() {
    if (QR.status === 'pending' || QR.status === 'approved' || QR.status === 'consumed' || QR.status === 'creating') { paintQr(true); return; }
    if (!qrVisible()) return;
    if (QR.status === 'idle' || QR.status === 'expired' || QR.status === 'denied' || QR.status === 'error') newQrCode();
    else paintQr(true);
  }

  /* ---------------- 테마 색(라이트 전용) / 계정 정보 ---------------- */
  function storedName() { try { return String(localStorage.getItem('lk_display_name') || '').trim(); } catch (e) { return ''; } }
  function displayName() {
    var local = storedName();
    if (local) return local;
    var u = state.user, m = (u && u.user_metadata) || {};
    var n = m.full_name || m.name || '';
    if (!n && u && u.email) n = String(u.email).split('@')[0];
    return n || '게스트';
  }
  function provider() {
    var u = state.user;
    var p = u && u.app_metadata && u.app_metadata.provider;
    return p ? String(p) : '';
  }
  function providerLabel() {
    var p = provider();
    if (p === 'google') return 'Google 계정';
    if (p === 'email') return '이메일 · 비밀번호';
    return state.user ? 'LK 계정' : '로그인 안 함';
  }
  function sessionMeta() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('lemon_cloud_session') || 'null'); } catch (e) { s = null; }
    return (s && typeof s === 'object') ? s : null;
  }

  /* ================= 계정 설정 — 메뉴와 이동 ================= */
  var VIEWS = ['home', 'security', 'devices', 'sync', 'access'];
  var HEAD = {
    home: ['개요', '계정 현황, 보안 점수, 동기화 상태를 한눈에 봅니다.'],
    security: ['보안·패스키', 'GOLD SHIELD 보안 점수, 패스키와 2단계 인증, 세션을 관리합니다.'],
    devices: ['연결된 기기·SSO', '로그인된 기기, QR·딥링크 간편 로그인, 통합 SSO 권한 범위를 관리합니다.'],
    sync: ['동기화 허브', '서비스별 최근 동기화 상태를 확인하고 계정 데이터를 백업·복원합니다.'],
    access: ['권한·개발자', '연결된 외부 앱의 권한 범위와 내 개발자 포털 서비스를 관리합니다.']
  };
  var IC = {
    home: '<path d="M3.5 11 12 4l8.5 7"></path><path d="M5.5 9.8V20h13V9.8"></path>',
    security: '<path d="M12 3.4 5 6.2v5.6c0 4.3 3 7.5 7 9 4-1.5 7-4.7 7-9V6.2z"></path><path d="m9 11.9 2.1 2.1 3.9-4.2"></path>',
    devices: '<rect x="3.5" y="4.5" width="17" height="11" rx="1.8"></rect><path d="M8.5 19.5h7M12 15.5v4"></path>',
    sync: '<path d="M20 12a8 8 0 0 1-13.7 5.6"></path><path d="M4 12a8 8 0 0 1 13.7-5.6"></path><path d="M17.7 3.6v3.8h-3.8"></path><path d="M6.3 20.4v-3.8h3.8"></path>',
    access: '<path d="M9 7 4.5 12 9 17"></path><path d="M15 7l4.5 5L15 17"></path><path d="M13.2 5.5 10.8 18.5"></path>'
  };
  var NAV = [
    ['home', '개요'], ['security', '보안·패스키'], ['devices', '연결된 기기·SSO'], ['sync', '동기화 허브'], ['access', '권한·개발자']
  ];
  var BOTTOM = [['home', '홈'], ['security', '보안'], ['sync', '동기화'], ['access', '앱']];

  function navIcon(key) {
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (IC[key] || '') + '</svg>';
  }
  function renderNav() {
    var nav = $('lksNav');
    if (nav) nav.innerHTML = NAV.map(function (n) {
      return '<a href="#' + n[0] + '" data-nav="' + n[0] + '">' + navIcon(n[0]) + '<span>' + esc(n[1]) + '</span></a>';
    }).join('');
    var bt = $('lksBottom');
    if (bt) bt.innerHTML = BOTTOM.map(function (n) {
      return '<a href="#' + n[0] + '" data-nav="' + n[0] + '">' + navIcon(n[0]) + '<span>' + esc(n[1]) + '</span></a>';
    }).join('');
  }
  function routeName() {
    var h = String(location.hash || '').replace(/^#/, '');
    if (h === 'login') return 'login';
    return VIEWS.indexOf(h) >= 0 ? h : 'home';
  }
  function applyRoute() {
    var r = routeName();
    if (r === 'login') { showAuth(); return; }
    state.route = r;
    var head = HEAD[r] || HEAD.home;
    $('viewTitle').textContent = head[0];
    $('viewSub').textContent = head[1];
    Array.prototype.forEach.call(document.querySelectorAll('.lks-view'), function (s) {
      s.hidden = s.getAttribute('data-view') !== r;
    });
    // 모바일 하단 4탭에서는 연결된 기기·SSO를 '보안' 그룹으로 강조한다.
    var bottomKey = r === 'devices' ? 'security' : r;
    Array.prototype.forEach.call(document.querySelectorAll('#lksNav a'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-nav') === r);
    });
    Array.prototype.forEach.call(document.querySelectorAll('#lksBottom a'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-nav') === bottomKey);
    });
    paintRoute(r);
    if (r === 'security' || r === 'devices') {
      if (state.user) refreshSessions(false);
      startSessTimer();
    } else {
      stopSessTimer();
    }
    if (r === 'security' || r === 'devices' || r === 'home') refreshQrEverywhere();
    if (r === 'sync') { paintBackup(); veloLoad(false); paintSync(); }
    if (r === 'access' && window.loadLkDev) { try { window.loadLkDev(); } catch (e) { } }
    if (r === 'security') loadMfa(false);
  }
  function paintRoute(r) {
    if (r === 'home') paintHome();
    else if (r === 'security') paintSecurity();
    else if (r === 'devices') paintDevices();
    else if (r === 'sync') paintSync();
    else if (r === 'access') paintAccess();
  }
  function paintSide() {
    var name = displayName();
    var mail = state.user && state.user.email ? state.user.email : '로그인하지 않았습니다';
    $('sideAvatar').textContent = String(name || 'L').charAt(0).toUpperCase();
    $('sideName').textContent = name;
    $('sideMail').textContent = mail;
    var tl = $('topLogin'); if (tl) tl.classList.toggle('hidden', !!state.user);
    var hl = $('homeLogin'); if (hl) hl.classList.toggle('hidden', !!state.user);
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="sign-out"]'), function (b) {
      if (b.id !== 'shareLkOut' && b.id !== 'signOutBtn') b.classList.toggle('hidden', !state.user);
    });
    var sb = $('shareLkOut'); if (sb) sb.classList.toggle('hidden', !state.user);
  }

  /* ================= 열기 ================= */
  function openSettings(user) {
    state.user = user || null;
    state.opened = true;
    if (user) state.loggingOut = false;
    $('authShell').classList.add('hidden');
    $('settingsShell').classList.remove('hidden');
    if (!document.querySelector('#lksNav a')) renderNav();
    try { registerSession(); } catch (e) { }
    if (window.LemonCloud && LemonCloud.startSessionTracking) {
      try { LemonCloud.startSessionTracking('Soft Hub'); } catch (e) { }
    }
    applyRoute();
    paintAll();
    window.scrollTo(0, 0);
    if (state.user) {
      loadMfa(false); loadSsoPrefs(); loadSync(false); loadGrants();
      listSessionsNow().then(function () { paintSessions(); paintHome(); paintScore(); });
    }
  }
  function paintAll() {
    paintSide();
    paintHome();
    paintSecurity();
    paintDevices();
    paintBackup();
    paintSync();
    paintAccess();
  }

  /* ================= 기기 · 세션 (user_sessions) ================= */
  function deviceId() {
    if (window.LemonCloud && LemonCloud.getDeviceId) {
      try { return LemonCloud.getDeviceId(); } catch (e) { }
    }
    var id = '';
    try { id = String(localStorage.getItem(K_DEV) || ''); } catch (e) { }
    if (/^[a-z0-9]{10,24}$/.test(id)) return id;
    var abc = 'abcdefghijkmnopqrstuvwxyz23456789', out = '', i;
    try {
      var arr = new Uint8Array(16);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
      else for (i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
      for (i = 0; i < arr.length; i++) out += abc[arr[i] % abc.length];
    } catch (e) { out = 'dev' + String(Date.now()).slice(-10); }
    try { localStorage.setItem(K_DEV, out); } catch (e) { }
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
  function deviceInfo() {
    if (window.LemonCloud && LemonCloud.detectDeviceInfo) {
      try { var lc = LemonCloud.detectDeviceInfo(); if (lc && lc.type) return lc; } catch (e) { }
    }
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
      screen: w && h ? w + ' × ' + h : '-', dpr: Number(window.devicePixelRatio) || 1,
      lang: lang || '-', tz: tz || '-', touch: touch, ua: ua.slice(0, 180)
    };
  }
  function sessRec() {
    var r = null;
    try { r = JSON.parse(localStorage.getItem(K_SESS) || 'null'); } catch (e) { r = null; }
    var dev = (r && r.devices && typeof r.devices === 'object') ? r.devices : {};
    return { v: 1, devices: dev, updatedAt: Number(r && r.updatedAt) || 0 };
  }
  function saveSessRec(rec) { rec.updatedAt = Date.now(); try { localStorage.setItem(K_SESS, JSON.stringify(rec)); } catch (e) { } }
  function registerSession() {
    if (state.loggingOut) return null;
    var u = state.user;
    if (!u) return null;
    var id = deviceId(), rec = sessRec(), cur = rec.devices[id] || null, now = Date.now();
    if (cur && (now - (Number(cur.lastAt) || 0)) < 60000) return cur;
    var info = deviceInfo();
    var next = {
      id: id, type: info.type, os: info.os, browser: info.browser, screen: info.screen, lang: info.lang, tz: info.tz,
      firstAt: cur ? Number(cur.firstAt) || now : now, lastAt: now, count: (cur ? Number(cur.count) || 0 : 0) + 1,
      newAt: cur ? Number(cur.newAt) || 0 : now, email: String(u.email || '')
    };
    rec.devices[id] = next;
    Object.keys(rec.devices).forEach(function (k) {
      var d = rec.devices[k];
      if (k !== id && d && (now - (Number(d.lastAt) || 0)) > 90 * 86400000) delete rec.devices[k];
    });
    saveSessRec(rec);
    return next;
  }
  function localSessionRows() {
    var rec = sessRec(), me = deviceId(), out = [];
    Object.keys(rec.devices).forEach(function (k) {
      var d = rec.devices[k];
      if (!d) return;
      out.push({ id: k, me: k === me, type: d.type || '기기', os: d.os || '', browser: d.browser || '', screen: d.screen || '', app: '', firstAt: Number(d.firstAt) || 0, lastAt: Number(d.lastAt) || 0, count: Number(d.count) || 0, newAt: Number(d.newAt) || 0, remote: false });
    });
    return out;
  }
  function remoteSessionRows() {
    var list = state.sessRemote;
    if (!Array.isArray(list)) return null;
    var me = deviceId(), out = [], seenMe = false;
    list.forEach(function (r) {
      if (!r || !r.device_id) return;
      var id = String(r.device_id);
      if (r.revoked_at) return;
      if (id === me) seenMe = true;
      out.push({ id: id, me: id === me, type: r.device_type || '기기', os: r.os || '', browser: r.browser || '', screen: r.screen || '', app: r.app_name || 'Soft Hub', firstAt: Date.parse(r.first_seen_at) || 0, lastAt: Date.parse(r.last_seen_at) || 0, count: 0, newAt: Date.parse(r.first_seen_at) || 0, remote: true, revoked: false });
    });
    if (!seenMe && state.user) {
      var info = deviceInfo();
      out.push({ id: me, me: true, type: info.type, os: info.os, browser: info.browser, screen: info.screen, app: 'Soft Hub', firstAt: Date.now(), lastAt: Date.now(), count: 0, newAt: Date.now(), remote: true, revoked: false });
    }
    return out;
  }
  function sortRows(out) { out.sort(function (a, b) { return (b.me ? 1 : 0) - (a.me ? 1 : 0) || b.lastAt - a.lastAt; }); return out; }
  function sessionRows() {
    var remote = remoteSessionRows();
    if (remote) return sortRows(remote);
    return sortRows(localSessionRows());
  }
  var SESS_VIEW_MS = 12000, sessTimer = null, sessBusy = null;
  function listSessionsNow() {
    var lc = window.LemonCloud;
    if (!state.user || !lc || !lc.listUserSessions) { state.sessRemote = null; return Promise.resolve(null); }
    if (sessBusy) return sessBusy;
    sessBusy = lc.listUserSessions({ limit: 20 }).then(function (rows) {
      sessBusy = null;
      state.sessRemote = Array.isArray(rows) ? rows : null;
      if (state.sessRemote) state.sessRemoteAt = Date.now();
      return state.sessRemote;
    }, function () { sessBusy = null; state.sessRemote = null; return null; });
    return sessBusy;
  }
  function refreshSessions(showMsg) {
    if (!state.user) {
      paintSessions();
      if (showMsg) sMsg('로그인하면 다른 기기의 로그인 상태를 확인할 수 있습니다.');
      return Promise.resolve(null);
    }
    return listSessionsNow().then(function (rows) {
      paintSessions();
      paintHome();
      if (showMsg) sMsg(rows ? '다른 기기의 로그인 상태를 확인했습니다.' : '다른 기기 목록을 불러오지 못했습니다. 이 기기의 기록만 보여 줍니다.', rows ? 'ok' : 'err');
      return rows;
    });
  }
  function stopSessTimer() { if (sessTimer) { clearInterval(sessTimer); sessTimer = null; } }
  function startSessTimer() {
    stopSessTimer();
    if (!state.user) return;
    if (state.route !== 'security' && state.route !== 'devices') return;
    sessTimer = setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      listSessionsNow().then(function () { paintSessions(); });
    }, SESS_VIEW_MS);
  }
  function sessRowHtml(r) {
    var head = [];
    if (r.os) head.push(r.os);
    if (r.type) head.push(r.type);
    if (r.app) head.push(r.app);
    var sub = [];
    if (r.browser) sub.push(r.browser);
    if (r.screen) sub.push(r.screen);
    sub.push('마지막 확인 ' + (r.lastAt ? whenFull(r.lastAt) : '-'));
    if (r.count) sub.push('로그인 ' + r.count + '회');
    var act = r.me
      ? '<span class="lk-badge ok"><span class="lk-badge__dot"></span>이 기기</span>'
      : '<button class="lk-btn lk-btn--line" type="button" data-dev-revoke="' + esc(r.id) + '">원격 로그아웃</button>';
    if (!r.me && !r.remote) act += '<button class="lk-btn lk-btn--line" type="button" data-dev-del="' + esc(r.id) + '">기록 지우기</button>';
    return '<div class="lks-dev" data-dev="' + esc(r.id) + '">' +
      '<div class="lks-dev__tx"><b>' + esc(head.join(' · ') || '기기') + '</b>' +
      '<small>' + esc(sub.join(' · ')) + '</small></div>' +
      '<div class="lks-dev__act">' + act + '</div></div>';
  }
  function revokeDevice(id) {
    id = String(id || '');
    if (!id) return;
    var row = null;
    sessionRows().forEach(function (r) { if (r.id === id) row = r; });
    if (!row || row.me) return;
    var label = [row.os, row.type, row.app].filter(Boolean).join(' · ') || '다른 기기';
    ask('[' + label + ']의 로그인 세션을 끝낼까요? 그 기기는 다음 확인 때 자동으로 로그아웃되고, 이 기기의 로그인은 그대로 유지됩니다.', '로그아웃', function () {
      if (!window.LemonCloud || !LemonCloud.revokeDeviceSession) { sMsg('지금은 처리할 수 없습니다.', 'err'); return; }
      sMsg('그 기기의 세션을 끝내는 중입니다.');
      LemonCloud.revokeDeviceSession(id).then(function () { return listSessionsNow(); }).then(function () {
        paintSessions(); paintHome(); paintSecurity();
        sMsg('그 기기의 로그인 세션을 끝냈습니다. 그 기기는 다음 확인 때 로그아웃됩니다.', 'ok');
      }, function () { sMsg('세션을 끝내지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 'err'); });
    });
  }
  function removeDeviceRecord(id) {
    id = String(id || '');
    if (!id) return;
    ask('이 기기 목록에서 기록만 지울까요? 그 기기의 로그인 세션은 서버에서 그대로 유지됩니다.', '기록 지우기', function () {
      var rec = sessRec(); delete rec.devices[id]; saveSessRec(rec);
      paintSessions(); paintHome();
      sMsg('기기 기록을 지웠습니다.', 'ok');
    });
  }
  function signOutOthers() {
    if (!state.user) { sMsg('로그인 후 사용할 수 있습니다.'); return; }
    ask('다른 기기의 LK 로그인 세션을 모두 만료시킬까요? 이 기기의 로그인은 그대로 유지되고, 다른 기기에서는 다시 로그인해야 합니다.', '모두 로그아웃', function () {
      var lc = window.LemonCloud || {};
      var run = lc.revokeOtherSessions ? lc.revokeOtherSessions(deviceId()) : (lc.signOutOthers ? lc.signOutOthers() : null);
      if (!run || !run.then) { sMsg('지금은 처리할 수 없습니다.', 'err'); return; }
      sMsg('다른 기기 세션을 만료시키는 중입니다.');
      run.then(function () {
        var rec = sessRec(), me = deviceId();
        Object.keys(rec.devices).forEach(function (k) { if (k !== me) delete rec.devices[k]; });
        saveSessRec(rec);
        state.sessRemote = null;
        return listSessionsNow().then(function () { paintSessions(); paintHome(); paintSecurity(); });
      }).then(function () {
        sMsg('다른 기기의 로그인 세션을 모두 만료시켰습니다. 이 기기는 그대로 로그인되어 있습니다.', 'ok');
      }, function (err) {
        var m = String((err && err.message) || '');
        sMsg(/login-required|401/i.test(m) ? '로그인 후 사용할 수 있습니다.' : '만료시키지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 'err');
      });
    });
  }

  function paintSessions() {
    var u = state.user;
    var rows = sessionRows();
    var me = rows.filter(function (r) { return r.me; })[0] || null;
    var others = rows.filter(function (r) { return !r.me; });
    var s = sessionMeta();
    var exp = Number(s && s.expires_at) || 0;
    var devHtml = rows.length ? rows.map(sessRowHtml).join('') : '<p class="lks-card__desc" style="margin:0">' + (u ? '아직 기록된 기기가 없습니다.' : '로그인하면 이 계정으로 로그인된 기기가 여기 표시됩니다.') + '</p>';
    var ol = $('otherSessList'); if (ol) ol.innerHTML = devHtml;
    var dl = $('devList'); if (dl) dl.innerHTML = devHtml;
    badge('otherSessBadge', String(others.length), '');
    badge('devCount', rows.length ? rows.length + '대' : '0대', u ? 'ok' : '');
    badge('homeDevBadge', rows.length ? rows.length + '대' : '0대', u ? 'ok' : '');
    var noteTxt = !u ? '로그인하면 실시간 기기 목록이 열립니다.' : (state.sessRemote ? ('계정 서버와 동기화됨 · ' + when(state.sessRemoteAt)) : '이 기기에 기록된 목록입니다. 계정 서버 목록을 불러오지 못했습니다.');
    var os = $('otherSessSync'); if (os) os.textContent = noteTxt;
    var dn = $('devSyncNote'); if (dn) dn.textContent = noteTxt;
    badge('sessBadge', u ? '로그인됨' : '게스트', u ? 'ok' : '');
    badge('sessBadge2', u ? '로그인됨' : '게스트', u ? 'ok' : '');
    var sd = $('sessDev'); if (sd) sd.textContent = me ? (me.type + ' · ' + me.os + ' · ' + me.browser) : (u ? '이 기기 기록 없음' : '-');
    var se = $('sessExp'); if (se) se.textContent = u ? (exp ? whenFull(exp) : '세션 토큰 유지 중') : '-';
    var ss = $('sessSeen'); if (ss) ss.textContent = me && me.lastAt ? whenFull(me.lastAt) + (me.count ? ' · ' + me.count + '회' : '') : '-';
    var st = $('sessState'); if (st) { st.textContent = u ? '' : '지금은 로그인하지 않은 상태입니다.'; st.classList.toggle('on', !u); }
    var ds = $('devState'); if (ds) { ds.textContent = ''; }

    var hdl = $('homeDevList');
    if (hdl) {
      if (!u) hdl.innerHTML = '<p class="lks-card__desc" style="margin:0">로그인하면 이 계정으로 로그인된 기기가 여기 표시됩니다.</p>';
      else if (!rows.length) hdl.innerHTML = '<p class="lks-card__desc" style="margin:0">아직 기록된 기기가 없습니다.</p>';
      else hdl.innerHTML = rows.slice(0, 3).map(function (r) {
        var nm = [r.os, r.type].filter(Boolean).join(' · ') || '기기';
        return '<div class="lks-row">' +
          '<span class="lks-row__ic"><svg class="ic" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="11" rx="1.8"></rect><path d="M8.5 19.5h7M12 15.5v4"></path></svg></span>' +
          '<div class="lks-row__tx"><b>' + esc(nm) + '</b><small>' + esc(r.browser || r.app || '') + ' · ' + esc(r.me ? '지금 사용 중' : (r.lastAt ? ago(r.lastAt) + ' 활동' : '')) + '</small></div>' +
          '<div class="lks-row__act"><span class="lk-badge' + (r.me ? ' ok' : '') + '">' + (r.me ? '이 기기' : '활성') + '</span></div></div>';
      }).join('');
    }
  }

  /* ================= 보안 점수 (GOLD SHIELD) ================= */
  var RING_LEN = 238.76;
  function setRing(arcId, numId, score) {
    var arc = $(arcId), num = $(numId);
    if (num) num.textContent = score === null ? '--' : String(score);
    if (arc) arc.setAttribute('stroke-dashoffset', String(RING_LEN * (1 - (score === null ? 0 : score) / 100)));
  }
  function scoreModel() {
    var u = state.user;
    if (!u) return null;
    var p = provider();
    var emailOk = !!u.email_confirmed_at;
    var loginOk = (p === 'google' || p === 'email');
    var totp = !!(state.mfa.factors && state.mfa.factors.some(function (f) { return f && f.factor_type === 'totp' && f.status === 'verified'; }));
    var rows = sessionRows();
    var others = rows.filter(function (r) { return !r.me; }).length;
    var grants = (state.grants || []).filter(function (g) { return g && !g.revoked_at; }).length;
    var pkOn = state.pk.server === true;
    var items = [
      { key: 'email', label: '이메일 인증', ok: emailOk, pts: emailOk ? 20 : 0, max: 20, note: emailOk ? '이메일 인증을 마쳤습니다.' : '이메일 인증이 아직 남아 있습니다.' },
      { key: 'login', label: '로그인 보호', ok: loginOk, pts: loginOk ? 15 : 0, max: 15, note: p === 'google' ? 'Google 계정 보안으로 로그인합니다.' : '비밀번호(8자 이상)로 로그인합니다.' },
      { key: 'emailcode', label: '이메일 8자리 코드', ok: true, pts: 15, max: 15, note: '가입 확인과 코드 로그인에 실제로 쓰입니다.' },
      { key: 'totp', label: '인증 앱 (TOTP) 2단계 인증', ok: totp, pts: totp ? 10 : 0, max: 10, note: totp ? '인증 앱이 등록되어 있습니다.' : '계정 서버 MFA 설정 후 등록할 수 있습니다.' },
      { key: 'passkey', label: '패스키 (지문 · 얼굴)', ok: pkOn, pts: pkOn ? 20 : 0, max: 20, note: pkOn ? '계정 서버 패스키가 켜져 있습니다.' : '계정 서버 WebAuthn(RP) 설정 전이라 점수에 아직 넣지 않습니다.' },
      { key: 'devices', label: '기기 세션 관리', ok: others === 0, pts: others === 0 ? 10 : (others === 1 ? 6 : 3), max: 10, note: others === 0 ? '다른 기기에서 로그인된 세션이 없습니다.' : '다른 기기 세션 ' + others + '대가 로그인되어 있습니다.' },
      { key: 'grants', label: '외부 앱 권한', ok: grants === 0, pts: grants === 0 ? 10 : (grants <= 2 ? 7 : 4), max: 10, note: grants === 0 ? '내 계정을 쓰는 외부 앱이 없습니다.' : '연결된 외부 앱 ' + grants + '개 — 쓰지 않는 앱은 해제하세요.' }
    ];
    var total = items.reduce(function (a, it) { return a + it.pts; }, 0);
    var label = total >= 80 ? '안전' : total >= 55 ? '주의' : '위험';
    var tone = total >= 80 ? 'ok' : total >= 55 ? 'warn' : 'err';
    var tips = items.filter(function (it) { return !it.ok; }).map(function (it) {
      if (it.key === 'passkey') return '패스키는 계정 서버 WebAuthn(RP) 설정 후 등록할 수 있습니다.';
      if (it.key === 'totp') return '인증 앱(TOTP): [인증 앱 등록]을 눌러 계정 서버 MFA 상태를 확인하세요.';
      if (it.key === 'devices') return '쓰지 않는 기기는 [연결된 기기·SSO]에서 원격 로그아웃하세요.';
      if (it.key === 'grants') return '쓰지 않는 외부 앱은 [권한·개발자]에서 권한을 해제하세요.';
      return it.note;
    });
    return { total: total, label: label, tone: tone, items: items, tips: tips };
  }
  function paintScore() {
    var m = scoreModel();
    if (!m) {
      setRing('homeScoreArc', 'homeScoreNum', null);
      setRing('secScoreArc', 'secScoreNum', null);
      var gl = $('homeScoreLabel'); if (gl) gl.textContent = '로그인 후 진단';
      var gs = $('homeScoreSub'); if (gs) gs.textContent = '이메일 인증 · 2단계 인증 · 패스키 · 기기 세션을 점검합니다.';
      var sl = $('secScoreLabel'); if (sl) sl.textContent = '로그인 후 진단';
      var bar = $('secScoreBar'); if (bar) { bar.style.width = '0'; bar.className = 'gold'; }
      var bd = $('secBreakdown'); if (bd) bd.innerHTML = '<li><span class="lks-check__pts">-</span><span>로그인하면 실제 계정 상태로 GOLD SHIELD 보안 점수를 계산합니다.</span></li>';
      badge('homeScoreBadge', 'GOLD SHIELD', 'gold');
      var hb = $('homePkCount'); if (hb) hb.textContent = '0개';
      return;
    }
    setRing('homeScoreArc', 'homeScoreNum', m.total);
    setRing('secScoreArc', 'secScoreNum', m.total);
    var gl2 = $('homeScoreLabel'); if (gl2) gl2.textContent = '보안 점수 ' + m.total + ' / 100 · ' + m.label;
    var gs2 = $('homeScoreSub'); if (gs2) gs2.textContent = m.tips.length ? ('권장 조치: ' + m.tips[0]) : '권장 조치가 없습니다. 지금 상태를 유지하세요.';
    var sl2 = $('secScoreLabel'); if (sl2) sl2.textContent = m.label + ' · ' + m.total + ' / 100';
    var sub2 = $('secScoreSub'); if (sub2) sub2.textContent = m.tips.length ? ('권장 조치 ' + m.tips.length + '건 · ' + m.tips[0]) : '실제 설정 기준입니다. 권장 조치가 없습니다.';
    var bar2 = $('secScoreBar'); if (bar2) { bar2.style.width = m.total + '%'; bar2.className = m.tone; }
    var bd2 = $('secBreakdown');
    if (bd2) bd2.innerHTML = m.items.map(function (it) {
      var cls = it.ok ? 'is-ok' : (it.pts > 0 ? 'is-warn' : 'is-off');
      var ic = it.ok ? '<path d="m5 12.5 4.2 4.2L19 6.8"></path>' : '<circle cx="12" cy="12" r="8.4"></circle><path d="M12 7.8v5"></path><circle cx="12" cy="16.2" r=".9" fill="currentColor" stroke="none"></circle>';
      return '<li class="' + cls + '"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg><span><b>' + esc(it.label) + '</b><small>' + esc(it.note) + '</small></span><span class="lks-check__pts">' + it.pts + ' / ' + it.max + '</span></li>';
    }).join('');
  }

  /* ================= 패스키 (WebAuthn) 상태 ================= */
  function loadAuthSettings() {
    var c = cfg();
    if (!c.url) return Promise.resolve();
    return fetch(c.url + '/auth/v1/settings', { headers: { apikey: c.anonKey } }).then(function (r) { return r.json(); }).then(function (s) {
      state.pk.serverErr = false;
      if (s && typeof s.passkeys_enabled === 'boolean') {
        state.pk.server = s.passkeys_enabled;
        state.pk.serverKnown = true;
      }
      paintPasskey(); paintScore();
    }, function () { state.pk.serverErr = true; state.pk.serverKnown = true; paintPasskey(); });
  }
  function probePasskey() {
    state.pk.browser = !!(window.PublicKeyCredential);
    if (state.pk.browser && window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
      try {
        PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function (v) {
          state.pk.platform = !!v; paintPasskey(); paintScore();
        }, function () { state.pk.platform = null; paintPasskey(); });
      } catch (e) { state.pk.platform = null; }
    } else state.pk.platform = false;
    paintPasskey();
  }
  function paintPasskey() {
    var b = state.pk.browser, p = state.pk.platform, s = state.pk.server, known = state.pk.serverKnown;
    var browserTxt = b ? '지원함 (WebAuthn)' : '지원 안 함';
    var platTxt = p === null ? '확인 중' : (p ? '사용 가능 (지문 · 얼굴)' : (b ? '사용 불가' : '지원 안 함'));
    var srvTxt = !known ? '확인 중' : (state.pk.serverErr ? '확인 불가 (서버 응답 없음)' : (s ? '활성화됨' : '꺼짐 · 추가 설정 필요'));
    var kv = { pkBrowser: browserTxt, pkPlatform: platTxt, pkServer: srvTxt, pkCount: '0개', homePkState: b ? (p ? '지문 · 얼굴 사용 가능' : 'WebAuthn 지원') : 'WebAuthn 미지원', homePkServer: srvTxt, homePkCount: '0개' };
    Object.keys(kv).forEach(function (id) { var el = $(id); if (el) el.textContent = kv[id]; });
    var ok = b && s === true;
    var tone = ok ? 'ok' : (known ? 'warn' : '');
    badge('pkBadge', ok ? '사용 가능' : (known ? (state.pk.serverErr ? '확인 불가' : '추가 설정 필요') : '확인 중'), tone);
    badge('homePkBadge', ok ? '사용 가능' : (known ? (state.pk.serverErr ? '확인 불가' : '서버 설정 필요') : '확인 중'), tone);
    var btn = $('pkCreateBtn');
    if (btn) btn.disabled = false;
  }
  function explainPasskey() {
    var el = $('pkMsg');
    if (!el) return;
    var b = state.pk.browser, p = state.pk.platform, s = state.pk.server;
    el.className = 'lks-state on';
    if (!b) { el.textContent = '이 브라우저는 WebAuthn(패스키)을 지원하지 않습니다.'; return; }
    if (s !== true) {
      el.textContent = '이 기기는 ' + (p ? '지문·얼굴 인증(WebAuthn)을 사용할 수 있습니다' : 'WebAuthn을 지원합니다') + '. 다만 LK 계정 서버의 패스키 기능이 아직 꺼져 있어(passkeys_enabled=false) 지금은 패스키를 만들 수 없습니다. 계정 서버 설정 후 활성화됩니다.';
      return;
    }
    el.textContent = '계정 서버 패스키가 켜져 있지만 이 화면의 패스키 등록 연동은 아직 연결되지 않았습니다. 브라우저와 기기는 준비되어 있습니다.';
  }

  /* ================= 2단계 인증 (이메일 코드 · TOTP) ================= */
  function loadMfa(force) {
    var u = state.user;
    if (!u) {
      state.mfa.factors = null; state.mfa.err = '';
      paintMfa(); return Promise.resolve();
    }
    var s = (window.LemonCloud && LemonCloud.session) ? LemonCloud.session() : null;
    if (!s || !s.access_token) { state.mfa.factors = null; state.mfa.err = 'no-session'; paintMfa(); return Promise.resolve(); }
    return fetch(cfg().url + '/auth/v1/factors', { headers: authHeaders() }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; });
      return r.json();
    }).then(function (rows) {
      state.mfa.factors = Array.isArray(rows) ? rows : (rows && rows.factors) || [];
      state.mfa.err = '';
      paintMfa(); paintScore(); paintHome();
    }, function (e) {
      state.mfa.factors = null;
      state.mfa.err = e && e.status ? ('HTTP ' + e.status) : 'network';
      paintMfa(); paintScore();
    });
  }
  function paintMfa() {
    var u = state.user;
    var me = $('mfaEmail');
    if (me) me.textContent = u ? '사용 중 (가입 확인 · 코드 로그인)' : '로그인 후 확인';
    var fs = state.mfa.factors;
    var verified = fs ? fs.filter(function (f) { return f && f.factor_type === 'totp' && f.status === 'verified'; }) : [];
    var tt = $('mfaTotpState');
    if (tt) {
      if (!u) tt.textContent = '로그인 후 확인';
      else if (fs === null) tt.textContent = state.mfa.err ? '확인 불가 (' + state.mfa.err + ')' : '확인 중';
      else if (verified.length) tt.textContent = '등록됨 · ' + verified.length + '개';
      else tt.textContent = '미등록 · 계정 서버 설정 후 등록 가능';
    }
    badge('mfaBadge', !u ? '로그인 전' : (verified.length ? '2단계 인증 켜짐' : '이메일 코드 사용 중'), !u ? '' : (verified.length ? 'ok' : 'on'));
    var host = $('mfaFactors');
    if (host) {
      host.innerHTML = verified.length ? verified.map(function (f) {
        return '<div class="lks-row"><span class="lks-row__ic"><svg class="ic" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2"></rect><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"></path></svg></span>' +
          '<div class="lks-row__tx"><b>' + esc(f.friendly_name || '인증 앱') + '</b><small>인증 앱 (TOTP) · 등록 ' + esc(f.created_at ? when(Date.parse(f.created_at)) : '') + '</small></div>' +
          '<div class="lks-row__act"><button class="lk-btn lk-btn--line" type="button" data-mfa-unenroll="' + esc(f.id) + '">해제</button></div></div>';
      }).join('') : '';
    }
    var btn = $('totpEnrollBtn'); if (btn) btn.disabled = !u;
  }
  function totpMsg(text, kind) { var el = $('totpMsg'); if (!el) return; el.textContent = text || ''; el.className = 'lks-state' + (text ? ' on' : '') + (kind ? ' ' + kind : ''); }
  function mfaMsg(text, kind) { var el = $('mfaMsg'); if (!el) return; el.textContent = text || ''; el.className = 'lks-state' + (text ? ' on' : '') + (kind ? ' ' + kind : ''); }
  function totpEnroll() {
    if (!state.user) { mfaMsg('로그인 후 등록할 수 있습니다.'); return; }
    if (state.mfa.busy) return;
    state.mfa.busy = true;
    mfaMsg('계정 서버에 인증 앱 등록을 요청하는 중…');
    fetch(cfg().url + '/auth/v1/factors', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ factor_type: 'totp', friendly_name: 'LK 계정 인증 앱', issuer: 'LK Group' }) })
      .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { } return { ok: r.ok, status: r.status, d: d }; }); })
      .then(function (res) {
        state.mfa.busy = false;
        if (!res.ok) {
          var code = res.status;
          var raw = String((res.d && (res.d.msg || res.d.message || res.d.error_code)) || '');
          if (/mfa|factor|disabled|not.*enabled|forbidden|unprocessable/i.test(raw) || code === 403 || code === 404 || code === 422) {
            mfaMsg('계정 서버에서 인증 앱(TOTP) 2단계 인증이 아직 켜지지 않았습니다. Supabase 대시보드에서 MFA를 켜면 등록할 수 있습니다. (HTTP ' + code + ' · 추가 설정 필요)');
          } else {
            mfaMsg('인증 앱 등록을 시작하지 못했습니다. (HTTP ' + code + (raw ? ' · ' + raw.slice(0, 60) : '') + ')', 'err');
          }
          return;
        }
        var d = res.d || {};
        var totp = d.totp || {};
        state.mfa.enroll = d.id || null;
        var panel = $('totpPanel');
        if (panel) panel.classList.remove('hidden');
        var qr = $('totpQr');
        if (qr) {
          qr.innerHTML = '';
          if (totp.qr_code) {
            var img = document.createElement('img'); img.alt = '인증 앱 등록 QR'; img.src = totp.qr_code; img.style.width = '126px'; img.style.height = '126px';
            qr.appendChild(img);
          }
        }
        var sec = $('totpSecret'); if (sec) sec.textContent = totp.secret || '-'; 
        mfaMsg('');
        totpMsg('인증 앱에서 QR을 스캔하고 6자리 코드를 넣어 주세요.');
      }, function () { state.mfa.busy = false; mfaMsg('네트워크 오류로 인증 앱 등록을 시작하지 못했습니다.', 'err'); });
  }
  function totpVerify() {
    if (!state.mfa.enroll) { totpMsg('먼저 [인증 앱 등록]을 눌러 주세요.', 'err'); return; }
    var code = String(($('totpCode') && $('totpCode').value) || '').replace(/\D/g, '').slice(0, 8);
    if (code.length < 6) { totpMsg('인증 앱의 6자리 코드를 넣어 주세요.', 'err'); return; }
    if (state.mfa.busy) return;
    state.mfa.busy = true;
    totpMsg('코드를 확인하는 중…');
    var fid = state.mfa.enroll;
    fetch(cfg().url + '/auth/v1/factors/' + encodeURIComponent(fid) + '/challenge', { method: 'POST', headers: authHeaders(), body: '{}' })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, status: r.status, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d || !res.d.id) { throw Object.assign(new Error('challenge-failed'), { status: res.status }); }
        return fetch(cfg().url + '/auth/v1/factors/' + encodeURIComponent(fid) + '/verify', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ challenge_id: res.d.id, code: code }) }).then(function (r2) { return r2.text().then(function (t) { return { ok: r2.ok, status: r2.status, t: t }; }); });
      })
      .then(function (res2) {
        state.mfa.busy = false;
        if (!res2.ok) {
          totpMsg('코드가 맞지 않거나 만료되었습니다. 다시 시도해 주세요. (HTTP ' + res2.status + ')', 'err');
          return;
        }
        totpMsg('');
        mfaMsg('인증 앱 2단계 인증을 켰습니다.', 'ok');
        state.mfa.enroll = null;
        var panel = $('totpPanel'); if (panel) panel.classList.add('hidden');
        var inp = $('totpCode'); if (inp) inp.value = '';
        loadMfa(true);
      }, function (e) {
        state.mfa.busy = false;
        totpMsg('인증 앱 확인에 실패했습니다. (HTTP ' + ((e && e.status) || 'network') + ')', 'err');
      });
  }
  function totpUnenroll(id) {
    ask('등록된 인증 앱을 해제할까요? 해제하면 다음 로그인부터 인증 앱 코드를 묻지 않습니다.', '해제', function () {
      fetch(cfg().url + '/auth/v1/factors/' + encodeURIComponent(id), { method: 'DELETE', headers: authHeaders(true) })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); mfaMsg('인증 앱을 해제했습니다.', 'ok'); loadMfa(true); }, function (e) { mfaMsg('인증 앱을 해제하지 못했습니다. (' + ((e && e.message) || 'error') + ')', 'err'); });
    });
  }

  /* ================= 개요 ================= */
  function paintHome() {
    var u = state.user;
    var name = displayName();
    var nm = $('homeName'); if (nm) nm.textContent = name;
    var pa = $('profAvatar'); if (pa) pa.textContent = String(name || 'L').charAt(0).toUpperCase();
    badge('profBadge', u ? '로그인됨' : '게스트', u ? 'ok' : '');
    var inp = $('nameInput');
    if (inp && document.activeElement !== inp) inp.value = u ? name : storedName();
    var set = function (id, v) { var el = $(id); if (el) el.textContent = v; };
    set('pMail', u && u.email ? u.email : '로그인하지 않았습니다');
    set('pProvider', u ? providerLabel() : '-');
    set('pVerified', u ? (u.email_confirmed_at ? '인증 완료' : '인증 대기') : '-');
    set('pId', u && u.id ? u.id : '-');
    set('pCreated', u && u.created_at ? whenFull(u.created_at) : '-');
    set('pLast', u && (u.last_sign_in_at || u.confirmed_at) ? whenFull(u.last_sign_in_at || u.confirmed_at) : '-');
    var pg = $('pGuestNote'); if (pg) pg.classList.toggle('hidden', !!u);

    /* 계정 보안 요약 */
    var s = sessionMeta();
    var exp = Number(s && s.expires_at) || 0;
    set('psProvider', u ? providerLabel() : '-');
    set('psIssued', !u ? '-' : (exp ? whenFull(exp - 3600000) : '확인할 수 없음'));
    set('psExp', !u ? '-' : (exp ? whenFull(exp) : '세션 토큰 유지 중'));
    var totpOn = !!(state.mfa.factors && state.mfa.factors.some(function (f) { return f && f.factor_type === 'totp' && f.status === 'verified'; }));
    set('ps2fa', !u ? '-' : (totpOn ? '이메일 코드 + 인증 앱(TOTP)' : '이메일 8자리 코드 사용 중'));
    var grants = (state.grants || []).filter(function (g) { return g && !g.revoked_at; });
    set('psGrants', !u ? '-' : (state.grantsErr ? '확인 불가' : grants.length + '개'));
    var pgn = $('psGuestNote'); if (pgn) pgn.classList.toggle('hidden', !!u);

    paintScore();
    paintSyncMini();
  }

  /* ================= 보안 화면 ================= */
  function paintSecurity() {
    var u = state.user;
    var p = provider();
    var isGoogle = p === 'google';
    var pe = $('pwEmail'), pg = $('pwGoogle'), pgu = $('pwGuest');
    if (pe) pe.hidden = !u || isGoogle;
    if (pg) pg.hidden = !u || !isGoogle;
    if (pgu) pgu.hidden = !!u;
    badge('pwBadge', !u ? '로그인 전' : isGoogle ? 'Google 관리' : '변경 가능', !!(u && !isGoogle) ? 'ok' : '');

    var vault = null, key = '';
    try { vault = localStorage.getItem('lemon_pass_vault'); } catch (e) { }
    try { key = localStorage.getItem('flux_notebook_gemini_key') || ''; } catch (e) { }
    var vs = $('vaultState'); if (vs) vs.textContent = vault ? ('암호화 금고 있음 · ' + fmtBytes(vault.length)) : '없음';
    var g = gdApi();
    var passOn = false;
    try { passOn = !!(g && g.isPassSyncEnabled && g.isPassSyncEnabled()); } catch (e) { }
    var vss = $('vaultSyncState'); if (vss) vss.textContent = passOn ? '켜짐 · Drive 백업에 암호문으로 포함' : '꺼짐 · 이 기기에만 보관';
    var ks = $('keyState'); if (ks) ks.textContent = key ? ('등록됨 · ' + key.slice(0, 4) + '…' + key.slice(-4)) : '등록 안 됨';

    if (!state.storeChecked) {
      var su = $('storeUsage'); if (su) su.textContent = '점검을 누르면 확인합니다';
      var sq = $('storeQuota'); if (sq) sq.textContent = '-';
      var sd = $('storeDbs'); if (sd) sd.textContent = '-';
      badge('storeBadge', '확인 전', '');
    }
    paintSessions();
    paintScore();
    paintPasskey();
    paintMfa();
    paintDanger();
  }

  /* ================= 기기·SSO · 동기화 · 권한 미리보기 ================= */
  function paintDevices() {
    paintSessions();
    paintSso();
    paintSsoServices();
    refreshQrEverywhere();
  }
  function paintSyncMini() { /* paintSync 가 홈 요약도 함께 그린다 */ if (state.sync.rows !== null || state.sync.err) paintSync(); }

  /* ================= 동기화 허브 ================= */
  var SVC_ICONS = {
    music: '<path d="M9 17.4V6.4l10-2v11"></path><circle cx="6.5" cy="17.4" r="2.5"></circle><circle cx="16.5" cy="15.4" r="2.5"></circle>',
    cloud: '<path d="M7.2 18.2a3.8 3.8 0 0 1-.4-7.6 5 5 0 0 1 9.6-1.1 3.5 3.5 0 0 1 .6 6.8"></path><path d="M7.2 18.2h9.2"></path>',
    store: '<path d="M5 8h14l-1 11.5H6z"></path><path d="M8.6 8V6.4a3.4 3.4 0 0 1 6.8 0V8"></path>',
    kite: '<path d="M19 5 9 15"></path><path d="M19 5 5 9l5 3 3 5z"></path><path d="M9 15l-2.5 4.5"></path>',
    book: '<path d="M4.5 5.5c2.6-.8 5.2-.8 7.5.8 2.3-1.6 4.9-1.6 7.5-.8v12.4c-2.6-.8-5.2-.8-7.5.8-2.3-1.6-4.9-1.6-7.5-.8z"></path><path d="M12 6.3v12.4"></path>',
    arena: '<circle cx="12" cy="12" r="8.2"></circle><circle cx="12" cy="12" r="3.4"></circle><path d="M12 3.8v2.4M12 17.8v2.4M3.8 12h2.4M17.8 12h2.4"></path>',
    map: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"></path><path d="M9 4.5v13M15 6.5v13"></path>',
    shield: '<path d="M12 3.4 5 6.2v5.6c0 4.3 3 7.5 7 9 4-1.5 7-4.7 7-9V6.2z"></path>'
  };
  var SERVICES = [
    { id: 'velomusic', name: 'VeloMusic', prefix: ['velomusic:'], icon: 'music', link: 'velomusic-web/index.html' },
    { id: 'haze', name: 'Haze', prefix: ['haze:'], icon: 'cloud', link: 'velo-store/index.html' },
    { id: 'velostore', name: 'Velo Store', prefix: ['velostore:'], icon: 'store', link: 'velo-store/index.html' },
    { id: 'kite', name: 'Kite', prefix: ['kite:'], icon: 'kite', link: '' },
    { id: 'rainbowclass', name: 'Rainbow Class', prefix: ['rainbowclass:'], icon: 'book', link: 'rainbow-class/index.html' },
    { id: 'stonearena', name: '스톤 아레나', prefix: ['stonearena:'], icon: 'arena', link: 'stone-arena-next/index.html' },
    { id: 'velomaps', name: 'Velo Maps', prefix: ['velomaps:'], icon: 'map', link: 'velomaps-web/index.html' },
    { id: 'lk', name: 'LK 계정', prefix: ['lk:'], icon: 'shield', link: 'auth.html' }
  ];
  var HOME_SVC = ['velomusic', 'haze', 'velostore', 'kite', 'rainbowclass', 'stonearena'];
  function svcRows(svc) {
    var rows = state.sync.rows || [];
    return rows.filter(function (r) {
      var k = String((r && r.key) || '');
      return svc.prefix.some(function (p) { return k.indexOf(p) === 0; });
    });
  }
  function svcState(svc) {
    if (!state.user) return { tone: '', label: '로그인하면 동기화', ts: 0, icon: '' };
    if (state.sync.err) return { tone: 'err', label: '오류 코드 ' + state.sync.err, ts: 0, icon: 'err' };
    if (state.sync.rows === null) return { tone: '', label: '확인 중…', ts: 0, icon: '' };
    var rows = svcRows(svc);
    if (!rows.length) return { tone: '', label: '동기화 기록 없음', ts: 0, icon: '' };
    var latest = rows.reduce(function (a, r) { var t = Date.parse(r.updated_at || '') || 0; return t > a ? t : a; }, 0);
    var fresh = latest && (Date.now() - latest) < 24 * 3600000;
    return { tone: fresh ? 'ok' : 'warn', label: '동기화 완료 · ' + ago(latest) + (rows.length > 1 ? ' · ' + rows.length + '개 항목' : ''), ts: latest, icon: fresh ? 'ok' : 'warn' };
  }
  function svcLink(svc, inner) {
    return svc.link ? '<a href="' + svc.link + '" style="text-decoration:none;color:inherit">' + inner + '</a>' : inner;
  }
  function paintSync() {
    var u = state.user;
    var rows = state.sync.rows || [];
    var err = state.sync.err;
    var states = {};
    SERVICES.forEach(function (s) { states[s.id] = svcState(s); });
    var synced = SERVICES.filter(function (s) { return states[s.id].tone === 'ok' || states[s.id].tone === 'warn'; });
    badge('syncAllBadge', !u ? '로그인 필요' : err ? '오류' : state.sync.rows === null ? '확인 중' : (synced.length ? '정상 · ' + synced.length + '개 서비스' : '기록 없음'), !u ? '' : err ? 'err' : (synced.length ? 'ok' : ''));
    var ss = $('syncSummary');
    if (ss) {
      if (!u) ss.textContent = '로그인하면 서비스별 동기화 기록을 계정 서버(user_sync_data)에서 읽어 표시합니다.';
      else if (err) ss.textContent = '동기화 기록을 불러오지 못했습니다. (오류 코드: ' + err + ')';
      else if (state.sync.rows === null) ss.textContent = '계정 서버에서 동기화 기록을 읽는 중입니다…';
      else {
        var latest = rows.reduce(function (a, r) { var t = Date.parse(r.updated_at || '') || 0; return t > a ? t : a; }, 0);
        ss.textContent = rows.length ? ('저장된 항목 ' + rows.length + '개 · 마지막 동기화 ' + when(latest) + ' · 정상 작동 중') : '아직 이 계정에 저장된 동기화 데이터가 없습니다. 앱에서 로그인해 동기화하면 여기에 표시됩니다.';
      }
    }
    badge('syncSvcBadge', !u ? '로그인 전' : (String(synced.length) + ' / ' + String(SERVICES.length)), !u ? '' : (synced.length ? 'ok' : ''));

    /* 홈 요약 목록 */
    var hl = $('homeSyncList');
    if (hl) {
      hl.innerHTML = HOME_SVC.map(function (id) {
        var s = SERVICES.filter(function (x) { return x.id === id; })[0];
        var st = states[id];
        var inner = '<div class="lks-row">' +
          '<span class="lks-row__ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (SVC_ICONS[s.icon] || '') + '</svg></span>' +
          '<div class="lks-row__tx"><b>' + esc(s.name) + '</b><small><span class="lks-dot ' + st.icon + '"></span>' + esc(st.label) + '</small></div>' +
          '<div class="lks-row__act"><span class="lk-badge' + (st.tone ? ' ' + st.tone : '') + '">' + (!u ? '로그인 전' : st.tone === 'ok' ? '동기화 완료' : st.tone === 'warn' ? '지연' : st.tone === 'err' ? '오류' : '기록 없음') + '</span></div></div>';
        return svcLink(s, inner);
      }).join('');
    }
    badge('homeSyncBadge', !u ? '로그인 전' : err ? '오류' : state.sync.rows === null ? '확인 중' : (synced.length ? '정상 작동 중' : '기록 없음'), !u ? '' : err ? 'err' : (synced.length ? 'ok' : ''));
    var hss = $('homeSyncSub');
    if (hss) hss.textContent = !u ? '실시간 동기화 상태' : (rows.length ? ('마지막 동기화 ' + when(rows.reduce(function (a, r) { var t = Date.parse(r.updated_at || '') || 0; return t > a ? t : a; }, 0))) : '실시간 동기화 상태 · 정상 작동 중');

    /* 전체 서비스 목록 */
    var sl = $('syncList');
    if (sl) {
      sl.innerHTML = SERVICES.map(function (s) {
        var st = states[s.id];
        var btn = u ? '<button class="lk-btn lk-btn--line" type="button" data-sync="' + esc(s.id) + '">동기화</button>' : '';
        return '<div class="lks-row" data-svc-row="' + esc(s.id) + '">' +
          '<span class="lks-row__ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (SVC_ICONS[s.icon] || '') + '</svg></span>' +
          '<div class="lks-row__tx"><b>' + esc(s.name) + '</b><small><span class="lks-dot ' + st.icon + '"></span>' + esc(st.label) + '</small></div>' +
          '<div class="lks-row__act">' + btn + '</div></div>';
      }).join('');
    }
    /* 기타(매핑에 없는 키) */
    var otherWrap = $('syncOtherWrap'), otherList = $('syncOtherList');
    if (otherWrap && otherList) {
      var others = rows.filter(function (r) {
        var k = String((r && r.key) || '');
        return !SERVICES.some(function (s) { return s.prefix.some(function (p) { return k.indexOf(p) === 0; }); });
      });
      otherWrap.classList.toggle('hidden', !others.length);
      otherList.innerHTML = others.slice(0, 30).map(function (r) {
        return '<div class="lks-list__row"><span>' + esc(r.key) + '</span><b>' + esc(when(Date.parse(r.updated_at || ''))) + '</b></div>';
      }).join('');
    }
  }
  function loadSync(showMsg, svcId) {
    if (!state.user) { state.sync.rows = null; state.sync.err = ''; paintSync(); return Promise.resolve(); }
    var lc = window.LemonCloud;
    if (!lc || !lc.tableGet) { state.sync.err = 'cloud'; paintSync(); return Promise.resolve(); }
    var q = '?select=key,updated_at&order=updated_at.desc';
    var svc = svcId ? SERVICES.filter(function (s) { return s.id === svcId; })[0] : null;
    if (svc) q += '&key=like.' + encodeURIComponent(svc.prefix[0] + '*');
    state.sync.loading = true;
    if (showMsg) note('syncState', svc ? (svc.name + ' 동기화 기록을 불러오는 중…') : '모든 서비스의 동기화 기록을 불러오는 중…');
    return lc.tableGet('user_sync_data', q).then(function (rows) {
      state.sync.loading = false;
      rows = Array.isArray(rows) ? rows : [];
      if (!svc) {
        state.sync.rows = rows;
        state.sync.err = '';
        state.sync.at = Date.now();
      } else {
        var keep = (state.sync.rows || []).filter(function (r) { var k = String(r.key || ''); return !svc.prefix.some(function (p) { return k.indexOf(p) === 0; }); });
        state.sync.rows = keep.concat(rows).sort(function (a, b) { return (Date.parse(b.updated_at || '') || 0) - (Date.parse(a.updated_at || '') || 0); });
        state.sync.err = '';
        state.sync.at = Date.now();
      }
      paintSync(); paintHome();
      if (showMsg) {
        if (svc) {
          var st = svcState(svc);
          note('syncState', svc.name + ': ' + st.label + (st.ts ? ' · ' + when(st.ts) : ''), st.tone === 'err' ? 'err' : 'ok');
        } else {
          note('syncState', '동기화 기록 ' + rows.length + '개를 확인했습니다 · ' + when(Date.now()), 'ok');
        }
      }
      if (svc && svc.id === 'velomusic') veloLoad(true);
    }, function (e) {
      state.sync.loading = false;
      var code = (e && e.status) ? ('HTTP ' + e.status) : 'network';
      if (!svc) { state.sync.rows = []; state.sync.err = code; }
      paintSync();
      if (showMsg || svc) note('syncState', '동기화 기록을 불러오지 못했습니다. (오류 코드: ' + code + ')', 'err');
      else if (!state.sync.err) state.sync.err = code;
    });
  }
  function exportSync() {
    if (!state.user) { note('syncState', '로그인 후 내보낼 수 있습니다.'); return; }
    var lc = window.LemonCloud;
    note('syncState', '계정 데이터를 내보내는 중…');
    lc.tableGet('user_sync_data', '?select=key,value,updated_at&order=key.asc').then(function (rows) {
      rows = Array.isArray(rows) ? rows : [];
      var pack = { app: 'lk-account', v: 1, exportedAt: new Date().toISOString(), account: (state.user && state.user.email) || '', rows: rows };
      try {
        var blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'lk-account-sync-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (e) { } }, 2000);
        try { localStorage.setItem('lk_sync_export_at', String(Date.now())); } catch (e) { }
        note('syncState', '계정 데이터 ' + rows.length + '개 항목을 JSON 파일로 내보냈습니다.', 'ok');
      } catch (e) { note('syncState', '파일을 만들지 못했습니다.', 'err'); }
    }, function (e) { note('syncState', '내보내지 못했습니다. (오류 코드: ' + ((e && e.status) ? 'HTTP ' + e.status : 'network') + ')', 'err'); });
  }
  function importSyncFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var pack = null;
      try { pack = JSON.parse(String(reader.result || '')); } catch (e) { pack = null; }
      var rows = pack && Array.isArray(pack.rows) ? pack.rows.filter(function (r) { return r && typeof r.key === 'string' && r.key && ('value' in r); }) : null;
      if (!rows || !rows.length) { note('syncState', '백업 파일에서 복원할 항목을 찾지 못했습니다. 이 화면에서 내보낸 JSON 파일을 선택해 주세요.', 'err'); return; }
      ask('백업 파일의 ' + rows.length + '개 항목을 이 LK 계정에 복원할까요? 같은 키는 백업 파일의 값으로 바꿔 씁니다.', '복원하기', function () {
        var lc = window.LemonCloud;
        var s = lc.session ? lc.session() : null;
        if (!s || !s.user_id) { note('syncState', '로그인이 만료되었습니다. 다시 로그인해 주세요.', 'err'); return; }
        var payload = rows.map(function (r) { return { user_id: s.user_id, key: String(r.key), value: r.value }; });
        note('syncState', '복원하는 중…');
        lc.tableUpsert('user_sync_data', payload, 'user_id,key').then(function () {
          note('syncState', rows.length + '개 항목을 계정에 복원했습니다. 각 서비스는 다음 동기화 때 이 값을 불러옵니다.', 'ok');
          loadSync(false); veloLoad(true);
        }, function (e) { note('syncState', '복원하지 못했습니다. (오류 코드: ' + ((e && e.status) ? 'HTTP ' + e.status : 'network') + ')', 'err'); });
      });
    };
    reader.onerror = function () { note('syncState', '파일을 읽지 못했습니다.', 'err'); };
    reader.readAsText(file);
  }

  /* ---------------- VeloMusic 계정 설정 (기존 기능 유지) ---------------- */
  var VELO_KEY = 'velomusic:settings';
  var VELO_LIB = 'velomusic:v1';
  var VELO_DEFAULT = { theme: 'System', connect_home: true, player_dark: false, autoplay_taste: true, lyrics_translate: true, canvas_motion: true, remote_control: true, daily_mix: true };
  var velo = { loaded: false, loading: null, busy: false, uid: '', base: null, lib: null, libAt: 0, at: 0, hasRow: false, theme: VELO_DEFAULT.theme, error: '' };
  function veloApi() {
    var lc = window.LemonCloud;
    if (!state.user || !lc || !lc.configured || !lc.configured() || !lc.tableGet) return null;
    return lc;
  }
  function veloNorm(raw) {
    var out = {};
    Object.keys(VELO_DEFAULT).forEach(function (k) {
      var v = raw ? raw[k] : undefined;
      if (k === 'theme') out[k] = (v === 'Light' || v === 'Dark' || v === 'System') ? v : VELO_DEFAULT[k];
      else out[k] = (typeof v === 'boolean') ? v : VELO_DEFAULT[k];
    });
    return out;
  }
  function veloWebBlock(prefs) {
    var t = String(prefs.theme || 'System').toLowerCase();
    return { theme: (t === 'dark' || t === 'light') ? t : 'system', connect: !!prefs.remote_control, connectHome: !!prefs.connect_home, autoplay: !!prefs.autoplay_taste, translate: !!prefs.lyrics_translate };
  }
  function veloFromWeb(web) {
    if (!web || typeof web !== 'object') return null;
    var t = String(web.theme || '').toLowerCase();
    return { theme: t === 'dark' ? 'Dark' : t === 'light' ? 'Light' : 'System', connect_home: typeof web.connectHome === 'boolean' ? web.connectHome : undefined, remote_control: typeof web.connect === 'boolean' ? web.connect : undefined, autoplay_taste: typeof web.autoplay === 'boolean' ? web.autoplay : undefined, lyrics_translate: typeof web.translate === 'boolean' ? web.translate : undefined };
  }
  function veloField(name) { var p = $('veloPanel'); return p ? p.querySelector('[data-velo="' + name + '"]') : null; }
  function veloDraft() {
    var d = {}, b = velo.base || VELO_DEFAULT;
    Object.keys(VELO_DEFAULT).forEach(function (k) {
      if (k === 'theme') { d[k] = velo.theme || b.theme; return; }
      var el = veloField(k); d[k] = el ? !!el.checked : !!b[k];
    });
    return d;
  }
  function veloDirty() {
    if (!velo.loaded) return false;
    var d = veloDraft(), b = velo.base || VELO_DEFAULT;
    return Object.keys(VELO_DEFAULT).some(function (k) { return d[k] !== b[k]; });
  }
  function veloHintDirty() { if (!velo.loaded) return; veloMsg(veloDirty() ? '변경 사항이 있습니다 · [계정에 저장]을 누르면 계정에 반영됩니다' : ''); }
  function veloMsg(text, kind) { var el = $('veloMsg'); if (!el) return; el.textContent = text || ''; el.className = 'lks-state' + (text ? ' on' : '') + (kind ? ' ' + kind : ''); }
  function veloLock(on) {
    var p = $('veloPanel'); if (!p) return;
    [].forEach.call(p.querySelectorAll('[data-velo]'), function (el) { el.disabled = !!on; });
    [].forEach.call(p.querySelectorAll('#segVeloTheme button, #veloSaveBtn, #veloResetBtn, #veloClearBtn'), function (el) { el.disabled = !!on; });
  }
  function veloPaintTheme() { var seg = $('segVeloTheme'); if (!seg) return; [].forEach.call(seg.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.getAttribute('data-val') === velo.theme); }); }
  function veloFillInputs() {
    var b = velo.base || VELO_DEFAULT;
    Object.keys(VELO_DEFAULT).forEach(function (k) { if (k === 'theme') return; var el = veloField(k); if (el) el.checked = !!b[k]; });
    velo.theme = b.theme; veloPaintTheme();
  }
  function veloPaint() {
    var u = state.user;
    var badgeEl = $('veloBadge');
    if (badgeEl) {
      badgeEl.textContent = !u ? '로그인 전' : (!velo.loaded ? '연결됨' : (velo.hasRow ? '계정 설정' : '기본값'));
      badgeEl.className = 'lk-badge' + (u ? ' on' : '');
    }
    var lib = (u && velo.lib) || null;
    var favs = lib && Array.isArray(lib.favorites) ? lib.favorites.length : 0;
    var pls = lib && Array.isArray(lib.playlists) ? lib.playlists.length : 0;
    var evs = lib && Array.isArray(lib.events) ? lib.events.length : 0;
    var sum = $('veloSummary');
    if (sum) sum.textContent = !u ? '유튜브 뮤직 플레이어 · 좋아요·재생목록·감상 기록을 LK 계정과 맞춥니다' : (lib ? (favs + '곡 좋아요 · 재생목록 ' + pls + '개 · 감상 ' + evs + '건') : '아직 이 계정에 음악 기록이 없습니다');
    var pairs = [['veloLikes', u && lib ? favs + '곡' : '-'], ['veloPls', u && lib ? pls + '개' : '-'], ['veloEvents', u && lib ? evs + '건' : '-'], ['veloSynced', u && velo.libAt ? when(velo.libAt) : '-']];
    pairs.forEach(function (p) { var el = $(p[0]); if (el) el.textContent = p[1]; });
    var clearBtn = $('veloClearBtn'); if (clearBtn) clearBtn.classList.toggle('hidden', !(u && velo.hasRow));
    veloLock(!u || velo.busy);
  }
  function veloLoad(force) {
    if (!state.user) { velo.loaded = false; velo.base = null; velo.lib = null; velo.hasRow = false; veloPaint(); return Promise.resolve(); }
    var vuid = state.user.id || '';
    if (velo.uid !== vuid) { velo.uid = vuid; velo.loaded = false; velo.base = null; velo.lib = null; velo.hasRow = false; velo.at = 0; velo.libAt = 0; velo.theme = VELO_DEFAULT.theme; veloFillInputs(); force = true; }
    if (velo.loading) return velo.loading;
    if (velo.loaded && !force) return Promise.resolve();
    var lc = veloApi();
    if (!lc) { veloPaint(); return Promise.resolve(); }
    veloMsg('LK 계정에서 불러오는 중…');
    velo.loading = Promise.all([
      lc.tableGet('user_sync_data', '?select=value,updated_at&key=eq.' + encodeURIComponent(VELO_KEY)),
      lc.tableGet('user_sync_data', '?select=value,updated_at&key=eq.' + encodeURIComponent(VELO_LIB))
    ]).then(function (r) {
      var srow = (r[0] || [])[0] || null;
      var lrow = (r[1] || [])[0] || null;
      var val = srow && srow.value && typeof srow.value === 'object' ? srow.value : null;
      var rawPrefs = val ? (val.prefs || (val.web ? null : val)) : null;
      velo.base = veloNorm(rawPrefs);
      if (!rawPrefs && val && val.web) {
        var fromWeb = veloFromWeb(val.web);
        Object.keys(fromWeb).forEach(function (k) { if (fromWeb[k] !== undefined) velo.base[k] = fromWeb[k]; });
      }
      velo.hasRow = !!(srow && srow.value);
      velo.at = srow ? (Date.parse(srow.updated_at || '') || 0) : 0;
      velo.lib = lrow && lrow.value ? lrow.value : null;
      velo.libAt = lrow ? (Date.parse(lrow.updated_at || '') || 0) : 0;
      velo.loaded = true; velo.error = '';
      veloFillInputs();
      veloMsg(velo.hasRow ? ('계정에 저장된 설정을 불러왔습니다 · ' + when(velo.at)) : '이 계정에 아직 저장된 설정이 없습니다. 지금 값은 VeloMusic 기본값입니다.');
    }, function (e) {
      velo.loaded = false;
      velo.error = e && e.status === 401 ? '로그인이 만료되었습니다. 다시 로그인해 주세요' : 'LK 계정에서 불러오지 못했습니다';
      veloMsg(velo.error, 'err');
    }).then(function () { velo.loading = null; veloPaint(); });
    return velo.loading;
  }
  function veloSave() {
    var lc = veloApi();
    if (!lc) { veloMsg('LK 계정으로 로그인하면 계정에 저장할 수 있습니다.', 'err'); return; }
    if (velo.busy) return;
    var s = lc.session ? lc.session() : null;
    if (!s || !s.user_id) { veloMsg('로그인이 만료되었습니다. 다시 로그인해 주세요', 'err'); return; }
    var prefs = veloDraft();
    velo.busy = true; veloLock(true); veloMsg('계정에 저장하는 중…');
    lc.tableUpsert('user_sync_data', [{ user_id: s.user_id, key: VELO_KEY, value: { v: 1, savedAt: Date.now(), source: 'lk-account', prefs: prefs, web: veloWebBlock(prefs) } }], 'user_id,key').then(function () {
      velo.base = prefs; velo.hasRow = true; velo.at = Date.now(); velo.busy = false;
      veloPaint(); veloMsg('계정에 저장했습니다 · ' + when(velo.at), 'ok');
      loadSync(false);
    }, function (e) {
      velo.busy = false; veloPaint();
      veloMsg(e && e.status === 401 ? '로그인이 만료되었습니다. 다시 로그인해 주세요' : ('저장하지 못했습니다' + (e && e.message ? ' · ' + e.message : '')), 'err');
    });
  }
  function veloClear() { ask('VeloMusic 계정에 저장한 설정을 지울까요? 지우면 앱과 웹은 각 기기에 저장된 값을 씁니다.', '지우기', veloClearNow); }
  function veloClearNow() {
    var lc = veloApi();
    if (!lc || !lc.tableDelete) { veloMsg('지금은 지울 수 없습니다.', 'err'); return; }
    var s = lc.session ? lc.session() : null;
    if (!s || !s.user_id) { veloMsg('로그인이 만료되었습니다. 다시 로그인해 주세요', 'err'); return; }
    velo.busy = true; veloLock(true); veloMsg('계정에서 지우는 중…');
    lc.tableDelete('user_sync_data', '?key=eq.' + encodeURIComponent(VELO_KEY) + '&user_id=eq.' + encodeURIComponent(s.user_id)).then(function () {
      velo.busy = false; velo.hasRow = false; velo.base = veloNorm(null); velo.at = 0;
      veloFillInputs(); veloPaint(); veloMsg('계정에 저장한 설정을 지웠습니다. 앱은 기기에 저장된 값을 그대로 씁니다.', 'ok');
      loadSync(false);
    }, function (e) {
      velo.busy = false; veloPaint();
      veloMsg(e && e.status === 401 ? '로그인이 만료되었습니다. 다시 로그인해 주세요' : ('지우지 못했습니다' + (e && e.message ? ' · ' + e.message : '')), 'err');
    });
  }
  function veloReset() { veloFillInputs(); veloPaint(); veloMsg(velo.hasRow ? '계정에 저장된 값으로 되돌렸습니다.' : '기본값으로 되돌렸습니다.'); }

  /* ================= SSO 권한 기본값 · 연결 서비스 ================= */
  var SSO_KEY = 'lk:sso_prefs';
  function paintSso() {
    var u = state.user;
    [].forEach.call(document.querySelectorAll('input[data-sso]'), function (el) {
      var k = el.getAttribute('data-sso');
      if (k === 'profile') { el.checked = true; el.disabled = true; return; }
      el.checked = !!state.sso[k];
      el.disabled = !u;
    });
    badge('ssoBadge', !u ? '로그인 필요' : '저장됨', u ? 'ok' : '');
  }
  function loadSsoPrefs() {
    if (!state.user) { paintSso(); return Promise.resolve(); }
    var lc = window.LemonCloud;
    if (!lc || !lc.tableGet) return Promise.resolve();
    return lc.tableGet('user_sync_data', '?select=value&key=eq.' + encodeURIComponent(SSO_KEY)).then(function (rows) {
      var v = rows && rows[0] && rows[0].value ? rows[0].value : null;
      state.sso.cloud = !!(v && v.cloud === true);
      state.sso.notify = !!(v && v.notify === true);
      paintSso();
    }, function () { paintSso(); });
  }
  function saveSsoPrefs(showMsg) {
    if (!state.user) { note('ssoState', '로그인 후 저장할 수 있습니다.'); paintSso(); return; }
    var lc = window.LemonCloud;
    var s = lc && lc.session ? lc.session() : null;
    if (!s || !s.user_id) { note('ssoState', '로그인이 만료되었습니다. 다시 로그인해 주세요.', 'err'); return; }
    note('ssoState', '계정에 저장하는 중…');
    lc.tableUpsert('user_sync_data', [{ user_id: s.user_id, key: SSO_KEY, value: { v: 1, cloud: !!state.sso.cloud, notify: !!state.sso.notify, updatedAt: Date.now(), source: 'lk-account' } }], 'user_id,key').then(function () {
      note('ssoState', 'SSO 권한 기본값을 계정에 저장했습니다 · ' + when(Date.now()), 'ok');
      paintSso(); loadSync(false);
    }, function (e) { note('ssoState', '저장하지 못했습니다. (오류 코드: ' + ((e && e.status) ? 'HTTP ' + e.status : 'network') + ')', 'err'); });
  }
  function paintSsoServices() {
    var u = state.user;
    var host = $('ssoServices');
    if (!host) return;
    var list = [
      ['Soft Hub', 'index.html'], ['Creamy Browser', 'creamy-browser.html'], ['VeloMusic', 'velomusic-web/index.html'], ['Haze', 'velo-store/index.html'],
      ['Velo Store', 'velo-store/index.html'], ['Kite', ''], ['Rainbow Class', 'rainbow-class/index.html'], ['스톤 아레나', 'stone-arena-next/index.html'], ['Velo Maps', 'velomaps-web/index.html']
    ];
    host.innerHTML = list.map(function (x) {
      var inner = navIcon('devices') + esc(x[0]);
      if (x[1]) return '<a class="lks-pill' + (u ? ' on' : '') + '" href="' + x[1] + '">' + inner + '</a>';
      return '<span class="lks-pill' + (u ? ' on' : '') + '">' + inner + '</span>';
    }).join('');
    badge('ssoSvcBadge', u ? '연결됨' : '로그인 전', u ? 'ok' : '');
    var n = $('ssoSvcNote');
    if (n) n.textContent = u ? ('지금 LK 계정(' + (state.user.email || '') + ')으로 위 서비스가 연결되어 있습니다. 외부 앱은 oauth.html 동의 화면을 거쳐 연결됩니다.') : '로그인하면 LK 계정으로 연결된 서비스 상태가 표시됩니다.';
  }

  /* ================= 연결된 외부 앱 · 권한 스코프 ================= */
  function loadGrants() {
    if (!window.LemonCloud || !LemonCloud.sessionUser || !LemonCloud.sessionUser()) {
      state.grants = []; state.grantsErr = ''; paintGrants(); return Promise.resolve();
    }
    if (!LemonCloud.oauthListMyGrants) return Promise.resolve();
    note('grantState', '연결된 앱을 불러오는 중…');
    return LemonCloud.oauthListMyGrants().then(function (rows) {
      state.grants = Array.isArray(rows) ? rows : [];
      state.grantsErr = '';
      note('grantState', '');
      paintGrants(); paintScore(); paintHome();
    }, function (e) {
      var m = String((e && e.message) || '');
      state.grants = [];
      state.grantsErr = /could not find the function|PGRST202|schema cache|does not exist/i.test(m) ? '연결 기록 표가 아직 준비되지 않았습니다.' : '연결된 앱을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
      note('grantState', state.grantsErr, 'err');
      paintGrants();
    });
  }
  function scopeLabels(scopes) {
    var map = { 'profile:basic': '기본 프로필', 'drive:app': '클라우드 동기화', 'push:send': '알림', 'share:create': '짧은 링크', 'theme:read': '테마' };
    return String(scopes || 'profile:basic').split(/\s+/).filter(Boolean).map(function (s) { return map[s] || s; });
  }
  function grantCard(g) {
    var off = g.is_active === false || g.is_approved === false;
    var scopes = String(g.scopes || 'profile:basic').split(/\s+/).filter(Boolean);
    var has = function (s) { return scopes.indexOf(s) >= 0; };
    var extras = scopes.filter(function (s) { return ['profile:basic', 'drive:app', 'push:send'].indexOf(s) < 0; });
    function row(label, sub, key, on, req) {
      var ctrl = req
        ? '<span class="lk-badge on"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:12px;height:12px"><path d="m5 12.5 4.2 4.2L19 6.8"></path></svg>필수</span>'
        : '<label class="lks-sw"><input type="checkbox" data-gscope="' + key + '"' + (has(key) ? ' checked' : '') + ' aria-label="' + label + '"><i></i></label>';
      return '<div class="lks-swrow"><span class="lks-swrow__tx"><b>' + label + '</b><small>' + sub + '</small></span><span class="lks-inline">' + (req ? '' : '<span class="lk-badge">선택</span>') + ctrl + '</span></div>';
    }
    return '<div class="lks-grant" data-client="' + esc(g.client_id) + '">' +
      '<div class="lks-grant__head"><span class="lks-row__ic"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3.4 5 6.2v5.6c0 4.3 3 7.5 7 9 4-1.5 7-4.7 7-9V6.2z"></path><path d="m9 11.9 2.1 2.1 3.9-4.2"></path></svg></span>' +
      '<div style="min-width:0;flex:1"><b>' + esc(g.app_name || '알 수 없는 앱') + '</b><small>' + (g.granted_at ? esc(when(Date.parse(g.granted_at))) + ' 연결 · ' : '') + esc(g.client_id) + (off ? ' · 현재 사용 중지됨' : '') + '</small></div>' +
      '<button class="lk-btn lk-btn--line" type="button" data-revoke="' + esc(g.client_id) + '">해제</button></div>' +
      '<div class="lks-grant__scopes">' +
      row('기본 프로필', '고유 ID · 닉네임 · 프로필 색상', 'profile:basic', true, true) +
      row('클라우드 동기화', '앱 전용 Drive 폴더 (drive:app)', 'drive:app', false, false) +
      row('알림', '기기 푸시 및 보안 · 업데이트 알림 (push:send)', 'push:send', false, false) +
      '</div>' +
      (extras.length ? '<p class="lks-note">함께 허용된 권한: ' + esc(extras.join(', ')) + '</p>' : '') +
      '</div>';
  }
  function paintGrants() {
    var u = state.user;
    var host = $('grantList');
    var active = (state.grants || []).filter(function (g) { return g && !g.revoked_at; });
    badge('grantCount', String(active.length), active.length ? 'on' : '');
    if (!host) return;
    if (!u) {
      host.innerHTML = '<p class="lks-card__desc" style="margin:0">로그인하면 연결된 외부 앱 목록이 나옵니다. 각 앱의 접근 범위를 켜고 끄거나 권한을 해제할 수 있습니다.</p>';
      return;
    }
    if (state.grantsErr) { host.innerHTML = '<p class="lks-card__desc" style="margin:0">' + esc(state.grantsErr) + '</p>'; return; }
    if (!active.length) {
      host.innerHTML = '<p class="lks-card__desc" style="margin:0">아직 내 계정을 쓴 외부 앱이 없습니다. 앱이 <b>LK 로그인</b>을 하면 여기에 쌓이고, 여기서 접근 범위를 조절할 수 있습니다.</p>';
      return;
    }
    host.innerHTML = active.map(grantCard).join('');
  }
  function patchGrantScopes(card, cid) {
    var inputs = card.querySelectorAll('input[data-gscope]');
    var cur = null;
    (state.grants || []).forEach(function (g) { if (g && String(g.client_id) === String(cid)) cur = g; });
    var extras = cur ? String(cur.scopes || '').split(/\s+/).filter(function (s) { return s && ['profile:basic', 'drive:app', 'push:send'].indexOf(s) < 0; }) : [];
    var out = ['profile:basic'].concat(extras);
    [].forEach.call(inputs, function (el) { if (el.checked) out.push(el.getAttribute('data-gscope')); });
    var uniq = []; out.forEach(function (s) { if (uniq.indexOf(s) < 0) uniq.push(s); });
    var next = uniq.join(' ');
    var prev = cur ? String(cur.scopes || '') : '';
    if (next === prev) return;
    var s = LemonCloud.session();
    if (!s || !s.access_token || !s.user_id) { note('grantState', '로그인이 만료되었습니다. 다시 로그인해 주세요.', 'err'); return; }
    note('grantState', '접근 범위를 바꾸는 중…');
    fetch(cfg().url + '/rest/v1/oauth_grants?user_id=eq.' + encodeURIComponent(s.user_id) + '&client_id=eq.' + encodeURIComponent(cid), {
      method: 'PATCH', headers: authHeaders({ Prefer: 'return=minimal' }), body: JSON.stringify({ scopes: next })
    }).then(function (r) {
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
      if (cur) cur.scopes = next;
      note('grantState', '접근 범위를 바꿨습니다: ' + scopeLabels(next).join(' · '), 'ok');
      paintGrants();
    }, function (e) {
      note('grantState', '접근 범위를 바꾸지 못했습니다. (오류 코드: ' + ((e && e.status) ? 'HTTP ' + e.status : 'network') + ')', 'err');
      paintGrants();
    });
  }
  function revokeGrant(cid) {
    ask('이 앱의 LK 계정 권한을 해제할까요? 해제하면 이 앱은 다시 동의하기 전까지 내 정보를 받거나 알림을 보낼 수 없습니다.', '권한 해제', function () {
      note('grantState', '권한을 해제하는 중…');
      LemonCloud.oauthRevokeGrant(cid).then(function () { return loadGrants(); }).then(function () {
        note('grantState', '권한을 해제했습니다. 이 앱은 다시 동의하기 전까지 내 정보를 받을 수 없습니다.', 'ok');
      }, function () { note('grantState', '해제하지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 'err'); });
    });
  }

  /* ================= 개발자 ================= */
  var DEV_STATUS = { approved: ['승인됨', true], pending: ['심사 대기', false], rejected: ['반려', false], hidden: ['숨김', false] };
  var DEV_CATS = { utility: '도구', productivity: '생산성', media: '미디어', game: '게임', dev: '개발', etc: '기타' };
  function devErr(e) {
    var m = String((e && e.message) || '');
    if (/could not find the table|42P01|schema cache|does not exist|PGRST202/i.test(m)) return '표가 아직 준비되지 않았습니다. 관리자 설정 후 표시됩니다.';
    if (/login-required/i.test(m)) return '로그인 후 볼 수 있습니다.';
    return '불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
  }
  function paintDevApps(rows) {
    rows = rows || [];
    var host = $('devAppList'); if (!host) return;
    var pend = rows.filter(function (r) { return r.status === 'pending'; }).length;
    var appr = rows.filter(function (r) { return r.status === 'approved'; }).length;
    var set = function (id, v) { var el = $(id); if (el) el.textContent = v; };
    set('devAppBadge', String(rows.length)); set('devAppVal', rows.length + '개');
    set('devPendVal', pend ? pend + '개' : '없음'); set('devPendSub', pend ? '심사를 기다리는 서비스' : '승인 ' + appr + '개');
    set('devAppSub', rows.length ? '승인 ' + appr + ' · 대기 ' + pend : '등록한 서비스가 없습니다');
    if (!rows.length) { host.innerHTML = '<p class="lks-card__desc" style="margin:8px 0 0">' + (state.user ? '아직 등록한 서비스가 없습니다. 개발자 포털에서 등록하면 심사를 거쳐 발견 탭과 포털에 올라갑니다.' : '로그인하면 내 개발자 포털 서비스가 여기에 나옵니다.') + '</p>'; return; }
    host.innerHTML = rows.map(function (r) {
      var st = DEV_STATUS[r.status] || [r.status || '-', false];
      return '<div class="lks-dev"><div class="lks-dev__tx"><b>' + esc(r.name || '이름 없음') + '</b><small>' + esc(DEV_CATS[r.category] || r.category || '기타') + ' · ' + esc(r.created_at ? when(Date.parse(r.created_at)) : '') + ' 등록' + (r.reject_reason ? ' · ' + esc(r.reject_reason) : '') + '</small></div>' +
        '<div class="lks-dev__act"><span class="lk-badge' + (st[1] ? ' ok' : '') + '">' + esc(st[0]) + '</span>' + (r.url ? '<a class="lk-btn lk-btn--line" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">열기</a>' : '') + '</div></div>';
    }).join('');
  }
  function paintDevClients(rows) {
    rows = rows || [];
    var host = $('devApiList'); if (!host) return;
    var calls = rows.reduce(function (a, r) { return a + (Number(r.login_count) || 0); }, 0);
    var active = rows.filter(function (r) { return r.is_active !== false; }).length;
    var set = function (id, v) { var el = $(id); if (el) el.textContent = v; };
    set('devApiVal', rows.length + '개'); set('devApiSub', rows.length ? '동작 중 ' + active + '개' : '등록한 앱이 없습니다');
    set('devCallVal', calls + '회'); set('devCallSub', rows.length ? '로그인·호출 누적 기준' : '-');
    if (!rows.length) { host.innerHTML = '<p class="lks-card__desc" style="margin:8px 0 0">' + (state.user ? '아직 만든 API 앱이 없습니다. 개발자 포털에서 앱을 등록하면 LK ID 로그인용 client_id가 생깁니다.' : '로그인하면 API 앱과 호출 현황이 표시됩니다.') + '</p>'; return; }
    host.innerHTML = rows.map(function (r) {
      var on = r.is_active !== false && r.is_approved !== false;
      var scopes = String(r.scope || '').split(/\s+/).filter(Boolean).map(function (s) { return ({ 'profile:basic': '프로필', 'drive:app': 'Drive', 'share:create': '짧은 링크', 'push:send': '알림', 'theme:read': '테마' })[s] || s; });
      return '<div class="lks-dev"><div class="lks-dev__tx"><b>' + esc(r.app_name || '이름 없음') + '</b><small>' + esc(r.client_id) + '<br>권한 ' + esc(scopes.join(' · ') || '-') + ' · 호출 ' + (Number(r.login_count) || 0) + '회 · ' + (r.last_used_at ? '마지막 ' + esc(when(Date.parse(r.last_used_at))) : '사용 기록 없음') + '</small></div>' +
        '<div class="lks-dev__act"><span class="lk-badge' + (on ? ' ok' : '') + '">' + (on ? '동작 중' : '중지') + '</span></div></div>';
    }).join('');
  }
  function loadDev() {
    if (!state.user || !window.LemonCloud) { paintDevApps([]); paintDevClients([]); note('devAppState', ''); note('devApiState', ''); return; }
    if (!LemonCloud.listMyCommunityApps || !LemonCloud.oauthListMyClients) return;
    note('devAppState', '불러오는 중…'); note('devApiState', '불러오는 중…');
    LemonCloud.listMyCommunityApps().then(function (rows) { note('devAppState', ''); paintDevApps(rows); }, function (e) { note('devAppState', devErr(e), 'err'); paintDevApps([]); });
    LemonCloud.oauthListMyClients().then(function (rows) { note('devApiState', ''); paintDevClients(rows); }, function (e) { note('devApiState', devErr(e), 'err'); paintDevClients([]); });
  }
  window.loadLkDev = loadDev;

  function paintAccess() {
    var u = state.user, st = gdStatus();
    badge('connLkBadge', u ? '연결됨' : '로그아웃됨', u ? 'ok' : '');
    badge('connLkBadge2', u ? '연결됨' : '로그아웃됨', u ? 'ok' : '');
    var cd = $('connLkDesc'); if (cd) cd.textContent = u ? ('로그인됨 · ' + (u.email || 'LK 계정')) : '짧은 공유 링크와 관리자 화면에 쓰는 로그인';
    var gdOn = !!(st && st.connected);
    badge('connGdBadge', gdOn ? '연결됨' : (st && st.wasLinked ? '다시 연결 필요' : '연결 안 됨'), gdOn ? 'ok' : '');
    var sh = $('shareState'); if (sh) sh.textContent = u ? '로그인되어 계정 연결을 관리할 수 있습니다.' : '로그인 후 만들고 관리할 수 있습니다.';
    var go = $('shareGdOff'); if (go) go.classList.toggle('hidden', !gdOn);
    paintGrants();
    if (state.user && window.LemonCloud && !state.grants.length && !state.grantsErr) loadGrants();
    if (state.user) loadDev(); else { paintDevApps([]); paintDevClients([]); }
  }

  /* ================= Google Drive (lemon-gdrive.js) ================= */
  function gdApi() { return window.LemonGDrive || null; }
  function gdStatus() { var g = gdApi(); try { return g ? g.status() : null; } catch (e) { return null; } }
  function setGdState(text) { [].forEach.call(document.querySelectorAll('[data-gd-state]'), function (el) { el.textContent = text || ''; el.classList.toggle('on', !!text); }); }
  function gdAccountText(st) {
    st = st || gdStatus();
    if (!st) return '-';
    if (st.accountEmail) return st.accountEmail + (st.accountName && st.accountName !== st.accountEmail ? ' (' + st.accountName + ')' : '');
    if (st.connected) return '확인할 수 없음 · 연결은 정상';
    return st.wasLinked ? '다시 연결하면 다시 확인합니다' : '-';
  }
  function autoLabel(st) {
    if (!st || !st.wasLinked) return '연결 후 켜집니다';
    var a = st.auto;
    if (!a) return '-';
    if (!a.enabled) return '꺼짐';
    if (a.state === 'syncing') return '동기화 중';
    if (a.state === 'restoring') return '불러오는 중';
    if (a.state === 'need-reconnect') return '재연결 필요';
    if (a.state === 'error') return '잠시 뒤 다시 시도';
    var t = Number(a.lastAutoAt || a.lastBackupAt || a.lastSyncedAt) || 0;
    if (t) return (Date.now() - t < 90000 ? '방금 동기화됨' : '동기화됨') + ' · ' + when(t);
    return a.push ? '켜짐 · 변경 시 자동 백업' : '켜짐 · 접속 시 불러오기';
  }
  function paintAuto(st) {
    st = st || gdStatus();
    var a = (st && st.auto) || null;
    var pull = $('gdAutoPull'), push = $('gdAutoPush'), passSw = $('gdAutoPass');
    if (pull) pull.checked = a ? !!a.pull : true;
    if (push) push.checked = a ? !!a.push : true;
    if (passSw) passSw.checked = a ? a.includePass === true : false;
  }
  function paintPassSync(st) {
    var g = gdApi(), on = false;
    try { on = !!(g && g.isPassSyncEnabled && g.isPassSyncEnabled()); } catch (e) { on = false; }
    var sw = $('gdAutoPass'); if (sw && sw.checked !== on) sw.checked = on;
    var noteEl = $('passNote');
    if (noteEl) noteEl.textContent = on ? '다음 백업부터 금고 암호문이 함께 올라가고, 다른 기기에서 복원할 수 있습니다.' : '끄면 금고는 이 기기에만 남습니다.';
  }
  var svcBusy = false;
  function paintServices() {
    var g = gdApi(), host = $('svcList');
    if (!host) return;
    if (!g || !g.services) { host.innerHTML = '<p class="lks-card__desc" style="grid-column:1/-1;margin:0">백업 엔진을 불러오지 못했습니다.</p>'; return; }
    if (svcBusy) return;
    svcBusy = true;
    g.services().then(function (r) {
      svcBusy = false;
      var items = (r && r.items) || [];
      var onKeys = 0, onDbs = 0;
      items.forEach(function (it) { if (!it.on) return; onKeys += (it.keys || []).length; onDbs += (it.dbs || []).length; });
      state.svc = { items: items, total: r.total, onCount: r.onCount, onKeys: onKeys, onDbs: onDbs };
      badge('svcBadge', r.onCount + ' / ' + r.total, r.offCount === 0 ? 'ok' : '');
      if (!items.length) { host.innerHTML = '<p class="lks-card__desc" style="grid-column:1/-1;margin:0">이 기기에 동기화할 서비스 데이터가 아직 없습니다. 도구를 쓰면 그 서비스가 여기에 생깁니다.</p>'; return; }
      host.innerHTML = items.map(function (it) {
        var bits = [];
        if ((it.keys || []).length) bits.push('설정 ' + it.keys.length + '개');
        if ((it.dbs || []).length) bits.push('저장소 ' + it.dbs.length + '개');
        if (it.keyBytes) bits.push(fmtBytes(it.keyBytes));
        return '<div class="lks-swrow' + (it.on ? '' : ' is-off') + '"><span class="lks-swrow__tx"><b>' + esc(it.label) + '</b><small>' + esc(bits.join(' · ') || '데이터 없음') + '</small></span>' +
          '<label class="lks-sw" title="' + esc(it.label) + ' 동기화"><input type="checkbox" data-svc="' + esc(it.id) + '"' + (it.on ? ' checked' : '') + ' aria-label="' + esc(it.label) + ' 동기화"><i></i></label></div>';
      }).join('');
      var wk = $('gdWhatKeys'), wd = $('gdWhatDbs');
      if (wk) wk.textContent = '설정 ' + onKeys + '개 · 허브 환경설정과 서비스 설정';
      if (wd) wd.textContent = '서비스 저장소 ' + onDbs + '개 · Flux Drive 포함';
    }, function () { svcBusy = false; host.innerHTML = '<p class="lks-card__desc" style="grid-column:1/-1;margin:0">서비스 목록을 불러오지 못했습니다.</p>'; });
  }
  function setAllServices(on) {
    var g = gdApi();
    if (!g || !g.setServiceSync) { sMsg('지금은 설정을 바꿀 수 없습니다.', 'err'); return; }
    var items = (state.svc && state.svc.items) || [];
    if (!items.length) { sMsg('이 기기에 동기화할 서비스가 아직 없습니다.'); return; }
    items.forEach(function (it) { if (it.id === 'pass') return; try { g.setServiceSync(it.id, !!on); } catch (e) { } });
    paintServices();
    sMsg(on ? '모든 서비스의 데이터를 Drive 백업에 넣습니다.' : '모든 서비스의 데이터를 백업에서 뺐습니다. 설정·저장소는 이 기기에만 남습니다.', 'ok');
  }
  function paintBackup() {
    var st = gdStatus();
    var gdBadge = $('gdBadge');
    if (gdBadge) { gdBadge.textContent = st && st.connected ? '연결됨' : (st && st.wasLinked ? '다시 연결 필요' : '연결 안 됨'); gdBadge.className = 'lk-badge' + (st && st.connected ? ' ok' : ''); }
    var last = st && st.last;
    var gl = $('gdLast'); if (gl) gl.textContent = last && last.ts ? whenFull(last.ts) + ' · 설정 ' + (last.keys || 0) + ' · 서비스 ' + (last.dbs || 0) + ' · 파일 ' + (last.files || 0) : '없음';
    var lr = st && st.lastRestore;
    var gr = $('gdLastRestore'); if (gr) gr.textContent = lr && lr.ts ? whenFull(lr.ts) + ' · 설정 ' + (lr.keys || 0) + ' · 파일 ' + (lr.files || 0) : '없음';
    var gc = $('gdCounts'), gb = $('gdBytes');
    if (last && last.ts) {
      if (gc) gc.textContent = '설정 ' + (last.keys || 0) + '개 · 서비스 ' + (last.dbs || 0) + '개 · 기록 ' + (last.records || 0) + '건 · 파일 ' + (last.files || 0) + '개';
      if (gb) gb.textContent = fmtBytes(last.bytes || 0);
    } else { if (gc) gc.textContent = '-'; if (gb) gb.textContent = '-'; }
    var c = $('gdConnect');
    if (c) { c.classList.toggle('hidden', !!(st && st.connected)); c.textContent = st && st.wasLinked ? 'Google Drive 다시 연결' : 'Google Drive 연결'; }
    var accEl = $('gdAccount'); if (accEl) accEl.textContent = gdAccountText(st);
    var linkNote = $('gdLinkNote'); if (linkNote) linkNote.classList.toggle('hidden', !(st && st.connected && st.viaLkGoogle));
    var sw = $('gdSwitch'); if (sw) sw.classList.toggle('hidden', !(st && st.connected));
    var gdEngine = gdApi();
    if (st && st.connected && !st.accountEmail && gdEngine && gdEngine.refreshAccount) gdEngine.refreshAccount().then(function (a) { if (a && a.email) gdPaint(); }, function () { });
    ['gdBackup', 'gdRestore', 'gdDisconnect'].forEach(function (id) { var el = $(id); if (el) el.classList.toggle('hidden', !(st && st.connected)); });
    var wk = $('gdWhatKeys'), wd = $('gdWhatDbs');
    if (wk) wk.textContent = '설정 ' + (state.svc ? state.svc.onKeys : ((st && st.keyCount) || 6)) + '개 · 허브 환경설정과 서비스 설정';
    if (wd) wd.textContent = '서비스 저장소 ' + (state.svc ? state.svc.onDbs : ((st && st.idbCount) || 28)) + '개 · Flux Drive 포함';
    var as = $('gdAutoState'); if (as) as.textContent = autoLabel(st);
    var qs = $('gdQuotaState'); if (qs) { qs.textContent = ''; qs.classList.remove('on'); }
    paintAuto(st); paintPassSync(st); paintServices();
  }
  function gdPaint() { paintBackup(); paintAccess(); }
  var gdBusy = false;
  function gdConnect() {
    var g = gdApi(); if (!g || gdBusy) return;
    gdBusy = true; setGdState('Google 창에서 계정을 선택해 주세요.');
    g.connect({ silent: !!g.status().wasLinked }).then(function (r) {
      gdBusy = false; gdPaint();
      if (r && r.ok) { setGdState('Google Drive에 연결되었습니다. 이제 백업할 수 있습니다.'); sMsg('Google Drive에 연결되었습니다. [지금 전체 백업]을 누르면 내 드라이브의 Soft Hub Backup 폴더에 저장됩니다.', 'ok'); }
      else if (r && r.error) { setGdState(''); sMsg(g.message(r.error), 'err'); }
    }, function (err) { gdBusy = false; gdPaint(); setGdState(''); sMsg('연결하지 못했습니다: ' + ((err && err.message) || '알 수 없는 오류'), 'err'); });
  }
  function gdBackup() {
    var g = gdApi(); if (!g || gdBusy) return;
    if (!g.connected()) { sMsg(g.message('not-linked'), 'info'); setGdState('Google Drive 연결이 필요합니다.'); return; }
    gdBusy = true; setGdState('백업을 준비하는 중');
    g.backup({ onProgress: function (p) {
      if (!p) return;
      if (p.phase === 'files' && p.total) setGdState('파일을 올리는 중 ' + p.done + ' / ' + p.total + (p.label ? ' · ' + p.label : ''));
      else if (p.phase === 'idb' && p.label) setGdState(p.label);
      else if (p.label) setGdState(p.label);
    } }).then(function (r) {
      gdBusy = false; gdPaint();
      if (r && r.ok) { setGdState('백업 완료 · ' + when(r.ts) + ' · 설정 ' + r.keys + '개 · 서비스 ' + (r.dbs || 0) + '개 (' + (r.records || 0) + '건) · 파일 ' + r.files + '개 · ' + fmtBytes(r.bytes)); sMsg('Google Drive 백업을 마쳤습니다 — 설정 ' + r.keys + '개, 서비스 ' + (r.dbs || 0) + '개 ' + (r.records || 0) + '건, 파일 ' + r.files + '개 (' + fmtBytes(r.bytes) + ').', 'ok'); }
      else { setGdState(''); sMsg('Drive 백업 실패: ' + g.message(r && r.error), 'err'); }
    }, function (err) { gdBusy = false; gdPaint(); setGdState(''); sMsg('Drive 백업 실패: ' + ((err && err.message) || '알 수 없는 오류'), 'err'); });
  }
  function gdRestore() {
    var g = gdApi(); if (!g || gdBusy) return;
    if (!g.connected()) { sMsg(g.message('not-linked'), 'info'); setGdState('Google Drive 연결이 필요합니다.'); return; }
    gdBusy = true; setGdState('Drive에서 백업을 찾는 중');
    g.restore({ onProgress: function (p) {
      if (!p) return;
      if (p.phase === 'files' && p.total) setGdState('파일을 되살리는 중 ' + p.done + ' / ' + p.total);
      else if (p.phase === 'nodes' && p.total) setGdState('폴더를 되살리는 중 ' + p.done + ' / ' + p.total);
      else if (p.label) setGdState(p.label);
    } }).then(function (res) {
      gdBusy = false; gdPaint();
      if (res && res.ok) { setGdState('복원 완료 · 설정 ' + res.keys + '개 · 파일 ' + res.files + '개 (기존 ' + res.kept + '개 유지)'); sMsg('Google Drive에서 복원했습니다 — 설정 ' + res.keys + '개, 서비스 ' + (res.dbs || 0) + '개 ' + (res.records || 0) + '건, 파일 ' + res.files + '개를 되살렸고 기존 항목은 그대로 두었습니다.' + (res.missing ? ' 받지 못한 파일 ' + res.missing + '개가 있습니다.' : ''), 'ok'); }
      else { setGdState(''); sMsg('Drive 복원 실패: ' + g.message(res && res.error), 'err'); }
    }, function (err) { gdBusy = false; gdPaint(); setGdState(''); sMsg('Drive 복원 실패: ' + ((err && err.message) || '알 수 없는 오류'), 'err'); });
  }
  function gdSwitch() {
    var g = gdApi(); if (!g || gdBusy) return;
    if (!g.switchAccount) { sMsg('계정 변경을 지원하지 않는 버전입니다. 화면을 새로고쳐 주세요.', 'err'); return; }
    gdBusy = true; setGdState('Google 창에서 백업에 사용할 계정을 선택해 주세요.');
    g.switchAccount().then(function (r) {
      gdBusy = false; gdPaint();
      if (r && r.ok) {
        if (r.accountChanged) { setGdState('백업 계정을 ' + (r.accountEmail || '다른 계정') + ' 로 바꿨습니다.'); sMsg('Google Drive 백업 계정을 ' + (r.accountEmail || '다른 계정') + ' 로 바꿨습니다. 새 계정에는 [지금 전체 백업]으로 한 번 올려 주세요.', 'ok'); }
        else if (r.accountKnown) { setGdState('백업 계정 ' + r.accountEmail + ' 로 다시 연결했습니다.'); sMsg('백업 계정 ' + r.accountEmail + ' 로 다시 연결했습니다.', 'ok'); }
        else { setGdState('백업 계정을 바꿨습니다.'); sMsg('백업 계정을 바꿨습니다.', 'ok'); }
      } else if (r && r.restored) { setGdState(''); sMsg('계정 변경을 취소했습니다. 이전 계정 연결은 그대로입니다.', 'info'); }
      else { setGdState(''); sMsg('계정을 바꾸지 못했습니다: ' + g.message((r && r.error) || 'switch-failed'), 'err'); }
    }, function (err) { gdBusy = false; gdPaint(); setGdState(''); sMsg('계정을 바꾸지 못했습니다: ' + ((err && err.message) || '알 수 없는 오류'), 'err'); });
  }
  function gdDisconnect() {
    var g = gdApi(); if (!g || gdBusy) return;
    ask('Google Drive 연결을 해제할까요? 드라이브에 이미 올린 백업 파일은 지워지지 않고 그대로 남습니다. 이 기기의 연결 정보만 삭제됩니다.', '연결 해제', function () {
      gdBusy = true; setGdState('연결을 해제하는 중');
      g.disconnect().then(function () { gdBusy = false; gdPaint(); setGdState('Google Drive 연결을 해제했습니다. 백업 파일은 드라이브에 그대로 있습니다.'); sMsg('연결을 해제했습니다. 드라이브의 Soft Hub Backup 폴더는 그대로 남아 있습니다.', 'ok'); });
    });
  }

  /* ================= 프로필 · 비밀번호 · 로그아웃 ================= */
  function saveName() {
    var inp = $('nameInput');
    var v = String((inp && inp.value) || '').trim().slice(0, 40);
    if (!v) { note('nameState', '표시 이름을 입력하세요.', 'err'); return; }
    try { localStorage.setItem('lk_display_name', v); } catch (e) { }
    paintSide(); paintHome();
    if (state.user && window.LemonCloud && LemonCloud.updateUser) {
      LemonCloud.updateUser({ data: { full_name: v } }).then(function (u) {
        if (u) state.user = u;
        note('nameState', '저장했습니다. 계정 프로필에도 반영했습니다.', 'ok');
        sMsg('표시 이름을 "' + v + '"(으)로 저장했습니다.', 'ok');
        paintHome();
      }, function () { note('nameState', '이 기기에 저장했습니다. 계정 프로필은 바꾸지 못했습니다.', ''); sMsg('표시 이름을 이 기기에 저장했습니다.', 'ok'); });
    } else {
      note('nameState', state.user ? '저장했습니다.' : '이 기기에 저장했습니다. 로그인하면 계정 프로필에도 반영됩니다.', 'ok');
      sMsg('표시 이름을 "' + v + '"(으)로 저장했습니다.', 'ok');
    }
  }
  function changePw() {
    var cur = $('pwCur') ? ($('pwCur').value || '') : '';
    var a = $('pwNew').value || '', b = $('pwNew2').value || '';
    if (!state.user) { note('pwState', '로그인 후 바꿀 수 있습니다.', 'err'); return; }
    if (!cur) { note('pwState', '현재 비밀번호를 입력해 주세요.', 'err'); return; }
    if (a.length < 8) { note('pwState', '새 비밀번호는 8자 이상이어야 합니다.', 'err'); return; }
    if (a !== b) { note('pwState', '두 비밀번호가 서로 다릅니다.', 'err'); return; }
    if (!window.LemonCloud || !LemonCloud.updateUser) { note('pwState', '지금은 비밀번호를 바꿀 수 없습니다.', 'err'); return; }
    note('pwState', '바꾸는 중');
    /* Supabase가 켜 둔 '현재 비밀번호 요구'와 '보안 비밀번호 변경(24시간 지난 세션은 재인증)'에 맞춰
       current_password를 함께 보내고, 서버가 돌려주는 error_code를 안내로 바꾼다. */
    LemonCloud.updateUser({ password: a, current_password: cur }).then(function () {
      if ($('pwCur')) $('pwCur').value = '';
      $('pwNew').value = ''; $('pwNew2').value = '';
      note('pwState', '비밀번호를 바꿨습니다. 다음 로그인부터 새 비밀번호를 씁니다.', 'ok');
      sMsg('비밀번호를 바꿨습니다.', 'ok');
    }, function (err) {
      var d = (err && err.data) || {};
      var code = String(d.error_code || '');
      var m = (err && err.message) || '바꾸지 못했습니다.';
      if (code === 'reauthentication_needed' || /reauthentication/i.test(m)) {
        m = '보안을 위해 최근 로그인 확인이 필요합니다. 로그아웃한 뒤 다시 로그인하고 비밀번호를 바꿔 주세요.';
      } else if (code === 'current_password_required') {
        m = '현재 비밀번호를 입력해 주세요.';
      } else if (code === 'current_password_invalid' || /current password/i.test(m)) {
        m = '현재 비밀번호가 올바르지 않습니다.';
      } else if (code === 'same_password' || /should be different/i.test(m)) {
        m = '새 비밀번호가 지금 쓰는 비밀번호와 같습니다. 다른 비밀번호를 입력해 주세요.';
      } else if (code === 'weak_password' || /Password should be|at least|weak/i.test(m)) {
        m = '새 비밀번호는 8자 이상이어야 합니다.';
      }
      note('pwState', m, 'err');
    });
  }
  function purgeAuthStorage() {
    var keep = { lemon_cloud_cfg: 1 }, kill = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || keep[k]) continue;
        if (/^lk_/i.test(k) || /^lemon_lk_/i.test(k) || /^lemon_gdrive_/i.test(k) || /^lemon_cloud_/i.test(k)) kill.push(k);
      }
    } catch (e) { }
    kill.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
    try { sessionStorage.clear(); } catch (e) { }
  }
  function showBye(title, text) {
    state.user = null; state.opened = false;
    $('authShell').classList.add('hidden');
    $('settingsShell').classList.add('hidden');
    $('byeShell').classList.remove('hidden');
    var bt = $('byeTitle'), bd = $('byeText');
    if (bt) bt.textContent = title || '로그아웃했습니다';
    if (bd) bd.textContent = text || 'LK 세션과 Google Drive 토큰, 로그인 정보를 이 기기에서 모두 지웠습니다. 작업물은 그대로 남아 있습니다.';
    try { window.scrollTo(0, 0); } catch (e) { }
  }
  /* ================= 계정 탈퇴 (인라인 2단계 확인 · 팝업 없음) ================= */
  var DEL = { email: '', step: 1, busy: false };
  var DEL_MSG_SERVER = '계정은 삭제되지 않았습니다. 계정 삭제 서버 함수(delete-account)가 아직 배포되지 않았거나 연결되지 않았습니다.';
  function dMsg(id, text, kind) {
    var el = $(id);
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('on', !!text);
    el.classList.remove('ok', 'err');
    if (kind) el.classList.add(kind);
  }
  function dangerEmailMatch() {
    var u = state.user;
    var v = String(($('dangerEmailInput') && $('dangerEmailInput').value) || '').trim().toLowerCase();
    return !!(u && u.email && v && v === String(u.email).trim().toLowerCase());
  }
  function updateDangerBtn() {
    var b = $('dangerNextBtn');
    if (b) b.disabled = DEL.busy || !dangerEmailMatch();
  }
  function dangerReset(focus) {
    DEL.step = 1; DEL.busy = false;
    var i = $('dangerEmailInput'); if (i) i.value = '';
    var s1 = $('dangerStep1'), s2 = $('dangerStep2');
    if (s1) s1.classList.remove('hidden');
    if (s2) s2.classList.add('hidden');
    dMsg('dangerState', ''); dMsg('dangerState2', '');
    var cb = $('dangerConfirmBtn'); if (cb) { cb.disabled = false; cb.textContent = '영구 삭제 확인'; }
    var cn = $('dangerCancelBtn'); if (cn) cn.disabled = false;
    updateDangerBtn();
    if (focus && i) { try { i.focus({ preventScroll: true }); } catch (e) { } }
  }
  function paintDanger() {
    var card = $('dangerCard');
    if (!card) return;
    var u = state.user;
    card.hidden = !u;
    var mail = (u && u.email) ? String(u.email) : '';
    var de = $('dangerEmail');
    if (de) de.textContent = mail || '-';
    if (DEL.email !== mail) { DEL.email = mail; dangerReset(false); }
    updateDangerBtn();
  }
  function dangerNext() {
    if (!state.user || DEL.busy) return;
    if (!dangerEmailMatch()) {
      dMsg('dangerState', '입력한 이메일이 로그인된 계정의 이메일과 정확히 같지 않습니다.', 'err');
      updateDangerBtn();
      return;
    }
    DEL.step = 2;
    dMsg('dangerState', ''); dMsg('dangerState2', '');
    $('dangerStep1').classList.add('hidden');
    $('dangerStep2').classList.remove('hidden');
    try { $('dangerConfirmBtn').focus({ preventScroll: true }); } catch (e) { }
  }
  function deleteAccount() {
    if (DEL.busy) return;
    if (!state.user) { sMsg('로그인 후 계정을 삭제할 수 있습니다.', 'err'); return; }
    if (!dangerEmailMatch()) {
      DEL.step = 1;
      $('dangerStep2').classList.add('hidden'); $('dangerStep1').classList.remove('hidden');
      dMsg('dangerState', '입력한 이메일이 로그인된 계정의 이메일과 정확히 같지 않습니다.', 'err');
      updateDangerBtn();
      return;
    }
    var mail = String(state.user.email || '').trim();
    var s = (window.LemonCloud && LemonCloud.session) ? LemonCloud.session() : null;
    var sm = sessionMeta();
    var token = (s && s.access_token) || (sm && sm.access_token) || '';
    var c = cfg();
    if (!token || !c.url) { dMsg('dangerState2', '로그인 세션을 확인할 수 없습니다. 다시 로그인한 뒤 시도해 주세요. 계정은 삭제되지 않았습니다.', 'err'); return; }
    DEL.busy = true;
    var cb = $('dangerConfirmBtn'), cn = $('dangerCancelBtn');
    if (cb) { cb.disabled = true; cb.textContent = '삭제 요청 중…'; }
    if (cn) cn.disabled = true;
    dMsg('dangerState2', '계정 삭제를 요청하는 중입니다.');
    var ctl = null, timer = null;
    try { if (typeof AbortController === 'function') { ctl = new AbortController(); timer = setTimeout(function () { try { ctl.abort(); } catch (e) { } }, 20000); } } catch (e) { ctl = null; }
    function restore() {
      DEL.busy = false;
      if (timer) { try { clearTimeout(timer); } catch (e) { } }
      if (cb) { cb.disabled = false; cb.textContent = '영구 삭제 확인'; }
      if (cn) cn.disabled = false;
    }
    function fail(text) { restore(); dMsg('dangerState2', text, 'err'); }
    fetch(c.url + '/functions/v1/delete-account', {
      method: 'POST',
      headers: { apikey: c.anonKey, 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ confirmEmail: mail }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        if (r.status === 200 && !(d && (d.ok === false || d.deleted === false || d.error))) {
          /* 서버가 계정을 삭제함 — 이 기기의 로컬 세션·토큰을 정리하고 로그아웃 화면으로 전환한다. */
          var p = null;
          try { p = (window.LemonCloud && LemonCloud.signOut) ? LemonCloud.signOut() : null; } catch (e) { p = null; }
          var done = false;
          function finish() {
            if (done) return; done = true;
            purgeAuthStorage();
            showBye('계정이 삭제되었습니다', 'LK 계정과 프로필, 동기화 기록, 로그인 세션이 모두 삭제되었습니다. 이 기기의 로컬 세션과 토큰도 지웠고, 작업물과 Google Drive 백업은 그대로 남아 있습니다.');
          }
          if (p && p.then) { p.then(finish, finish); setTimeout(finish, 1500); } else finish();
          return;
        }
        if (r.status === 400) {
          var dm = (d && (d.message || d.error || d.msg)) || '';
          if (/email|이메일|mismatch|confirm/i.test(dm)) { fail('입력한 이메일이 계정 이메일과 일치하지 않습니다. 계정은 삭제되지 않았습니다.'); return; }
          fail('계정은 삭제되지 않았습니다. ' + (dm || '요청을 확인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'));
          return;
        }
        if (r.status === 401 || r.status === 403) { fail('로그인이 만료되었습니다. 다시 로그인한 뒤 시도해 주세요. 계정은 삭제되지 않았습니다.'); return; }
        fail(DEL_MSG_SERVER);
      });
    }, function () {
      fail(DEL_MSG_SERVER);
    });
  }
  function signOut() {
    if (state.loggingOut) { showBye(); return; }
    state.loggingOut = true;
    sMsg('로그아웃하는 중입니다.');
    var done = false;
    function finish() { if (done) return; done = true; purgeAuthStorage(); showBye(); }
    try {
      var p = (window.LemonCloud && LemonCloud.signOut) ? LemonCloud.signOut() : null;
      if (p && p.then) { p.then(finish, finish); setTimeout(finish, 1200); } else finish();
    } catch (e) { finish(); }
  }
  function clearToken() {
    ask('이 기기에 저장된 로그인 정보(세션 토큰)를 지울까요? 작업물은 그대로 남습니다.', '지우기', function () {
      try { localStorage.removeItem('lemon_cloud_session'); } catch (e) { }
      try { localStorage.removeItem('lemon_gdrive_token_v1'); } catch (e) { }
      state.user = null; paintAll();
      sMsg('이 기기의 로그인 정보를 지웠습니다. 필요하면 다시 로그인하세요.', 'ok');
    });
  }
  function vaultReset() {
    ask('비밀번호 금고를 초기화할까요? 금고에 저장한 모든 항목이 이 기기에서 지워지고 되살릴 수 없습니다.', '초기화', function () {
      try { localStorage.removeItem('lemon_pass_vault'); } catch (e) { }
      paintSecurity(); paintHome(); sMsg('비밀번호 금고를 초기화했습니다.', 'ok');
    });
  }
  function keyDelete() {
    ask('이 기기에 저장한 AI API 키를 삭제할까요? 노트북의 AI 기능은 키를 다시 넣을 때까지 멈춥니다.', '삭제', function () {
      try { localStorage.removeItem('flux_notebook_gemini_key'); } catch (e) { }
      paintSecurity(); paintHome(); sMsg('AI API 키를 삭제했습니다.', 'ok');
    });
  }

  /* ================= 로컬 저장소 ================= */
  function estimateStore() {
    if (!navigator.storage || !navigator.storage.estimate) return Promise.resolve({ usage: 0, quota: 0 });
    return navigator.storage.estimate().then(function (e) { return { usage: Number(e && e.usage) || 0, quota: Number(e && e.quota) || 0 }; }, function () { return { usage: 0, quota: 0 }; });
  }
  function lsSummary() {
    var rows = [], total = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); var v = localStorage.getItem(k) || ''; var b = (String(k).length + String(v).length) * 2; total += b; rows.push({ k: k, b: b }); } } catch (e) { }
    rows.sort(function (a, b) { return b.b - a.b; });
    return { rows: rows, bytes: total, count: rows.length };
  }
  function countDb(name) {
    return new Promise(function (resolve) {
      var rq;
      try { rq = indexedDB.open(name); } catch (e) { return resolve(null); }
      var created = false;
      rq.onupgradeneeded = function () { created = true; try { rq.transaction.abort(); } catch (e) { } };
      rq.onsuccess = function () {
        var db = rq.result;
        if (created) { try { db.close(); } catch (e) { } return resolve(null); }
        var stores = [];
        try { stores = Array.prototype.slice.call(db.objectStoreNames); } catch (e) { }
        var total = 0, i = 0;
        function step() {
          if (i >= stores.length) { try { db.close(); } catch (e) { } return resolve(total); }
          var st = stores[i++];
          try { var rq2 = db.transaction(st, 'readonly').objectStore(st).count(); rq2.onsuccess = function () { total += Number(rq2.result) || 0; step(); }; rq2.onerror = function () { step(); }; } catch (e) { step(); }
        }
        step();
      };
      rq.onerror = function () { resolve(null); };
      setTimeout(function () { resolve(null); }, 2500);
    });
  }
  function dbSummary() {
    return new Promise(function (resolve) {
      if (!window.indexedDB) return resolve([]);
      if (!indexedDB.databases) return resolve(null);
      indexedDB.databases().then(function (list) {
        var names = [];
        (list || []).forEach(function (d) { if (d && d.name) names.push(d.name); });
        var out = [], i = 0, done = false;
        var guard = setTimeout(function () { if (!done) { done = true; resolve(out); } }, 6000);
        function next() {
          if (done) return;
          if (i >= names.length) { done = true; clearTimeout(guard); return resolve(out); }
          var nm = names[i++];
          countDb(nm).then(function (n) { out.push({ name: nm, count: n }); next(); }, function () { out.push({ name: nm, count: null }); next(); });
        }
        next();
      }, function () { resolve(null); });
    });
  }
  function storageCheck() {
    note('storeState', '이 기기의 저장소를 확인하는 중');
    var ls = lsSummary();
    var su = $('storeUsage'), list = $('storeList');
    if (su) su.textContent = 'localStorage ' + fmtBytes(ls.bytes) + ' · 키 ' + ls.count + '개';
    if (list) list.innerHTML = ls.rows.slice(0, 12).map(function (r) { return '<div class="lks-list__row"><span>' + esc(r.k) + '</span><b>' + fmtBytes(r.b) + '</b></div>'; }).join('');
    return Promise.all([estimateStore(), dbSummary()]).then(function (res) {
      var est = res[0], dbs = res[1] || [];
      state.store = est; state.storeChecked = true;
      var sq = $('storeQuota'); if (sq) sq.textContent = fmtBytes(est.quota || 0);
      if (su) su.textContent = fmtBytes(est.usage || 0) + ' 사용 · localStorage 키 ' + ls.count + '개 (' + fmtBytes(ls.bytes) + ')';
      badge('storeBadge', dbs.length ? '정상' : '로컬만', dbs.length ? 'ok' : '');
      var sd = $('storeDbs');
      if (!dbs.length) { if (sd) sd.textContent = 'IndexedDB 목록을 읽을 수 없습니다'; }
      else {
        var total = 0; dbs.forEach(function (d) { total += (d.count || 0); });
        if (sd) sd.textContent = dbs.length + '개 · 기록 ' + total + '건';
        if (list) list.innerHTML = dbs.sort(function (a, b) { return (b.count || 0) - (a.count || 0); }).map(function (d) { return '<div class="lks-list__row"><span>' + esc(d.name) + '</span><b>' + (d.count === null ? '-' : d.count + '건') + '</b></div>'; }).join('');
      }
      note('storeState', '점검 완료 · ' + when(Date.now()), 'ok');
    }, function () { note('storeState', '저장소 정보를 읽지 못했습니다.', 'err'); });
  }
  function resetLocal() {
    var btn = $('resetGo'); if (btn) { btn.disabled = true; btn.textContent = '지우는 중'; }
    var EXPLICIT = { web_launcher_sites: 1, cream_apk_projects: 1, cream_short_links: 1, lemonlogo_archive__active: 1 };
    var del = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^(lemon_|flux_|cream_)/i.test(k) || EXPLICIT[k]) del.push(k); } } catch (e) { }
    del.forEach(function (k) { if (k === 'lk_display_name') return; try { localStorage.removeItem(k); } catch (e) { } });
    var names = [];
    var g = window.LemonGDrive;
    var p = (g && g.dbList && g.dbList()) || Promise.resolve([]);
    p.then(function (list) { names = list || []; }, function () { names = []; }).then(function () {
      if (names.indexOf('flux_drive_v1') < 0) names.push('flux_drive_v1');
      var i = 0;
      function step() {
        if (i >= names.length) {
          sMsg('이 기기의 데이터를 초기화했습니다. Google Drive 백업은 그대로 남아 있어 복원할 수 있습니다.', 'ok');
          $('resetBox').classList.add('hidden');
          if (btn) btn.textContent = '초기화 실행';
          paintAll(); return;
        }
        var nm = names[i++]; var rq;
        try { rq = indexedDB.deleteDatabase(nm); } catch (e) { return step(); }
        rq.onsuccess = rq.onerror = rq.onblocked = function () { step(); };
        setTimeout(step, 1500);
      }
      step();
    });
  }

  /* ================= 동작 연결 ================= */
  var ACT = {
    'save-name': function () { saveName(); },
    'gd-connect': function () { gdConnect(); },
    'gd-switch': function () { gdSwitch(); },
    'gd-backup': function () { gdBackup(); },
    'gd-restore': function () { gdRestore(); },
    'gd-disconnect': function () { gdDisconnect(); },
    'change-pw': function () { changePw(); },
    'sign-out': function () { signOut(); },
    'sign-out-others': function () { signOutOthers(); },
    'sess-refresh': function () { refreshSessions(true); },
    'goto-sync': function () { location.hash = '#sync'; },
    'goto-login': function () { location.hash = '#login'; },
    'svc-all-on': function () { setAllServices(true); },
    'svc-all-off': function () { setAllServices(false); },
    'velo-save': function () { veloSave(); },
    'velo-reset': function () { veloReset(); },
    'velo-clear': function () { veloClear(); },
    'velo-theme': function (el, val) { velo.theme = val; veloPaintTheme(); veloHintDirty(); },
    'clear-token': function () { clearToken(); },
    'vault-reset': function () { vaultReset(); },
    'key-delete': function () { keyDelete(); },
    'storage-check': function () { storageCheck(); },
    'storage-reset': function () { $('resetBox').classList.remove('hidden'); var r = $('resetWord'); if (r) r.focus(); },
    'storage-reset-cancel': function () { $('resetBox').classList.add('hidden'); },
    'storage-reset-go': function () { resetLocal(); },
    'sync-all': function () { loadSync(true); if (state.user) veloLoad(true); sMsg('모든 서비스의 동기화 기록을 다시 확인했습니다.', 'ok'); },
    'export-sync': function () { exportSync(); },
    'import-sync': function () { var f = $('importFile'); if (f) { f.value = ''; f.click(); } },
    'sso-save': function () { saveSsoPrefs(true); },
    'qr-new': function () { newQrCode(); note('devQrMsg', '새 승인 코드를 서버에 요청했습니다. 만들어지면 3분 뒤 만료됩니다.', 'ok'); }
  };

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (t) {
      var act = t.getAttribute('data-act');
      if (ACT[act]) { e.preventDefault(); ACT[act](t, t.getAttribute('data-val')); return; }
    }
    var dr = e.target && e.target.closest ? e.target.closest('[data-dev-revoke]') : null;
    if (dr) { e.preventDefault(); revokeDevice(dr.getAttribute('data-dev-revoke')); return; }
    var dd = e.target && e.target.closest ? e.target.closest('[data-dev-del]') : null;
    if (dd) { e.preventDefault(); removeDeviceRecord(dd.getAttribute('data-dev-del')); return; }
    var rv = e.target && e.target.closest ? e.target.closest('[data-revoke]') : null;
    if (rv) { e.preventDefault(); revokeGrant(rv.getAttribute('data-revoke')); return; }
    var du = e.target && e.target.closest ? e.target.closest('[data-mfa-unenroll]') : null;
    if (du) { e.preventDefault(); totpUnenroll(du.getAttribute('data-mfa-unenroll')); return; }
    var sy = e.target && e.target.closest ? e.target.closest('[data-sync]') : null;
    if (sy) { e.preventDefault(); loadSync(false, sy.getAttribute('data-sync')); return; }
    var g = e.target && e.target.closest ? e.target.closest('[data-goto]') : null;
    if (g) { e.preventDefault(); location.hash = '#' + g.getAttribute('data-goto'); return; }
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a) {
      var h = a.getAttribute('href').replace(/^#/, '');
      if (h === 'login') { e.preventDefault(); showAuth(); }
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'resetWord' || t.id === 'resetAck') {
      var ok = ($('resetWord').value || '').trim() === '초기화' && $('resetAck').checked;
      var b = $('resetGo'); if (b) b.disabled = !ok;
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'resetAck') { var ok = ($('resetWord').value || '').trim() === '초기화' && $('resetAck').checked; var b = $('resetGo'); if (b) b.disabled = !ok; return; }
    if (t.id === 'importFile') { importSyncFile(t.files && t.files[0]); return; }
    if (t.id === 'gdAutoPull' || t.id === 'gdAutoPush') {
      var g = gdApi(); if (!g || !g.setAuto) return;
      var st = g.setAuto({ pull: !!($('gdAutoPull') || {}).checked, push: !!($('gdAutoPush') || {}).checked });
      var as = $('gdAutoState'); if (as) as.textContent = autoLabel(gdStatus());
      sMsg(!st.enabled ? '자동 동기화를 껐습니다. [지금 전체 백업]·[다른 기기에서 복원]으로 직접 하실 수 있습니다.' : '자동 동기화를 켰습니다' + (st.pull ? ' · 접속 시 자동 불러오기' : '') + (st.push ? ' · 변경 시 자동 백업' : '') + '.', 'ok');
      return;
    }
    if (t.id === 'gdAutoPass') {
      var gp = gdApi(); if (!gp || !gp.setPassSync) return;
      var on = !!t.checked; gp.setPassSync(on); paintAuto(gdStatus()); paintPassSync(gdStatus());
      sMsg(on ? 'Lemon Pass 금고를 Drive 백업에 암호문 그대로 포함합니다. 다음 백업부터 함께 올라갑니다.' : '금고 동기화를 껐습니다. 다음 백업부터 금고가 제외되고 이 기기에만 남습니다.', on ? 'ok' : 'info');
      if (on && gp.connected && gp.connected()) gp.backup();
      return;
    }
    if (t.getAttribute && t.getAttribute('data-velo')) { veloHintDirty(); return; }
    if (t.getAttribute && t.getAttribute('data-svc')) {
      var sg = gdApi(), sid = t.getAttribute('data-svc');
      if (!sg || !sg.setServiceSync) return;
      var sv = sg.setServiceSync(sid, !!t.checked);
      paintServices();
      var row = t.closest ? t.closest('.lks-swrow') : null;
      if (row) row.classList.toggle('is-off', !t.checked);
      var label = (state.svc && state.svc.items || []).filter(function (x) { return x.id === sid; })[0];
      sMsg((label ? label.label : '서비스') + (sv && sv.on ? ' 데이터를 Drive 백업에 넣습니다.' : ' 데이터를 백업에서 뺐습니다. 이 기기에만 남습니다.'), sv && sv.on ? 'ok' : 'info');
      return;
    }
    if (t.getAttribute && t.getAttribute('data-sso')) {
      var k = t.getAttribute('data-sso');
      if (k === 'cloud' || k === 'notify') {
        if (!state.user) { paintSso(); note('ssoState', '로그인 후 저장할 수 있습니다.'); return; }
        state.sso[k] = !!t.checked;
        paintSso();
        if (location.hash === '#devices') saveSsoPrefs(false); else saveSsoPrefs(true);
      }
      return;
    }
    if (t.getAttribute && t.getAttribute('data-gscope')) {
      var card = t.closest ? t.closest('.lks-grant') : null;
      if (card) patchGrantScopes(card, card.getAttribute('data-client'));
      return;
    }
  });

  window.addEventListener('hashchange', function () {
    if (!state.opened) return;
    if (routeName() === 'login') { showAuth(); return; }
    $('settingsShell').classList.remove('hidden');
    $('authShell').classList.add('hidden');
    applyRoute();
  });
  window.addEventListener('lemongdrive:change', function () { if (state.opened) gdPaint(); });
  ['lemongdrive:account', 'lemon-gdrive:account'].forEach(function (n) { window.addEventListener(n, function () { if (state.opened) gdPaint(); }); });
  ['lemongdrive:sync', 'lemongdrive:auto-backup', 'lemongdrive:backup', 'lemongdrive:restored', 'lemongdrive:backup-error', 'lemongdrive:restore-error'].forEach(function (n) {
    window.addEventListener(n, function () { if (!state.opened) return; var as = $('gdAutoState'); if (as) as.textContent = autoLabel(gdStatus()); });
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') return;
    if (!state.user) return;
    if (state.route === 'security' || state.route === 'devices') refreshSessions(false);
  });

  /* ================= 로그인 화면 이벤트 ================= */
  function loginPasskeyExplain() {
    if (!state.pk.browser) { msg('이 브라우저는 패스키(WebAuthn)를 지원하지 않습니다.', 'info'); return; }
    if (state.pk.server !== true) {
      msg('이 기기는 ' + (state.pk.platform ? '지문·얼굴 인증(WebAuthn)을 사용할 수 있습니다' : 'WebAuthn을 지원합니다') + '. 다만 LK 계정 서버의 패스키 기능이 아직 꺼져 있어(passkeys_enabled=false) 지금은 패스키로 로그인할 수 없습니다. 계정 서버 설정 후 활성화됩니다.', 'info');
      return;
    }
    msg('계정 서버 패스키는 켜져 있지만 이 로그인 화면의 패스키 인증 연동은 아직 연결되지 않았습니다.', 'info');
  }
  function wireLogin() {
    var otpForm = $('otpForm');
    if (otpForm) otpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      if (!cloudOk()) { msg('클라우드 로그인이 아직 설정되지 않았습니다.', 'info'); return; }
      var email = String($('otpEmail').value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg('이메일 주소를 확인해 주세요.', 'err'); $('otpEmail').focus(); return; }
      busy = true;
      $('otpBtn').disabled = true; $('otpSpin').classList.remove('hidden'); $('otpLabel').textContent = '코드를 보내는 중…';
      msg('');
      sendOtp(email).then(function () {
        busy = false; $('otpBtn').disabled = false; $('otpSpin').classList.add('hidden'); $('otpLabel').textContent = '계속하기 (8자리 코드 발송)';
        rememberSignupEmail(email);
        showConfirm(email, 'login');
      }, function (err) {
        busy = false; $('otpBtn').disabled = false; $('otpSpin').classList.add('hidden'); $('otpLabel').textContent = '계속하기 (8자리 코드 발송)';
        msg(authErrText(err, '코드를 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.'), 'err');
      });
    });
    var passkeyBtn = $('passkeyBtn'); if (passkeyBtn) passkeyBtn.addEventListener('click', loginPasskeyExplain);
    var googleBtn = $('googleBtn');
    if (googleBtn) googleBtn.addEventListener('click', function () {
      if (!cloudOk()) { msg('클라우드 로그인이 아직 설정되지 않았습니다.', 'info'); return; }
      try {
        fetch(cfg().url + '/auth/v1/settings', { headers: { apikey: cfg().anonKey } }).then(function (r) { return r.json(); }).then(function (s) {
          if (s && s.external && s.external.google === false) { msg('Google 로그인은 아직 켜지지 않았습니다. 이메일로 로그인하거나 Supabase에서 Google 제공자를 설정하세요.', 'info'); return; }
          LemonCloud.signInWithGoogle();
        }).catch(function () { LemonCloud.signInWithGoogle(); });
      } catch (e) { LemonCloud.signInWithGoogle(); }
    });
    var qrBtn = $('qrLoginBtn');
    if (qrBtn) qrBtn.addEventListener('click', function () {
      var box = $('qrBox');
      var open = box.classList.contains('hidden');
      if (!open) { qrCloseBox(); return; }
      box.classList.remove('hidden');
      qrBtn.setAttribute('aria-expanded', 'true');
      startQrTimer();
      if (QR.status === 'idle' || QR.status === 'expired' || QR.status === 'denied' || QR.status === 'error' || (!QR.pollSecret && QR.status !== 'creating' && QR.status !== 'approved')) newQrCode();
      else paintQr(true);
    });
    var pwToggle = $('pwToggleBtn');
    if (pwToggle) pwToggle.addEventListener('click', function () {
      if (loginPanel === 'pw') setLoginPanel('main'); else setLoginPanel('pw');
    });
    $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button[data-mode]'); if (b) applyMode(b.getAttribute('data-mode')); });
    $('authForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      if (!cloudOk()) { msg('클라우드 로그인이 아직 설정되지 않았습니다.', 'info'); return; }
      var email = $('email').value.trim(), pw = $('pw').value;
      /* 새 비밀번호 최소 길이는 8자이지만, 기존에 6~7자 비밀번호를 쓰는 계정이 로그인하지 못하면 안 되므로
         가입할 때만 8자를 요구합니다. */
      if (!email || !pw || (mode === 'signup' && pw.length < 8)) { msg(mode === 'signup' ? '이메일과 8자 이상의 비밀번호를 입력하세요.' : '이메일과 비밀번호를 입력하세요.', 'err'); return; }
      msg('');
      busy = true; $('submitBtn').disabled = true; $('submitSpin').classList.remove('hidden'); $('submitLabel').textContent = mode === 'signin' ? '로그인 중…' : '가입 중…';
      var p = mode === 'signin' ? LemonCloud.signIn(email, pw) : LemonCloud.signUp(email, pw);
      p.then(function (r) {
        busy = false; $('submitBtn').disabled = false; $('submitSpin').classList.add('hidden'); $('submitLabel').textContent = mode === 'signin' ? '로그인' : '가입하기';
        if (r && r.pending) { rememberSignupEmail(email); showConfirm(email, 'signup'); return; }
        var u = LemonCloud.sessionUser();
        if (u) {
          if (!settingsIntent && goNext(320)) { msg('로그인했습니다. 이동합니다.', 'ok'); return; }
          openSettings(u); sMsg('로그인했습니다.', 'ok');
        } else msg('로그인되었습니다.', 'ok');
      }, function (err) {
        busy = false; $('submitBtn').disabled = false; $('submitSpin').classList.add('hidden'); $('submitLabel').textContent = mode === 'signin' ? '로그인' : '가입하기';
        var m = (err && err.message) || '오류가 발생했습니다.';
        if (/Invalid login credentials/i.test(m)) m = '이메일 또는 비밀번호가 올바르지 않습니다.';
        else if (/already registered/i.test(m)) m = '이미 가입된 이메일입니다. 로그인해 주세요.';
        else if (/Email not confirmed/i.test(m)) m = '이메일 인증이 필요합니다. 받은 메일의 8자리 코드로 인증을 마친 뒤 로그인하세요.';
        else if (/Password should be/i.test(m)) m = '비밀번호는 8자 이상이어야 합니다.';
        msg(m, 'err');
      });
    });
    $('forgotBtn').addEventListener('click', function () {
      if (!cloudOk()) { msg('클라우드 로그인이 아직 설정되지 않았습니다.', 'info'); return; }
      var email = $('email').value.trim();
      if (!email) { msg('이메일을 먼저 입력하세요.', 'err'); return; }
      if (!LemonCloud.recover) { msg('비밀번호 재설정을 보낼 수 없습니다.', 'err'); return; }
      LemonCloud.recover(email).then(function () { msg('재설정 메일을 보냈습니다. 메일함을 확인하세요.', 'ok'); }, function (err) { msg((err && err.message) || '재설정 메일을 보내지 못했습니다.', 'err'); });
    });
    $('backToLogin').addEventListener('click', function () { hideConfirm(); $('pw').value = ''; });
    $('askGo').addEventListener('click', function () { askClose(true); });
    $('askCancel').addEventListener('click', function () { askClose(false); });
    $('resendBtn').addEventListener('click', function () {
      var mail = ($('confirmMail').textContent || '').trim();
      if (!mail || mail.indexOf('@') < 0) { confirmMsg('이메일 주소를 다시 입력해 주세요.', 'err'); setLoginPanel('main'); return; }
      var btn = $('resendBtn');
      btn.disabled = true; $('resendSpin').classList.remove('hidden'); $('resendLabel').textContent = '보내는 중…';
      confirmMsg('');
      var task = codeKind === 'login' ? sendOtp(mail) : LemonCloud.resendConfirm(mail);
      task.then(function () {
        btn.disabled = false; $('resendSpin').classList.add('hidden');
        $('resendLabel').textContent = codeKind === 'login' ? '로그인 코드 다시 보내기' : '인증 메일 다시 보내기';
        confirmMsg(codeKind === 'login' ? '로그인 코드를 다시 보냈습니다. 메일함과 스팸함을 확인해 주세요.' : '인증 메일을 다시 보냈습니다. 메일함과 스팸함을 확인해 주세요.', 'ok');
      }, function (err) {
        btn.disabled = false; $('resendSpin').classList.add('hidden');
        $('resendLabel').textContent = codeKind === 'login' ? '로그인 코드 다시 보내기' : '인증 메일 다시 보내기';
        var m = String((err && err.message) || '');
        if (/rate|too many|security purposes/i.test(m)) confirmMsg('너무 자주 요청했습니다. 잠시(1분) 뒤 다시 시도해 주세요.', 'err');
        else if (/already confirmed/i.test(m)) confirmMsg('이미 인증된 이메일입니다. 로그인해 주세요.', 'ok');
        else confirmMsg(authErrText(err, '메일을 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.'), 'err');
      });
    });
    var codeInput = $('codeInput');
    function codeUsable(n) { return n >= 6 && n <= 8; }
    codeInput.addEventListener('input', function () {
      var digits = String(codeInput.value || '').replace(/\D/g, '').slice(0, 8);
      if (codeInput.value !== digits) codeInput.value = digits;
      $('codeBtn').disabled = !codeUsable(digits.length);
    });
    codeInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && codeUsable(String(codeInput.value || '').replace(/\D/g, '').length)) { e.preventDefault(); $('codeBtn').click(); }
    });
    $('codeBtn').addEventListener('click', function () {
      if (codeBusy) return;
      var btn = $('codeBtn');
      var mail = ($('confirmMail').textContent || '').trim();
      var code = String(($('codeInput') && $('codeInput').value) || '').replace(/\D/g, '').slice(0, 8);
      if (!codeUsable(code.length)) { codeMsg('8자리 코드를 넣어 주세요.', 'err'); return; }
      codeBusy = true; codeMsg(''); btn.disabled = true; btn.textContent = '확인 중…';
      var done = false;
      function restore() { codeBusy = false; btn.textContent = '인증 완료'; }
      function fail(err) {
        if (done) return; done = true; restore();
        var m = String((err && (err.message || err.code)) || '');
        if (/request-timeout|timeout|timed out/i.test(m)) codeMsg('서버 응답이 오지 않습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.', 'err');
        else if (/network|failed to fetch|load failed|abort/i.test(m)) codeMsg('네트워크 오류로 인증하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.', 'err');
        else if (/cloud-not-configured|not-configured/i.test(m)) codeMsg('지금은 인증 서버에 연결할 수 없습니다. 잠시 뒤 다시 시도해 주세요.', 'err');
        else if (/expired|invalid|not found/i.test(m)) codeMsg('코드가 맞지 않거나 만료되었습니다. 인증 코드를 다시 받아 주세요.', 'err');
        else if (/rate|too many/i.test(m)) codeMsg('시도가 너무 많습니다. 잠시 뒤 다시 시도해 주세요.', 'err');
        else codeMsg('인증하지 못했습니다. 코드를 확인하거나 다시 받아 주세요.', 'err');
      }
      var task;
      if (codeKind === 'login') task = verifyEmailOtp(mail, code);
      else {
        var verify = (window.LemonCloud && typeof LemonCloud.verifySignupCode === 'function') ? LemonCloud.verifySignupCode : null;
        if (!verify) { done = true; restore(); codeMsg('인증 모듈을 불러오지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.', 'err'); return; }
        task = verify.call(LemonCloud, mail, code);
      }
      Promise.resolve(task).then(function (r) {
        if (done) return; done = true; restore();
        try {
          if (codeKind === 'login') {
            if (!adoptSession(r || {})) { codeMsg('인증은 되었지만 세션을 받지 못했습니다. 다시 시도해 주세요.', 'err'); return; }
            rememberSignupEmail('');
            codeMsg('로그인되었습니다. 이동합니다.', 'ok');
            reloadAfterLogin();
            return;
          }
          var u = (r && r.user) || LemonCloud.sessionUser();
          if (!u) { codeMsg('인증은 되었지만 세션을 받지 못했습니다. 로그인해 주세요.', 'err'); return; }
          rememberSignupEmail('');
          showVerify('ok', '<b>이메일 인증이 완료되었습니다!</b> 이제 LK 계정을 바로 사용할 수 있어요.');
          paintVerifiedBanner();
          setLoginPanel('main');
          if (!settingsIntent && goNext(420)) return;
          openSettings(u);
        } catch (e) { codeMsg('인증은 되었지만 화면을 여는 중 문제가 생겼습니다. 새로고침 후 다시 시도해 주세요.', 'err'); }
      }, fail);
    });
    window.addEventListener('lemoncloud:signed-in', function () {
      var u = LemonCloud.sessionUser(); if (!u) return;
      if (!settingsIntent && nextTarget && !state.opened) { goNext(320); return; }
      openSettings(u); refreshSessions(false);
    });
    window.addEventListener('lemoncloud:signed-out', function () {
      state.user = null; state.sessRemote = null; stopSessTimer();
      if (state.opened) { paintAll(); return; }
      showAuth();
    });
    window.addEventListener('lemoncloud:session-revoked', function () {
      state.user = null; state.sessRemote = null; stopSessTimer();
      msg('다른 기기에서 이 기기의 로그인 세션을 끝냈습니다. 다시 로그인해 주세요.', 'err');
      sMsg('다른 기기에서 이 기기의 로그인 세션을 끝냈습니다. 다시 로그인해 주세요.', 'err');
      if (state.opened) paintAll();
    });
  }

  /* ================= 시작 ================= */
  function boot() {
    probePasskey();
    startQrTimer();
    renderNav();
    if (!window.LemonCloud) { showAuth(); wireLogin(); return; }
    var wantsSettings = settingsIntent || VIEWS.indexOf(String(location.hash || '').replace(/^#/, '')) >= 0;
    LemonCloud.init().then(function () {
      loadAuthSettings();
      var u = LemonCloud.sessionUser();
      if (verifyInfo.error) {
        var expired = /expired|invalid/i.test(verifyInfo.error + ' ' + verifyInfo.errorCode);
        showVerify('bad', '<b>인증 링크를 확인하지 못했습니다.</b><br>' + (expired ? '링크가 만료되었거나 이미 사용되었습니다. 메일을 다시 보내 주세요.' : '잠시 뒤 다시 시도해 주세요.'), '인증 메일 다시 보내기', function () {
          var mail = lastSignupEmail();
          if (!mail) { hideVerify(); setLoginPanel('pw'); applyMode('signup'); $('email').focus(); return; }
          rememberSignupEmail(mail); showConfirm(mail, 'signup');
        });
      } else if (u && (verifyInfo.hasToken || verifyInfo.type === 'signup')) {
        showVerify('ok', '<b>이메일 인증이 완료되었습니다!</b> 이제 LK 계정을 바로 사용할 수 있어요.');
        paintVerifiedBanner();
      }
      if (u) {
        if (!wantsSettings && nextTarget) { goNext(120); return; }
        openSettings(u);
      } else {
        if (wantsSettings) openSettings(null);
        else showAuth();
      }
    }, function () {
      if (wantsSettings) openSettings(null); else showAuth();
    });
    wireLogin();
    var pkb = $('pkCreateBtn'); if (pkb) pkb.addEventListener('click', explainPasskey);
    var te = $('totpEnrollBtn'); if (te) te.addEventListener('click', totpEnroll);
    var tv = $('totpVerifyBtn'); if (tv) tv.addEventListener('click', totpVerify);
    var tc = $('totpCancelBtn'); if (tc) tc.addEventListener('click', function () { state.mfa.enroll = null; var p = $('totpPanel'); if (p) p.classList.add('hidden'); totpMsg(''); });
    var mr = $('mfaRefreshBtn'); if (mr) mr.addEventListener('click', function () { mfaMsg(''); loadMfa(true); });
    var dc = $('devDeepCopy'); if (dc) dc.addEventListener('click', function () {
      if (QR.status !== 'pending' || !qrCode8()) { note('devQrMsg', '승인 대기 중인 코드가 있을 때만 딥링크를 복사할 수 있습니다.', 'err'); return; }
      var link = qrLink();
      var done = function (ok) { note('devQrMsg', ok ? '딥링크를 복사했습니다: ' + link : '복사가 막혀 있습니다. 링크를 길게 눌러 복사해 주세요.', ok ? 'ok' : 'err'); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { done(true); }, function () { done(false); });
        else done(false);
      } catch (e) { done(false); }
    });
    $('byeClose').addEventListener('click', function () { try { window.close(); } catch (e) { } });
    var di = $('dangerEmailInput'); if (di) di.addEventListener('input', updateDangerBtn);
    var db1 = $('dangerNextBtn'); if (db1) db1.addEventListener('click', dangerNext);
    var db2 = $('dangerConfirmBtn'); if (db2) db2.addEventListener('click', deleteAccount);
    var db3 = $('dangerCancelBtn'); if (db3) db3.addEventListener('click', function () { dangerReset(true); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
