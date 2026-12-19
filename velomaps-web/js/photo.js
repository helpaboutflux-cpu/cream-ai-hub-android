/* Velo Maps — real place photos.
   Order: Foursquare (optional key) → Mapillary (optional token) → mini map preview. */
window.Photo = (function () {
  const U = window.U;
  const cache = new Map();
  const key = (lat, lng) => lat.toFixed(4) + ',' + lng.toFixed(4);

  async function foursquarePhoto(lat, lng, name, token) {
    if (!token) return null;
    const params = new URLSearchParams({ ll: lat + ',' + lng, radius: '150', limit: '6' });
    if (name) params.set('query', name);
    const data = await U.fetchJSON('https://api.foursquare.com/v3/places/search?' + params.toString(), {
      headers: { Authorization: token, Accept: 'application/json' },
    }, 9000);
    const results = (data && data.results) || [];
    if (!results.length) return null;
    const best = results[0];
    const photos = await U.fetchJSON('https://api.foursquare.com/v3/places/' + encodeURIComponent(best.fsq_id) + '/photos?limit=1', {
      headers: { Authorization: token, Accept: 'application/json' },
    }, 9000);
    const p = Array.isArray(photos) ? photos[0] : null;
    if (!p || !p.prefix) return null;
    return {
      url: p.prefix + '900x500' + (p.suffix || ''),
      title: best.name || name || 'Foursquare 사진',
      link: 'https://foursquare.com/v/' + encodeURIComponent(best.fsq_id),
      source: 'Foursquare',
    };
  }

  async function mapillaryPhoto(lat, lng, token) {
    if (!token) return null;
    const fields = 'id,thumb_1024_url,captured_at,geometry,is_pano,quality_score';
    const fetchBox = async (d) => {
      const bbox = [lng - d, lat - d, lng + d, lat + d].join(',');
      const data = await U.fetchJSON(
        'https://graph.mapillary.com/images?access_token=' + encodeURIComponent(token) +
        '&fields=' + fields + '&bbox=' + bbox + '&limit=50', null, 9000);
      return (data && data.data) || [];
    };
    let items = await fetchBox(0.0012);
    if (!items.length) items = await fetchBox(0.0032);
    if (!items.length) return null;
    const here = { lat: lat, lng: lng };
    const scored = [];
    items.forEach((it) => {
      const g = it.geometry && it.geometry.coordinates;
      if (!g || !it.thumb_1024_url) return;
      const dist = U.haversine(here, { lat: g[1], lng: g[0] });
      if (dist > 320) return;
      const q = Number(it.quality_score) || 0;
      const at = Number(it.captured_at) || 0;
      const year = at ? new Date(at).getFullYear() : 0;
      const fresh = year >= 2022 ? 0.6 : (year >= 2019 ? 0.3 : 0);
      scored.push({ it: it, pano: it.is_pano ? 1 : 0, rank: q + fresh - Math.min(dist, 320) / 3200, dist: dist });
    });
    if (!scored.length) return null;
    // 일반 사진 우선 → 품질·최신도·거리 순으로 고른다.
    scored.sort((a, b) => (a.pano - b.pano) || (b.rank - a.rank));
    const best = scored[0].it;
    const when = best.captured_at ? new Date(Number(best.captured_at)).toISOString().slice(0, 10) : '';
    return {
      url: best.thumb_1024_url,
      title: 'Mapillary 기여자' + (when ? ' · ' + when : ''),
      link: 'https://www.mapillary.com/app/?focus=photo&pKey=' + encodeURIComponent(best.id),
      source: 'Mapillary',
    };
  }

  async function mapillaryPhotos(lat, lng, token, limit) {
    if (!token) return [];
    const max = limit || 6;
    const fields = 'id,thumb_1024_url,captured_at,geometry,is_pano,quality_score';
    const fetchBox = async (d) => {
      const bbox = [lng - d, lat - d, lng + d, lat + d].join(',');
      const data = await U.fetchJSON(
        'https://graph.mapillary.com/images?access_token=' + encodeURIComponent(token) +
        '&fields=' + fields + '&bbox=' + bbox + '&limit=50', null, 9000);
      return (data && data.data) || [];
    };
    let items = await fetchBox(0.0012);
    if (items.length < 3) {
      const wider = await fetchBox(0.0032).catch(() => []);
      const seen = new Set(items.map((x) => x.id));
      wider.forEach((x) => { if (!seen.has(x.id)) items.push(x); });
    }
    if (!items.length) return [];
    const here = { lat: lat, lng: lng };
    const scored = [];
    items.forEach((it) => {
      const g = it.geometry && it.geometry.coordinates;
      if (!g || !it.thumb_1024_url) return;
      const dist = U.haversine(here, { lat: g[1], lng: g[0] });
      if (dist > 320) return;
      const q = Number(it.quality_score) || 0;
      const at = Number(it.captured_at) || 0;
      const year = at ? new Date(at).getFullYear() : 0;
      const fresh = year >= 2022 ? 0.6 : (year >= 2019 ? 0.3 : 0);
      scored.push({ it: it, pano: it.is_pano ? 1 : 0, rank: q + fresh - Math.min(dist, 320) / 3200, dist: dist });
    });
    if (!scored.length) return [];
    scored.sort((a, b) => (a.pano - b.pano) || (b.rank - a.rank));
    const out = [];
    const seenUrl = new Set();
    for (let i = 0; i < scored.length && out.length < max; i++) {
      const best = scored[i].it;
      if (seenUrl.has(best.thumb_1024_url)) continue;
      seenUrl.add(best.thumb_1024_url);
      const when = best.captured_at ? new Date(Number(best.captured_at)).toISOString().slice(0, 10) : '';
      out.push({
        url: best.thumb_1024_url,
        title: 'Mapillary 기여자' + (when ? ' · ' + when : ''),
        link: 'https://www.mapillary.com/app/?focus=photo&pKey=' + encodeURIComponent(best.id),
        source: 'Mapillary',
        capturedAt: when,
      });
    }
    return out;
  }

  async function photosFor(lat, lng, opts) {
    const o = opts || {};
    const k = 'multi|' + key(lat, lng) + '|' + (o.name || '') + '|' + (o.foursquareKey ? 'f' : '') + (o.mapillaryToken ? 'm' : '');
    if (cache.has(k)) return cache.get(k);
    let list = [];
    if (o.mapillaryToken) {
      try { list = await mapillaryPhotos(lat, lng, o.mapillaryToken, 6); } catch (e) { list = []; }
    }
    if (!list.length && o.foursquareKey) {
      try {
        const one = await foursquarePhoto(lat, lng, o.name, o.foursquareKey);
        if (one && one.url) list = [one];
      } catch (e) {}
    }
    cache.set(k, list);
    return list;
  }

  async function photoFor(lat, lng, opts) {
    const o = opts || {};
    const k = key(lat, lng) + '|' + (o.name || '') + '|' + (o.foursquareKey ? 'f' : '') + (o.mapillaryToken ? 'm' : '');
    if (cache.has(k)) return cache.get(k);
    const tries = [];
    if (o.foursquareKey) tries.push(() => foursquarePhoto(lat, lng, o.name, o.foursquareKey));
    if (o.mapillaryToken) tries.push(() => mapillaryPhoto(lat, lng, o.mapillaryToken));
    let found = null;
    for (let i = 0; i < tries.length; i++) {
      try { found = await tries[i](); } catch (e) { found = null; }
      if (found && found.url) break;
    }
    cache.set(k, found);
    return found;
  }

  /** OpenStreetMap tile mosaic with the place in the middle (fallback thumbnail). */
  function drawMiniMap(canvas, lat, lng, zoom) {
    const z = zoom || 16;
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const n = Math.pow(2, z);
    const worldX = ((lng + 180) / 360) * n;
    const s = Math.sin((lat * Math.PI) / 180);
    const worldY = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n;
    const ts = 256;
    const startX = Math.floor(worldX) - Math.ceil(W / ts / 2) - 1;
    const startY = Math.floor(worldY) - Math.ceil(H / ts / 2) - 1;
    const dx = W / 2 - (worldX - startX) * ts;
    const dy = H / 2 - (worldY - startY) * ts;
    ctx.fillStyle = '#eceae6';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i <= Math.ceil(W / ts) + 1; i++) {
      for (let j = 0; j <= Math.ceil(H / ts) + 1; j++) {
        const y = startY + j;
        if (y < 0 || y >= n) continue;
        const x = ((startX + i) % n + n) % n;
        const px = dx + i * ts, py = dy + j * ts;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try { ctx.drawImage(img, px, py, ts, ts); } catch (e) {}
        };
        img.src = 'https://tile.openstreetmap.org/' + z + '/' + x + '/' + y + '.png';
      }
    }
  }

  return { photoFor, photosFor, mapillaryPhotos, drawMiniMap };
})();
