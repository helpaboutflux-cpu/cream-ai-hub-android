/* Velo Developer Portal — screens.
   Overview stats, APK registration & editing, developer pages, web → APK,
   and the account panel. All data goes through VP (velo-portal-core.js). */
(function () {
  'use strict';

  var state = {
    tab: 'overview',
    account: null,
    admin: false,
    catalog: null,
    reg: null,
    regAt: '',
    stats: null,
    statsAt: 0,
    statsError: '',
    loadError: '',
    editing: '',
    editingDev: '',
    draft: null,
    confirmDelete: '',
    buildOpen: false,
    busy: false
  };

  var mainEl = document.getElementById('vpMain');
  var topEl = document.getElementById('topRight');
  var toastEl = document.getElementById('vpToast');
  var toastTimer = null;

  /* Velo Flow — uniform 1.75px line icons */
  var ICONS = {
    overview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    apps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M4 10h16M10 10v10"/></svg>',
    developers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    web2apk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m8 11 4 4 4-4"/><path d="M5 19.5h14"/></svg>',
    account: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9"/><circle cx="15" cy="7.5" r="2.2"/><circle cx="9" cy="16.5" r="2.2"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5 5.4 4h13.2L20 8.5"/><path d="M4 8.5h16v10.7a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19.2z"/><path d="M9.5 21v-6h5v6"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.2v4.6h-4.6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    catalog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h16M4 12h16M4 17.5h10"/></svg>',
    stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5h16"/><path d="M7 19.5v-6M12 19.5V7M17 19.5v-9"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 12.4l4.8 4.8L19.4 7"/></svg>'
  };
  function ic(name) { return ICONS[name] || (window.VP && VP.ic ? VP.ic(name) : ''); }
  function emptyHTML(iconName, title, body) {
    return '<div class="empty"><span class="empty-ic" aria-hidden="true">' + ic(iconName || 'inbox') + '</span>' +
      '<div><strong>' + esc(title) + '</strong>' + (body ? '<p>' + esc(body) + '</p>' : '') + '</div></div>';
  }

  /* Velo Flow — Water Flow (640ms) card/tile continuity between renders */
  var FLOW_EASE = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
  var FLOW_MS = 380;
  function reducedMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function flowNodes() {
    var out = [];
    var cards = mainEl.querySelectorAll('.app-card[id]');
    var tiles = mainEl.querySelectorAll('.tile');
    var secs = mainEl.querySelectorAll('.vp-sec');
    Array.prototype.forEach.call(cards, function (el) { out.push({ key: 'c:' + el.id, el: el }); });
    Array.prototype.forEach.call(tiles, function (el, i) { out.push({ key: 't:' + i + ':' + ((el.querySelector('.k') || {}).textContent || ''), el: el }); });
    Array.prototype.forEach.call(secs, function (el, i) { out.push({ key: 's:' + i + ':' + ((el.querySelector('h2') || {}).textContent || ''), el: el }); });
    return out;
  }
  function snapFlow() {
    var map = {};
    flowNodes().forEach(function (n) { map[n.key] = n.el.getBoundingClientRect(); });
    return map;
  }
  function playFlow(prev) {
    if (!prev || reducedMotion()) return;
    flowNodes().forEach(function (n) {
      var a = prev[n.key]; if (!a) return;
      var b = n.el.getBoundingClientRect();
      var dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      try {
        n.el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }],
          { duration: FLOW_MS, easing: FLOW_EASE });
      } catch (e) { /* ignore */ }
    });
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function esc(v) { return VP.esc(v); }
  function num(n) { return VP.num(n); }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */

  async function boot() {
    try {
      await VP.ready();
    } catch (e) {
      mainEl.innerHTML = gateHTML('연결을 확인하지 못했어요', '잠시 뒤 새로고침해 주세요.', '', 'inbox');
      return;
    }
    state.account = await VP.account();
    if (!state.account) { renderGate(); return; }
    await loadAll();
    render();
  }

  async function loadAll() {
    state.loadError = '';
    try {
      state.catalog = await VP.loadCatalog();
    } catch (e) {
      state.loadError = '스토어 카탈로그를 불러오지 못했어요.';
    }
    try {
      var got = await VP.loadRegistry();
      state.reg = got.reg;
      state.regAt = got.at;
      if (state.catalog) {
        var before = JSON.stringify(state.reg.apps.map(function (a) { return a.id; })) + JSON.stringify(Object.keys(state.reg.developers));
        VP.seed(state.reg, state.catalog);
        var after = JSON.stringify(state.reg.apps.map(function (a) { return a.id; })) + JSON.stringify(Object.keys(state.reg.developers));
        if (got.fresh || before !== after) {
          await saveRegistry(state.reg, '카탈로그에서 처음 불러옴');
        }
      }
    } catch (e) {
      state.reg = null;
      state.loadError = '내 앱 목록을 불러오지 못했어요.';
    }
    try {
      state.admin = await VP.isAdmin();
    } catch (e) { state.admin = false; }
    try {
      state.stats = VP.summarize(await VP.loadStats(), 7);
      state.statsAt = Date.now();
    } catch (e) {
      state.stats = null;
      state.statsError = '통계를 불러오지 못했어요.';
    }
    VP.beacon('developer-portal', 'view');
  }

  async function saveRegistry(reg, note, who) {
    if (!state.account) return false;
    if (note) VP.pushLog(reg, 'save', '', note, state.account.name);
    try {
      await VP.putRegistry(reg, state.account.id);
      state.regAt = reg.updatedAt;
      return true;
    } catch (e) {
      toast('저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
      return false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* gate                                                                */
  /* ------------------------------------------------------------------ */

  function gateHTML(title, body, actionHTML, iconName) {
    return '<div class="center-card">' +
      '<span class="center-ic" aria-hidden="true">' + ic(iconName || 'inbox') + '</span>' +
      '<h1>' + esc(title) + '</h1>' +
      '<p>' + body + '</p>' +
      '<div class="acts">' + (actionHTML || '') + '</div>' +
    '</div>';
  }

  /* ---------- Velo Developer Portal — 소개(랜딩) 페이지 (비로그인) ---------- */
  var LP_FEATURES = [
    { ic: 'apps', no: '01', t: 'APK 등록과 버전 배포',
      d: '패키지 이름 · 버전 이름 · 버전 코드 · 릴리스 노트 · 스크린샷을 등록하고 게시 상태를 게시 중 · 검토 대기 · 비공개로 관리합니다. 게시한 앱은 같은 LK 계정의 Velo Store에 바로 반영됩니다.',
      pts: ['APK · 웹앱 두 가지 유형', '스크린샷 최대 6장 · 아이콘 주소', 'Velo Store 카탈로그와 동기화'] },
    { ic: 'developers', no: '02', t: '개발자 브랜드 페이지',
      d: '스토어에서 앱 상세의 개발자 이름을 누르면 열리는 페이지입니다. 배너 톤과 모노그램, 한 줄 소개, 시작 연도, 소개 문구를 정합니다.',
      pts: ['바이올렛 · 잉크 · 에메랄드 등 6가지 톤', '모노그램 1~2글자', '앱 목록과 함께 스토어에 노출'] },
    { ic: 'web2apk', no: '03', t: '웹 → APK 변환 스튜디오',
      d: '웹 주소와 앱 이름, 패키지 이름을 넣고 권한과 아이콘 색을 고르면 WebView 셸 사양을 만들고 빌드 요청으로 남깁니다. 같은 흐름이 Soft Hub Web to APK로 이어집니다.',
      pts: ['카메라 · 위치 · 알림 · 파일 · 저장 권한 선택', '셸 사양 미리보기 · 복사', '빌드 요청 기록 최대 8건'] },
    { ic: 'stats', no: '04', t: '기기별 설치 · 업데이트 통계',
      d: '조회, 설치 시작, 다운로드 완료, 오늘 숫자를 한 화면에서 봅니다. 최근 7일 막대 차트와 앱별 표로 어느 앱이 얼마나 읽혔는지 확인합니다.',
      pts: ['최근 7일 조회 · 설치 시작 차트', '앱별 조회 · 설치 · 다운로드 표', '모바일 · 태블릿 · 데스크톱 구분'] },
    { ic: 'account', no: '05', t: 'LK Group 통합 계정',
      d: 'Velo Store, VeloMusic, Soft Hub와 같은 LK 계정 하나로 로그인합니다. 관리자 권한은 Supabase is_site_admin()이 판단해 게시 권한과 관리자 콘솔 접근을 나눕니다.',
      pts: ['이메일 인증 코드 · Google 로그인', '관리자 · 개발자 권한 분기', '변경 기록 최대 60건'] }
  ];

  var LP_FACTS = [
    { ic: 'key', k: '계정', v: 'LK Group 통합 계정' },
    { ic: 'package', k: '배포', v: 'APK · 웹앱' },
    { ic: 'stats', k: '통계', v: '조회 · 설치 · 다운로드' },
    { ic: 'shield', k: '권한', v: '개발자 · 관리자 분기' }
  ];

  var LP_STEPS = [
    { ic: 'login', no: '01', t: 'LK 계정으로 로그인', d: 'Velo Store · VeloMusic과 같은 계정으로 바로 들어갑니다.' },
    { ic: 'package', no: '02', t: '앱 등록 · 편집', d: 'APK 주소, 버전, 아이콘, 스크린샷, 릴리스 노트를 채웁니다.' },
    { ic: 'send', no: '03', t: '게시 · 검토', d: '관리자는 바로 게시, 개발자는 검토 대기로 저장합니다.' },
    { ic: 'stats', no: '04', t: '통계 확인', d: '최근 7일 조회와 설치 시작, 다운로드를 확인합니다.' }
  ];

  function landingHTML() {
    var login = VP.loginUrl('velo-portal.html');
    return '<div class="lp">' +
      '<section class="lp-hero">' +
        '<p class="lp-eyebrow">' + ic('spark') + '<span>VELO SOFT DEVELOPER PORTAL · VELO FLOW</span></p>' +
        '<h1>Velo Developer Portal</h1>' +
        '<p class="lp-lead">APK 등록부터 버전 배포, 개발자 페이지와 통계까지.<br>Velo Store에 올리는 모든 앱을 한 곳에서 관리합니다.</p>' +
        '<p class="lp-desc">LK 계정 하나로 로그인하면 앱 등록 · 편집, 웹 → APK 변환, 기기별 통계, 개발자 페이지 설정이 바로 열립니다.</p>' +
        '<div class="lp-actions">' +
          '<a class="btn primary lp-cta" href="' + login + '">' + ic('login') + 'LK 계정으로 로그인하여 시작하기' + ic('arrow') + '</a>' +
          '<a class="btn line lp-cta2" href="' + VP.STORE_PAGE + '">' + ic('store') + 'Velo Store 둘러보기' + ic('external') + '</a>' +
        '</div>' +
        '<ul class="lp-facts">' + LP_FACTS.map(function (f) {
          return '<li><span class="k">' + ic(f.ic) + f.k + '</span><span class="v">' + f.v + '</span></li>';
        }).join('') + '</ul>' +
      '</section>' +
      '<section class="lp-sec" id="features">' +
        '<div class="lp-sec-head"><p class="lp-eyebrow">' + ic('layers') + '<span>기능</span></p><h2>개발자가 Velo Store에 앱을 올리는 데 필요한 전부</h2></div>' +
        '<div class="lp-grid">' + LP_FEATURES.map(function (f) {
          return '<article class="lp-card">' +
            '<div class="lp-card-top"><span class="lp-ic" aria-hidden="true">' + ic(f.ic) + '</span><span class="lp-no">' + f.no + '</span></div>' +
            '<h3>' + f.t + '</h3><p>' + f.d + '</p>' +
            '<ul class="lp-pts">' + f.pts.map(function (x) { return '<li>' + ic('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul>' +
          '</article>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="lp-sec">' +
        '<div class="lp-sec-head"><p class="lp-eyebrow">' + ic('route') + '<span>시작 흐름</span></p><h2>로그인에서 게시까지, 네 단계</h2></div>' +
        '<ol class="lp-steps">' + LP_STEPS.map(function (s) {
          return '<li><div class="lp-step-top"><span class="lp-step-ic" aria-hidden="true">' + ic(s.ic) + '</span><b>' + s.no + '</b></div>' +
            '<h3>' + s.t + '</h3><p>' + s.d + '</p></li>';
        }).join('') + '</ol>' +
      '</section>' +
      '<section class="lp-band">' +
        '<div><p class="lp-eyebrow">' + ic('rocket') + '<span>시작하기</span></p><h2>지금 LK 계정으로 로그인하세요</h2><p class="lp-band-d">로그인하면 이 소개 페이지 대신 바로 개발자 포털 콘솔이 열립니다.</p></div>' +
        '<a class="btn primary" href="' + login + '">' + ic('login') + 'LK 계정으로 로그인하여 시작하기' + ic('arrow') + '</a>' +
      '</section>' +
      '<footer class="lp-foot"><span class="lp-foot-i">' + ic('spark') + 'Velo Developer Portal · Velo Soft</span><span class="lp-foot-i">' + ic('globe') + 'Soft Hub · LK Group</span></footer>' +
    '</div>';
  }

  function renderGate() {
    topEl.innerHTML =
      '<a class="btn line sm" href="' + VP.STORE_PAGE + '">' + ic('store') + '스토어</a>' +
      '<a class="btn ghost sm" href="' + VP.loginUrl('velo-portal.html') + '">' + ic('login') + '로그인</a>';
    mainEl.innerHTML = landingHTML();
  }

  function renderTop() {
    var a = state.account;
    if (!a) { topEl.innerHTML = ''; return; }
    topEl.innerHTML =
      '<a class="btn ghost sm" href="' + VP.STORE_PAGE + '">' + ic('store') + '스토어</a>' +
      (state.admin ? '<span class="vp-role portal-only">' + ic('shield') + '관리자</span>' : '') +
      '<span class="vp-who"><span class="avatar">' + esc(VP.initials(a.name)) + '</span>' +
      '<span class="name">' + esc(a.name) + '</span></span>';
  }

  /* ------------------------------------------------------------------ */
  /* chrome                                                              */
  /* ------------------------------------------------------------------ */

  var TABS = [
    { id: 'overview', label: '개요' },
    { id: 'apps', label: '앱' },
    { id: 'developers', label: '개발자 페이지' },
    { id: 'web2apk', label: '웹 → APK' },
    { id: 'account', label: '계정' }
  ];

  function counts() {
    var reg = state.reg || { apps: [], builds: [] };
    var published = reg.apps.filter(function (a) { return a.status === 'published'; }).length;
    var pending = reg.apps.filter(function (a) { return a.status === 'pending'; }).length;
    return {
      apps: reg.apps.length,
      published: published,
      pending: pending,
      builds: (reg.builds || []).filter(function (b) { return b.status !== 'built'; }).length
    };
  }

  function railHTML() {
    var c = counts();
    return '<nav class="vp-rail" aria-label="포털 메뉴">' +
      TABS.map(function (t) {
        var n = t.id === 'apps' ? c.apps : (t.id === 'web2apk' && c.builds ? c.builds : '');
        return '<button data-action="tab" data-tab="' + t.id + '"' +
          (state.tab === t.id ? ' class="on" aria-current="page"' : '') + '>' +
          '<span class="ic" aria-hidden="true">' + ic(t.id) + '</span>' +
          '<span class="lbl">' + t.label + '</span>' + (n !== '' ? '<span class="n">' + n + '</span>' : '') + '</button>';
      }).join('') +
      '<div class="rail-foot">' +
        '<a href="' + VP.STORE_PAGE + '">' + ic('store') + 'Velo Store 열기</a>' +
        '<a href="velo-portal.html?tab=overview">' + ic('refresh') + '새로고침</a>' +
      '</div>' +
    '</nav>';
  }

  function tile(k, v, s, iconName) {
    return '<div class="tile"><div class="tile-head"><span class="tile-ic" aria-hidden="true">' + ic(iconName || 'layers') + '</span>' +
      '<div class="k">' + esc(k) + '</div></div>' +
      '<div class="v">' + esc(v) + '</div>' +
      (s ? '<div class="s">' + esc(s) + '</div>' : '') + '</div>';
  }

  function chartHTML(sum) {
    var max = 1;
    sum.days.forEach(function (d) { max = Math.max(max, d.views, d.installs); });
    var cols = sum.days.map(function (d) {
      var vh = d.views ? Math.max(8, Math.round(d.views / max * 100)) : 3;
      var ih = d.installs ? Math.max(8, Math.round(d.installs / max * 100)) : 3;
      return '<div class="col" data-day="' + d.key + '">' +
        '<div class="bars">' +
          '<span class="bar' + (d.views ? '' : ' zero') + '" style="height:' + vh + '%"></span>' +
          '<span class="bar install' + (d.installs ? '' : ' zero') + '" style="height:' + ih + '%"></span>' +
        '</div><span class="day">' + d.label + '</span></div>';
    }).join('');
    return '<div class="chart-card"><div class="chart">' + cols + '</div>' +
      '<div class="chart-legend"><span class="lg">' + ic('eye') + '조회</span><span class="lg install">' + ic('install') + '설치 시작</span></div></div>';
  }

  function logHTML(limit) {
    var reg = state.reg || { log: [] };
    var items = (reg.log || []).slice(0, limit || 8);
    if (!items.length) {
      return emptyHTML('history', '아직 기록이 없어요', '앱을 등록하거나 고치면 여기에 남습니다.');
    }
    return '<div class="log-list">' + items.map(function (l) {
      var lk = l.kind === 'admin' ? 'shield' : (l.kind === 'save' ? 'pencil' : 'history');
      return '<div class="log-row"><span class="log-ic" aria-hidden="true">' + ic(lk) + '</span><span class="when">' + esc(VP.timeAgo(l.at)) + '</span>' +
        '<span class="what">' + (l.target ? '<b>' + esc(l.target) + '</b> · ' : '') + esc(l.note || l.kind) + '</span></div>';
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* overview                                                            */
  /* ------------------------------------------------------------------ */

  function renderOverview() {
    var c = counts();
    var sum = state.stats;
    var appRows = (state.reg ? state.reg.apps : []).map(function (a) {
      var s = (sum && sum.apps[a.id]) || { views: 0, installs: 0, downloads: 0 };
      return { app: a, s: s };
    }).sort(function (x, y) { return (y.s.views + y.s.installs) - (x.s.views + x.s.installs); });

    var table = '<table class="table responsive"><thead><tr>' +
      '<th>앱</th><th>조회</th><th class="hide-sm">설치 시작</th><th class="hide-sm">다운로드</th><th>버전</th>' +
      '</tr></thead><tbody>' + appRows.map(function (r) {
        var a = r.app;
        return '<tr><td><span class="app-cell"><img src="' + esc(iconSrc(a)) + '" alt="">' +
          '<span><span class="nm">' + esc(a.name) + '</span>' +
          '<span class="sb">' + esc(a.developer) + ' · ' + esc(statusLabel(a.status)) + '</span></span></span></td>' +
          '<td>' + num(r.s.views) + '</td>' +
          '<td class="hide-sm">' + num(r.s.installs) + '</td>' +
          '<td class="hide-sm">' + num(r.s.downloads) + '</td>' +
          '<td>' + (a.versionName ? 'v' + esc(a.versionName) : '웹') + '</td></tr>';
      }).join('') + '</tbody></table>';

    return '<div class="vp-head">' +
        '<p class="vp-eyebrow">' + ic('overview') + '<span>OVERVIEW · 개발자 포털</span></p>' +
        '<h1>' + esc(state.account.name) + '님의 포털</h1>' +
        '<p>' + Object.keys((state.reg && state.reg.developers) || {}).join(' · ') +
          ' · 앱 ' + c.apps + '개 · 게시 ' + c.published + '개' +
          (c.pending ? ' · 검토 대기 ' + c.pending + '개' : '') + '</p>' +
      '</div>' +
      '<div class="tiles">' +
        tile('게시 중인 앱', num(c.published), c.pending ? '검토 대기 ' + c.pending : '', 'package') +
        tile('조회', num(sum ? sum.views : 0), sum && sum.todayViews ? '오늘 ' + num(sum.todayViews) : '', 'eye') +
        tile('설치 시작', num(sum ? sum.installs : 0), sum && sum.todayInstalls ? '오늘 ' + num(sum.todayInstalls) : '', 'install') +
        tile('다운로드 완료', num(sum ? sum.downloads : 0), '', 'checkCircle') +
      '</div>' +
      (sum ? chartHTML(sum) : emptyHTML('stats', state.statsError || '통계를 불러오는 중이에요', '조회와 설치는 Velo Store 앱이 켜져 있을 때 한 줄씩 쌓입니다.')) +
      '<div class="vp-sec" style="margin-top:32px">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('stats') + '</span>앱별 통계</h2>' +
          '<span class="meta">' + (state.statsAt ? '최근 7일 · ' + esc(VP.timeAgo(new Date(state.statsAt).toISOString())) + ' 불러옴' : '') + '</span></div>' +
        (appRows.length ? table : emptyHTML('package', '등록된 앱이 없어요', '앱 탭에서 첫 앱을 등록해 보세요.')) +
      '</div>' +
      '<div class="vp-sec">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('history') + '</span>최근 변경</h2></div>' + logHTML(6) +
      '</div>';
  }

  function statusLabel(status) {
    if (status === 'published') return '게시 중';
    if (status === 'pending') return '검토 대기';
    if (status === 'hidden') return '비공개';
    return status || '';
  }

  function statusChip(status) {
    var cls = status === 'published' ? 'pub' : (status === 'pending' ? 'wait' : 'hide');
    var icn = status === 'published' ? 'checkCircle' : (status === 'pending' ? 'clock' : 'eyeOff');
    return '<span class="chip ' + cls + '">' + ic(icn) + esc(statusLabel(status)) + '</span>';
  }

  /* ------------------------------------------------------------------ */
  /* apps                                                               */
  /* ------------------------------------------------------------------ */

  function iconSrc(a) {
    if (a && a.icon) return VP.absolute(a.icon);
    var ch = String((a && a.name) || 'V').trim().charAt(0) || 'V';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#f2ecfe"/>' +
      '<text x="32" y="42" font-family="sans-serif" font-size="30" font-weight="700" fill="#5b21b6" text-anchor="middle">' + ch + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function appCardHTML(a) {
    var editing = state.editing === a.id;
    var meta = [];
    if (a.type === 'web') meta.push(a.webUrl ? shortUrl(a.webUrl) : '웹 앱');
    else {
      meta.push(a.packageName || '패키지 미정');
      if (a.versionName) meta.push('v' + a.versionName + (a.versionCode ? ' (' + a.versionCode + ')' : ''));
      if (a.sizeBytes) meta.push(VP.fmtSize(a.sizeBytes));
    }
    meta.push(VP.catLabel(a.category));
    meta.push('수정 ' + VP.timeAgo(a.updatedAt));
    return '<article class="app-card" id="app-' + esc(a.id) + '">' +
      '<div class="top">' +
        '<img class="icon" src="' + esc(iconSrc(a)) + '" alt="">' +
        '<div class="body"><div class="name">' + esc(a.name || '새 앱') + statusChip(a.status) +
          (a.source === 'catalog' ? '<span class="chip src">' + ic('globe') + '카탈로그</span>' : '') +
          (a.featured ? '<span class="chip pub">' + ic('star') + '추천</span>' : '') + '</div>' +
          '<div class="sub">' + esc(meta.join(' · ')) + '</div></div>' +
        '<div class="acts">' +
          '<button class="btn ghost sm" data-action="appEdit" data-id="' + esc(a.id) + '">' + ic(editing ? 'chevronUp' : 'pencil') + (editing ? '닫기' : '편집') + '</button>' +
        '</div>' +
      '</div>' +
      (editing ? appEditorHTML(a) : '') +
    '</article>';
  }

  function shortUrl(u) {
    return String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  }

  function field(label, id, value, opts) {
    var o = opts || {};
    var input;
    if (o.type === 'textarea') {
      input = '<textarea id="' + id + '" placeholder="' + esc(o.placeholder || '') + '">' + esc(value || '') + '</textarea>';
    } else if (o.type === 'select') {
      input = '<select id="' + id + '">' + (o.options || []).map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (String(value) === String(x.id) ? ' selected' : '') + '>' + esc(x.label) + '</option>';
      }).join('') + '</select>';
    } else {
      input = '<input type="' + (o.type || 'text') + '" id="' + id + '" value="' + esc(value || '') +
        '" placeholder="' + esc(o.placeholder || '') + '"' + (o.step ? ' step="' + o.step + '"' : '') + '>';
    }
    return '<div class="field' + (o.full ? ' full' : '') + '"><label for="' + id + '">' + (o.icon ? ic(o.icon) : '') + esc(label) + '</label>' +
      input + (o.note ? '<span class="note">' + esc(o.note) + '</span>' : '') + '</div>';
  }

  function edGroupHTML(iconName, title, meta, fieldsHTML) {
    return '<div class="ed-group"><div class="ed-group-head"><span class="ed-group-ic" aria-hidden="true">' + ic(iconName) + '</span>' +
      '<h4>' + esc(title) + '</h4>' + (meta ? '<span class="meta">' + esc(meta) + '</span>' : '') + '</div>' +
      '<div class="grid2">' + fieldsHTML + '</div></div>';
  }

  function appEditorHTML(a) {
    var isNew = a.id === '__new' || !state.reg.apps.some(function (x) { return x.id === a.id; });
    var devNames = Object.keys((state.reg && state.reg.developers) || {});
    if (a.developer && devNames.indexOf(a.developer) < 0) devNames.push(a.developer);
    var catOpts = VP.cats.map(function (c) { return { id: c.id, label: c.label }; });
    var basic = field('앱 이름', 'f-name', a.name, { placeholder: 'VeloMusic', icon: 'apps' }) +
        field('개발자', 'f-developer', a.developer, { type: 'select', options: devNames.map(function (d) { return { id: d, label: d }; }), icon: 'developers' }) +
        field('패키지 이름', 'f-package', a.packageName, { placeholder: 'com.lkgroup.velostore', icon: 'code' }) +
        field('카테고리', 'f-category', a.category, { type: 'select', options: catOpts, icon: 'layers' });
    var release = field('버전 이름', 'f-version', a.versionName, { placeholder: '1.0.4', icon: 'tag' }) +
        field('버전 코드', 'f-code', a.versionCode, { type: 'number', placeholder: '5', icon: 'hash' }) +
        field('APK 주소', 'f-apk', a.apkUrl, { type: 'url', full: true, placeholder: 'https://…/VeloStore-v1.0.4.apk', icon: 'link' }) +
        field('APK 크기 (바이트)', 'f-size', a.sizeBytes, { type: 'number', placeholder: '4594313', icon: 'size' }) +
        field('아이콘 주소', 'f-icon', a.icon, { placeholder: 'icons/velomusic.png 또는 https://…png', icon: 'image' });
    var notes = field('한 줄 소개', 'f-tagline', a.tagline, { full: true, placeholder: '유튜브 뮤직을 백그라운드로, 끊김 없이.', icon: 'quote' }) +
        field('설명', 'f-desc', a.description, { type: 'textarea', full: true, icon: 'note' }) +
        field('새로운 기능 (릴리스 노트)', 'f-whats', a.whatsNew, { type: 'textarea', full: true, note: '첫 줄에 버전과 한 줄 요약을 쓰면 상세 화면 상단에 그대로 보입니다.', icon: 'megaphone' }) +
        field('스크린샷 주소', 'f-shots', (a.screenshots || []).join('\n'), { type: 'textarea', full: true, note: '한 줄에 하나씩. 비워 두면 기존 스크린샷을 그대로 씁니다.', icon: 'image' });
    return '<div class="editor">' +
      '<div class="editor-head"><span class="editor-ic" aria-hidden="true">' + ic(isNew ? 'plus' : 'package') + '</span>' +
        '<div><strong>' + (isNew ? '새 앱 등록' : esc(a.name || '앱') + ' 편집') + '</strong>' +
        '<span class="sub">' + (isNew ? '기본 정보 · 버전 배포 · 릴리스 노트를 채워 주세요' : '기본 정보 · 버전 배포 · 릴리스 노트를 고칩니다') + '</span></div></div>' +
      edGroupHTML('apps', '기본 정보', '앱 · 개발자 · 패키지 · 카테고리', basic) +
      edGroupHTML('rocket', '버전 배포', '버전 · APK · 아이콘', release) +
      edGroupHTML('megaphone', '소개 · 릴리스 노트', '태그라인 · 설명 · 스크린샷', notes) +
      '<div class="foot" style="margin-top:16px">' +
        '<label class="switch"><input type="checkbox" id="f-featured"' + (a.featured ? ' checked' : '') + '>' + ic('star') + '홈 추천에 올리기</label>' +
        (state.admin ? '<label class="switch"><input type="checkbox" id="f-publish" checked>' + ic('send') + '바로 게시</label>' : '') +
        '<button class="btn purple" data-action="appSave" data-id="' + esc(a.id) + '">' + ic(isNew ? 'plus' : 'check') + (isNew ? '앱 등록' : '저장') + '</button>' +
        '<button class="btn ghost" data-action="appEdit" data-id="' + esc(a.id) + '">' + ic('close') + '취소</button>' +
        (isNew ? '' : '<button class="btn danger sm" style="margin-left:auto" data-action="appDelete" data-id="' + esc(a.id) + '">' + ic('trash') +
          (state.confirmDelete === a.id ? '정말 삭제' : '삭제') + '</button>') +
      '</div>' +
    '</div>';
  }

  function renderApps() {
    var reg = state.reg || { apps: [] };
    var list = reg.apps.slice().sort(function (x, y) {
      var rank = { published: 0, pending: 1, hidden: 2 };
      var d = (rank[x.status] || 0) - (rank[y.status] || 0);
      return d || String(x.name).localeCompare(String(y.name), 'ko');
    });
    return '<div class="vp-head">' +
        '<p class="vp-eyebrow">' + ic('apps') + '<span>APPS · 등록과 버전</span></p>' +
        '<h1>앱</h1>' +
        '<p>APK를 등록하고 버전·설명·아이콘·스크린샷을 고칩니다. 게시한 앱은 같은 계정으로 로그인한 Velo Store에 바로 반영돼요.</p>' +
        '<div class="row-actions"><button class="btn primary" data-action="appNew">' + ic('plus') + '새 앱 등록</button>' +
        '<a class="btn line" href="' + VP.CATALOG + '" target="_blank" rel="noopener">' + ic('globe') + '공개 카탈로그 보기' + ic('external') + '</a></div>' +
      '</div>' +
      (list.length ? '<div class="cards">' + list.map(appCardHTML).join('') + '</div>' : emptyHTML('package', '등록된 앱이 없어요', '새 앱 등록으로 첫 앱을 올려 보세요.')) +
      '<div class="vp-sec" style="margin-top:32px">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('globe') + '</span>공개 카탈로그</h2>' +
          '<span class="meta">' + (state.catalog ? '앱 ' + state.catalog.apps.length + '개 · 스토어 v' + esc((state.catalog.storeRelease || {}).versionName || '') : '불러오지 못함') + '</span></div>' +
        '<p style="font-size:12.5px;color:var(--muted);margin-bottom:12px">' +
          '로그인한 기기의 Velo Store는 이 계정의 포털 내용을 그대로 읽습니다. 로그인하지 않은 방문자에게도 같은 목록을 보여 주려면 아래 파일을 공개 카탈로그로 올리면 돼요.</p>' +
        '<div class="row-actions" style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn ghost" data-action="catalogDownload">' + ic('download') + '공개 카탈로그 JSON 내려받기</button>' +
        '<button class="btn line" data-action="catalogCopy">' + ic('copy') + 'JSON 복사</button></div>' +
      '</div>';
  }

  function newAppDraft() {
    return {
      id: '', type: 'apk', name: '', developer: (Object.keys((state.reg && state.reg.developers) || {})[0] || 'LK Group'),
      packageName: '', versionName: '', versionCode: 0, sizeBytes: 0, category: 'utility',
      icon: '', apkUrl: '', webUrl: '', screenshots: [], tagline: '', description: '', whatsNew: '',
      featured: false, status: 'published', source: 'portal', updatedAt: new Date().toISOString()
    };
  }

  function readForm(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }

  function readAppForm(base) {
    var next = Object.assign({}, base);
    next.name = readForm('f-name').trim();
    next.developer = readForm('f-developer');
    next.packageName = readForm('f-package').trim();
    next.category = readForm('f-category');
    next.versionName = readForm('f-version').trim().replace(/^v/i, '');
    next.versionCode = Number(readForm('f-code')) || 0;
    next.apkUrl = readForm('f-apk').trim();
    next.sizeBytes = Number(readForm('f-size')) || 0;
    next.icon = readForm('f-icon').trim();
    next.tagline = readForm('f-tagline').trim();
    next.description = readForm('f-desc').trim();
    next.whatsNew = readForm('f-whats').trim();
    var shots = readForm('f-shots').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 6);
    next.screenshots = shots.length ? shots : (base.screenshots || []);
    var feat = document.getElementById('f-featured');
    next.featured = !!(feat && feat.checked);
    var pub = document.getElementById('f-publish');
    var wantPublish = pub ? !!pub.checked : !state.admin;
    next.status = state.admin ? (wantPublish ? 'published' : 'pending') : 'pending';
    next.updatedAt = new Date().toISOString().slice(0, 10);
    return next;
  }

  function validateApp(a) {
    if (!a.name) return '앱 이름을 넣어 주세요.';
    if (a.type === 'apk') {
      if (!a.packageName) return '패키지 이름을 넣어 주세요.';
      if (!/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/.test(a.packageName)) return '패키지 이름은 com.lkgroup.app 처럼 소문자로 넣어 주세요.';
      if (a.apkUrl && !/^https?:\/\//i.test(a.apkUrl)) return 'APK 주소는 https로 시작해야 해요.';
      if (!a.apkUrl) return 'APK 주소를 넣어 주세요.';
      if (!a.versionName) return '버전 이름을 넣어 주세요.';
    }
    return '';
  }

  async function appSave(id) {
    var reg = state.reg;
    if (!reg) return;
    var isNew = id === '__new';
    var exist = isNew ? null : reg.apps.filter(function (x) { return x.id === id; })[0];
    if (!isNew && !exist) return;
    var base = exist || state.draft || newAppDraft();
    var next = readAppForm(base);
    var problem = validateApp(next);
    if (problem) { toast(problem); return; }
    if (isNew) {
      reg.apps = reg.apps.filter(function (x) { return x.id !== '__new'; });
      var baseId = VP.slugId(next.name);
      var uid = baseId, n = 2;
      while (reg.apps.some(function (x) { return x.id === uid; })) { uid = baseId + '-' + n; n++; }
      next.id = uid;
      next.source = 'portal';
      reg.apps.push(next);
      state.editing = '';
      state.draft = null;
      var okNew = await saveRegistry(reg, (next.status === 'published' ? '게시' : '검토 대기') + '로 등록', next.name);
      if (okNew) toast(next.name + '을(를) 등록했어요');
      render();
      return;
    }
    var idx = reg.apps.indexOf(exist);
    reg.apps[idx] = next;
    state.editing = '';
    var ok = await saveRegistry(reg,
      (exist.status !== next.status ? statusLabel(next.status) + '로 바꿈' : '수정') + ' · v' + (next.versionName || '웹'), next.name);
    if (ok) toast(next.name + '을(를) 저장했어요');
    render();
  }

  async function appDelete(id) {
    var reg = state.reg;
    if (!reg) return;
    if (state.confirmDelete !== id) {
      state.confirmDelete = id;
      render();
      toast('한 번 더 누르면 목록에서 지워요');
      return;
    }
    state.confirmDelete = '';
    var app = reg.apps.filter(function (x) { return x.id === id; })[0];
    reg.apps = reg.apps.filter(function (x) { return x.id !== id; });
    if (state.editing === id) state.editing = '';
    var ok = await saveRegistry(reg, '목록에서 삭제', app ? app.name : id);
    if (ok) toast((app ? app.name : '앱') + '을(를) 지웠어요');
    render();
  }

  /* ------------------------------------------------------------------ */
  /* developer pages                                                     */
  /* ------------------------------------------------------------------ */

  function devPreviewHTML(d, appCount) {
    var t = VP.tone(d.tone);
    return '<div class="dev-preview" style="background:linear-gradient(142deg,' + t.a + ',' + t.b + ')">' +
      '<span class="mesh"></span>' +
      '<div class="mg">' + esc(d.monogram || VP.initials(d.name)) + '</div>' +
      '<h3>' + esc(d.name) + '</h3>' +
      '<div class="tag">' + esc(d.tagline || '한 줄 소개를 넣어 주세요') + '</div>' +
      '<div class="about">' + esc(d.about || '') + '</div>' +
      '<div class="facts"><span>' + ic('package') + '앱 ' + appCount + '개</span><span>' + ic('calendar') + esc(d.since || '') + '</span></div>' +
    '</div>';
  }

  function devEditorHTML(name, d) {
    return '<div class="editor">' +
      '<div class="editor-head"><span class="editor-ic" aria-hidden="true">' + ic('developers') + '</span>' +
        '<div><strong>' + esc(name) + ' 페이지 편집</strong><span class="sub">배너 톤 · 모노그램 · 소개 문구</span></div></div>' +
      '<div class="grid2">' +
        field('개발자 이름', 'd-name', d.name, { icon: 'developers' }) +
        field('모노그램', 'd-monogram', d.monogram || VP.initials(name), { note: '배너 왼쪽 사각형에 들어가는 1~2글자', icon: 'quote' }) +
        field('한 줄 소개', 'd-tagline', d.tagline, { full: true, icon: 'quote' }) +
        field('소개', 'd-about', d.about, { type: 'textarea', full: true, icon: 'note' }) +
        field('시작', 'd-since', d.since, { placeholder: '2026년부터', icon: 'calendar' }) +
        field('메시 톤', 'd-tone', d.tone, { type: 'select', options: Object.keys(VP.tones).map(function (k) { return { id: k, label: VP.tones[k].label }; }), icon: 'palette' }) +
      '</div>' +
      '<div class="foot"><button class="btn purple" data-action="devSave" data-name="' + esc(name) + '">' + ic('check') + '저장</button>' +
        '<button class="btn ghost" data-action="devEdit" data-name="' + esc(name) + '">' + ic('close') + '취소</button>' +
      '</div>' +
    '</div>';
  }

  function renderDevelopers() {
    var reg = state.reg || { developers: {}, apps: [] };
    var names = Object.keys(reg.developers);
    if (!names.length) {
      return '<div class="vp-head"><p class="vp-eyebrow">' + ic('developers') + '<span>DEVELOPERS</span></p><h1>개발자 페이지</h1></div>' +
        emptyHTML('developers', '개발자가 없어요', '앱을 등록하면 그 개발자의 페이지가 여기에 생깁니다.');
    }
    return '<div class="vp-head"><p class="vp-eyebrow">' + ic('developers') + '<span>DEVELOPERS · 브랜드 페이지</span></p><h1>개발자 페이지</h1>' +
        '<p>스토어에서 앱 상세의 개발자 이름을 누르면 열리는 페이지입니다. 배너 톤과 소개를 여기서 정해요.</p></div>' +
      names.map(function (name) {
        var d = reg.developers[name] || {};
        var appCount = (reg.apps || []).filter(function (a) { return a.developer === name && a.status === 'published'; }).length;
        var editing = state.editingDev === name;
        return '<div class="vp-sec">' +
          '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('developers') + '</span>' + esc(name) + '</h2>' +
            '<button class="btn ghost sm" data-action="devEdit" data-name="' + esc(name) + '">' + ic(editing ? 'chevronUp' : 'pencil') + (editing ? '닫기' : '편집') + '</button></div>' +
          devPreviewHTML(d, appCount) +
          (editing ? devEditorHTML(name, d) : '') +
        '</div>';
      }).join('');
  }

  async function devSave(name) {
    var reg = state.reg;
    if (!reg) return;
    var d = reg.developers[name] || {};
    var next = Object.assign({}, d);
    next.name = readForm('d-name').trim() || name;
    next.monogram = readForm('d-monogram').trim().slice(0, 2).toUpperCase();
    next.tagline = readForm('d-tagline').trim();
    next.about = readForm('d-about').trim();
    next.since = readForm('d-since').trim();
    next.tone = readForm('d-tone');
    if (next.name !== name) {
      reg.apps.forEach(function (a) { if (a.developer === name) a.developer = next.name; });
      delete reg.developers[name];
    }
    reg.developers[next.name] = next;
    state.editingDev = '';
    var ok = await saveRegistry(reg, '개발자 페이지 수정', next.name);
    if (ok) toast(next.name + ' 페이지를 저장했어요');
    render();
  }

  /* ------------------------------------------------------------------ */
  /* web → apk                                                           */
  /* ------------------------------------------------------------------ */

  var PERMS = [
    { id: 'camera', label: '카메라', android: 'android.permission.CAMERA', ic: 'camera' },
    { id: 'location', label: '위치', android: 'android.permission.ACCESS_FINE_LOCATION', ic: 'pin' },
    { id: 'notify', label: '알림', android: 'android.permission.POST_NOTIFICATIONS', ic: 'bell' },
    { id: 'files', label: '파일', android: 'android.permission.READ_EXTERNAL_STORAGE', ic: 'folder' },
    { id: 'storage', label: '저장', android: 'android.permission.WRITE_EXTERNAL_STORAGE', ic: 'save' }
  ];

  function shellSpec(url, name, pkg, perms, color) {
    var lines = [];
    lines.push('package ' + (pkg || 'com.velo.webapp'));
    lines.push('startUrl ' + (url || ''));
    lines.push('appName ' + (name || ''));
    lines.push('permissions INTERNET' + (perms.length ? ', ' + perms.join(', ') : ''));
    lines.push('splash ' + (color || '#7C3AED'));
    return lines.join('\n');
  }

  function renderWeb2Apk() {
    var reg = state.reg || { builds: [] };
    var builds = (reg.builds || []).slice(0, 8);
    return '<div class="vp-head"><p class="vp-eyebrow">' + ic('web2apk') + '<span>WEB → APK · 빌드 요청</span></p><h1>웹 → APK</h1>' +
        '<p>웹 주소를 넣으면 그 사이트를 감싼 WebView 앱의 셸(패키지·시작 주소·권한)을 만들고 빌드 요청으로 남깁니다. 같은 흐름이 Soft Hub의 Web to APK에 그대로 이어집니다.</p></div>' +
      '<div class="vp-sec">' +
        '<div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:14px">' +
          field('웹 주소', 'b-url', '', { type: 'url', full: true, placeholder: 'https://example.com', icon: 'globe' }) +
          field('앱 이름', 'b-name', '', { placeholder: 'My Web App', icon: 'package' }) +
          field('패키지 이름', 'b-package', '', { placeholder: 'com.velo.mywebapp', icon: 'code' }) +
          field('아이콘 색', 'b-color', '#7C3AED', { placeholder: '#7C3AED', icon: 'palette' }) +
        '</div>' +
        '<div class="field" style="margin-top:14px"><label>' + ic('sliders') + '권한</label>' +
          '<div style="display:flex;flex-wrap:wrap;gap:14px">' + PERMS.map(function (p) {
            return '<label class="switch"><input type="checkbox" id="b-perm-' + p.id + '">' + ic(p.ic) + p.label + '</label>';
          }).join('') + '</div></div>' +
        '<div class="editor" style="margin-top:16px;border-radius:16px">' +
          '<div class="field"><label for="b-spec">' + ic('code') + '셸 사양</label>' +
            '<textarea id="b-spec" readonly style="min-height:96px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px">' +
            esc(shellSpec('', '', '', [], '#7C3AED')) + '</textarea>' +
            '<span class="note">주소와 이름을 넣으면 이 값이 바로 갱신됩니다.</span></div>' +
          '<div class="foot">' +
            '<button class="btn purple" data-action="buildSave">' + ic('rocket') + '빌드 요청 등록</button>' +
            '<button class="btn line" data-action="buildSpecCopy">' + ic('copy') + '셸 사양 복사</button>' +
            '<a class="btn ghost" href="index.html?tab=maker" target="_blank" rel="noopener">' + ic('external') + 'Soft Hub Web to APK</a>' +
            '<span class="hint">요청은 이 계정에 저장됩니다</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="vp-sec">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('rocket') + '</span>빌드 요청</h2><span class="meta">' + builds.length + '건</span></div>' +
        (builds.length ? '<div class="log-list">' + builds.map(function (b) {
          var built = b.status === 'built';
          return '<div class="log-row"><span class="log-ic" aria-hidden="true">' + ic(built ? 'checkCircle' : 'rocket') + '</span><span class="when">' + esc(VP.timeAgo(b.createdAt)) + '</span>' +
            '<span class="what"><b>' + esc(b.name || b.url) + '</b> · ' + esc(b.packageName || '') + ' · ' +
            esc(b.statusLabel || (built ? '빌드 완료' : '요청됨')) + '</span></div>';
        }).join('') + '</div>'
          : emptyHTML('rocket', '요청이 없어요', '웹 주소를 넣고 빌드 요청을 등록해 보세요.')) +
      '</div>';
  }

  function specFromForm() {
    var url = readForm('b-url').trim();
    var name = readForm('b-name').trim();
    var pkg = readForm('b-package').trim() || ('com.velo.' + VP.slugId(name || 'webapp').replace(/-/g, ''));
    var color = readForm('b-color').trim() || '#7C3AED';
    var perms = PERMS.filter(function (p) {
      var el = document.getElementById('b-perm-' + p.id);
      return el && el.checked;
    }).map(function (p) { return p.android; });
    return { url: url, name: name, packageName: pkg, color: color, permissions: perms };
  }

  async function buildSave() {
    var reg = state.reg;
    if (!reg) return;
    var spec = specFromForm();
    if (!spec.url || !/^https?:\/\//i.test(spec.url)) { toast('웹 주소를 https로 넣어 주세요'); return; }
    if (!spec.name) { toast('앱 이름을 넣어 주세요'); return; }
    if (!/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/.test(spec.packageName)) { toast('패키지 이름을 com.velo.app 처럼 넣어 주세요'); return; }
    reg.builds = reg.builds || [];
    reg.builds.unshift({
      id: 'b' + Date.now().toString(36),
      url: spec.url,
      name: spec.name,
      packageName: spec.packageName,
      iconColor: spec.color,
      permissions: spec.permissions,
      status: 'requested',
      createdAt: new Date().toISOString()
    });
    var ok = await saveRegistry(reg, '웹→APK 빌드 요청', spec.name);
    if (ok) toast('빌드 요청을 등록했어요');
    render();
  }

  /* ------------------------------------------------------------------ */
  /* account                                                             */
  /* ------------------------------------------------------------------ */

  function renderAccount() {
    var a = state.account;
    var reg = state.reg || { apps: [], builds: [], log: [] };
    return '<div class="vp-head"><p class="vp-eyebrow">' + ic('account') + '<span>ACCOUNT · LK GROUP</span></p><h1>계정</h1><p>이 포털은 Velo Store와 같은 LK 계정을 씁니다.</p></div>' +
      '<div class="tiles" style="grid-template-columns:repeat(2,minmax(0,1fr))">' +
        tile('계정', a.name, a.email, 'developers') +
        tile('권한', state.admin ? '관리자' : '개발자', state.admin ? '등록한 앱을 바로 게시할 수 있어요' : '저장하면 관리자 검토를 거쳐 게시돼요', 'shield') +
      '</div>' +
      '<div class="vp-sec">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('catalog') + '</span>내 기록</h2><span class="meta">' + (state.regAt ? esc(VP.timeAgo(state.regAt)) + ' 저장' : '') + '</span></div>' +
        '<table class="table"><tbody>' +
          '<tr><td><span class="td-lbl">' + ic('package') + '등록한 앱</span></td><td>' + num(reg.apps.length) + '개</td></tr>' +
          '<tr><td><span class="td-lbl">' + ic('checkCircle') + '게시 중</span></td><td>' + num(counts().published) + '개</td></tr>' +
          '<tr><td><span class="td-lbl">' + ic('rocket') + '빌드 요청</span></td><td>' + num((reg.builds || []).length) + '건</td></tr>' +
          '<tr><td><span class="td-lbl">' + ic('history') + '변경 기록</span></td><td>' + num((reg.log || []).length) + '건</td></tr>' +
        '</tbody></table>' +
      '</div>' +
      '<div class="vp-sec">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('sliders') + '</span>데이터</h2></div>' +
        '<div class="row-actions" style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn ghost" data-action="reseed">' + ic('refresh') + '카탈로그에서 다시 불러오기</button>' +
          '<button class="btn line" data-action="signOut">' + ic('logout') + '로그아웃</button>' +
        '</div>' +
      '</div>';
  }

  async function reseed() {
    if (!state.catalog) { toast('카탈로그를 불러오지 못했어요'); return; }
    VP.seed(state.reg, state.catalog);
    var ok = await saveRegistry(state.reg, '카탈로그에서 다시 불러옴');
    if (ok) toast('카탈로그의 앱을 다시 채웠어요');
    render();
  }

  /* ------------------------------------------------------------------ */
  /* render                                                              */
  /* ------------------------------------------------------------------ */

  function render() {
    if (!state.account) { renderGate(); return; }
    var prev = snapFlow();
    if (!state.reg) {
      renderTop();
      mainEl.innerHTML = '<div class="vp-shell">' + railHTML() +
        '<div class="vp-body flow-in">' + emptyHTML('inbox', state.loadError || '내 앱 목록을 불러오지 못했어요', '잠시 뒤 새로고침해 주세요.') + '</div></div>';
      playFlow(prev);
      return;
    }
    renderTop();
    var body;
    if (state.tab === 'apps') body = renderApps();
    else if (state.tab === 'developers') body = renderDevelopers();
    else if (state.tab === 'web2apk') body = renderWeb2Apk();
    else if (state.tab === 'account') body = renderAccount();
    else body = renderOverview();
    mainEl.innerHTML = '<div class="vp-shell">' + railHTML() + '<div class="vp-body flow-in">' + body + '</div></div>';
    bindSpecPreview();
    playFlow(prev);
  }

  function bindSpecPreview() {
    var url = document.getElementById('b-url');
    if (!url) return;
    var inputs = ['b-url', 'b-name', 'b-package', 'b-color'];
    function update() {
      var spec = specFromForm();
      var box = document.getElementById('b-spec');
      if (box) box.value = shellSpec(spec.url, spec.name, spec.packageName, spec.permissions, spec.color);
    }
    inputs.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', update);
    });
    PERMS.forEach(function (p) {
      var el = document.getElementById('b-perm-' + p.id);
      if (el) el.addEventListener('change', update);
    });
  }

  /* ------------------------------------------------------------------ */
  /* events                                                              */
  /* ------------------------------------------------------------------ */

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id') || '';
    var name = el.getAttribute('data-name') || '';

    if (action === 'tab') {
      state.tab = el.getAttribute('data-tab');
      state.editing = '';
      state.editingDev = '';
      state.confirmDelete = '';
      window.scrollTo(0, 0);
      render();
      return;
    }
    if (action === 'appNew') {
      state.draft = newAppDraft();
      state.editing = '__new';
      state.reg.apps = state.reg.apps.filter(function (x) { return x.id !== '__new'; });
      state.reg.apps.unshift(Object.assign({}, state.draft, { id: '__new' }));
      render();
      var box = document.getElementById('app-__new');
      if (box) box.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    if (action === 'appEdit') {
      var was = state.editing === id;
      state.editing = was ? '' : id;
      if (was && state.draft) {
        state.reg.apps = state.reg.apps.filter(function (x) { return x.id !== '__new'; });
        state.draft = null;
      }
      render();
      return;
    }
    if (action === 'appSave') { appSave(id); return; }
    if (action === 'appDelete') { appDelete(id); return; }
    if (action === 'devEdit') {
      state.editingDev = state.editingDev === name ? '' : name;
      render();
      return;
    }
    if (action === 'devSave') { devSave(name); return; }
    if (action === 'buildSave') { buildSave(); return; }
    if (action === 'buildSpecCopy') {
      VP.copyText(readForm('b-spec')).then(function (ok) { toast(ok ? '셸 사양을 복사했어요' : '복사하지 못했어요'); });
      return;
    }
    if (action === 'catalogDownload') {
      VP.downloadJSON('apps.json', VP.publishedCatalog(state.reg, state.catalog || {}));
      toast('apps.json을 내려받았어요');
      return;
    }
    if (action === 'catalogCopy') {
      VP.copyText(JSON.stringify(VP.publishedCatalog(state.reg, state.catalog || {}), null, 2))
        .then(function (ok) { toast(ok ? '카탈로그 JSON을 복사했어요' : '복사하지 못했어요'); });
      return;
    }
    if (action === 'reseed') { reseed(); return; }
    if (action === 'signOut') {
      VP.signOut().then(function () { location.href = 'velo-portal.html'; });
      return;
    }
  });

  /* The URL can open a tab directly: velo-portal.html?tab=apps */
  var params = new URLSearchParams(location.search);
  if (params.get('tab') && TABS.some(function (t) { return t.id === params.get('tab'); })) {
    state.tab = params.get('tab');
  }

  boot();
})();
