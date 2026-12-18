/* Velo Flow — Water Flow interactive demo
   Shared-element FLIP flight (cover) + panel inflate with one curve:
   cubic-bezier(0.208, 0, 0.043, 0.997) · 640ms */
(function () {
  'use strict';

  var stage = document.getElementById('demoStage');
  var board = document.getElementById('flowDemo');
  if (!stage || !board) return;

  var panelFull = document.getElementById('panelFull');
  var panelInfo = document.getElementById('panelInfo');
  var bigCover = document.getElementById('bigCover');
  var bigCoverBtn = document.getElementById('bigCoverBtn');
  var miniCover = document.getElementById('miniCover');
  var panelMini = document.getElementById('panelMini');
  var expandBtn = document.getElementById('expandBtn');
  var collapseBtn = document.getElementById('collapseBtn');
  var playBtn = document.getElementById('playBtn');
  var miniPlayBtn = document.getElementById('miniPlayBtn');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var bigTitle = document.getElementById('bigTitle');
  var bigArtist = document.getElementById('bigArtist');
  var timeCur = document.getElementById('timeCur');
  var timeTot = document.getElementById('timeTot');
  var progressFill = document.getElementById('progressFill');
  var miniTitle = document.getElementById('miniTitle');
  var miniSub = document.getElementById('miniSub');
  var demoStatus = document.getElementById('demoStatus');

  var cards = Array.prototype.slice.call(document.querySelectorAll('.album-card'));

  var ORDER = ['a', 'b', 'c'];
  var ALBUMS = {
    a: { title: '새벽 드라이브', sub: 'Velo Music · 14곡', artist: 'Velo Music · 14곡 · 42분', cur: '1:24', tot: '42:00', pct: 34 },
    b: { title: '느린 오후', sub: 'Velo Music · 9곡', artist: 'Velo Music · 9곡 · 31분', cur: '0:52', tot: '31:00', pct: 19 },
    c: { title: '깊은 집중', sub: 'Velo Music · 18곡', artist: 'Velo Music · 18곡 · 58분', cur: '2:07', tot: '58:00', pct: 27 }
  };

  var EASE = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
  var DUR = 640;
  var SWITCH_DUR = 560;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  var flying = document.createElement('span');
  flying.className = 'flying-cover';
  flying.setAttribute('aria-hidden', 'true');
  board.appendChild(flying);

  var state = { expanded: false, album: 'a', playing: false, busy: false };

  function reduce() { return reduceQuery.matches; }
  function dur(ms) { return reduce() ? 1 : ms; }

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
