/* Velo Maps — route hazards (v1.1.2): speed cameras · speed bumps · toll booths · live incidents.
   Shared by app.js (HUD + voice), api.js (/alerts) and the map engines (markers). */
window.Hazards = (function () {
  const U = window.U;
  const TYPE_META = {
    camera: { label: '과속단속 카메라', short: '단속', icon: 'camera' },
    bump: { label: '과속방지턱', short: '방지턱', icon: 'bump' },
    toll: { label: '톨게이트', short: '톨게이트', icon: 'toll' },
    incident: { label: '돌발상황', short: '돌발', icon: 'warn' },
  };
  const INCIDENT_META = {
    construction: { label: '공사 구간', short: '공사', icon: 'warn' },
    congestion: { label: '정체 구간', short: '정체', icon: 'warn' },
    accident: { label: '사고 주의', short: '사고', icon: 'warn' },
    weather: { label: '기상 주의', short: '기상', icon: 'warn' },
    hazard: { label: '돌발 상황', short: '돌발', icon: 'warn' },
  };

  function meta(a) {
    if (!a) return TYPE_META.incident;
    if (a.type === 'incident') return INCIDENT_META[a.kind] || INCIDENT_META.hazard;
    return TYPE_META[a.type] || TYPE_META.incident;
  }
  function icon(a) { return meta(a).icon; }
  function title(a) {
    if (!a) return '';
    if (a.type === 'camera') return a.speedLimit ? '과속단속 카메라 · ' + a.speedLimit + 'km/h' : '과속단속 카메라';
    if (a.type === 'bump') return '과속방지턱';
    if (a.type === 'toll') return a.name ? '톨게이트 · ' + a.name : '톨게이트';
    if (a.type === 'incident') return (a.road ? a.road + ' ' : '') + meta(a).label;
    return meta(a).label;
  }
  function sub(a) {
    if (!a) return '';
    if (a.type === 'incident') return a.message || '';
    if (a.type === 'camera') return a.name || (a.speedLimit ? '제한속도 ' + a.speedLimit + 'km/h' : '단속 구간');
    if (a.type === 'toll') return a.name || '';
    if (a.type === 'bump') return a.kind === 'table' ? '과속방지턱(테이블)' : '';
    return '';
  }
  function voiceText(a, dist) {
    if (!a) return '';
    const d = Math.max(50, Math.round(dist / 10) * 10);
    const ahead = '전방 ' + d + '미터 ';
    if (a.type === 'camera') return ahead + '과속 단속 카메라' + (a.speedLimit ? ', 제한속도 ' + a.speedLimit : '') + '입니다';
    if (a.type === 'bump') return ahead + '과속방지턱입니다';
    if (a.type === 'toll') return ahead + '톨게이트' + (a.name ? ' ' + a.name : '') + '입니다';
    if (a.type === 'incident') {
      const road = a.road ? a.road + ' ' : '';
      const head = ahead + road + meta(a).label + '입니다';
      return a.message ? head + '. ' + a.message : head;
    }
    return ahead + '주의가 필요합니다';
  }

  function markerCls(a) {
    if (a.type === 'incident') return 'mk-alert inc incident ' + (a.kind || 'hazard');
    return 'mk-alert ' + a.type;
  }
  function markerInner(a) {
    const m = meta(a);
    let badge = '';
    if (a.type === 'camera' && a.speedLimit) badge = '<b class="ma-badge">' + U.esc(String(a.speedLimit)) + '</b>';
    else if (a.type === 'incident') badge = '<b class="ma-tag">' + U.esc(m.short) + '</b>';
    return '<i>' + (window.I ? I.svg(icon(a)) : '') + '</i>' + badge;
  }
  function markerHtml(a) {
    return '<div class="' + markerCls(a) + '">' + markerInner(a) + '</div>';
  }
  /** Ready-to-use marker element for the map engines (they attach the click handler). */
  function markerEl(a) {
    const el = document.createElement('div');
    el.className = markerCls(a);
    el.innerHTML = markerInner(a);
    el.title = title(a) + (sub(a) ? ' · ' + sub(a) : '');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', el.title);
    return el;
  }

  function cumulate(coords) {
    const cum = [0];
    for (let i = 1; i < coords.length; i++) {
      cum[i] = cum[i - 1] + U.haversine(
        { lat: coords[i - 1][1], lng: coords[i - 1][0] },
        { lat: coords[i][1], lng: coords[i][0] }
      );
    }
    return cum;
  }
  /** Nearest point on a route ([lng,lat] coords) → { index, progress (m), off (m) }. */
  function along(coords, cum, p) {
    let best = Infinity, bi = 0;
    for (let i = 0; i < coords.length; i++) {
      const dx = coords[i][0] - p.lng, dy = coords[i][1] - p.lat;
      const d = dx * dx + dy * dy;
      if (d < best) { best = d; bi = i; }
    }
    let off = U.haversine(p, { lat: coords[bi][1], lng: coords[bi][0] });
    let progress = cum[bi] || 0;
    for (const j of [bi - 1, bi]) {
      if (j < 0 || j >= coords.length - 1) continue;
      const a = { lat: coords[j][1], lng: coords[j][0] }, b = { lat: coords[j + 1][1], lng: coords[j + 1][0] };
      const seg = (cum[j + 1] || 0) - (cum[j] || 0);
      if (seg <= 0) continue;
      const kx = 111320 * Math.cos((a.lat * Math.PI) / 180), ky = 110540;
      const ax = (p.lng - a.lng) * kx, ay = (p.lat - a.lat) * ky;
      const dx = (b.lng - a.lng) * kx, dy = (b.lat - a.lat) * ky;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, (ax * dx + ay * dy) / len2)) : 0;
      const px = a.lng + (b.lng - a.lng) * t, py = a.lat + (b.lat - a.lat) * t;
      const d = U.haversine(p, { lat: py, lng: px });
      if (d <= off + 1) { off = d; progress = (cum[j] || 0) + seg * t; }
    }
    return { index: bi, progress, off };
  }
  /** Attach progress (m from the route start) & offset, then sort along the route. */
  function annotate(items, coords) {
    if (!items || !items.length) return [];
    let pts = coords;
    if (pts && pts.length === 1) pts = [pts[0], pts[0]];
    const cum = pts && pts.length >= 2 ? cumulate(pts) : null;
    const out = [];
    (items || []).forEach((a) => {
      if (!a || !isFinite(a.lat) || !isFinite(a.lng)) return;
      const cp = Object.assign({}, a);
      if (cum) {
        const r = along(pts, cum, { lat: a.lat, lng: a.lng });
        cp.progress = r.progress; cp.off = r.off;
      } else { cp.progress = 0; cp.off = 0; }
      out.push(cp);
    });
    out.sort((x, y) => (x.progress - y.progress) || (x.off - y.off));
    return out;
  }
  /** Sample a [lng,lat] polyline into "lat,lng;lat,lng;…" with at most maxPts points. */
  function polyParam(coords, maxPts) {
    if (!coords || coords.length < 2) return '';
    const cum = cumulate(coords);
    const total = cum[cum.length - 1] || 0;
    const n = Math.max(2, Math.min(maxPts || 40, 60));
    const step = Math.max(120, total / (n - 1));
    const out = [coords[0]];
    let next = step;
    for (let i = 1; i < coords.length; i++) {
      if (cum[i] >= next) { out.push(coords[i]); next = cum[i] + step; }
    }
    const last = coords[coords.length - 1];
    const tail = out[out.length - 1];
    if (tail[0] !== last[0] || tail[1] !== last[1]) out.push(last);
    return out.slice(0, 61).map((c) => c[1].toFixed(5) + ',' + c[0].toFixed(5)).join(';');
  }

  return { TYPE_META, INCIDENT_META, meta, icon, title, sub, voiceText, markerCls, markerHtml, markerEl, cumulate, along, annotate, polyParam };
})();
