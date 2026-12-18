/* Velo Flow — page motion & Water Flow interactive demo
   One curve everywhere: cubic-bezier(0.208, 0, 0.043, 0.997) · 400ms */
(function () {
  'use strict';

  var EASE = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
  var DUR = 400;
  var SWITCH_DUR = 360;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function reduce() { return reduceQuery.matches; }
  function dur(ms) { return reduce() ? 1 : ms; }
  function $(id) { return document.getElementById(id); }
  function toArray(list) { return Array.prototype.slice.call(list); }
  function readDelay(el) {
    var v = getComputedStyle(el).getPropertyValue('--rd');
    var n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  }

  /* ==================================================================
     Hero entrance sequence — eyebrow → title → lead → desc → CTA → facts
     ================================================================== */

  var heroSeqs = toArray(document.querySelectorAll('.hero-seq'));

  function runHero() {
    if (!heroSeqs.length) return;
    if (reduce()) {
      heroSeqs.forEach(function (el) { el.classList.add('is-ready', 'is-settled'); });
      return;
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        heroSeqs.forEach(function (el) {
          el.classList.remove('is-settled');
          el.classList.add('is-ready');
          var rd = readDelay(el);
          window.setTimeout(function () {
            el.classList.add('is-settled');
          }, DUR + rd + 80);
        });
      });
    });
  }

  runHero();

  /* ==================================================================
     Scroll reveal — every section, card and row flows in once
     ================================================================== */

  var revealEls = toArray(document.querySelectorAll('[data-reveal]'));
  var revealGroups = toArray(document.querySelectorAll('[data-reveal-group]'));

  function groupCols(group) {
    var cs = getComputedStyle(group);
    if (cs.display && cs.display.indexOf('grid') !== -1) {
      var cols = (cs.gridTemplateColumns || '').trim().split(/\s+/).filter(Boolean).length;
      return Math.max(1, cols);
    }
    return 1;
  }

  function applyStagger(group, onlyPending) {
    var cols = groupCols(group);
    toArray(group.children).forEach(function (el, i) {
      if (!el.hasAttribute('data-reveal')) return;
      if (onlyPending && el.classList.contains('is-in')) return;
      /* stagger per visual row, 36ms steps, capped so long lists stay snappy */
      var row = Math.floor(i / cols);
      el.style.setProperty('--rd', (Math.min(row, 4) * 36) + 'ms');
    });
  }

  function settleReveal(el) {
    if (el.classList.contains('is-settled')) return;
    var total = DUR + readDelay(el) + 80;
    window.setTimeout(function () { el.classList.add('is-settled'); }, total);
  }

  if (!('IntersectionObserver' in window) || reduce()) {
    revealEls.forEach(function (el) { el.classList.add('is-in', 'is-settled'); });
  } else {
    revealGroups.forEach(function (group) { applyStagger(group, false); });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-in');
        settleReveal(el);
        revealObserver.unobserve(el);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });

    var staggerTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(staggerTimer);
      staggerTimer = window.setTimeout(function () {
        revealGroups.forEach(function (group) { applyStagger(group, true); });
      }, 180);
    });
  }

  /* ==================================================================
     Page router — Velo Soft views: home · products · velo-flow · news
     Nav tabs and legacy hashes (#demo, #specs, #principles …) all route.
     ================================================================== */

  var VIEW_IDS = { home: 'view-home', products: 'view-products', 'velo-flow': 'view-velo-flow', news: 'view-news' };
  var VIEW_TITLES = {
    home: 'Velo Soft — 매일 쓰는 도구를 직접 만드는 프로덕트 브랜드',
    products: '제품 — Velo Soft',
    'velo-flow': 'Velo Flow — Velo Soft 디자인 언어',
    news: '소식 — Velo Soft'
  };
  var HASH_ROUTES = {
    '': 'home', 'home': 'home', 'top': 'home',
    'products': 'products', 'ecosystem': 'products',
    'velo-flow': 'velo-flow', 'water-flow': 'velo-flow', 'demo': 'velo-flow', 'specs': 'velo-flow', 'principles': 'velo-flow',
    'news': 'news'
  };
  var HASH_SECTION = { 'demo': 'water-flow' };
  var LEAVE_MS = 180;
  var navLinks = toArray(document.querySelectorAll('.nav-links a[data-nav]'));
  var viewEls = {};
  Object.keys(VIEW_IDS).forEach(function (k) { viewEls[k] = $(VIEW_IDS[k]); });
  var activeView = '';
  var viewToken = 0;

  function routeFromHash(hash) {
    var key = String(hash || '').replace(/^#/, '');
    if (!HASH_ROUTES.hasOwnProperty(key)) return { view: 'home', target: '' };
    var view = HASH_ROUTES[key];
    var target = key ? (HASH_SECTION[key] || key) : '';
    return { view: view, target: target };
  }

  function setNav(viewName) {
    navLinks.forEach(function (a) {
      if (a.getAttribute('data-nav') === viewName) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function scrollOffset() {
    var nav = document.querySelector('.topnav');
    return (nav ? nav.offsetHeight : 60) + 14;
  }

  function scrollToSection(id, behavior) {
    var el = id ? $(id) : null;
    if (!el) { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); return; }
    var y = window.pageYOffset + el.getBoundingClientRect().top - scrollOffset();
    window.scrollTo({ top: Math.max(0, y), left: 0, behavior: behavior || 'auto' });
  }

  function docTop(el) {
    var y = 0;
    while (el) { y += el.offsetTop; el = el.offsetParent; }
    return y;
  }

  function prepareView(viewEl) {
    if (!viewEl) return;
    /* Stagger depends on the visible grid columns, so recompute once the view is laid out. */
    toArray(viewEl.querySelectorAll('[data-reveal-group]')).forEach(function (group) { applyStagger(group, true); });
    /* Elements already in the viewport reveal right away; the observer handles the rest.
       offsetTop ignores the transition transforms, so this is stable mid-flight. */
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
    var limit = sy + vh * 0.97;
    toArray(viewEl.querySelectorAll('[data-reveal]')).forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      var top = docTop(el);
      if (top < limit && top + el.offsetHeight > sy) {
        el.classList.add('is-in');
        settleReveal(el);
      }
    });
  }

  function activateInstant(viewName, target) {
    Object.keys(viewEls).forEach(function (k) {
      var el = viewEls[k];
      if (!el) return;
      el.hidden = k !== viewName;
      el.classList.remove('view-entering', 'view-leaving');
    });
    activeView = viewName;
    document.title = VIEW_TITLES[viewName];
    setNav(viewName);
    if (target) scrollToSection(target, 'auto');
    prepareView(viewEls[viewName]);
    requestScrollUpdate();
  }

  function navigate(viewName, target, opts) {
    opts = opts || {};
    var nextEl = viewEls[viewName];
    if (!nextEl) return;
    if (opts.instant) { activateInstant(viewName, target); return; }
    if (viewName === activeView) {
      if (target) scrollToSection(target, reduce() ? 'auto' : 'smooth');
      else window.scrollTo({ top: 0, left: 0, behavior: reduce() ? 'auto' : 'smooth' });
      return;
    }
    var prevEl = viewEls[activeView];
    var my = ++viewToken;
    activeView = viewName;
    document.title = VIEW_TITLES[viewName];
    setNav(viewName);

    /* Any view left over from a rapid earlier tap is put away right now. */
    Object.keys(viewEls).forEach(function (k) {
      var el = viewEls[k];
      if (!el || el === prevEl || k === viewName) return;
      el.hidden = true;
      el.classList.remove('view-entering', 'view-leaving');
    });

    function enter() {
      if (my !== viewToken) return;
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      nextEl.hidden = false;
      if (reduce()) {
        nextEl.classList.remove('view-entering', 'view-leaving');
        if (target) scrollToSection(target, 'auto');
        prepareView(nextEl);
        requestScrollUpdate();
        return;
      }
      nextEl.classList.remove('view-leaving');
      nextEl.classList.add('view-entering');
      void nextEl.offsetWidth; /* commit the entering state before the Water Flow transition */
      if (target) scrollToSection(target, 'auto');
      prepareView(nextEl);
      requestScrollUpdate();
      window.requestAnimationFrame(function () {
        if (my !== viewToken) return;
        window.requestAnimationFrame(function () {
          if (my !== viewToken) return;
          nextEl.classList.remove('view-entering');
          prepareView(nextEl); /* now the view sits at its resting position */
          requestScrollUpdate();
        });
      });
    }

    if (!prevEl || reduce()) {
      if (prevEl) {
        prevEl.hidden = true;
        prevEl.classList.remove('view-entering', 'view-leaving');
      }
      enter();
      return;
    }
    prevEl.classList.add('view-leaving');
    window.setTimeout(function () {
      if (my !== viewToken) return;
      prevEl.hidden = true;
      prevEl.classList.remove('view-leaving', 'view-entering');
      enter();
    }, LEAVE_MS);
  }

  function routeFromLocation(instant) {
    var r = routeFromHash(location.hash);
    navigate(r.view, r.target, { instant: !!instant });
  }

  window.addEventListener('hashchange', function () { routeFromLocation(false); });

  navLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var viewName = a.getAttribute('data-nav');
      if (a.getAttribute('href') === location.hash) {
        /* Re-selecting the tab that is already open scrolls back to the top. */
        e.preventDefault();
        navigate(viewName, '', {});
      }
    });
  });

  (function initRoute() {
    var r = routeFromHash(location.hash);
    var hasSection = r.target && $(r.target);
    if (r.view === 'home' && !hasSection) {
      activeView = 'home';
      document.title = VIEW_TITLES.home;
      setNav('home');
      prepareView(viewEls.home);
    } else {
      activateInstant(r.view, hasSection ? r.target : '');
    }
    /* A deep link is scrolled before the web font swaps in; once Pretendard is ready,
       settle the same section again unless the reader has already scrolled away. */
    if (hasSection && document.fonts && document.fonts.ready) {
      var wasY = window.scrollY;
      document.fonts.ready.then(function () {
        if (Math.abs(window.scrollY - wasY) > 2) return;
        var now = routeFromHash(location.hash);
        if (now.view === activeView && now.target && $(now.target)) scrollToSection(now.target, 'auto');
      });
    }
  })();

  /* ==================================================================
     Copy feedback — typography specs and colour tokens (inline, no popup)
     ================================================================== */

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { legacyCopy(text); });
    }
    legacyCopy(text);
    return Promise.resolve();
  }

  toArray(document.querySelectorAll('.copy-flag')).forEach(function (flag) {
    flag.textContent = '';
  });

  function flashCopied(el, flag) {
    el.classList.remove('is-copied');
    void el.offsetWidth; /* restart the pulse animation on repeat clicks */
    el.classList.add('is-copied');
    if (flag) flag.textContent = '복사됨';
    if (el._copyTimer) window.clearTimeout(el._copyTimer);
    el._copyTimer = window.setTimeout(function () {
      el.classList.remove('is-copied');
      if (flag) flag.textContent = '';
    }, 1400);
  }

  toArray(document.querySelectorAll('.type-row')).forEach(function (row) {
    row.addEventListener('click', function () {
      copyText(row.getAttribute('data-copy') || '');
      flashCopied(row, row.querySelector('.copy-flag'));
    });
  });

  toArray(document.querySelectorAll('.token-btn')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-hex') || '');
      flashCopied(btn, btn.querySelector('.token-flag'));
    });
  });

  /* ==================================================================
     Radius scale preview — corners & size morph with the Water Flow curve
     ================================================================== */

  var radiusRows = toArray(document.querySelectorAll('.radius-row'));
  var radiusShape = $('radiusShape');
  var radiusName = $('radiusName');
  var radiusSpec = $('radiusSpec');
  var radiusSelected = radiusRows.filter(function (b) { return b.classList.contains('is-active'); })[0] || radiusRows[0];

  function applyRadius(btn, animateReadout) {
    if (!btn || !radiusShape) return;
    var r = btn.getAttribute('data-radius');
    var w = btn.getAttribute('data-w');
    var h = btn.getAttribute('data-h');
    radiusShape.style.width = w + 'px';
    radiusShape.style.height = h + 'px';
    radiusShape.style.borderRadius = r + 'px';
    if (radiusName) radiusName.textContent = btn.getAttribute('data-name') || '';
    if (radiusSpec) radiusSpec.textContent = r + 'px · ' + w + ' × ' + h;
    if (animateReadout && !reduce() && radiusSpec && radiusSpec.animate) {
      radiusSpec.animate(
        [{ opacity: 0.2, transform: 'translate3d(4px, 0, 0)' }, { opacity: 1, transform: 'none' }],
        { duration: 360, easing: EASE }
      );
    }
  }

  function selectRadius(btn) {
    if (!btn) return;
    radiusSelected = btn;
    radiusRows.forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    applyRadius(btn, true);
  }

  radiusRows.forEach(function (btn) {
    btn.addEventListener('mouseenter', function () { applyRadius(btn, true); });
    btn.addEventListener('mouseleave', function () { applyRadius(radiusSelected, false); });
    btn.addEventListener('focus', function () { applyRadius(btn, true); });
    btn.addEventListener('blur', function () { applyRadius(radiusSelected, false); });
    btn.addEventListener('click', function () { selectRadius(btn); });
  });

  if (radiusSelected) {
    radiusRows.forEach(function (b) {
      var on = b === radiusSelected;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    applyRadius(radiusSelected, false);
  }

  /* ==================================================================
     Scroll-linked progress & hero parallax (home view only)
     ================================================================== */

  var scrollFill = $('scrollFill');
  var heroEl = document.querySelector('.hero');
  var heroBlur = document.querySelector('.hero-blur');
  var heroInner = document.querySelector('.hero-inner');
  var scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;
    var doc = document.documentElement;
    var y = window.pageYOffset || doc.scrollTop || 0;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var frac = Math.min(1, Math.max(0, y / max));

    if (scrollFill) scrollFill.style.transform = 'scaleX(' + frac.toFixed(4) + ')';

    if (!reduce() && heroEl && activeView === 'home') {
      var heroH = heroEl.offsetHeight || 800;
      var hy = Math.min(y, heroH);
      if (heroBlur) heroBlur.style.transform = 'translate3d(0,' + (hy * 0.22).toFixed(1) + 'px,0)';
      if (heroInner) {
        heroInner.style.transform = 'translate3d(0,' + (hy * 0.06).toFixed(1) + 'px,0)';
        heroInner.style.opacity = Math.max(0, 1 - (hy / heroH) * 0.55).toFixed(3);
      }
    }
  }

  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  window.addEventListener('load', requestScrollUpdate);
  updateScrollEffects();

  /* ==================================================================
     Water Flow demo — shared-element FLIP flight (cover) + panel inflate
     ================================================================== */

  var stage = $('demoStage');
  var board = $('flowDemo');
  if (!stage || !board) return;

  var panelFull = $('panelFull');
  var panelInfo = $('panelInfo');
  var bigCover = $('bigCover');
  var bigCoverBtn = $('bigCoverBtn');
  var miniCover = $('miniCover');
  var panelMini = $('panelMini');
  var expandBtn = $('expandBtn');
  var collapseBtn = $('collapseBtn');
  var playBtn = $('playBtn');
  var miniPlayBtn = $('miniPlayBtn');
  var prevBtn = $('prevBtn');
  var nextBtn = $('nextBtn');
  var bigTitle = $('bigTitle');
  var bigArtist = $('bigArtist');
  var timeCur = $('timeCur');
  var timeTot = $('timeTot');
  var progressFill = $('progressFill');
  var miniTitle = $('miniTitle');
  var miniSub = $('miniSub');
  var demoStatus = $('demoStatus');

  var cards = toArray(document.querySelectorAll('.album-card'));

  var ORDER = ['a', 'b', 'c'];
  var ALBUMS = {
    a: { title: '새벽 드라이브', sub: 'Velo Music · 14곡', artist: 'Velo Music · 14곡 · 42분', cur: '1:24', tot: '42:00', pct: 34 },
    b: { title: '느린 오후', sub: 'Velo Music · 9곡', artist: 'Velo Music · 9곡 · 31분', cur: '0:52', tot: '31:00', pct: 19 },
    c: { title: '깊은 집중', sub: 'Velo Music · 18곡', artist: 'Velo Music · 18곡 · 58분', cur: '2:07', tot: '58:00', pct: 27 }
  };

  var flying = document.createElement('span');
  flying.className = 'flying-cover';
  flying.setAttribute('aria-hidden', 'true');
  board.appendChild(flying);

  var state = { expanded: false, album: 'a', playing: false, busy: false };

  function radiusPx(el) {
    return parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  }

  function announce(msg) {
    if (demoStatus) demoStatus.textContent = msg;
  }

  function setAlbumUI(key) {
    var a = ALBUMS[key];
    if (!a) return;
    state.album = key;
    stage.dataset.album = key;
    bigTitle.textContent = a.title;
    bigArtist.textContent = a.artist;
    timeCur.textContent = a.cur;
    timeTot.textContent = a.tot;
    progressFill.style.width = a.pct + '%';
    miniTitle.textContent = a.title;
    miniSub.textContent = a.sub;
    bigCover.className = 'cover-art album-' + key;
    miniCover.className = 'cover-art album-' + key;
    bigCoverBtn.setAttribute('aria-label', a.title + ' 커버 — 눌러서 미니 플레이어로 접기');
    cards.forEach(function (card) {
      card.setAttribute('aria-pressed', card.dataset.album === key ? 'true' : 'false');
    });
  }

  function setPlaying(on) {
    state.playing = on;
    [playBtn, miniPlayBtn].forEach(function (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? '일시정지' : '재생');
    });
  }

  /* Shared-element flight: the one cover travels from source rect to target rect.
     The element is laid out at the target size and FLIP-scaled from the source. */
  function flyCover(sourceEl, targetEl, key, durationMs, onDone) {
    var d = dur(durationMs);
    var base = board.getBoundingClientRect();
    var s = sourceEl.getBoundingClientRect();
    var t = targetEl.getBoundingClientRect();
    var tw = t.width;
    var th = t.height;
    if (!tw || !th) { if (onDone) onDone(); return; }

    var sx = s.width / tw;
    var sy = s.height / th;
    var dx = s.left - t.left;
    var dy = s.top - t.top;
    var rSource = radiusPx(sourceEl);
    var rTarget = radiusPx(targetEl) || 18;

    flying.className = 'flying-cover cover-art album-' + key;
    flying.style.left = (t.left - base.left) + 'px';
    flying.style.top = (t.top - base.top) + 'px';
    flying.style.width = tw + 'px';
    flying.style.height = th + 'px';
    flying.style.borderRadius = rTarget + 'px';
    flying.style.opacity = '1';

    var from = {
      transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + sx + ', ' + sy + ')',
      borderRadius: (rSource / sx) + 'px'
    };
    var to = {
      transform: 'translate(0px, 0px) scale(1, 1)',
      borderRadius: rTarget + 'px'
    };

    var anim = flying.animate([from, to], { duration: d, easing: EASE, fill: 'both' });
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      flying.style.opacity = '0';
      try { anim.cancel(); } catch (e) { /* ignore */ }
      if (onDone) onDone();
    }
    anim.onfinish = finish;
    window.setTimeout(finish, d + 150);
  }

  function miniHeight() {
    return panelMini.offsetHeight || 72;
  }

  /* On small screens the stage sits below the album rail; bring it into view
     when it opens so the whole Water Flow can be seen. */
  function ensureStageVisible() {
    var r = stage.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var navH = 60;
    if (r.top < navH + 8 || r.bottom > vh - 8) {
      var top = window.pageYOffset + r.top - Math.max(navH + 12, (vh - r.height) / 2);
      window.scrollTo({ top: Math.max(0, top), behavior: reduce() ? 'auto' : 'smooth' });
    }
  }

  /* The white panel box inflates from the mini bar strip to the full stage. */
  function animatePanel(expand) {
    if (reduce()) return;
    var h = panelFull.offsetHeight;
    var strip = Math.max(0, h - miniHeight());
    var fullClip = 'inset(0px 0px 0px 0px round 18px)';
    var stripClip = 'inset(' + strip + 'px 0px 0px 0px round 18px)';
    var frames = expand
      ? [{ clipPath: stripClip }, { clipPath: fullClip }]
      : [{ clipPath: fullClip }, { clipPath: stripClip }];
    var anim = panelFull.animate(frames, { duration: DUR, easing: EASE, fill: 'both' });
    var ended = false;
    function end() {
      if (ended) return;
      ended = true;
      try { anim.cancel(); } catch (e) { /* ignore */ }
    }
    anim.onfinish = end;
    window.setTimeout(end, DUR + 150);
  }

  function expand(key, sourceEl) {
    if (state.busy || state.expanded) return;
    state.busy = true;
    var src = sourceEl || miniCover;

    setAlbumUI(key);
    bigCover.style.visibility = 'hidden';
    src.style.visibility = 'hidden';
    stage.dataset.state = 'expanded';
    state.expanded = true;
    expandBtn.setAttribute('aria-expanded', 'true');

    ensureStageVisible();
    animatePanel(true);
    flyCover(src, bigCoverBtn, key, DUR, function () {
      bigCover.style.visibility = '';
      src.style.visibility = '';
      state.busy = false;
      announce(ALBUMS[key].title + ' 앨범을 펼쳤습니다.');
    });
  }

  function switchAlbum(key, sourceEl) {
    if (state.busy) return;
    state.busy = true;
    var src = sourceEl || miniCover;

    setAlbumUI(key);
    bigCover.style.visibility = 'hidden';
    src.style.visibility = 'hidden';

    if (!reduce()) {
      panelInfo.animate(
        [{ opacity: 0.2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 420, easing: EASE }
      );
    }

    flyCover(src, bigCoverBtn, key, SWITCH_DUR, function () {
      bigCover.style.visibility = '';
      src.style.visibility = '';
      state.busy = false;
      announce(ALBUMS[key].title + ' 앨범으로 바꿨습니다.');
    });
  }

  function collapse() {
    if (state.busy || !state.expanded) return;
    state.busy = true;
    bigCover.style.visibility = 'hidden';
    stage.dataset.state = 'collapsed';
    state.expanded = false;
    expandBtn.setAttribute('aria-expanded', 'false');

    animatePanel(false);
    flyCover(bigCoverBtn, miniCover, state.album, DUR, function () {
      bigCover.style.visibility = '';
      state.busy = false;
      announce('미니 플레이어로 접었습니다.');
    });
  }

  function stepAlbum(dir) {
    var i = ORDER.indexOf(state.album);
    var key = ORDER[(i + dir + ORDER.length) % ORDER.length];
    var card = cards.filter(function (c) { return c.dataset.album === key; })[0];
    var coverEl = card ? card.querySelector('.cover-art') : miniCover;
    if (state.expanded) {
      if (key === state.album) return;
      switchAlbum(key, coverEl);
    } else {
      expand(key, coverEl);
    }
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      var key = card.dataset.album;
      var coverEl = card.querySelector('.cover-art');
      if (!state.expanded) {
        expand(key, coverEl);
      } else if (key !== state.album) {
        switchAlbum(key, coverEl);
      }
    });
  });

  expandBtn.addEventListener('click', function () {
    if (!state.expanded) expand(state.album, miniCover);
  });
  bigCoverBtn.addEventListener('click', collapse);
  collapseBtn.addEventListener('click', collapse);

  playBtn.addEventListener('click', function () { setPlaying(!state.playing); });
  miniPlayBtn.addEventListener('click', function () { setPlaying(!state.playing); });
  prevBtn.addEventListener('click', function () { stepAlbum(-1); });
  nextBtn.addEventListener('click', function () { stepAlbum(1); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.expanded) collapse();
  });

  setAlbumUI('a');
  setPlaying(false);
})();
