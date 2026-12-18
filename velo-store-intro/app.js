/* Velo Store — 공식 소개 페이지 모션
   Velo Flow Water Flow · cubic-bezier(0.208, 0, 0.043, 0.997) · 400ms */
(function () {
  'use strict';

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
          window.setTimeout(function () { el.classList.add('is-settled'); }, DUR + rd + 80);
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
     Scroll-linked progress, hero parallax & nav scrollspy
     ================================================================== */

  var scrollFill = $('scrollFill');
  var heroEl = document.querySelector('.hero');
  var heroBlur = document.querySelector('.hero-blur');
  var heroInner = document.querySelector('.hero-inner');
  var navLinks = toArray(document.querySelectorAll('.nav-links a'));
  var spySections = ['features', 'apps', 'preview', 'download'].map(function (id) { return $(id); });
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

    var probe = y + (window.innerHeight || doc.clientHeight) * 0.35;
    var current = '';
    spySections.forEach(function (sec) {
      if (sec && sec.offsetTop <= probe) current = sec.id;
    });
    navLinks.forEach(function (a) {
      if (current && a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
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
