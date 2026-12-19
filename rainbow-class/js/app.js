/* Rainbow Class — 앱 UI·상태 관리·라우터 */
(function () {
  'use strict';
  var RC = window.RC;
  var U = RC.util;
  var esc = U.esc;

  /* ================= 아이콘 (선형 SVG) ================= */
  var ICONS = {
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'arrow-left': '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    volume: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    play: '<path d="M7 5l12 7-12 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.8.5-1.5 1-1.5 2"/><path d="M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 12l2 2 4-4"/>',
    building: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01"/>',
    chart: '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    'chevron-left': '<path d="M15 6l-6 6 6 6"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-5.1A8 8 0 1 1 21 12z"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    logout: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M16 8l4 4-4 4"/><path d="M20 12H9"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    shield: '<path d="M12 3.5 19 6v5.3c0 4.2-2.7 7.4-7 9.2-4.3-1.8-7-5-7-9.2V6z"/><path d="m8.8 12.2 2.3 2.3 4.2-4.6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  function ic(name, size) {
    var s = size || 16;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ================= 상태 저장 (LK ID 사용자별 + 클라우드 동기화) ================= */
  var STORE_KEY = 'rainbow-class-v1';
  var AUTH = { ready: false, user: null, syncing: false, syncError: '', lastSync: 0 };
  function defaultState() {
    return { settings: { autoRead: true, voiceKo: '', voiceEn: '', rate: '1' }, customBooks: [], books: {}, updatedAt: 0 };
  }
  function stateKey(uid) { return STORE_KEY + ':u:' + uid; }
  function normalizeState(p) {
    var d = defaultState();
    if (!p || typeof p !== 'object') return d;
    return {
      settings: Object.assign(d.settings, p.settings || {}),
      customBooks: Array.isArray(p.customBooks) ? p.customBooks : [],
      books: p.books && typeof p.books === 'object' ? p.books : {},
      updatedAt: Number(p.updatedAt) || 0
    };
  }
  function loadStateFor(uid) {
    try {
      var raw = localStorage.getItem(stateKey(uid));
      if (raw) return normalizeState(JSON.parse(raw));
      /* 로그인 전 버전의 로컬 기록이 있으면 이 LK ID 로 한 번 이어받는다. */
      var legacy = localStorage.getItem(STORE_KEY);
      if (legacy) { var m = normalizeState(JSON.parse(legacy)); m.updatedAt = Math.max(m.updatedAt || 0, 1); return m; }
    } catch (e) { }
    return defaultState();
  }
  var S = defaultState();
  var saveTimer = null;
  var syncTimer = null;
  function currentUid() { return (AUTH.user && AUTH.user.id) || ''; }
  function writeLocal() {
    try { var uid = currentUid(); if (uid) localStorage.setItem(stateKey(uid), JSON.stringify(S)); } catch (e) { /* 저장 공간 부족 등 무시 */ }
  }
  function save() {
    S.updatedAt = Date.now();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { writeLocal(); scheduleSync(); }, 80);
  }
  function payloadOf(st) {
    return { v: 1, app: 'rainbow-class', updatedAt: st.updatedAt || 0, data: { settings: st.settings, customBooks: st.customBooks, books: st.books } };
  }
  function applyPayload(p) {
    if (!p || !p.data) return null;
    return normalizeState({ settings: p.data.settings, customBooks: p.data.customBooks, books: p.data.books, updatedAt: p.updatedAt || 0 });
  }
  function scheduleSync(delay) {
    if (!currentUid() || !window.LKAuth) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { syncNow(); }, delay == null ? 1400 : delay);
  }
  function updateSyncBadge() {
    var el = document.getElementById('sync-state');
    if (!el) return;
    el.textContent = AUTH.syncing ? '동기화 중…' : AUTH.syncError ? '기기에 저장됨 (클라우드 연결 대기)' : AUTH.lastSync ? 'LK ID에 저장됨' : 'LK ID 계정';
    el.className = 'sync-note' + (AUTH.syncError ? ' is-off' : '');
  }
  function syncNow() {
    if (!currentUid() || !window.LKAuth || AUTH.syncing) return Promise.resolve(false);
    AUTH.syncing = true; AUTH.syncError = ''; updateSyncBadge();
    return window.LKAuth.fetchState().then(function (remote) {
      if (remote && remote.data && Number(remote.updatedAt) > Number(S.updatedAt || 0)) {
        var st = applyPayload(remote);
        if (st) {
          S = st; writeLocal();
          var ae = document.activeElement;
          var typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName || '');
          if (!typing) renderRoute();
        }
      }
      return window.LKAuth.putState(payloadOf(S));
    }).then(function (ok) {
      AUTH.syncing = false;
      if (!ok) throw new Error('sync-failed');
      AUTH.lastSync = Date.now(); updateSyncBadge();
      return true;
    }).catch(function (e) {
      AUTH.syncing = false; AUTH.syncError = (e && e.message) || 'sync-error'; updateSyncBadge();
      return false;
    });
  }
  function enterUser(user) {
    AUTH.user = user;
    S = loadStateFor(user.id);
    if (!AUTH.ready) return;
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    renderRoute();
    scheduleSync(0);
  }
  function leaveUser() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    writeLocal();
    AUTH.user = null; AUTH.lastSync = 0; AUTH.syncError = ''; AUTH.syncing = false;
    S = defaultState();
    if (AUTH.ready) renderRoute();
  }
  function bsFor(bookId) {
    if (!S.books[bookId]) {
      S.books[bookId] = { unitIdx: 0, stage: 1, weak: {}, sets: {}, answers: {}, lectureDone: {}, lectureBlanks: {}, timers: {}, rounds: {}, aiLogs: {}, lastAi: {}, dday: 2, done: {}, graded: {}, mock: null, examSel: null };
    }
    var b = S.books[bookId];
    ['weak', 'sets', 'answers', 'lectureDone', 'lectureBlanks', 'timers', 'rounds', 'aiLogs', 'lastAi', 'done', 'graded'].forEach(function (k) { if (!b[k] || typeof b[k] !== 'object') b[k] = {}; });
    if (!b.dday) b.dday = 2;
    return b;
  }

  /* ================= 보기(View) 임시 상태 ================= */
  var VIEW = {
    lib: { subject: 'all', q: '', curriculum: 'all' },
    confirmRemove: null,
    create: null,
    land: { subject: 'english', curriculum: 'ms', modeTab: 'regular' }
  };
  var CUR = null; // { mode:'course'|'exam', bookId, unitIdx, stage, key, tab }
  var timerInterval = null;

  /* ================= 공용 렌더 ================= */
  function subjectName(id) { return RC.subjectById(id).name; }

  function coverArt(kind, high) {
    var svgOpen = '<svg class="book-art' + (high ? ' hs' : '') + '" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' + (high ? '1.15' : '1.35') + '" stroke-linecap="round" stroke-linejoin="round">';
    var A = {
      'curve-right': '<path d="M176 0 C188 116 236 166 300 168 L300 0 Z" fill="currentColor" fill-opacity=".16" stroke="none"/><path d="M176 0 C188 116 236 166 300 168"/><path d="M0 314 C72 332 146 322 214 400 L0 400 Z" fill="currentColor" fill-opacity=".10" stroke="none"/><path d="M0 314 C72 332 146 322 214 400"/>',
      'curve-swoop': '<path d="M190 0 C198 146 240 282 300 352 L300 0 Z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M190 0 C198 146 240 282 300 352"/><path d="M0 336 C54 298 100 326 156 400 L0 400 Z" fill="currentColor" fill-opacity=".10" stroke="none"/><path d="M0 336 C54 298 100 326 156 400"/>',
      'voca': '<path d="M0 352 C90 334 196 376 300 352 L300 400 L0 400 Z" fill="currentColor" fill-opacity=".12" stroke="none"/><path d="M0 352 C90 334 196 376 300 352"/>',
      'curve-arc': '<path d="M170 0 C232 104 276 224 300 400 L300 0 Z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M170 0 C232 104 276 224 300 400"/><path d="M0 400 L0 366 C46 384 92 386 140 368 L140 400 Z" fill="currentColor" fill-opacity=".10" stroke="none"/><path d="M0 366 C46 384 92 386 140 368"/>',
      'curve-step': '<path d="M222 0 L228 168 L156 260 L182 400 L300 400 L300 0 Z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M222 0 L228 168 L156 260 L182 400"/>',
      'school-curve': '<path d="M0 0 C142 10 224 132 240 400 L0 400 Z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M0 0 C142 10 224 132 240 400"/><circle cx="242" cy="294" r="48" fill="#FFFFFF" fill-opacity=".12"/><circle cx="242" cy="294" r="48"/>',
      'circle-arc': '<path d="M0 400 C96 280 190 148 268 0 L0 0 Z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M0 400 C96 280 190 148 268 0"/>',
      'circle-grid': '<path d="M172 0 L300 0 L300 400 L132 400 Z" fill="currentColor" fill-opacity=".12" stroke="none"/><path d="M172 0 L132 400 M222 0 L182 400 M272 0 L232 400 M156 124 L288 124 M144 268 L300 268"/>',
      'circle-graph': '<path d="M0 400 L300 400 M26 0 L26 400"/><path d="M26 344 L105 302 L177 218 L300 76" stroke-width="1.8"/><circle cx="105" cy="302" r="4.8" fill="currentColor" stroke="none"/><circle cx="177" cy="218" r="4.8" fill="currentColor" stroke="none"/>',
      'circle-rings': '<circle cx="252" cy="62" r="28" fill="currentColor" fill-opacity=".14"/><circle cx="252" cy="62" r="28"/><circle cx="252" cy="62" r="56"/><circle cx="252" cy="62" r="84"/>',
      'school-circle': '<circle cx="236" cy="200" r="112" fill="currentColor" fill-opacity=".12"/><circle cx="236" cy="200" r="112"/><path d="M0 0 C112 26 184 146 198 400" stroke-width="1.6"/>'
    };
    return svgOpen + (A[kind] || A['curve-right']) + (high ? HS_ART : '') + '</svg>';
  }

  /* 고등학교 · 2022 개정 교재 전용 — 세로 3:4 표지용 세밀한 그리드·코너 프레임 라인 아트 */
  var HS_ART = '<g class="hs-grid"><path d="M30 0V400M60 0V400M90 0V400M120 0V400M150 0V400M180 0V400M210 0V400M240 0V400M270 0V400"/><path d="M0 40H300M0 80H300M0 120H300M0 160H300M0 200H300M0 240H300M0 280H300M0 320H300M0 360H300"/></g>' +
    '<path class="hs-frame" d="M12 30V12H30M270 12H288V30M288 370V388H270M30 388H12V370"/>' +
    '<path class="hs-tick" d="M12 200H22M278 200H288M150 12V22M150 378V388"/>';

  function coverClass(book) {
    var subj = RC.subjectById(book.subject).id;
    var cv = book.cover || 'curve-right';
    return 'subj-' + subj + ' cv-' + cv + (RC.bookCurriculum(book) === 'hs' ? ' cur-hs' : '');
  }
  function coverIcon(book) {
    var map = { 'curve-right': 'edit', 'curve-swoop': 'book-open', 'voca': 'book-open', 'curve-arc': 'edit', 'curve-step': 'clipboard', 'school-curve': 'building', 'circle-arc': 'book-open', 'circle-grid': 'layers', 'circle-graph': 'target', 'circle-rings': 'chart', 'school-circle': 'building' };
    return map[book.cover] || 'book';
  }
  function badgeHTML(book) {
    var kind = book.badgeKind || 'pill';
    var text = book.badge || '';
    if (kind === 'circle') {
      var parts = String(text).split(/\s*·\s*|\s+/).filter(Boolean);
      if (parts.length === 1 && parts[0].length > 5) { /* 한 덩어리 */ }
      return '<span class="cover-badge badge-circle">' + parts.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</span>';
    }
    return '<span class="cover-badge badge-' + esc(kind) + '">' + esc(text) + '</span>';
  }
  function coverInner(book) {
    var isVoca = book.cover === 'voca';
    if (isVoca) {
      return '<span class="book-cover ' + coverClass(book) + '">' + coverArt(book.cover, RC.bookCurriculum(book) === 'hs') +
        '<span class="cover-badge badge-' + esc(book.badgeKind || 'pill') + '">' + esc(book.badge || '') + '</span>' +
        '<span class="cover-icon">' + ic(coverIcon(book), 17) + '</span>' +
        '<span class="cover-voca"><span class="voca-my">My</span><span class="voca-big"><i>VO</i><span class="voca-slash">/</span><i>CA</i></span></span>' +
        (RC.bookCurriculum(book) === 'hs' ? '<span class="cover-cur">2022 개정</span>' : '') +
        '<span class="cover-mark right">rainbow class</span></span>';
    }
    var titleHTML;
    if (book.subject === 'english') {
      titleHTML = String(book.title).split(' ').map(function (w) { return '<span class="line">' + esc(w) + '</span>'; }).join('');
    } else {
      titleHTML = '<span class="line">' + esc(book.title) + '</span>';
    }
    return '<span class="book-cover ' + coverClass(book) + '">' + coverArt(book.cover, RC.bookCurriculum(book) === 'hs') +
      badgeHTML(book) +
      '<span class="cover-icon">' + ic(coverIcon(book), 17) + '</span>' +
      '<span class="cover-title">' + titleHTML + '</span>' +
      (book.subtitle ? '<span class="cover-sub">' + esc(book.subtitle) + '</span>' : '') +
      (RC.bookCurriculum(book) === 'hs' ? '<span class="cover-cur">2022 개정</span>' : '') +
      '<span class="cover-mark' + (book.subject === 'english' && book.cover !== 'curve-step' ? ' right' : '') + '">rainbow class</span>' +
      '</span>';
  }
  RC.coverInner = coverInner;

  function bookItemHTML(book) {
    var units = RC.bookUnits(book);
    var html = '<div class="book-item' + (book.custom ? ' book-custom' : '') + '" data-book-item="' + esc(book.id) + '" data-subject="' + esc(RC.subjectById(book.subject).id) + '">';
    html += '<button class="book-card" type="button" data-act="open-book" data-book="' + esc(book.id) + '" aria-label="' + esc(book.title) + ' 교재 열기">' + coverInner(book) + '</button>';
    html += '<div class="book-meta"><b>' + esc(book.title) + '</b><span class="dot">·</span><span>' + units.length + '단원</span></div>';
    if (book.custom) {
      if (VIEW.confirmRemove === book.id) {
        html += '<div class="book-remove-confirm"><span>삭제할까요?</span><button class="btn danger" type="button" data-act="confirm-remove" data-book="' + esc(book.id) + '">삭제</button><button class="btn" type="button" data-act="cancel-remove">취소</button></div>';
      } else {
        html += '<button class="book-remove" type="button" data-act="remove-book" data-book="' + esc(book.id) + '" aria-label="내 교재 삭제">' + ic('trash', 14) + '</button>';
      }
    }
    html += '</div>';
    return html;
  }

  /* ================= 해시 라우팅 ================= */
  function parseRoute() {
    var h = (location.hash || '#/').replace(/^#/, '');
    if (!h || h === '/' || h === '') return { name: 'landing' };
    var p = h.split('/').filter(Boolean);
    if (p[0] === 'class') return { name: 'library' };
    if (p[0] === 'create') return { name: 'create' };
    if (p[0] === 'course') return { name: 'course', bookId: decodeURIComponent(p[1] || ''), unitIdx: p[2] != null ? parseInt(p[2], 10) || 0 : null, stage: p[3] != null ? parseInt(p[3], 10) || 1 : null };
    if (p[0] === 'exam') return { name: 'exam', bookId: decodeURIComponent(p[1] || ''), tab: p[2] || 'range' };
    return { name: 'landing' };
  }
  function go(hash) { location.hash = hash; }
  function renderRoute() {
    if (!AUTH.ready) return;
    var r = parseRoute();
    stopTimerIfLeaving(r);
    /* 소개(#/)만 누구나 볼 수 있고, 클래스·교재 만들기·학습실·시험대비는 LK ID 로그인 필수 */
    if (r.name !== 'landing' && !AUTH.user) { renderGate(r); return; }
    window.scrollTo(0, 0);
    if (r.name === 'landing') renderLanding();
    else if (r.name === 'library') renderLibrary();
    else if (r.name === 'create') renderCreate();
    else if (r.name === 'course') {
      var book = RC.getTextbook(r.bookId, S.customBooks);
      if (!book) return renderNotFound();
      if (book.mode === 'exam') { location.replace('#/exam/' + encodeURIComponent(book.id)); return; }
      renderCourse(r.bookId, r.unitIdx, r.stage);
    } else if (r.name === 'exam') {
      var eb = RC.getTextbook(r.bookId, S.customBooks);
      if (!eb) return renderNotFound();
      renderExam(r.bookId, r.tab);
    }
  }
  function stopTimerIfLeaving(r) {
    if (CUR && r && r.name === 'course' && CUR.bookId === r.bookId && CUR.mode === 'course') return;
    if (CUR && r && r.name === 'exam' && CUR.bookId === r.bookId) return;
    if (timerInterval) { /* 타이머는 상태에 저장되므로 유지 */ }
  }

  /* ================= 상단 바 (소개 · 클래스 · LK ID) ================= */
  function renderTopbar(ctx) {
    ctx = ctx || {};
    var el = document.getElementById('topbar');
    var route = parseRoute();
    var user = AUTH.user;
    var html = '<div class="topbar-inner">';
    if (ctx.back) {
      html += '<button class="topbar-back" type="button" data-act="nav" data-href="#/class">' + ic('arrow-left', 16) + '교재 목록</button>';
      html += '<a class="brand" href="#/" aria-label="Rainbow Class 홈"><span class="brand-mark">' + ic('book-open', 17) + '</span><span class="brand-name">Rainbow Class</span></a>';
      if (ctx.bookTitle) html += '<div class="topbar-ctx"><span class="ctx-sep">/</span><span class="ctx-book">' + esc(ctx.bookTitle || '') + '</span>' + (ctx.unit ? '<span class="ctx-sep">·</span><span class="ctx-unit">' + esc(ctx.unit) + '</span>' : '') + '</div>';
    } else {
      html += '<a class="brand" href="#/" aria-label="Rainbow Class 홈"><span class="brand-mark">' + ic('book-open', 17) + '</span><span class="brand-name">Rainbow Class</span></a>';
      html += '<nav class="topnav" aria-label="주요 메뉴">' +
        '<a class="topnav-link' + (route.name === 'landing' ? ' active' : '') + '" href="#/">소개</a>' +
        '<a class="topnav-link' + (route.name !== 'landing' ? ' active' : '') + '" href="#/class">클래스</a></nav>';
    }
    html += '<div class="topbar-actions">';
    if (ctx.action) html += ctx.action;
    else if (!ctx.hideCreate && route.name !== 'landing' && route.name !== 'create' && route.name !== 'gate') html += '<a class="btn btn-soft btn-sm top-create" href="#/create">' + ic('plus', 14) + '교재 만들기</a>';
    if (user) {
      html += '<span class="user-chip" title="' + esc(user.email) + '"><span class="user-avatar">' + esc((user.name || user.email || '?').charAt(0).toUpperCase()) + '</span><span class="user-meta"><b>' + esc(user.name || user.email) + '</b><small>' + esc(user.email) + '</small></span></span>';
      html += '<button class="btn btn-ghost btn-sm auth-btn" type="button" data-act="auth-logout">' + ic('logout', 14) + '로그아웃</button>';
    } else {
      html += '<a class="btn btn-soft btn-sm auth-btn" href="#/class">' + ic('user', 14) + 'LK ID 로그인</a>';
    }
    html += '</div></div>';
    el.innerHTML = html;
    document.title = ctx.title ? ctx.title : 'Rainbow Class — 5단계 학습 교재';
  }

  function renderNotFound() {
    renderTopbar({ title: '찾을 수 없음' });
    document.getElementById('app').innerHTML = '<div class="lib-empty" style="margin-top:40px">교재를 찾을 수 없어요. <button class="btn btn-sm" data-act="nav" data-href="#/class" style="margin-left:8px">교재 목록으로</button></div>';
  }

  /* ================= LK ID 로그인 게이트 (인라인 · 팝업 없음) ================= */
  var GATE = { email: '', sent: false, busy: false, msg: '', kind: '' };
  function gateTarget(r) {
    if (r.name === 'create') return '교재 만들기';
    if (r.name === 'course' || r.name === 'exam') return '학습실';
    return '클래스';
  }
  function renderGate(r) {
    CUR = null;
    renderTopbar({ title: 'LK ID 로그인 — Rainbow Class', hideCreate: true });
    var em = GATE.email || '';
    try { if (!em) em = sessionStorage.getItem('rainbowclass.last_email') || ''; } catch (e) { }
    var target = gateTarget(r);
    var msgHTML = GATE.msg ? '<div id="gate-msg" class="gate-msg ' + (GATE.kind || '') + '" role="status">' + esc(GATE.msg) + '</div>' : '<div id="gate-msg" class="gate-msg"></div>';
    var html = '<section class="gate-wrap"><div class="gate-card">' +
      '<div class="gate-mark">' + ic('lock', 22) + '</div>' +
      '<h1>LK ID로 로그인하고 시작하세요</h1>' +
      '<p class="gate-lead"><b>' + esc(target) + '</b>는 LK ID 로그인 후 이용할 수 있어요. 학습 진도와 내가 만든 교재는 LK ID 계정에 저장됩니다.</p>' +
      '<form class="gate-form" id="gate-form" novalidate>' +
      '<div class="field"><label for="gate-email">이메일</label><input id="gate-email" type="email" inputmode="email" autocomplete="email" value="' + esc(em) + '" placeholder="name@example.com"></div>' +
      (GATE.sent ? '<div class="field"><label for="gate-code">인증 코드 <small>메일로 받은 6자리 숫자</small></label><input id="gate-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="000000"></div>' : '') +
      '<button class="btn btn-primary btn-block gate-submit" type="submit" id="gate-submit">' + ic(GATE.sent ? 'check' : 'mail', 16) + (GATE.busy ? '처리 중…' : (GATE.sent ? '인증 확인' : '인증 코드 받기')) + '</button>' +
      (GATE.sent ? '<button class="btn btn-ghost btn-block btn-sm" type="button" data-act="gate-resend">이메일을 바꾸거나 코드 다시 받기</button>' : '') +
      '</form>' +
      msgHTML +
      '<div class="gate-or"><span>또는</span></div>' +
      '<button class="btn btn-line btn-block" type="button" data-act="gate-google"><svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M21 12h-9"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>Google 계정으로 계속하기</button>' +
      '<p class="gate-note">처음이면 이메일만 입력해도 LK ID가 만들어져요.</p>' +
      '<a class="gate-back" href="#/">' + ic('arrow-left', 14) + '소개 페이지로 돌아가기</a>' +
      '</div></section>';
    document.getElementById('app').innerHTML = html;
    var form = document.getElementById('gate-form');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); gateSubmit(); });
    window.scrollTo(0, 0);
  }
  function gateErr(e) {
    GATE.busy = false; GATE.kind = 'is-bad';
    GATE.msg = (e && e.message) ? e.message : '요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요';
    renderGate(parseRoute());
  }
  function gateSubmit() {
    if (GATE.busy) return;
    var emEl = document.getElementById('gate-email');
    var coEl = document.getElementById('gate-code');
    var em = (emEl ? emEl.value : GATE.email || '').trim();
    GATE.email = em;
    if (!GATE.sent) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { GATE.kind = 'is-bad'; GATE.msg = '이메일 주소를 정확히 입력해 주세요.'; renderGate(parseRoute()); return; }
      GATE.busy = true; GATE.msg = ''; GATE.kind = ''; renderGate(parseRoute());
      window.LKAuth.sendCode(em).then(function () {
        GATE.busy = false; GATE.sent = true; GATE.kind = 'is-ok';
        GATE.msg = '인증 코드를 보냈어요. 메일함에서 6자리 숫자를 확인해 입력해 주세요.';
        renderGate(parseRoute());
        var c = document.getElementById('gate-code'); if (c) c.focus();
      }).catch(gateErr);
      return;
    }
    if (!window.LKAuth) { gateErr(new Error('LK ID 모듈을 불러오지 못했습니다.')); return; }
    var code = coEl ? coEl.value : '';
    GATE.busy = true; GATE.msg = ''; GATE.kind = ''; renderGate(parseRoute());
    window.LKAuth.verifyCode(em, code).then(function () {
      GATE.busy = false; GATE.sent = false; GATE.msg = ''; GATE.kind = '';
      /* lkauth:change 이벤트가 사용자 상태를 불러와 현재 라우트를 다시 그린다. */
    }).catch(gateErr);
  }

  /* ================= 소개 페이지 (#/) ================= */
  var LAND_CAR = { raf: 0, pending: -1, timer: 0, resize: 0 };

  function landingBooksFor(subject, cur) {
    return RC.TEXTBOOKS.filter(function (b) { return b.subject === subject && RC.bookCurriculum(b) === cur; });
  }
  function bindLandingCar() {
    var track = document.getElementById('land-track');
    if (!track) return;
    track.addEventListener('scroll', function () {
      if (LAND_CAR.pending >= 0) {
        var m = landCarMetrics();
        if (!m || Math.abs(track.scrollLeft - m.targets[LAND_CAR.pending]) < 2) LAND_CAR.pending = -1;
      }
      if (LAND_CAR.raf) cancelAnimationFrame(LAND_CAR.raf);
      LAND_CAR.raf = requestAnimationFrame(function () { LAND_CAR.raf = 0; syncLandingCar(false); });
    }, { passive: true });
  }
  function landCarMetrics() {
    var track = document.getElementById('land-track');
    if (!track) return null;
    var items = track.querySelectorAll('.showcase-item');
    if (!items.length) return null;
    var n = items.length;
    var w = items[0].getBoundingClientRect().width;
    if (w < 1) return null;
    var cs = getComputedStyle(track);
    var gap = parseFloat(cs.columnGap || cs.gap) || 0;
    var per = Math.max(1, Math.min(n, Math.round((track.clientWidth + gap) / (w + gap))));
    var pages = Math.max(1, Math.ceil(n / per));
    var step = w + gap;
    var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    var targets = [];
    for (var i = 0; i < pages; i++) targets.push(Math.min(i * per * step, maxScroll));
    return { track: track, n: n, per: per, pages: pages, step: step, targets: targets };
  }
  function landCarPage(m) {
    if (LAND_CAR.pending >= 0 && LAND_CAR.pending < m.pages) return LAND_CAR.pending;
    var sl = m.track.scrollLeft, best = 0, bd = Infinity;
    for (var i = 0; i < m.targets.length; i++) {
      var d = Math.abs(sl - m.targets[i]);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function syncLandingCar(rebuildDots) {
    var m = landCarMetrics();
    if (!m) return;
    var cur = landCarPage(m);
    var dotsEl = document.getElementById('land-dots');
    if (dotsEl && (rebuildDots || dotsEl.children.length !== m.pages)) {
      var dh = '';
      for (var i = 0; i < m.pages; i++) dh += '<button class="car-dot" type="button" data-act="car-dot" data-page="' + i + '" aria-label="' + (i + 1) + ' / ' + m.pages + ' 페이지"></button>';
      dotsEl.innerHTML = dh;
    }
    if (dotsEl) Array.prototype.forEach.call(dotsEl.children, function (d, i) {
      d.classList.toggle('active', i === cur);
      d.setAttribute('aria-current', i === cur ? 'true' : 'false');
    });
    var wrap = document.querySelector('#landing-series .carousel');
    if (wrap) {
      var prev = wrap.querySelector('.car-prev'), next = wrap.querySelector('.car-next');
      if (prev) prev.disabled = cur <= 0;
      if (next) next.disabled = cur >= m.pages - 1;
    }
    m.track.setAttribute('data-page', String(cur));
    m.track.setAttribute('data-pages', String(m.pages));
    m.track.setAttribute('data-per', String(m.per));
  }
  function landCarGo(target) {
    var m = landCarMetrics();
    if (!m) return;
    target = Math.max(0, Math.min(m.pages - 1, target));
    LAND_CAR.pending = target;
    m.track.scrollTo({ left: m.targets[target], behavior: 'smooth' });
    clearTimeout(LAND_CAR.timer);
    LAND_CAR.timer = setTimeout(function () {
      var mm = landCarMetrics();
      if (mm && Math.abs(mm.track.scrollLeft - mm.targets[target]) < 2) LAND_CAR.pending = -1;
      syncLandingCar(false);
    }, 700);
    syncLandingCar(false);
  }
  function renderLandingSeries() {
    var el = document.getElementById('landing-series');
    if (!el) return;
    var ls = VIEW.land;
    var subj = RC.subjectById(ls.subject);
    var books = landingBooksFor(ls.subject, ls.curriculum);
    var tabs = RC.SUBJECTS.map(function (s) {
      var on = s.id === ls.subject;
      return '<button class="subject-tab' + (on ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-act="land-subject" data-subject="' + s.id + '">' + esc(s.name) + '</button>';
    }).join('');
    var curs = [['ms', '중등'], ['hs', '고등 2022 개정']].map(function (c) {
      var on = c[0] === ls.curriculum;
      return '<button class="cur-tab' + (on ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-act="land-cur" data-curriculum="' + c[0] + '">' + c[1] + '</button>';
    }).join('');
    var items = books.map(function (b, i) {
      return '<div class="showcase-item" style="animation-delay:' + (i * 45) + 'ms">' +
        '<button class="showcase-card" type="button" data-act="open-book" data-book="' + esc(b.id) + '" aria-label="' + esc(b.title) + ' 교재 열기">' + coverInner(b) + '</button>' +
        '<span class="showcase-cap">' + esc(b.title) + '</span>' +
        '<span class="showcase-sub">' + esc(b.level || '') + '</span>' +
        '</div>';
    }).join('');
    el.innerHTML = '<div class="series-bar" data-subject="' + esc(ls.subject) + '">' +
      '<div class="subject-tabs land-subject-tabs" role="tablist" aria-label="과목 선택">' + tabs + '</div>' +
      '<div class="cur-tabs land-cur-tabs" role="tablist" aria-label="교육과정 선택">' + curs + '</div>' +
      '</div>' +
      '<div class="carousel" data-carousel data-subject="' + esc(ls.subject) + '">' +
        '<div class="car-viewport"><div class="car-track" id="land-track" tabindex="0" role="group" aria-roledescription="carousel" aria-label="' + esc(subj.name) + ' 자체 교재 ' + books.length + '종">' + items + '</div></div>' +
        '<button class="car-btn car-prev" type="button" data-act="car-prev" aria-label="이전 교재">' + ic('chevron-left', 18) + '</button>' +
        '<button class="car-btn car-next" type="button" data-act="car-next" aria-label="다음 교재">' + ic('chevron-right', 18) + '</button>' +
      '</div>' +
      '<div class="car-foot"><span class="car-count" id="land-car-count">' + esc(subj.name) + ' · ' + (ls.curriculum === 'hs' ? '고등 2022 개정' : '중등') + ' <b>' + books.length + '종</b></span><div class="car-dots" id="land-dots" aria-label="교재 페이지"></div></div>';
    LAND_CAR.pending = -1;
    bindLandingCar();
    syncLandingCar(true);
  }
  function landingFlowData(mode) {
    if (mode === 'exam') {
      return {
        lead: '영어 My School · 수학·역사·사회·과학 My school',
        steps: [
          ['01', '시험 범위', '학교 시험 범위 단원을 골라 묶어요'],
          ['02', '실전 모의평가', '40분 타이머 · 20문항'],
          ['03', '서술형·오답 분석', '취약 개념 · 모범 답안 · 키워드 확인']
        ]
      };
    }
    return {
      lead: '진도 → 문제 풀이 → 더 풀기 → 저번 진도 복습 → 숙제',
      steps: [
        ['01', '진도', '핵심 강의와 개념 확인 빈칸'],
        ['02', '문제 풀이', '타이머 · 교재 문제 10개 · 일괄 채점'],
        ['03', '더 풀기', '취약한 부분 자동 집계 · 8문제'],
        ['04', '저번 진도 복습', '복습 15문제'],
        ['05', '숙제', 'D-day · 30문제 (서술형 2 포함)']
      ]
    };
  }
  function renderLandingFlow() {
    var el = document.getElementById('landing-flow');
    if (!el) return;
    var mode = VIEW.land.modeTab === 'exam' ? 'exam' : 'regular';
    var data = landingFlowData(mode);
    var tabs = [['regular', '5단계 정규진도'], ['exam', 'My School 시험대비']].map(function (t) {
      var on = t[0] === mode;
      return '<button class="flow-tab' + (on ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-act="land-mode" data-mode="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var steps = data.steps.map(function (s) {
      return '<li class="flow-step"><span class="flow-num">' + s[0] + '</span><div class="flow-step-body"><h3>' + esc(s[1]) + '</h3><p>' + esc(s[2]) + '</p></div></li>';
    }).join('');
    el.innerHTML = '<div class="flow-tabs" role="tablist" aria-label="학습 흐름">' + tabs + '</div>' +
      '<div class="flow-panel"><p class="flow-lead">' + esc(data.lead) + '</p><ol class="flow-steps' + (mode === 'exam' ? ' is-exam' : '') + '">' + steps + '</ol></div>';
  }
  function renderLanding() {
    CUR = null;
    renderTopbar({ title: 'Rainbow Class — 5단계 학습 교재', hideCreate: true });
    var byId = function (id) { return RC.getTextbook(id, []); };
    var heroCovers = ['en-my-school', 'math-complete-100', 'hs-science-concept-100'].map(byId);
    var html = '<div class="landing">' +
      '<section class="landing-hero">' +
        '<div class="landing-hero-copy">' +
          '<h1>교재를 고르고,<br><em>5단계</em>로 익히는 공부</h1>' +
          '<p class="landing-lead">영어·수학·역사·사회·과학 자체 교재 52권 — 진도부터 숙제까지 5단계로 익혀요.</p>' +
          '<div class="landing-cta"><a class="btn btn-primary btn-lg" href="#/class">클래스 시작하기' + ic('arrow-right', 16) + '</a><a class="btn btn-line btn-lg" href="#/create">' + ic('plus', 16) + '교재 만들기</a></div>' +
        '</div>' +
        '<div class="landing-hero-art" aria-hidden="true">' + heroCovers.map(function (b, i) { return '<div class="hero-cover hero-cover-' + (i + 1) + '">' + coverInner(b) + '</div>'; }).join('') + '</div>' +
      '</section>' +
      '<section class="landing-sec" id="series">' +
        '<div class="sec-head sec-head-split"><h2>과목별 자체 교재</h2><p class="sec-hint">과목과 교육과정을 고르고, 화살표나 스와이프로 넘겨 보세요.</p></div>' +
        '<div id="landing-series"></div>' +
      '</section>' +
      '<section class="landing-sec" id="modes">' +
        '<div class="sec-head"><h2>학습 흐름</h2></div>' +
        '<div id="landing-flow"></div>' +
        '<ul class="flow-feats">' +
          '<li>' + ic('clipboard', 15) + '<span>수동 실시간 채점 · 힌트 우선</span></li>' +
          '<li>' + ic('ai', 15) + '<span>AI 학습 도우미 · 음성(TTS)</span></li>' +
          '<li>' + ic('layers', 15) + '<span>나만의 교재 · LK ID 동기화</span></li>' +
        '</ul>' +
      '</section>' +
      '<section class="landing-end"><div><h2>오늘의 공부를 시작해 볼까요?</h2></div><div class="landing-cta"><a class="btn btn-primary btn-lg" href="#/class">클래스 시작하기' + ic('arrow-right', 16) + '</a><a class="btn btn-line btn-lg" href="#/create">' + ic('plus', 16) + '교재 만들기</a></div></section>' +
      '<footer class="landing-foot"><span>Rainbow Class</span></footer>' +
      '</div>';
    document.getElementById('app').innerHTML = html;
    renderLandingSeries();
    renderLandingFlow();
    window.scrollTo(0, 0);
  }

  /* ================= 클래스 · 교재 라이브러리 (#/class) ================= */
  function allBooks() { return S.customBooks.concat(RC.TEXTBOOKS); }
  function renderLibrary() {
    CUR = null;
    renderTopbar({ title: '클래스 — Rainbow Class' });
    var subjects = RC.SUBJECTS;
    var html = '<section class="hero class-hero">' +
      '<h1>클래스</h1>' +
      '<p class="hero-lead">영어·수학·역사·사회·과학 자체 교재 52권. 과목과 교육과정을 골라 시작하세요.</p></section>' +
      '<div class="lib-toolbar">' +
      '<div class="subject-tabs" role="tablist" aria-label="과목 선택">' +
      '<button class="subject-tab' + (VIEW.lib.subject === 'all' ? ' active' : '') + '" type="button" data-act="subject" data-subject="all">전체</button>' +
      subjects.map(function (s) { return '<button class="subject-tab' + (VIEW.lib.subject === s.id ? ' active' : '') + '" type="button" data-act="subject" data-subject="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') +
      '</div>' +
      '<div class="lib-search">' + ic('search', 16) + '<input id="lib-search" type="search" placeholder="교재 · 단원 검색" aria-label="교재 검색" data-input="lib-search" value="' + esc(VIEW.lib.q) + '"></div>' +
      '<a class="btn btn-primary" href="#/create">' + ic('plus', 15) + '교재 만들기</a>' +
      '</div>' +
      '<div class="cur-tabs" role="tablist" aria-label="교육과정 선택">' +
      RC.CURRICULA.map(function (c) { return '<button class="cur-tab' + (VIEW.lib.curriculum === c.id ? ' active' : '') + '" type="button" data-act="curriculum" data-curriculum="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') +
      '</div>';

    html += '<div id="library-list"></div>';
    document.getElementById('app').innerHTML = html;
    renderLibraryList();
    window.scrollTo(0, 0);
  }

  function renderLibraryList() {
    var el = document.getElementById('library-list');
    if (!el) return;
    var q = VIEW.lib.q.trim().toLowerCase();
    var cur = VIEW.lib.curriculum || 'all';
    function curOk(b) { return cur === 'all' || RC.bookCurriculum(b) === cur; }
    var html = '';
    var my = S.customBooks.filter(function (b) {
      if (!curOk(b)) return false;
      if (VIEW.lib.subject !== 'all' && b.subject !== VIEW.lib.subject) return false;
      if (!q) return true;
      return (b.title + ' ' + subjectName(b.subject) + ' ' + (b.desc || '')).toLowerCase().indexOf(q) !== -1;
    });
    if (S.customBooks.length) {
      html += '<section class="lib-section" id="my-books"><div class="lib-section-head"><h2>내가 만든 교재</h2><span class="count">' + my.length + '권</span></div>';
      html += my.length ? '<div class="book-grid">' + my.map(bookItemHTML).join('') + '</div>' : '<div class="lib-empty">조건에 맞는 내 교재가 없어요.</div>';
      html += '</section>';
    }
    var groups = VIEW.lib.subject === 'all' ? RC.SUBJECTS : RC.SUBJECTS.filter(function (s) { return s.id === VIEW.lib.subject; });
    groups.forEach(function (sub) {
      var books = RC.TEXTBOOKS.filter(function (b) {
        if (b.subject !== sub.id) return false;
        if (!curOk(b)) return false;
        if (!q) return true;
        var unitTitles = RC.bookUnits(b).map(function (u) { return u.title + ' ' + u.overview; }).join(' ');
        return (b.title + ' ' + b.badge + ' ' + (b.subtitle || '') + ' ' + (b.desc || '') + ' ' + unitTitles).toLowerCase().indexOf(q) !== -1;
      });
      if (!books.length && (q || cur !== 'all')) return;
      html += '<section class="lib-section" data-subject="' + esc(sub.id) + '"><div class="lib-section-head"><h2>' + esc(sub.name) + ' 교재</h2><span class="count">' + books.length + '권</span></div>';
      html += books.length ? '<div class="book-grid">' + books.map(bookItemHTML).join('') + '</div>' : '<div class="lib-empty">이 과목에는 기본 교재가 없어요.</div>';
      html += '</section>';
    });
    if (q && !html) html = '<div class="lib-empty" style="margin-top:20px">“' + esc(VIEW.lib.q) + '” 검색 결과가 없어요. 다른 단어로 찾아보거나 교재를 직접 만들어 보세요.</div>';
    el.innerHTML = html;
  }

  /* ================= 교재 만들기 ================= */
  function defaultCreate() {
    return { curriculum: 'ms', subjectId: 'english', cardType: 'grammar', title: 'My Grammar', grade: '중3', term: '2학기', unit: '', keywords: '', memo: '', badge: '' };
  }
  function cardTypes(subjectId) { return RC.CARD_TYPES[subjectId] || []; }
  function findCardType(subjectId, id) { var t = cardTypes(subjectId).filter(function (c) { return c.id === id; })[0]; return t || cardTypes(subjectId)[0]; }
  function defaultGrade(c) { return c.curriculum === 'hs' ? '고1' : (c.subjectId === 'math' ? '고1' : '중3'); }

  function renderCreate() {
    CUR = null;
    if (!VIEW.create) VIEW.create = defaultCreate();
    var c = VIEW.create;
    if (!c.curriculum) c.curriculum = 'ms';
    var types = cardTypes(c.subjectId);
    var type = findCardType(c.subjectId, c.cardType);
    renderTopbar({ back: true, title: '교재 만들기 — Rainbow Class', action: '<a class="btn btn-sm" href="#/class">교재 목록</a>' });
    var previewBook = {
      id: 'preview', custom: true, subject: c.subjectId, title: c.title || type.title,
      badge: computeBadge(c), badgeKind: type.badgeKind || 'pill', cover: type.cover,
      subtitle: type.subtitle || '', mode: type.mode || 'regular', curriculum: c.curriculum,
      units: [c.unit || 'unit']
    };
    var gradeOptions = c.curriculum === 'hs' ? ['고1', '고2', '고3'] : ['중1', '중2', '중3', '고1', '고2'];
    var html = '<div class="create-wrap" data-subject="' + esc(c.subjectId) + '" data-curriculum="' + esc(c.curriculum) + '">' +
      '<div class="create-head"><h1>교재 만들기</h1></div>' +
      '<div class="create-grid"><form class="form-card" data-form="create" novalidate>' +
      '<div class="field"><span class="field-label">교육과정</span><div class="pick-grid">' +
      '<button type="button" class="pick' + (c.curriculum === 'ms' ? ' active' : '') + '" data-act="create-curriculum" data-curriculum="ms">중학교</button>' +
      '<button type="button" class="pick' + (c.curriculum === 'hs' ? ' active' : '') + '" data-act="create-curriculum" data-curriculum="hs">고등학교 · 2022 개정</button>' +
      '</div></div>' +
      '<div class="field"><span class="field-label">과목</span><div class="pick-grid">' +
      RC.SUBJECTS.map(function (s) {
        var label = c.curriculum === 'hs' ? (esc(s.name) + ' <small>' + esc(RC.HS_SUBJECTS[s.id] || '') + '</small>') : esc(s.name);
        return '<button type="button" class="pick' + (c.subjectId === s.id ? ' active' : '') + '" data-act="create-subject" data-subject="' + s.id + '">' + label + '</button>';
      }).join('') +
      '</div></div>' +
      '<div class="field"><span class="field-label">교재 유형</span><div class="type-grid">' +
      types.map(function (t) {
        return '<button type="button" class="type-pick' + (type.id === t.id ? ' active' : '') + '" data-act="create-type" data-type="' + t.id + '"><b>' + esc(t.title) + '</b></button>';
      }).join('') +
      '</div></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="f-grade">학년</label><select id="f-grade" data-change="create-field" data-field="grade">' + gradeOptions.map(function (g) { return '<option' + (c.grade === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="f-term">학기</label><select id="f-term" data-change="create-field" data-field="term">' + ['1학기', '2학기'].map(function (g) { return '<option' + (c.term === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="f-title">교재 이름</label><input id="f-title" type="text" data-input="create-field" data-field="title" value="' + esc(c.title) + '" placeholder="' + esc(type.title) + '"></div>' +
      '<div class="field"><label for="f-badge">배지 문구 <small>비우면 자동</small></label><input id="f-badge" type="text" data-input="create-field" data-field="badge" value="' + esc(c.badge) + '" placeholder="' + esc(computeBadge(c)) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="f-unit">단원 제목</label><input id="f-unit" type="text" data-input="create-field" data-field="unit" value="' + esc(c.unit) + '" placeholder="예: 분사구문, 도형의 방정식, 인권과 헌법"></div>' +
      '<div class="field"><label for="f-keywords">핵심 개념 <small>쉼표로 구분 · 최대 8개</small></label><input id="f-keywords" type="text" data-input="create-field" data-field="keywords" value="' + esc(c.keywords) + '" placeholder="예: 분사구문, 도치, 가정법"></div>' +
      '<div class="field"><label for="f-memo">핵심 정리 문장 <small>선택 · 한 줄에 하나씩 “개념 - 설명”</small></label><textarea id="f-memo" data-input="create-field" data-field="memo" placeholder="예: 분사구문 - 부사절을 줄여 만든 구문">' + esc(c.memo) + '</textarea></div>' +
      '<div id="create-error" class="form-error hidden"></div>' +
      '<div class="form-actions"><button class="btn btn-primary" type="submit" id="create-submit">' + ic('check', 16) + '교재 만들기</button><a class="btn btn-ghost" href="#/class">취소</a></div>' +
      '</form>' +
      '<aside class="preview-col"><div class="preview-card" id="create-preview">' +
      '<button class="book-card" type="button" tabindex="-1" aria-hidden="true" style="pointer-events:none">' + coverInner(previewBook) + '</button>' +
      '</div></aside>' +
      '</div></div>';
    document.getElementById('app').innerHTML = html;
    window.scrollTo(0, 0);
  }

  function computeBadge(c) {
    if (c.badge && c.badge.trim()) return c.badge.trim();
    var type = findCardType(c.subjectId, c.cardType);
    if (c.curriculum === 'hs') {
      var hsName = RC.HS_SUBJECTS[c.subjectId] || '공통과목';
      return (c.grade || '고1') + ' · ' + hsName;
    }
    if (c.subjectId === 'english') {
      if (type.badgeKind === 'grade') return c.grade + ' ' + c.term;
      return type.badge || 'Starter';
    }
    if (c.cardType === 'school') return c.subjectId === 'math' ? '공통수학1' : (c.grade + ' ' + subjectName(c.subjectId));
    if (c.subjectId === 'math') return c.grade === '고1' ? '고1 공통수학' : (c.grade + ' 수학');
    return c.grade + ' ' + subjectName(c.subjectId);
  }
  function refreshCreatePreview() {
    var el = document.getElementById('create-preview');
    if (!el || !VIEW.create) return;
    var c = VIEW.create;
    var type = findCardType(c.subjectId, c.cardType);
    var previewBook = { id: 'preview', custom: true, subject: c.subjectId, title: c.title || type.title, badge: computeBadge(c), badgeKind: type.badgeKind || 'pill', cover: type.cover, subtitle: type.subtitle || '', mode: type.mode || 'regular', curriculum: c.curriculum, units: ['unit'] };
    el.innerHTML = '<button class="book-card" type="button" tabindex="-1" aria-hidden="true" style="pointer-events:none">' + coverInner(previewBook) + '</button>';
    var badgeInput = document.getElementById('f-badge');
    if (badgeInput && !VIEW.create.badge) badgeInput.placeholder = computeBadge(c);
  }
  function submitCreate() {
    var c = VIEW.create;
    var errEl = document.getElementById('create-error');
    var kw = (c.keywords || '').split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
    var unitTitle = (c.unit || '').trim();
    var problems = [];
    if (!unitTitle) problems.push('단원 제목을 입력해 주세요.');
    if (!kw.length) problems.push('핵심 개념을 하나 이상 입력해 주세요.');
    if (problems.length) { if (errEl) { errEl.textContent = problems.join(' '); errEl.classList.remove('hidden'); } return; }
    var type = findCardType(c.subjectId, c.cardType);
    var book = RC.buildCustomTextbook({
      subjectId: c.subjectId, cardType: c.cardType, curriculum: c.curriculum, title: (c.title || '').trim() || type.title,
      badge: computeBadge(c), grade: c.grade + ' ' + c.term, unitTitle: unitTitle, keywords: kw, memo: c.memo || ''
    });
    S.customBooks.unshift(book);
    bsFor(book.id);
    save();
    if (book.mode === 'exam') go('#/exam/' + encodeURIComponent(book.id));
    else go('#/course/' + encodeURIComponent(book.id) + '/0/1');
  }

  /* ================= 타이머 ================= */
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function initialForStage(stage) { return stage === 2 ? 600 : stage === 3 ? 600 : stage === 4 ? 900 : stage === 5 ? 1800 : 2400; }
  function getTimer(bs, key, stage) {
    if (!bs.timers[key]) bs.timers[key] = { remaining: initialForStage(stage), initial: initialForStage(stage), running: false, endAt: null };
    var t = bs.timers[key];
    if (t.running && t.endAt) t.remaining = Math.max(0, Math.round((t.endAt - Date.now()) / 1000));
    return t;
  }
  function timerCardHTML(bs, key, stage) {
    var t = getTimer(bs, key, stage);
    return '<section class="panel timer-card" data-timer-card="' + key + '">' +
      '<div class="timer-display"><div class="timer-label">' + ic('clock', 12) + ' 남은 시간</div>' +
      '<div class="timer-time' + (t.remaining <= 60 ? ' is-urgent' : '') + '" data-timer-time="' + key + '">' + fmtTime(t.remaining) + '<span class="unit">남음</span></div></div>' +
      '<div class="timer-actions">' +
      '<button class="timer-btn primary" type="button" data-act="timer-toggle" data-key="' + key + '" aria-label="' + (t.running ? '일시정지' : '시작') + '" data-timer-toggle="' + key + '">' + ic(t.running ? 'pause' : 'play', 16) + '</button>' +
      '<button class="timer-btn" type="button" data-act="timer-reset" data-key="' + key + '" aria-label="리셋">' + ic('rotate', 15) + '</button>' +
      '</div></section>';
  }
  function startTimerLoop() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(function () {
      if (!CUR) return;
      var book = RC.getTextbook(CUR.bookId, S.customBooks);
      if (!book) return;
      var bs = bsFor(CUR.bookId);
      var key = CUR.key;
      var t = bs.timers[key];
      if (!t || !t.running) return;
      var rem = Math.max(0, Math.round((t.endAt - Date.now()) / 1000));
      t.remaining = rem;
      var el = document.querySelector('[data-timer-time="' + key + '"]');
      if (el) {
        el.innerHTML = fmtTime(rem) + '<span class="unit">남음</span>';
        el.classList.toggle('is-urgent', rem <= 60);
      }
      if (rem <= 0) {
        t.running = false; t.endAt = null;
        var btn = document.querySelector('[data-timer-toggle="' + key + '"]');
        if (btn) { btn.innerHTML = ic('play', 16); btn.setAttribute('aria-label', '시작'); }
        save();
      }
    }, 300);
  }
  function toggleTimer(key) {
    var bs = bsFor(CUR.bookId);
    var stage = CUR.stage || 1;
    var t = getTimer(bs, key, stage);
    if (t.running) {
      t.remaining = Math.max(0, Math.round((t.endAt - Date.now()) / 1000));
      t.running = false; t.endAt = null;
    } else {
      if (t.remaining <= 0) t.remaining = t.initial;
      t.running = true; t.endAt = Date.now() + t.remaining * 1000;
    }
    save();
    var btn = document.querySelector('[data-timer-toggle="' + key + '"]');
    if (btn) { btn.innerHTML = ic(t.running ? 'pause' : 'play', 16); btn.setAttribute('aria-label', t.running ? '일시정지' : '시작'); }
    var el = document.querySelector('[data-timer-time="' + key + '"]');
    if (el) el.innerHTML = fmtTime(t.remaining) + '<span class="unit">남음</span>';
  }
  function resetTimer(key) {
    var bs = bsFor(CUR.bookId);
    var t = bs.timers[key];
    if (!t) { t = getTimer(bs, key, CUR.stage || 1); }
    t.remaining = t.initial; t.running = false; t.endAt = null;
    save();
    var btn = document.querySelector('[data-timer-toggle="' + key + '"]');
    if (btn) { btn.innerHTML = ic('play', 16); btn.setAttribute('aria-label', '시작'); }
    var el = document.querySelector('[data-timer-time="' + key + '"]');
    if (el) { el.innerHTML = fmtTime(t.remaining) + '<span class="unit">남음</span>'; el.classList.remove('is-urgent'); }
  }

  /* ================= 세트 준비 & AI 로그 ================= */
  function keyFor(unitIdx, stage) { return 'u' + unitIdx + '-s' + stage; }
  function blankAns() { return { value: '', selected: null, unsure: false, status: null, hintShown: false, revealed: false, _wrong: false }; }
  function ansOf(bs, key, q) {
    if (!bs.answers[key]) bs.answers[key] = {};
    if (!bs.answers[key][q.id]) bs.answers[key][q.id] = blankAns();
    return bs.answers[key][q.id];
  }
  function pushAi(bs, key, role, text) {
    if (!bs.aiLogs[key]) bs.aiLogs[key] = [];
    bs.aiLogs[key].push({ role: role, text: text });
    if (bs.aiLogs[key].length > 12) bs.aiLogs[key] = bs.aiLogs[key].slice(-12);
    if (role === 'assistant') bs.lastAi[key] = text;
  }
  function ensureCourseSet(book, bs, unitIdx, stage) {
    var units = RC.bookUnits(book);
    var unit = units[unitIdx] || units[0];
    var key = keyFor(unitIdx, stage);
    if (stage === 1) {
      if (!bs.aiLogs[key]) bs.aiLogs[key] = [];
      return { key: key, set: null, unit: unit };
    }
    var kind = stage === 2 ? 'practice' : stage === 3 ? 'more' : stage === 4 ? 'review' : 'homework';
    var weakTags = RC.weakTagsFor(book, unitIdx, bs);
    var sig = weakTags.join(',') + '|' + (bs.rounds[key] || 0);
    var existing = bs.sets[key];
    var noAnswers = !bs.answers[key] || !Object.keys(bs.answers[key]).length;
    if (existing && (existing._sig === sig || !noAnswers)) {
      return { key: key, set: existing, unit: unit };
    }
    var set = RC.generateSet(kind, book, unitIdx, {
      seed: U.hashSeed(book.id + '|' + key) + (bs.rounds[key] || 0) * 7919, weakTags: weakTags, excludeIds: bs._roundIds && bs._roundIds[key] ? bs._roundIds[key] : null
    });
    set._sig = sig;
    bs.sets[key] = set;
    if (noAnswers) bs.answers[key] = {};
    if (!bs.aiLogs[key]) bs.aiLogs[key] = [];
    return { key: key, set: set, unit: unit };
  }

  /* ================= 코스 렌더 ================= */
  function renderCourse(bookId, unitIdx, stage) {
    var book = RC.getTextbook(bookId, S.customBooks);
    if (!book) return renderNotFound();
    var units = RC.bookUnits(book);
    var bs = bsFor(bookId);
    if (unitIdx == null) unitIdx = bs.unitIdx || 0;
    if (stage == null) stage = bs.stage || 1;
    unitIdx = Math.max(0, Math.min(units.length - 1, unitIdx));
    stage = Math.max(1, Math.min(5, stage));
    bs.unitIdx = unitIdx; bs.stage = stage;
    var unit = units[unitIdx];
    var ensured = ensureCourseSet(book, bs, unitIdx, stage);
    var key = ensured.key, set = ensured.set;
    CUR = { mode: 'course', bookId: bookId, unitIdx: unitIdx, stage: stage, key: key, tab: null };
    save();

    renderTopbar({ back: true, bookTitle: book.title, unit: unit.title, title: book.title + ' · ' + unit.short + ' — Rainbow Class' });

    var html = '<div class="course">';
    html += '<div class="course-top"><div class="course-book"><h1>' + esc(book.title) + '</h1>' +
      (units.length > 1 ? '<span class="unit-select-wrap">' + ic('chevron-down', 14) + '<select class="unit-select" data-change="unit-select" aria-label="단원 선택">' + units.map(function (u, i) { return '<option value="' + i + '"' + (i === unitIdx ? ' selected' : '') + '>' + esc(u.title) + '</option>'; }).join('') + '</select></span>' : '') +
      '</div></div>';

    var stages = [[1, '진도'], [2, '문제 풀이'], [3, '더 풀기'], [4, '저번 진도 복습'], [5, '숙제']];
    html += '<nav class="stage-nav" aria-label="5단계 학습">';
    stages.forEach(function (s) {
      var st = s[0];
      var stKey = keyFor(unitIdx, st);
      var done = bs.done[stKey];
      html += '<button class="stage-tab' + (st === stage ? ' active' : '') + (done ? ' done' : '') + '" type="button" data-act="stage" data-stage="' + st + '"><span class="n">' + (st < 10 ? '0' + st : st) + '</span>' + esc(s[1]) + '<span class="stage-check">' + ic('check', 13) + '</span></button>';
    });
    html += '</nav>';

    html += '<div class="split"><aside class="left-col" id="left-col">' + leftColHTML(book, unit, bs, key, stage, set) + '</aside>';
    html += '<section class="right-col" id="right-col">' + rightColHTML(book, unit, bs, key, stage, set) + '</section></div></div>';
    document.getElementById('app').innerHTML = html;
    startTimerLoop();
    updateTTSUI();
  }

  /* ---- 왼쪽 컬럼 ---- */
  function leftColHTML(book, unit, bs, key, stage, set) {
    var html = '';
    if (stage === 1) {
      var pts = (unit.lecture && unit.lecture.points) || [];
      html += '<section class="panel lecture-card"><div class="panel-title">' + ic('book-open', 14) + ' 핵심 강의</div>' +
        '<h2>' + esc(unit.title) + '</h2>' +
        '<p class="lecture-lead">' + esc((unit.lecture && unit.lecture.lead) || unit.overview || '') + '</p>' +
        (pts.length ? '<ul class="lecture-points">' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
        (unit.lecture && unit.lecture.tip ? '<div class="lecture-tip"><b>Tip</b> — ' + esc(unit.lecture.tip) + '</div>' : '') +
        '</section>';
      html += aiPanelHTML(book, unit, bs, key, stage, set);
      return html;
    }
    html += timerCardHTML(bs, key, stage);
    if (stage === 3) {
      var weak = RC.weakList(bs).slice(0, 4);
      var tags = weak.length ? weak : RC.weakTagsFor(book, unit, bs);
      html += '<section class="panel weak-card"><div class="weak-head"><b>' + ic('target', 15) + ' 취약한 부분</b></div>' +
        '<div class="weak-chips">' + tags.map(function (t) { return '<span class="weak-chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<button class="btn btn-soft" type="button" data-act="regen" data-key="' + key + '">' + ic('refresh', 15) + ' 다시 출제</button></section>';
    }
    if (stage === 4) {
      var g4 = set ? set.groups : [];
      html += '<section class="panel"><div class="panel-title">' + ic('layers', 14) + ' 복습 구성</div><div class="comp-card-list">' +
        g4.map(function (g) { return '<div class="comp-row"><span class="k">' + esc(g.label) + '</span><span class="v">' + g.questions.length + '문제</span></div>'; }).join('') +
        '</div><div class="comp-total">총 <b>' + (set ? set.questions.length : 0) + '문제</b></div></section>';
    }
    if (stage === 5) {
      var d = bs.dday || 2;
      var due = new Date(Date.now() + d * 86400000);
      var wd = ['일', '월', '화', '수', '목', '금', '토'][due.getDay()];
      html += '<section class="panel dday-card"><div class="panel-title">' + ic('calendar', 14) + ' 디데이</div>' +
        '<div class="dday-big"><b id="dday-big">D-' + d + '</b><span>' + due.getMonth() + 1 + '월 ' + due.getDate() + '일 (' + wd + ') 마감</span></div>' +
        '<div class="dday-picks" role="group" aria-label="디데이 설정">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<button type="button" class="dday-pick' + (n === d ? ' active' : '') + '" data-act="dday" data-n="' + n + '">D-' + n + '</button>'; }).join('') + '</div>' +
        '</section>';
    }
    html += aiPanelHTML(book, unit, bs, key, stage, set);
    return html;
  }

  function aiPanelHTML(book, unit, bs, key, stage, set) {
    var logs = bs.aiLogs[key] || [];
    var suggestions = RC.askSuggestions(unit, stage);
    var hasGraded = false;
    if (set) hasGraded = set.questions.some(function (q) { var a = bs.answers[key] && bs.answers[key][q.id]; return a && a.status; });
    var label = stage === 1 ? '다 들었어요' : '다 풀었어요';
    var html = '<section class="panel ai-panel" id="ai-panel">' +
      '<div class="ai-head"><span class="ai-orb">' + ic('ai', 15) + '</span><b>AI 학습 도우미</b></div>' +
      '<div class="ai-log" id="ai-log" aria-live="polite">' + logs.slice(-6).map(function (m) { return '<div class="ai-msg ' + m.role + '">' + esc(m.text) + '</div>'; }).join('') + '</div>' +
      '<div class="ai-chips">' + suggestions.map(function (q) { return '<button class="ai-chip" type="button" data-act="ask-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' +
      '<form class="ask-form" data-form="ask">' +
      '<div class="ask-row"><input id="ask-input" name="ask" class="ask-input" placeholder="궁금한 것을 물어보세요" autocomplete="off" aria-label="AI에게 질문하기"><button class="btn btn-primary" type="submit" id="ask-btn">' + ic('plus', 15) + ' 물어보기</button></div>' +
      '</form>' +
      '<div class="ai-audio">' +
      '<button class="audio-btn" type="button" data-act="tts-replay" id="tts-replay">' + ic('volume', 14) + ' 다시 듣기</button>' +
      '<button class="audio-btn" type="button" data-act="tts-stop" id="tts-stop">' + ic('stop', 13) + ' 정지</button>' +
      '<label class="switch"><input type="checkbox" data-change="tts-auto" id="tts-auto"' + (S.settings.autoRead ? ' checked' : '') + '><span class="track"></span>자동 읽기</label>' +
      '</div>' +
      '<details class="tts-settings"><summary>음성 설정</summary><div class="tts-grid">' +
      '<div class="tts-row"><label for="tts-voice-ko">한국어</label><select id="tts-voice-ko" data-change="tts-voice-ko"></select></div>' +
      '<div class="tts-row"><label for="tts-voice-en">영어</label><select id="tts-voice-en" data-change="tts-voice-en"></select></div>' +
      '<div class="tts-row"><label for="tts-rate">속도</label><select id="tts-rate" data-change="tts-rate">' + [['0.9', '0.9× 느리게'], ['1', '1.0× 보통'], ['1.15', '1.15× 빠르게'], ['1.3', '1.3× 더 빠르게']].map(function (r) { return '<option value="' + r[0] + '"' + (String(S.settings.rate) === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' +
      '</div></details>' +
      '<button class="btn-complete' + (hasGraded ? ' is-regrade' : '') + '" id="complete-btn" type="button" data-act="complete">' + ic('check', 17) + ' ' + label + '</button>' +
      '</section>';
    return html;
  }

  /* ---- 오른쪽 컬럼: 교재 본문 ---- */
  function sectionHTML(sec, idx) {
    var kind = sec.kind;
    if (kind === 'table') {
      return '<div class="tb-sec"><div class="tb-sec-title">' + esc(sec.title || '정리 표') + '</div><div class="tb-table-wrap"><table class="tb-table"><thead><tr>' +
        (sec.head || []).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        (sec.rows || []).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div></div>';
    }
    if (kind === 'example') {
      return '<div class="tb-sec"><div class="tb-sec-title">' + esc(sec.title || '예문') + '</div><div class="tb-example-list">' +
        (sec.items || []).map(function (it) { return '<div class="tb-eg"><div class="en">' + (it.en || '') + '</div>' + (it.ko ? '<div class="ko">' + esc(it.ko) + '</div>' : '') + '</div>'; }).join('') +
        '</div></div>';
    }
    if (kind === 'point' || kind === 'caution') {
      var lab = kind === 'point' ? 'Point' : '주의';
      var icon = kind === 'point' ? 'flag' : 'alert';
      return '<div class="tb-sec"><div class="tb-callout ' + (kind === 'caution' ? 'caution' : 'point') + '"><div class="c-label">' + ic(icon, 13) + ' ' + lab + '</div><div class="c-body">' + (sec.html || '') + '</div></div></div>';
    }
    return '<div class="tb-sec"><div class="tb-sec-title">' + esc(sec.title || '개념') + '</div><div class="tb-box">' + (sec.html || '') + '</div></div>';
  }

  function rightColHTML(book, unit, bs, key, stage, set) {
    if (stage === 1) return textbookHTML(book, unit, bs, key);
    return sheetHTML(book, unit, bs, key, stage, set);
  }

  function textbookHTML(book, unit, bs, key) {
    var html = '<article class="textbook">';
    html += '<header class="tb-head"><h1>' + esc(unit.title) + '</h1><p>' + esc(unit.overview || '') + '</p></header>';
    (unit.lecture.sections || []).forEach(function (sec) { html += sectionHTML(sec, 0); });
    var blanks = unit.blanks || [];
    if (blanks.length) {
      html += '<div class="tb-sec"><div class="tb-sec-title">개념 확인 — 빈칸 채우기</div><div class="tb-blanks">';
      blanks.forEach(function (b) {
        var st = (bs.lectureBlanks && bs.lectureBlanks[b.id]) || { value: '', status: null };
        html += '<div class="blank-item' + (st.status === 'ok' ? ' ok' : st.status === 'bad' ? ' bad' : '') + '" data-blank-item="' + b.id + '">' +
          '<span class="btext">' + esc(b.before) + '</span>' +
          '<input class="inline-blank" type="text" data-input="blank" data-bid="' + b.id + '" value="' + esc(st.value) + '" aria-label="개념 확인 빈칸" autocomplete="off">' +
          '<span class="btext">' + esc(b.after) + '</span>' +
          '<button class="blank-check" type="button" data-act="blank-check" data-bid="' + b.id + '" aria-label="빈칸 확인">' + ic('check', 14) + '</button>' +
          '<div class="blank-fb" data-blank-fb="' + b.id + '">' + (st.status === 'ok' ? '좋아요! 알맞아요.' : st.status === 'bad' ? '다시 확인해 보세요 — ' + esc(b.hint || '') : '') + '</div></div>';
      });
      html += '</div></div>';
    }
    var concepts = unit.concepts || [];
    if (concepts.length) {
      html += '<div class="tb-sec"><div class="tb-sec-title">단원 핵심 개념</div><div class="tb-concepts">' +
        concepts.map(function (c) { return '<div class="tb-concept-item"><b>' + esc(c.name) + '</b><span>' + esc(c.desc) + '</span></div>'; }).join('') + '</div></div>';
    }
    html += '</article>';
    return html;
  }

  /* ---- 오른쪽 컬럼: 문제 풀이 시트 ---- */
  var STAGE_META = {
    2: { title: '문제 풀이' },
    3: { title: '더 풀기' },
    4: { title: '저번 진도 복습' },
    5: { title: '숙제' }
  };

  function sheetHTML(book, unit, bs, key, stage, set) {
    var meta = STAGE_META[stage] || STAGE_META[2];
    var qs = set.questions;
    var html = '<div class="sheet" data-sheet="' + key + '">';
    html += '<div class="sheet-head"><div class="sheet-titles"><h2>' + esc(meta.title) + ' <span style="font-weight:500;color:var(--muted);font-size:14px">· ' + esc(unit.short) + '</span></h2></div>' +
      '<div class="sheet-meta">' + ic('list', 14) + ' 총 <b>' + qs.length + '문제</b></div></div>';
    if (stage === 4 || stage === 5) {
      html += '<div class="comp-bar">' + set.groups.map(function (g) { return '<span class="comp-seg"><span class="c-n">' + g.questions.length + '</span><span class="c-l">' + esc(g.label) + '</span></span>'; }).join('') +
        '<span class="comp-seg total"><span class="c-n">' + qs.length + '</span><span class="c-l">총 문제</span></span></div>';
    }
    html += gradedSummaryHTML(bs, key, set);
    var num = 0;
    set.groups.forEach(function (g) {
      if (set.groups.length > 1) {
        html += '<div class="group-head"><span class="g-label">' + esc(g.label) + '</span><span class="g-count">' + g.questions.length + '문제</span><span class="g-rule"></span></div>';
      }
      g.questions.forEach(function (q) {
        num++;
        html += renderQCard(q, num, ansOf(bs, key, q));
      });
    });
    html += '</div>';
    return html;
  }

  function gradedSummaryHTML(bs, key, set) {
    var graded = set.questions.map(function (q) { return bs.answers[key] && bs.answers[key][q.id]; }).filter(function (a) { return a && a.status; });
    if (!graded.length) return '';
    var ok = graded.filter(function (a) { return a.status === 'correct'; }).length;
    var wrong = graded.filter(function (a) { return a.status === 'wrong'; }).length;
    var unsure = graded.filter(function (a) { return a.status === 'unsure'; }).length;
    var remain = set.questions.length - graded.length;
    var main = remain ? '아직 안 푼 문제가 ' + remain + '개 남아 있어요. 이어서 풀고 다시 채점해요.' : (wrong + unsure === 0 ? '모두 맞혔어요. 다음 단계로 넘어가도 좋아요.' : '힌트를 확인하고 틀린 문제를 다시 풀어 보세요.');
    return '<div class="graded-summary" data-graded-summary><div><div class="gs-main">' + main + '</div><div class="gs-sub">채점한 ' + graded.length + '문제 중 ' + ok + '문제 정답</div></div>' +
      '<div class="gs-stats"><span class="gs-pill ok">정답 ' + ok + '</span>' + (wrong ? '<span class="gs-pill bad">틀림 ' + wrong + '</span>' : '') + (unsure ? '<span class="gs-pill warn">모르겠어요 ' + unsure + '</span>' : '') + '</div></div>';
  }

  function choiceLabels() { return ['①', '②', '③', '④', '⑤', '⑥']; }
  function typeLabel(t) { return { choice: '객관식', blank: '빈칸', short: '단답형', essay: '서술형' }[t] || t; }

  function renderQCard(q, num, a) {
    var cls = 'q-card';
    if (a.status === 'correct') cls += ' is-correct';
    else if (a.status === 'wrong') cls += ' is-wrong';
    else if (a.status === 'unsure') cls += ' is-unsure';
    var html = '<article class="' + cls + '" data-qid="' + esc(q.id) + '" data-qnum="' + num + '">';
    html += '<div class="q-top"><span class="q-num">' + (num < 10 ? '0' : '') + num + '</span><span class="q-type">' + typeLabel(q.type) + '</span>';
    if (a.status === 'correct') html += '<span class="q-state correct">' + ic('check', 13) + '정답</span>';
    else if (a.status === 'wrong') html += '<span class="q-state wrong">' + ic('x', 13) + '힌트 확인</span>';
    else if (a.status === 'unsure') html += '<span class="q-state unsure">' + ic('help', 13) + '모르겠어요 · 힌트 확인</span>';
    html += '</div>';
    html += '<p class="q-prompt">' + q.prompt + '</p>';

    if (q.box) {
      var kindCls = ' kind-' + (q.box.kind || 'sentence');
      html += '<div class="q-box' + kindCls + '">' + (q.box.label ? '<span class="q-box-label">' + esc(q.box.label) + '</span>' : '');
      (q.box.lines || []).forEach(function (ln) { html += '<div class="q-box-line">' + ln + '</div>'; });
      html += '</div>';
    }

    if (q.type === 'choice') {
      html += '<div class="q-choices" role="group">';
      q.choices.forEach(function (c, i) {
        var cCls = 'choice';
        var picked = a.selected === i;
        if (picked) cCls += ' selected';
        if (a.revealed && i === q.answerIndex) cCls += ' is-answer';
        if (a.revealed && picked && i !== q.answerIndex) cCls += ' is-picked-wrong';
        if (!a.revealed && a.status === 'correct' && picked) cCls += ' is-answer';
        if ((a.revealed || a.status === 'correct') && i !== q.answerIndex && !picked) cCls += ' is-dim';
        html += '<button type="button" class="' + cCls + '" data-act="choice" data-qid="' + esc(q.id) + '" data-idx="' + i + '"><span class="c-num">' + choiceLabels()[i] + '</span><span class="c-text">' + c + '</span></button>';
      });
      html += '</div>';
    } else if (q.type === 'essay') {
      html += '<textarea class="q-essay" data-input="q-value" data-qid="' + esc(q.id) + '" placeholder="조건에 맞게 서술하세요" aria-label="서술형 답안">' + esc(a.value || '') + '</textarea>';
      if (q.cond && q.cond.length) {
        html += '<div class="q-cond"><div class="q-cond-title">조건</div><ul>' + q.cond.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>';
      }
    } else {
      html += '<div class="q-input-row"><input class="q-input" type="text" data-input="q-value" data-qid="' + esc(q.id) + '" value="' + esc(a.value || '') + '" placeholder="' + (q.type === 'blank' ? '빈칸에 들어갈 말을 쓰세요' : '답을 쓰세요') + '" autocomplete="off" aria-label="답안 입력"></div>';
    }

    html += '<div class="q-tools"><button type="button" class="q-unsure' + (a.unsure ? ' on' : '') + '" data-act="unsure" data-qid="' + esc(q.id) + '">' + ic('help', 14) + '모르겠어요</button>';
    if (a.status === 'wrong' || a.status === 'unsure') {
      html += '<button type="button" class="q-reveal" data-act="reveal" data-qid="' + esc(q.id) + '">' + ic('eye', 14) + (a.revealed ? '해설 숨기기' : '정답·해설 보기') + '</button>';
    }
    html += '</div>';

    if (a.status && a.status !== 'correct' && a.hintShown) {
      html += '<div class="q-hint"><div class="h-label">' + ic('flag', 12) + ' 힌트</div><div class="h-body">' + esc(q.hint || '개념을 다시 떠올려 보세요.') + '</div></div>';
    }
    if (a.revealed) {
      var ansText = '';
      if (q.type === 'choice') ansText = choiceLabels()[q.answerIndex] + ' ' + q.choices[q.answerIndex];
      else if (q.type === 'essay') ansText = '';
      else ansText = (q.accept || []).join(' / ');
      html += '<div class="q-answer"><div class="a-label">' + ic('check', 12) + ' 정답 · 해설</div>' +
        (ansText ? '<div class="a-ans">정답: ' + esc(ansText) + '</div>' : '') +
        '<div class="a-exp">' + esc(q.explanation || '') + '</div>' +
        (q.type === 'essay' && q.model ? '<div class="a-model"><b>모범 답안</b> — ' + esc(q.model) + '</div>' : '') +
        '</div>';
    }
    html += '</article>';
    return html;
  }

  /* ================= 채점 ================= */
  function gradeCurrent() {
    if (!CUR || CUR.mode !== 'course') return;
    var book = RC.getTextbook(CUR.bookId, S.customBooks);
    var bs = bsFor(CUR.bookId);
    var key = CUR.key;
    var set = bs.sets[key];
    if (!set) return;
    var res = gradeSet(book, bs, key, set.model);
    void res;
  }
  function gradeSet(book, bs, key, _unused) {
    var set = bs.sets[key];
    if (!set) return null;
    var ok = 0, wrong = 0, unsure = 0, newlyWeak = {};
    set.questions.forEach(function (q) {
      var a = ansOf(bs, key, q);
      var wasBad = (a.status === 'wrong' || a.status === 'unsure');
      var status;
      if (a.unsure) status = 'unsure';
      else status = RC.isCorrect(q, a) ? 'correct' : 'wrong';
      if (status !== 'correct') {
        ok = ok; a.hintShown = true;
        if (status === 'unsure') unsure++; else wrong++;
        if (!a._wrong) { RC.recordWeak(bs, q.tag, 1); a._wrong = true; newlyWeak[q.tag] = true; }
      } else {
        ok++;
        if (a._wrong) { RC.recordWeak(bs, q.tag, -1); a._wrong = false; }
      }
      a.status = status;
    });
    var total = set.questions.length;
    var msg = total + '문제 중 ' + ok + '문제를 맞혔어요.';
    if (wrong + unsure > 0) {
      msg += ' ' + (wrong ? '틀린 ' + wrong + '문제' : '') + (wrong && unsure ? ', ' : '') + (unsure ? '모르겠어요 ' + unsure + '문제' : '') + '는 힌트를 먼저 확인하고 다시 풀어 보세요.';
      if (Object.keys(newlyWeak).length) msg += ' 취약한 부분에 ' + Object.keys(newlyWeak).join(', ') + '을(를) 모았어요.';
    } else if (ok === total) {
      msg += ' 모두 맞혔어요! 아주 좋아요.';
    }
    pushAi(bs, key, 'assistant', msg);
    if (ok === total && key.indexOf('u') === 0 && key.indexOf('-s') > 0) {
      var parts = key.split('-s');
      bs.done['u' + parts[0].slice(1) + '-s' + parts[1]] = true;
    }
    bs.graded[key] = true;
    save();
    if (S.settings.autoRead) RC.TTS.speak(msg, S.settings);
    return { ok: ok, wrong: wrong, unsure: unsure, total: total };
  }

  /* ================= 시험대비 모드 ================= */
  function renderExam(bookId, tab) {
    var book = RC.getTextbook(bookId, S.customBooks);
    if (!book) return renderNotFound();
    var units = RC.bookUnits(book);
    var bs = bsFor(bookId);
    tab = ['range', 'mock', 'analysis'].indexOf(tab) !== -1 ? tab : 'range';
    if (!bs.examSel) bs.examSel = units.map(function (u) { return u.id; });
    bs.examSel = bs.examSel.filter(function (id) { return units.some(function (u) { return u.id === id; }); });
    if (!bs.examSel.length) bs.examSel = units.map(function (u) { return u.id; });
    CUR = { mode: 'exam', bookId: bookId, unitIdx: 0, stage: null, key: 'exam', tab: tab };

    renderTopbar({ back: true, bookTitle: book.title, unit: book.examName || '시험대비', title: book.title + ' · 시험대비 — Rainbow Class' });

    var html = '<div class="exam-wrap">';
    html += '<header class="exam-head"><div class="exam-titles"><h1>' + esc(book.examName || (book.title + ' 시험대비')) + '</h1></div></header>';
    html += '<div class="exam-tabs" role="tablist"><button class="exam-tab' + (tab === 'range' ? ' active' : '') + '" type="button" data-act="exam-tab" data-tab="range">시험 범위</button><button class="exam-tab' + (tab === 'mock' ? ' active' : '') + '" type="button" data-act="exam-tab" data-tab="mock">실전 모의평가</button><button class="exam-tab' + (tab === 'analysis' ? ' active' : '') + '" type="button" data-act="exam-tab" data-tab="analysis">서술형·오답 분석</button></div>';

    if (tab === 'range') html += examRangeHTML(book, units, bs);
    else if (tab === 'mock') html += examMockHTML(book, units, bs);
    else html += examAnalysisHTML(book, units, bs);

    html += '</div>';
    document.getElementById('app').innerHTML = html;
    startTimerLoop();
    updateTTSUI();
    window.scrollTo(0, 0);
  }

  function examRangeHTML(book, units, bs) {
    var sel = bs.examSel || [];
    var html = '<section class="range-card"><h2>시험 범위</h2><div class="unit-bundle">';
    units.forEach(function (u) {
      var on = sel.indexOf(u.id) !== -1;
      html += '<div class="unit-pick' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" tabindex="0" data-act="unit-toggle" data-unit="' + esc(u.id) + '">' +
        '<span class="up-check">' + ic('check', 13) + '</span><div class="up-body"><b>' + esc(u.title) + '</b><span>' + esc(u.overview || '') + '</span>' +
        '<div class="up-chips">' + (u.concepts || []).slice(0, 4).map(function (c) { return '<span class="tag">' + esc(String(c.name).split(' — ')[0]) + '</span>'; }).join('') + '</div></div></div>';
    });
    html += '</div><div class="range-meta"><span class="rm-item">선택한 범위 <b>' + sel.length + '단원</b></span><span class="rm-item">출제 <b>20문제</b></span><span class="rm-item">시간 <b>40분</b></span>' +
      '<button class="btn btn-primary" type="button" data-act="start-mock" data-book="' + esc(book.id) + '">' + ic('play', 15) + ' 실전 모의평가 시작</button></div></section>';
    return html;
  }

  function examMockHTML(book, units, bs) {
    if (!bs.mock || !bs.mock.set) {
      return '<section class="range-card"><h2>실전 모의평가</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-act="exam-tab" data-tab="range">시험 범위 고르기</button><button class="btn btn-primary" type="button" data-act="start-mock" data-book="' + esc(book.id) + '">' + ic('play', 15) + ' 실전 모의평가 시작</button></div></section>';
    }
    var set = bs.mock.set;
    var key = 'exam';
    var unit = units[0];
    bs.sets[key] = set;
    var html = '<div class="split"><aside class="left-col" id="left-col">' + timerCardHTML(bs, key, 6) + aiPanelHTML(book, unit, bs, key, 2, set) + '</aside>';
    html += '<section class="right-col" id="right-col"><div class="sheet">' +
      '<div class="sheet-head"><div class="sheet-titles"><h2>' + esc(book.examName || '실전 모의평가') + '</h2></div><div class="sheet-meta">' + ic('list', 14) + ' 총 <b>' + set.questions.length + '문제</b> · 40분</div></div>' +
      '<div class="comp-bar">' + set.groups.map(function (g) { return '<span class="comp-seg"><span class="c-n">' + g.questions.length + '</span><span class="c-l">' + esc(g.label) + '</span></span>'; }).join('') + '<span class="comp-seg total"><span class="c-n">' + set.questions.length + '</span><span class="c-l">총 문제</span></span></div>' +
      gradedSummaryHTML(bs, key, set) +
      (bs.mock.graded ? '<div class="mock-done"><button class="btn btn-sm btn-primary" type="button" data-act="exam-tab" data-tab="analysis">서술형·오답 분석 보기</button></div>' : '');
    var num = 0;
    set.groups.forEach(function (g) {
      html += '<div class="group-head"><span class="g-label">' + esc(g.label) + '</span><span class="g-count">' + g.questions.length + '문제</span><span class="g-rule"></span></div>';
      g.questions.forEach(function (q) { num++; html += renderQCard(q, num, ansOf(bs, key, q)); });
    });
    html += '</div></section></div>';
    return html;
  }

  function examAnalysisHTML(book, units, bs) {
    var tagMap = {};
    units.forEach(function (u) { (u.concepts || []).forEach(function (c) { tagMap[c.tag] = String(c.name).split(' — ')[0]; }); });
    var weak = RC.weakList(bs);
    var maxW = weak.length ? bs.weak[weak[0]] : 1;
    var html = '<div class="analysis-grid">';
    html += '<section class="analysis-card"><h2>취약 개념 분석</h2>';
    if (!weak.length) html += '<div class="analysis-empty">아직 기록된 취약 개념이 없어요. 문제를 풀고 [다 풀었어요]로 채점하면 여기에 모여요.</div>';
    else html += weak.map(function (t) { var w = bs.weak[t]; return '<div class="weak-bar-row"><span class="wb-label">' + esc(tagMap[t] || t) + '</span><span class="wb-track"><span class="wb-fill" style="width:' + Math.round(Math.max(8, w / maxW * 100)) + '%"></span></span><span class="wb-num">' + w + '</span></div>'; }).join('');
    html += '</section>';

    var set = bs.mock && bs.mock.set;
    var essayQs = set ? set.questions.filter(function (q) { return q.type === 'essay'; }) : [];
    html += '<section class="analysis-card"><h2>서술형 분석</h2>';
    if (!essayQs.length) html += '<div class="analysis-empty">모의평가를 풀면 서술형 답안 분석이 여기에 표시돼요. <button class="btn btn-sm" type="button" data-act="exam-tab" data-tab="range" style="margin-left:6px">시험 범위 보기</button></div>';
    else essayQs.forEach(function (q, i) {
      var a = ansOf(bs, 'exam', q);
      var miss = a.status === 'correct' ? [] : (a.value ? RC.essayMissing(q, a.value) : (q.keywords || []).map(function (g) { return g[0]; }));
      html += '<div class="review-q"><div class="rq-head"><span class="rq-num">서술형 ' + (i + 1) + '</span>' + (a.status === 'correct' ? '<span class="rq-state" style="color:var(--ok)">통과</span>' : '<span class="rq-state" style="color:var(--bad)">보완 필요</span>') + '</div>' +
        '<div class="rq-prompt">' + q.prompt + '</div>' +
        '<div class="rq-mine"><b>내 답안</b> — ' + (a.value ? esc(a.value) : '작성하지 않았어요.') + '</div>' +
        '<div class="rq-model"><b>모범 답안</b> — ' + esc(q.model || q.explanation || '') + '</div>' +
        '<div class="essay-keywords">' + (q.keywords || []).map(function (g) { var hit = miss.indexOf(g[0]) === -1; return '<span class="' + (hit ? 'kw-hit' : 'kw-miss') + '">' + (hit ? '충족 · ' : '보완 · ') + esc(g[0]) + '</span>'; }).join('') + '</div></div>';
    });
    html += '</section>';

    var wrongQs = set ? set.questions.filter(function (q) { var a = bs.answers && bs.answers.exam && bs.answers.exam[q.id]; return a && a.status && a.status !== 'correct'; }) : [];
    html += '<section class="analysis-card" style="grid-column:1/-1"><h2>오답 분석</h2>';
    if (!set) html += '<div class="analysis-empty">아직 모의평가 기록이 없어요. [실전 모의평가] 탭에서 먼저 풀어 보세요.</div>';
    else if (!wrongQs.length) html += '<div class="analysis-empty">모든 문제를 맞혔거나 아직 채점하지 않았어요. [실전 모의평가]에서 [다 풀었어요]를 눌러 채점해요.</div>';
    else wrongQs.forEach(function (q) {
      var a = ansOf(bs, 'exam', q);
      var ansText = q.type === 'choice' ? choiceLabels()[q.answerIndex] + ' ' + q.choices[q.answerIndex] : q.type === 'essay' ? '' : (q.accept || []).join(' / ');
      html += '<div class="review-q"><div class="rq-head"><span class="rq-num">' + typeLabel(q.type) + '</span><span class="rq-state" style="color:' + (a.status === 'unsure' ? 'var(--warn)' : 'var(--bad)') + '">' + (a.status === 'unsure' ? '모르겠어요' : '오답') + '</span></div>' +
        '<div class="rq-prompt">' + q.prompt + '</div>' +
        '<div class="rq-mine"><b>힌트</b> — ' + esc(q.hint || '') + '</div>' +
        '<div class="rq-model"><b>정답' + (ansText ? ' ' + esc(ansText) : '') + '</b> — ' + esc(q.explanation || '') + (q.type === 'essay' && q.model ? ' / 모범 답안: ' + esc(q.model) : '') + '</div></div>';
    });
    html += '</section></div>';
    return html;
  }

  function startMock(bookId) {
    var book = RC.getTextbook(bookId, S.customBooks);
    if (!book) return;
    var bs = bsFor(bookId);
    var units = RC.bookUnits(book).filter(function (u) { return (bs.examSel || []).indexOf(u.id) !== -1; });
    if (!units.length) units = RC.bookUnits(book);
    var selPool = units.map(function (u) { return u.id; }).join(',');
    var prev = bs.mock;
    if (prev && prev.selPool === selPool) {
      // 이미 이 범위로 시작한 모의평가가 있으면 그대로 이어서 진행
      go('#/exam/' + encodeURIComponent(bookId) + '/mock');
      return;
    }
    var set = RC.generateSet('exam', book, 0, { seed: U.hashSeed(book.id + '|mock|' + selPool), allUnits: true, weakTags: RC.weakTagsFor(book, 0, bs) });
    bs.mock = { set: set, selPool: selPool, graded: false, answers: {} };
    bs.answers.exam = {};
    bs.timers.exam = { remaining: 2400, initial: 2400, running: false, endAt: null };
    bs.aiLogs.exam = [];
    bs.lastAi.exam = '';
    bs.sets.exam = set;
    save();
    go('#/exam/' + encodeURIComponent(bookId) + '/mock');
  }

  function gradeExam() {
    if (!CUR || CUR.mode !== 'exam') return;
    var book = RC.getTextbook(CUR.bookId, S.customBooks);
    var bs = bsFor(CUR.bookId);
    if (!bs.mock || !bs.mock.set) return;
    bs.sets.exam = bs.mock.set;
    var res = gradeSet(book, bs, 'exam', null);
    bs.mock.graded = true;
    save();
    void res;
    renderExam(CUR.bookId, 'mock');
  }

  /* ================= TTS UI ================= */
  function updateTTSUI() {
    var status = document.getElementById('tts-status');
    if (status) {
      if (!RC.TTS.supported) status.textContent = 'TTS 미지원';
      else {
        var n = RC.TTS.koVoices().length;
        status.textContent = n ? '음성 ' + n + '개 준비됨' : '브라우저 기본 음성';
      }
    }
    var replay = document.getElementById('tts-replay');
    if (replay) {
      var hasLast = CUR && CUR.mode === 'course' ? !!(bsFor(CUR.bookId).lastAi[CUR.key]) : !!(CUR && bsFor(CUR.bookId).lastAi.exam);
      replay.disabled = !hasLast || !RC.TTS.supported;
    }
    var koSel = document.getElementById('tts-voice-ko');
    var enSel = document.getElementById('tts-voice-en');
    if (koSel) fillVoiceSelect(koSel, RC.TTS.koVoices(), S.settings.voiceKo, '한국어 음성 없음 · 기본 음성');
    if (enSel) fillVoiceSelect(enSel, RC.TTS.enVoices(), S.settings.voiceEn, '영어 음성 없음 · 기본 음성');
  }
  function fillVoiceSelect(sel, voices, current, emptyLabel) {
    if (!voices.length) {
      sel.innerHTML = '<option value="">' + esc(emptyLabel) + '</option>';
      sel.disabled = true;
      return;
    }
    sel.disabled = false;
    var sorted = voices.slice().sort(function (a, b) { return RC.TTS.qualityScore(b) - RC.TTS.qualityScore(a); });
    var html = '<option value="">자동 선택 (고품질 우선)</option>' + sorted.map(function (v) { return '<option value="' + esc(v.name) + '"' + (v.name === current ? ' selected' : '') + '>' + esc(v.name) + ' · ' + esc(v.lang) + '</option>'; }).join('');
    var keep = sel.innerHTML;
    sel.innerHTML = html;
    if (sel.value !== (current || '')) sel.value = current && sorted.some(function (v) { return v.name === current; }) ? current : '';
    void keep;
  }
  RC.TTS.onChange(function () { updateTTSUI(); });

  function speakLast() {
    if (!CUR) return;
    var bs = bsFor(CUR.bookId);
    var text = bs.lastAi && bs.lastAi[CUR.key];
    if (!text) return;
    RC.TTS.speak(text, S.settings);
    updateTTSUI();
  }

  /* ================= 이벤트 핸들러 ================= */
  function currentUnit() {
    if (!CUR) return null;
    var book = RC.getTextbook(CUR.bookId, S.customBooks);
    if (!book) return null;
    var units = RC.bookUnits(book);
    return units[CUR.unitIdx] || units[0];
  }
  function currentSet() {
    if (!CUR) return null;
    var bs = bsFor(CUR.bookId);
    return bs.sets[CUR.key] || (bs.mock && bs.mock.set) || null;
  }
  function refreshAll() {
    if (!CUR) return;
    if (CUR.mode === 'course') renderCourse(CUR.bookId, CUR.unitIdx, CUR.stage);
    else renderExam(CUR.bookId, CUR.tab);
  }
  function refreshRight() {
    if (!CUR || CUR.mode !== 'course') return;
    var book = RC.getTextbook(CUR.bookId, S.customBooks);
    var bs = bsFor(CUR.bookId);
    var unit = currentUnit();
    var set = bs.sets[CUR.key];
    var el = document.getElementById('right-col');
    if (el) el.innerHTML = rightColHTML(book, unit, bs, CUR.key, CUR.stage, set);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    var bs, book, unit, set, key, qid, a;

    if (act === 'nav') { e.preventDefault(); go(t.getAttribute('data-href') || '#/class'); return; }
    if (act === 'auth-logout') {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      writeLocal();
      if (window.LKAuth) window.LKAuth.signOut();
      return;
    }
    if (act === 'gate-resend') { GATE.sent = false; GATE.msg = ''; GATE.kind = ''; GATE.busy = false; renderGate(parseRoute()); return; }
    if (act === 'gate-google') { if (window.LKAuth) window.LKAuth.google(location.hash || '#/class'); return; }

    /* 소개 페이지 — 과목·교육과정 탭, 교재 캐러셀, 학습 흐름 탭 */
    if (act === 'land-subject') {
      var lsSubj = t.getAttribute('data-subject');
      if (!lsSubj || lsSubj === VIEW.land.subject) return;
      VIEW.land.subject = lsSubj;
      renderLandingSeries();
      return;
    }
    if (act === 'land-cur') {
      var lsCur = t.getAttribute('data-curriculum') === 'hs' ? 'hs' : 'ms';
      if (lsCur === VIEW.land.curriculum) return;
      VIEW.land.curriculum = lsCur;
      renderLandingSeries();
      return;
    }
    if (act === 'car-prev' || act === 'car-next') {
      var cm = landCarMetrics();
      if (!cm) return;
      landCarGo(landCarPage(cm) + (act === 'car-next' ? 1 : -1));
      return;
    }
    if (act === 'car-dot') { landCarGo(parseInt(t.getAttribute('data-page'), 10) || 0); return; }
    if (act === 'land-mode') {
      var lsMode = t.getAttribute('data-mode') === 'exam' ? 'exam' : 'regular';
      if (lsMode === VIEW.land.modeTab) return;
      VIEW.land.modeTab = lsMode;
      renderLandingFlow();
      return;
    }

    if (act === 'open-book') {
      book = RC.getTextbook(t.getAttribute('data-book'), S.customBooks);
      if (!book) return;
      if (book.mode === 'exam') go('#/exam/' + encodeURIComponent(book.id));
      else go('#/course/' + encodeURIComponent(book.id) + '/0/1');
      return;
    }
    if (act === 'remove-book') { VIEW.confirmRemove = t.getAttribute('data-book'); renderLibraryList(); return; }
    if (act === 'cancel-remove') { VIEW.confirmRemove = null; renderLibraryList(); return; }
    if (act === 'confirm-remove') {
      var id = t.getAttribute('data-book');
      S.customBooks = S.customBooks.filter(function (b) { return b.id !== id; });
      delete S.books[id];
      VIEW.confirmRemove = null;
      save();
      renderLibrary();
      return;
    }
    if (act === 'subject') {
      VIEW.lib.subject = t.getAttribute('data-subject');
      document.querySelectorAll('.subject-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-subject') === VIEW.lib.subject); });
      renderLibraryList();
      return;
    }
    if (act === 'curriculum') {
      VIEW.lib.curriculum = t.getAttribute('data-curriculum') || 'all';
      document.querySelectorAll('.cur-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-curriculum') === VIEW.lib.curriculum); });
      renderLibraryList();
      return;
    }

    /* 교재 만들기 */
    if (act === 'create-curriculum') {
      var cc = VIEW.create || (VIEW.create = defaultCreate());
      cc.curriculum = t.getAttribute('data-curriculum') === 'hs' ? 'hs' : 'ms';
      cc.grade = defaultGrade(cc);
      cc.badge = '';
      renderCreate();
      return;
    }
    if (act === 'create-subject') {
      var c = VIEW.create || (VIEW.create = defaultCreate());
      c.subjectId = t.getAttribute('data-subject');
      c.grade = defaultGrade(c);
      var types = cardTypes(c.subjectId);
      c.cardType = types[0].id;
      c.title = types[0].title;
      c.badge = '';
      renderCreate();
      return;
    }
    if (act === 'create-type') {
      var c2 = VIEW.create;
      var prevType = findCardType(c2.subjectId, c2.cardType);
      c2.cardType = t.getAttribute('data-type');
      var newType = findCardType(c2.subjectId, c2.cardType);
      if (!c2.title || c2.title === prevType.title) c2.title = newType.title;
      c2.badge = '';
      renderCreate();
      return;
    }

    /* 코스 */
    if (act === 'stage') {
      if (!CUR || CUR.mode !== 'course') return;
      go('#/course/' + encodeURIComponent(CUR.bookId) + '/' + CUR.unitIdx + '/' + t.getAttribute('data-stage'));
      return;
    }
    if (act === 'timer-toggle') { toggleTimer(t.getAttribute('data-key')); return; }
    if (act === 'timer-reset') { resetTimer(t.getAttribute('data-key')); return; }

    if (act === 'dday') {
      if (!CUR) return;
      bs = bsFor(CUR.bookId);
      bs.dday = parseInt(t.getAttribute('data-n'), 10) || 2;
      save();
      var d = bs.dday;
      var due = new Date(Date.now() + d * 86400000);
      var wd = ['일', '월', '화', '수', '목', '금', '토'][due.getDay()];
      var big = document.getElementById('dday-big');
      if (big) big.textContent = 'D-' + d;
      var dueSpan = t.closest('.dday-card') && t.closest('.dday-card').querySelector('.dday-big span');
      if (dueSpan) dueSpan.textContent = (due.getMonth() + 1) + '월 ' + due.getDate() + '일 (' + wd + ') 마감';
      t.closest('.dday-picks').querySelectorAll('.dday-pick').forEach(function (b) { b.classList.toggle('active', b === t); });
      return;
    }

    if (act === 'blank-check') {
      if (!CUR || CUR.mode !== 'course') return;
      bs = bsFor(CUR.bookId);
      unit = currentUnit();
      var bid = t.getAttribute('data-bid');
      var b = (unit.blanks || []).filter(function (x) { return x.id === bid; })[0];
      if (!b) return;
      var st = (bs.lectureBlanks[bid] = bs.lectureBlanks[bid] || { value: '', status: null });
      var ok = b.answers.some(function (ans) { return RC.norm(ans) === RC.norm(st.value); });
      st.status = ok ? 'ok' : 'bad';
      save();
      var item = document.querySelector('[data-blank-item="' + bid + '"]');
      if (item) {
        item.classList.toggle('ok', ok);
        item.classList.toggle('bad', !ok);
        var fb = item.querySelector('[data-blank-fb]');
        if (fb) fb.textContent = ok ? '좋아요! 알맞아요.' : '다시 확인해 보세요 — ' + (b.hint || '');
      }
      return;
    }

    if (act === 'ask-chip') {
      var askInput = document.getElementById('ask-input');
      if (askInput) { askInput.value = t.getAttribute('data-q'); }
      handleAsk(t.getAttribute('data-q'));
      return;
    }

    if (act === 'tts-replay') { speakLast(); return; }
    if (act === 'tts-stop') { RC.TTS.stop(); return; }

    if (act === 'choice') {
      if (!CUR) return;
      bs = bsFor(CUR.bookId);
      qid = t.getAttribute('data-qid');
      key = CUR.key;
      set = currentSet();
      if (!set) return;
      var q = set.questions.filter(function (x) { return x.id === qid; })[0];
      if (!q) return;
      a = ansOf(bs, key, q);
      a.selected = parseInt(t.getAttribute('data-idx'), 10);
      save();
      var card = t.closest('.q-card');
      if (card) card.querySelectorAll('.choice').forEach(function (b) { b.classList.toggle('selected', b === t); });
      return;
    }

    if (act === 'unsure') {
      if (!CUR) return;
      bs = bsFor(CUR.bookId);
      qid = t.getAttribute('data-qid');
      set = currentSet();
      if (!set) return;
      var q2 = set.questions.filter(function (x) { return x.id === qid; })[0];
      if (!q2) return;
      a = ansOf(bs, CUR.key, q2);
      a.unsure = !a.unsure;
      save();
      t.classList.toggle('on', a.unsure);
      return;
    }

    if (act === 'reveal') {
      if (!CUR) return;
      bs = bsFor(CUR.bookId);
      qid = t.getAttribute('data-qid');
      set = currentSet();
      if (!set) return;
      var q3 = set.questions.filter(function (x) { return x.id === qid; })[0];
      if (!q3) return;
      a = ansOf(bs, CUR.key, q3);
      a.revealed = !a.revealed;
      save();
      if (CUR.mode === 'course') refreshRight();
      else renderExam(CUR.bookId, 'mock');
      return;
    }

    if (act === 'complete') {
      if (!CUR) return;
      if (CUR.mode === 'exam') { gradeExam(); return; }
      bs = bsFor(CUR.bookId);
      if (CUR.stage === 1) {
        unit = currentUnit();
        bs.lectureDone[CUR.key] = true;
        bs.done[CUR.key] = true;
        var blanksTotal = (unit.blanks || []).length;
        var filled = (unit.blanks || []).filter(function (b) { return bs.lectureBlanks[b.id] && bs.lectureBlanks[b.id].status === 'ok'; }).length;
        var msg1 = '강의를 다 들었어요! 개념 확인 빈칸은 ' + blanksTotal + '개 중 ' + filled + '개를 맞혔어요.';
        pushAi(bs, CUR.key, 'assistant', msg1);
        save();
        if (S.settings.autoRead) RC.TTS.speak(msg1, S.settings);
        refreshAll();
        return;
      }
      var res = gradeSet(RC.getTextbook(CUR.bookId, S.customBooks), bs, CUR.key, null);
      void res;
      refreshAll();
      return;
    }

    if (act === 'regen') {
      if (!CUR || CUR.mode !== 'course') return;
      bs = bsFor(CUR.bookId);
      key = CUR.key;
      bs._roundIds = bs._roundIds || {};
      bs._roundIds[key] = RC.idsOf(bs.sets[key]);
      bs.rounds[key] = (bs.rounds[key] || 0) + 1;
      delete bs.sets[key];
      delete bs.answers[key];
      bs.graded[key] = false;
      ensureCourseSet(RC.getTextbook(CUR.bookId, S.customBooks), bs, CUR.unitIdx, CUR.stage);
      pushAi(bs, key, 'assistant', '취약한 부분을 새 문제로 다시 출제했어요.');
      save();
      refreshAll();
      if (S.settings.autoRead) RC.TTS.speak(bs.lastAi[key], S.settings);
      return;
    }

    /* 시험대비 */
    if (act === 'exam-tab') {
      if (!CUR) return;
      go('#/exam/' + encodeURIComponent(CUR.bookId) + '/' + t.getAttribute('data-tab'));
      return;
    }
    if (act === 'unit-toggle') {
      if (!CUR || CUR.mode !== 'exam') return;
      bs = bsFor(CUR.bookId);
      var uid = t.getAttribute('data-unit');
      var idx = bs.examSel.indexOf(uid);
      if (idx !== -1) { if (bs.examSel.length > 1) bs.examSel.splice(idx, 1); }
      else bs.examSel.push(uid);
      save();
      renderExam(CUR.bookId, 'range');
      return;
    }
    if (act === 'start-mock') {
      startMock(t.getAttribute('data-book') || (CUR && CUR.bookId));
      return;
    }
  });

  /* 입력/변경 위임 */
  document.addEventListener('input', function (e) {
    var t = e.target;
    var kind = t.getAttribute('data-input');
    if (!kind) return;
    if (kind === 'lib-search') {
      VIEW.lib.q = t.value;
      renderLibraryList();
      return;
    }
    if (kind === 'create-field') {
      if (!VIEW.create) VIEW.create = defaultCreate();
      VIEW.create[t.getAttribute('data-field')] = t.value;
      refreshCreatePreview();
      return;
    }
    if (kind === 'q-value') {
      if (!CUR) return;
      var bs = bsFor(CUR.bookId);
      var qid = t.getAttribute('data-qid');
      var set = currentSet();
      if (!set) return;
      var q = set.questions.filter(function (x) { return x.id === qid; })[0];
      if (!q) return;
      var a = ansOf(bs, CUR.key, q);
      a.value = t.value;
      save();
      return;
    }
    if (kind === 'blank') {
      if (!CUR) return;
      var bs2 = bsFor(CUR.bookId);
      var bid = t.getAttribute('data-bid');
      if (!bs2.lectureBlanks[bid]) bs2.lectureBlanks[bid] = { value: '', status: null };
      bs2.lectureBlanks[bid].value = t.value;
      bs2.lectureBlanks[bid].status = null;
      var item = t.closest('.blank-item');
      if (item) { item.classList.remove('ok', 'bad'); var fb = item.querySelector('[data-blank-fb]'); if (fb) fb.textContent = ''; }
      save();
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    var kind = t.getAttribute('data-change');
    if (!kind) return;
    if (kind === 'create-field') {
      if (!VIEW.create) VIEW.create = defaultCreate();
      VIEW.create[t.getAttribute('data-field')] = t.value;
      refreshCreatePreview();
      return;
    }
    if (kind === 'unit-select') {
      if (!CUR || CUR.mode !== 'course') return;
      go('#/course/' + encodeURIComponent(CUR.bookId) + '/' + t.value + '/1');
      return;
    }
    if (kind === 'tts-auto') {
      S.settings.autoRead = !!t.checked;
      save();
      if (t.checked) { /* 필요하면 다음 응답부터 자동 읽기 */ }
      return;
    }
    if (kind === 'tts-voice-ko') { S.settings.voiceKo = t.value; save(); return; }
    if (kind === 'tts-voice-en') { S.settings.voiceEn = t.value; save(); return; }
    if (kind === 'tts-rate') { S.settings.rate = t.value; save(); return; }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.getAttribute) return;
    var name = f.getAttribute('data-form');
    if (name === 'ask') {
      e.preventDefault();
      var input = f.querySelector('input[name="ask"]');
      var text = input ? input.value.trim() : '';
      if (!text) { if (input) input.focus(); return; }
      if (input) input.value = '';
      handleAsk(text);
      return;
    }
    if (name === 'create') {
      e.preventDefault();
      submitCreate();
    }
  });

  function handleAsk(text) {
    if (!CUR) return;
    var book = RC.getTextbook(CUR.bookId, S.customBooks);
    var bs = bsFor(CUR.bookId);
    var unit = currentUnit();
    var set = currentSet();
    var key = CUR.key;
    pushAi(bs, key, 'user', text);
    var reply = RC.ask(text, { book: book, unit: unit, set: set, stage: CUR.stage || 2 });
    pushAi(bs, key, 'assistant', reply.text);
    save();
    var log = document.getElementById('ai-log');
    if (log) {
      log.innerHTML = (bs.aiLogs[key] || []).slice(-6).map(function (m) { return '<div class="ai-msg ' + m.role + '">' + esc(m.text) + '</div>'; }).join('');
      log.scrollTop = log.scrollHeight;
    }
    if (S.settings.autoRead) RC.TTS.speak(reply.text, S.settings);
    updateTTSUI();
  }

  /* ================= 시작 ================= */
  RC.TTS.init();
  window.addEventListener('lkauth:change', function (e) {
    var d = (e && e.detail) || {};
    if (d.signedIn && d.user) {
      if (!AUTH.user || AUTH.user.id !== d.user.id || !AUTH.ready) enterUser(d.user);
      else { AUTH.user = d.user; if (AUTH.ready) renderRoute(); }
    } else if (AUTH.user) {
      leaveUser();
    } else if (AUTH.ready) {
      renderRoute();
    }
  });
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('resize', function () {
    if (parseRoute().name !== 'landing') return;
    clearTimeout(LAND_CAR.resize);
    LAND_CAR.resize = setTimeout(function () {
      if (parseRoute().name !== 'landing') return;
      LAND_CAR.pending = -1;
      var m = landCarMetrics();
      if (m) m.track.scrollLeft = 0;
      syncLandingCar(true);
    }, 150);
  });
  window.addEventListener('beforeunload', function () {
    try { var uid = currentUid(); if (uid) localStorage.setItem(stateKey(uid), JSON.stringify(S)); } catch (e) {}
  });
  if (!location.hash) location.replace('#/');
  /* LK ID 세션 복원·OAuth 토큰 해시 처리 후 첫 화면을 그린다. */
  var bootP = (window.LKAuth ? window.LKAuth.init() : Promise.resolve({ signedIn: false }));
  bootP.then(function (info) {
    AUTH.ready = true;
    if (info && info.signedIn && info.user) {
      AUTH.user = info.user;
      S = loadStateFor(info.user.id);
    } else {
      AUTH.user = null; S = defaultState();
    }
    renderRoute();
    if (info && info.signedIn && info.user) scheduleSync(0);
  }).catch(function () {
    AUTH.ready = true; AUTH.user = null; S = defaultState(); renderRoute();
  });
})();
