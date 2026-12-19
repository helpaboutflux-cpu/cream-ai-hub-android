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
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-5.1A8 8 0 1 1 21 12z"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  function ic(name, size) {
    var s = size || 16;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ================= 상태 저장 ================= */
  var STORE_KEY = 'rainbow-class-v1';
  function defaultState() {
    return { settings: { autoRead: true, voiceKo: '', voiceEn: '', rate: '1' }, customBooks: [], books: {} };
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      var p = JSON.parse(raw);
      var d = defaultState();
      return {
        settings: Object.assign(d.settings, p.settings || {}),
        customBooks: Array.isArray(p.customBooks) ? p.customBooks : [],
        books: p.books && typeof p.books === 'object' ? p.books : {}
      };
    } catch (e) { return defaultState(); }
  }
  var S = loadState();
  var saveTimer = null;
  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* 저장 공간 부족 등 무시 */ }
    }, 80);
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
    lib: { subject: 'all', q: '' },
    confirmRemove: null,
    create: null
  };
  var CUR = null; // { mode:'course'|'exam', bookId, unitIdx, stage, key, tab }
  var timerInterval = null;

  /* ================= 공용 렌더 ================= */
  function subjectName(id) { return RC.subjectById(id).name; }

  function coverArt(kind) {
    var svgOpen = '<svg class="book-art" viewBox="0 0 400 305" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">';
    var A = {
      'curve-right': '<path d="M236 0 C250 92 316 126 400 128 L400 0 Z" fill="rgba(30,58,95,.09)" stroke="none"/><path d="M236 0 C250 92 316 126 400 128"/><path d="M0 236 C96 252 168 236 252 305 L0 305 Z" fill="rgba(30,58,95,.06)" stroke="none"/><path d="M0 236 C96 252 168 236 252 305"/>',
      'curve-swoop': '<path d="M252 0 C262 112 322 210 400 262 L400 0 Z" fill="rgba(30,58,95,.08)" stroke="none"/><path d="M252 0 C262 112 322 210 400 262"/><path d="M0 252 C70 214 128 262 198 305 L0 305 Z" fill="rgba(30,58,95,.07)" stroke="none"/><path d="M0 252 C70 214 128 262 198 305"/>',
      'voca': '<path d="M0 268 C120 250 260 282 400 262 L400 305 L0 305 Z" fill="rgba(30,58,95,.07)" stroke="none"/><path d="M0 268 C120 250 260 282 400 262"/>',
      'curve-arc': '<path d="M226 0 C306 70 368 152 400 305 L400 0 Z" fill="rgba(30,58,95,.08)" stroke="none"/><path d="M226 0 C306 70 368 152 400 305"/><path d="M0 0 L0 84 C68 56 132 54 196 78 L196 0 Z" fill="rgba(30,58,95,.06)" stroke="none"/><path d="M0 84 C68 56 132 54 196 78"/>',
      'curve-step': '<path d="M300 0 L304 120 L214 192 L244 305 L400 305 L400 0 Z" fill="rgba(30,58,95,.08)" stroke="none"/><path d="M300 0 L304 120 L214 192 L244 305"/><path d="M0 28 L96 28"/>',
      'school-curve': '<path d="M0 0 C186 8 296 98 318 305 L0 305 Z" fill="rgba(30,58,95,.08)" stroke="none"/><path d="M0 0 C186 8 296 98 318 305"/><circle cx="322" cy="214" r="42" fill="rgba(255,255,255,.55)"/><circle cx="322" cy="214" r="42"/>',
      'circle-arc': '<path d="M0 305 C118 204 208 122 302 0 L0 0 Z" fill="rgba(30,58,95,.07)" stroke="none"/><path d="M0 305 C118 204 208 122 302 0"/>',
      'circle-grid': '<path d="M232 0 L400 0 L400 305 L176 305 Z" fill="rgba(30,58,95,.05)" stroke="none"/><path d="M232 0 L176 305 M298 0 L242 305 M364 0 L308 305 M206 102 L382 102 M190 202 L400 202"/>',
      'circle-graph': '<path d="M0 305 L400 305 M34 0 L34 305"/> <path d="M34 262 L140 230 L236 166 L400 58" stroke-width="1.6"/><circle cx="140" cy="230" r="4.5" fill="currentColor" stroke="none"/><circle cx="236" cy="166" r="4.5" fill="currentColor" stroke="none"/><path d="M34 305 L400 305 M34 0 L34 305" stroke-width="1"/>',
      'circle-rings': '<circle cx="340" cy="52" r="36" fill="rgba(30,58,95,.05)"/><circle cx="340" cy="52" r="36"/><circle cx="340" cy="52" r="70"/><circle cx="340" cy="52" r="104"/>',
      'school-circle': '<circle cx="318" cy="150" r="128" fill="rgba(30,58,95,.05)"/><circle cx="318" cy="150" r="128"/><path d="M0 0 C150 20 244 108 262 305" stroke-width="1.5"/>'
    };
    return svgOpen + (A[kind] || A['curve-right']) + '</svg>';
  }

  function toneFor(book) {
    var map = {
      'curve-right': 'tone-paper', 'curve-swoop': 'tone-cream', 'voca': 'tone-mist', 'curve-arc': 'tone-paper', 'curve-step': 'tone-mist', 'school-curve': 'tone-cream',
      'circle-arc': 'tone-paper', 'circle-grid': 'tone-mist', 'circle-graph': 'tone-cream', 'circle-rings': 'tone-paper', 'school-circle': 'tone-mist'
    };
    return map[book.cover] || 'tone-paper';
  }
  function coverIcon(book) {
    var map = { 'curve-right': 'edit', 'curve-swoop': 'book-open', 'voca': 'book-open', 'curve-arc': 'edit', 'curve-step': 'clipboard', 'school-curve': 'building', 'circle-arc': 'book-open', 'circle-grid': 'layers', 'circle-graph': 'target', 'circle-rings': 'chart', 'school-circle': 'building' };
    return map[book.cover] || 'book';
  }
  function badgeHTML(book) {
    var kind = book.badgeKind || 'pill';
    var text = book.badge || '';
    if (kind === 'circle') {
      var parts = String(text).split(' ').filter(Boolean);
      if (parts.length === 1 && parts[0].length > 5) { /* 한 덩어리 */ }
      return '<span class="cover-badge badge-circle">' + parts.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</span>';
    }
    return '<span class="cover-badge badge-' + esc(kind) + '">' + esc(text) + '</span>';
  }
  function coverInner(book) {
    var isVoca = book.cover === 'voca';
    if (isVoca) {
      return '<span class="book-cover ' + toneFor(book) + '">' + coverArt(book.cover) +
        '<span class="cover-badge badge-' + esc(book.badgeKind || 'pill') + '">' + esc(book.badge || '') + '</span>' +
        '<span class="cover-icon">' + ic(coverIcon(book), 17) + '</span>' +
        '<span class="cover-voca"><span class="voca-my">My</span><span class="voca-big"><i>VO</i><span class="voca-slash">/</span><i>CA</i></span></span>' +
        '<span class="cover-mark right">rainbow class</span></span>';
    }
    var titleHTML;
    if (book.subject === 'english') {
      titleHTML = String(book.title).split(' ').map(function (w) { return '<span class="line">' + esc(w) + '</span>'; }).join('');
    } else {
      titleHTML = '<span class="line">' + esc(book.title) + '</span>';
    }
    return '<span class="book-cover ' + toneFor(book) + '">' + coverArt(book.cover) +
      badgeHTML(book) +
      '<span class="cover-icon">' + ic(coverIcon(book), 17) + '</span>' +
      '<span class="cover-title">' + titleHTML + '</span>' +
      (book.subtitle ? '<span class="cover-sub">' + esc(book.subtitle) + '</span>' : '') +
      '<span class="cover-mark' + (book.subject === 'english' && book.cover !== 'curve-step' ? ' right' : '') + '">rainbow class</span>' +
      '</span>';
  }
  RC.coverInner = coverInner;

  function bookItemHTML(book) {
    var units = RC.bookUnits(book);
    var meta = book.mode === 'exam'
      ? '<span class="mode-exam">시험대비 모드</span>'
      : '<span>5단계 정규진도</span>';
    var html = '<div class="book-item' + (book.custom ? ' book-custom' : '') + '" data-book-item="' + esc(book.id) + '">';
    html += '<button class="book-card" type="button" data-act="open-book" data-book="' + esc(book.id) + '" aria-label="' + esc(book.title) + ' 교재 열기">' + coverInner(book) + '</button>';
    html += '<div class="book-meta"><b>' + esc(subjectName(book.subject)) + '</b><span class="dot">·</span><span>' + units.length + '단원</span><span class="dot">·</span>' + meta + '</div>';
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
    if (!h || h === '/') return { name: 'library' };
    var p = h.split('/').filter(Boolean);
    if (p[0] === 'create') return { name: 'create' };
    if (p[0] === 'course') return { name: 'course', bookId: decodeURIComponent(p[1] || ''), unitIdx: p[2] != null ? parseInt(p[2], 10) || 0 : null, stage: p[3] != null ? parseInt(p[3], 10) || 1 : null };
    if (p[0] === 'exam') return { name: 'exam', bookId: decodeURIComponent(p[1] || ''), tab: p[2] || 'range' };
    return { name: 'library' };
  }
  function go(hash) { location.hash = hash; }
  function renderRoute() {
    var r = parseRoute();
    stopTimerIfLeaving(r);
    window.scrollTo(0, 0);
    if (r.name === 'library') renderLibrary();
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

  /* ================= 상단 바 ================= */
  function renderTopbar(ctx) {
    var el = document.getElementById('topbar');
    var html = '<div class="topbar-inner">';
    if (ctx && ctx.back) {
      html += '<button class="topbar-back" type="button" data-act="nav" data-href="#/">' + ic('arrow-left', 16) + '교재 목록</button>';
      html += '<a class="brand" href="#/" aria-label="Rainbow Class 홈"><span class="brand-mark">' + ic('book-open', 17) + '</span><span class="brand-name">Rainbow Class</span></a>';
      if (ctx.bookTitle) html += '<div class="topbar-ctx"><span class="ctx-sep">/</span><span class="ctx-book">' + esc(ctx.bookTitle || '') + '</span>' + (ctx.unit ? '<span class="ctx-sep">·</span><span class="ctx-unit">' + esc(ctx.unit) + '</span>' : '') + '</div>';
    } else {
      html += '<a class="brand" href="#/" aria-label="Rainbow Class 홈"><span class="brand-mark">' + ic('book-open', 17) + '</span><span class="brand-name">Rainbow Class</span><span class="brand-sub">Study</span></a>';
    }
    html += '<div class="topbar-actions">';
    if (ctx && ctx.action) html += ctx.action;
    else if (!(ctx && ctx.hideCreate)) html += '<a class="btn btn-soft btn-sm" href="#/create">' + ic('plus', 14) + '교재 만들기</a>';
    html += '</div></div>';
    el.innerHTML = html;
    document.title = ctx && ctx.title ? ctx.title : 'Rainbow Class — 5단계 학습 교재';
  }

  function renderNotFound() {
    renderTopbar({ title: '찾을 수 없음' });
    document.getElementById('app').innerHTML = '<div class="lib-empty" style="margin-top:40px">교재를 찾을 수 없어요. <button class="btn btn-sm" data-act="nav" data-href="#/" style="margin-left:8px">교재 목록으로</button></div>';
  }

  /* ================= 라이브러리 ================= */
  function allBooks() { return S.customBooks.concat(RC.TEXTBOOKS); }
  function renderLibrary() {
    CUR = null;
    var total = RC.TEXTBOOKS.length;
    renderTopbar({ title: 'Rainbow Class — 5단계 학습 교재' });
    var subjects = RC.SUBJECTS;
    var html = '<section class="hero">' +
      '<div><p class="eyebrow">Rainbow Class · Study Library</p>' +
      '<h1>교재를 고르고,<br><em>5단계</em>로 익히는 공부</h1>' +
      '<p class="hero-lead">영어·수학·역사·사회·과학 교재를 진도 → 문제 풀이 → 더 풀기 → 저번 진도 복습 → 숙제 순서로 꾸준히 익혀요. 필요하면 과목과 단원을 골라 나만의 교재도 직접 만듭니다.</p></div>' +
      '<div class="hero-side">' +
      '<div class="hero-fact"><b>' + total + '</b><span>기본 교재<br>5개 과목 시리즈</span></div>' +
      '<div class="hero-fact"><b>5</b><span>단계 정규진도<br>진도부터 숙제까지</span></div>' +
      '<div class="hero-fact"><b>' + S.customBooks.length + '</b><span>내가 만든<br>자체 교재</span></div>' +
      '</div></section>';

    html += '<div class="lib-toolbar">' +
      '<div class="subject-tabs" role="tablist" aria-label="과목 선택">' +
      '<button class="subject-tab' + (VIEW.lib.subject === 'all' ? ' active' : '') + '" type="button" data-act="subject" data-subject="all">전체<small>All</small></button>' +
      subjects.map(function (s) { return '<button class="subject-tab' + (VIEW.lib.subject === s.id ? ' active' : '') + '" type="button" data-act="subject" data-subject="' + s.id + '">' + esc(s.name) + '<small>' + esc(s.en) + '</small></button>'; }).join('') +
      '</div>' +
      '<div class="lib-search">' + ic('search', 16) + '<input id="lib-search" type="search" placeholder="교재 · 단원 검색" aria-label="교재 검색" data-input="lib-search" value="' + esc(VIEW.lib.q) + '"></div>' +
      '<a class="btn btn-primary" href="#/create">' + ic('plus', 15) + '교재 만들기</a>' +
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
    var html = '';
    var my = S.customBooks.filter(function (b) {
      if (VIEW.lib.subject !== 'all' && b.subject !== VIEW.lib.subject) return false;
      if (!q) return true;
      return (b.title + ' ' + subjectName(b.subject) + ' ' + (b.desc || '')).toLowerCase().indexOf(q) !== -1;
    });
    if (S.customBooks.length) {
      html += '<section class="lib-section" id="my-books"><div class="lib-section-head"><h2>내가 만든 교재</h2><span class="en">My Books</span><span class="count">' + my.length + '권</span></div>';
      html += my.length ? '<div class="book-grid">' + my.map(bookItemHTML).join('') + '</div>' : '<div class="lib-empty">조건에 맞는 내 교재가 없어요.</div>';
      html += '</section>';
    }
    var groups = VIEW.lib.subject === 'all' ? RC.SUBJECTS : RC.SUBJECTS.filter(function (s) { return s.id === VIEW.lib.subject; });
    groups.forEach(function (sub) {
      var books = RC.TEXTBOOKS.filter(function (b) {
        if (b.subject !== sub.id) return false;
        if (!q) return true;
        var unitTitles = RC.bookUnits(b).map(function (u) { return u.title + ' ' + u.overview; }).join(' ');
        return (b.title + ' ' + b.badge + ' ' + (b.subtitle || '') + ' ' + (b.desc || '') + ' ' + unitTitles).toLowerCase().indexOf(q) !== -1;
      });
      if (!books.length && q) return;
      html += '<section class="lib-section"><div class="lib-section-head"><h2>' + esc(sub.name) + ' 교재</h2><span class="en">' + esc(sub.en) + '</span><span class="count">' + books.length + '권 · ' + esc(sub.tagline) + '</span></div>';
      html += books.length ? '<div class="book-grid">' + books.map(bookItemHTML).join('') + '</div>' : '<div class="lib-empty">이 과목에는 기본 교재가 없어요.</div>';
      html += '</section>';
    });
    if (q && !html) html = '<div class="lib-empty" style="margin-top:20px">“' + esc(VIEW.lib.q) + '” 검색 결과가 없어요. 다른 단어로 찾아보거나 교재를 직접 만들어 보세요.</div>';
    if (!q && VIEW.lib.subject === 'all' && !S.customBooks.length) { /* nothing */ }
    el.innerHTML = html;
  }

  /* ================= 교재 만들기 ================= */
  function defaultCreate() {
    return { subjectId: 'english', cardType: 'grammar', title: 'My Grammar', grade: '중3', term: '2학기', unit: '', keywords: '', memo: '', badge: '' };
  }
  function cardTypes(subjectId) { return RC.CARD_TYPES[subjectId] || []; }
  function findCardType(subjectId, id) { var t = cardTypes(subjectId).filter(function (c) { return c.id === id; })[0]; return t || cardTypes(subjectId)[0]; }

  function renderCreate() {
    CUR = null;
    if (!VIEW.create) VIEW.create = defaultCreate();
    var c = VIEW.create;
    var types = cardTypes(c.subjectId);
    var type = findCardType(c.subjectId, c.cardType);
    renderTopbar({ back: true, title: '교재 만들기 — Rainbow Class', action: '<a class="btn btn-sm" href="#/">교재 목록</a>' });
    var previewBook = {
      id: 'preview', custom: true, subject: c.subjectId, title: c.title || type.title,
      badge: computeBadge(c), badgeKind: type.badgeKind || 'pill', cover: type.cover,
      subtitle: type.subtitle || '', mode: type.mode || 'regular',
      units: [c.unit || 'unit']
    };
    var html = '<div class="create-wrap">' +
      '<div class="create-head"><div><p class="eyebrow">New Textbook</p><h1>교재 만들기</h1><p>과목과 단원을 고르고 핵심 개념을 적으면 개념 본문과 문제가 담긴 나만의 교재가 만들어져요.</p></div></div>' +
      '<div class="create-grid"><form class="form-card" data-form="create" novalidate>' +
      '<div class="field"><span class="field-label">과목</span><div class="pick-grid">' +
      RC.SUBJECTS.map(function (s) { return '<button type="button" class="pick' + (c.subjectId === s.id ? ' active' : '') + '" data-act="create-subject" data-subject="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="field"><span class="field-label">교재 유형 <small>표지와 학습 모드가 정해져요</small></span><div class="type-grid">' +
      types.map(function (t) {
        var badge = t.badgeKind === 'circle' ? RC.defaultBadge(c.subjectId, t.id) : (t.badge || RC.defaultBadge(c.subjectId, t.id));
        return '<button type="button" class="type-pick' + (type.id === t.id ? ' active' : '') + '" data-act="create-type" data-type="' + t.id + '"><b>' + esc(t.title) + '</b><span>' + esc(t.mode === 'exam' ? '시험대비 전용 모드' : '5단계 정규진도') + (badge ? ' · ' + esc(badge) : '') + '</span></button>';
      }).join('') +
      '</div></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="f-grade">학년</label><select id="f-grade" data-change="create-field" data-field="grade">' + ['중1', '중2', '중3', '고1', '고2'].map(function (g) { return '<option' + (c.grade === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="f-term">학기</label><select id="f-term" data-change="create-field" data-field="term">' + ['1학기', '2학기'].map(function (g) { return '<option' + (c.term === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="f-title">교재 이름</label><input id="f-title" type="text" data-input="create-field" data-field="title" value="' + esc(c.title) + '" placeholder="' + esc(type.title) + '"></div>' +
      '<div class="field"><label for="f-badge">배지 문구 <small>비우면 자동</small></label><input id="f-badge" type="text" data-input="create-field" data-field="badge" value="' + esc(c.badge) + '" placeholder="' + esc(computeBadge(c)) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="f-unit">단원 제목</label><input id="f-unit" type="text" data-input="create-field" data-field="unit" value="' + esc(c.unit) + '" placeholder="예: 관계대명사, 이차방정식, 헌법과 기본권"></div>' +
      '<div class="field"><label for="f-keywords">핵심 개념 <small>쉼표(,)로 구분 · 최대 8개</small></label><input id="f-keywords" type="text" data-input="create-field" data-field="keywords" value="' + esc(c.keywords) + '" placeholder="예: that, which, who, whom"></div>' +
      '<div class="field"><label for="f-memo">핵심 정리 문장 <small>선택 · 한 줄에 하나씩 “개념 - 설명”</small></label><textarea id="f-memo" data-input="create-field" data-field="memo" placeholder="예: that - 사람과 사물 모두를 이끄는 관계대명사">' + esc(c.memo) + '</textarea></div>' +
      '<div id="create-error" class="form-error hidden"></div>' +
      '<div class="form-actions"><button class="btn btn-primary" type="submit" id="create-submit">' + ic('check', 16) + '교재 만들기</button><a class="btn btn-ghost" href="#/">취소</a></div>' +
      '</form>' +
      '<aside class="preview-col"><span class="preview-label">표지 미리보기</span><div class="preview-card" id="create-preview">' +
      '<button class="book-card" type="button" tabindex="-1" aria-hidden="true" style="pointer-events:none">' + coverInner(previewBook) + '</button>' +
      '</div><div class="preview-note"><b>' + (type.mode === 'exam' ? '시험대비 교재' : '5단계 정규진도 교재') + '</b>로 만들어져요. ' + esc(type.desc || '') + '<br>만든 교재는 <b>내가 만든 교재</b>에 저장되고, 5단계 학습과 AI 문제 생성이 바로 열려요.</div></aside>' +
      '</div></div>';
    document.getElementById('app').innerHTML = html;
    window.scrollTo(0, 0);
  }

  function computeBadge(c) {
    if (c.badge && c.badge.trim()) return c.badge.trim();
    var type = findCardType(c.subjectId, c.cardType);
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
    var previewBook = { id: 'preview', custom: true, subject: c.subjectId, title: c.title || type.title, badge: computeBadge(c), badgeKind: type.badgeKind || 'pill', cover: type.cover, subtitle: type.subtitle || '', mode: type.mode || 'regular', units: ['unit'] };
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
      subjectId: c.subjectId, cardType: c.cardType, title: (c.title || '').trim() || type.title,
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
      if (!bs.aiLogs[key]) pushAi(bs, key, 'assistant', '「' + unit.title + '」 단원이에요. 왼쪽 핵심 강의를 먼저 보고, 오른쪽 교재 본문의 개념 확인 빈칸을 채워 보세요. 다 들었으면 [다 들었어요]를 눌러요.');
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
    if (!bs.aiLogs[key]) {
      var welcome = {
        2: '교재 문제 ' + set.questions.length + '개예요. 풀면서 정답은 보이지 않아요. 다 푼 뒤 [다 풀었어요]를 누르면 한 번에 채점돼요.',
        3: '이전 오답에서 모은 취약한 부분(' + weakTags.join(', ') + ')을 중심으로 다시 출제했어요. [다시 출제할 수 있어요]로 새 문제를 받을 수도 있어요.',
        4: '저번 진도 5 · 취약한 부분 7 · 고난도 3, 총 15문제 복습이에요. 다 풀고 [다 풀었어요]로 채점해요.',
        5: '숙제는 진도 문제 10 · 취약한 부분 15 · 고난도 3 · 서술형 2, 총 30문제예요. 디데이를 정하고 [다 풀었어요]로 한 번에 채점해요.'
      }[stage] || '';
      pushAi(bs, key, 'assistant', welcome);
    }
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
    html += '<div class="course-top"><div class="course-book"><h1>' + esc(book.title) + '</h1><span class="badge-pill ' + (book.badgeKind === 'circle' ? 'circle' : '') + '">' + esc(book.badge) + '</span>' +
      (units.length > 1 ? '<span class="unit-select-wrap">' + ic('chevron-down', 14) + '<select class="unit-select" data-change="unit-select" aria-label="단원 선택">' + units.map(function (u, i) { return '<option value="' + i + '"' + (i === unitIdx ? ' selected' : '') + '>' + esc(u.title) + '</option>'; }).join('') + '</select></span>' : '') +
      '</div><div class="course-tools"><span class="course-note">' + esc(book.mode === 'exam' ? '시험대비 교재' : '5단계 정규진도') + '</span></div></div>';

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
      html += '<section class="panel lecture-card"><div class="panel-title">' + ic('book-open', 14) + ' 진도 · 핵심 강의</div>' +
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
      var usingDefault = !weak.length;
      var tags = weak.length ? weak : RC.weakTagsFor(book, unit, bs);
      html += '<section class="panel weak-card"><div class="weak-head"><b>' + ic('target', 15) + ' 취약한 부분</b><span class="weak-tag">오답 자동 집계</span></div>' +
        '<div class="weak-chips">' + tags.map(function (t) { return '<span class="weak-chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<p class="weak-note">' + (usingDefault ? '아직 오답 기록이 없어 이번 단원의 핵심 개념으로 먼저 출제했어요. 문제를 틀리거나 ‘모르겠어요’를 체크하면 취약한 부분에 자동으로 모여요.' : '이전 문제에서 틀렸거나 ‘모르겠어요’로 표시한 개념을 모았어요. 이 개념을 중심으로 다시 출제해요.') + '</p>' +
        '<button class="btn btn-soft" type="button" data-act="regen" data-key="' + key + '">' + ic('refresh', 15) + ' 다시 출제할 수 있어요</button></section>';
    }
    if (stage === 4) {
      var g4 = set ? set.groups : [];
      html += '<section class="panel"><div class="panel-title">' + ic('layers', 14) + ' 복습 구성</div><div class="comp-card-list">' +
        g4.map(function (g) { return '<div class="comp-row"><span class="k">' + esc(g.label) + '</span><span class="v">' + g.questions.length + '문제</span></div>'; }).join('') +
        '</div><div class="comp-total">총 <b>' + (set ? set.questions.length : 0) + '문제</b> · 저번 진도와 취약한 부분을 함께 확인해요.</div></section>';
    }
    if (stage === 5) {
      var d = bs.dday || 2;
      var due = new Date(Date.now() + d * 86400000);
      var wd = ['일', '월', '화', '수', '목', '금', '토'][due.getDay()];
      html += '<section class="panel dday-card"><div class="panel-title">' + ic('calendar', 14) + ' 디데이 <span class="spacer">숙제 마감까지</span></div>' +
        '<div class="dday-big"><b id="dday-big">D-' + d + '</b><span>' + due.getMonth() + 1 + '월 ' + due.getDate() + '일 (' + wd + ') 마감</span></div>' +
        '<div class="dday-picks" role="group" aria-label="디데이 설정">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<button type="button" class="dday-pick' + (n === d ? ' active' : '') + '" data-act="dday" data-n="' + n + '">D-' + n + '</button>'; }).join('') + '</div>' +
        '</section>';
      html += '<section class="panel homework-guide"><div class="panel-title">' + ic('clipboard', 14) + ' 숙제에 관한 안내</div><ul class="guide-list">' +
        '<li>총 30문제 — 진도 문제 10 · 취약한 부분 15 · 고난도 3 · 서술형 2</li>' +
        '<li>풀 때는 정답이 보이지 않아요. 다 푼 뒤 [다 풀었어요]를 누르면 한 번에 채점돼요.</li>' +
        '<li>틀린 문제와 ‘모르겠어요’ 문제는 힌트부터 확인하고 다시 풀어요.</li>' +
        '<li>디데이를 넘기지 않도록 오늘 정한 분량을 이어서 풀어요.</li>' +
        '</ul></section>';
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
    var ttsStatus = !RC.TTS.supported ? 'TTS 미지원' : (RC.TTS.koVoices().length ? '음성 ' + RC.TTS.koVoices().length + '개' : '기본 음성');
    var html = '<section class="panel ai-panel" id="ai-panel">' +
      '<div class="ai-head"><span class="ai-orb">' + ic('ai', 15) + '</span><b>AI 학습 도우미</b><span class="ai-status" id="tts-status">' + esc(ttsStatus) + '</span></div>' +
      '<div class="ai-log" id="ai-log" aria-live="polite">' + logs.slice(-6).map(function (m) { return '<div class="ai-msg ' + m.role + '">' + esc(m.text) + '</div>'; }).join('') + '</div>' +
      '<div class="ai-chips">' + suggestions.map(function (q) { return '<button class="ai-chip" type="button" data-act="ask-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' +
      '<form class="ask-form" data-form="ask">' +
      '<label class="ask-label" for="ask-input">Ask</label>' +
      '<div class="ask-row"><input id="ask-input" name="ask" class="ask-input" placeholder="궁금한 것을 물어보세요" autocomplete="off" aria-label="AI에게 질문하기"><button class="btn btn-primary" type="submit" id="ask-btn">' + ic('plus', 15) + ' 물어보기</button></div>' +
      '</form>' +
      '<div class="ai-audio">' +
      '<button class="audio-btn" type="button" data-act="tts-replay" id="tts-replay">' + ic('volume', 14) + ' 다시 듣기</button>' +
      '<button class="audio-btn" type="button" data-act="tts-stop" id="tts-stop">' + ic('stop', 13) + ' 정지</button>' +
      '<label class="switch"><input type="checkbox" data-change="tts-auto" id="tts-auto"' + (S.settings.autoRead ? ' checked' : '') + '><span class="track"></span>자동 읽기</label>' +
      '</div>' +
      '<details class="tts-settings"><summary>음성 설정 · 한국어 · 영어 음성 선택</summary><div class="tts-grid">' +
      '<div class="tts-row"><label for="tts-voice-ko">한국어</label><select id="tts-voice-ko" data-change="tts-voice-ko"></select></div>' +
      '<div class="tts-row"><label for="tts-voice-en">영어</label><select id="tts-voice-en" data-change="tts-voice-en"></select></div>' +
      '<div class="tts-row"><label for="tts-rate">속도</label><select id="tts-rate" data-change="tts-rate">' + [['0.9', '0.9× 느리게'], ['1', '1.0× 보통'], ['1.15', '1.15× 빠르게'], ['1.3', '1.3× 더 빠르게']].map(function (r) { return '<option value="' + r[0] + '"' + (String(S.settings.rate) === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' +
      '</div></details>' +
      '<button class="btn-complete' + (hasGraded ? ' is-regrade' : '') + '" id="complete-btn" type="button" data-act="complete">' + ic('check', 17) + ' ' + label + '</button>' +
      '<div class="complete-note">' + (stage === 1 ? '본문 빈칸을 확인한 뒤 눌러요' : '다 푼 뒤 한 번에 채점돼요') + '</div>' +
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
    html += '<header class="tb-head"><span class="eyebrow">' + ic('book-open', 13) + ' ' + esc(book.title) + ' · 교재 본문</span><h1>' + esc(unit.title) + '</h1><p>' + esc(unit.overview || '') + '</p></header>';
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
    2: { eyebrow: 'STEP 02 · 문제 풀이', title: '문제 풀이', sub: '교재 문제', note: '교재에 실린 문제를 풀어요.' },
    3: { eyebrow: 'STEP 03 · 더 풀기', title: '더 풀기', sub: 'AI로 문제 생성', note: '취약한 부분을 다시 출제한 맞춤 문제예요.' },
    4: { eyebrow: 'STEP 04 · 저번 진도 복습', title: '저번 진도 복습', sub: '복습 15문제', note: '저번 진도와 취약한 부분, 고난도를 합쳐 복습해요.' },
    5: { eyebrow: 'STEP 05 · 숙제', title: '숙제', sub: '숙제 30문제', note: '진도 문제와 취약한 부분, 고난도, 서술형을 모두 담았어요.' }
  };

  function sheetHTML(book, unit, bs, key, stage, set) {
    var meta = STAGE_META[stage] || STAGE_META[2];
    var qs = set.questions;
    var html = '<div class="sheet" data-sheet="' + key + '">';
    html += '<div class="sheet-head"><div class="sheet-titles"><span class="eyebrow">' + esc(meta.eyebrow) + '</span><h2>' + esc(meta.title) + ' <span style="font-weight:500;color:var(--muted);font-size:14px">· ' + esc(unit.short) + '</span></h2></div>' +
      '<div class="sheet-meta">' + ic('list', 14) + ' 총 <b>' + qs.length + '문제</b> · 수동 실시간 채점</div></div>';
    if (stage === 4 || stage === 5) {
      html += '<div class="comp-bar">' + set.groups.map(function (g) { return '<span class="comp-seg"><span class="c-n">' + g.questions.length + '</span><span class="c-l">' + esc(g.label) + '</span></span>'; }).join('') +
        '<span class="comp-seg total"><span class="c-n">' + qs.length + '</span><span class="c-l">총 문제</span></span></div>';
    }
    html += '<div class="sheet-note">' + ic('help', 15) + '<span>풀 때는 정오답이 보이지 않아요. 다 푼 뒤 왼쪽 AI 패널의 <b>[다 풀었어요]</b>를 누르면 한 번에 채점돼요. 틀린 문제와 <b>모르겠어요</b>로 표시한 문제는 <b>힌트부터</b> 보고 다시 풀어요.</span></div>';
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
      html += '<div class="q-hint"><div class="h-label">' + ic('flag', 12) + ' 힌트</div><div class="h-body">' + esc(q.hint || '개념을 다시 떠올려 보세요.') + (a.revealed ? '' : '<span class="h-retry">힌트를 보고 다시 풀어 보세요. 다시 푼 뒤 [다 풀었어요]를 누르면 다시 채점돼요.</span>') + '</div></div>';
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
    html += '<header class="exam-head"><div class="exam-titles"><span class="eyebrow">Exam Prep · 학교 시험대비</span><h1>' + esc(book.examName || (book.title + ' 시험대비')) + '</h1><p>' + esc(book.desc || '') + '</p></div>' +
      '<div class="exam-badges"><span class="chip chip-navy">' + esc(book.badge) + '</span>' + (book.subtitle ? '<span class="chip">' + esc(book.subtitle.replace(/^-\s*/, '')) + '</span>' : '') + '<span class="chip">' + units.length + '단원 묶음</span></div></header>';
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
    var html = '<section class="range-card"><h2>시험 범위 단원 묶음</h2><p>학교 시험 범위에 들어가는 단원을 고르고, 실전 모의평가로 점검해요. 선택한 단원에서 20문제가 출제돼요.</p><div class="unit-bundle">';
    units.forEach(function (u) {
      var on = sel.indexOf(u.id) !== -1;
      html += '<div class="unit-pick' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" tabindex="0" data-act="unit-toggle" data-unit="' + esc(u.id) + '">' +
        '<span class="up-check">' + ic('check', 13) + '</span><div class="up-body"><b>' + esc(u.title) + '</b><span>' + esc(u.overview || '') + '</span>' +
        '<div class="up-chips">' + (u.concepts || []).slice(0, 4).map(function (c) { return '<span class="tag">' + esc(String(c.name).split(' — ')[0]) + '</span>'; }).join('') + '</div></div></div>';
    });
    html += '</div><div class="range-meta"><span class="rm-item">선택한 범위 <b>' + sel.length + '단원</b></span><span class="rm-item">출제 문항 <b>20문제</b> (객관식·빈칸 12 · 단답 2 · 고난도 4 · 서술형 2)</span><span class="rm-item">시험 시간 <b>40분</b></span>' +
      '<button class="btn btn-primary" type="button" data-act="start-mock" data-book="' + esc(book.id) + '">' + ic('play', 15) + ' 이 범위로 실전 모의평가 시작</button></div></section>';
    return html;
  }

  function examMockHTML(book, units, bs) {
    if (!bs.mock || !bs.mock.set) {
      return '<section class="range-card"><h2>실전 모의평가를 준비해요</h2><p>먼저 시험 범위를 고르고 모의평가를 시작하세요.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-act="exam-tab" data-tab="range">시험 범위 고르기</button><button class="btn btn-primary" type="button" data-act="start-mock" data-book="' + esc(book.id) + '">' + ic('play', 15) + ' 실전 모의평가 시작</button></div></section>';
    }
    var set = bs.mock.set;
    var key = 'exam';
    var unit = units[0];
    bs.sets[key] = set;
    var html = '<div class="split"><aside class="left-col" id="left-col">' + timerCardHTML(bs, key, 6) + aiPanelHTML(book, unit, bs, key, 2, set) + '</aside>';
    html += '<section class="right-col" id="right-col"><div class="sheet">' +
      '<div class="sheet-head"><div class="sheet-titles"><span class="eyebrow">Mock Exam · 실전 모의평가</span><h2>' + esc(book.examName || '실전 모의평가') + '</h2></div><div class="sheet-meta">' + ic('list', 14) + ' 총 <b>' + set.questions.length + '문제</b> · 40분</div></div>' +
      '<div class="comp-bar">' + set.groups.map(function (g) { return '<span class="comp-seg"><span class="c-n">' + g.questions.length + '</span><span class="c-l">' + esc(g.label) + '</span></span>'; }).join('') + '<span class="comp-seg total"><span class="c-n">' + set.questions.length + '</span><span class="c-l">총 문제</span></span></div>' +
      '<div class="sheet-note">' + ic('help', 15) + '<span>실전처럼 시간을 재고 풀어요. 다 푼 뒤 왼쪽 <b>[다 풀었어요]</b>를 누르면 한 번에 채점되고, 틀린 문제는 <b>힌트부터</b> 확인한 뒤 다시 풀 수 있어요.</span></div>' +
      gradedSummaryHTML(bs, key, set) +
      (bs.mock.graded ? '<div class="sheet-note" style="background:var(--navy-soft)"><span><b>채점이 끝났어요.</b> 서술형 답안과 오답 분석은 [서술형·오답 분석] 탭에서 확인할 수 있어요. <button class="btn btn-sm btn-primary" type="button" data-act="exam-tab" data-tab="analysis" style="margin-left:6px">서술형·오답 분석 보기</button></span></div>' : '');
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
    html += '<section class="analysis-card"><h2>취약 개념 분석</h2><p class="sub">이 교재의 문제에서 틀렸거나 ‘모르겠어요’로 표시한 개념을 자동으로 모은 결과예요.</p>';
    if (!weak.length) html += '<div class="analysis-empty">아직 기록된 취약 개념이 없어요. 문제를 풀고 [다 풀었어요]로 채점하면 여기에 모여요.</div>';
    else html += weak.map(function (t) { var w = bs.weak[t]; return '<div class="weak-bar-row"><span class="wb-label">' + esc(tagMap[t] || t) + '</span><span class="wb-track"><span class="wb-fill" style="width:' + Math.round(Math.max(8, w / maxW * 100)) + '%"></span></span><span class="wb-num">' + w + '</span></div>'; }).join('');
    html += '</section>';

    var set = bs.mock && bs.mock.set;
    var essayQs = set ? set.questions.filter(function (q) { return q.type === 'essay'; }) : [];
    html += '<section class="analysis-card"><h2>서술형 분석</h2><p class="sub">모의평가 서술형 답안을 모범 답안과 비교하고, 필수 키워드 충족 여부를 확인해요.</p>';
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
    html += '<section class="analysis-card" style="grid-column:1/-1"><h2>오답 분석</h2><p class="sub">모의평가에서 틀렸거나 ‘모르겠어요’로 표시한 문제의 힌트와 정답·해설을 다시 확인해요.</p>';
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
    bs.aiLogs.exam = [{ role: 'assistant', text: '실전 모의평가예요. 40분 안에 20문제를 풀어 보세요. 다 풀고 [다 풀었어요]를 누르면 한 번에 채점돼요.' }];
    bs.lastAi.exam = bs.aiLogs.exam[0].text;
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

    if (act === 'nav') { e.preventDefault(); go(t.getAttribute('data-href') || '#/'); return; }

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

    /* 교재 만들기 */
    if (act === 'create-subject') {
      var c = VIEW.create;
      c.subjectId = t.getAttribute('data-subject');
      c.grade = c.subjectId === 'math' ? '고1' : '중3';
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
        var msg1 = '강의를 다 들었어요! 개념 확인 빈칸은 ' + blanksTotal + '개 중 ' + filled + '개를 맞혔어요. 이제 [2. 문제 풀이]에서 실제 문제로 확인해 보세요.';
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
      pushAi(bs, key, 'assistant', '취약한 부분을 새 문제로 다시 출제했어요. 이번에도 다 풀고 [다 풀었어요]를 누르면 채점돼요.');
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
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('beforeunload', function () {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {}
  });
  if (!location.hash) location.replace('#/');
  else renderRoute();
})();
