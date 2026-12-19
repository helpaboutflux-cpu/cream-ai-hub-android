/* Velo Maps — small shared helpers */
window.U = (function () {
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function fmtDist(m) {
    const n = Number(m) || 0;
    if (n < 950) return Math.max(10, Math.round(n / 10) * 10) + ' m';
    return (n / 1000).toFixed(n < 10000 ? 1 : 0) + ' km';
  }
  function fmtDur(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.round((s % 3600) / 60);
    if (h) return h + '시간' + (m ? ' ' + m + '분' : '');
    return Math.max(1, m) + '분';
  }
  const walkSec = (m) => Math.round((Number(m) || 0) / 1.25); // ~4.5 km/h

  function haversine(a, b) {
    if (!a || !b) return 0;
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const la1 = toRad(a.lat);
    const la2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function debounce(fn, ms) {
    let t = null;
    const wrapped = function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), ms);
    };
    wrapped.cancel = () => clearTimeout(t);
    return wrapped;
  }

  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function readLS(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function writeLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }

  let toastTimer = null;
  function toast(msg, ms) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2200);
  }

  async function fetchJSON(url, opts, timeout) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout || 13000);
    try {
      const res = await fetch(url, Object.assign({ signal: ctrl.signal, headers: { Accept: 'application/json' } }, opts || {}));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(t);
    }
  }

  async function copy(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  async function share(data) {
    try {
      if (window.VeloMapsNative && typeof window.VeloMapsNative.share === 'function') {
        const text = [data.title, data.text, data.url].filter(Boolean).join('\n');
        window.VeloMapsNative.share(text);
        return 'shared';
      }
      if (navigator.share) { await navigator.share(data); return 'shared'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    const ok = await copy(data.url || data.text || '');
    return ok ? 'copied' : 'fail';
  }

  function qs(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function mapLink(p) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('lat', p.lat.toFixed(6));
    url.searchParams.set('lng', p.lng.toFixed(6));
    if (p.name) url.searchParams.set('name', p.name);
    if (p.zoom) url.searchParams.set('z', String(p.zoom));
    return url.toString();
  }

  function externalLinks(p) {
    const kakao = 'https://map.kakao.com/link/to/' + encodeURIComponent(p.name || '도착지') + ',' + p.lat + ',' + p.lng;
    const naver = 'https://map.naver.com/p/search/' + encodeURIComponent(p.name || (p.lat + ',' + p.lng));
    return { kakao, naver };
  }

  function trail(msg) { try { console.log('[velomaps]', msg); } catch (e) {} }

  return {
    $, $$, esc, clamp, fmtDist, fmtDur, walkSec, haversine, debounce, uuid,
    readLS, writeLS, toast, fetchJSON, copy, share, qs, isDark, mapLink, externalLinks, trail,
  };
})();
