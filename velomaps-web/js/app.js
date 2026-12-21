/* Velo Maps — app controller: views, search, places, routes, settings, sync */
(function () {
  const U = window.U;
  const I = window.I;
  const S = window.Store;

  const VERSION = '1.1.3';
  const $ = U.$;
  const panel = $('#panel');
  const body = $('#panelBody');
  const foot = $('#panelFoot');
  const titleEl = $('#panelTitle');
  const subEl = $('#panelSub');
  const backBtn = $('#panelBack');
  const closeBtn = $('#panelClose');
  const qInput = $('#q');
  const qClear = $('#qClear');
  const chips = $('#chips');
  const dock = $('#dock');
  const dockPill = $('#dockPill');
  const toast = (m) => U.toast(m);

  const App = {
    engine: null, engineName: 'osm',
    fix: null, watchId: null, follow: false, locating: false,
    view: 'explore', results: [], activeId: null, query: '', category: null,
    detail: null, detailSaved: null, detailFrom: 'results',
    savedFilter: 'all',
    route: { from: null, to: null, mode: 'car', data: null, loading: false, error: null, seq: 0, transit: null, transitLoading: false, showSteps: false, suggestFor: null },
    pick: { active: false, target: null, label: '' },
    measure: { active: false, points: [] },
    weather: { data: null, at: 0, point: null },
    categoryCenter: null,
    photoSeq: 0,
    confirmId: null,
    searchSeq: 0,
    resultSort: 'relevance', resultFilter: 'all', activeResultId: null, resultQuery: '',
    busPin: null, busTicker: null, busStop: null,
    widgetFixAddr: '', suggestSeq: 0,
    transitSeq: 0,
    busRoutes: [], busRoute: null, subway: null,
    traffic: { on: false, data: null, at: 0, loading: false },
    cctv: { on: false, items: [], loading: false, at: 0 },
    detailExtra: null, placeCache: {},
    roadview: { open: false, panoId: null, instance: null },
    alerts: { items: [], loading: false, at: 0, seq: 0, sources: null },
  };
  window.App = App;

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  function boot() {
    I.mount(document);
    applyTheme();
    wireChrome();
    startEngine(S.settings.engine || 'osm').then(() => {
      const cam = S.state.camera;
      const pLat = parseFloat(U.qs('lat')), pLng = parseFloat(U.qs('lng'));
      if (isFinite(pLat) && isFinite(pLng)) {
        const z = parseFloat(U.qs('z')) || 16;
        App.engine.flyTo(pLat, pLng, z, { duration: 0 });
        const name = U.qs('name');
        openPlace({ id: 'url:' + pLat + ',' + pLng, name: name || '지도 위치', lat: pLat, lng: pLng, address: '' }, { from: 'url' });
        if (!name) refineUrlPlace(pLat, pLng);
      } else if (cam) {
        App.engine.flyTo(cam.lat, cam.lng, cam.zoom || 13, { duration: 0 });
      }
      if (window.innerWidth >= 900) showView('explore');
      else renderExplore();
      updateWeather(false);
      pushWidgetState();
      restoreBusPin();
      setTimeout(() => { $('#boot').classList.add('is-done'); $('#app').hidden = false; }, 260);
      setTimeout(() => { try { App.engine.resize(); } catch (e) {} }, 500);
      setTimeout(handleDeepAction, 420);
    }).catch((e) => {
      $('#boot').classList.add('is-done');
      $('#app').hidden = false;
      toast((e && e.message) || '지도를 불러오지 못했습니다');
    });

    window.addEventListener('resize', () => {
      if (App.engine) App.engine.resize();
      movePill();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (Nav.on) { stopNav(); return; }
        if (App.pick.active) cancelPick();
        else if ($('#layerMenu').hidden === false) closeLayerMenu();
        else closePanel();
      }
    });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    window.Sync.init();
    // native shell callbacks
    window.addEventListener('velomaps:widget-refresh', () => pushWidgetState(true));
    window.addEventListener('velomaps:resume', () => { if (App.fix) pushWidgetState(); if (window.Sync && Sync.session) Sync.syncNow(); if (App.view === 'settings') renderSettings(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && App.fix) pushWidgetState(); });
  }

  function startEngine(name) {
    App.engineName = name === 'kakao' && S.settings.kakaoJs ? 'kakao' : 'osm';
    if (App.engine && App.engine.destroy) App.engine.destroy();
    const cam = App.engine ? App.engine.getCenter() : (S.state.camera || { lat: 37.5665, lng: 126.978, zoom: 15 });
    const mapEl = $('#map');
    mapEl.innerHTML = '';
    const opts = {
      style: effectiveStyle(),
      center: cam, zoom: cam.zoom || 15,
      key: S.settings.kakaoJs,
      onMove: (c) => { S.setCamera(c); syncCompass(); scheduleWeather(); if (App.cctv.on) scheduleCctvReload(); },
      onRotate: () => syncCompass(),
      onClick: (p) => onMapClick(p),
      onMarkerClick: (item, saved) => { openPlace(item, { from: saved ? 'saved' : 'results' }); },
      onAlertClick: (a) => onAlertClick(a),
      onUserPan: () => onUserPan(),
    };
    let engine;
    if (App.engineName === 'kakao') engine = new window.KakaoEngine(mapEl, opts);
    else engine = new window.OsmEngine(mapEl, opts);
    App.engine = engine;
    return engine.init().then(() => {
      if (App.results.length) engine.showResults(App.results, App.activeId);
      engine.showSaved(S.places);
      if (App.fix) engine.setUser(App.fix, false);
      if (App.route.data && App.route.data.coords) engine.drawRoute(App.route.data.coords, App.route.mode);
      if (App.route.from || App.route.to) engine.setEndpoints(App.route.from, App.route.to);
      if (App.traffic.on && engine.setTraffic) { try { engine.setTraffic(true); } catch (e) {} }
      if (App.cctv.on && App.cctv.items && App.cctv.items.length && engine.showCctv) { try { engine.showCctv(App.cctv.items, openCctv); } catch (e) {} }
      if (App.alerts.items && App.alerts.items.length && engine.showAlerts) { try { engine.showAlerts(App.alerts.items); } catch (e) {} }
      return engine;
    }).catch((e) => {
      if (App.engineName === 'kakao') {
        S.setSettings({ engine: 'osm' }, { immediate: true });
        toast('카카오맵을 열지 못해 기본 지도로 전환했습니다');
        return startEngine('osm');
      }
      throw e;
    });
  }

  /* ------------------------------------------------------------------ */
  /* theme                                                               */
  /* ------------------------------------------------------------------ */
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDarkTheme() {
    const t = S.settings.theme || 'auto';
    return t === 'dark' || (t === 'auto' && !!(mq && mq.matches));
  }
  function effectiveStyle() {
    const st = S.settings.style || 'light';
    if (st === 'light' || st === 'dark') return isDarkTheme() ? 'dark' : 'light';
    return st;
  }
  function applyTheme() {
    const dark = isDarkTheme();
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0a0a0c' : '#ffffff');
    if (window.VeloMapsNav && window.VeloMapsNav.setTheme) { try { VeloMapsNav.setTheme(dark ? 'dark' : 'light'); } catch (e) {} }
    if (App.engine) {
      const want = effectiveStyle();
      if (App.engine.styleName !== want && App.engine.setStyle) {
        try { App.engine.setStyle(want); } catch (e) {}
      }
      if (App.engine.caps && App.engine.caps.dark === false) {
        const mapEl = $('#map');
        if (mapEl) mapEl.classList.toggle('is-kakao-night', dark);
      }
    }
    if (mq) {
      mq.onchange = () => { if ((S.settings.theme || 'auto') === 'auto') applyTheme(); };
    }
    updateLayerMenu();
  }
  function applyStyle() {
    if (App.engine && App.engine.setStyle) { try { App.engine.setStyle(effectiveStyle()); } catch (e) {} }
    updateLayerMenu();
  }
  /* 지도 스타일 슬라이딩 탭의 활성 표시를 현재 적용 중인 스타일(effectiveStyle)에 맞춘다 */
  function syncStyleTabs() {
    const box = document.querySelector('[data-vu-tabs="style"]');
    if (!box || !window.VeloUI) return;
    const cur = effectiveStyle();
    const btn = box.querySelector('.vu-tab[data-vu-tab="' + cur + '"]');
    if (!btn) return;
    let moved = false;
    Array.prototype.forEach.call(box.querySelectorAll('.vu-tab'), (x) => {
      const on = x === btn;
      if (x.classList.contains('is-active') !== on) moved = true;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (moved) VeloUI.moveTabInd(box, btn);
  }

  /* ------------------------------------------------------------------ */
  /* chrome: dock, head, panel                                           */
  /* ------------------------------------------------------------------ */
  function wireChrome() {
    const mini = document.getElementById('miniSheet');
    if (mini) mini.addEventListener('click', () => showView('explore'));
    // 소프트 키보드가 올라오면(visualViewport 축소) 하단 독·미니시트가 따라 올라오지 않게 숨긴다.
    const root = document.documentElement;
    const checkKb = () => {
      const vv = window.visualViewport;
      const hDiff = vv ? (window.innerHeight - vv.height) : 0;
      const ae = document.activeElement;
      const typing = !!(ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable));
      const kb = (hDiff > 140) || (typing && hDiff > 60);
      root.classList.toggle('kb-open', kb);
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', checkKb);
      window.visualViewport.addEventListener('scroll', checkKb);
    }
    window.addEventListener('resize', checkKb);
    document.addEventListener('focusin', (e) => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) setTimeout(checkKb, 120); });
    document.addEventListener('focusout', () => setTimeout(checkKb, 160));
    Array.prototype.forEach.call(dock.querySelectorAll('.dock-btn'), (btn) => {
      btn.addEventListener('click', () => showView(btn.dataset.tab));
    });
    closeBtn.addEventListener('click', () => closePanel());
    backBtn.addEventListener('click', goBack);
    $('#brandBtn').addEventListener('click', () => showView('explore'));

    // search — Velo UI morphing search + suggestion box
    const onType = U.debounce(() => runSuggest(), 300);
    qInput.addEventListener('input', () => {
      qClear.hidden = !qInput.value;
      const v = qInput.value.trim();
      if (!v) { showSuggestHome(); return; }
      if (v.length >= 2) { showSuggestLoading(v); onType(); }
      else { showSuggestHome(); }
    });
    qInput.addEventListener('focus', () => {
      if (qInput.value.trim().length >= 2) runSuggest();
      else showSuggestHome();
    });
    qInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { hideSuggest(); qInput.blur(); }
    });
    qInput.addEventListener('blur', () => { setTimeout(() => { if (!document.querySelector('.search-wrap:hover')) hideSuggest(); }, 180); });
    $('#searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = qInput.value.trim();
      if (!q) return;
      hideSuggest();
      runSearch(q);
      qInput.blur();
    });
    qClear.addEventListener('click', () => {
      qInput.value = '';
      qClear.hidden = true;
      hideSuggest();
      App.query = '';
      if (App.category) return;
      showView('explore');
      qInput.focus();
      showSuggestHome();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('.search-wrap')) hideSuggest();
    });
    if (window.VeloUI) {
      VeloUI.on('switch', onSettingSwitch);
      VeloUI.on('tab', (d) => {
        if (!d) return;
        if (d.group === 'resSort') { App.resultSort = d.value; renderResultsList(); }
        else if (d.group === 'theme') { S.setSettings({ theme: d.value }, { immediate: true }); applyTheme(); syncStyleTabs(); toast(d.value === 'dark' ? '다크모드로 바꿨어요' : d.value === 'light' ? '라이트모드로 바꿨어요' : '시스템 테마를 따릅니다'); }
        else if (d.group === 'style') {
          S.setSettings({ style: d.value }, { immediate: true });
          applyStyle();
          syncStyleTabs();
          const applied = effectiveStyle() === d.value;
          if (applied) toast(({ light: '라이트', dark: '다크', satellite: '위성', terrain: '지형' })[d.value] + ' 지도로 바꿨어요');
          else toast('다크 지도는 화면 테마를 다크로 바꾸면 적용돼요');
        }
      });
    }

    // category chips
    Array.prototype.forEach.call(chips.querySelectorAll('.chip'), (chip) => {
      chip.addEventListener('click', () => toggleCategory(chip.dataset.cat));
    });

    // controls
    $('#gpsBtn').addEventListener('click', locateAndFollow);
    $('#zoomIn').addEventListener('click', () => App.engine.zoomBy(1));
    $('#zoomOut').addEventListener('click', () => App.engine.zoomBy(-1));
    $('#compassBtn').addEventListener('click', () => {
      if (!App.engine) return;
      if (App.engine.caps && App.engine.caps.rotate === false) { toast('카카오 지도에서는 회전을 지원하지 않습니다'); return; }
      App.engine.resetBearing(); syncCompass();
    });
    wireLayers();
    const mBtn = $('#measureBtn');
    if (mBtn) mBtn.addEventListener('click', toggleMeasure);
    if ($('#measureUndo')) $('#measureUndo').addEventListener('click', () => { App.measure.points.pop(); syncMeasure(); });
    if ($('#measureClear')) $('#measureClear').addEventListener('click', () => { App.measure.points = []; syncMeasure(); });
    if ($('#measureDone')) $('#measureDone').addEventListener('click', stopMeasure);
    const wb = $('#weatherBadge');
    if (wb) wb.addEventListener('click', () => { updateWeather(true); });
    const tb = $('#trafficBadge');
    if (tb) tb.addEventListener('click', () => { if (App.traffic.on) { App.view = 'traffic'; renderTrafficView(); openPanel(); loadTrafficData(); } });
    updateWeather();

    // pick bar
    $('#pickCancel').addEventListener('click', cancelPick);
    $('#pickOk').addEventListener('click', confirmPick);

    // panel grip drag (mobile)
    const grip = $('#panelGrip');
    let dragY = null;
    grip.addEventListener('pointerdown', (e) => { dragY = e.clientY; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener('pointermove', (e) => {
      if (dragY == null) return;
      const dy = Math.max(0, e.clientY - dragY);
      panel.style.transform = 'translateY(' + dy + 'px)';
    });
    grip.addEventListener('pointerup', (e) => {
      const dy = Math.max(0, e.clientY - (dragY == null ? e.clientY : dragY));
      dragY = null;
      panel.style.transform = '';
      if (dy > 70) closePanel();
    });

    const navMuteBtn = $('#navMute'), navRecBtn = $('#navRecenter'), navSimBtn = $('#navSim'), navEndBtn = $('#navEnd');
    if (navMuteBtn) navMuteBtn.addEventListener('click', () => setNavMute(!Nav.muted));
    if (navRecBtn) navRecBtn.addEventListener('click', navRecenter);
    if (navSimBtn) navSimBtn.addEventListener('click', () => { if (Nav.sim) stopSim(); else startSim(false); });
    if (navEndBtn) navEndBtn.addEventListener('click', stopNav);

    const nmPrev = $('#nmPrev'), nmToggle = $('#nmToggle'), nmNext = $('#nmNext'), nmLaunch = $('#nmLaunch'), nmMain = $('#nmMain');
    if (nmPrev) nmPrev.addEventListener('click', () => musicCommand('prev'));
    if (nmToggle) nmToggle.addEventListener('click', () => musicCommand('toggle'));
    if (nmNext) nmNext.addEventListener('click', () => musicCommand('next'));
    if (nmLaunch) nmLaunch.addEventListener('click', () => openVeloMusic('open'));
    if (nmMain) nmMain.addEventListener('click', () => openVeloMusic('open'));

    S.on((what) => {
      if (what === 'places') {
        if (App.engine) App.engine.showSaved(S.places);
        if (App.view === 'saved') renderSaved();
        if (App.view === 'explore') renderExplore();
        pushWidgetState();
      }
      if (what === 'recent' || what === 'route' || what === 'routes' || what === 'settings') pushWidgetState();
    });
    window.Sync.on(() => { if (App.view === 'settings') renderAccount(); });
    movePill();
  }

  function goBack() {
    if (App.view === 'detail' || App.view === 'save') {
      if (App.detailFrom === 'saved') showView('saved');
      else if (App.detailFrom === 'route') showView('route');
      else if (App.detailFrom === 'results' && App.results.length) { App.view = 'results'; renderResultsList(); openPanel(); }
      else showView('explore');
    } else if (App.view === 'results') closePanel();
    else if (App.view === 'busroute') { App.view = 'busstop'; renderBusStop(); openPanel(); }
    else if (App.view === 'busstop') { App.view = 'route'; renderRoute(); openPanel(); }
    else if (App.view === 'subway' || App.view === 'cctv') closePanel();
    else closePanel();
  }

  function setHead(title, sub, opts) {
    body.scrollTop = 0;
    titleEl.textContent = title;
    subEl.textContent = sub || '';
    const o = opts || {};
    backBtn.hidden = !o.back;
    closeBtn.hidden = !!o.noClose;
    foot.hidden = !o.foot;
    if (o.foot) foot.innerHTML = o.foot; else foot.innerHTML = '';
    I.mount(foot);
    if (panel) panel.classList.remove('is-detail');
  }

  /* Velo Flow — Water Flow panel transition: tabs/sheets 200ms, detail open 380ms */
  const FLOW_EASE = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
  const FLOW_OPEN = 380, FLOW_CLOSE = 280, FLOW_TAB = 200;
  function reducedMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function flowPanel(kind) {
    if (!body) return;
    body.classList.remove('flow-in', 'is-detail-flow');
    if (!body.firstElementChild) return;
    void body.offsetWidth;
    body.classList.add(kind === 'open' ? 'is-detail-flow' : 'flow-in');
  }
  function captureFlowSrc(el) {
    if (!el || !el.querySelector) return null;
    const out = {};
    const ico = el.querySelector('.row-ico');
    if (ico) {
      const r = ico.getBoundingClientRect();
      if (r.width && r.height) {
        const cs = getComputedStyle(ico);
        out.ico = { rect: r, html: ico.innerHTML, bg: cs.backgroundColor, color: cs.color };
      }
    }
    const ttl = el.querySelector('.row-title');
    if (ttl) {
      const r2 = ttl.getBoundingClientRect();
      if (r2.width && r2.height) out.ttl = { rect: r2, text: ttl.textContent };
    }
    return (out.ico || out.ttl) ? out : null;
  }
  function runPlaceFlow(src) {
    if (!src || reducedMotion() || !body) return;
    const toIco = body.querySelector('.detail-mark');
    const toTtl = body.querySelector('.detail-name');
    if (src.ico && toIco) {
      const a = src.ico.rect, b = toIco.getBoundingClientRect();
      if (a.width && b.width && b.width > 0) {
        const g = document.createElement('div');
        g.className = 'flow-ghost';
        g.innerHTML = src.ico.html;
        g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;border-radius:10px;background:' + src.ico.bg + ';color:' + src.ico.color;
        const gs = g.querySelector('svg'); if (gs) gs.style.cssText = 'width:18px;height:18px';
        document.body.appendChild(g);
        toIco.style.opacity = '0';
        const dx = b.left - a.left, dy = b.top - a.top, sx = b.width / a.width, sy = b.height / a.height;
        try {
          const an = g.animate([
            { transform: 'translate(0,0) scale(1)', opacity: 1 },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 1 }
          ], { duration: FLOW_OPEN, easing: FLOW_EASE, fill: 'forwards' });
          const done = () => { g.remove(); toIco.style.opacity = ''; };
          an.onfinish = done; an.oncancel = done;
        } catch (e) { g.remove(); toIco.style.opacity = ''; }
      }
    }
    if (src.ttl && toTtl) {
      const a = src.ttl.rect, b = toTtl.getBoundingClientRect();
      if (a.width && b.height) {
        const csT = getComputedStyle(toTtl);
        const g2 = document.createElement('div');
        g2.className = 'flow-ghost is-title';
        g2.textContent = src.ttl.text;
        g2.style.cssText = 'left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px;font-family:' + csT.fontFamily + ';font-size:' + csT.fontSize + ';font-weight:' + csT.fontWeight + ';letter-spacing:' + csT.letterSpacing + ';line-height:' + csT.lineHeight + ';color:' + csT.color + ';transform-origin:left top;';
        document.body.appendChild(g2);
        toTtl.style.opacity = '0';
        const dx = a.left - b.left, dy = a.top - b.top;
        const s = Math.max(0.4, Math.min(2.4, a.height / Math.max(1, b.height)));
        try {
          const an = g2.animate([
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', opacity: 0.6 },
            { transform: 'translate(0,0) scale(1)', opacity: 1 }
          ], { duration: FLOW_OPEN, easing: FLOW_EASE, fill: 'forwards' });
          const done = () => { g2.remove(); toTtl.style.opacity = ''; };
          an.onfinish = done; an.oncancel = done;
        } catch (e) { g2.remove(); toTtl.style.opacity = ''; }
      }
    }
  }

  function openPanel() {
    panel.classList.add('open');
    document.body.classList.add('panel-open');
  }
  function syncMiniSheet() {
    const el = document.getElementById('miniSheet');
    if (!el) return;
    const t = document.getElementById('msTitle'), sub = document.getElementById('msSub');
    if (t) t.textContent = App.view && App.view !== 'explore' ? (panel.querySelector('.panel-title') ? panel.querySelector('.panel-title').textContent : '탐색') : '탐색';
    if (sub) sub.textContent = (App.view && App.view !== 'explore') ? '탭해서 내용 다시 열기' : (App.fix ? '현위치 주변을 찾아보세요' : '지도에서 장소를 누르거나 검색해 보세요');
  }
  function markDock(view) {
    Array.prototype.forEach.call(dock.querySelectorAll('.dock-btn'), (b) => {
      b.setAttribute('aria-current', b.dataset.tab === dockTabFor(view) ? 'true' : 'false');
    });
    movePill();
  }
  /** 지도에 그려진 길찾기 경로선·출발/도착 마커·경유 하이라이트를 모두 지운다. */
  function clearRouteFromMap() {
    if (App.engine) {
      try { if (App.engine.clearRoute) App.engine.clearRoute(); } catch (e) {}
      try { if (App.engine.setEndpoints) App.engine.setEndpoints(null, null); } catch (e) {}
    }
    const r = App.route;
    r.from = null; r.to = null; r.data = null; r.error = null; r.loading = false;
    r.transit = null; r.transitPlan = null; r.transitError = null; r.transitLoading = false;
    r.showSteps = false; r.suggestFor = null;
    r.seq = (r.seq || 0) + 1;
    App.transitSeq = (App.transitSeq || 0) + 1;
    App.transitStops = [];
    try { if (Nav && Nav.plan) Nav.plan = null; } catch (e) {}
    try { hideSuggest(); } catch (e) {}
    clearRouteAlerts();
  }

  /** '길찾기' 화면을 벗어나는 순간 지도 경로를 자동으로 지운다. */
  function ensureLeftRoute(nextView) {
    if (App.view === 'route' && nextView !== 'route') clearRouteFromMap();
  }

  /** 패널을 완전히 닫고 탐색 화면을 비운다 — 모바일(시트 내림)·데스크톱 모두. */
  function closePanel(keepView) {
    panel.classList.remove('open');
    panel.classList.remove('is-detail');
    document.body.classList.remove('panel-open');
    try { syncMiniSheet(); } catch (e) {}
    hideSuggest();
    App.confirmId = null;
    if (keepView) return;
    if (App.view === 'route') clearRouteFromMap();
    if (App.view !== 'explore') {
      App.view = 'explore';
      App.activeResultId = null;
      markDock('explore');
      renderExplore();
    }
  }

  function showView(view, opts) {
    ensureLeftRoute(view);
    App.view = view;
    App.confirmId = null;
    markDock(view);
    if (view === 'explore') renderExplore();
    else if (view === 'saved') renderSaved();
    else if (view === 'route') renderRoute();
    else if (view === 'settings') renderSettings();
    if (!(opts && opts.noOpen)) openPanel();
    try { syncMiniSheet(); } catch (e) {}
    if (view === 'explore' && (opts && opts.silent)) return;
  }
  function dockTabFor(view) {
    if (view === 'saved') return 'saved';
    if (view === 'settings') return 'settings';
    if (view === 'route') return 'route';
    return 'explore';
  }
  function movePill() {
    const tab = dockTabFor(App.view);
    const btn = dock.querySelector('.dock-btn[data-tab="' + tab + '"]');
    if (!btn || !dockPill) return;
    dockPill.style.left = btn.offsetLeft + 'px';
    dockPill.style.width = btn.offsetWidth + 'px';
  }

  function syncCompass() {
    const btn = $('#compassBtn');
    if (!btn || !App.engine) return;
    const b = App.engine.getBearing ? App.engine.getBearing() : 0;
    btn.style.setProperty('--rot', b + 'deg');
    const svg = btn.querySelector('svg');
    if (svg) svg.style.transform = 'rotate(' + (-b) + 'deg)';
    btn.classList.toggle('north', Math.abs(b) < 1);
  }

  /* ------------------------------------------------------------------ */
  /* explore                                                             */
  /* ------------------------------------------------------------------ */
  function distToMe(p) {
    const ref = App.fix || (App.engine && App.engine.getCenter());
    if (!ref || !p || !isFinite(p.lat)) return '';
    return U.fmtDist(U.haversine(ref, p));
  }

  function distNumToMe(p) {
    const ref = App.fix || (App.engine && App.engine.getCenter());
    if (!ref || !p || !isFinite(p.lat)) return Infinity;
    return U.haversine(ref, p);
  }
  const KAKAO_CAT = { CE7: 'cafe', FD6: 'food', CS2: 'store', SW8: 'subway', PK6: 'parking', HP8: 'hospital', BK9: 'bank', OL7: 'fuel', AT4: 'park', MT1: 'store', CT1: 'park' };
  const CAT_FILTERS = [['cafe', '카페', 'cafe'], ['food', '음식점', 'food'], ['store', '편의점', 'store'], ['subway', '지하철역', 'subway'], ['parking', '주차장', 'parking'], ['hospital', '병원·약국', 'hospital'], ['bank', '은행·ATM', 'bank'], ['fuel', '주유·충전', 'fuel'], ['park', '공원·산책', 'park']];
  function normCat(item) {
    if (!item) return 'point';
    let k = String(item.cat || item.kind || 'point');
    if (KAKAO_CAT[k]) k = KAKAO_CAT[k];
    if (/^(cafe|coffee)$/i.test(k)) return 'cafe';
    if (/^(restaurant|fast_food|food|bakery)$/i.test(k)) return 'food';
    if (/^(convenience|supermarket|store)$/i.test(k)) return 'store';
    if (/^(subway|railway|train_station)$/i.test(k)) return 'subway';
    if (/^(parking)$/i.test(k)) return 'parking';
    if (/^(hospital|pharmacy|clinic|doctors)$/i.test(k)) return 'hospital';
    if (/^(bank|atm)$/i.test(k)) return 'bank';
    if (/^(fuel|charging_station)$/i.test(k)) return 'fuel';
    if (/^(park|garden)$/i.test(k)) return 'park';
    return k;
  }
  function catLabelOf(item) {
    const k = normCat(item);
    const hit = CAT_FILTERS.find((c) => c[0] === k);
    if (hit) return hit[1];
    return kindLabel(item);
  }

  function rowHtml(item, opts) {
    const o = opts || {};
    const icon = I.cat(item.cat || item.kind || 'point');
    const sub = o.sub != null ? o.sub : (item.address || (item.memo || ''));
    const meta = o.meta != null ? o.meta : distToMe(item);
    return '<button type="button" class="row" data-act="' + (o.act || 'open-place') + '" data-id="' + U.esc(item.id || '') + '" data-idx="' + (o.idx != null ? o.idx : '') + '">' +
      '<span class="row-ico" data-cat="' + U.esc(item.cat || item.kind || 'other') + '">' + icon + '</span>' +
      '<span class="row-main"><span class="row-title">' + U.esc(item.name || '장소') + '</span>' +
      (sub ? '<span class="row-sub">' + U.esc(sub) + '</span>' : '') + '</span>' +
      (meta ? '<span class="row-meta">' + U.esc(meta) + '</span>' : '') +
      '<span class="row-go">' + I.svg('chevron') + '</span></button>';
  }

  function renderExplore() {
    setHead('탐색', App.fix ? '현위치 주변을 찾아보세요' : '주변을 찾아보세요', { noClose: false });
    const home = S.places.find((p) => p.cat === 'home');
    const work = S.places.find((p) => p.cat === 'work');
    const recents = S.state.recent.slice(0, 4);
    const routes = S.state.routeHistory.slice(0, 3);
    const saved = S.places.filter((p) => p.cat !== 'home' && p.cat !== 'work').slice(0, 4);
    let html = '';

    html += '<div class="home-row">' +
      '<button type="button" class="home-btn" data-act="goto-cat" data-cat="home">' +
      '<span class="home-ico">' + I.svg('home') + '</span><span class="home-main"><b>집으로</b><small>' + (home ? U.esc(home.name) : '눌러서 등록') + '</small></span>' +
      '<span class="home-go">' + I.svg(home ? 'route' : 'plus') + '</span></button>' +
      '<button type="button" class="home-btn" data-act="goto-cat" data-cat="work">' +
      '<span class="home-ico work">' + I.svg('work') + '</span><span class="home-main"><b>회사·학교로</b><small>' + (work ? U.esc(work.name) : '눌러서 등록') + '</small></span>' +
      '<span class="home-go">' + I.svg(work ? 'route' : 'plus') + '</span></button>' +
      '</div>';

    html += '<div class="quick">' +
      '<button type="button" data-act="locate"><span>' + I.svg('locate') + '</span><b>현위치</b><small>' + (App.fix ? '내 주변 보기' : '위치 켜기') + '</small></button>' +
      '<button type="button" data-act="cat" data-cat="cafe"><span>' + I.svg('cafe') + '</span><b>카페</b><small>주변 1.5km</small></button>' +
      '<button type="button" data-act="cat" data-cat="food"><span>' + I.svg('food') + '</span><b>음식점</b><small>맛집 찾기</small></button>' +
      '<button type="button" data-act="cat" data-cat="hospital"><span>' + I.svg('hospital') + '</span><b>병원·약국</b><small>급할 때</small></button>' +
      '</div>';

    if (routes.length) {
      html += '<div class="sec-label">최근 길찾기<button type="button" data-act="clear-routes">모두 지우기</button></div><div class="list">';
      routes.forEach((r) => {
        html += '<div class="row saved-row"><button type="button" class="row-hit" data-act="rerun-route" data-id="' + U.esc(r.id) + '">' +
          '<span class="row-ico" data-cat="point">' + I.svg(r.mode === 'walk' ? 'walk' : r.mode === 'transit' ? 'transit' : 'car') + '</span>' +
          '<span class="row-main"><span class="row-title">' + U.esc(r.from.label || '출발') + ' → ' + U.esc(r.to.label || '도착') + '</span>' +
          '<span class="row-sub">' + (r.mode === 'walk' ? '도보' : r.mode === 'transit' ? '대중교통' : '자동차') + (r.distance ? ' · ' + U.fmtDist(r.distance) : '') + (r.duration ? ' · ' + U.fmtDur(r.duration) : '') + '</span></span></button>' +
          '<button type="button" class="icon-btn danger" data-act="del-route" data-id="' + U.esc(r.id) + '" aria-label="기록 삭제">' + I.svg('x') + '</button></div>';
      });
      html += '</div>';
    }

    if (recents.length) {
      html += '<div class="sec-label">최근 검색<button type="button" data-act="clear-recent">지우기</button></div><div class="list">';
      recents.forEach((r, i) => {
        html += '<div class="row saved-row"><button type="button" class="row-hit" data-act="recent" data-idx="' + i + '">' +
          '<span class="row-ico" data-cat="point">' + I.svg('clock') + '</span>' +
          '<span class="row-main"><span class="row-title">' + U.esc(r.text || r.name || '장소') + '</span>' +
          '<span class="row-sub">' + U.esc(r.address || (r.lat.toFixed(4) + ', ' + r.lng.toFixed(4))) + '</span></span></button>' +
          '<button type="button" class="icon-btn" data-act="recent-del" data-idx="' + i + '" aria-label="검색 기록 삭제">' + I.svg('x') + '</button></div>';
      });
      html += '</div>';
    }

    if (saved.length) {
      html += '<div class="sec-label">내 장소<button type="button" data-act="go-saved">전체 보기</button></div><div class="list">';
      saved.forEach((p) => { html += rowHtml(Object.assign({}, p, { kind: p.cat }), { act: 'open-saved', sub: p.memo || p.address, meta: distToMe(p) }); });
      html += '</div>';
    }

    html += '<div class="card tip">' +
      '<div class="card-ico">' + I.svg('sparkle') + '</div>' +
      '<div><b>설치 없이 바로 쓰는 지도</b><p>검색·주변 탐색·장소 저장·길찾기·내비게이션까지 바로 쓸 수 있어요. 카카오맵과 한국 장소 검색도 기본으로 연결돼 있습니다.</p>' +
      '<button type="button" class="btn tint" data-act="open-settings">지도 설정</button></div></div>';

    body.innerHTML = html;
    I.mount(body);
    flowPanel('tab');
  }

  /* ------------------------------------------------------------------ */
  /* search                                                              */
  /* ------------------------------------------------------------------ */
  function nearPoint() {
    return App.fix || (App.engine ? App.engine.getCenter() : null);
  }

  const sgBox = () => $('#suggestBox');
  function hideSuggest() { const b = sgBox(); if (b) { b.hidden = true; b.innerHTML = ''; } }
  function showSuggestBox(html) {
    const b = sgBox();
    if (!b) return;
    b.innerHTML = html;
    b.hidden = false;
    if (window.I) I.mount(b);
    if (window.VeloUI) VeloUI.mountTabs(b);
  }
  function showSuggestLoading(q) {
    showSuggestBox('<div class="sg-h"><span>“' + U.esc(q) + '” 검색 중</span><span class="search-spin" style="display:inline-grid"><i></i></span></div>' +
      '<div class="list">' + new Array(2).fill('<div class="skeleton" style="height:48px"></div>').join('') + '</div>');
  }
  function showSuggestHome() {
    const recents = S.state.recent.slice(0, 5);
    const hot = ['카페', '맛집', '주유소', '약국', '지하철역', '주차장'];
    const cats = [['cafe', '카페', 'cafe'], ['food', '음식점', 'food'], ['store', '편의점', 'store'], ['subway', '지하철역', 'subway'], ['park', '공원', 'park']];
    let html = '';
    if (recents.length) {
      html += '<div class="sg-h"><span>최근 검색</span><button type="button" data-act="sug-clear-recent">지우기</button></div><div class="sg-chips">' +
        recents.map((r, i) => '<button type="button" class="sg-chip" data-act="sug-recent" data-idx="' + i + '">' + I.svg('clock') + U.esc(r.text || r.name || '장소') + '</button>').join('') + '</div>';
    }
    html += '<div class="sg-h"><span>추천 검색어</span></div><div class="sg-chips">' +
      hot.map((t) => '<button type="button" class="sg-chip" data-act="sug-term" data-v="' + U.esc(t) + '">' + I.svg('sparkle') + U.esc(t) + '</button>').join('') + '</div>';
    html += '<div class="sg-h"><span>주변 카테고리</span></div><div class="sg-chips">' +
      cats.map((c) => '<button type="button" class="sg-chip" data-act="sug-cat" data-cat="' + c[0] + '">' + I.svg(c[2]) + c[1] + '</button>').join('') + '</div>';
    showSuggestBox(html);
  }
  function renderSuggestList(list, q) {
    App.suggestList = list || [];
    if (!App.suggestList.length) {
      showSuggestBox('<div class="sg-h"><span>“' + U.esc(q) + '”</span></div><div class="sg-empty">제안이 없어요. Enter를 누르면 그대로 검색합니다.</div>' +
        '<div class="sheet-actions" style="padding:0 6px 4px"><button type="button" class="btn solid wide" data-act="sug-term" data-v="' + U.esc(q) + '">“' + U.esc(q) + '” 검색</button></div>');
      return;
    }
    let html = '<div class="sg-h"><span>추천 장소</span><span>' + App.suggestList.length + '곳</span></div>';
    App.suggestList.slice(0, 7).forEach((it, i) => {
      const dist = distToMe(it);
      html += '<button type="button" class="sg-row" data-act="sug-open" data-idx="' + i + '" role="option">' +
        '<span class="sg-ico">' + I.cat(normCat(it)) + '</span>' +
        '<span class="sg-main"><b>' + U.esc(it.name || '장소') + '</b><small>' + U.esc(it.address || '') + '</small></span>' +
        (dist ? '<span class="sg-meta">' + U.esc(dist) + '</span>' : '') + '</button>';
    });
    html += '<div class="sg-h" style="padding-top:8px"><span>더 찾기</span></div><div class="sg-chips">' +
      ['카페', '맛집', '약국'].map((t) => '<button type="button" class="sg-chip" data-act="sug-term" data-v="' + U.esc(q + ' ' + t) + '">' + I.svg('search') + U.esc(q + ' ' + t) + '</button>').join('') + '</div>';
    showSuggestBox(html);
  }
  async function runSuggest() {
    const q = qInput.value.trim();
    qClear.hidden = !q;
    if (q.length < 2) { showSuggestHome(); return; }
    const seq = ++App.searchSeq;
    const spin = $('#qSpin'); if (spin) spin.hidden = false;
    showSuggestLoading(q);
    try {
      const list = App.engineName === 'kakao' && App.engine.suggest
        ? await App.engine.suggest(q, nearPoint())
        : await Geo.suggest(q, nearPoint());
      if (seq !== App.searchSeq) return;
      renderSuggestList(list, q);
    } catch (e) {
      if (seq !== App.searchSeq) return;
      showSuggestBox('<div class="sg-empty">검색 제안을 불러오지 못했습니다. Enter를 눌러 검색해 보세요.</div>');
    } finally {
      if (seq === App.searchSeq) { const sp = $('#qSpin'); if (sp) sp.hidden = true; }
    }
  }

  async function runSearch(q) {
    const seq = ++App.searchSeq;
    App.query = q;
    App.category = null;
    markChips(null);
    setResultsShell(q, '장소와 주소를 찾는 중…');
    try {
      const list = App.engineName === 'kakao' && App.engine.search
        ? await App.engine.search(q, nearPoint())
        : await Geo.search(q, nearPoint());
      if (seq !== App.searchSeq) return;
      showResults(list, { query: q });
      if (list.length) S.pushRecent({ text: q, lat: list[0].lat, lng: list[0].lng, address: list[0].address });
    } catch (e) {
      if (seq !== App.searchSeq) return;
      body.innerHTML = '<div class="warn">검색에 실패했습니다: ' + U.esc(e.message || '') + '</div>' +
        '<div class="sheet-actions"><button class="btn ghost" data-act="retry-search">다시 시도</button></div>';
    }
  }

  function setResultsShell(q, note) {
    setHead(q ? '“' + q + '”' : '검색', note || '검색 중…', { noClose: false });
    body.innerHTML = '<div class="list">' + new Array(4).fill('<div class="skeleton"></div>').join('') + '</div>';
    openPanel();
  }

  const RES_SORTS = [{ key: 'relevance', label: '관련도' }, { key: 'distance', label: '가까운 순' }, { key: 'name', label: '이름순' }];

  function showResults(list, info) {
    App.results = list || [];
    App.resultQuery = (info && info.query) || '';
    App.resultLabel = '';
    App.resultSort = 'relevance';
    App.resultFilter = 'all';
    App.activeResultId = null;
    ensureLeftRoute('results');
    App.view = 'results';
    renderResultsList();
    openPanel();
  }

  function resultDisplayList() {
    let list = App.results.map((item, i) => ({ item: item, idx: i }));
    if (App.resultFilter !== 'all') list = list.filter((x) => normCat(x.item) === App.resultFilter);
    if (App.resultSort === 'distance') list.sort((a, b) => distNumToMe(a.item) - distNumToMe(b.item));
    else if (App.resultSort === 'name') list.sort((a, b) => String(a.item.name || '').localeCompare(String(b.item.name || ''), 'ko'));
    return list;
  }

  function renderResultsList() {
    const q = App.resultQuery;
    const n = App.results.length;
    if (!n) {
      setHead(q ? '“' + q + '”' : '검색 결과', '결과가 없어요', { noClose: false });
      body.innerHTML = '<div class="empty"><div class="empty-ico">' + I.svg('search') + '</div>' +
        '<b>검색 결과가 없어요</b><p>' + (q ? '다른 낱말이나 더 넓은 지역으로 찾아보세요.' : '지도에서 위치를 눌러 이 주소를 확인할 수도 있어요.') + '</p></div>' +
        '<div class="sheet-actions"><button class="btn ghost" data-act="open-settings">지도 설정</button></div>';
      if (App.engine) App.engine.showResults([], null);
      I.mount(body);
      flowPanel('tab');
      return;
    }
    const counts = {};
    App.results.forEach((it) => { const k = normCat(it); counts[k] = (counts[k] || 0) + 1; });
    const filters = CAT_FILTERS.filter((c) => counts[c[0]]);
    if (App.resultFilter !== 'all' && !counts[App.resultFilter]) App.resultFilter = 'all';
    const list = resultDisplayList();
    const near = distNumToMe({ lat: (App.fix || App.engine.getCenter()).lat, lng: (App.fix || App.engine.getCenter()).lng });
    const sortLabel = ({ relevance: '관련도 순', distance: '가까운 순', name: '이름순' })[App.resultSort];
    setHead(q ? '“' + q + '”' : (App.resultLabel || '검색 결과'), (App.resultFilter === 'all' ? n + '곳' : list.length + '곳') + ' · ' + sortLabel, { noClose: false });
    let html = '<div class="res-toolbar">' +
      (window.VeloUI ? VeloUI.tabsHtml('resSort', RES_SORTS, App.resultSort) : '') +
      (filters.length > 1 ? '<div class="fchips">' +
        '<button type="button" class="fchip ' + (App.resultFilter === 'all' ? 'on' : '') + '" data-act="res-filter" data-v="all">전체 ' + n + '</button>' +
        filters.map((c) => '<button type="button" class="fchip ' + (App.resultFilter === c[0] ? 'on' : '') + '" data-act="res-filter" data-v="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' : '') +
      '</div>';
    html += '<div class="res-count"><span>장소 <b>' + list.length + '</b>곳</span><span>지도 핀과 바로 연동</span></div>';
    if (!list.length) {
      html += '<div class="empty"><div class="empty-ico">' + I.svg('filter') + '</div><b>이 카테고리 결과가 없어요</b><p>다른 필터를 골라 보세요.</p></div>';
    } else {
      html += '<div class="res-list">';
      list.forEach((x) => {
        const item = x.item;
        const key = String(item.id != null ? item.id : 'idx' + x.idx);
        const saved = S.findNear(item.lat, item.lng, 25);
        const active = App.activeResultId != null && String(App.activeResultId) === key;
        const cat = normCat(item);
        const opening = item.tags && item.tags.opening ? String(item.tags.opening).slice(0, 12) : '';
        html += '<div class="res-card' + (active ? ' is-active' : '') + '" data-res-id="' + U.esc(key) + '">' +
          '<button type="button" class="row-hit" data-act="open-place" data-idx="' + x.idx + '" data-id="' + U.esc(item.id || '') + '" style="padding:0;gap:11px">' +
          '<span class="res-thumb is-skel" data-thumb-idx="' + x.idx + '">' + I.cat(cat) + '<span class="res-num">' + (x.idx + 1) + '</span></span>' +
          '<span class="res-main">' +
          '<span class="res-title">' + U.esc(item.name || '장소') + '</span>' +
          '<span class="res-meta"><span class="res-cat">' + I.svg(CAT_FILTERS.some((c) => c[0] === cat) ? cat : 'pin') + catLabelOf(item) + '</span>' +
          (isFinite(distNumToMe(item)) && distNumToMe(item) < 1e9 ? '<span class="res-dist">' + U.fmtDist(distNumToMe(item)) + '</span>' : '') +
          (opening ? '<span class="res-open">' + U.esc(opening) + '</span>' : '') + '</span>' +
          '<span class="res-addr">' + U.esc(item.address || (item.memo || '주소 없음')) + '</span>' +
          '</span></button>' +
          '<span class="res-actions">' +
          '<button type="button" class="res-act" data-act="res-route" data-idx="' + x.idx + '" aria-label="길찾기">' + I.svg('route') + '</button>' +
          '<button type="button" class="res-act' + (saved ? ' on' : '') + '" data-act="res-save" data-idx="' + x.idx + '" aria-label="' + (saved ? '저장 해제' : '저장') + '">' + I.svg(saved ? 'starFill' : 'bookmark') + '</button>' +
          '</span></div>';
      });
      html += '</div>';
    }
    body.innerHTML = html;
    I.mount(body);
    if (window.VeloUI) VeloUI.mountTabs(body);
    flowPanel('tab');
    const shownItems = list.map((x) => x.item);
    const shownIdx = shownItems.indexOf(App.results.find((r) => String(r.id) === String(App.activeResultId)));
    if (App.engine) App.engine.showResults(shownItems, App.activeResultId);
    hydrateResultThumbs(list);
    const act = body.querySelector('.res-card.is-active');
    if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    void near;
  }

  async function hydrateResultThumbs(list) {
    if (!window.Photo) return;
    const token = S.settings.mapillaryToken || '';
    const fkey = S.settings.foursquareKey || '';
    if (!token && !fkey) return;
    const queue = list.slice(0, 10);
    let i = 0;
    const worker = async () => {
      while (i < queue.length) {
        const x = queue[i++];
        const item = x.item;
        const box = body.querySelector('[data-thumb-idx="' + x.idx + '"]');
        if (!box) continue;
        let photo = null;
        try { photo = await Photo.photoFor(item.lat, item.lng, { name: item.name, foursquareKey: fkey, mapillaryToken: token }); } catch (e) {}
        const live = body.querySelector('[data-thumb-idx="' + x.idx + '"]');
        if (!live) continue;
        if (!photo || !photo.url) { live.classList.remove('is-skel'); continue; }
        const img = document.createElement('img');
        img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        img.addEventListener('load', () => { img.classList.add('is-loaded'); live.classList.remove('is-skel'); }, { once: true });
        img.addEventListener('error', () => { live.classList.remove('is-skel'); img.remove(); }, { once: true });
        img.src = photo.url;
        live.appendChild(img);
      }
    };
    for (let w = 0; w < 3; w++) worker();
  }

  function toggleResultSave(idx) {
    const item = App.results[idx];
    if (!item) return;
    const existing = S.findNear(item.lat, item.lng, 25);
    if (existing) { S.remove(existing.id); toast('저장에서 뺐어요'); }
    else {
      const cat = normCat(item);
      S.add({ name: item.name || '장소', cat: ['cafe', 'food', 'store', 'subway', 'parking', 'home', 'work', 'want', 'other'].indexOf(cat) >= 0 ? cat : 'want', lat: item.lat, lng: item.lng, address: item.address || '', memo: '' });
      toast('내 장소에 저장했어요');
    }
    renderResultsList();
  }

  function toggleCategory(cat) {
    if (App.category === cat) { App.category = null; markChips(null); showView('explore'); return; }
    App.category = cat;
    App.query = '';
    qInput.value = '';
    qClear.hidden = true;
    markChips(cat);
    runCategory(cat);
  }

  function markChips(cat) {
    Array.prototype.forEach.call(chips.querySelectorAll('.chip'), (c) => c.classList.toggle('on', c.dataset.cat === cat));
  }

  async function runCategory(cat, centerOverride) {
    const label = Geo.CATS[cat] ? Geo.CATS[cat].label : '주변';
    const center = centerOverride || App.categoryCenter || nearPoint() || { lat: 37.5665, lng: 126.978 };
    ensureLeftRoute('results');
    App.view = 'results';
    setHead(label, '주변을 찾는 중…', { noClose: false });
    body.innerHTML = '<div class="list">' + new Array(3).fill('<div class="skeleton"></div>').join('') + '</div>';
    openPanel();
    try {
      const list = App.engineName === 'kakao' && App.engine.category
        ? await App.engine.category(cat, center)
        : await Geo.category(cat, center);
      App.results = list;
      const n = list.length;
      setHead(label, n ? '주변 ' + n + '곳 · 가까운 순' : '주변이 조용하네요', { noClose: false });
      if (n) {
        App.resultQuery = '';
        App.resultLabel = label;
        App.resultSort = 'distance';
        App.resultFilter = 'all';
        App.activeResultId = null;
        ensureLeftRoute('results');
        App.view = 'results';
        renderResultsList();
        if (App.engine) App.engine.showResults(list, null);
        if (list.length) S.setCamera(App.engine.getCenter());
        return;
      }
      if (!n) {
        body.innerHTML = '<div class="empty"><div class="empty-ico">' + I.svg(Geo.CATS[cat].icon) + '</div><b>' + label + '가 근처에 없어요</b><p>지도를 조금 이동한 뒤 다시 눌러 보세요. 카카오맵을 연결하면 한국 장소 데이터가 훨씬 풍부해집니다.</p></div>' +
          '<div class="sheet-actions"><button class="btn ghost" data-act="retry-cat" data-cat="' + cat + '">이 위치에서 다시</button><button class="btn solid" data-act="open-settings">카카오맵 연결</button></div>';
        I.mount(body);
        if (App.engine) App.engine.showResults([], null);
        return;
      }
      let html = '<div class="list">';
      list.forEach((item, i) => { html += rowHtml(item, { idx: i, act: 'open-place', sub: item.address, meta: distToMe(item) }); });
      html += '</div>';
      body.innerHTML = html;
      I.mount(body);
      flowPanel('tab');
      if (App.engine) App.engine.showResults(list, null);
      if (list.length) S.setCamera(App.engine.getCenter());
    } catch (e) {
      setHead(label, '불러오지 못했어요', { noClose: false });
      body.innerHTML = '<div class="warn">' + U.esc(e.message || '주변 검색에 실패했습니다') + '</div><div class="sheet-actions"><button class="btn ghost" data-act="retry-cat" data-cat="' + cat + '">다시 시도</button></div>';
    }
  }

  /* ------------------------------------------------------------------ */
  /* place detail + save                                                 */
  /* ------------------------------------------------------------------ */
  async function openPlace(place, opts) {
    const o = opts || {};
    App.detailFrom = o.from || 'results';
    App.activeId = place.id || null;
    App.activeResultId = place.id || null;
    let p = Object.assign({}, place);
    if (p.lat == null && p.lng == null) return;
    App.detail = p;
    App.detailExtra = null;
    App.detailExtraLoadedFor = null;
    App.roadview = { open: false, panoId: null, instance: null };
    App.detailSaved = S.findNear(p.lat, p.lng, 30);
    const seq = (App.detailSeq = (App.detailSeq || 0) + 1);
    const flowSrc = o.srcEl ? captureFlowSrc(o.srcEl) : null;
    // 시트는 기본 정보로 즉시 띄운다 — 주소·역지오코딩은 백그라운드로 채운다.
    renderDetail();
    openPanel();
    if (flowSrc) runPlaceFlow(flowSrc);
    if (App.engine) {
      // 상세로 이동하면 자동 추적을 잠시 끊어 watchPosition이 카메라를 되끌어오지 않게 한다
      releaseFollow();
      App.engine.flyTo(p.lat, p.lng, Math.max(App.engine.getCenter().zoom || 14, 16));
      if (App.engine.setActive) App.engine.setActive(p.id);
      if (App.results.length) App.engine.showResults(App.results, p.id);
    }
    replaceUrl(p);
    if (!p.address || !p.name || p.name === '지도 위치' || p.name === '장소' || !p.kind || !p.category) {
      enrichPlaceBasics(p, o, seq);
    }
    loadDetailExtra(p);
  }

  /** 주소·이름·카테고리가 비어 있을 때만 짧은 타임아웃으로 지오코딩해 시트에 점진적으로 채운다. */
  async function enrichPlaceBasics(p, o, seq) {
    const revP = App.engineName === 'kakao' && App.engine && App.engine.reverse && !(o && o.fromMap)
      ? App.engine.reverse(p.lat, p.lng)
      : Geo.reverse(p.lat, p.lng);
    const rev = await withTimeout(Promise.resolve(revP).catch(() => null), 2800, null);
    if (!rev || seq !== App.detailSeq) return;
    const cur = App.detail;
    if (!cur || Math.abs(cur.lat - p.lat) > 1e-6 || Math.abs(cur.lng - p.lng) > 1e-6) return;
    let changed = false;
    if (cur.pending) { cur.pending = false; changed = true; }
    if (!cur.address && rev.address) { cur.address = rev.address; changed = true; }
    if ((!cur.name || cur.name === '장소' || cur.name === '지도 위치') && rev.name) { cur.name = rev.name; changed = true; }
    if (!cur.phone && rev.phone) { cur.phone = rev.phone; changed = true; }
    if (!cur.kind && rev.kind) { cur.kind = rev.kind; changed = true; }
    if (!cur.category && rev.category) { cur.category = rev.category; changed = true; }
    if (!cur.categoryPath && rev.categoryPath) cur.categoryPath = rev.categoryPath;
    if (!cur.placeId && rev.placeId) { cur.placeId = String(rev.placeId); changed = true; }
    if (!cur.roadAddress && rev.roadAddress) cur.roadAddress = rev.roadAddress;
    if (!cur.jibunAddress && rev.jibunAddress) cur.jibunAddress = rev.jibunAddress;
    if (changed) patchDetail();
  }

  /** 사진을 다시 불러오지 않고 시트의 이름·주소·행만 갱신한다. */
  function patchDetail() {
    const p = App.detail;
    if (!p || App.view !== 'detail') return;
    const saved = App.detailSaved;
    const catText = p.categoryPath || p.category || kindLabel(p);
    const nameEl = body.querySelector('.dh-name');
    if (nameEl) nameEl.textContent = p.name || '장소';
    const catEl = body.querySelector('.dh-cat');
    if (catEl) { catEl.textContent = catText; }
    const bento = body.querySelector('#detailBento');
    if (bento) { bento.innerHTML = detailBentoHtml(p); I.mount(bento); }
    const circles = body.querySelector('#detailCircles');
    if (circles) { circles.innerHTML = detailCirclesHtml(p, saved); I.mount(circles); }
    const rows = body.querySelector('dl.detail-rows');
    if (rows) { rows.innerHTML = detailRowsHtml(p, saved); I.mount(rows); }
  }

  function replaceUrl(p) {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lat', p.lat.toFixed(6));
      url.searchParams.set('lng', p.lng.toFixed(6));
      url.searchParams.set('name', p.name || '');
      history.replaceState(null, '', url.pathname + '?' + url.searchParams.toString());
    } catch (e) {}
  }

  async function refineUrlPlace(lat, lng) {
    const rev = await Geo.reverse(lat, lng);
    if (App.detail && Math.abs(App.detail.lat - lat) < 1e-6) {
      if (rev.name && (!App.detail.name || App.detail.name === '지도 위치' || App.detail.name === '장소')) App.detail.name = rev.name;
      if (rev.address) App.detail.address = rev.address;
      patchDetail();
    }
  }

  function kindLabel(p) {
    let k = p.cat || p.kind;
    if (KAKAO_CAT[k]) k = KAKAO_CAT[k];
    const map = { home: '집', work: '학교·회사', food: '맛집', want: '가볼 곳', other: '내 장소', cafe: '카페', store: '편의점', subway: '지하철역', parking: '주차장', bus: '버스 정류장', train: '지하철역', hospital: '병원·약국', bank: '은행·ATM', fuel: '주유·충전', park: '공원·산책', place: '장소', point: '지도 위치' };
    if (map[k]) return map[k];
    if (/restaurant|fast_food/i.test(String(k))) return '음식점';
    if (/railway|station/i.test(String(k))) return '역';
    if (/bus_stop/i.test(String(k))) return '버스 정류장';
    return '장소';
  }

  function isBusPlace(p) {
    return /bus/i.test(String(p && (p.kind || p.cat || ''))) || /버스\s*정류/.test(String(p && p.name || '') + ' ' + String(p && p.address || ''));
  }
  function isSubwayPlace(p) {
    const blob = String((p && (p.kind || '')) || '') + ' ' + String((p && (p.category || p.categoryPath || '')) || '') + ' ' + String((p && p.name) || '');
    return /subway|SW8|지하철|전철/.test(blob);
  }

  /** 히어로 바로 아래 2열 요약 벤토 카드: 좌 = 거리/분류, 우 = 영업 상태/영업시간 */
  function detailBentoHtml(p) {
    const catText = p.categoryPath || p.category || kindLabel(p);
    let left;
    if (p.lat != null && p.lng != null && App.fix) {
      const d = U.haversine(App.fix, p);
      const walkMin = U.walkSec ? Math.max(1, Math.round(U.walkSec(d) / 60)) : Math.max(1, Math.round(d / 1.25 / 60));
      left = '<div class="bento"><small>' + I.svg('locate') + '거리</small><b>' + U.esc(U.fmtDist(d)) + '</b><span>현위치에서 · 도보 ' + walkMin + '분</span></div>';
    } else if (p.lat != null && p.lng != null) {
      left = '<div class="bento"><small>' + I.svg('pin') + '분류</small><b>' + U.esc(kindLabel(p)) + '</b><span>' + U.esc(catText) + '</span></div>';
    } else {
      left = '<div class="bento"><small>' + I.svg('pin') + '분류</small><b>장소</b><span>좌표 확인 중</span></div>';
    }
    const oh = (App.detailExtra && App.detailExtra.open) || {};
    let right;
    if (oh.status) {
      const open = oh.code === 'OPEN';
      const span = oh.detail || ((oh.hours || []).find((h) => h.today) || {}).time || '';
      right = '<div class="bento ' + (open ? 'open' : 'closed') + '"><small>' + I.svg('clock') + '영업 상태</small><b>' + U.esc(oh.status) + '</b><span>' + U.esc(span || '영업시간 확인됨') + '</span></div>';
    } else if (p.tags && p.tags.opening) {
      right = '<div class="bento"><small>' + I.svg('clock') + '영업시간</small><b>' + U.esc(String(p.tags.opening).split(';')[0]) + '</b><span>매장 상황에 따라 다를 수 있어요</span></div>';
    } else {
      right = '<div class="bento"><small>' + I.svg('clock') + '영업 상태</small><b>' + (App.detailLoadingExtra ? '확인 중…' : '정보 없음') + '</b><span>전화나 방문으로 확인해 보세요</span></div>';
    }
    return left + right;
  }

  /** 4개 원형 아이콘 버튼: 도착(길찾기) · 출발 · 저장 · 전화(없으면 공유) */
  function detailCirclesHtml(p, saved) {
    const phone = p.phone || (p.tags && p.tags.phone) || '';
    let h = '';
    h += '<button type="button" class="circ primary" data-act="route-current"><i>' + I.svg('route') + '</i><b>도착</b></button>';
    h += '<button type="button" class="circ" data-act="origin-current"><i>' + I.svg('flag') + '</i><b>출발</b></button>';
    h += '<button type="button" class="circ" data-act="' + (saved ? 'edit-saved-current' : 'save-current') + '"><i>' + (saved ? I.svg('starFill') : I.svg('bookmark')) + '</i><b>' + (saved ? '수정' : '저장') + '</b></button>';
    if (phone) h += '<a class="circ" href="tel:' + U.esc(String(phone).replace(/[^0-9+]/g, '')) + '" aria-label="전화 걸기 ' + U.esc(phone) + '"><i>' + I.svg('phone') + '</i><b>전화</b></a>';
    else h += '<button type="button" class="circ" data-act="share-current"><i>' + I.svg('share') + '</i><b>공유</b></button>';
    return h;
  }

  function detailRowsHtml(p, saved) {
    const dist = App.fix ? U.fmtDist(U.haversine(App.fix, p)) + ' · 현위치에서' : '';
    const coords = p.lat.toFixed(5) + ', ' + p.lng.toFixed(5);
    let html = '';
    const road = p.roadAddress || p.address || '';
    if (road) html += '<div class="detail-row"><dt>도로명</dt><dd>' + U.esc(road) + '</dd></div>';
    if (p.jibunAddress && p.jibunAddress !== road && p.jibunAddress !== p.address) html += '<div class="detail-row"><dt>지번</dt><dd>' + U.esc(p.jibunAddress) + '</dd></div>';
    if (p.categoryPath) html += '<div class="detail-row"><dt>카테고리</dt><dd>' + U.esc(p.categoryPath) + '</dd></div>';
    else if (p.category) html += '<div class="detail-row"><dt>카테고리</dt><dd>' + U.esc(p.category) + '</dd></div>';
    html += '<div class="detail-row"><dt>좌표</dt><dd>' + coords + '</dd></div>';
    if (dist) html += '<div class="detail-row"><dt>거리</dt><dd>' + U.esc(dist) + '</dd></div>';
    if (saved && saved.memo) html += '<div class="detail-row"><dt>메모</dt><dd>' + U.esc(saved.memo) + '</dd></div>';
    if (p.tags && p.tags.opening) html += '<div class="detail-row"><dt>영업</dt><dd>' + U.esc(p.tags.opening) + '</dd></div>';
    const site = p.tags && p.tags.website;
    if (site) html += '<div class="detail-row"><dt>홈페이지</dt><dd>' + U.esc(site) + '</dd></div>';
    if (!road && !p.category && !p.categoryPath) html += '<div class="detail-row"><dt>위치</dt><dd>' + (p.pending ? '지도 위치를 확인하는 중…' : '주소 정보 없음') + '</dd></div>';
    html += '<div id="detailExtra">' + renderDetailExtraHtml(App.detailExtra) + '</div>';
    return html;
  }

  function renderDetail() {
    const p = App.detail;
    if (!p) return;
    ensureLeftRoute('detail');
    App.view = 'detail';
    const saved = App.detailSaved;
    const kind = saved ? saved.cat : (p.kind || 'point');
    // 상세에서는 헤더 대신 히어로(사진/로드뷰 + 플로팅 버튼 + 이름·카테고리 1회)를 쓴다.
    setHead('', '', { back: false, noClose: true });
    panel.classList.add('is-detail');
    const catText = p.categoryPath || p.category || kindLabel(p);
    let html = '<div class="detail-hero" id="detailHero">' +
      '<div class="dh-media" id="dp"><div class="dp-skel"></div></div>' +
      '<div class="dh-scrim"></div>' +
      '<div class="dh-top">' +
        '<button type="button" class="dh-btn" data-act="dh-back" aria-label="뒤로">' + I.svg('back') + '</button>' +
        '<button type="button" class="dh-btn" data-act="dh-close" aria-label="닫기">' + I.svg('x') + '</button>' +
      '</div>' +
      '<div class="dh-info">' +
        '<div class="dh-chips"><span class="dh-chip">' + I.svg('pin') + 'Velo Maps</span>' + (saved ? '<span class="dh-chip">' + I.svg('bookmark') + '저장됨</span>' : '') + (isSubwayPlace(p) ? '<span class="dh-chip">' + I.svg('subway') + '지하철역</span>' : isBusPlace(p) ? '<span class="dh-chip">' + I.svg('bus') + '버스 정류장</span>' : '') + '</div>' +
        '<h2 class="dh-name">' + U.esc(p.name || '장소') + '</h2>' +
        '<div class="dh-badges"><span class="dh-badge dh-cat">' + U.esc(catText) + '</span></div>' +
      '</div>' +
      '</div>';

    html += '<div class="detail-body">';
    html += '<div class="detail-bento" id="detailBento">' + detailBentoHtml(p) + '</div>';
    html += '<div class="detail-circles" id="detailCircles">' + detailCirclesHtml(p, saved) + '</div>';
    html += '<div class="detail-grid" id="detailGrid" hidden></div>';
    html += '<dl class="detail-rows">' + detailRowsHtml(p, saved) + '</dl>';

    html += '<div class="rv-wrap"><button type="button" class="btn ghost wide rv-toggle" data-act="toggle-roadview" aria-expanded="' + (App.roadview.open ? 'true' : 'false') + '">' + I.svg('pano') + (App.roadview.open ? '로드뷰 닫기' : '카카오 로드뷰 보기') + '</button>' +
      '<div id="rvBox" class="rv-box"' + (App.roadview.open ? '' : ' hidden') + '></div></div>';

    if (isSubwayPlace(p)) {
      html += '<div class="sheet-actions"><button type="button" class="btn solid wide" data-act="detail-subway" data-lat="' + p.lat + '" data-lng="' + p.lng + '" data-name="' + U.esc(p.name || '지하철역') + '" data-cat="' + U.esc(p.category || p.categoryPath || '') + '" data-id="' + U.esc(p.placeId || '') + '">' + I.svg('subway') + '실시간 도착 · 출구 보기</button></div>';
    }
    if (isBusPlace(p)) {
      html += '<div class="sheet-actions"><button type="button" class="btn solid wide" data-act="detail-bus-pin" data-lat="' + p.lat + '" data-lng="' + p.lng + '" data-name="' + U.esc(p.name || '버스 정류장') + '" data-lines="' + U.esc(p.lines || '') + '">' + I.svg('bus') + '나우바에 고정 · 실시간 보기</button></div>';
    }

    if (saved) html += '<div class="sheet-actions"><button type="button" class="btn danger wide" data-act="delete-saved" data-id="' + U.esc(saved.id) + '">' + I.svg('trash') + '빼기</button></div>';

    html += '<div class="sheet-actions detail-extra-acts"><button type="button" class="btn ghost wide" data-act="nearby-current">' + I.svg('explore') + '주변 탐색</button><button type="button" class="btn ghost wide" data-act="share-current">' + I.svg('share') + '공유</button><button type="button" class="btn ghost wide" data-act="copy-current">' + I.svg('copy') + '좌표·링크</button></div>';

    if (!saved) html += '<p class="detail-note">저장하면 집·학교/회사·맛집·가볼 곳으로 묶어 두고 LK 계정으로 기기 간에 이어 쓸 수 있어요.</p>';
    html += '</div>';

    body.innerHTML = html;
    I.mount(body);
    body.scrollTop = 0;
    flowPanel('open');
    loadDetailPhoto(p);
    if (App.roadview.open) initRoadview();
  }

  function renderDetailExtraHtml(extra) {
    if (!extra) return '';
    let html = '';
    const oh = extra.open || {};
    if (oh.status || oh.detail || (oh.hours && oh.hours.length)) {
      html += '<div class="de-block"><div class="de-h"><b>' + I.svg('clock') + '영업시간</b>' +
        (oh.status ? '<span class="de-badge ' + (oh.code === 'OPEN' ? 'open' : 'closed') + '">' + U.esc(oh.status) + (oh.detail ? ' · ' + U.esc(oh.detail) : '') + '</span>' : '') + '</div>';
      if (oh.hours && oh.hours.length) {
        html += '<div class="de-hours">' + oh.hours.map((h) => '<span class="' + (h.today ? 'today' : '') + '"><b>' + U.esc(h.day) + '</b><i>' + U.esc(h.time || '휴무') + '</i></span>').join('') + '</div>';
      }
      html += '</div>';
    }
    if (extra.menu && extra.menu.length) {
      html += '<div class="de-block"><div class="de-h"><b>' + I.svg('food') + '메뉴</b><span>' + extra.menu.length + '개</span></div><div class="de-menu">' +
        extra.menu.slice(0, 12).map((m) => '<div class="de-menu-row"><span>' + U.esc(m.name) + (m.desc ? '<small>' + U.esc(m.desc) + '</small>' : '') + '</span>' + (m.price ? '<b>' + Number(m.price).toLocaleString('ko-KR') + '원</b>' : '') + '</div>').join('') + '</div></div>';
    }
    if (extra.facilities && extra.facilities.length) {
      html += '<div class="de-block"><div class="de-h"><b>' + I.svg('check') + '편의시설 · 정보</b></div><div class="de-chips">' +
        extra.facilities.map((f) => '<span class="de-chip">' + U.esc(f) + '</span>').join('') + '</div></div>';
    }
    if (extra.payments && extra.payments.length) {
      html += '<div class="de-block"><div class="de-h"><b>' + I.svg('bank') + '결제</b></div><div class="de-chips">' +
        extra.payments.map((f) => '<span class="de-chip">' + U.esc(f) + '</span>').join('') + '</div></div>';
    }
    if (extra.subway && extra.subway.station) {
      html += '<div class="de-block"><div class="de-h"><b>' + I.svg('subway') + '가까운 지하철</b></div><div class="de-sub">' +
        '<b>' + U.esc(extra.subway.station) + '</b>' +
        (extra.subway.exit ? '<span>' + U.esc(extra.subway.exit) + '번 출구 · ' + (extra.subway.distance ? U.esc(U.fmtDist(extra.subway.distance)) : '') + (extra.subway.minutes ? ' · 도보 ' + extra.subway.minutes + '분' : '') + '</span>' : '') +
        (extra.subway.lines && extra.subway.lines.length ? '<div class="de-chips">' + extra.subway.lines.map((l) => '<span class="de-chip line">' + U.esc(/^\d+$/.test(l) ? l + '호선' : l) + '</span>').join('') + '</div>' : '') +
        '</div></div>';
    }
    if (extra.rating && extra.rating.reviews > 0) {
      html += '<div class="de-block"><div class="de-h"><b>' + I.svg('star') + '카카오맵 평가</b></div><div class="de-rating"><b>★ ' + Number(extra.rating.score || 0).toFixed(1) + '</b><span>리뷰 ' + extra.rating.reviews + '개</span>' + (extra.photoCount ? '<span>사진 ' + extra.photoCount + '장</span>' : '') + '</div></div>';
    }
    if (html) html += '<p class="de-src">카카오맵 장소 정보 · 매장 상황에 따라 달라질 수 있어요.</p>';
    return html;
  }

  function fillDetailExtra() {
    const box = $('#detailExtra');
    if (!box) return;
    box.innerHTML = renderDetailExtraHtml(App.detailExtra) || (App.detailExtra ? '' : '<div class="de-loading">상세 정보가 없어요</div>');
    I.mount(box);
  }

  async function loadDetailExtra(p) {
    if (!p) return;
    const id = p.placeId ? String(p.placeId) : '';
    if (!id) { return; }
    if (App.detailExtraLoadedFor === id) return;
    App.detailExtraLoadedFor = id;
    const cached = App.placeCache[id];
    if (cached && Date.now() - cached.at < 10 * 60 * 1000) {
      App.detailExtra = cached.data;
      if (App.detail && String(App.detail.placeId) === id) fillDetailExtra();
      return;
    }
    const box = $('#detailExtra');
    if (box && !App.detailExtra) box.innerHTML = '<div class="de-loading"><span class="spinner"></span>영업시간·메뉴·편의시설을 불러오는 중…</div>';
    const data = await Geo.placeDetail(id);
    if (data) App.placeCache[id] = { at: Date.now(), data: data };
    if (App.detail && String(App.detail.placeId) === id) {
      App.detailExtra = data || null;
      fillDetailExtra();
    }
  }

  function toggleRoadview() {
    App.roadview.open = !App.roadview.open;
    const btn = body.querySelector('[data-act="toggle-roadview"]');
    const box = $('#rvBox');
    if (btn) {
      btn.innerHTML = I.svg('pano') + (App.roadview.open ? '로드뷰 닫기' : '카카오 로드뷰 보기');
      btn.setAttribute('aria-expanded', App.roadview.open ? 'true' : 'false');
      I.mount(btn);
    }
    if (!App.roadview.open) { if (box) { box.hidden = true; box.innerHTML = ''; } return; }
    if (box) box.hidden = false;
    initRoadview();
  }

  async function initRoadview() {
    const p = App.detail;
    const box = $('#rvBox');
    if (!p || !box) return;
    const seq = (App.roadview.seq = (App.roadview.seq || 0) + 1);
    box.hidden = false;
    box.innerHTML = '<div class="rv-view" id="rvView"><div class="rv-loading"><span class="spinner"></span>로드뷰를 불러오는 중…</div></div>' +
      '<div class="rv-foot"><span>' + I.svg('pano') + '카카오 로드뷰</span></div>';
    I.mount(box);
    const noRoad = (msg) => {
      const el = $('#rvView');
      if (el) el.innerHTML = '<div class="rv-empty">' + I.svg('pano') + '<b>' + U.esc(msg || '이 위치에는 로드뷰가 없어요') + '</b><p>다른 장소를 선택해 보세요.</p></div>';
    };
    try {
      if (!(window.kakao && window.kakao.maps && window.kakao.maps.Roadview) && window.KakaoEngine && KakaoEngine.load) {
        await KakaoEngine.load(S.settings.kakaoJs);
      }
    } catch (e) {}
    if (seq !== App.roadview.seq) return;
    if (!(window.kakao && window.kakao.maps && window.kakao.maps.Roadview && window.kakao.maps.RoadviewClient)) {
      noRoad('로드뷰를 열지 못했어요');
      return;
    }
    const kakao = window.kakao;
    const pos = new kakao.maps.LatLng(p.lat, p.lng);
    const extra = App.detailExtra;
    const pano = extra && extra.roadview && extra.roadview.panoId ? extra.roadview.panoId : null;
    const start = (pid) => {
      if (seq !== App.roadview.seq) return;
      const el = $('#rvView');
      if (!el) return;
      if (!pid) { noRoad('이 위치에는 로드뷰가 없어요'); return; }
      try {
        el.innerHTML = '';
        const rv = new kakao.maps.Roadview(el);
        kakao.maps.event.addListener(rv, 'init', () => { try { rv.relayout(); } catch (e) {} });
        rv.setPanoId(pid, pos);
        App.roadview.instance = rv;
        App.roadview.panoId = pid;
      } catch (e) { noRoad('로드뷰를 표시하지 못했어요'); }
    };
    if (pano) start(pano);
    else {
      try { new kakao.maps.RoadviewClient().getNearestPanoId(pos, 80, (pid) => start(pid)); }
      catch (e) { noRoad('로드뷰를 찾지 못했어요'); }
    }
  }

  function detailMiniMapHtml(p, live) {
    live.innerHTML = '<canvas class="dp-canvas" width="640" height="300"></canvas>' +
      '<span class="dp-pin">' + I.svg('pin') + '</span>' +
      '<span class="dp-tag">' + I.svg('map') + '지도 미리보기</span>';
    const c = live.querySelector('canvas');
    if (c && window.Photo) Photo.drawMiniMap(c, p.lat, p.lng, 16);
  }

  /** 사진이 없는 장소: 카카오 로드뷰 파노라마(근처 파노 없으면 지도 미리보기). */
  async function showDetailRoadviewOrMap(p, live, token) {
    try {
      if (!(window.kakao && window.kakao.maps && window.kakao.maps.Roadview && window.kakao.maps.RoadviewClient) && window.KakaoEngine && KakaoEngine.load && S.settings.kakaoJs) {
        await withTimeout(KakaoEngine.load(S.settings.kakaoJs), 2500, null);
      }
      if (token !== App.photoSeq) return;
      const kakao = window.kakao;
      if (kakao && kakao.maps && kakao.maps.Roadview && kakao.maps.RoadviewClient) {
        const pos = new kakao.maps.LatLng(p.lat, p.lng);
        const pid = await new Promise((resolve) => {
          let done = false;
          const timer = setTimeout(() => { if (!done) { done = true; resolve(null); } }, 2500);
          try {
            new kakao.maps.RoadviewClient().getNearestPanoId(pos, 80, (id) => { if (!done) { done = true; clearTimeout(timer); resolve(id || null); } });
          } catch (e) { if (!done) { done = true; clearTimeout(timer); resolve(null); } }
        });
        if (token !== App.photoSeq) return;
        const box = $('#dp');
        if (box && pid) {
          box.innerHTML = '<div class="dp-roadview" id="dpRoadview"></div>' +
            '<span class="dp-tag">' + I.svg('pano') + '카카오 로드뷰</span>';
          I.mount(box);
          try {
            const el = $('#dpRoadview');
            const rv = new kakao.maps.Roadview(el);
            kakao.maps.event.addListener(rv, 'init', () => { try { rv.relayout(); } catch (e) {} });
            rv.setPanoId(pid, pos);
            App.detailPano = { id: pid, rv: rv };
          } catch (e) {
            detailMiniMapHtml(p, box);
          }
          return;
        }
      }
    } catch (e) { /* fall through to map preview */ }
    if (token !== App.photoSeq) return;
    const box2 = $('#dp');
    if (box2) detailMiniMapHtml(p, box2);
  }

  async function loadDetailPhoto(p) {
    const box = $('#dp');
    if (!box || !window.Photo) return;
    const token = ++App.photoSeq;
    let list = [];
    try {
      if (Photo.photosFor) {
        list = await Photo.photosFor(p.lat, p.lng, {
          name: p.name,
          foursquareKey: S.settings.foursquareKey || '',
          mapillaryToken: S.settings.mapillaryToken || '',
        });
      } else {
        const one = await Photo.photoFor(p.lat, p.lng, { name: p.name, foursquareKey: S.settings.foursquareKey || '', mapillaryToken: S.settings.mapillaryToken || '' });
        if (one && one.url) list = [one];
      }
    } catch (e) { list = []; }
    if (token !== App.photoSeq) return;
    const live = $('#dp');
    if (!live) return;
    if (!list || !list.length) {
      showDetailRoadviewOrMap(p, live, token);
      const g0 = $('#detailGrid');
      if (g0) { g0.hidden = true; g0.innerHTML = ''; }
      return;
    }
    // 히어로 = 첫 사진 풀블리드, 나머지 사진은 아래 모자이크 그리드로 (레퍼런스 레이아웃).
    const first = list[0];
    live.innerHTML = '<img class="dp-hero-img" alt="' + U.esc((p.name || '장소') + ' 사진') + '" decoding="async" src="' + U.esc(first.url) + '">' +
      '<span class="dp-tag">' + I.svg('satellite') + U.esc(first.source || '사진') + '</span>';
    const heroImg = live.querySelector('img');
    if (heroImg) {
      heroImg.addEventListener('error', () => { if (token === App.photoSeq) showDetailRoadviewOrMap(p, live, token); }, { once: true });
    }
    const grid = $('#detailGrid');
    if (grid) {
      const rest = list.slice(1, 4);
      if (rest.length) {
        grid.hidden = false;
        grid.className = 'detail-grid' + (rest.length === 1 ? ' single' : '');
        grid.innerHTML = rest.map((ph, i) =>
          '<div class="g-item' + (i === 0 ? ' big' : '') + '"><img alt="' + U.esc((p.name || '장소') + ' 사진 ' + (i + 2)) + '" loading="lazy" decoding="async" src="' + U.esc(ph.url) + '">' +
          (i === 1 && list.length > 4 ? '<span class="g-more">+' + (list.length - 4) + '</span>' : '') + '</div>').join('');
      } else { grid.hidden = true; grid.innerHTML = ''; }
    }
  }

  function openSaveForm(place, opts) {
    const p = place || App.detail;
    const o = opts || {};
    if (!p) return;
    const existing = ('existing' in o) ? o.existing : S.findNear(p.lat, p.lng, 25);
    App.detailSaved = existing;
    ensureLeftRoute('save');
    App.view = 'save';
    setHead(existing ? '장소 수정' : '장소 저장', o.title || p.name || '', { back: true });
    const cats = [['home', '집', 'home'], ['work', '학교·회사', 'work'], ['food', '맛집', 'food'], ['want', '가볼 곳', 'want'], ['other', '기타', 'pin']];
    body.innerHTML = '<form class="form" id="saveForm">' +
      '<label class="field"><span>이름</span><input class="input" id="fName" maxlength="60" value="' + U.esc(existing ? existing.name : (p.name || '')) + '" placeholder="예: 집, 회사 앞 카페"></label>' +
      '<div class="field"><span>카테고리</span><div class="cat-pick" id="fCats">' +
      cats.map((c) => '<button type="button" data-cat="' + c[0] + '" class="' + ((existing ? existing.cat : (o.presetCat || 'other')) === c[0] ? 'on' : '') + '">' + I.cat(c[0]) + c[1] + '</button>').join('') +
      '</div></div>' +
      '<label class="field"><span>메모</span><textarea class="input" id="fMemo" maxlength="300" placeholder="주차 정보, 좋아하는 메뉴, 약속 시간…">' + U.esc(existing ? existing.memo : '') + '</textarea></label>' +
      '<div class="field"><span>주소</span><input class="input" id="fAddr" value="' + U.esc(p.address || '') + '" placeholder="주소 (선택)"></div>' +
      '<div class="field"><span>좌표</span><input class="input" id="fCoord" readonly value="' + p.lat.toFixed(6) + ', ' + p.lng.toFixed(6) + '"></div>' +
      '<div class="sheet-actions"><button type="button" class="btn ghost wide" data-act="detail-back">취소</button>' +
      '<button type="submit" class="btn solid wide">' + I.svg('check') + (existing ? '수정 저장' : '저장하기') + '</button></div>' +
      '</form>';
    I.mount(body);
    flowPanel('tab');
    let cat = existing ? existing.cat : (o.presetCat || 'other');
    $('#fCats').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-cat]');
      if (!b) return;
      cat = b.dataset.cat;
      Array.prototype.forEach.call($('#fCats').children, (c) => c.classList.toggle('on', c === b));
    });
    $('#saveForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        name: $('#fName').value.trim() || p.name || '이름 없는 장소',
        cat: cat,
        memo: $('#fMemo').value.trim(),
        address: $('#fAddr').value.trim(),
        lat: p.lat, lng: p.lng,
        savedAt: Date.now(),
      };
      if (existing) {
        S.update(existing.id, data);
        toast('장소를 수정했어요');
      } else {
        S.add(data);
        toast('내 장소에 저장했어요');
      }
      S.pushRecent({ text: p.name || data.name, lat: p.lat, lng: p.lng, address: data.address });
      App.detailSaved = S.findNear(p.lat, p.lng, 30);
      App.view = 'detail';
      renderDetail();
    });
    openPanel();
  }

  /* ------------------------------------------------------------------ */
  /* saved places                                                        */
  /* ------------------------------------------------------------------ */
  function renderSaved() {
    if (App.engine && App.results.length) App.engine.showResults([], null);
    setHead('저장됨', S.places.length ? S.places.length + '곳을 저장했어요' : '아직 저장한 곳이 없어요', { noClose: false });
    const filters = [['all', '전체'], ['home', '집'], ['work', '학교·회사'], ['food', '맛집'], ['want', '가볼 곳'], ['other', '기타']];
    let html = '<div class="fchips">' + filters.map((f) => '<button type="button" class="fchip ' + (App.savedFilter === f[0] ? 'on' : '') + '" data-act="filter" data-v="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>';

    const list = S.places.filter((p) => App.savedFilter === 'all' || p.cat === App.savedFilter);
    if (!list.length) {
      html += '<div class="empty"><div class="empty-ico">' + I.svg('bookmark') + '</div><b>' + (S.places.length ? '이 카테고리는 비어 있어요' : '첫 장소를 저장해 보세요') + '</b>' +
        '<p>지도에서 장소를 누르거나 검색 결과에서 저장하면 여기에 모여요. 집·학교·맛집으로 나눠 두면 길찾기가 빨라집니다.</p></div>';
    } else {
      html += '<div class="list">';
      list.forEach((p) => {
        if (App.confirmId === p.id) {
          html += '<div class="row confirm"><span class="row-ico" data-cat="' + p.cat + '">' + I.cat(p.cat) + '</span>' +
            '<span class="row-main"><span class="row-title">' + U.esc(p.name) + '</span><span class="row-sub">정말 삭제할까요?</span></span>' +
            '<span class="confirm-actions"><button type="button" class="btn ghost" data-act="cancel-delete">취소</button>' +
            '<button type="button" class="btn danger" data-act="confirm-delete" data-id="' + p.id + '">삭제</button></span></div>';
          return;
        }
        html += '<div class="row saved-row">' +
          '<button type="button" class="row-hit" data-act="open-saved" data-id="' + p.id + '"><span class="row-ico" data-cat="' + p.cat + '">' + I.cat(p.cat) + '</span>' +
          '<span class="row-main"><span class="row-title">' + U.esc(p.name) + '</span><span class="row-sub">' + U.esc(p.memo || p.address || p.lat.toFixed(4) + ', ' + p.lng.toFixed(4)) + '</span></span></button>' +
          '<span class="row-meta">' + distToMe(p) + '</span>' +
          '<span class="saved-actions">' +
          '<button type="button" class="icon-btn" data-act="route-saved" data-id="' + p.id + '" aria-label="길찾기">' + I.svg('route') + '</button>' +
          '<button type="button" class="icon-btn" data-act="edit-saved" data-id="' + p.id + '" aria-label="수정">' + I.svg('edit') + '</button>' +
          '<button type="button" class="icon-btn danger" data-act="delete-saved" data-id="' + p.id + '" aria-label="삭제">' + I.svg('trash') + '</button>' +
          '</span></div>';
      });
      html += '</div>';
    }
    body.innerHTML = html;
    I.mount(body);
    setHead('저장됨', S.places.length ? S.places.length + '곳을 저장했어요' : '아직 저장한 곳이 없어요', {
      noClose: false,
      foot: '<button type="button" class="btn tint wide" data-act="save-center">' + I.svg('plus') + '지금 지도 중심을 저장</button>' +
        '<button type="button" class="btn ghost" data-act="export">' + I.svg('download') + '내보내기</button>',
    });
    I.mount(foot);
    flowPanel('tab');
  }

  function saveCenter() {
    const c = App.engine.getCenter();
    Geo.reverse(c.lat, c.lng).then((rev) => {
      openSaveForm({ id: 'center', name: rev.name || '지도 위치', lat: c.lat, lng: c.lng, address: rev.address, kind: 'point' });
    });
  }

  /* ------------------------------------------------------------------ */
  /* route                                                               */
  /* ------------------------------------------------------------------ */
  function labelFor(pt) {
    if (!pt) return '';
    if (pt.label) return pt.label;
    return pt.name || (pt.lat.toFixed(4) + ', ' + pt.lng.toFixed(4));
  }

  async function ensureFrom() {
    if (App.route.from) return App.route.from;
    if (App.fix) return (App.route.from = { lat: App.fix.lat, lng: App.fix.lng, label: '현위치', source: 'gps' });
    try {
      const fix = await Geo.locate();
      App.fix = fix;
      if (App.engine) App.engine.setUser(fix, false);
      return (App.route.from = { lat: fix.lat, lng: fix.lng, label: '현위치', source: 'gps' });
    } catch (e) {
      const c = App.engine.getCenter();
      return (App.route.from = { lat: c.lat, lng: c.lng, label: '지도 중심', source: 'map' });
    }
  }

  function renderRoute() {
    const r = App.route;
    if (App.engine && App.results.length) App.engine.showResults([], null);
    setHead('길찾기', r.data ? '경로를 찾았어요' : '출발지와 도착지를 정해 주세요', { noClose: false });
    const modes = [['car', '자동차', 'car'], ['walk', '도보', 'walk'], ['transit', '대중교통', 'transit']];
    let html = '<div class="rt-fields">' +
      '<div class="rt-stack">' +
      '<label class="rt-field"><span class="rt-dot from"></span><input id="rtFrom" autocomplete="off" placeholder="출발지" value="' + U.esc(labelFor(r.from)) + '"><button type="button" class="rt-pick" data-act="pick" data-target="from" aria-label="지도에서 출발지 선택">' + I.svg('target') + '</button></label>' +
      '<label class="rt-field"><span class="rt-dot to"></span><input id="rtTo" autocomplete="off" placeholder="도착지 검색" value="' + U.esc(labelFor(r.to)) + '"><button type="button" class="rt-pick" data-act="pick" data-target="to" aria-label="지도에서 도착지 선택">' + I.svg('target') + '</button></label>' +
      '</div>' +
      '<button type="button" class="rt-swap" data-act="swap" aria-label="출발지와 도착지 바꾸기">' + I.svg('swap') + '</button>' +
      '</div>' +
      '<div id="rtSuggest" class="rt-suggest" hidden></div>' +
      '<div class="seg">' + modes.map((m) => '<button type="button" data-act="mode" data-v="' + m[0] + '" class="' + (r.mode === m[0] ? 'on' : '') + '">' + I.svg(m[2]) + m[1] + '</button>').join('') + '</div>';

    if (r.mode === 'transit') {
      html += renderTransit();
    } else if (r.loading) {
      html += '<div class="skeleton" style="margin-top:12px;height:96px"></div>';
    } else if (r.error) {
      html += '<div class="warn">' + U.esc(r.error) + '</div><div class="sheet-actions"><button class="btn ghost" data-act="retry-route">다시 시도</button></div>';
    } else if (r.data) {
      const d = r.data;
      const eta = new Date(Date.now() + d.duration * 1000);
      const etaText = eta.getHours() + ':' + String(eta.getMinutes()).padStart(2, '0');
      html += '<div class="summary"><div class="s-main"><b>' + U.fmtDur(d.duration) + '</b><span class="s-unit">' + U.fmtDist(d.distance) + '</span></div>' +
        '<div class="s-sub"><span>' + I.svg('clock') + '도착 ' + etaText + '</span><span>' + (r.mode === 'walk' ? '도보 경로' : '자동차 경로') + '</span></div></div>';
      if (d.steps && d.steps.length) {
        html += '<div class="sec-label">경로 안내<button type="button" data-act="toggle-steps">' + (r.showSteps ? '접기' : '전체 보기') + '</button></div><div class="steps">';
        const list = r.showSteps ? d.steps : d.steps.slice(0, 3);
        list.forEach((s) => {
          html += '<div class="step"><span class="step-ico">' + I.svg(stepIcon(s.text)) + '</span><span class="step-main">' + U.esc(s.text) + '<small>' + U.fmtDur(s.duration) + '</small></span><span class="step-dist">' + (s.distance > 5 ? U.fmtDist(s.distance) : '') + '</span></div>';
        });
        if (!r.showSteps && d.steps.length > 3) html += '<div class="step ghost-step">… ' + (d.steps.length - 3) + '단계 더 있어요</div>';
        html += '</div>';
      }
      html += '<div class="sheet-actions rt-cta"><button class="btn solid wide" data-act="nav-start">' + I.svg('turnLeft') + '안내 시작</button>' +
        '<button class="btn ghost" data-act="clear-route">지우기</button></div>';
    } else {
      html += '<div class="empty"><div class="empty-ico">' + I.svg('route') + '</div><b>어디로 갈까요?</b>' +
        '<p>도착지를 검색하거나 지도에서 콕 찍어 정해 보세요. 저장해 둔 집·학교로는 한 번에 경로를 만들 수 있어요.</p></div>';
      if (S.places.length) {
        html += '<div class="sec-label">빠른 도착지</div><div class="list">';
        S.places.slice(0, 4).forEach((p) => {
          html += '<button type="button" class="row" data-act="route-saved" data-id="' + p.id + '"><span class="row-ico" data-cat="' + p.cat + '">' + I.cat(p.cat) + '</span>' +
            '<span class="row-main"><span class="row-title">' + U.esc(p.name) + '</span><span class="row-sub">' + U.esc(p.memo || p.address || '') + '</span></span>' +
            '<span class="row-go">' + I.svg('route') + '</span></button>';
        });
        html += '</div>';
      }
    }
    body.innerHTML = html;
    I.mount(body);
    flowPanel('tab');
    wireRouteInputs();
  }

  function stepIcon(text) {
    if (/좌회전/.test(text)) return 'back';
    if (/도착/.test(text)) return 'flag';
    if (/회전|유턴/.test(text)) return 'refresh';
    if (/출발/.test(text)) return 'locate';
    return 'chevron';
  }

  function wireRouteInputs() {
    const from = $('#rtFrom'), to = $('#rtTo');
    if (!from || !to) return;
    const attach = (input, which) => {
      input.addEventListener('focus', () => { input.select(); });
      input.addEventListener('input', U.debounce(() => routeSuggest(which, input.value), 320));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const q = input.value.trim();
          if (q) resolveRouteInput(which, q);
        }
      });
    };
    attach(from, 'from');
    attach(to, 'to');
  }

  async function routeSuggest(which, q) {
    const box = $('#rtSuggest');
    if (!box) return;
    if (!q || q.trim().length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    App.route.suggestFor = which;
    box.hidden = false;
    box.innerHTML = '<div class="loading-row"><span class="spinner"></span>찾는 중…</div>';
    let list = [];
    try {
      list = App.engineName === 'kakao' && App.engine.suggest
        ? await App.engine.suggest(q, nearPoint())
        : await Geo.suggest(q, nearPoint());
    } catch (e) { list = []; }
    if (!list.length) { box.innerHTML = '<div class="hint">제안이 없어요. Enter로 검색해 보세요.</div>'; return; }
    box.innerHTML = list.slice(0, 5).map((it) => '<button type="button" class="sug" data-act="sug" data-lat="' + it.lat + '" data-lng="' + it.lng + '" data-name="' + U.esc(it.name) + '" data-addr="' + U.esc(it.address || '') + '">' +
      '<span class="sug-ico">' + I.cat(it.kind || 'point') + '</span><span class="sug-main"><b>' + U.esc(it.name) + '</b><small>' + U.esc(it.address || '') + '</small></span></button>').join('');
    I.mount(box);
    box.dataset.which = which;
  }

  async function resolveRouteInput(which, q) {
    const box = $('#rtSuggest');
    if (box) { box.innerHTML = '<div class="loading-row"><span class="spinner"></span>검색 중…</div>'; box.hidden = false; }
    try {
      const list = App.engineName === 'kakao' && App.engine.search
        ? await App.engine.search(q, nearPoint())
        : await Geo.search(q, nearPoint());
      if (!list.length) { if (box) box.innerHTML = '<div class="hint">결과가 없어요</div>'; return; }
      setRoutePoint(which, { lat: list[0].lat, lng: list[0].lng, label: q, name: list[0].name, address: list[0].address });
    } catch (e) { toast('검색에 실패했습니다'); }
  }

  function setRoutePoint(which, pt) {
    App.route[which] = pt;
    App.route.data = null;
    App.route.error = null;
    App.route.transit = null;
    const box = $('#rtSuggest');
    if (box) { box.hidden = true; box.innerHTML = ''; }
    if (App.engine) App.engine.setEndpoints(App.route.from, App.route.to);
    renderRoute();
    maybeCompute();
  }

  async function maybeCompute() {
    const r = App.route;
    if (!r.to) return;
    if (!r.from) await ensureFrom();
    if (r.mode === 'transit') { loadTransit(); return; }
    computeRoute();
  }

  async function computeRoute() {
    const r = App.route;
    if (!r.from || !r.to) return;
    const seq = ++r.seq;
    r.loading = true; r.error = null; r.data = null;
    renderRoute();
    try {
      const data = await Geo.route(r.from, r.to, r.mode);
      if (seq !== r.seq) return;
      r.data = data;
      if (App.engine) {
        App.engine.setEndpoints(r.from, r.to);
        App.engine.drawRoute(data.coords, r.mode);
        App.engine.fitCoords(data.coords, fitPadding());
      }
      r.loading = false;
      S.pushRoute({
        from: { lat: r.from.lat, lng: r.from.lng, label: labelFor(r.from) },
        to: { lat: r.to.lat, lng: r.to.lng, label: labelFor(r.to) },
        mode: r.mode,
        distance: data.distance,
        duration: data.duration,
      });
      renderRoute();
      loadRouteAlerts();
    } catch (e) {
      if (seq !== r.seq) return;
      r.loading = false;
      r.error = (e && e.message) || '길찾기에 실패했습니다';
      renderRoute();
    }
  }

  function fitPadding() {
    const w = window.innerWidth, h = window.innerHeight;
    if (w >= 900) return { top: 80, right: 80, bottom: 130, left: 440 };
    return { top: 150, right: 62, bottom: Math.min(h * 0.44, 400) + 90, left: 32 };
  }

  function transitLineClass(kind) { return kind === 'bus' ? 'tp-line bus' : 'tp-line'; }

  function transitPlanHtml(plan) {
    const eta = new Date(Date.now() + plan.duration * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const etaText = pad(eta.getHours()) + ':' + pad(eta.getMinutes());
    const rtBadge = plan.realtime
      ? '<span class="tp-badge rt">' + I.svg('clock') + '실시간 도착 반영</span>'
      : '<span class="tp-badge est">' + I.svg('clock') + '예상 경로</span>';
    const srcBadge = plan.source === 'tago'
      ? '<span class="tp-badge">TAGO 노선</span>'
      : plan.source === 'subway'
        ? '<span class="tp-badge">지하철 노선</span>'
        : '<span class="tp-badge">OSM 경로</span>';
    let html = '<div class="tp-card" id="transitPlanCard">' +
      '<div class="tp-head"><b class="tp-time">' + U.fmtDur(plan.duration) + '</b><small>환승 ' + (plan.transfers || 0) + '회 · ' + U.fmtDist(plan.distance) + ' · 도착 ' + etaText + '</small></div>' +
      '<div class="tp-meta">' + rtBadge + srcBadge +
      (plan.pendingBus ? '<span class="tp-badge est">' + I.svg('bus') + '버스 노선 확인 중</span>' : '') +
      (plan.legs.some((l) => l.type === 'ride') ? '<span class="tp-badge">' + plan.legs.filter((l) => l.type === 'ride').map((l) => U.esc(l.lineText)).join(' → ') + '</span>' : '') + '</div>' +
      '<div class="tp-legs">';
    plan.legs.forEach((leg) => {
      if (leg.type === 'walk') {
        html += '<div class="tp-leg walk"><div class="tp-rail"><span class="tp-dot"></span></div><div class="tp-leg-body">' +
          '<b>도보 · ' + U.esc(leg.to && leg.to.name || '') + '</b><small>' + U.fmtDist(leg.distance) + ' · 약 ' + U.fmtDur(leg.duration) + '</small></div></div>';
      } else {
        const rt = leg.realtime
          ? '<div class="tp-wait">실시간 · ' + U.esc(leg.realtime.route || leg.lineText) + ' ' + leg.realtime.etaMin + '분 후 도착' + (leg.realtime.stopsLeft ? ' · ' + leg.realtime.stopsLeft + '정거장 전' : '') + ' (' + U.esc(leg.realtime.source || 'TAGO') + ')' + (leg.realtime.message ? ' · ' + U.esc(leg.realtime.message) : '') + '</div>'
          : '';
        const routeInfo = leg.route && (leg.route.start || leg.route.end)
          ? '<small class="tp-routeinfo">' + U.esc(leg.route.routeType || '') + ' · ' + U.esc(leg.route.start || '?') + ' → ' + U.esc(leg.route.end || '?') + '</small>' : '';
        html += '<div class="tp-leg ride"><div class="tp-rail"><span class="tp-dot"></span></div><div class="tp-leg-body">' +
          '<b><span class="' + transitLineClass(leg.kind) + '">' + U.esc(leg.lineText) + '</span>' + U.esc(leg.board.name) + ' → ' + U.esc(leg.alight.name) + '</b>' +
          '<small>' + leg.stops + '정거장 · 약 ' + U.fmtDur(leg.duration) + ' <span class="tp-stops">· 승차 ' + U.esc(leg.board.name) + ' / 하차 ' + U.esc(leg.alight.name) + '</span></small>' + routeInfo + rt +
          (leg.kind === 'bus' ? '<div style="margin-top:6px"><button type="button" class="bs-pin' + (isPinnedStop(leg.board.name, leg.lineText) ? ' on' : '') + '" data-act="bs-pin" data-route="' + U.esc(leg.lineText) + '" data-eta="' + (leg.realtime ? leg.realtime.etaMin : '') + '" data-stops="' + (leg.realtime ? leg.realtime.stopsLeft : leg.stops) + '" data-stop="' + U.esc(leg.board.name) + '" data-lat="' + leg.board.lat + '" data-lng="' + leg.board.lng + '" data-city="' + U.esc(leg.board.cityCode || '') + '" data-node="' + U.esc(leg.board.nodeId || '') + '">' + I.svg('pin') + '나우바에 고정</button>' +
          (leg.board.cityCode && leg.board.nodeId ? '<button type="button" class="bs-pin" data-act="bus-route-open" data-route-no="' + U.esc(leg.line) + '" data-route-id="' + U.esc((leg.route && leg.route.routeId) || '') + '" data-route-type="' + U.esc((leg.route && leg.route.routeType) || '') + '" data-start="' + U.esc((leg.route && leg.route.start) || '') + '" data-end="' + U.esc((leg.route && leg.route.end) || '') + '" data-stop="' + U.esc(leg.board.name || '') + '" data-city="' + U.esc(leg.board.cityCode || '') + '" data-node="' + U.esc(leg.board.nodeId || '') + '" data-lat="' + leg.board.lat + '" data-lng="' + leg.board.lng + '">' + I.svg('bus') + '노선 상세</button>' : '') + '</div>' : '') +
          '</div></div>';
      }
    });
    html += '</div>' +
      '<div class="sheet-actions rt-cta" style="margin-top:6px"><button type="button" class="btn solid wide" data-act="nav-start">' + I.svg('transit') + '대중교통 안내 시작</button>' +
      '<button type="button" class="btn ghost" data-act="transit-load">' + I.svg('refresh') + '다시 계산</button></div>' +
      '<p class="tp-note">' + U.esc(plan.note || '') + '</p></div>';
    return html;
  }

  function renderTransit() {
    const r = App.route;
    let html = '';
    if (r.transitLoading) {
      html += '<div class="tp-card"><div class="loading-row"><span class="spinner"></span>대중교통 경로를 계산하는 중…</div></div>';
    } else if (r.transitError) {
      html += '<div class="warn">' + U.esc(r.transitError) + '</div><div class="sheet-actions"><button type="button" class="btn ghost" data-act="transit-load">' + I.svg('refresh') + '다시 계산</button></div>';
    } else if (r.transitPlan) {
      html += transitPlanHtml(r.transitPlan);
    } else if (r.from && r.to) {
      html += '<div class="hint">출발지와 도착지 사이의 정류장·역을 찾아 실제 노선으로 대중교통 경로를 계산합니다.</div><div class="sheet-actions"><button class="btn solid wide" data-act="transit-load">' + I.svg('transit') + '대중교통 경로 찾기</button></div>';
    } else {
      html += '<div class="hint">대중교통은 주변 정류장(TAGO)과 지하철역(카카오)의 노선을 교차해 경로를 만들고 실시간 도착을 합산합니다.</div>';
      if (r.from) html += '<div class="sheet-actions"><button class="btn ghost wide" data-act="transit-load">' + I.svg('refresh') + '주변 역 찾기</button></div>';
    }
    html += '<div class="sec-label">가까운 역·정류장</div>';
    if (r.transitLoading && !r.transit) return html + '<div class="loading-row"><span class="spinner"></span>주변 역과 정류장을 찾는 중…</div>';
    if (r.transit) {
      App.transitStops = [];
      const groups = [['출발지 주변', r.transit.from], ['도착지 주변', r.transit.to]];
      groups.forEach(([label, data]) => {
        if (!data) return;
        html += '<div class="sec-label">' + label + '</div>';
        const items = [].concat(data.stations || [], data.buses || []);
        App.transitStops = (App.transitStops || []).concat(items);
        if (!items.length) { html += '<div class="hint">반경 안에 역·정류장 정보가 없어요.</div>'; return; }
        html += '<div class="tr-list">';
        items.slice(0, 6).forEach((st) => {
          const isBus = st.kind === 'bus';
          html += '<div class="tr-row" data-act="' + (isBus ? 'bus-open' : 'subway-open') + '" data-id="' + U.esc(st.id) + '" role="button" tabindex="0">' +
            '<span class="tr-badge ' + (isBus ? 'bus' : '') + '">' + I.svg(isBus ? 'bus' : 'train') + '</span>' +
            '<span class="tr-main"><span class="tr-name">' + U.esc(st.name) + '</span><span class="tr-lines">' + U.esc(st.lines || (isBus ? '버스 정류장 · 탭해서 실시간 보기' : '지하철역 · 탭해서 실시간 도착·출구 보기')) + '</span></span>' +
            '<span class="tr-walk"><b>' + U.fmtDist(st.distance) + '</b>도보 ' + U.fmtDur(U.walkSec(st.distance)) + '</span>' +
            '<span class="tr-pin">' + I.svg(isBus ? 'pin' : 'chevron') + '</span></div>';
        });
        html += '</div>';
      });
    }
    if (r.from && r.to) {
      html += '<div class="sheet-actions"><button type="button" class="btn ghost wide" data-act="transit-load">' + I.svg('refresh') + '대중교통 경로 다시 계산</button></div>';
    }
    html += '<p class="hint">대중교통 경로는 주변 정류장·역의 실제 노선(TAGO·카카오)을 교차해 계산하고, 실시간 도착은 자동으로 합산돼요.</p>';
    return html;
  }

  async function loadTransit() {
    const r = App.route;
    if (!r.from) await ensureFrom();
    if (r.to) { computeTransitPlan(); return; }
    r.transitLoading = true;
    r.transit = r.transit || {};
    renderRoute();
    try {
      const fromData = await transitNearRich(r.from.lat, r.from.lng);
      r.transit = { from: fromData, to: null };
    } catch (e) {
      r.transit = { from: { stations: [], buses: [] }, to: null };
    }
    r.transitLoading = false;
    renderRoute();
  }

  function withTimeout(promise, ms, fallback) {
    return new Promise((resolve) => {
      let done = false;
      const t = setTimeout(() => { if (!done) { done = true; resolve(fallback); } }, ms);
      Promise.resolve(promise).then((v) => { if (!done) { done = true; clearTimeout(t); resolve(v); } }).catch(() => { if (!done) { done = true; clearTimeout(t); resolve(fallback); } });
    });
  }

  /** 카카오 카테고리(SW8) 지하철역만 빠르게 — 경로 계산 핫패스용 (Overpass 없음) */
  async function transitStationsQuick(lat, lng) {
    const here = { lat: lat, lng: lng };
    const stations = [];
    if (App.engineName === 'kakao' && App.engine && App.engine.category) {
      try {
        const st = await withTimeout(App.engine.category('subway', here), 2800, []);
        (st || []).forEach((it) => {
          const d = U.haversine(here, it);
          if (d > 2200) return;
          if (stations.some((b) => b.name === it.name || U.haversine(b, it) < 25)) return;
          const cat = it.category || '';
          stations.push({
            id: it.id, placeId: it.placeId || '', name: it.name, lat: it.lat, lng: it.lng, kind: 'train',
            category: cat, lines: Geo.linesFromCategory(cat).join(','), distance: d, source: 'kakao',
          });
        });
      } catch (e) {}
    }
    stations.sort((a, b) => a.distance - b.distance);
    return { stations: stations.slice(0, 8), buses: [] };
  }

  async function transitNearRich(lat, lng) {
    const base = { stations: [], buses: [] };
    const here = { lat: lat, lng: lng };
    // 1) 지하철역(카카오 SW8) + 2) TAGO 주변 정류소를 동시에 조회한다.
    await Promise.all([
      (async () => {
        if (!(App.engineName === 'kakao' && App.engine && App.engine.category)) return;
        try {
          const st = await withTimeout(App.engine.category('subway', here), 2800, []);
          (st || []).forEach((it) => {
            const d = U.haversine(here, it);
            if (d > 2200) return;
            if (base.stations.some((b) => b.name === it.name || U.haversine(b, it) < 25)) return;
            const cat = it.category || '';
            base.stations.push({
              id: it.id, placeId: it.placeId || '', name: it.name, lat: it.lat, lng: it.lng, kind: 'train',
              category: cat, lines: Geo.linesFromCategory(cat).join(','), distance: d, source: 'kakao',
            });
          });
        } catch (e) {}
      })(),
      (async () => {
        try {
          const tg = await withTimeout(Geo.tagoNearby(lat, lng), 3500, []);
          (tg || []).forEach((s) => {
            if (s.distance > 1300) return;
            if (base.buses.some((b) => b.name === s.name || U.haversine(b, s) < 25)) return;
            base.buses.push(s);
          });
        } catch (e) {}
      })(),
    ]);
    // 3) 둘 다 비었을 때만 OSM 보강 (Overpass는 느리므로 2.5초 상한)
    if (!base.buses.length && !base.stations.length) {
      try {
        const osm = await withTimeout(Geo.transitNear(lat, lng, { radius: 1400, busRadius: 800 }), 2500, null);
        if (osm) {
          (osm.stations || []).forEach((s) => {
            if (base.stations.length < 8 && !base.stations.some((b) => b.name === s.name || U.haversine(b, s) < 25)) base.stations.push(Object.assign({}, s, { source: 'osm' }));
          });
          (osm.buses || []).forEach((s) => {
            if (base.buses.length < 10 && !base.buses.some((b) => b.name === s.name || U.haversine(b, s) < 25)) base.buses.push(Object.assign({}, s, { source: 'osm' }));
          });
        }
      } catch (e) {}
    }
    base.buses.sort((a, b) => a.distance - b.distance);
    base.stations.sort((a, b) => a.distance - b.distance);
    base.buses = base.buses.slice(0, 8);
    base.stations = base.stations.slice(0, 8);
    return base;
  }

  /** 대중교통 경로의 '같은 노선인지' 비교용 서명 — 같은 서명이면 불필요한 재렌더를 건넌다. */
  function transitPlanSignature(plan) {
    if (!plan || !plan.legs) return '';
    return plan.legs.filter((l) => l.type === 'ride').map((l) => [l.kind, l.lineText, (l.board && l.board.name) || '', (l.alight && l.alight.name) || ''].join(':')).join(' > ');
  }

  /** 대중교통 경로를 화면·지도에 반영한다. */
  function applyTransitPlan(plan, opts) {
    const r = App.route;
    const o = opts || {};
    const nf = (plan.near && plan.near.from) || o.nf || { stations: [], buses: [] };
    const nt = (plan.near && plan.near.to) || o.nt || { stations: [], buses: [] };
    r.transit = { from: nf, to: nt };
    r.transitPlan = plan;
    r.transitLoading = false;
    r.transitError = null;
    App.transitStops = [].concat(nf.stations || [], nf.buses || [], nt.stations || [], nt.buses || []);
    if (App.engine && plan.coords) {
      App.engine.setEndpoints(r.from, r.to);
      App.engine.drawRoute(plan.coords, 'car');
      if (o.fit !== false) App.engine.fitCoords(plan.coords, fitPadding());
    }
    if (o.pushHistory) {
      S.pushRoute({
        from: { lat: r.from.lat, lng: r.from.lng, label: labelFor(r.from) },
        to: { lat: r.to.lat, lng: r.to.lng, label: labelFor(r.to) },
        mode: 'transit', distance: plan.distance, duration: plan.duration,
      });
    }
  }

  async function computeTransitPlan() {
    const r = App.route;
    if (!r.from || !r.to) return;
    const seq = ++App.transitSeq;
    const t0 = performance.now();
    r.transitLoading = true; r.transitPlan = null; r.transitError = null; r.transitBusy = false;
    renderRoute();
    // 엣지 플래너(Worker /transit)를 즉시 백그라운드로 출발 — 응답이 늦어도 화면은 먼저 그린다.
    // 타임아웃 5.5초: 도착하면 직행/환승 버스 노선 상세만 조용히 교체한다.
    const workerPromise = (window.Api && window.Api.transit)
      ? window.Api.transit(r.from.lat, r.from.lng, r.to.lat, r.to.lng, { timeout: 5500, k: 2, mk: 2 }).catch(() => null)
      : Promise.resolve(null);

    // 1) 빠른 1차 경로: 카카오 지하철역(150~300ms)만으로 즉시 계산해 자동차 경로처럼 바로 보여준다.
    let fromData = { stations: [], buses: [] }, toData = { stations: [], buses: [] };
    try {
      const pair = await Promise.all([
        transitStationsQuick(r.from.lat, r.from.lng),
        transitStationsQuick(r.to.lat, r.to.lng),
      ]);
      fromData = pair[0] || fromData; toData = pair[1] || toData;
    } catch (e) {}
    if (seq !== App.transitSeq) return;

    let quickPlan = null;
    try { quickPlan = Geo.transitPlanQuick(r.from, r.to, { nearFrom: fromData, nearTo: toData }); } catch (e) { quickPlan = null; }
    if (seq !== App.transitSeq) return;

    if (quickPlan) {
      quickPlan.clientMs = Math.round(performance.now() - t0);
      quickPlan.pendingBus = true;
      applyTransitPlan(quickPlan, { nf: fromData, nt: toData, pushHistory: true });
      r.transitBusy = true;
      renderRoute();
      const quickSig = transitPlanSignature(quickPlan);
      // 역 이름만으로 만든 경로에는 실시간 도착을 비동기로 붙인다 (화면은 이미 떠 있음).
      if (!quickPlan.rough) {
        const planRef = quickPlan;
        try {
          Geo.enrichTransitRealtime(planRef).then(() => {
            if (seq !== App.transitSeq || r.transitPlan !== planRef) return;
            renderRoute();
          }).catch(() => {});
        } catch (e) {}
      }
      // 2) 백그라운드 보강: Worker /transit(TAGO 버스 노선)이 도착하는 대로 직행/환승 버스 경로로 교체.
      const enrich = (async () => {
        try {
          const worker = await workerPromise;
          if (seq !== App.transitSeq) return null;
          return await Geo.transitPlan(r.from, r.to, { nearFrom: fromData, nearTo: toData, settings: S.settings, workerPromise: Promise.resolve(worker) });
        } catch (e) { return null; }
      })();
      // 8초 안에 보강이 끝나지 않으면 '버스 노선 확인 중' 배지만 내린다 (빠른 경로는 이미 떠 있음).
      const badgeTimer = setTimeout(() => {
        if (seq !== App.transitSeq) return;
        r.transitBusy = false;
        if (r.transitPlan && r.transitPlan.pendingBus) { r.transitPlan.pendingBus = false; renderRoute(); }
      }, 8000);
      enrich.then((plan) => {
        clearTimeout(badgeTimer);
        if (seq !== App.transitSeq || !r.transitPlan) return;
        r.transitBusy = false;
        if (!plan) {
          if (r.transitPlan.pendingBus) { r.transitPlan.pendingBus = false; renderRoute(); }
          return;
        }
        plan.clientMs = Math.round(performance.now() - t0);
        plan.pendingBus = false;
        if (transitPlanSignature(plan) !== quickSig) {
          applyTransitPlan(plan, { pushHistory: false, fit: false });
        } else {
          // 같은 노선이면 지도·히스토리 재렌더 없이 상세 정보만 조용히 갱신한다.
          r.transitPlan = plan;
          r.transit = { from: (plan.near && plan.near.from) || fromData, to: (plan.near && plan.near.to) || toData };
        }
        renderRoute();
      });
      return;
    }

    // 1차 경로를 못 만들었으면(역이 한쪽에 없음 등) Worker/TAGO 응답을 기다려 전체 계산한다.
    try {
      const worker = await workerPromise;
      if (seq !== App.transitSeq) return;
      const plan = await Geo.transitPlan(r.from, r.to, { nearFrom: fromData, nearTo: toData, settings: S.settings, workerPromise: Promise.resolve(worker) });
      if (seq !== App.transitSeq) return;
      plan.clientMs = Math.round(performance.now() - t0);
      plan.pendingBus = false;
      r.transitBusy = false;
      applyTransitPlan(plan, { pushHistory: true });
      renderRoute();
    } catch (e) {
      if (seq !== App.transitSeq) return;
      r.transitLoading = false;
      r.transitBusy = false;
      r.transitError = (e && e.message) || '대중교통 경로를 찾지 못했습니다';
      renderRoute();
    }
  }

  /* ------------------------------------------------------------------ */
  /* bus stop live arrivals + Now Bar pin                                */
  /* ------------------------------------------------------------------ */
  function isPinnedStop(name, route) {
    const p = App.busPin;
    if (!p) return false;
    const okName = !name || p.stopName === name;
    const okRoute = !route || String(p.route).replace(/[^0-9가-힣A-Za-z]/g, '') === String(route).replace(/[^0-9가-힣A-Za-z]/g, '') || String(p.route).includes(String(route));
    return okName && okRoute;
  }

  function openBusStop(stop) {
    if (!stop) return;
    App.busStop = stop;
    App.busArrivals = null;
    App.busRoutes = [];
    ensureLeftRoute('busstop');
    App.view = 'busstop';
    renderBusStop();
    openPanel();
  }

  function busStopRoutes(stop) {
    const lines = Geo.linesOf ? Geo.linesOf(stop) : String(stop.lines || '').split(/[,;/·|]+/).map((x) => x.trim()).filter(Boolean);
    if (lines.length) return lines.slice(0, 8);
    if (Array.isArray(stop.routes) && stop.routes.length) return stop.routes.slice(0, 8);
    return [];
  }

  function renderBusStop() {
    const stop = App.busStop;
    if (!stop) return;
    setHead(stop.name || '버스 정류장', '실시간 버스 도착 · 나우바 고정', { back: true });
    const pinned = App.busPin;
    let html = '<div class="bs-card">' +
      '<div class="bs-head"><span class="bs-badge">' + I.svg('bus') + '</span>' +
      '<div style="flex:1;min-width:0"><b>' + U.esc(stop.name || '버스 정류장') + '</b><small>' + (stop.stopNo ? '정류소 ' + U.esc(stop.stopNo) + ' · ' : '') + '실시간 도착 정보</small></div>' +
      '<button type="button" class="res-act" data-act="bs-refresh" aria-label="새로고침">' + I.svg('refresh') + '</button></div>' +
      '<div id="bsLive" class="bs-routes"><div class="loading-row"><span class="spinner"></span>실시간 도착을 확인하는 중…</div></div>';
    if (pinned && pinned.stopName === stop.name) {
      const pct = Math.min(100, Math.max(4, pinned.progress || 10));
      html += '<div class="bs-preview" id="bsPreview"><span class="bp-eta">' + pinned.etaMin + '분</span><span class="bp-main"><b>' + U.esc(pinned.route) + '번 · ' + U.esc(pinned.stopName) + '</b><small>' + (pinned.preview ? '모의 미리보기' : '실시간') + ' · ' + pinned.stopsLeft + '정거장 전 · 나우바 고정 중</small></span>' +
        '<button type="button" class="bs-pin on" data-act="bs-unpin">' + I.svg('x') + '해제</button></div>';
    }
    html += '</div>';
    html += '<div class="sec-label">이 정류장을 지나는 노선<button type="button" data-act="bs-routes-refresh">노선 불러오기</button></div><div id="bsRoutes" class="bs-routes-all"></div>';
    html += '<p class="tp-note">도착 시간은 TAGO 실시간 버스도착정보입니다. 도착 정보가 없는 노선도 정류장을 지나는 노선 목록에서 탭해 상세를 볼 수 있어요.</p>';
    body.innerHTML = html;
    I.mount(body);
    flowPanel('tab');
    loadBusArrivals();
    loadStopRoutes();
  }

  function routeListHtml(list, stop) {
    if (!list || !list.length) return '<div class="hint">이 정류장을 지나는 노선 정보가 없어요.</div>';
    return list.slice(0, 40).map((r) => {
      const pinned = isPinnedStop(stop && stop.name, r.routeNo);
      return '<button type="button" class="bs-route-hit" data-act="bus-route-open" data-route-id="' + U.esc(r.routeId || '') + '" data-route-no="' + U.esc(r.routeNo || '') + '" data-route-type="' + U.esc(r.routeType || '') + '" data-start="' + U.esc(r.start || '') + '" data-end="' + U.esc(r.end || '') + '" data-eta="' + U.esc(r.etaMin != null ? r.etaMin : '') + '" data-stops="' + U.esc(r.stopsLeft != null ? r.stopsLeft : '') + '">' +
        '<span class="br-no">' + U.esc(r.routeNo) + '</span>' +
        '<span class="br-main"><b>' + U.esc(r.routeType || '버스') + (r.etaMin != null ? ' · ' + r.etaMin + '분 후 도착' : '') + '</b><small>' +
        (r.start || r.end ? U.esc((r.start || '?') + ' → ' + (r.end || '?')) : (r.etaMin != null ? (r.stopsLeft != null ? r.stopsLeft + '정거장 전 · ' : '') + 'TAGO 실시간' : '경유 노선')) +
        (r.etaMin != null && r.vehicleType ? ' · ' + U.esc(r.vehicleType) : '') + '</small></span>' +
        '<span class="row-go">' + I.svg('chevron') + '</span></button>';
    }).join('');
  }

  async function resolveTagoStop(stop) {
    if (!stop) return null;
    if ((stop.cityCode || stop.tagoCityCode) && (stop.nodeId || stop.tagoNodeId)) return stop;
    if (!Geo.tagoNearby) return null;
    const near = await Geo.tagoNearby(stop.lat, stop.lng);
    if (!near || !near.length) return null;
    const best = near[0];
    stop.cityCode = best.cityCode; stop.nodeId = best.nodeId; stop.tagoName = best.name;
    if (!stop.stopNo) stop.stopNo = best.stopNo || '';
    return best;
  }

  async function loadStopRoutes() {
    const stop = App.busStop;
    const box = $('#bsRoutes');
    if (!stop || !box) return;
    box.innerHTML = '<div class="loading-row"><span class="spinner"></span>경유 노선을 불러오는 중…</div>';
    try {
      await resolveTagoStop(stop);
      if (stop.cityCode && stop.nodeId) {
        const routes = await Geo.tagoStopRoutes(stop.cityCode, stop.nodeId);
        if (App.busStop !== stop) return;
        App.busRoutes = routes || [];
        const live = App.busArrivals || [];
        const merged = (routes || []).map((r) => {
          const hit = live.find((x) => String(x.routeNo).replace(/[^0-9가-힣A-Za-z]/g, '') === String(r.routeNo).replace(/[^0-9가-힣A-Za-z]/g, ''));
          return hit ? Object.assign({}, r, { etaMin: hit.etaMin, stopsLeft: hit.stopsLeft, vehicleType: hit.vehicleType, routeId: hit.routeId || r.routeId }) : r;
        });
        // live routes not listed in the stop route list are appended
        live.forEach((x) => { if (!merged.some((m) => String(m.routeNo) === String(x.routeNo))) merged.unshift(x); });
        const liveBox = $('#bsRoutes');
        if (liveBox) { liveBox.innerHTML = routeListHtml(merged, stop); I.mount(liveBox); }
        return;
      }
    } catch (e) {}
    if (App.busStop !== stop) return;
    const lines = busStopRoutes(stop);
    const liveBox = $('#bsRoutes');
    if (liveBox) {
      liveBox.innerHTML = routeListHtml(lines.map((n) => ({ routeNo: n, routeType: '버스' })), stop);
      I.mount(liveBox);
    }
  }

  async function loadBusArrivals(silent) {
    const stop = App.busStop;
    const box = $('#bsLive');
    if (!stop || !box) return;
    if (!silent) box.innerHTML = '<div class="loading-row"><span class="spinner"></span>실시간 도착을 확인하는 중…</div>';
    let list = [];
    try {
      await resolveTagoStop(stop);
      if (stop.cityCode && stop.nodeId && Geo.tagoArrivals) list = await Geo.tagoArrivals(stop.cityCode, stop.nodeId);
      if (!list.length && stop.cityCode && stop.nodeId && !silent) {
        // TAGO 일시 제한(세션 부족) 대비 한 번 더 시도한다.
        await new Promise((r) => setTimeout(r, 1300));
        if (App.busStop === stop) list = await Geo.tagoArrivals(stop.cityCode, stop.nodeId);
      }
    } catch (e) { list = []; }
    if (App.busStop !== stop) return;
    App.busArrivals = list;
    const live = box;
    if (!live) return;
    const routes = busStopRoutes(stop);
    if (list.length) {
      live.innerHTML = list.slice(0, 12).map((r) => {
        const pinned = isPinnedStop(stop.name, r.routeNo);
        return '<div class="bs-route">' +
          '<button type="button" class="bs-route-hit" data-act="bus-route-open" data-route-id="' + U.esc(r.routeId || '') + '" data-route-no="' + U.esc(r.routeNo) + '" data-route-type="' + U.esc(r.routeType || '') + '" data-eta="' + r.etaMin + '" data-stops="' + r.stopsLeft + '" data-veh="' + U.esc(r.vehicleType || '') + '">' +
          '<span class="br-no">' + U.esc(r.routeNo) + '</span>' +
          '<span class="br-main"><b>' + U.esc(r.routeType || '버스') + ' · ' + r.etaMin + '분 후 도착</b><small>' + r.stopsLeft + '정거장 전' + (r.vehicleType ? ' · ' + U.esc(r.vehicleType) : '') + ' · TAGO 실시간</small></span>' +
          '<span class="row-go">' + I.svg('chevron') + '</span></button>' +
          '<button type="button" class="bs-pin' + (pinned ? ' on' : '') + '" data-act="bs-pin" data-route="' + U.esc(r.routeNo) + '" data-eta="' + r.etaMin + '" data-stops="' + r.stopsLeft + '">' + I.svg(pinned ? 'check' : 'pin') + (pinned ? '고정됨' : '고정') + '</button></div>';
      }).join('');
      I.mount(live);
      return;
    }
    // TAGO 실시간이 없을 때: 가짜 도착 시간을 만들지 않고, 노선 목록 또는 안내만 보여 준다.
    if (routes.length) {
      live.innerHTML = routes.map((route) => {
        const pinned = isPinnedStop(stop.name, route);
        return '<div class="bs-route"><button type="button" class="bs-route-hit" data-act="bus-route-open" data-route-no="' + U.esc(route) + '">' +
          '<span class="br-no">' + U.esc(route) + '</span><span class="br-main"><b>실시간 도착 정보 없음</b><small>탭해서 노선 상세 보기</small></span><span class="row-go">' + I.svg('chevron') + '</span></button>' +
          '<button type="button" class="bs-pin' + (pinned ? ' on' : '') + '" data-act="bs-pin" data-route="' + U.esc(route) + '" data-eta="" data-stops="">' + I.svg(pinned ? 'check' : 'pin') + (pinned ? '고정됨' : '고정') + '</button></div>';
      }).join('') + '<div class="tp-note" style="padding:0 4px">이 정류장의 실시간 도착 정보를 지금은 받을 수 없어요. TAGO는 수도권 외 지역 버스정류장을 제공합니다.</div>';
    } else {
      live.innerHTML = '<div class="hint">' + (stop.cityCode ? '실시간 도착 정보가 없어요.' : '이 위치는 TAGO 정류장 정보가 없는 지역이에요. (서울 버스·해외 지역은 미지원)') + '</div>';
    }
    I.mount(live);
  }

  /* ------------------------------------------------------------------ */
  /* bus route detail (경유 정류소 · 실시간 버스 위치)                    */
  /* ------------------------------------------------------------------ */
  function openBusRoute(route) {
    if (!route || !route.routeNo) return;
    const stop = (route && route.stop) || App.busStop || {};
    App.busRoute = {
      stop: stop, routeNo: String(route.routeNo), routeId: route.routeId || '',
      routeType: route.routeType || '', start: route.start || '', end: route.end || '',
      etaMin: route.etaMin != null && route.etaMin !== '' ? Number(route.etaMin) : null,
      stopsLeft: route.stopsLeft != null && route.stopsLeft !== '' ? Number(route.stopsLeft) : null,
      vehicleType: route.vehicleType || route.veh || '',
      info: null, stops: null, buses: null, loading: true, notice: '', loaded: false,
    };
    ensureLeftRoute('busroute');
    App.view = 'busroute';
    renderBusRoute();
    openPanel();
    loadBusRouteDetails();
  }

  async function loadBusRouteDetails() {
    const br = App.busRoute;
    if (!br) return;
    const stop = br.stop || {};
    await resolveTagoStop(stop);
    const cc = stop.cityCode || stop.tagoCityCode || '';
    const rid = br.routeId || '';
    const jobs = [];
    if (cc && rid) {
      jobs.push(Geo.tagoRouteInfo(cc, rid).catch(() => null));
      jobs.push(Geo.tagoRouteStops(cc, rid).catch(() => null));
      jobs.push(Geo.tagoBusLocations(cc, rid).catch(() => null));
    }
    const out = jobs.length ? await Promise.all(jobs) : [null, null, null];
    if (App.busRoute !== br) return;
    br.info = out[0] || null; br.stops = out[1] || null; br.buses = out[2] || null;
    br.loading = false; br.loaded = true;
    if (br.info) {
      if (!br.routeType) br.routeType = br.info.routeType || '';
      if (!br.start) br.start = br.info.start || '';
      if (!br.end) br.end = br.info.end || '';
    }
    if (!br.stops && !br.info) {
      br.notice = '노선 전체 경유 정류소와 실시간 버스 위치는 국토교통부 TAGO 버스노선·버스위치정보 활용승인 후 표시됩니다. 지금은 이 정류장 기준 도착정보·기점·종점으로 안내해요.';
    }
    renderBusRoute(true);
  }

  function renderBusRoute(keepScroll) {
    const br = App.busRoute;
    if (!br) return;
    const scroller = $('#panelBody');
    const prevScroll = keepScroll && scroller ? scroller.scrollTop : 0;
    setHead((br.routeNo || '버스') + '번 버스', (br.routeType || '시내버스') + (br.start || br.end ? ' · ' + br.start + ' → ' + br.end : ''), { back: true });
    const pinned = isPinnedStop(br.stop && br.stop.name, br.routeNo);
    // 노선 상세에서도 나우바 고정이 바로 되도록 정류장 정보를 버튼에 실어 둔다 (br.stop → br.stops[0] 폴백).
    const brStopRaw = br.stop && (br.stop.name || br.stop.lat != null || br.stop.nodeId || br.stop.tagoNodeId || br.stop.cityCode || br.stop.tagoCityCode) ? br.stop : null;
    const pinBase = brStopRaw || (br.stops && br.stops[0]) || br.stop || {};
    const pinStop = {
      name: pinBase.name || (br.stop && br.stop.name) || '',
      lat: pinBase.lat != null ? pinBase.lat : ((br.stop && br.stop.lat != null) ? br.stop.lat : ''),
      lng: pinBase.lng != null ? pinBase.lng : ((br.stop && br.stop.lng != null) ? br.stop.lng : ''),
      city: pinBase.cityCode || pinBase.tagoCityCode || (br.stop && (br.stop.cityCode || br.stop.tagoCityCode)) || '',
      node: pinBase.nodeId || pinBase.tagoNodeId || (br.stop && (br.stop.nodeId || br.stop.tagoNodeId)) || '',
    };
    let html = '<div class="bs-card">' +
      '<div class="bs-head"><span class="bs-badge">' + I.svg('bus') + '</span>' +
      '<div style="flex:1;min-width:0"><b>' + U.esc(br.routeNo) + '번 · ' + U.esc((br.stop && br.stop.name) || '정류장') + '</b>' +
      '<small>' + (br.start || br.end ? U.esc(br.start + ' → ' + br.end) : (br.routeId ? '노선 ' + U.esc(br.routeId) : '노선 정보')) + '</small></div></div>';
    if (br.etaMin != null) {
      html += '<div class="br-summary"><span class="br-eta">' + br.etaMin + '분</span><div class="br-main"><b>후 도착' + (br.stopsLeft != null ? ' · ' + br.stopsLeft + '정거장 전' : '') + '</b><small>' + (br.vehicleType ? U.esc(br.vehicleType) + ' · ' : '') + 'TAGO 실시간 도착 정보</small></div></div>';
    } else {
      html += '<div class="br-summary"><div class="br-main"><b>이 정류장의 실시간 도착 정보 없음</b><small>노선 정보는 아래에서 확인하세요</small></div></div>';
    }
    if (br.info) {
      html += '<div class="de-chips" style="padding:8px 2px 2px">' +
        (br.info.firstTime ? '<span class="de-chip">첫차 ' + U.esc(fmtHhmm(br.info.firstTime)) + '</span>' : '') +
        (br.info.lastTime ? '<span class="de-chip">막차 ' + U.esc(fmtHhmm(br.info.lastTime)) + '</span>' : '') +
        (br.info.interval ? '<span class="de-chip">평일 배차 ' + U.esc(br.info.interval) + '분</span>' : '') +
        (br.info.intervalSat ? '<span class="de-chip">토 ' + U.esc(br.info.intervalSat) + '분</span>' : '') +
        (br.info.intervalSun ? '<span class="de-chip">일 ' + U.esc(br.info.intervalSun) + '분</span>' : '') +
        '</div>';
    }
    html += '<div class="sheet-actions" style="margin-top:10px"><button type="button" class="btn solid wide bs-pin" data-act="bs-pin" data-route="' + U.esc(br.routeNo) + '" data-eta="' + (br.etaMin != null ? br.etaMin : '') + '" data-stops="' + (br.stopsLeft != null ? br.stopsLeft : '') + '" data-stop="' + U.esc(pinStop.name) + '" data-lat="' + U.esc(pinStop.lat) + '" data-lng="' + U.esc(pinStop.lng) + '" data-city="' + U.esc(pinStop.city) + '" data-node="' + U.esc(pinStop.node) + '">' + I.svg(pinned ? 'check' : 'pin') + (pinned ? '나우바에 고정됨' : '나우바에 고정 · 실시간 보기') + '</button></div>';
    html += '</div>';

    html += '<div class="sec-label">경유 정류소' + (br.stops && br.stops.length ? ' · ' + br.stops.length + '개' : '') + '</div>';
    if (br.loading) {
      html += '<div class="loading-row"><span class="spinner"></span>노선 정류소를 불러오는 중…</div>';
    } else if (br.stops && br.stops.length) {
      const curName = String((br.stop && br.stop.name) || '').replace(/\s/g, '');
      const curIdx = br.stops.findIndex((s) => curName && String(s.name || '').replace(/\s/g, '') === curName);
      const busOrd = {};
      (br.buses || []).forEach((b) => { busOrd[b.nodeOrd] = b.vehicleNo || '운행 중'; });
      if (br.buses && br.buses.length) html += '<div class="br-buses">' + br.buses.map((b) => '<span class="de-chip bus-loc">' + I.svg('bus') + U.esc(b.vehicleNo || '버스') + ' · ' + U.esc(b.nodeName || (b.nodeOrd ? b.nodeOrd + '번째 정류소' : '')) + '</span>').join('') + '</div>';
      html += '<div class="br-stops">' + br.stops.map((s, i) => {
        const cur = curIdx >= 0 && i === curIdx;
        const bus = s.ord && busOrd[s.ord] ? busOrd[s.ord] : '';
        return '<div class="br-stop' + (cur ? ' cur' : '') + '"><span class="br-stop-dot"></span><span class="br-stop-main"><b>' + U.esc(s.name) + '</b>' + (cur ? '<small>현재 정류장</small>' : (bus ? '<small>버스 위치 · ' + U.esc(bus) + '</small>' : '')) + '</span><span class="br-stop-ord">' + (i + 1) + '</span></div>';
      }).join('') + '</div>';
    } else {
      html += '<div class="hint">' + U.esc(br.notice || (br.routeId ? '경유 정류소 정보를 불러오지 못했어요.' : '노선 ID를 찾지 못해 경유 정류소를 불러올 수 없어요.')) + '</div>';
    }

    html += '<div class="sec-label">실시간 버스 위치' + (br.buses && br.buses.length ? ' · ' + br.buses.length + '대 운행 중' : '') + '</div>';
    if (br.loading) html += '<div class="loading-row"><span class="spinner"></span>실시간 버스 위치를 확인하는 중…</div>';
    else if (br.buses && br.buses.length) {
      html += '<div class="br-stops">' + br.buses.map((b) => '<div class="br-stop"><span class="br-stop-dot bus"></span><span class="br-stop-main"><b>' + U.esc(b.vehicleNo || '버스') + '</b><small>' + U.esc(b.nodeName || '위치 확인 중') + (b.nodeOrd ? ' · ' + b.nodeOrd + '번째 정류소' : '') + '</small></span></div>').join('') + '</div>';
    } else {
      html += '<div class="hint">' + U.esc(br.notice || '실시간 버스 위치 정보가 없어요.') + '</div>';
    }
    html += '<div class="sheet-actions"><button type="button" class="btn ghost wide" data-act="bs-back">정류장으로 돌아가기</button></div>';
    html += '<p class="tp-note">출처: 국토교통부 TAGO 버스도착·정류소·노선·버스위치 정보(2026).</p>';

    body.innerHTML = html;
    I.mount(body);
    if (keepScroll && scroller) scroller.scrollTop = prevScroll;
    else flowPanel('tab');
  }

  function fmtHhmm(v) {
    const s = String(v || '').replace(/[^0-9]/g, '');
    if (s.length < 3) return String(v || '');
    return s.slice(0, s.length - 2) + ':' + s.slice(-2);
  }

  /* ------------------------------------------------------------------ */
  /* subway station: 실시간 도착 · 노선 · 출구 · 환승                      */
  /* ------------------------------------------------------------------ */
  function subStationClean(name) {
    return String(name || '').replace(/\s*\d+호선$/, '').trim() || String(name || '');
  }
  function openSubway(stn) {
    if (!stn || !isFinite(stn.lat)) return;
    const clean = subStationClean(stn.name || '');
    const lines = Geo.linesFromCategory ? Geo.linesFromCategory(stn.category || '') : [];
    App.subway = {
      name: clean.endsWith('역') ? clean : clean + '역',
      lat: stn.lat, lng: stn.lng, category: stn.category || '', placeId: stn.placeId || stn.id ? String(stn.placeId || '').replace(/^kakao:/, '') : '',
      lines: lines, live: null, liveLoading: true, exits: null, exitsLoading: true, extra: null,
    };
    ensureLeftRoute('subway');
    App.view = 'subway';
    renderSubway();
    openPanel();
    loadSubwayData();
  }

  async function loadSubwayData() {
    const sub = App.subway;
    if (!sub) return;
    // 세 조회를 병렬로 띄우고, 도착하는 대로 부분 갱신한다 (2.8~3초 타임아웃).
    const safeRender = () => { if (App.subway === sub && App.view === 'subway') renderSubway(true); };
    const liveP = withTimeout((Geo.subwayArrivals ? Geo.subwayArrivals(sub.name.replace(/역$/, ''), 3500) : Promise.resolve(null)), 3500, null).catch(() => null);
    const exitsP = withTimeout((Geo.stationExits ? Geo.stationExits(sub.lat, sub.lng) : Promise.resolve([])), 3000, []).catch(() => []);
    const extraP = sub.placeId && Geo.placeDetail ? withTimeout(Geo.placeDetail(sub.placeId, 3000), 3000, null).catch(() => null) : Promise.resolve(null);
    await Promise.all([
      liveP.then((live) => {
        if (App.subway !== sub) return;
        sub.live = live; sub.liveLoading = false;
        if (live && live.ok && live.items && live.items.length) {
          const ls = [];
          live.items.forEach((it) => { if (it.line && ls.indexOf(it.line) < 0) ls.push(it.line); });
          if (ls.length) sub.lines = ls;
        }
        safeRender();
      }),
      exitsP.then((exits) => {
        if (App.subway !== sub) return;
        sub.exits = exits || []; sub.exitsLoading = false;
        safeRender();
      }),
      extraP.then((extra) => {
        if (App.subway !== sub) return;
        sub.extra = extra || null;
        safeRender();
      }),
    ]);
  }

  function renderSubway(keepScroll) {
    const sub = App.subway;
    if (!sub) return;
    const scroller = $('#panelBody');
    const prevScroll = keepScroll && scroller ? scroller.scrollTop : 0;
    setHead(sub.name, (sub.lines && sub.lines.length ? sub.lines.join(' · ') + ' · ' : '') + '실시간 도착 · 출구', { back: true });
    let html = '<div class="bs-card">' +
      '<div class="bs-head"><span class="bs-badge subway">' + I.svg('subway') + '</span>' +
      '<div style="flex:1;min-width:0"><b>' + U.esc(sub.name) + '</b><small>' + U.esc(sub.lines && sub.lines.length ? sub.lines.join(' · ') + ' 노선' : '지하철역') + '</small></div>' +
      '<button type="button" class="res-act" data-act="subway-refresh" aria-label="새로고침">' + I.svg('refresh') + '</button></div>';

    html += '<div class="sec-label">실시간 도착</div>';
    if (sub.liveLoading) html += '<div class="loading-row"><span class="spinner"></span>실시간 도착 정보를 확인하는 중…</div>';
    else if (sub.live && sub.live.ok && sub.live.items && sub.live.items.length) {
      html += '<div class="sub-live">' + sub.live.items.map((it) => {
        const eta = it.etaSec > 0 ? Math.max(1, Math.ceil(it.etaSec / 60)) + '분' : (it.message || '도착');
        return '<div class="sub-row"><span class="sub-line">' + U.esc(it.line) + '</span>' +
          '<span class="sub-main"><b>' + U.esc(it.trainLine || it.destination || '') + (it.direction ? ' · ' + U.esc(it.direction) : '') + '</b><small>' + U.esc(it.message || '') + (it.lastTrain ? ' · 막차' : '') + '</small></span>' +
          '<span class="sub-eta">' + U.esc(eta) + '</span></div>';
      }).join('') + '</div><p class="tp-note">서울 열린데이터광장 실시간 지하철 도착정보 · ' + (sub.live.count || sub.live.items.length) + '건</p>';
    } else {
      const err = sub.live && sub.live.error;
      const msg = err === 'NO_SUBWAY_KEY'
        ? '실시간 도착 정보는 서울 열린데이터광장 실시간 지하철 인증키를 Worker에 연결하면 표시됩니다.'
        : (sub.live && sub.live.message ? sub.live.message : '이 역의 실시간 도착 정보를 지금은 불러올 수 없어요.');
      html += '<div class="hint">' + U.esc(msg) + '</div>';
    }
    html += '</div>';

    html += '<div class="sec-label">노선 · 환승</div>';
    if (sub.lines && sub.lines.length) {
      html += '<div class="de-chips sub-lines">' + sub.lines.map((l) => '<span class="de-chip line">' + U.esc(l) + '</span>').join('') + '</div>';
      html += '<p class="hint">' + (sub.lines.length > 1 ? U.esc(sub.lines.join(' · ')) + ' 환승역이에요.' : U.esc(sub.lines[0]) + ' 노선이 지나요.') + '</p>';
    } else {
      html += '<div class="hint">노선 정보를 찾지 못했어요. 대중교통 길찾기에서 역 이름으로 검색해 보세요.</div>';
    }

    html += '<div class="sec-label">출구 정보</div>';
    if (sub.exitsLoading) html += '<div class="loading-row"><span class="spinner"></span>출구 정보를 불러오는 중…</div>';
    else {
      if (sub.extra && sub.extra.subway && sub.extra.subway.exit) html += '<div class="de-sub" style="margin-bottom:8px"><b>' + U.esc(sub.extra.subway.exit) + '번 출구</b><span>' + (sub.extra.subway.distance ? U.esc(U.fmtDist(sub.extra.subway.distance)) + ' · ' : '') + (sub.extra.subway.minutes ? '도보 ' + sub.extra.subway.minutes + '분' : '카카오맵 기준 가장 가까운 출구') + '</span></div>';
      if (sub.exits && sub.exits.length) {
        html += '<div class="exit-grid">' + sub.exits.map((ex) => '<button type="button" class="exit-item" data-act="subway-exit" data-lat="' + ex.lat + '" data-lng="' + ex.lng + '" data-name="' + U.esc(ex.name || (ex.no ? ex.no + '번 출구' : '출구')) + '">' + I.svg('exit') + '<span>' + U.esc(ex.name || ((ex.no || '?') + '번 출구')) + '</span></button>').join('') + '</div>';
      } else {
        html += '<div class="hint">출구 정보(OpenStreetMap)를 불러오지 못했어요.</div>';
      }
    }

    html += '<div class="sheet-actions" style="margin-top:10px">' +
      '<button type="button" class="btn solid wide" data-act="subway-route-to">' + I.svg('route') + '여기로 길찾기</button>' +
      '<button type="button" class="btn ghost" data-act="subway-route-from">' + I.svg('flag') + '여기서 출발</button></div>';
    html += '<p class="tp-note">노선·출구 정보: 카카오맵·OpenStreetMap · 실시간 도착: 서울 열린데이터광장(연결 시)</p>';

    body.innerHTML = html;
    I.mount(body);
    if (keepScroll && scroller) scroller.scrollTop = prevScroll;
    else flowPanel('open');
  }

  /* ------------------------------------------------------------------ */
  /* traffic layer & CCTV layer                                          */
  /* ------------------------------------------------------------------ */
  async function toggleTraffic() {
    App.traffic.on = !App.traffic.on;
    updateLayerMenu();
    const badge = $('#trafficBadge');
    if (badge) badge.hidden = !App.traffic.on;
    if (App.engine && App.engine.setTraffic) { try { App.engine.setTraffic(App.traffic.on); } catch (e) {} }
    if (!App.traffic.on) { toast('교통정보 레이어를 껐어요'); if (App.view === 'traffic') closePanel(); return; }
    toast('실시간 교통정보를 켰어요');
    ensureLeftRoute('traffic');
    App.view = 'traffic';
    renderTrafficView();
    openPanel();
    loadTrafficData();
  }

  async function loadTrafficData(force) {
    if (App.traffic.loading) return;
    if (!force && App.traffic.data && Date.now() - App.traffic.at < 60 * 1000) { if (App.view === 'traffic') renderTrafficView(); return; }
    App.traffic.loading = true;
    if (App.view === 'traffic') renderTrafficView();
    const d = await Geo.trafficData();
    App.traffic.loading = false;
    if (d) { App.traffic.data = d; App.traffic.at = Date.now(); }
    if (App.view === 'traffic') renderTrafficView();
  }

  function renderTrafficView(keepScroll) {
    const t = App.traffic;
    setHead('실시간 교통정보', '고속도로 소통 · 원활·서행·정체', { back: true, noClose: false });
    let html = '';
    if (App.engineName === 'kakao') {
      html += '<div class="traf-legend"><span class="de-chip"><i class="lg g1"></i>원활</span><span class="de-chip"><i class="lg g2"></i>서행</span><span class="de-chip"><i class="lg g3"></i>정체</span><span class="hint" style="margin:0 0 0 auto">지도 위 도로 색상</span></div>';
    }
    html += '<div class="card tip"><div class="card-ico">' + I.svg('traffic') + '</div><div><b>도로 소통 정보</b><p>' + (App.engineName === 'kakao' ? '지도에 카카오맵 교통정보 오버레이가 켜져 있고, 아래 목록은 한국도로공사 실시간 소통 데이터예요.' : '지금은 기본 지도 엔진이라 목록으로 보여 드려요. 카카오맵 엔진에서는 지도 도로 색상으로도 표시됩니다.') + '</p></div></div>';
    if (t.loading && !t.data) html += '<div class="loading-row"><span class="spinner"></span>교통정보를 불러오는 중…</div>';
    else if (!t.data || !t.data.items || !t.data.items.length) html += '<div class="hint">교통정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</div>';
    else {
      const gradeOrder = { '3': 0, '2': 1, '1': 2 };
      const items = t.data.items.slice().sort((a, b) => (gradeOrder[a.grade] - gradeOrder[b.grade]) || String(a.route).localeCompare(String(b.route), 'ko'));
      const counts = { '1': 0, '2': 0, '3': 0 };
      items.forEach((x) => { if (counts[x.grade] != null) counts[x.grade]++; });
      html += '<div class="de-chips"><span class="de-chip"><i class="lg g1"></i>원활 ' + counts['1'] + '</span><span class="de-chip"><i class="lg g2"></i>서행 ' + counts['2'] + '</span><span class="de-chip"><i class="lg g3"></i>정체 ' + counts['3'] + '</span></div>';
      html += '<div class="traf-list">' + items.slice(0, 80).map((x) =>
        '<div class="traf-row g' + U.esc(x.grade) + '"><span class="traf-dot"></span><span class="traf-main"><b>' + U.esc(x.route) + ' · ' + U.esc(x.conzone) + '</b><small>' + U.esc(x.dir || '') + (x.speed != null ? ' · ' + x.speed + ' km/h' : '') + (x.timeAvg != null ? ' · 통행 ' + Math.max(1, Math.round(x.timeAvg / 60)) + '분' : '') + '</small></span><span class="traf-grade">' + U.esc(x.gradeLabel) + '</span></div>'
      ).join('') + '</div>';
      html += '<p class="tp-note">출처: ' + U.esc(t.data.source || '한국도로공사') + ' · 기준 ' + U.esc((items[0].stdDate || '').replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')) + ' ' + U.esc((items[0].stdHour || '').replace(/(\d{2})(\d{2})/, '$1:$2')) + ' · 정체·서행 우선 표시</p>';
      html += '<div class="sheet-actions"><button type="button" class="btn ghost wide" data-act="traffic-refresh">' + I.svg('refresh') + '새로고침</button><button type="button" class="btn ghost" data-act="traffic-off">레이어 끄기</button></div>';
    }
    body.innerHTML = html;
    I.mount(body);
    flowPanel('tab');
  }

  async function toggleCctv() {
    App.cctv.on = !App.cctv.on;
    updateLayerMenu();
    if (!App.cctv.on) {
      stopCctvTimer();
      App.cctv.items = [];
      if (App.engine && App.engine.clearCctv) { try { App.engine.clearCctv(); } catch (e) {} }
      if (App.view === 'cctv') closePanel();
      toast('CCTV 위치를 껐어요');
      return;
    }
    toast('CCTV 위치를 불러오는 중…');
    await loadCctvLayer(true);
  }

  let cctvMoveTimer = null;
  function scheduleCctvReload() {
    if (!App.cctv.on) return;
    clearTimeout(cctvMoveTimer);
    cctvMoveTimer = setTimeout(() => { if (App.cctv.on) loadCctvLayer(false); }, 900);
  }

  async function loadCctvLayer(showToast) {
    if (!App.cctv.on || !App.engine || App.cctv.loading) return;
    const c = App.engine.getCenter();
    // 현재 화면 범위 기준(보이는 곳의 CCTV만) — 너무 좌으면 최소 3~4km 반경
    const z = Number(c.zoom) || 13;
    const mpp = 156543.03392 * Math.cos(c.lat * Math.PI / 180) / Math.pow(2, z);
    const halfLng = Math.min(0.35, Math.max(0.04, (window.innerWidth / 2) * mpp / (111320 * Math.cos(c.lat * Math.PI / 180)) * 1.25));
    const halfLat = Math.min(0.3, Math.max(0.03, (window.innerHeight / 2) * mpp / 110540 * 1.25));
    const dx = halfLng; const dy = halfLat;
    const bbox = [c.lng - dx, c.lat - dy, c.lng + dx, c.lat + dy].map((v) => v.toFixed(5)).join(',');
    App.cctv.loading = true;
    let res = await Geo.cctvData(bbox, 'ex');
    if (!res || !res.ok) {
      // ITS 일시 지연 대비 한 번 더 시도 (실패 응답은 Worker가 캐시하지 않으므로 같은 주소로 재요청)
      await new Promise((r) => setTimeout(r, 1500));
      if (App.cctv.on) res = await Geo.cctvData(bbox, 'ex');
    }
    App.cctv.loading = false;
    if (!App.cctv.on) return;
    if (res && res.ok) {
      App.cctv.items = res.items || [];
      App.cctv.at = Date.now();
      // 반환된 카메라가 현재 화면 밖에만 있으면(예: 외곽 순환선) 카메라 범위로 화면을 맞춰 보여 준다
      if (App.cctv.items.length) {
        const visLng = (window.innerWidth / 2) * mpp / (111320 * Math.cos(c.lat * Math.PI / 180));
        const visLat = (window.innerHeight / 2) * mpp / 110540;
        const inView = App.cctv.items.some((it) => Math.abs(Number(it.y) - c.lat) <= visLat * 0.92 && Math.abs(Number(it.x) - c.lng) <= visLng * 0.92);
        if (!inView && App.engine.fitCoords) {
          try { App.engine.fitCoords(App.cctv.items.map((it) => [Number(it.x), Number(it.y)])); } catch (e) {}
        }
      }
      if (App.engine.showCctv) {
        App.engine.showCctv(App.cctv.items, openCctv);
        // 카카오 CustomOverlay가 첫 시도에 DOM에 붙지 않는 경우가 있어 한 번 더 확인해 붙인다.
        const retryItems = App.cctv.items;
        setTimeout(() => {
          if (App.cctv.on && App.engine && App.engine.showCctv && retryItems.length && !document.querySelector('.mk-cctv')) {
            try { if (App.engine.map && App.engine.map.relayout) App.engine.map.relayout(); } catch (e) {}
            App.engine.showCctv(retryItems, openCctv);
          }
        }, 500);
      }
      if (showToast) toast(App.cctv.items.length ? 'CCTV ' + App.cctv.items.length + '곳을 표시했어요' : '이 영역에는 CCTV가 없어요');
    } else if (showToast) {
      // 국가교통정보센터 서버가 일시적으로 응답하지 않을 때 — 레이어를 꺼 두고 다시 시도를 안내한다.
      App.cctv.on = false;
      App.cctv.items = [];
      updateLayerMenu();
      toast('국가교통정보센터 CCTV 서버가 지금 응답하지 않아요. 잠시 후 다시 시도해 주세요');
    }
  }

  function stopCctvTimer() {
    if (App.cctv.timer) { clearInterval(App.cctv.timer); App.cctv.timer = null; }
    clearTimeout(cctvMoveTimer); cctvMoveTimer = null;
  }

  function openCctv(cam) {
    if (!cam) return;
    App.cctv.current = cam;
    ensureLeftRoute('cctv');
    App.view = 'cctv';
    renderCctvView();
    openPanel();
    stopCctvTimer();
    App.cctv.timer = setInterval(() => {
      if (App.view !== 'cctv' || App.cctv.current !== cam) return;
      const img = $('#cctvImg');
      if (img) { img.src = Api.cctvImg ? Api.cctvImg(cam.url) + '&t=' + Date.now() : img.src; }
    }, 15000);
  }

  function renderCctvView() {
    const cam = App.cctv.current;
    if (!cam) return;
    const x = Number(cam.x != null ? cam.x : cam.lng); const y = Number(cam.y != null ? cam.y : cam.lat);
    setHead(cam.name || 'CCTV', '국가교통정보센터 CCTV · 실시간 교통 영상', { back: true });
    const prox = window.Api && Api.cctvImg ? Api.cctvImg(cam.url) : '';
    let html = '<div class="cctv-card">' +
      '<div class="cctv-view" id="cctvView">' +
      '<div class="cctv-skel" id="cctvSkel"><span class="spinner"></span>영상을 불러오는 중…</div>' +
      (prox ? '<img id="cctvImg" class="cctv-img" alt="' + U.esc(cam.name || 'CCTV') + ' 스냅샷" src="' + U.esc(prox) + '">' : '') +
      '<div class="cctv-fallback" id="cctvFallback" hidden><b>' + I.svg('camera') + '영상을 표시할 수 없어요</b><p>국가교통정보센터 CCTV 영상은 인증키 승인·국내망에 따라 열람이 제한될 수 있어요.</p></div>' +
      '</div>' +
      '<div class="cctv-meta"><b>' + U.esc(cam.name || 'CCTV') + '</b><small>고속도로 CCTV' + (cam.format ? ' · ' + U.esc(cam.format) : '') + ' · ' + y.toFixed(5) + ', ' + x.toFixed(5) + '</small></div>' +
      '<div class="sheet-actions"><button type="button" class="btn ghost wide" data-act="cctv-refresh">' + I.svg('refresh') + '스냅샷 새로고침</button></div>' +
      '<p class="tp-note">출처: 국가교통정보센터(ITS) CCTV · 영상은 몇 초마다 갱신되는 스냅샷이며, 형식은 HLS예요.</p></div>';
    body.innerHTML = html;
    I.mount(body);
    flowPanel('open');
    const img = $('#cctvImg');
    const skel = $('#cctvSkel');
    const fb = $('#cctvFallback');
    if (img) {
      img.addEventListener('load', () => { if (skel) skel.hidden = true; img.classList.add('is-loaded'); if (fb) fb.hidden = true; });
      img.addEventListener('error', () => { if (skel) skel.hidden = true; img.hidden = true; if (fb) fb.hidden = false; });
      if (img.complete && img.naturalWidth) { if (skel) skel.hidden = true; img.classList.add('is-loaded'); }
    } else {
      if (skel) skel.hidden = true;
      if (fb) fb.hidden = false;
    }
  }

  function hasBusStopInfo(s) {
    return !!(s && (s.name || s.nodeId || s.tagoNodeId || s.cityCode || s.tagoCityCode || (typeof s.lat === 'number' && isFinite(s.lat))));
  }

  function fallbackBusStop() {
    const cands = [App.busStop, App.busRoute && App.busRoute.stop, App.busRoute && App.busRoute.stops && App.busRoute.stops[0]];
    return cands.find((s) => hasBusStopInfo(s)) || null;
  }

  function currentBusStopFromButton(b) {
    if (b && b.dataset && b.dataset.stop) {
      return {
        id: 'route:' + b.dataset.stop, name: b.dataset.stop, lat: Number(b.dataset.lat) || 0, lng: Number(b.dataset.lng) || 0,
        lines: b.dataset.route || '', kind: 'bus',
        cityCode: b.dataset.city || '', nodeId: b.dataset.node || '',
      };
    }
    return fallbackBusStop();
  }

  function pinBusRoute(route, eta, stops, explicitStop) {
    if (S.settings.busLive === false) { toast('설정에서 버스 나우바 고정이 꺼져 있어요'); return; }
    const stop = hasBusStopInfo(explicitStop) ? explicitStop : fallbackBusStop();
    if (!stop) { toast('정류장 정보를 찾지 못했어요'); return; }
    const live = (App.busArrivals || []).find((r) => String(r.routeNo).replace(/[^0-9가-힣A-Za-z]/g, '') === String(route).replace(/[^0-9가-힣A-Za-z]/g, '') || String(r.routeNo).includes(String(route).replace(/[^0-9가-힣A-Za-z]/g, '')));
    const etaMin = live ? live.etaMin : (Number(eta) || 4);
    const stopsLeft = live ? live.stopsLeft : (Number(stops) || 3);
    App.busPin = {
      id: stop.id || ('bus:' + stop.lat + ',' + stop.lng),
      stopId: stop.nodeId || stop.tagoNodeId || '', cityCode: stop.cityCode || stop.tagoCityCode || '',
      stopName: stop.name || '버스 정류장', route: route || '버스',
      etaMin: etaMin, stopsLeft: stopsLeft, progress: Math.max(6, Math.min(96, Math.round((1 - Math.min(etaMin, 10) / 12) * 100))),
      source: live ? 'TAGO' : 'preview', preview: !live,
      note: live ? 'TAGO 실시간 도착' : '실시간 대중교통 연동 대기 · 모의 미리보기',
      lat: stop.lat, lng: stop.lng, updatedAt: Date.now(),
    };
    U.writeLS('velomaps.busPin', App.busPin);
    requestNativeNotification(true);
    pushBusPin();
    startBusPinTicker();
    renderBusBanner();
    if (App.view === 'busstop') renderBusStop();
    else if (App.view === 'busroute' && App.busRoute) renderBusRoute(true);
    toast('나우바에 ' + App.busPin.route + ' · ' + App.busPin.stopName + ' 고정');
    pushWidgetState();
  }

  function pushBusPin() {
    const p = App.busPin;
    if (!p || !window.VeloMapsNav) return;
    try {
      VeloMapsNav.pinBus({
        id: p.id, stopId: p.stopId || '', cityCode: p.cityCode || '',
        stopName: p.stopName, route: String(p.route), etaMin: p.etaMin, stopsLeft: p.stopsLeft,
        progress: p.progress, etaText: p.etaMin + '분 후', stopsText: p.stopsLeft + '정거장 전',
        source: p.source || 'preview', preview: !!p.preview, note: p.note || '',
        updatedAt: p.updatedAt || Date.now(),
      });
    } catch (e) {}
  }

  function startBusPinTicker() {
    if (App.busTicker) clearInterval(App.busTicker);
    const ms = App.busTickMs || 20000;
    App.busTicker = setInterval(() => { tickBusPin(); }, ms);
  }

  async function tickBusPin() {
    const p = App.busPin;
    if (!p) { if (App.busTicker) clearInterval(App.busTicker); App.busTicker = null; return; }
    if (S.settings.busLive === false) { unpinBus(); return; }
    if (p.source === 'TAGO' && p.cityCode && p.stopId && Geo.tagoArrivals) {
      try {
        const list = await Geo.tagoArrivals(p.cityCode, p.stopId);
        const want = String(p.route).replace(/[^0-9가-힣A-Za-z]/g, '');
        const hit = list.find((r) => String(r.routeNo).replace(/[^0-9가-힣A-Za-z]/g, '').includes(want) || want.includes(String(r.routeNo).replace(/[^0-9가-힣A-Za-z]/g, '')));
        if (hit) { p.etaMin = hit.etaMin; p.stopsLeft = hit.stopsLeft; p.updatedAt = Date.now(); }
      } catch (e) {}
    } else {
      p.etaMin = Math.max(1, p.etaMin - 1);
      if (p.etaMin <= 1) { p.etaMin = 5; p.stopsLeft = 4; }
      else p.stopsLeft = Math.max(0, p.stopsLeft - 1);
      p.updatedAt = Date.now();
    }
    p.progress = Math.max(6, Math.min(96, Math.round((1 - Math.min(p.etaMin, 10) / 12) * 100)));
    U.writeLS('velomaps.busPin', p);
    pushBusPin();
    renderBusBanner();
    if (App.view === 'busstop') updateBusPreview();
  }

  function updateBusPreview() {
    const p = App.busPin;
    const box = $('#bsPreview');
    if (!p || !box) return;
    box.querySelector('.bp-eta').textContent = p.etaMin + '분';
    box.querySelector('.bp-main small').textContent = (p.preview ? '모의 미리보기' : '실시간') + ' · ' + p.stopsLeft + '정거장 전 · 나우바 고정 중';
  }

  function unpinBus() {
    App.busPin = null;
    U.writeLS('velomaps.busPin', null);
    if (App.busTicker) { clearInterval(App.busTicker); App.busTicker = null; }
    if (window.VeloMapsNav) { try { VeloMapsNav.stopBusPin(); } catch (e) {} }
    renderBusBanner();
    if (App.view === 'busstop') renderBusStop();
    else if (App.view === 'busroute' && App.busRoute) renderBusRoute(true);
    toast('나우바 고정을 해제했어요');
    pushWidgetState();
  }

  function renderBusBanner() {
    const b = $('#busBanner');
    if (!b) return;
    const p = App.busPin;
    if (!p) { b.hidden = true; b.innerHTML = ''; return; }
    b.innerHTML = '<span class="bb-ico">' + I.svg('bus') + '</span>' +
      '<span class="bb-main"><b>' + U.esc(p.route) + '번 · ' + U.esc(p.stopName) + '</b><small>' + (p.preview ? '모의 미리보기' : '실시간 도착') + ' · ' + p.stopsLeft + '정거장 전 · 나우바 고정 중</small></span>' +
      '<span class="bb-eta">' + p.etaMin + '분</span>' +
      '<button type="button" class="bb-btn" data-act="bus-unpin">해제</button>';
    I.mount(b);
    b.hidden = false;
  }

  function restoreBusPin() {
    const saved = U.readLS('velomaps.busPin', null);
    if (saved && saved.route && saved.stopName) {
      App.busPin = saved;
      renderBusBanner();
      startBusPinTicker();
      pushBusPin();
    } else { renderBusBanner(); }
  }

  /* ------------------------------------------------------------------ */
  /* transit turn-by-turn guidance (Live Updates on Now Bar)             */
  /* ------------------------------------------------------------------ */
  function startTransitNav() {
    const plan = App.route.transitPlan;
    if (!plan) return;
    requestNativeNotification(true);
    Nav.on = true; Nav.transit = true; Nav.arrived = false; Nav.sim = true; Nav.follow = true;
    let acc = 0;
    Nav.tSteps = (plan.legs || []).map((leg) => {
      const dur = Math.max(4, leg.duration || 30);
      const step = { leg: leg, start: acc, end: acc + dur };
      acc += dur;
      return step;
    });
    Nav.total = Math.max(1, acc);
    Nav.elapsed = 0; Nav.stepIdx = -1; Nav.plan = plan;
    setNavFollowUI(true);
    document.body.classList.add('nav-on');
    const hud = $('#navHud'); if (hud) hud.hidden = false;
    setNavMute(Nav.muted);
    setSimButton(true);
    startMusicBridge();
    renderNavAlert();
    const badge = $('#navBadge'); if (badge) { badge.hidden = false; badge.textContent = '대중교통'; }
    closePanel(true);
    lastNavPush = { at: 0, key: '' };
    updateTransitNavHud(true);
    speak('대중교통 안내를 시작합니다. ' + (plan.transfers ? '환승 ' + plan.transfers + '번, ' : '') + U.fmtDur(plan.duration) + ' 걸립니다.');
    if (Nav.timer) clearInterval(Nav.timer);
    Nav.timer = setInterval(() => {
      if (!Nav.on || !Nav.transit) return;
      Nav.elapsed = Math.min(Nav.total, Nav.elapsed + (Nav.tStepSec || 20));
      updateTransitNavHud(false);
      if (Nav.elapsed >= Nav.total) {
        Nav.arrived = true;
        updateTransitNavHud(true);
        speak('목적지에 도착했습니다.');
        clearInterval(Nav.timer); Nav.timer = null;
        setTimeout(() => { if (Nav.on) stopNav(); }, 3800);
      }
    }, 400);
  }

  function updateTransitNavHud(forceSpeak) {
    if (!Nav.transit || !Nav.tSteps || !Nav.tSteps.length) return;
    let idx = 0;
    while (idx < Nav.tSteps.length - 1 && Nav.tSteps[idx].end < Nav.elapsed) idx++;
    const stp = Nav.tSteps[idx];
    const leg = stp.leg;
    const el = (id) => document.getElementById(id);
    const remain = Math.max(0, Nav.total - Nav.elapsed);
    const eta = new Date(Date.now() + remain * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const etaText = pad(eta.getHours()) + ':' + pad(eta.getMinutes());
    const pct = Math.max(0, Math.min(100, (Nav.elapsed / (Nav.total || 1)) * 100));
    const legRemain = Math.max(1, stp.end - Nav.elapsed);
    let action = '', road = '', ico = 'straight';
    if (leg.type === 'walk') {
      const arriveWalk = /출발지/.test(leg.from && leg.from.name || '');
      action = idx === 0 ? '도보 출발' : '도보 이동';
      road = '→ ' + ((leg.to && leg.to.name) || '목적지');
      ico = 'walk';
    } else {
      action = leg.lineText + ' 승차';
      road = leg.board.name + ' → ' + leg.alight.name;
      ico = leg.kind === 'bus' ? 'bus' : 'train';
      if (legRemain <= Math.max(10, leg.duration * 0.12)) { action = leg.lineText + ' 하차'; ico = 'flag'; }
    }
    if (Nav.arrived) { action = '도착'; road = '목적지에 도착했어요'; ico = 'arrive'; }
    if (el('navAction')) el('navAction').textContent = action;
    if (el('navRoad')) el('navRoad').textContent = road;
    if (el('navNextDist')) el('navNextDist').textContent = U.fmtDur(legRemain);
    if (el('navRemain')) el('navRemain').textContent = U.fmtDist(leg.distance || 0);
    if (el('navEta')) el('navEta').textContent = etaText;
    if (el('navArrive')) el('navArrive').textContent = U.fmtDur(remain);
    if (el('navBar')) el('navBar').style.width = pct + '%';
    if (el('navArrow')) el('navArrow').innerHTML = I.svg(ico);
    const badge = $('#navBadge'); if (badge) badge.textContent = '대중교통';
    emitNavState({
      mode: 'transit', action: action, text: action + ' · ' + road, road: road,
      distance: Math.round(leg.distance || 0), distanceText: U.fmtDur(legRemain),
      remain: Math.round(remain), remainText: U.fmtDur(remain),
      eta: eta.getTime(), etaText: etaText, remainTimeText: U.fmtDur(remain),
      progress: Math.round(pct), progressPct: pct, icon: ico, arrived: !!Nav.arrived,
      line: leg.type === 'ride' ? leg.lineText : '', kind: leg.type === 'ride' ? leg.kind : 'walk',
    });
    if (Nav.stepIdx !== idx || forceSpeak) {
      const changed = Nav.stepIdx !== idx;
      Nav.stepIdx = idx;
      if (changed && !forceSpeak) {
        if (leg.type === 'walk') speak((leg.to && leg.to.name || '목적지') + '까지 도보로 ' + U.fmtDur(leg.duration) + ' 이동합니다');
        else speak(leg.lineText + ' 승차. ' + leg.board.name + '에서 ' + leg.alight.name + '까지 ' + leg.stops + '정거장입니다');
      }
    }
    // camera glide along the plan polyline
    if (App.engine && Nav.plan && Nav.plan.coords && Nav.follow) {
      const frac = Nav.elapsed / (Nav.total || 1);
      const segIdx = Math.min(Nav.plan.coords.length - 2, Math.floor(frac * (Nav.plan.coords.length - 1)));
      const a = Nav.plan.coords[segIdx], b = Nav.plan.coords[Math.min(segIdx + 1, Nav.plan.coords.length - 1)];
      const t = (frac * (Nav.plan.coords.length - 1)) - segIdx;
      const p = { lng: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t };
      navCamera(p.lat, p.lng, 0, false);
    }
  }

  /* ------------------------------------------------------------------ */
  /* widget state · native deep actions · settings switches              */
  /* ------------------------------------------------------------------ */
  function pushWidgetState(force) {
    if (S.settings.widgetAuto === false && !force) return;
    if (!window.VeloMapsNav) return;
    const home = S.places.find((p) => p.cat === 'home');
    const work = S.places.find((p) => p.cat === 'work');
    const state = {
      home: home ? { name: home.name, lat: home.lat, lng: home.lng } : null,
      work: work ? { name: work.name, lat: work.lat, lng: work.lng } : null,
      recent: S.state.recent.slice(0, 4).map((r) => ({ text: r.text || r.name || '장소', address: r.address || '', lat: r.lat, lng: r.lng })),
      routes: S.state.routeHistory.slice(0, 3).map((r) => ({ from: (r.from && r.from.label) || '', to: (r.to && r.to.label) || '', mode: r.mode || 'car', distance: r.distance || 0, duration: r.duration || 0 })),
      fix: App.fix ? { lat: App.fix.lat, lng: App.fix.lng } : null,
      nav: (window.VeloMapsNav.bridge && VeloMapsNav.bridge.lastNav) || null,
      busPin: App.busPin || null,
      dark: isDarkTheme(),
      updatedAt: Date.now(),
    };
    try { VeloMapsNav.updateWidget(state); } catch (e) {}
  }

  function handleDeepAction() {
    const action = U.qs('action');
    const to = U.qs('to');
    if (action === 'route' && to) {
      setTimeout(() => gotoCat(to), 150);
    } else if (action === 'locate') {
      setTimeout(() => locateAndFollow(), 250);
    } else if (action === 'transit') {
      setTimeout(() => { App.route.mode = 'transit'; showView('route'); renderRoute(); maybeCompute(); }, 150);
    } else if (action === 'buspin') {
      setTimeout(() => { if (App.busPin) renderBusBanner(); }, 200);
    } else if (action === 'cctv') {
      setTimeout(() => { if (!App.cctv.on) toggleCctv(); }, 250);
    } else if (action === 'traffic') {
      setTimeout(() => { if (!App.traffic.on) toggleTraffic(); }, 250);
    }
  }

  function onSettingSwitch(d) {
    if (!d || !d.id) return;
    const id = d.id;
    if (id === 'navLive' || id === 'busLive' || id === 'widgetAuto') {
      S.setSettings({ [id]: !!d.on }, { immediate: true });
      if (id === 'navLive' && d.on) requestNativeNotification(true);
      if (id === 'navLive' && !d.on) { if (Nav.on) stopNav(); else if (window.VeloMapsNav) { try { VeloMapsNav.stop(); } catch (e) {} } }
      if (id === 'busLive' && !d.on) unpinBus();
      if (id === 'widgetAuto' && d.on) pushWidgetState(true);
      toast(({ navLive: '길안내 나우바', busLive: '버스 나우바 고정', widgetAuto: '위젯 자동 갱신' })[id] + (d.on ? ' 켰어요' : ' 껐어요'));
    }
  }

  /* ------------------------------------------------------------------ */
  /* settings                                                            */

  /* ------------------------------------------------------------------ */
  function renderSettings() {
    setHead('설정', '지도와 계정을 내 방식으로', { noClose: false });
    const s = S.settings;
    const styles = [['light', '라이트', 'sun'], ['dark', '다크', 'moon'], ['satellite', '위성', 'satellite'], ['terrain', '지형', 'terrain']];
    const curStyle = effectiveStyle();
    const themes = [['auto', '시스템'], ['light', '라이트'], ['dark', '다크']];
    let html = '';

    html += '<div class="set-block"><div class="set-h"><b>지도 스타일</b><span>style</span></div>' +
      (window.VeloUI
        ? VeloUI.tabsHtml('style', styles.map((x) => ({ key: x[0], label: x[1], icon: x[2] })), curStyle)
        : '<div class="seg four">' + styles.map((x) => '<button type="button" data-act="style" data-v="' + x[0] + '" class="' + (curStyle === x[0] ? 'on' : '') + '">' + I.svg(x[2]) + x[1] + '</button>').join('') + '</div>') +
      '<div class="set-row" style="margin-top:8px"><span>화면 테마<small>시스템을 따르거나 직접 고릅니다</small></span></div>' +
      (window.VeloUI ? VeloUI.tabsHtml('theme', themes.map((t) => ({ key: t[0], label: t[1], icon: t[0] === 'auto' ? 'settings' : (t[0] === 'dark' ? 'moon' : 'sun') })), s.theme || 'auto') : '<div class="seg">' + themes.map((t) => '<button type="button" data-act="theme" data-v="' + t[0] + '" class="' + ((s.theme || 'auto') === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>') +
      '<p class="set-note">다크모드에서는 지도 타일과 상태바·나우바·위젯까지 다크 톤으로 맞춰집니다.</p></div>';

    const nativeOn = !!(window.VeloMapsNav && VeloMapsNav.isNative && VeloMapsNav.isNative());
    const navSt = (nativeOn && VeloMapsNav.notificationState) ? VeloMapsNav.notificationState() : null;
    let liveStatus = '', liveMsg = '';
    if (navSt) {
      const yn = (v) => (v ? '예' : '아니요');
      liveStatus =
        '<div class="kv"><span>라이브 업데이트 권한 <small>canPostPromoted</small></span><b>' + yn(navSt.canPostPromoted) + '</b></div>' +
        '<div class="kv"><span>알림 승격 형식 <small>hasPromotable</small></span><b>' + yn(navSt.hasPromotable) + '</b></div>' +
        '<div class="kv"><span>나우바 승격 상태 <small>promotedActive</small></span><b>' + (navSt.promotedActive ? '표시 중' : ((navSt.navActive || navSt.busActive) ? '승격 대기' : '대기')) + '</b></div>';
      if (navSt.sdk < 36) liveMsg = '이 기기는 Android 16 미만이라 나우바 라이브 승격(API 36)을 지원하지 않아요.';
      else if (!navSt.notifications) liveMsg = '알림 권한이 꺼져 있어요 — 알림을 허용해야 나우바에 표시돼요.';
      else if (navSt.canPostPromoted === false) liveMsg = '라이브 업데이트 승격이 꺼져 있어요 — 아래 설정에서 Velo Maps를 허용해 주세요.';
      else if (navSt.hasPromotable === false) liveMsg = '알림 형식이 승격 조건(hasPromotable)을 충족하지 못했어요.';
      else if (navSt.promotedActive) liveMsg = '지금 라이브 활동이 나우바에 승격되어 표시되고 있어요.';
      else liveMsg = '승격 준비 완료 — 길안내나 버스 고정을 시작하면 나우바에 표시돼요.';
    }

    html += '<div class="set-block"><div class="set-h"><b>나우바 · 라이브 활동</b><span>live updates</span></div>' +
      (window.VeloUI ? (
        VeloUI.switchHtml('navLive', s.navLive !== false, '길안내 나우바 표시', '삼성 나우바·상태바에 다음 안내와 진행률을 띄웁니다') +
        VeloUI.switchHtml('busLive', s.busLive !== false, '버스 실시간 나우바 고정', '고정한 정류장·노선의 도착 시간을 계속 갱신합니다') +
        VeloUI.switchHtml('widgetAuto', s.widgetAuto !== false, '홈 화면 위젯 자동 갱신', '집·회사·최근 검색을 위젯에 바로 반영합니다')
      ) : '') +
      liveStatus + (liveMsg ? '<p class="set-note">' + U.esc(liveMsg) + '</p>' : '') +
      (nativeOn
        ? '<div class="sheet-actions" style="margin-top:8px"><button type="button" class="btn ghost wide" data-act="open-promotion-settings">' + I.svg('settings') + '나우바 · 라이브 업데이트 설정</button><button type="button" class="btn ghost" data-act="open-notif-settings">알림 설정</button></div>'
        : '') +
      '<p class="set-note">앱에서 처음 켜면 알림 권한을 한 번 요청합니다. One UI 베타는 개발자 옵션의 ‘모든 앱에 실시간 알림’이 켜져 있어야 하고, 나우바는 앱 밖(홈·잠금화면)에서 표시돼요.</p></div>';

    html += '<div class="set-block" id="lkBlock">' + accountHtml() + '</div>';

    html += '<div class="set-block"><div class="set-h"><b>내 데이터</b><span>data</span></div>' +
      '<div class="kv"><span>저장한 장소</span><b>' + S.places.length + '곳</b></div>' +
      '<div class="kv"><span>최근 검색</span><b>' + S.state.recent.length + '건</b></div>' +
      '<div class="kv"><span>저장 위치</span><b>이 기기 (localStorage)</b></div>' +
      '<div class="sheet-actions" style="margin-top:8px"><button class="btn ghost wide" data-act="export">' + I.svg('download') + 'JSON 내보내기</button>' +
      '<button class="btn ghost" data-act="import">가져오기</button></div>' +
      '<div class="sheet-actions" style="margin-top:6px"><button class="btn danger wide" data-act="clear-data">' + I.svg('trash') + '저장한 곳 모두 지우기</button></div>' +
      '<input type="file" id="importFile" accept="application/json,.json" hidden></div>';

    html += '<div class="set-block"><div class="set-h"><b>정보</b><span>about</span></div>' +
      '<div class="kv"><span>버전</span><b>Velo Maps ' + VERSION + '</b></div>' +
      '<div class="kv"><span>지도 데이터</span><b>OpenStreetMap</b></div>' +
      '<div class="kv"><span>검색</span><b>' + (S.settings.engine === 'kakao' ? '카카오 장소 검색' : 'Photon · Nominatim') + '</b></div>' +
      '<div class="kv"><span>경로</span><b>OSRM (FOSSGIS)</b></div>' +
      '<p class="set-note">지도·검색·경로 데이터의 저작권은 각 제공처에 있습니다. 개인용으로 자유롭게 사용하세요.</p></div>';

    body.innerHTML = html;
    I.mount(body);
    if (window.VeloUI) VeloUI.mountTabs(body);
    flowPanel('tab');
    wireSettings();
  }

  function accountHtml() {
    const st = window.Sync.state();
    if (!st.signedIn) {
      return '<div class="set-h"><b>LK 계정</b><span>sync</span></div>' +
        '<p class="set-note" style="margin-top:0">로그인하면 장소가 VeloMusic 등 LK 앱과 같은 계정에 저장돼 기기 간에 이어집니다.</p>' +
        '<label class="field" style="margin-top:8px"><span>이메일</span><input class="input" id="lkEmail" type="email" inputmode="email" placeholder="you@example.com" autocomplete="email"></label>' +
        '<div id="lkStep2" hidden><label class="field" style="margin-top:8px"><span>인증 코드</span><input class="input otp-input" id="lkCode" inputmode="numeric" maxlength="8" placeholder="123456"></label></div>' +
        '<div class="sheet-actions" style="margin-top:8px"><button class="btn solid wide" data-act="lk-send">인증 코드 받기</button>' +
        '<button class="btn line" data-act="lk-verify" hidden>로그인</button></div>' +
        '<div class="sheet-actions" style="margin-top:6px"><button class="btn ghost wide" data-act="lk-google">Google로 계속</button></div>' +
        '<p class="set-note">VeloMusic에서 쓰던 LK ID 이메일을 그대로 넣어도 됩니다.</p>';
    }
    return '<div class="set-h"><b>LK 계정</b><span>' + (st.syncing ? '동기화 중…' : '연결됨') + '</span></div>' +
      '<div class="acct"><span class="acct-ava">' + I.svg('user') + '</span><span class="acct-main"><b>' + U.esc(st.name || 'LK 사용자') + '</b><small>' + U.esc(st.email || '') + '</small></span></div>' +
      (st.error ? '<div class="warn">' + U.esc(st.error) + '</div>' : '') +
      (st.message ? '<p class="set-note">' + U.esc(st.message) + '</p>' : '') +
      '<div class="sheet-actions" style="margin-top:8px"><button class="btn ghost wide" data-act="lk-sync">' + I.svg('refresh') + '지금 동기화</button>' +
      '<button class="btn ghost" data-act="lk-out">로그아웃</button></div>';
  }

  function renderAccount() {
    const block = $('#lkBlock');
    if (!block) return;
    block.innerHTML = accountHtml();
    I.mount(block);
    wireSettings();
  }

  function wireSettings() {
    const importFile = $('#importFile');
    if (importFile) {
      importFile.addEventListener('change', () => {
        const f = importFile.files && importFile.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const n = S.importJSON(String(reader.result || ''));
            toast(n ? n + '곳을 가져왔어요' : '새로 가져올 장소가 없어요');
            renderSettings();
          } catch (e) { toast(e.message || '가져오지 못했습니다'); }
        };
        reader.readAsText(f);
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* global actions                                                      */
  /* ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    const id = b.dataset.id;
    const v = b.dataset.v;

    switch (act) {
      case 'open-place': {
        const idx = b.dataset.idx;
        const item = (idx !== '' && idx != null && App.results[Number(idx)]) || App.results.find((r) => String(r.id) === String(id));
        if (item) openPlace(item, { from: 'results', srcEl: b });
        break;
      }
      case 'open-saved': {
        const p = S.find(id);
        if (p) openPlace(p, { from: 'saved', srcEl: b });
        break;
      }
      case 'recent': {
        const r = S.state.recent[Number(b.dataset.idx)];
        if (r) openPlace({ id: 'recent:' + r.lat + ',' + r.lng, name: r.text, lat: r.lat, lng: r.lng, address: r.address }, { from: 'explore', srcEl: b });
        break;
      }
      case 'clear-recent': S.clearRecent(); renderExplore(); break;
      case 'recent-del': S.state.recent.splice(Number(b.dataset.idx), 1); S.emit('recent'); renderExplore(); break;
      case 'clear-routes': S.clearRoutes(); renderExplore(); break;
      case 'del-route': S.removeRoute(id); renderExplore(); break;
      case 'rerun-route': rerunRoute(id); break;
      case 'goto-cat': gotoCat(b.dataset.cat); break;
      case 'nearby-current': if (App.detail) openNearby(App.detail); break;
      case 'nearby-cat': runCategory(b.dataset.cat, App.categoryCenter); break;
      case 'origin-current': {
        if (!App.detail) break;
        App.route.from = { lat: App.detail.lat, lng: App.detail.lng, label: App.detail.name || '출발지', name: App.detail.name, address: App.detail.address };
        if (App.engine) App.engine.setEndpoints(App.route.from, App.route.to);
        toast('출발지를 ' + (App.detail.name || '이 위치') + '(으)로 정했어요');
        if (App.route.to) { showView('route'); renderRoute(); maybeCompute(); }
        else { showView('route'); renderRoute(); }
        break;
      }
      case 'locate': locateAndFollow(); break;
      case 'cat': toggleCategory(b.dataset.cat); break;
      case 'retry-cat': runCategory(b.dataset.cat); break;
      case 'retry-search': runSearch(qInput.value.trim() || App.query); break;
      case 'open-settings': showView('settings'); break;
      case 'go-saved': showView('saved'); break;
      case 'save-center': saveCenter(); break;
      case 'save-current': openSaveForm(App.detail); break;
      case 'edit-saved-current': openSaveForm(App.detail); break;
      case 'detail-back': App.view = 'detail'; renderDetail(); break;
      case 'dh-back': goBack(); break;
      case 'dh-close': closePanel(); break;
      case 'route-current': startRouteTo(App.detail); break;
      case 'share-current':
      case 'copy-current': {
        if (!App.detail) break;
        const p = App.detail;
        const url = U.mapLink({ lat: p.lat, lng: p.lng, name: p.name, zoom: 16 });
        if (act === 'copy-current') {
          U.copy(url).then((ok) => toast(ok ? '링크를 복사했어요' : '복사하지 못했어요'));
        } else {
          U.share({ title: p.name, text: p.name + ' — Velo Maps', url: url }).then((res) => {
            if (res === 'copied') toast('공유 링크를 복사했어요');
            else if (res === 'fail') toast('공유하지 못했어요');
          });
        }
        break;
      }
      case 'delete-saved': {
        if (App.view === 'detail') {
          const s = App.detailSaved;
          if (s) { S.remove(s.id); App.detailSaved = null; toast('저장에서 뺐어요'); renderDetail(); }
          break;
        }
        App.confirmId = id;
        renderSaved();
        break;
      }
      case 'cancel-delete': App.confirmId = null; renderSaved(); break;
      case 'confirm-delete': S.remove(id); App.confirmId = null; toast('삭제했어요'); renderSaved(); break;
      case 'edit-saved': {
        const p = S.find(id);
        if (p) { App.detail = p; App.detailSaved = p; App.detailFrom = 'saved'; openSaveForm(p); }
        break;
      }
      case 'route-saved': {
        const p = S.find(id);
        if (p) startRouteTo(p);
        break;
      }
      case 'filter': App.savedFilter = v; renderSaved(); break;
      case 'export': downloadExport(); break;
      case 'import': { const f = $('#importFile'); if (f) f.click(); break; }
      case 'clear-data': {
        if (App.confirmId !== 'all') { App.confirmId = 'all'; toast('한 번 더 누르면 모두 지워요'); setTimeout(() => { if (App.confirmId === 'all') App.confirmId = null; }, 4000); }
        else { S.clearAll(); toast('모두 지웠어요'); renderSettings(); }
        break;
      }

      // route
      case 'mode': App.route.mode = v; App.route.data = null; App.route.transit = null; App.route.error = null; if (App.engine) App.engine.clearRoute(); renderRoute(); maybeCompute(); break;
      case 'swap': {
        const from = App.route.from, to = App.route.to;
        App.route.from = to; App.route.to = from;
        App.route.data = null; App.route.error = null;
        if (App.engine) { App.engine.clearRoute(); App.engine.setEndpoints(App.route.from, App.route.to); }
        renderRoute(); maybeCompute();
        break;
      }
      case 'pick': startPick(b.dataset.target); break;
      case 'sug': {
        setRoutePoint($('#rtSuggest') && $('#rtSuggest').dataset.which, {
          lat: Number(b.dataset.lat), lng: Number(b.dataset.lng), label: b.dataset.name, name: b.dataset.name, address: b.dataset.addr,
        });
        break;
      }
      case 'retry-route': computeRoute(); break;
      case 'nav-start': navStart(); break;
      case 'toggle-steps': App.route.showSteps = !App.route.showSteps; renderRoute(); break;
      case 'clear-route':
        App.route.data = null; App.route.error = null;
        if (App.engine) { App.engine.clearRoute(); App.engine.setEndpoints(App.route.from, App.route.to); }
        renderRoute();
        break;
      case 'transit-load': loadTransit(); break;

      // settings (지도 엔진 설정 UI는 제거 — 내부 S.settings.engine 기본값·폴백 동작은 유지)
      case 'style': {
        S.setSettings({ style: v }, { immediate: true });
        applyStyle();
        if (App.view === 'settings') renderSettings();
        break;
      }
      case 'theme': {
        S.setSettings({ theme: v }, { immediate: true });
        applyTheme();
        if (App.view === 'settings') renderSettings();
        toast(v === 'dark' ? '다크모드로 바꿨어요' : v === 'light' ? '라이트모드로 바꿨어요' : '시스템 테마를 따릅니다');
        break;
      }

      // results / suggestions / bus / transit
      case 'res-save': toggleResultSave(Number(b.dataset.idx)); break;
      case 'res-route': { const it = App.results[Number(b.dataset.idx)]; if (it) startRouteTo(it); break; }
      case 'res-filter': App.resultFilter = v; renderResultsList(); break;
      case 'sug-open': { const it = (App.suggestList || [])[Number(b.dataset.idx)]; hideSuggest(); if (it) { App.results = (App.suggestList || []).slice(); App.resultQuery = qInput.value.trim(); App.activeResultId = it.id || null; openPlace(it, { from: 'results' }); } break; }
      case 'sug-recent': { const r = S.state.recent[Number(b.dataset.idx)]; hideSuggest(); if (r) openPlace({ id: 'recent:' + r.lat + ',' + r.lng, name: r.text, lat: r.lat, lng: r.lng, address: r.address }, { from: 'explore' }); break; }
      case 'sug-cat': { hideSuggest(); qInput.value = ''; qClear.hidden = true; App.query = ''; toggleCategory(b.dataset.cat); break; }
      case 'sug-term': { const t = b.dataset.v; qInput.value = t; qClear.hidden = false; hideSuggest(); runSearch(t); break; }
      case 'sug-clear-recent': S.clearRecent(); showSuggestHome(); break;
      case 'detail-bus-pin': openBusStop({ id: 'osm:bus:' + Number(b.dataset.lat).toFixed(5) + ',' + Number(b.dataset.lng).toFixed(5), name: b.dataset.name, lat: Number(b.dataset.lat), lng: Number(b.dataset.lng), lines: b.dataset.lines || '', kind: 'bus' }); break;
      case 'detail-subway': openSubway({ name: b.dataset.name, lat: Number(b.dataset.lat), lng: Number(b.dataset.lng), category: b.dataset.cat || '', placeId: b.dataset.id || '' }); break;
      case 'toggle-roadview': toggleRoadview(); break;
      case 'bus-open': { const s0 = (App.transitStops || []).find((x) => String(x.id) === String(id)); if (s0) openBusStop(s0); break; }
      case 'subway-open': { const s1 = (App.transitStops || []).find((x) => String(x.id) === String(id)); if (s1) openSubway(s1); break; }
      case 'bus-route-open': {
        const rStop = (b.dataset.city || b.dataset.node || b.dataset.stop)
          ? { id: 'route:' + (b.dataset.stop || ''), name: b.dataset.stop || '', lat: Number(b.dataset.lat) || 0, lng: Number(b.dataset.lng) || 0, cityCode: b.dataset.city || '', nodeId: b.dataset.node || '', kind: 'bus' }
          : null;
        openBusRoute({ routeNo: b.dataset.routeNo, routeId: b.dataset.routeId || '', routeType: b.dataset.routeType || '', start: b.dataset.start || '', end: b.dataset.end || '', etaMin: b.dataset.eta, stopsLeft: b.dataset.stops, vehicleType: b.dataset.veh || '', stop: rStop });
        break;
      }
      case 'bs-routes-refresh': loadStopRoutes(); break;
      case 'subway-refresh': if (App.subway) { App.subway.liveLoading = true; App.subway.exitsLoading = true; renderSubway(true); loadSubwayData(); } break;
      case 'subway-exit': {
        const exLat = Number(b.dataset.lat), exLng = Number(b.dataset.lng);
        if (isFinite(exLat) && isFinite(exLng)) { releaseFollow(); if (App.engine) App.engine.flyTo(exLat, exLng, 17); openPlace({ id: 'exit:' + exLat.toFixed(6) + ',' + exLng.toFixed(6), name: b.dataset.name || '출구', lat: exLat, lng: exLng, kind: 'exit' }, { from: 'subway' }); }
        break;
      }
      case 'subway-route-to': if (App.subway) startRouteTo({ name: App.subway.name, lat: App.subway.lat, lng: App.subway.lng, address: App.subway.category || '' }); break;
      case 'subway-route-from': {
        if (!App.subway) break;
        App.route.from = { lat: App.subway.lat, lng: App.subway.lng, label: App.subway.name, name: App.subway.name };
        App.route.data = null; App.route.transit = null; App.route.error = null;
        if (App.engine) App.engine.setEndpoints(App.route.from, App.route.to);
        toast('출발지를 ' + App.subway.name + '(으)로 정했어요');
        showView('route'); renderRoute(); maybeCompute();
        break;
      }
      case 'traffic-refresh': loadTrafficData(true); break;
      case 'traffic-off': if (App.traffic.on) toggleTraffic(); break;
      case 'cctv-refresh': if (App.cctv.current) { const im = $('#cctvImg'); if (im) { im.hidden = false; im.src = Api.cctvImg ? Api.cctvImg(App.cctv.current.url) + '&t=' + Date.now() : im.src; } else renderCctvView(); } break;
      case 'bus-unpin': case 'bs-unpin': unpinBus(); break;
      case 'bs-pin': pinBusRoute(b.dataset.route, b.dataset.eta, b.dataset.stops, currentBusStopFromButton(b)); break;
      case 'bs-refresh': refreshBusStop(); break;
      case 'bs-back': if (App.busStop) { App.view = 'busstop'; renderBusStop(); openPanel(); } else { App.view = 'route'; renderRoute(); openPanel(); } break;
      case 'open-notif-settings': if (window.VeloMapsNav) { try { VeloMapsNav.openNotificationSettings(); } catch (e) {} } break;
      case 'open-promotion-settings':
        if (window.VeloMapsNav) {
          try {
            if (VeloMapsNav.openPromotionSettings) VeloMapsNav.openPromotionSettings();
            else VeloMapsNav.openNotificationSettings();
          } catch (e) {}
        }
        break;

      // LK account
      case 'lk-send': sendLkCode(); break;
      case 'lk-verify': verifyLkCode(); break;
      case 'lk-google': window.Sync.google(); break;
      case 'lk-sync': window.Sync.syncNow(); break;
      case 'lk-out': window.Sync.signOut(); renderAccount(); break;
      default: break;
    }
  });

  async function downloadExport() {
    try {
      const blob = new Blob([S.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'velomaps-places-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('파일로 내보냈어요');
    } catch (e) { toast('내보내지 못했습니다'); }
  }

  let lkEmailCache = '';
  async function sendLkCode() {
    const el = $('#lkEmail');
    if (!el) return;
    const email = el.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('이메일을 확인해 주세요'); el.focus(); return; }
    lkEmailCache = email;
    const btn = document.querySelector('[data-act="lk-send"]');
    if (btn) btn.textContent = '보내는 중…';
    try {
      await window.Sync.sendCode(email, true);
      toast('인증 코드를 보냈어요. 메일함을 확인해 주세요');
      const step2 = $('#lkStep2'); if (step2) step2.hidden = false;
      const verify = document.querySelector('[data-act="lk-verify"]'); if (verify) verify.hidden = false;
      if (btn) btn.textContent = '코드 다시 받기';
      const code = $('#lkCode'); if (code) code.focus();
    } catch (e) {
      toast(e.message || '코드를 보내지 못했습니다');
      if (btn) btn.textContent = '인증 코드 받기';
    }
  }

  async function verifyLkCode() {
    const codeEl = $('#lkCode');
    const emailEl = $('#lkEmail');
    const email = (emailEl && emailEl.value.trim()) || lkEmailCache;
    const code = codeEl ? codeEl.value : '';
    try {
      await window.Sync.verifyCode(email, code);
      toast('LK 계정으로 로그인했어요');
      renderAccount();
    } catch (e) { toast(e.message || '로그인하지 못했습니다'); }
  }

  function startRouteTo(place) {
    if (!place) return;
    App.route.to = { lat: place.lat, lng: place.lng, label: place.name || '도착지', name: place.name, address: place.address };
    App.route.data = null; App.route.error = null; App.route.transit = null;
    showView('route');
    if (App.engine) App.engine.setEndpoints(App.route.from, App.route.to);
    renderRoute();
    maybeCompute();
  }

  /* ------------------------------------------------------------------ */
  /* distance measure                                                    */
  /* ------------------------------------------------------------------ */
  function toggleMeasure() {
    if (App.measure.active) stopMeasure();
    else startMeasure();
  }
  function startMeasure() {
    App.measure = { active: true, points: [] };
    if (App.engine && App.results.length) App.engine.showResults([], null);
    $('#measureBtn').classList.add('on');
    $('#measureBtn').setAttribute('aria-pressed', 'true');
    $('#measureBar').hidden = false;
    closePanel(true);
    syncMeasure();
    toast('지도를 눌러 점을 찍으면 거리가 더해져요');
  }
  function addMeasurePoint(p) {
    App.measure.points.push({ lat: p.lat, lng: p.lng });
    syncMeasure();
  }
  function syncMeasure() {
    const pts = App.measure.points;
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += U.haversine(pts[i - 1], pts[i]);
    const t = $('#measureTotal');
    if (t) t.textContent = total ? U.fmtDist(total) : '0 m';
    const h = $('#measureHint');
    if (h) h.textContent = pts.length ? pts.length + '개 지점 · 직선 거리' : '지도를 눌러 점을 찍으세요';
    if (App.engine) App.engine.setMeasure(pts);
  }
  function stopMeasure() {
    App.measure.active = false;
    App.measure.points = [];
    const b = $('#measureBtn');
    if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
    const bar = $('#measureBar');
    if (bar) bar.hidden = true;
    if (App.engine) App.engine.clearMeasure();
  }

  /* ------------------------------------------------------------------ */
  /* weather badge                                                       */
  /* ------------------------------------------------------------------ */
  let weatherTimer = null;
  function scheduleWeather() {
    clearTimeout(weatherTimer);
    weatherTimer = setTimeout(() => updateWeather(false), 1500);
  }
  async function updateWeather(force) {
    if (!App.engine) return;
    const c = App.engine.getCenter();
    const now = Date.now();
    const w = App.weather;
    if (!force && w.data && w.point && now - w.at < 10 * 60 * 1000 && U.haversine(c, w.point) < 2500) return;
    try {
      const data = await Geo.weather(c.lat, c.lng);
      App.weather = { data: data, at: now, point: { lat: c.lat, lng: c.lng } };
      renderWeather();
      if (force) {
        const [label] = Geo.weatherText(data.code);
        toast('지도 중심 · ' + data.temp + '° ' + label + ' · 체감 ' + data.feels + '°');
      }
    } catch (e) {
      const b = $('#weatherBadge');
      if (b && !App.weather.data) b.classList.add('off');
    }
  }
  function renderWeather() {
    const d = App.weather.data;
    if (!d) return;
    const [label, icon] = Geo.weatherText(d.code);
    const ico = $('#wIco');
    if (ico) ico.innerHTML = I.svg(icon);
    const t = $('#wTemp');
    if (t) t.textContent = d.temp + '°';
    const desc = $('#wDesc');
    if (desc) desc.textContent = label;
    const badge = $('#weatherBadge');
    if (badge) {
      badge.classList.remove('off');
      badge.title = label + ' · 체감 ' + d.feels + '° · 바람 ' + d.wind + ' m/s · 습도 ' + d.humidity + '%';
    }
  }

  /* ------------------------------------------------------------------ */
  /* quick places & history                                              */
  /* ------------------------------------------------------------------ */
  function gotoCat(cat) {
    const p = S.places.find((x) => x.cat === cat);
    if (p) { startRouteTo(p); return; }
    const c = App.fix || (App.engine ? App.engine.getCenter() : { lat: 37.5665, lng: 126.978 });
    const label = cat === 'home' ? '집' : '회사·학교';
    Geo.reverse(c.lat, c.lng).then((rev) => {
      openSaveForm(
        { id: 'new-' + cat, name: label, lat: c.lat, lng: c.lng, address: rev.address, kind: 'point' },
        { presetCat: cat, title: label + ' 위치 등록', existing: null }
      );
    });
  }

  function rerunRoute(id) {
    const r = S.state.routeHistory.find((x) => x.id === id);
    if (!r) return;
    App.route.from = Object.assign({}, r.from);
    App.route.to = Object.assign({}, r.to);
    App.route.mode = r.mode || 'car';
    App.route.data = null; App.route.error = null; App.route.transit = null;
    showView('route');
    if (App.engine) App.engine.setEndpoints(App.route.from, App.route.to);
    renderRoute();
    maybeCompute();
  }

  function openNearby(p) {
    App.categoryCenter = { lat: p.lat, lng: p.lng };
    setHead('주변 탐색', (p.name || '이 위치') + ' 주변', { back: true });
    const cats = ['cafe', 'food', 'store', 'hospital', 'bank', 'park', 'parking', 'subway'];
    let html = '<p class="hint">어떤 곳을 찾을까요? 선택하면 이 위치 기준으로 주변을 보여 드려요.</p><div class="quick cat-grid">';
    cats.forEach((k) => {
      const c = Geo.CATS[k];
      if (!c) return;
      html += '<button type="button" data-act="nearby-cat" data-cat="' + k + '"><span>' + I.svg(c.icon) + '</span><b>' + c.label + '</b><small>' + Math.round((c.radius || 1500) / 100) / 10 + 'km</small></button>';
    });
    html += '</div>';
    body.innerHTML = html;
    I.mount(body);
    openPanel();
  }

  /* ------------------------------------------------------------------ */
  /* turn-by-turn navigation                                             */
  /* ------------------------------------------------------------------ */
  const Nav = {
    on: false, sim: false, muted: U.readLS('velomaps.navMute', false),
    follow: true, data: null, coords: [], cum: [], total: 0, steps: [],
    progress: 0, lastSpoke: {}, arrived: false, watchId: null, timer: null,
    guard: null, lastFix: null, lastCamAt: 0, mode: 'car', speed: 22,
  };
  window.Nav = Nav;

  let voices = [];
  function loadVoices() {
    try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { voices = []; }
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
  }
  function speak(text) {
    if (Nav.muted || !text) return;
    try { if (window.VeloMapsNav && window.VeloMapsNav.speak(text)) return; } catch (e) {}
    if (!('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = 1.04;
      u.pitch = 1;
      const v = voices.find((x) => /^ko/i.test(x.lang || ''));
      if (v) u.voice = v;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function navNearest(point) {
    let best = Infinity, bi = 0;
    for (let i = 0; i < Nav.coords.length; i++) {
      const c = Nav.coords[i];
      const d = U.haversine(point, { lat: c[1], lng: c[0] });
      if (d < best) { best = d; bi = i; }
    }
    return { index: bi, progress: Nav.cum[bi] || 0, off: best };
  }

  function navBearingAt(progress) {
    let i = 0;
    while (i < Nav.cum.length - 2 && Nav.cum[i + 1] < progress) i++;
    const a = Nav.coords[i], b = Nav.coords[Math.min(i + 1, Nav.coords.length - 1)];
    if (!a || !b) return 0;
    const toRad = (d) => (d * Math.PI) / 180;
    const y = Math.sin(toRad(b[0] - a[0])) * Math.cos(toRad(b[1]));
    const x = Math.cos(toRad(a[1])) * Math.sin(toRad(b[1])) - Math.sin(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.cos(toRad(b[0] - a[0]));
    return (Math.atan2(y, x) * 180) / Math.PI;
  }

  function navPointAt(progress) {
    let i = 0;
    while (i < Nav.cum.length - 2 && Nav.cum[i + 1] < progress) i++;
    const a = Nav.coords[i], b = Nav.coords[Math.min(i + 1, Nav.coords.length - 1)];
    if (!a || !b) return { lat: 0, lng: 0 };
    const seg = (Nav.cum[i + 1] || 0) - (Nav.cum[i] || 0);
    const t = seg > 0 ? U.clamp((progress - Nav.cum[i]) / seg, 0, 1) : 0;
    return { lat: a[1] + (b[1] - a[1]) * t, lng: a[0] + (b[0] - a[0]) * t };
  }

  function navIcon(text) {
    if (/도착/.test(text)) return 'arrive';
    if (/좌회전/.test(text)) return 'turnLeft';
    if (/우회전/.test(text)) return 'turnRight';
    if (/회전|유턴/.test(text)) return 'roundabout';
    return 'straight';
  }

  function navCamera(lat, lng, bearing, force) {
    if (!Nav.follow || !App.engine) return;
    const now = Date.now();
    if (!force && Nav.lastCamAt && now - Nav.lastCamAt < 430) return;
    Nav.lastCamAt = now;
    if (App.engine.navPose) App.engine.navPose(lat, lng, bearing, 52, 17.2);
  }

  let lastNavPush = { at: 0, key: '' };
  function emitNavState(st) {
    if (!window.VeloMapsNav) return;
    if (S.settings.navLive === false) return;
    const key = [st.mode, st.action, st.road, st.distanceText, st.remainText, st.etaText, Math.round(st.progress || 0), st.arrived ? 1 : 0].join('|');
    const now = Date.now();
    if (key === lastNavPush.key && now - lastNavPush.at < 1500) return;
    if (key === lastNavPush.key && now - lastNavPush.at < 350) return;
    lastNavPush = { at: now, key: key };
    try { VeloMapsNav.update(st); } catch (e) {}
  }

  /** 앱 네이티브 알림 권한 요청 + 나우바 라이브 승격 상태 안내 */
  function requestNativeNotification(hint) {
    if (!window.VeloMapsNav) return;
    try { VeloMapsNav.requestNotification(); } catch (e) {}
    if (!hint || !VeloMapsNav.notificationState) return;
    try {
      const st = VeloMapsNav.notificationState();
      if (st && st.notifications && st.sdk >= 33 && st.sdk < 36) return;
      if (st && st.sdk >= 36 && st.notifications && st.canPostPromoted === false) {
        toast('나우바 라이브 표시가 꺼져 있어요. 나우바·라이브 업데이트 설정에서 Velo Maps를 허용해 주세요', 4200);
      } else if (st && st.sdk >= 36 && st.notifications && st.hasPromotable === false) {
        toast('알림 형식이 나우바 승격 조건을 충족하지 못했어요', 4200);
      }
    } catch (e) {}
  }
  function onNotificationResult(ok) {
    if (ok) toast('알림 권한이 허용됐어요');
    else toast('알림 권한이 거부되어 나우바에 보이지 않아요. 설정 > 앱 > Velo Maps > 알림에서 허용해 주세요', 4200);
  }

  function updateNavHud() {
    const remain = Math.max(0, Nav.total - Nav.progress);
    const next = Nav.steps.find((s) => s.at > Nav.progress + 3);
    const totalDur = (Nav.data && Nav.data.duration) || Nav.total;
    const remainDur = totalDur * (remain / (Nav.total || 1));
    const eta = new Date(Date.now() + remainDur * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const el = (id) => document.getElementById(id);
    const pct = Math.max(0, Math.min(100, (Nav.progress / (Nav.total || 1)) * 100));
    const etaText = pad(eta.getHours()) + ':' + pad(eta.getMinutes());
    let actionText = '', roadText = '', nextDist = remain, ico = 'straight';
    if (el('navRemain')) el('navRemain').textContent = U.fmtDist(remain);
    if (el('navEta')) el('navEta').textContent = etaText;
    if (el('navArrive')) el('navArrive').textContent = U.fmtDur(remainDur);
    if (el('navBar')) el('navBar').style.width = pct + '%';
    if (next) {
      const parts = String(next.text || '').split(' · ');
      actionText = parts[0] || '진행';
      roadText = parts[1] || '남은 거리 ' + U.fmtDist(remain);
      nextDist = Math.max(0, next.at - Nav.progress);
      if (el('navAction')) el('navAction').textContent = actionText;
      if (el('navRoad')) el('navRoad').textContent = roadText;
      if (el('navNextDist')) el('navNextDist').textContent = U.fmtDist(nextDist);
      ico = navIcon(actionText);
      if (el('navArrow')) el('navArrow').innerHTML = I.svg(ico);
    } else {
      const arrive = remain < 30;
      actionText = arrive ? '도착' : '목적지 방향';
      roadText = arrive ? '목적지에 도착했어요' : '남은 거리 ' + U.fmtDist(remain);
      nextDist = remain;
      if (el('navAction')) el('navAction').textContent = actionText;
      if (el('navRoad')) el('navRoad').textContent = roadText;
      if (el('navNextDist')) el('navNextDist').textContent = U.fmtDist(remain);
      ico = arrive ? 'arrive' : 'straight';
      if (el('navArrow')) el('navArrow').innerHTML = I.svg(ico);
    }
    emitNavState({
      mode: Nav.mode === 'walk' ? 'walk' : 'car',
      action: actionText,
      text: actionText + (nextDist > 0 && actionText !== '도착' ? ' · ' + U.fmtDist(nextDist) + ' 앞' : ''),
      road: roadText,
      distance: Math.round(nextDist), distanceText: U.fmtDist(nextDist),
      remain: Math.round(remain), remainText: U.fmtDist(remain),
      eta: eta.getTime(), etaText: etaText, remainTimeText: U.fmtDur(remainDur),
      progress: Math.round(pct), progressPct: pct, icon: ico,
      arrived: !!Nav.arrived,
    });
    renderNavAlert();
  }

  function voiceCheck() {
    if (Nav.arrived) return;
    const remain = Nav.total - Nav.progress;
    if (remain <= 22) { navArrive(); return; }
    const next = Nav.steps.find((s) => s.at > Nav.progress + 3);
    if (!next) return;
    const d = next.at - Nav.progress;
    const key = next.at + '|' + next.text;
    const phrase = String(next.text || '').replace(' · ', ', ');
    if (d <= 240 && d > 55 && !Nav.lastSpoke['A' + key]) {
      Nav.lastSpoke['A' + key] = 1;
      speak(Math.round(d / 10) * 10 + '미터 앞에서 ' + phrase);
    } else if (d <= 55 && !Nav.lastSpoke['B' + key]) {
      Nav.lastSpoke['B' + key] = 1;
      speak(phrase);
    }
  }

  /* ------------------------------------------------------------------ */
  /* route hazard alerts (v1.1.2): cameras · bumps · toll · incidents   */
  /* ------------------------------------------------------------------ */
  function upcomingAlerts(limit) {
    const items = (App.alerts && App.alerts.items) || [];
    const cur = Nav.progress || 0;
    const out = [];
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (typeof a.progress !== 'number') continue;
      const d = a.progress - cur;
      if (d < -28) continue;
      out.push({ a: a, dist: d });
      if (limit && out.length >= limit) break;
    }
    return out;
  }

  function clearRouteAlerts() {
    App.alerts.seq++;
    App.alerts.items = [];
    App.alerts.loading = false;
    App.alerts.at = 0;
    App.alerts.sources = null;
    if (App.engine && App.engine.clearAlerts) { try { App.engine.clearAlerts(); } catch (e) {} }
    renderNavAlert();
  }

  async function loadRouteAlerts() {
    const d = App.route.data;
    const seq = ++App.alerts.seq;
    if (!d || !d.coords || d.coords.length < 2 || App.route.mode !== 'car' || !window.Hazards) {
      App.alerts.items = []; App.alerts.loading = false; App.alerts.at = 0;
      if (App.engine && App.engine.clearAlerts) { try { App.engine.clearAlerts(); } catch (e) {} }
      renderNavAlert();
      return;
    }
    App.alerts.loading = true;
    const poly = Hazards.polyParam(d.coords, 40);
    let res = null;
    try { res = await Api.alerts(poly, 120, { timeout: 9000 }); } catch (e) { res = null; }
    if (seq !== App.alerts.seq) return;
    const raw = (res && res.ok && Array.isArray(res.items)) ? res.items : [];
    App.alerts.items = Hazards.annotate(raw, d.coords);
    App.alerts.loading = false;
    App.alerts.at = Date.now();
    App.alerts.sources = (res && res.sources) || null;
    if (App.engine && App.engine.showAlerts) { try { App.engine.showAlerts(App.alerts.items); } catch (e) {} }
    renderNavAlert();
  }

  function onAlertClick(a) {
    if (!a || !window.Hazards) return;
    const s = Hazards.sub(a);
    toast(Hazards.title(a) + (s ? ' · ' + s : ''), 2800);
  }

  let lastNavAlertKey = '';
  function renderNavAlert() {
    const box = $('#navAlert');
    if (!box) return;
    if (!Nav.on || Nav.transit) { box.hidden = true; box.classList.remove('is-near'); lastNavAlertKey = ''; return; }
    const up = upcomingAlerts(1);
    if (!up.length || up[0].dist > 2000) { box.hidden = true; box.classList.remove('is-near'); lastNavAlertKey = ''; return; }
    const a = up[0].a, dist = Math.max(0, up[0].dist);
    const near = dist <= 320;
    const key = a.id + '|' + (near ? 'n' : 'f') + '|' + Math.round(dist / 5);
    if (key === lastNavAlertKey && !box.hidden) return;
    lastNavAlertKey = key;
    const ico = $('#naIco'), ttl = $('#naTitle'), sub = $('#naSub'), dst = $('#naDist');
    box.hidden = false;
    box.classList.toggle('is-near', near);
    box.dataset.type = a.type + (a.type === 'incident' ? '-' + (a.kind || 'hazard') : '');
    if (ico) { ico.innerHTML = I.svg(Hazards.icon(a)); ico.setAttribute('data-icon-ready', '1'); }
    if (ttl) ttl.textContent = Hazards.title(a);
    if (sub) {
      const more = upcomingAlerts(80).filter((x) => x.dist <= 3000).length - 1;
      const bits = [];
      const s = Hazards.sub(a);
      if (s) bits.push(s);
      if (more > 0) bits.push('앞으로 ' + more + '개');
      sub.textContent = bits.join(' · ');
    }
    if (dst) dst.textContent = dist <= 25 ? '지금' : U.fmtDist(dist);
  }

  function alertVoiceCheck() {
    if (!Nav.on || Nav.arrived || Nav.transit || !window.Hazards) return;
    const items = (App.alerts && App.alerts.items) || [];
    if (!items.length) return;
    const cur = Nav.progress || 0;
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (typeof a.progress !== 'number') continue;
      const d = a.progress - cur;
      if (d < -20) continue;
      if (d > 320) break;
      for (const th of [300, 150]) {
        if (d > th) continue;
        const k = 'H' + a.id + '@' + th;
        if (Nav.lastSpoke[k]) continue;
        Nav.lastSpoke[k] = 1;
        if (th === 300 && d <= 150) Nav.lastSpoke['H' + a.id + '@150'] = 1; // late entry: don't repeat right away
        if (!Nav.arrived) speak(Hazards.voiceText(a, d));
        return;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* VeloMusic mini control bar (v1.1.2) — controls + now playing      */
  /* ------------------------------------------------------------------ */
  const Music = { st: { title: '', artist: '', playing: false, active: false }, timer: null, gotPush: false };

  function applyMusicState(d) {
    if (!d) return;
    const title = String(d.title || '').trim();
    const artist = String(d.artist || '').trim();
    const playing = !!d.playing;
    const active = d.active !== undefined ? !!d.active : (playing || !!title);
    Music.st = { title: title, artist: artist, playing: playing, active: active };
    renderMusicBar();
  }
  function onMusicState(raw) {
    Music.gotPush = true;
    try { applyMusicState(typeof raw === 'string' ? JSON.parse(raw) : raw); } catch (e) {}
  }
  function refreshMusicState() {
    let st = null;
    try { if (window.VeloMapsNav && VeloMapsNav.musicState) st = VeloMapsNav.musicState(); } catch (e) {}
    if (st && (st.title || st.playing || st.active || st.available)) applyMusicState(st);
    else renderMusicBar();
  }
  function renderMusicBar() {
    const bar = $('#navMusic');
    if (!bar) return;
    const st = Music.st;
    const t = $('#nmTitle'), s = $('#nmSub'), tg = $('#nmToggle');
    const has = !!(st.title || st.artist);
    if (t) t.textContent = st.title || 'VeloMusic';
    if (s) {
      let txt;
      if (has) txt = (st.artist ? st.artist + ' · ' : '') + (st.playing ? '재생 중' : '일시정지');
      else if (st.playing) txt = '재생 중';
      else txt = '노래를 틀어 보세요';
      s.textContent = txt;
    }
    bar.classList.toggle('is-playing', !!st.playing);
    if (tg) {
      tg.innerHTML = I.svg(st.playing ? 'pause' : 'play');
      tg.setAttribute('aria-label', st.playing ? '일시정지' : '재생');
    }
  }
  function musicCommand(cmd) {
    if (window.VeloMapsNav && VeloMapsNav.isNative && VeloMapsNav.isNative() && VeloMapsNav.musicCommand) {
      VeloMapsNav.musicCommand(cmd);
      if (cmd === 'toggle') { Music.st.playing = !Music.st.playing; renderMusicBar(); }
      setTimeout(refreshMusicState, 450);
      setTimeout(refreshMusicState, 1300);
      return;
    }
    if (cmd === 'toggle' || cmd === 'play') { openVeloMusic('play'); return; }
    openVeloMusic('open');
  }
  function openVeloMusic(mode) {
    if (window.VeloMapsNav && VeloMapsNav.isNative && VeloMapsNav.isNative() && VeloMapsNav.openVeloMusic) {
      VeloMapsNav.openVeloMusic(mode || 'open');
      return;
    }
    if (/android/i.test(navigator.userAgent || '')) {
      try {
        location.href = 'intent://' + (mode === 'play' ? 'play' : 'open') + '#Intent;scheme=velomusic;package=com.velomusic.app;end';
        return;
      } catch (e) {}
    }
    toast('VeloMusic 앱에서 사용할 수 있어요');
  }
  function startMusicBridge() {
    renderMusicBar();
    refreshMusicState();
    if (Music.timer) clearInterval(Music.timer);
    Music.timer = setInterval(refreshMusicState, 1500);
  }
  function stopMusicBridge() {
    if (Music.timer) { clearInterval(Music.timer); Music.timer = null; }
  }

  function navStart() {
    if (App.route.mode === 'transit') {
      if (!App.route.transitPlan) { toast('먼저 대중교통 경로를 찾아 주세요'); return; }
      startTransitNav();
      return;
    }
    const d = App.route.data;
    if (!d || !d.coords || d.coords.length < 2) { toast('먼저 경로를 찾아 주세요'); return; }
    requestNativeNotification(true);
    if (d.steps && d.steps.some((s) => /페리|ferry/i.test(s.text || ''))) { /* still fine */ }
    Nav.data = d;
    Nav.coords = d.coords;
    const cum = [0];
    for (let i = 1; i < d.coords.length; i++) {
      cum[i] = cum[i - 1] + U.haversine(
        { lat: d.coords[i - 1][1], lng: d.coords[i - 1][0] },
        { lat: d.coords[i][1], lng: d.coords[i][0] }
      );
    }
    Nav.cum = cum;
    Nav.total = Math.max(cum[cum.length - 1] || 0, 1);
    Nav.steps = (d.steps || [])
      .filter((s) => s.location)
      .map((s) => ({ text: s.text, at: navNearest({ lat: s.location.lat, lng: s.location.lng }).progress }))
      .filter((s) => s.at > 15)
      .sort((a, b) => a.at - b.at);
    Nav.mode = App.route.mode === 'walk' ? 'walk' : 'car';
    Nav.speed = Nav.mode === 'walk' ? 3 : 24;
    Nav.progress = 0; Nav.lastSpoke = {}; Nav.arrived = false; Nav.follow = true;
    Nav.lastFix = null; Nav.lastCamAt = 0; Nav.sim = false;
    Nav.on = true;
    setNavFollowUI(true);
    document.body.classList.add('nav-on');
    $('#navHud').hidden = false;
    setNavMute(Nav.muted);
    setSimButton(false);
    startMusicBridge();
    renderNavAlert();
    closePanel(true);
    const start = navPointAt(0);
    navCamera(start.lat, start.lng, navBearingAt(0), true);
    lastNavPush = { at: 0, key: '' };
    updateNavHud();
    pushWidgetState();
    speak('경로 안내를 시작합니다. ' + U.fmtDist(Nav.total) + ' 거리입니다.');
    if (navigator.geolocation) {
      try {
        Nav.watchId = navigator.geolocation.watchPosition(onNavFix, () => { if (Nav.on && !Nav.lastFix) startSim(true); },
          { enableHighAccuracy: true, maximumAge: 3000, timeout: 12000 });
      } catch (e) { startSim(true); }
      Nav.guard = setTimeout(() => { if (Nav.on && !Nav.lastFix) startSim(true); }, 9000);
    } else {
      startSim(true);
    }
  }

  function onNavFix(pos) {
    if (!Nav.on || !pos || !pos.coords) return;
    const c = pos.coords;
    const fix = { lat: c.latitude, lng: c.longitude, heading: c.heading };
    const near = navNearest(fix);
    if (near.off > 180) return;
    Nav.lastFix = fix;
    if (Nav.sim) stopSim();
    clearTimeout(Nav.guard);
    Nav.progress = Math.max(Nav.progress * 0.4, near.progress);
    const heading = (fix.heading != null && isFinite(fix.heading) && fix.heading >= 0) ? fix.heading : navBearingAt(Nav.progress);
    navCamera(fix.lat, fix.lng, heading);
    updateNavHud();
    voiceCheck();
    alertVoiceCheck();
  }

  function startSim(auto) {
    if (!Nav.on || Nav.sim) return;
    Nav.sim = true;
    clearTimeout(Nav.guard);
    if (Nav.watchId != null) {
      try { navigator.geolocation.clearWatch(Nav.watchId); } catch (e) {}
      Nav.watchId = null;
    }
    $('#navBadge').hidden = false;
    setSimButton(true);
    if (Nav.progress >= Nav.total - 5) Nav.progress = 0;
    toast(auto ? 'GPS 대신 시뮬레이션 주행으로 안내합니다' : '시뮬레이션 주행을 시작했어요');
    let last = performance.now();
    Nav.timer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(1.5, (now - last) / 1000);
      last = now;
      Nav.progress = Math.min(Nav.total, Nav.progress + Nav.speed * dt);
      const p = navPointAt(Nav.progress);
      navCamera(p.lat, p.lng, navBearingAt(Nav.progress));
      updateNavHud();
      voiceCheck();
      alertVoiceCheck();
    }, 120);
  }

  function stopSim() {
    if (Nav.timer) clearInterval(Nav.timer);
    Nav.timer = null;
    Nav.sim = false;
    setSimButton(false);
    const badge = $('#navBadge');
    if (badge) badge.hidden = true;
  }

  function setSimButton(running) {
    const b = $('#navSim');
    if (!b) return;
    b.classList.toggle('on', !!running);
    b.innerHTML = '<span data-icon="' + (running ? 'pause' : 'play') + '"></span><b>' + (running ? '일시정지' : '시뮬레이션') + '</b>';
    I.mount(b);
  }

  function setNavMute(muted) {
    Nav.muted = !!muted;
    U.writeLS('velomaps.navMute', Nav.muted);
    const b = $('#navMute');
    if (!b) return;
    b.classList.toggle('on', !Nav.muted);
    b.setAttribute('aria-pressed', String(!!Nav.muted));
    b.innerHTML = '<span data-icon="' + (Nav.muted ? 'volumeOff' : 'volume') + '"></span><b>' + (Nav.muted ? '음소거' : '음성') + '</b>';
    I.mount(b);
    if (Nav.muted) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  function navArrive() {
    if (Nav.arrived) return;
    Nav.arrived = true;
    stopSim();
    updateNavHud();
    lastNavPush = { at: 0, key: '' };
    updateNavHud();
    speak('목적지에 도착했습니다.');
    const el = document.getElementById('navAction');
    if (el) el.textContent = '도착';
    setTimeout(() => { if (Nav.on) stopNav(); }, 3800);
  }

  function stopNav() {
    const wasOn = Nav.on;
    Nav.on = false;
    Nav.transit = false;
    Nav.follow = true;
    setNavFollowUI(true);
    if (Nav.watchId != null) {
      try { navigator.geolocation.clearWatch(Nav.watchId); } catch (e) {}
      Nav.watchId = null;
    }
    clearTimeout(Nav.guard);
    stopSim();
    if (Nav.timer) { clearInterval(Nav.timer); Nav.timer = null; }
    document.body.classList.remove('nav-on');
    const hud = $('#navHud');
    if (hud) hud.hidden = true;
    stopMusicBridge();
    renderNavAlert();
    try { window.speechSynthesis.cancel(); } catch (e) {}
    if (Nav.speaking) { try { window.VeloMapsNative && VeloMapsNative.stopSpeak && VeloMapsNative.stopSpeak(); } catch (e) {} }
    if (window.VeloMapsNav) { try { VeloMapsNav.stop(); } catch (e) {} }
    lastNavPush = { at: 0, key: '' };
    if (App.engine) App.engine.resetBearing();
    // 길안내를 종료하면 지도 위 경로선·출발/도착 마커도 함께 지우고 탐색 화면으로 돌아간다.
    clearRouteFromMap();
    if (wasOn) pushWidgetState();
    closePanel();
  }

  /** 길안내 중 '현위치' 버튼 상태 */
  function setNavFollowUI(on) {
    const b = $('#navRecenter');
    if (b) b.classList.toggle('on', !!on);
  }

  /** 사용자가 지도를 수동으로 옮기거나 줄일 때: 자동 따라가기 즉시 해제 (GPS는 계속 받음) */
  function onUserPan() {
    if (Nav.on && Nav.follow) {
      Nav.follow = false;
      setNavFollowUI(false);
    }
    if (App.follow) {
      App.follow = false;
      syncGpsState();
    }
  }
  function releaseFollow() {
    if (App.follow) { App.follow = false; syncGpsState(); }
  }

  /** 현재 안내 지점(자동차·대중교통 공용) — 대중교통은 경로 폴리라인을 따라 계산한다. */
  function navPointNow() {
    if (Nav.transit && Nav.plan && Nav.plan.coords && Nav.plan.coords.length >= 2) {
      const coords = Nav.plan.coords;
      const frac = Math.max(0, Math.min(1, Nav.elapsed / (Nav.total || 1)));
      const segIdx = Math.min(coords.length - 2, Math.floor(frac * (coords.length - 1)));
      const a = coords[segIdx], b = coords[Math.min(segIdx + 1, coords.length - 1)];
      const t = (frac * (coords.length - 1)) - segIdx;
      return { lng: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t };
    }
    if (Nav.lastFix) return Nav.lastFix;
    if (!Nav.coords || !Nav.coords.length) return null;
    return navPointAt(Nav.progress || 0);
  }

  function navRecenter() {
    if (!Nav.on) return;
    Nav.follow = true;
    Nav.lastCamAt = 0;
    setNavFollowUI(true);
    const p = navPointNow();
    if (p && isFinite(p.lat) && isFinite(p.lng) && !(p.lat === 0 && p.lng === 0)) {
      const brg = (Nav.lastFix && Nav.lastFix.heading != null) ? Nav.lastFix.heading : (Nav.transit ? 0 : navBearingAt(Nav.progress || 0));
      navCamera(p.lat, p.lng, brg, true);
    }
    if (Nav.transit) updateTransitNavHud(false);
    toast('현위치를 다시 따라갑니다');
  }

  /* ------------------------------------------------------------------ */
  /* geolocation                                                         */
  /* ------------------------------------------------------------------ */
  async function locateAndFollow() {
    // 길안내 중에는 길안내 '현위치' 버튼처럼 동작한다 (자유 시점 탐색 후 복귀)
    if (Nav.on) { navRecenter(); return; }
    if (App.locating) return;
    if (App.fix && !App.follow) { App.follow = true; App.engine.setUser(App.fix, true); syncGpsState(); return; }
    if (App.fix && App.follow) { App.follow = false; syncGpsState(); return; }
    App.locating = true;
    $('#gpsBtn').classList.add('on');
    try {
      const fix = await Geo.locate();
      App.fix = fix;
      App.follow = true;
      App.engine.setUser(fix, true);
      pushWidgetState();
      toast('현위치를 찾았어요');
      if (!App.watchId) {
        App.watchId = Geo.watch((f) => {
          App.fix = f;
          // 따라가기 모드일 때만 카메라를 이동한다. 사용자가 지도를 옮기면 즉시 멈춤.
          if (App.engine) App.engine.setUser(f, App.follow && !Nav.on);
        });
      }
      if (App.view === 'explore') renderExplore();
      syncGpsState();
    } catch (e) {
      toast(e.message || '위치를 가져오지 못했습니다');
      App.follow = false;
      syncGpsState();
    } finally { App.locating = false; }
  }
  function syncGpsState() {
    const btn = $('#gpsBtn');
    if (btn) btn.classList.toggle('on', !!App.follow);
  }

  /* ------------------------------------------------------------------ */
  /* map interactions                                                    */
  /* ------------------------------------------------------------------ */
  let clickTimer = null;
  let mapTapSeq = 0;
  function onMapClick(p) {
    if (App.pick.active) return;
    // 드래그·핀치줌·멀티터치 직후의 지도 click은 장소 선택이 아니다.
    if (Date.now() < (App.suppressMapClickUntil || 0)) return;
    if (App.measure.active) { addMeasurePoint(p); return; }
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
      if (Date.now() < (App.suppressMapClickUntil || 0)) return;
      resolveMapTap(p);
    }, 120);
  }
  /** 지도 탭: 시트를 즉시 열고, TAGO 정류장·카카오 역지오코딩을 병렬로 확인해 나중에 교체한다. */
  async function resolveMapTap(p) {
    const seq = ++mapTapSeq;
    const t0 = performance.now();
    // 1) 즉시 기본 시트 — 좌표 기반으로 바로 띄운다 (0ms 지연).
    openPlace({ id: 'map:' + p.lat.toFixed(6) + ',' + p.lng.toFixed(6), name: '장소', lat: p.lat, lng: p.lng, address: '', kind: 'point', pending: true }, { from: 'map', fromMap: true });
    window.__mapTapMs = Math.round(performance.now() - t0);
    // 2) TAGO 근처 정류소 + 카카오 POI 역지오코딩을 병렬로, 짧은 타임아웃으로
    const tagoP = (async () => {
      if (!Geo.tagoNearby) return null;
      try {
        const near = await withTimeout(Geo.tagoNearby(p.lat, p.lng), 3000, null);
        const hit = (near || []).find((s) => s.distance <= 28) || ((near && near[0] && near[0].distance <= 40) ? near[0] : null);
        return hit || null;
      } catch (e) { return null; }
    })();
    const revP = (async () => {
      try {
        const rp = App.engineName === 'kakao' && App.engine && App.engine.reverse ? App.engine.reverse(p.lat, p.lng) : Geo.reverse(p.lat, p.lng);
        return await withTimeout(rp, 2300, null);
      } catch (e) { return null; }
    })();
    const applyRev = (rev) => {
      // 사용자가 시트를 닫았거나 다른 장소로 이동했으면 늦게 도착한 결과로 다시 열지 않는다.
      if (!(App.detail && App.detail.pending && App.view === 'detail' && Math.abs(App.detail.lat - p.lat) < 1e-6 && Math.abs(App.detail.lng - p.lng) < 1e-6)) return;
      if (!rev) {
        // 역지오코딩도 실패/지연이면 시트의 '확인 중' 문구만 정리한다.
        if (App.detail && App.detail.pending && Math.abs(App.detail.lat - p.lat) < 1e-6) {
          App.detail.pending = false;
          App.detail.address = p.lat.toFixed(5) + ', ' + p.lng.toFixed(5);
          patchDetail();
        }
        return;
      }
      const blob = String(rev.kind || '') + ' ' + String(rev.category || '') + ' ' + String(rev.name || '');
      if (rev.kind === 'bus') {
        openBusStop({ id: 'map:bus:' + p.lat.toFixed(5) + ',' + p.lng.toFixed(5), name: rev.name || '버스 정류장', lat: rev.lat || p.lat, lng: rev.lng || p.lng, kind: 'bus', lines: rev.lines || '', stopNo: rev.stopNo || '' });
        return;
      }
      if (rev.kind === 'subway' || /subway|SW8|지하철|전철/i.test(blob)) {
        openSubway({ name: rev.name || '지하철역', lat: rev.lat || p.lat, lng: rev.lng || p.lng, category: rev.category || '', placeId: rev.placeId || '' });
        return;
      }
      openPlace({
        id: rev.id || ('map:' + p.lat.toFixed(6) + ',' + p.lng.toFixed(6)),
        name: rev.name && rev.name !== '지도 위치' ? rev.name : '장소',
        lat: rev.lat || p.lat,
        lng: rev.lng || p.lng,
        address: rev.address,
        kind: rev.kind || 'point',
        source: rev.source,
        phone: rev.phone,
        url: rev.url,
        placeId: rev.placeId || '', category: rev.category || '',
        roadAddress: rev.roadAddress || '', jibunAddress: rev.jibunAddress || '',
      }, { from: 'map', fromMap: true });
    };
    // 카카오 POI 조회가 먼저 오면(보통 0.3~0.9초) 곧바로 실제 장소로 시트를 바꾼다.
    const early = await Promise.race([revP, new Promise((r) => setTimeout(() => r(undefined), 1500))]);
    if (seq !== mapTapSeq) return;
    if (early) applyRev(early);
    const busStop = await tagoP;
    if (seq !== mapTapSeq) return; // 더 새로운 탭이 있으면 무시
    if (busStop) {
      if (App.detail && App.detail.pending && App.view === 'detail' && Math.abs(App.detail.lat - p.lat) < 1e-6) openBusStop(Object.assign({ source: 'map' }, busStop));
      return;
    }
    if (early === undefined) {
      const rev = await revP;
      if (seq !== mapTapSeq) return;
      if (rev) applyRev(rev); else applyRev(null);
    } else if (early === null) {
      applyRev(null);
    }
  }

  /* ------------------------------------------------------------------ */
  /* pick mode                                                           */
  /* ------------------------------------------------------------------ */
  function startPick(target) {
    App.pick.active = true;
    App.pick.target = target;
    App.pick.label = target === 'from' ? '출발지를 지도에서 선택' : target === 'to' ? '도착지를 지도에서 선택' : '저장할 위치를 선택';
    $('#pickBar').hidden = false;
    $('#pickLabel').textContent = App.pick.label;
    $('#map').classList.add('picking');
    document.body.classList.add('picking');
    closePanel(true);
  }
  function cancelPick() {
    App.pick.active = false;
    App.pick.target = null;
    $('#pickBar').hidden = true;
    $('#map').classList.remove('picking');
    document.body.classList.remove('picking');
    if (App.view === 'route' || App.view === 'save' || App.view === 'detail') openPanel();
  }
  async function confirmPick() {
    if (!App.pick.active) return;
    const target = App.pick.target;
    const c = App.engine.getCenter();
    const rev = await Geo.reverse(c.lat, c.lng);
    const pt = { lat: c.lat, lng: c.lng, label: rev.name || '지도 위치', name: rev.name, address: rev.address };
    App.pick.active = false;
    $('#pickBar').hidden = true;
    $('#map').classList.remove('picking');
    if (target === 'from' || target === 'to') {
      setRoutePoint(target, pt);
      showView('route');
    } else {
      openSaveForm({ id: 'center', name: pt.name, lat: c.lat, lng: c.lng, address: rev.address, kind: 'point' });
    }
  }

  /* ------------------------------------------------------------------ */
  /* layer menu                                                          */
  /* ------------------------------------------------------------------ */
  function wireLayers() {
    const btn = $('#layerBtn');
    const menu = $('#layerMenu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !menu.hidden;
      if (open) closeLayerMenu();
      else {
        menu.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        const r = btn.getBoundingClientRect();
        menu.style.top = Math.min(window.innerHeight - 190, r.top) + 'px';
        menu.style.right = (window.innerWidth - r.left + 10) + 'px';
        updateLayerMenu();
      }
    });
    menu.addEventListener('click', (e) => {
      const ov = e.target.closest('[data-overlay]');
      if (ov) {
        closeLayerMenu();
        if (ov.dataset.overlay === 'traffic') toggleTraffic();
        else if (ov.dataset.overlay === 'cctv') toggleCctv();
        updateLayerMenu();
        return;
      }
      const b = e.target.closest('[data-style]');
      if (!b) return;
      S.setSettings({ style: b.dataset.style }, { immediate: true });
      applyTheme();
      if (App.engine) App.engine.setStyle(effectiveStyle());
      updateLayerMenu();
      closeLayerMenu();
      toast(({ light: '라이트', dark: '다크', satellite: '위성', terrain: '지형' })[b.dataset.style] + ' 지도로 바꿨어요');
    });
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) closeLayerMenu();
    });
  }
  function closeLayerMenu() {
    $('#layerMenu').hidden = true;
    $('#layerBtn').setAttribute('aria-expanded', 'false');
  }
  function updateLayerMenu() {
    const menu = $('#layerMenu');
    if (!menu) return;
    const style = effectiveStyle();
    Array.prototype.forEach.call(menu.querySelectorAll('.lm[data-style]'), (b) => b.classList.toggle('on', b.dataset.style === style));
    Array.prototype.forEach.call(menu.querySelectorAll('.lm[data-overlay]'), (b) => {
      const on = b.dataset.overlay === 'traffic' ? App.traffic.on : b.dataset.overlay === 'cctv' ? App.cctv.on : false;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  async function refreshBusStop() {
    if (!App.busStop) return;
    loadBusArrivals(true);
    loadStopRoutes();
    toast('정류장 정보를 새로고침했어요');
  }

  /* ------------------------------------------------------------------ */
  /* native shell hooks (back button, widget actions, notification stop) */
  /* ------------------------------------------------------------------ */
  function handleBack() {
    if (Nav.on) { stopNav(); return '1'; }
    if (App.pick.active) { cancelPick(); return '1'; }
    const lm = $('#layerMenu');
    if (lm && !lm.hidden) { closeLayerMenu(); return '1'; }
    const sg = $('#suggestBox');
    if (sg && !sg.hidden) { hideSuggest(); qInput.blur(); return '1'; }
    if (panel.classList.contains('open')) { goBack(); return '1'; }
    return '0';
  }
  function performAction(action) {
    if (!action) return;
    if (action === 'main') { showView('explore'); return; }
    if (action === 'locate') { locateAndFollow(); return; }
    if (action.indexOf('route:') === 0) { gotoCat(action.split(':')[1]); return; }
    handleDeepAction();
  }
  function onNativeStop(kind) {
    if (kind === 'nav') {
      if (Nav.on) stopNav(); else { lastNavPush = { at: 0, key: '' }; }
      return;
    }
    if (kind === 'bus') {
      if (App.busPin) {
        App.busPin = null;
        U.writeLS('velomaps.busPin', null);
        if (App.busTicker) { clearInterval(App.busTicker); App.busTicker = null; }
        renderBusBanner();
        if (App.view === 'busstop') renderBusStop();
        pushWidgetState();
      }
    }
  }
  window.VeloMapsApp = {
    handleBack: handleBack, performAction: performAction, onNativeStop: onNativeStop, onNotificationResult: onNotificationResult,
    onMusicState: onMusicState, loadRouteAlerts: loadRouteAlerts, clearRouteAlerts: clearRouteAlerts,
    musicCommand: musicCommand, openVeloMusic: openVeloMusic,
    clearRouteFromMap: clearRouteFromMap,
    // QA / shell hooks
    openBusStop: openBusStop, pinBusRoute: pinBusRoute, unpinBus: unpinBus, tickBusPin: tickBusPin,
    computeTransitPlan: computeTransitPlan, startTransitNav: startTransitNav, stopNav: stopNav, navStart: navStart,
    pushWidgetState: pushWidgetState, renderBusStop: renderBusStop, loadBusArrivals: loadBusArrivals,
    openBusRoute: openBusRoute, openSubway: openSubway, openCctv: openCctv,
    toggleTraffic: toggleTraffic, toggleCctv: toggleCctv, toggleRoadview: toggleRoadview,
    closePanel: closePanel, openPlace: openPlace, onMapClick: onMapClick,
    loadTrafficData: loadTrafficData, renderTrafficView: renderTrafficView,
    syncGpsState: syncGpsState, locateAndFollow: locateAndFollow, onUserPan: onUserPan,
    version: VERSION,
  };

  /* boot */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
