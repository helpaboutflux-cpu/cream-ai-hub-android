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
    const d = 0.0012;
    const bbox = [lng - d, lat - d, lng + d, lat + d].join(',');
    const data = await U.fetchJSON(
      'https://graph.mapillary.com/images?access_token=' + encodeURIComponent(token) +
      '&fields=id,thumb_1024_url,captured_at&bbox=' + bbox + '&limit=1', null, 9000);
    const item = data && data.data && data.data[0];
    if (!item || !item.thumb_1024_url) return null;
    return {
      url: item.thumb_1024_url,
      title: '거리뷰 · ' + (item.captured_at ? String(item.captured_at).slice(0, 10) : 'Mapillary'),
      link: 'https://www.mapillary.com/app/?focus=photo&pKey=' + encodeURIComponent(item.id),
      source: 'Mapillary',
    };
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

  return { photoFor, drawMiniMap };
})();
