/* Velo Maps — Cloudflare Worker API client (velomaps-api)
   Public-data keys never touch the page or the APK: the worker holds them.
   Base URL lives in Store.settings.apiBase (DEFAULT_SETTINGS). */
window.Api = (function () {
  const U = window.U;

  function base() {
    const st = (window.Store && window.Store.settings) || {};
    return String(st.apiBase || '').replace(/\/+$/, '');
  }

  function qs(params) {
    const p = new URLSearchParams();
    Object.keys(params || {}).forEach((k) => {
      const v = params[k];
      if (v == null || v === '') return;
      p.set(k, String(v));
    });
    return p.toString();
  }

  async function get(path, params, timeout) {
    const b = base();
    if (!b) return null;
    try {
      return await U.fetchJSON(b + path + (params ? '?' + qs(params) : ''), null, timeout || 4000);
    } catch (e) {
      return null;
    }
  }

  /** Worker /tago → returns a data.go.kr shaped payload (so Geo.tagoItems works unchanged). */
  async function tagoRaw(endpoint, params, timeout) {
    const d = await get('/tago', Object.assign({ endpoint: endpoint }, params || {}), timeout || 9000);
    if (!d) return null;
    if (d.ok) {
      return { response: { header: { resultCode: '00', resultMsg: 'NORMAL SERVICE.' }, body: { items: { item: d.items || [] }, totalCount: d.totalCount || (d.items || []).length } } };
    }
    return { __vmError: d, response: { header: { resultCode: String(d.code || 'ERR'), resultMsg: d.error || '' }, body: { items: {}, totalCount: 0 } } };
  }

  /** Place detail (hours/menu/facilities) — short timeout: the sheet is already on screen. */
  const place = (id, opts) => get('/place', { id: id }, (opts && opts.timeout) || 3000);
  const traffic = (params) => get('/traffic', params || {}, 8000);
  const cctv = (bbox, road, type) => get('/cctv', { bbox: bbox, road: road || 'ex', type: type || '1' }, 16000);
  const subway = (name, timeout) => get('/subway', { name: name }, timeout || 4000);
  const exits = (lat, lng, r, timeout) => get('/exits', { lat: Number(lat).toFixed(5), lng: Number(lng).toFixed(5), r: r || 420 }, timeout || 3000);
  /** Edge transit planner — one request: nearby TAGO stops + route lists (+ midpoint) in parallel. */
  const transit = (fx, fy, tx, ty, opts) => get('/transit', {
    fx: Number(fx).toFixed(5), fy: Number(fy).toFixed(5), tx: Number(tx).toFixed(5), ty: Number(ty).toFixed(5),
    k: (opts && opts.k) || 2, mk: (opts && opts.mk) || 2,
  }, (opts && opts.timeout) || 14000);
  const health = () => get('/health', null, 6000);
  /** Route hazards: speed cameras · bumps · toll booths · expressway incidents. */
  const alerts = (poly, r, opts) => get('/alerts', { poly: poly, r: r || 120 }, (opts && opts.timeout) || 9000);
  function cctvImg(url) {
    const b = base();
    if (!b || !url) return '';
    return b + '/cctv/img?u=' + encodeURIComponent(url);
  }

  return { base, get, tagoRaw, place, traffic, cctv, cctvImg, subway, exits, transit, alerts, health };
})();
