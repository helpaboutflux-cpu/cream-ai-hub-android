/* Blocks — Official Brand Home page motion (2026.12.27)
   One curve everywhere: cubic-bezier(0.208, 0, 0.043, 0.997) · 400ms */
(function () {
  'use strict';

  var EASE = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
  var DUR = 400;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function reduce() { return reduceQuery.matches; }
  function $(id) { return document.getElementById(id); }
  function toArray(list) { return Array.prototype.slice.call(list); }
  function readDelay(el) {
    var v = getComputedStyle(el).getPropertyValue('--rd');
    var n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  }

  /* ==================================================================
     Hero entrance sequence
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
     Scroll reveal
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
     Copy feedback — tokens, type rows, CSS snippet
     ================================================================== */

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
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
    void el.offsetWidth;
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

  toArray(document.querySelectorAll('.snippet-copy')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = $(btn.getAttribute('data-copy-target'));
      copyText(target ? target.textContent : '');
      btn.classList.add('is-copied');
      btn.textContent = '복사됨';
      if (btn._copyTimer) window.clearTimeout(btn._copyTimer);
      btn._copyTimer = window.setTimeout(function () {
        btn.classList.remove('is-copied');
        btn.textContent = 'CSS 복사';
      }, 1400);
    });
  });

  /* ==================================================================
     Radius scale preview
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
     Scroll-linked progress, hero parallax, scroll-spy nav
     ================================================================== */

  var scrollFill = $('scrollFill');
  var heroEl = document.querySelector('.hero');
  var heroBlur = document.querySelector('.hero-blur');
  var heroInner = document.querySelector('.hero-inner');
  var navLinks = toArray(document.querySelectorAll('.nav-links a[data-nav]'));
  var spySections = ['brand', 'color', 'type', 'logo', 'icon', 'rules']
    .map(function (id) { return $(id); })
    .filter(Boolean);
  var scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;
    var doc = document.documentElement;
    var y = window.pageYOffset || doc.scrollTop || 0;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var frac = Math.min(1, Math.max(0, y / max));

    if (scrollFill) scrollFill.style.transform = 'scaleX(' + frac.toFixed(4) + ')';

    if (!reduce() && heroEl) {
      var heroH = heroEl.offsetHeight || 800;
      var hy = Math.min(y, heroH);
      if (heroBlur) heroBlur.style.transform = 'translate3d(0,' + (hy * 0.22).toFixed(1) + 'px,0)';
      if (heroInner) {
        heroInner.style.transform = 'translate3d(0,' + (hy * 0.06).toFixed(1) + 'px,0)';
        heroInner.style.opacity = Math.max(0, 1 - (hy / heroH) * 0.55).toFixed(3);
      }
    }

    var activeId = '';
    var mid = y + window.innerHeight * 0.35;
    spySections.forEach(function (sec) {
      if (sec.offsetTop <= mid) activeId = sec.id;
    });
    navLinks.forEach(function (link) {
      var on = link.getAttribute('data-nav') === activeId;
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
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
})();
