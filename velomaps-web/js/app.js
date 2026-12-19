/* Velo Maps — app controller: views, search, places, routes, settings, sync */
(function () {
  const U = window.U;
  const I = window.I;
  const S = window.Store;

  const VERSION = '1.1.0';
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
    window.addEventListener('velomaps:resume', () => { if (App.fix) pushWidgetState(); });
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
      onMove: (c) => { S.setCamera(c); syncCompass(); scheduleWeather(); },
      onRotate: () => syncCompass(),
      onClick: (p) => onMapClick(p),
      onMarkerClick: (item, saved) => { openPlace(item, { from: saved ? 'saved' : 'results' }); },
      onUserPan: () => { if (Nav.on) { Nav.follow = false; } },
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

  /* ------------------------------------------------------------------ */
  /* chrome: dock, head, panel                                           */
  /* ------------------------------------------------------------------ */
  function wireChrome() {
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
        else if (d.group === 'theme') { S.setSettings({ theme: d.value }, { immediate: true }); applyTheme(); toast(d.value === 'dark' ? '다크모드로 바꿨어요' : d.value === 'light' ? '라이트모드로 바꿨어요' : '시스템 테마를 따릅니다'); }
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
    } else if (App.view === 'results') showView('explore');
    else if (App.view === 'busstop') { App.view = 'route'; renderRoute(); openPanel(); }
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
  }
  function closePanel() {
    panel.classList.remove('open');
    if (window.innerWidth < 900 && (App.view === 'detail' || App.view === 'save')) showView('explore', { silent: true });
  }

  function showView(view, opts) {
    App.view = view;
    App.confirmId = null;
    Array.prototype.forEach.call(dock.querySelectorAll('.dock-btn'), (b) => {
      b.setAttribute('aria-current', b.dataset.tab === dockTabFor(view) ? 'true' : 'false');
    });
    movePill();
    if (view === 'explore') renderExplore();
    else if (view === 'saved') renderSaved();
    else if (view === 'route') renderRoute();
    else if (view === 'settings') renderSettings();
    openPanel();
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
    if (!p.address) {
      const rev = await Geo.reverse(p.lat, p.lng);
      p.address = rev.address;
      if (!p.name || p.name === '지도 위치') p.name = rev.name;
    }
    App.detail = p;
    App.detailSaved = S.findNear(p.lat, p.lng, 30);
    const flowSrc = o.srcEl ? captureFlowSrc(o.srcEl) : null;
    renderDetail();
    openPanel();
    if (flowSrc) runPlaceFlow(flowSrc);
    if (App.engine) {
      App.engine.flyTo(p.lat, p.lng, Math.max(App.engine.getCenter().zoom || 14, 16));
      if (App.engine.setActive) App.engine.setActive(p.id);
      if (App.results.length) App.engine.showResults(App.results, p.id);
    }
    replaceUrl(p);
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
      App.detail.name = rev.name;
      App.detail.address = rev.address;
      renderDetail();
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

  function renderDetail() {
    const p = App.detail;
    if (!p) return;
    App.view = 'detail';
    const saved = App.detailSaved;
    setHead(p.name || '장소', kindLabel(p) + (saved ? ' · 저장됨' : ''), { back: true, noClose: false });
    panel.classList.add('is-detail');
    const dist = App.fix ? U.fmtDist(U.haversine(App.fix, p)) + ' · 현위치에서' : '';
    const coords = p.lat.toFixed(5) + ', ' + p.lng.toFixed(5);
    let html = '<div class="detail-photo" id="dp"><div class="dp-skel"></div></div>';

    html += '<div class="detail-hero">' +
      '<span class="detail-mark">' + I.cat(saved ? saved.cat : (p.kind || 'point')) + '</span>' +
      '<div style="flex:1;min-width:0"><div class="detail-name">' + U.esc(p.name || '장소') + '</div>' +
      '<span class="detail-cat">' + I.svg('pin') + kindLabel(p) + (saved ? ' · 저장됨' : '') + '</span></div></div>';

    html += '<dl class="detail-rows">';
    if (p.address) html += '<div class="detail-row"><dt>주소</dt><dd>' + U.esc(p.address) + '</dd></div>';
    html += '<div class="detail-row"><dt>좌표</dt><dd>' + coords + '</dd></div>';
    if (dist) html += '<div class="detail-row"><dt>거리</dt><dd>' + U.esc(dist) + '</dd></div>';
    if (saved && saved.memo) html += '<div class="detail-row"><dt>메모</dt><dd>' + U.esc(saved.memo) + '</dd></div>';
    if (p.tags && p.tags.opening) html += '<div class="detail-row"><dt>영업</dt><dd>' + U.esc(p.tags.opening) + '</dd></div>';
    if (p.phone) html += '<div class="detail-row"><dt>전화</dt><dd>' + U.esc(p.phone) + '</dd></div>';
    if (p.tags && p.tags.website) html += '<div class="detail-row"><dt>홈페이지</dt><dd><a href="' + U.esc(p.tags.website) + '" target="_blank" rel="noopener">' + U.esc(p.tags.website) + '</a></dd></div>';
    html += '</dl>';

    html += '<div class="detail-actions six">' +
      '<button type="button" class="act primary" data-act="' + (saved ? 'edit-saved-current' : 'save-current') + '">' + (saved ? I.svg('starFill') : I.svg('bookmark')) + (saved ? '수정' : '저장') + '</button>' +
      '<button type="button" class="act" data-act="route-current">' + I.svg('route') + '도착지로</button>' +
      '<button type="button" class="act" data-act="origin-current">' + I.svg('flag') + '출발지로</button>' +
      '<button type="button" class="act" data-act="nearby-current">' + I.svg('explore') + '주변 탐색</button>' +
      '<button type="button" class="act" data-act="share-current">' + I.svg('share') + '공유</button>' +
      '<button type="button" class="act" data-act="copy-current">' + I.svg('copy') + '좌표·링크</button>' +
      '</div>';

    if (/bus/i.test(String(p.kind || p.cat || '')) || /버스\s*정류/.test(String(p.name || '') + ' ' + String(p.address || ''))) {
      html += '<div class="sheet-actions"><button type="button" class="btn solid wide" data-act="detail-bus-pin" data-lat="' + p.lat + '" data-lng="' + p.lng + '" data-name="' + U.esc(p.name || '버스 정류장') + '" data-lines="' + U.esc(p.lines || '') + '">' + I.svg('bus') + '나우바에 고정 · 실시간 보기</button></div>';
    }

    html += '<div class="sheet-actions"><a class="btn ghost wide mb-arrow" href="' + U.externalLinks(p).kakao + '" target="_blank" rel="noopener">' + I.svg('arrow') + '카카오맵에서 열기</a>' +
      (saved ? '<button type="button" class="btn danger" data-act="delete-saved" data-id="' + U.esc(saved.id) + '">' + I.svg('trash') + '빼기</button>' : '') + '</div>';

    if (!saved) html += '<p class="detail-note">저장하면 집·학교/회사·맛집·가볼 곳으로 묶어 두고 LK 계정으로 기기 간에 이어 쓸 수 있어요.</p>';

    body.innerHTML = html;
    I.mount(body);
    flowPanel('open');
    loadDetailPhoto(p);
  }

  function detailMiniMapHtml(p, live) {
    const kakao = 'https://map.kakao.com/link/search/' + encodeURIComponent(p.name || ('장소 ' + p.lat.toFixed(4)));
    live.innerHTML = '<canvas class="dp-canvas" width="640" height="300"></canvas>' +
      '<span class="dp-pin">' + I.svg('pin') + '</span>' +
      '<span class="dp-tag">' + I.svg('map') + '지도 미리보기</span>' +
      '<a class="dp-kakao" href="' + U.esc(kakao) + '" target="_blank" rel="noopener">카카오맵에서 사진 보기' + I.svg('arrow') + '</a>';
    const c = live.querySelector('canvas');
    if (c && window.Photo) Photo.drawMiniMap(c, p.lat, p.lng, 16);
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
    if (!list || !list.length) { detailMiniMapHtml(p, live); return; }
    let html = '<div class="dp-gallery" id="dpGallery">';
    list.forEach((ph, i) => {
      html += '<div class="dp-slide" data-slide="' + i + '">' +
        '<div class="dp-skel"></div>' +
        '<img class="dp-img" alt="' + U.esc((p.name || '장소') + ' 사진 ' + (i + 1)) + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" src="' + U.esc(ph.url) + '">' +
        '<span class="dp-tag">' + I.svg('satellite') + U.esc(ph.source || '사진') + '</span>' +
        (ph.link ? '<a class="dp-credit" href="' + U.esc(ph.link) + '" target="_blank" rel="noopener">' + U.esc(ph.title || '사진 보기') + '</a>' : '') +
        '</div>';
    });
    html += '</div>';
    if (list.length > 1) {
      html += '<span class="dp-count" id="dpCount">1 / ' + list.length + '</span><div class="dp-dots" id="dpDots">' +
        list.map((_, i) => '<i class="dp-dot' + (i === 0 ? ' on' : '') + '" data-dot="' + i + '"></i>').join('') + '</div>';
    }
    live.innerHTML = html;
    const imgs = live.querySelectorAll('img.dp-img');
    Array.prototype.forEach.call(imgs, (img) => {
      const done = () => { img.classList.add('is-loaded'); const sk = img.parentNode && img.parentNode.querySelector('.dp-skel'); if (sk) sk.remove(); };
      if (img.complete && img.naturalWidth) done();
      else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => { const sl = img.closest('.dp-slide'); const sk = sl && sl.querySelector('.dp-skel'); if (sk) sk.remove(); img.style.display = 'none'; }, { once: true }); }
    });
    const gal = $('#dpGallery');
    if (gal && list.length > 1) {
      let raf = 0;
      gal.addEventListener('scroll', () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const idx = Math.max(0, Math.min(list.length - 1, Math.round(gal.scrollLeft / Math.max(1, gal.clientWidth))));
          const cnt = $('#dpCount'); if (cnt) cnt.textContent = (idx + 1) + ' / ' + list.length;
          Array.prototype.forEach.call(live.querySelectorAll('.dp-dot'), (d) => d.classList.toggle('on', Number(d.dataset.dot) === idx));
        });
      }, { passive: true });
      const dots = $('#dpDots');
      if (dots) dots.addEventListener('click', (e) => {
        const d = e.target.closest && e.target.closest('.dp-dot');
        if (d) gal.scrollTo({ left: gal.clientWidth * Number(d.dataset.dot), behavior: 'smooth' });
      });
    }
  }

  function openSaveForm(place, opts) {
    const p = place || App.detail;
    const o = opts || {};
    if (!p) return;
    const existing = ('existing' in o) ? o.existing : S.findNear(p.lat, p.lng, 25);
    App.detailSaved = existing;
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
      html += '<div class="warn">' + U.esc(r.error) + '</div><div class="sheet-actions"><button class="btn ghost" data-act="retry-route">다시 시도</button>' +
        (r.to ? '<a class="btn line" target="_blank" rel="noopener" href="' + U.externalLinks(r.to).kakao + '">카카오맵에서 보기</a>' : '') + '</div>';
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
      html += '<div class="sheet-actions"><button class="btn solid wide" data-act="nav-start">' + I.svg('turnLeft') + '안내 시작</button>' +
        '<button class="btn ghost" data-act="clear-route">지우기</button></div>' +
        '<div class="sheet-actions"><a class="btn line wide" target="_blank" rel="noopener" href="' + U.externalLinks(r.to).kakao + '">카카오맵 안내 열기</a></div>';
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
    const nativeApp = window.VeloMapsNav && window.VeloMapsNav.isNative && window.VeloMapsNav.isNative();
    const rtBadge = plan.realtime
      ? '<span class="tp-badge rt">' + I.svg('clock') + '실시간 도착 반영</span>'
      : '<span class="tp-badge est">' + I.svg('clock') + (nativeApp ? '실시간 도착 연동 대기' : '공공데이터 연결 시 실시간') + '</span>';
    let html = '<div class="tp-card" id="transitPlanCard">' +
      '<div class="tp-head"><b class="tp-time">' + U.fmtDur(plan.duration) + '</b><small>환승 ' + (plan.transfers || 0) + '회 · ' + U.fmtDist(plan.distance) + ' · 도착 ' + etaText + '</small></div>' +
      '<div class="tp-meta">' + rtBadge + '<span class="tp-badge">추정 경로</span>' +
      (plan.legs.some((l) => l.type === 'ride') ? '<span class="tp-badge">' + plan.legs.filter((l) => l.type === 'ride').map((l) => U.esc(l.lineText)).join(' → ') + '</span>' : '') + '</div>' +
      '<div class="tp-legs">';
    plan.legs.forEach((leg) => {
      if (leg.type === 'walk') {
        html += '<div class="tp-leg walk"><div class="tp-rail"><span class="tp-dot"></span></div><div class="tp-leg-body">' +
          '<b>도보 · ' + U.esc(leg.to && leg.to.name || '') + '</b><small>' + U.fmtDist(leg.distance) + ' · 약 ' + U.fmtDur(leg.duration) + '</small></div></div>';
      } else {
        const rt = leg.realtime
          ? '<div class="tp-wait">실시간 · ' + U.esc(leg.realtime.route || leg.lineText) + ' ' + leg.realtime.etaMin + '분 후 도착 (' + U.esc(leg.realtime.source || 'TAGO') + ')</div>'
          : '';
        html += '<div class="tp-leg ride"><div class="tp-rail"><span class="tp-dot"></span></div><div class="tp-leg-body">' +
          '<b><span class="' + transitLineClass(leg.kind) + '">' + U.esc(leg.lineText) + '</span>' + U.esc(leg.board.name) + ' → ' + U.esc(leg.alight.name) + '</b>' +
          '<small>' + leg.stops + '정거장 · 약 ' + U.fmtDur(leg.duration) + ' <span class="tp-stops">· 승차 ' + U.esc(leg.board.name) + ' / 하차 ' + U.esc(leg.alight.name) + '</span></small>' + rt +
          (leg.kind === 'bus' ? '<div style="margin-top:6px"><button type="button" class="bs-pin' + (isPinnedStop(leg.board.name, leg.lineText) ? ' on' : '') + '" data-act="bs-pin" data-route="' + U.esc(leg.lineText) + '" data-eta="' + (leg.realtime ? leg.realtime.etaMin : '') + '" data-stops="' + (leg.realtime ? leg.realtime.stopsLeft : leg.stops) + '" data-stop="' + U.esc(leg.board.name) + '" data-lat="' + leg.board.lat + '" data-lng="' + leg.board.lng + '">' + I.svg('pin') + '나우바에 고정</button></div>' : '') +
          '</div></div>';
      }
    });
    html += '</div>' +
      '<div class="sheet-actions" style="margin-top:6px"><button type="button" class="btn solid wide" data-act="nav-start">' + I.svg('transit') + '대중교통 안내 시작</button>' +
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
      html += '<div class="hint">출발지와 도착지 사이의 역·정류장으로 대중교통 경로를 계산합니다.</div><div class="sheet-actions"><button class="btn solid wide" data-act="transit-load">' + I.svg('transit') + '대중교통 경로 찾기</button></div>';
    } else {
      html += '<div class="hint">대중교통은 주변 역·정류장을 안내하고, 실제 노선 경로는 카카오맵·네이버지도로 이어집니다.</div>';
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
          html += '<div class="tr-row"' + (isBus ? ' data-act="bus-open" data-id="' + U.esc(st.id) + '" role="button" tabindex="0"' : '') + '>' +
            '<span class="tr-badge ' + (isBus ? 'bus' : '') + '">' + I.svg(isBus ? 'bus' : 'train') + '</span>' +
            '<span class="tr-main"><span class="tr-name">' + U.esc(st.name) + '</span><span class="tr-lines">' + U.esc(st.lines || (isBus ? '버스 정류장 · 탭해서 실시간 보기' : '지하철역')) + '</span></span>' +
            '<span class="tr-walk"><b>' + U.fmtDist(st.distance) + '</b>도보 ' + U.fmtDur(U.walkSec(st.distance)) + '</span>' +
            (isBus ? '<span class="tr-pin">' + I.svg(isBus ? 'pin' : 'chevron') + '</span>' : '') + '</div>';
        });
        html += '</div>';
      });
    }
    if (r.from && r.to) {
      const k = 'https://map.kakao.com/link/from/' + encodeURIComponent(labelFor(r.from)) + ',' + r.from.lat + ',' + r.from.lng +
        '/to/' + encodeURIComponent(labelFor(r.to)) + ',' + r.to.lat + ',' + r.to.lng;
      const n = 'https://map.naver.com/p/directions/' + r.from.lng + ',' + r.from.lat + ',' + encodeURIComponent(labelFor(r.from)) +
        '/-/' + r.to.lng + ',' + r.to.lat + ',' + encodeURIComponent(labelFor(r.to)) + '/-/transit';
      html += '<div class="sheet-actions"><a class="btn solid wide" href="' + n + '" target="_blank" rel="noopener">네이버지도 대중교통</a>' +
        '<a class="btn line" href="' + k + '" target="_blank" rel="noopener">카카오맵</a></div>';
    }
    html += '<p class="hint">도보·자동차 경로는 이 화면에서 바로 그리고, 대중교통은 무료 OSM 역·정류장 데이터로 경로를 계산한 뒤 실시간 도착은 TAGO 키를 연결하면 합산돼요.</p>';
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

  async function transitNearRich(lat, lng) {
    const base = { stations: [], buses: [] };
    // 1) 카카오 장소 검색이 가장 정확하고 빠르다 — 먼저 시도해 OSM Overpass 실패·지연을 피한다.
    if (App.engineName === 'kakao' && App.engine && App.engine.search) {
      try {
        const [bs, st] = await Promise.all([
          App.engine.search('버스정류장', { lat: lat, lng: lng }),
          App.engine.search('지하철역', { lat: lat, lng: lng }),
        ]);
        const here = { lat: lat, lng: lng };
        const cleanBus = (name) => String(name || '').replace(/\s*(버스정류장|버스 정류장|정류장|Bus Stop|bus stop)$/i, '').trim() || String(name || '버스 정류장');
        (bs || []).forEach((it) => {
          if (it.kind === 'SW8') return;
          if (/지하철|역$/.test(it.name || '') && it.kind !== 'bus') return;
          const d = U.haversine(here, it);
          if (d > 900) return;
          const name = cleanBus(it.name);
          if (base.buses.some((b) => b.name === name || U.haversine(b, it) < 25)) return;
          base.buses.push({ id: it.id, name: name, lat: it.lat, lng: it.lng, kind: 'bus', lines: '', distance: d, source: 'kakao' });
        });
        (st || []).forEach((it) => {
          const d = U.haversine(here, it);
          if (d > 1800) return;
          if (base.stations.some((b) => b.name === it.name || U.haversine(b, it) < 25)) return;
          base.stations.push({ id: it.id, name: it.name, lat: it.lat, lng: it.lng, kind: 'train', lines: '', distance: d, source: 'kakao' });
        });
        base.buses.sort((a, b) => a.distance - b.distance);
        base.stations.sort((a, b) => a.distance - b.distance);
        base.buses = base.buses.slice(0, 8);
        base.stations = base.stations.slice(0, 8);
      } catch (e) {}
    }
    // 2) 카카오가 비었거나 기본 지도 모드면 OSM(Photon→Overpass)으로 보강
    if (!base.buses.length && !base.stations.length) {
      try {
        const osm = await Geo.transitNear(lat, lng, { radius: 1400, busRadius: 700 });
        base.buses = (osm.buses || []).slice(0, 8);
        base.stations = (osm.stations || []).slice(0, 8);
      } catch (e) {}
    }
    return base;
  }

  async function computeTransitPlan() {
    const r = App.route;
    if (!r.from || !r.to) return;
    const seq = ++App.transitSeq;
    r.transitLoading = true; r.transitPlan = null; r.transitError = null;
    renderRoute();
    try {
      const [fromData, toData] = await Promise.all([
        transitNearRich(r.from.lat, r.from.lng),
        transitNearRich(r.to.lat, r.to.lng),
      ]);
      if (seq !== App.transitSeq) return;
      const plan = await Geo.transitPlan(r.from, r.to, { nearFrom: fromData, nearTo: toData, settings: S.settings });
      if (seq !== App.transitSeq) return;
      r.transit = { from: (plan.near && plan.near.from) || fromData, to: (plan.near && plan.near.to) || toData };
      r.transitPlan = plan;
      r.transitLoading = false;
      App.transitStops = [].concat(fromData.stations || [], fromData.buses || [], toData.stations || [], toData.buses || []);
      if (App.engine && plan.coords) {
        App.engine.setEndpoints(r.from, r.to);
        App.engine.drawRoute(plan.coords, 'car');
        App.engine.fitCoords(plan.coords, fitPadding());
      }
      S.pushRoute({
        from: { lat: r.from.lat, lng: r.from.lng, label: labelFor(r.from) },
        to: { lat: r.to.lat, lng: r.to.lng, label: labelFor(r.to) },
        mode: 'transit', distance: plan.distance, duration: plan.duration,
      });
      renderRoute();
    } catch (e) {
      if (seq !== App.transitSeq) return;
      r.transitLoading = false;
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
      '<div id="bsLive" class="bs-routes"><div class="loading-row"><span class="spinner"></span>실시간 도착을 확인하는 중…</div></div>' +
      '<div class="sheet-actions" style="margin-top:12px"><button type="button" class="btn solid wide" data-act="bs-pin" data-route="' + U.esc((busStopRoutes(stop)[0] || '버스')) + '" data-eta="" data-stops=""><span data-icon="pin"></span>나우바에 고정 · 실시간 보기</button></div>';
    if (pinned && pinned.stopName === stop.name) {
      const pct = Math.min(100, Math.max(4, pinned.progress || 10));
      html += '<div class="bs-preview" id="bsPreview"><span class="bp-eta">' + pinned.etaMin + '분</span><span class="bp-main"><b>' + U.esc(pinned.route) + '번 · ' + U.esc(pinned.stopName) + '</b><small>' + (pinned.preview ? '모의 미리보기' : '실시간') + ' · ' + pinned.stopsLeft + '정거장 전 · 나우바 고정 중</small></span>' +
        '<button type="button" class="bs-pin on" data-act="bs-unpin">' + I.svg('x') + '해제</button></div>';
    }
    html += '<p class="tp-note">실시간 도착은 TAGO 버스도착정보를 앱 안에서 CORS 없이 불러와 표시합니다. 연동 대기 중에는 모의 미리보기로 나우바 표시를 확인할 수 있어요.</p></div>';
    body.innerHTML = html;
    I.mount(body);
    flowPanel('tab');
    loadBusArrivals();
  }

  async function resolveTagoStop(stop) {
    if (!stop) return null;
    if ((stop.cityCode || stop.tagoCityCode) && (stop.nodeId || stop.tagoNodeId)) return stop;
    if (!window.VeloMapsNav || !Geo.tagoNearby) return null;
    const near = await Geo.tagoNearby(stop.lat, stop.lng);
    if (!near || !near.length) return null;
    const best = near[0];
    stop.cityCode = best.cityCode; stop.nodeId = best.nodeId; stop.tagoName = best.name;
    return best;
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
    } catch (e) { list = []; }
    if (App.busStop !== stop) return;
    App.busArrivals = list;
    const live = box;
    if (!live) return;
    const routes = busStopRoutes(stop);
    if (list.length) {
      live.innerHTML = list.slice(0, 8).map((r) => {
        const pinned = isPinnedStop(stop.name, r.routeNo);
        return '<div class="bs-route"><span class="br-no">' + U.esc(r.routeNo) + '</span>' +
          '<span class="br-main"><b>' + U.esc(r.routeType || '버스') + ' · ' + r.etaMin + '분 후 도착</b><small>' + r.stopsLeft + '정거장 전' + (r.vehicleType ? ' · ' + U.esc(r.vehicleType) : '') + ' · TAGO 실시간</small></span>' +
          '<button type="button" class="bs-pin' + (pinned ? ' on' : '') + '" data-act="bs-pin" data-route="' + U.esc(r.routeNo) + '" data-eta="' + r.etaMin + '" data-stops="' + r.stopsLeft + '">' + I.svg(pinned ? 'check' : 'pin') + (pinned ? '고정됨' : '고정') + '</button></div>';
      }).join('');
      I.mount(live);
      return;
    }
    // 폴백 — 모의 미리보기 (API 미연결)
    const fallback = routes.length ? routes : ['버스'];
    const now = Date.now();
    live.innerHTML = fallback.map((route, i) => {
      const eta = 3 + ((now / 60000 + i * 3) % 5 | 0);
      const stops = 2 + ((now / 60000 + i) % 3 | 0);
      const pinned = isPinnedStop(stop.name, route);
      return '<div class="bs-route"><span class="br-no">' + U.esc(route) + '</span>' +
        '<span class="br-main"><b>약 ' + eta + '분 후 도착</b><small>' + stops + '정거장 전 · 모의 미리보기 (실시간 연동 대기)</small></span>' +
        '<button type="button" class="bs-pin' + (pinned ? ' on' : '') + '" data-act="bs-pin" data-route="' + U.esc(route) + '" data-eta="' + eta + '" data-stops="' + stops + '">' + I.svg(pinned ? 'check' : 'pin') + (pinned ? '고정됨' : '고정') + '</button></div>';
    }).join('') + '<div class="tp-note" style="padding:0 4px">실시간 대중교통 연동 대기 · 키가 연결되면 이 목록이 실제 도착 시간으로 바뀝니다.</div>';
    I.mount(live);
  }

  function currentBusStopFromButton(b) {
    if (b && b.dataset && b.dataset.stop) {
      return { id: 'route:' + b.dataset.stop, name: b.dataset.stop, lat: Number(b.dataset.lat) || 0, lng: Number(b.dataset.lng) || 0, lines: b.dataset.route || '', kind: 'bus' };
    }
    return App.busStop;
  }

  function pinBusRoute(route, eta, stops, explicitStop) {
    if (S.settings.busLive === false) { toast('설정에서 버스 나우바 고정이 꺼져 있어요'); return; }
    const stop = explicitStop || App.busStop;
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
    if (window.VeloMapsNav) { try { VeloMapsNav.requestNotification(); } catch (e) {} }
    pushBusPin();
    startBusPinTicker();
    renderBusBanner();
    if (App.view === 'busstop') renderBusStop();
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
    if (window.VeloMapsNav) { try { VeloMapsNav.requestNotification(); } catch (e) {} }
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
    document.body.classList.add('nav-on');
    const hud = $('#navHud'); if (hud) hud.hidden = false;
    setNavMute(Nav.muted);
    setSimButton(true);
    const badge = $('#navBadge'); if (badge) { badge.hidden = false; badge.textContent = '대중교통'; }
    closePanel();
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
    }
  }

  function onSettingSwitch(d) {
    if (!d || !d.id) return;
    const id = d.id;
    if (id === 'navLive' || id === 'busLive' || id === 'widgetAuto') {
      S.setSettings({ [id]: !!d.on }, { immediate: true });
      if (id === 'navLive' && d.on && window.VeloMapsNav) { try { VeloMapsNav.requestNotification(); } catch (e) {} }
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

    html += '<div class="set-block"><div class="set-h"><b>지도 엔진</b><span>engine</span></div>' +
      '<div class="seg"><button type="button" data-act="engine" data-v="osm" class="' + (s.engine !== 'kakao' ? 'on' : '') + '">' + I.svg('map') + '기본 지도</button>' +
      '<button type="button" data-act="engine" data-v="kakao" class="' + (s.engine === 'kakao' ? 'on' : '') + '">' + I.svg('pin') + '카카오맵</button></div>' +
      '<p class="set-note">카카오맵으로 바로 쓸 수 있게 설정돼 있어요. 지도나 검색이 안 뜨면 기본 지도로 바꿔 보세요.</p></div>';

    html += '<div class="set-block"><div class="set-h"><b>지도 스타일</b><span>style</span></div><div class="seg four">' +
      styles.map((x) => '<button type="button" data-act="style" data-v="' + x[0] + '" class="' + (curStyle === x[0] ? 'on' : '') + '">' + I.svg(x[2]) + x[1] + '</button>').join('') + '</div>' +
      '<div class="set-row" style="margin-top:8px"><span>화면 테마<small>시스템을 따르거나 직접 고릅니다</small></span></div>' +
      (window.VeloUI ? VeloUI.tabsHtml('theme', themes.map((t) => ({ key: t[0], label: t[1], icon: t[0] === 'auto' ? 'settings' : (t[0] === 'dark' ? 'moon' : 'sun') })), s.theme || 'auto') : '<div class="seg">' + themes.map((t) => '<button type="button" data-act="theme" data-v="' + t[0] + '" class="' + ((s.theme || 'auto') === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>') +
      '<p class="set-note">다크모드에서는 지도 타일과 상태바·나우바·위젯까지 다크 톤으로 맞춰집니다.</p></div>';

    html += '<div class="set-block"><div class="set-h"><b>나우바 · 라이브 활동</b><span>live updates</span></div>' +
      (window.VeloUI ? (
        VeloUI.switchHtml('navLive', s.navLive !== false, '길안내 나우바 표시', '삼성 나우바·상태바에 다음 안내와 진행률을 띄웁니다') +
        VeloUI.switchHtml('busLive', s.busLive !== false, '버스 실시간 나우바 고정', '고정한 정류장·노선의 도착 시간을 계속 갱신합니다') +
        VeloUI.switchHtml('widgetAuto', s.widgetAuto !== false, '홈 화면 위젯 자동 갱신', '집·회사·최근 검색을 위젯에 바로 반영합니다')
      ) : '') +
      '<p class="set-note">앱에서 처음 켜면 알림 권한을 한 번 요청합니다. 나우바가 안 보이면 설정의 라이브 활동/알림에서 Velo Maps를 허용해 주세요.</p></div>';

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

      // settings
      case 'engine': {
        if (v === S.settings.engine) break;
        S.setSettings({ engine: v }, { immediate: true });
        startEngine(v).then(() => { toast(v === 'kakao' ? '카카오맵으로 전환했어요' : '기본 지도로 전환했어요'); renderSettings(); });
        break;
      }
      case 'style': {
        S.setSettings({ style: v }, { immediate: true });
        if (App.engine) App.engine.setStyle(effectiveStyle());
        updateLayerMenu();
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
      case 'bus-open': { const s0 = (App.transitStops || []).find((x) => String(x.id) === String(id)); if (s0) openBusStop(s0); break; }
      case 'bus-unpin': case 'bs-unpin': unpinBus(); break;
      case 'bs-pin': pinBusRoute(b.dataset.route, b.dataset.eta, b.dataset.stops, currentBusStopFromButton(b)); break;
      case 'bs-refresh': refreshBusStop(); break;
      case 'bs-back': App.view = 'route'; renderRoute(); openPanel(); break;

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
    closePanel();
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
    const key = [st.mode, st.action, st.road, st.distanceText, st.remainText, st.etaText, Math.round(st.progress || 0), st.arrived ? 1 : 0].join('|');
    const now = Date.now();
    if (key === lastNavPush.key && now - lastNavPush.at < 1500) return;
    if (key === lastNavPush.key && now - lastNavPush.at < 350) return;
    lastNavPush = { at: now, key: key };
    try { VeloMapsNav.update(st); } catch (e) {}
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

  function navStart() {
    if (App.route.mode === 'transit') {
      if (!App.route.transitPlan) { toast('먼저 대중교통 경로를 찾아 주세요'); return; }
      startTransitNav();
      return;
    }
    const d = App.route.data;
    if (!d || !d.coords || d.coords.length < 2) { toast('먼저 경로를 찾아 주세요'); return; }
    if (window.VeloMapsNav) { try { VeloMapsNav.requestNotification(); } catch (e) {} }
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
    document.body.classList.add('nav-on');
    $('#navHud').hidden = false;
    setNavMute(Nav.muted);
    setSimButton(false);
    closePanel();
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
    try { window.speechSynthesis.cancel(); } catch (e) {}
    if (Nav.speaking) { try { window.VeloMapsNative && VeloMapsNative.stopSpeak && VeloMapsNative.stopSpeak(); } catch (e) {} }
    if (window.VeloMapsNav) { try { VeloMapsNav.stop(); } catch (e) {} }
    lastNavPush = { at: 0, key: '' };
    if (App.engine) App.engine.resetBearing();
    if (wasOn) pushWidgetState();
    showView('route');
  }

  function navRecenter() {
    if (!Nav.on) return;
    Nav.follow = true;
    Nav.lastCamAt = 0;
    const p = Nav.lastFix || navPointAt(Nav.progress);
    navCamera(p.lat, p.lng, (Nav.lastFix && Nav.lastFix.heading != null) ? Nav.lastFix.heading : navBearingAt(Nav.progress), true);
    toast('시점을 다시 맞췄어요');
  }

  /* ------------------------------------------------------------------ */
  /* geolocation                                                         */
  /* ------------------------------------------------------------------ */
  async function locateAndFollow() {
    if (App.locating) return;
    if (App.fix && !App.follow) { App.follow = true; App.engine.setUser(App.fix, true); $('#gpsBtn').classList.add('on'); return; }
    if (App.fix && App.follow) { App.follow = false; $('#gpsBtn').classList.remove('on'); return; }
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
          if (App.engine) App.engine.setUser(f, App.follow);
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
  function onMapClick(p) {
    if (App.pick.active) return;
    if (App.measure.active) { addMeasurePoint(p); return; }
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => {
      const revPromise = App.engineName === 'kakao' && App.engine.reverse
        ? App.engine.reverse(p.lat, p.lng)
        : Geo.reverse(p.lat, p.lng);
      revPromise.then((rev) => {
        openPlace({
          id: rev.id || ('map:' + p.lat.toFixed(6) + ',' + p.lng.toFixed(6)),
          name: rev.name,
          lat: rev.lat || p.lat,
          lng: rev.lng || p.lng,
          address: rev.address,
          kind: rev.kind || 'point',
          source: rev.source,
          phone: rev.phone,
          url: rev.url,
        }, { from: 'map' });
      });
    }, 180);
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
    closePanel();
  }
  function cancelPick() {
    App.pick.active = false;
    App.pick.target = null;
    $('#pickBar').hidden = true;
    $('#map').classList.remove('picking');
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
    Array.prototype.forEach.call(menu.querySelectorAll('.lm'), (b) => b.classList.toggle('on', b.dataset.style === style));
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
    handleBack: handleBack, performAction: performAction, onNativeStop: onNativeStop,
    // QA / shell hooks
    openBusStop: openBusStop, pinBusRoute: pinBusRoute, unpinBus: unpinBus, tickBusPin: tickBusPin,
    computeTransitPlan: computeTransitPlan, startTransitNav: startTransitNav, stopNav: stopNav, navStart: navStart,
    pushWidgetState: pushWidgetState, renderBusStop: renderBusStop, loadBusArrivals: loadBusArrivals,
    version: VERSION,
  };

  /* boot */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
