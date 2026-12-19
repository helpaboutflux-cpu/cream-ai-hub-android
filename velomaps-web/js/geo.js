/* Velo Maps — free open geodata: Photon/Nominatim search, Overpass POIs,
   FOSSGIS/OSRM routing, browser geolocation. No API key required. */
window.Geo = (function () {
  const U = window.U;

  const NOMINATIM = 'https://nominatim.openstreetmap.org';
  const PHOTON = 'https://photon.komoot.io';
  const OVERPASS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
  ];
  const ROUTERS = {
    walk: [
      'https://routing.openstreetmap.de/routed-foot/route/v1/foot',
      'https://routing.openstreetmap.de/routed-bike/route/v1/bike',
    ],
    car: [
      'https://routing.openstreetmap.de/routed-car/route/v1/driving',
      'https://router.project-osrm.org/route/v1/driving',
    ],
  };

  const CATS = {
    cafe: { label: '카페', icon: 'cafe', filter: '["amenity"="cafe"]', radius: 1500, photon: { q: '카페', tags: ['amenity:cafe'] } },
    food: { label: '음식점', icon: 'food', filter: '["amenity"~"^(restaurant|fast_food|cafe)$"]', radius: 1500, photon: { q: '음식점', tags: ['amenity:restaurant', 'amenity:fast_food'] } },
    store: { label: '편의점', icon: 'store', filter: '["shop"="convenience"]', radius: 1500, photon: { q: '편의점', tags: ['shop:convenience'] } },
    subway: { label: '지하철역', icon: 'subway', filter: '["railway"="station"]["station"~"^(subway|light_rail)$"]', radius: 2500, photon: { q: '지하철역', tags: ['railway:station'] } },
    parking: { label: '주차장', icon: 'parking', filter: '["amenity"="parking"]', radius: 1800, photon: { q: '주차장', tags: ['amenity:parking'] } },
    hospital: { label: '병원·약국', icon: 'hospital', filter: '["amenity"~"^(hospital|clinic|pharmacy|doctors)$"]', radius: 2000, photon: { q: '병원', tags: ['amenity:hospital', 'amenity:pharmacy', 'amenity:clinic'] } },
    bank: { label: '은행·ATM', icon: 'bank', filter: '["amenity"~"^(bank|atm)$"]', radius: 1800, photon: { q: '은행', tags: ['amenity:bank', 'amenity:atm'] } },
    fuel: { label: '주유·충전', icon: 'fuel', filter: '["amenity"~"^(fuel|charging_station)$"]', radius: 2500, photon: { q: '주유소', tags: ['amenity:fuel', 'amenity:charging_station'] } },
    park: { label: '공원·산책', icon: 'park', filter: '["leisure"~"^(park|garden)$"]', radius: 2200, photon: { q: '공원', tags: ['leisure:park', 'leisure:garden'] } },
  };

  function cleanAddress(parts) {
    return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }

  function photonItem(f) {
    if (!f || !f.geometry || !f.properties) return null;
    const p = f.properties;
    const c = f.geometry.coordinates || [];
    if (c.length < 2) return null;
    const street = cleanAddress([p.street, p.housenumber]);
    const area = cleanAddress([p.district || p.locality, p.city || p.county, p.state]);
    const name = (p.name || p.street || p.city || p.county || '장소').toString().replace(/[,\s]+$/, '');
    const kind = p.osm_value || p.type || 'place';
    return {
      id: 'ph:' + (p.osm_type || 'x') + (p.osm_id || name + c[1] + c[0]),
      name: name,
      lat: Number(c[1]),
      lng: Number(c[0]),
      address: cleanAddress([street, area, p.postcode]),
      kind: kind,
      source: 'photon',
    };
  }

  function nominatimItem(r) {
    if (!r) return null;
    const lat = Number(r.lat), lon = Number(r.lon);
    if (!isFinite(lat) || !isFinite(lon)) return null;
    const raw = String(r.display_name || '').split(',');
    const name = (r.name && r.name.trim()) || (raw[0] || '').trim() || '장소';
    return {
      id: 'nm:' + (r.osm_type || 'x') + (r.osm_id || lat + ',' + lon),
      name: name,
      lat: lat,
      lng: lon,
      address: raw.slice(r.name ? 0 : 1).join(',').replace(/\s*,\s*/g, ', ').replace(/,\s*대한민국\s*$/, '').trim(),
      kind: (r.type || r.class || 'place'),
      source: 'nominatim',
    };
  }

  function dedupe(list) {
    const seen = new Set();
    return list.filter((p) => {
      if (!p || !isFinite(p.lat) || !isFinite(p.lng)) return false;
      const key = p.name.toLowerCase().slice(0, 24) + '@' + p.lat.toFixed(4) + ',' + p.lng.toFixed(4);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  async function suggest(q, near) {
    if (!q || q.trim().length < 2) return [];
    const params = new URLSearchParams({ q: q.trim(), limit: '8' });
    if (near) { params.set('lat', near.lat.toFixed(5)); params.set('lon', near.lng.toFixed(5)); }
    let data;
    try { data = await U.fetchJSON(PHOTON + '/api/?' + params.toString(), null, 9000); }
    catch (e) { return []; }
    const items = (data.features || []).map(photonItem).filter(Boolean);
    if (near) items.sort((a, b) => U.haversine(near, a) - U.haversine(near, b));
    return dedupe(items);
  }

  async function search(q, near) {
    const query = (q || '').trim();
    if (!query) return [];
    const fetchNom = async (boxDelta, bounded) => {
      const params = new URLSearchParams({
        q: query, format: 'jsonv2', limit: '12', 'accept-language': 'ko', addressdetails: '1', dedupe: '1',
      });
      if (near) {
        params.set('viewbox', [near.lng - boxDelta, near.lat + boxDelta, near.lng + boxDelta, near.lat - boxDelta].join(','));
        params.set('bounded', bounded ? '1' : '0');
      }
      try {
        const data = await U.fetchJSON(NOMINATIM + '/search?' + params.toString(), null, 10000);
        return (Array.isArray(data) ? data : []).map(nominatimItem).filter(Boolean);
      } catch (e) { return []; }
    };
    let list = [];
    if (near) {
      const [localNom, sug] = await Promise.all([fetchNom(0.15, true), suggest(query, near)]);
      list = localNom.concat(sug);
      if (list.length < 5) {
        const wide = await fetchNom(0.6, false);
        list = list.concat(wide);
      }
    } else {
      list = await fetchNom(0.6, false);
      if (!list.length) {
        try { list = await suggest(query, near); } catch (e) {}
      }
    }
    if (near) list.sort((a, b) => U.haversine(near, a) - U.haversine(near, b));
    return dedupe(list).slice(0, 15);
  }

  async function reverse(lat, lng) {
    try {
      const data = await U.fetchJSON(NOMINATIM + '/reverse?format=jsonv2&lat=' + lat + '&lon=' + lng + '&accept-language=ko&zoom=17', null, 9000);
      if (data && data.display_name) {
        const raw = String(data.display_name).split(',');
        return {
          name: (data.name || raw[0] || '').trim() || '지도 위치',
          address: raw.slice(data.name ? 0 : 1).join(',').replace(/\s*,\s*/g, ', ').replace(/,\s*대한민국\s*$/, '').trim(),
        };
      }
    } catch (e) {}
    try {
      const data = await U.fetchJSON(PHOTON + '/reverse?lat=' + lat + '&lon=' + lng + '&lang=ko', null, 8000);
      const item = photonItem((data.features || [])[0]);
      if (item) return { name: item.name, address: item.address };
    } catch (e) {}
    return { name: '지도 위치', address: lat.toFixed(5) + ', ' + lng.toFixed(5) };
  }

  function overpassQuery(body) {
    return '[out:json][timeout:22];' + body;
  }

  async function overpass(body) {
    const q = overpassQuery(body);
    let lastErr = null;
    for (let i = 0; i < OVERPASS.length; i++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetch(OVERPASS[i], {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'data=' + encodeURIComponent(q),
          signal: ctrl.signal,
        });
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch (e) { throw new Error('not-json'); }
        if (!res.ok || !data || data.error || !Array.isArray(data.elements)) {
          throw new Error((data && data.error) || ('overpass ' + res.status));
        }
        return data;
      } catch (e) { lastErr = e; }
      finally { clearTimeout(timer); }
    }
    throw lastErr || new Error('Overpass 요청 실패');
  }

  /** Photon tag search — reliable POI fallback when Overpass is unavailable. */
  async function photonTag(near, q, tag, limit, zoom) {
    if (!near) return [];
    const params = new URLSearchParams({
      q: q, osm_tag: tag,
      lat: near.lat.toFixed(5), lon: near.lng.toFixed(5),
      limit: String(limit || 15), zoom: String(zoom || 16),
    });
    try {
      const data = await U.fetchJSON(PHOTON + '/api/?' + params.toString(), null, 9000);
      return (data.features || []).map(photonItem).filter(Boolean);
    } catch (e) { return []; }
  }

  async function photonCategory(key, center) {
    const cat = CATS[key];
    if (!cat || !cat.photon) return [];
    const groups = await Promise.all(cat.photon.tags.map((t) => photonTag(center, cat.photon.q, t, 15, key === 'subway' ? 14 : 16)));
    let list = [].concat.apply([], groups);
    list.forEach((p) => { p.kind = key; });
    list.sort((a, b) => U.haversine(center, a) - U.haversine(center, b));
    return dedupe(list).slice(0, 24);
  }

  function osmItem(el, catKey) {
    const tags = el.tags || {};
    const lat = el.lat != null ? el.lat : (el.center && el.center.lat);
    const lng = el.lon != null ? el.lon : (el.center && el.center.lon);
    if (!isFinite(lat) || !isFinite(lng)) return null;
    const name = tags['name:ko'] || tags.name || tags.brand || tags.operator ||
      (CATS[catKey] ? CATS[catKey].label : '장소');
    const addr = cleanAddress([tags['addr:street'], tags['addr:housenumber'], tags['addr:district']]);
    return {
      id: 'osm:' + el.type + el.id,
      name: name,
      lat: Number(lat),
      lng: Number(lng),
      address: addr || cleanAddress([tags['addr:city'], tags['addr:district']]),
      kind: catKey,
      source: 'osm',
      tags: {
        opening: tags.opening_hours || '',
        phone: tags.phone || tags['contact:phone'] || '',
        website: tags.website || tags['contact:website'] || '',
        cuisine: tags.cuisine || '',
      },
    };
  }

  async function category(key, center, radius) {
    const cat = CATS[key];
    if (!cat || !center) return [];
    const r = radius || cat.radius;

    // 1) Photon tag search — fastest and rarely blocked
    try {
      const ph = (await photonCategory(key, center))
        .filter((p) => U.haversine(center, p) <= r * 1.7);
      if (ph.length) return ph.slice(0, 40);
    } catch (e) {}

    // 2) Overpass — richer tags when a mirror is reachable
    const f = cat.filter;
    const around = '(around:' + Math.round(r) + ',' + center.lat.toFixed(5) + ',' + center.lng.toFixed(5) + ');';
    const body = '(' + 'node' + f + around + 'way' + f + around + 'relation' + f + around + ');out center 80;';
    try {
      const data = await overpass(body);
      const items = (data.elements || []).map((el) => osmItem(el, key)).filter(Boolean);
      const seen = new Set();
      const list = items.filter((p) => {
        const k = p.name.toLowerCase() + '@' + p.lat.toFixed(4);
        if (seen.has(k)) return false;
        seen.add(k); return true;
      });
      list.sort((a, b) => U.haversine(center, a) - U.haversine(center, b));
      if (list.length) return list.slice(0, 40);
    } catch (e) {}

    // 3) Nominatim keyword search around the same center
    const params = new URLSearchParams({
      q: cat.label, format: 'jsonv2', limit: '20', 'accept-language': 'ko',
      viewbox: [center.lng - 0.03, center.lat + 0.02, center.lng + 0.03, center.lat - 0.02].join(','),
      bounded: '1',
    });
    const data = await U.fetchJSON(NOMINATIM + '/search?' + params.toString(), null, 12000);
    const list = (Array.isArray(data) ? data : []).map(nominatimItem).filter(Boolean);
    list.forEach((p) => { p.kind = key; });
    list.sort((a, b) => U.haversine(center, a) - U.haversine(center, b));
    return dedupe(list).slice(0, 20);
  }

  const TURN = {
    left: '좌회전', right: '우회전', 'slight left': '약간 좌회전', 'slight right': '약간 우회전',
    'sharp left': '급좌회전', 'sharp right': '급우회전', straight: '직진', uturn: '유턴',
  };

  function stepText(step) {
    const type = step.maneuver && step.maneuver.type;
    const mod = step.maneuver && step.maneuver.modifier;
    const road = (step.name || '').trim();
    let action = '';
    switch (type) {
      case 'depart': action = '출발'; break;
      case 'arrive': action = '도착'; break;
      case 'roundabout':
      case 'rotary': action = '회전교차로' + (step.maneuver.exit ? ' ' + step.maneuver.exit + '번째 출구' : ''); break;
      case 'merge': action = '합류'; break;
      case 'on ramp': action = '진입로'; break;
      case 'off ramp': action = '진출로'; break;
      case 'fork': action = TURN[mod] || '갈림길'; break;
      case 'end of road': action = (TURN[mod] || '진행') + ' 후 진입'; break;
      case 'continue':
      case 'new name':
      case 'turn':
      case 'use lane': action = TURN[mod] || (type === 'turn' ? '진행' : '직진'); break;
      case 'notification': action = ''; break;
      default: action = TURN[mod] || '';
    }
    let text = action;
    if (road && type !== 'arrive') text = text ? text + ' · ' + road : road;
    return text || '직진';
  }

  async function route(from, to, mode) {
    const profile = mode === 'walk' ? 'walk' : 'car';
    const endpoints = from.lng + ',' + from.lat + ';' + to.lng + ',' + to.lat;
    const query = '?overview=full&geometries=geojson&steps=true&alternatives=false&annotations=false';
    let data = null, lastErr = null;
    const routers = ROUTERS[profile];
    for (let i = 0; i < routers.length; i++) {
      try {
        data = await U.fetchJSON(routers[i] + '/' + endpoints + query, null, 15000);
        if (data && data.code && data.code !== 'Ok') throw new Error(data.code);
        if (data && data.routes && data.routes.length) break;
        data = null;
      } catch (e) { lastErr = e; data = null; }
    }
    if (!data || !data.routes || !data.routes.length) {
      throw new Error(lastErr ? '길찾기를 불러오지 못했습니다' : '경로를 찾지 못했습니다');
    }
    const r = data.routes[0];
    const coords = (r.geometry && r.geometry.coordinates) || [];
    if (!coords.length) throw new Error('경로 좌표가 비어 있습니다');
    const steps = [];
    (r.legs || []).forEach((leg) => {
      (leg.steps || []).forEach((step) => {
        if (!step.maneuver) return;
        steps.push({
          text: stepText(step),
          distance: Number(step.distance) || 0,
          duration: Number(step.duration) || 0,
          location: step.maneuver.location ? { lng: step.maneuver.location[0], lat: step.maneuver.location[1] } : null,
        });
      });
    });
    const wp = data.waypoints || [];
    return {
      distance: Number(r.distance) || 0,
      duration: Number(r.duration) || 0,
      coords: coords,
      steps: steps,
      snappedFrom: wp[0] ? { lat: wp[0].location[1], lng: wp[0].location[0] } : { lat: from.lat, lng: from.lng },
      profile: profile,
    };
  }

  async function transitNear(lat, lng, opts) {
    const o = opts || {};
    const rStation = o.radius || 1600;
    const rBus = o.busRadius || 900;
    const here = { lat, lng };

    const byPhoton = async () => {
      const [st, bs] = await Promise.all([
        photonTag(here, '역', 'railway:station', 20, 14),
        photonTag(here, '버스정류장', 'highway:bus_stop', 20, 16),
      ]);
      const mk = (p, kind) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, lines: '', kind, distance: U.haversine(here, p) });
      const stations = st.map((p) => mk(p, 'train')).filter((s) => s.distance <= rStation * 1.4).sort((a, b) => a.distance - b.distance);
      const buses = bs.map((p) => mk(p, 'bus')).filter((s) => s.distance <= rBus * 1.5).sort((a, b) => a.distance - b.distance);
      return { stations: stations.slice(0, 6), buses: buses.slice(0, 6) };
    };

    let quick = { stations: [], buses: [] };
    try {
      quick = await byPhoton();
      if (quick.stations.length || quick.buses.length) return quick;
    } catch (e) {}

    const body = '(' +
      'node["railway"="station"]["station"~"^(subway|light_rail)$"](around:' + rStation + ',' + lat + ',' + lng + ');' +
      'way["railway"="station"]["station"~"^(subway|light_rail)$"](around:' + rStation + ',' + lat + ',' + lng + ');' +
      'node["public_transport"="station"]["subway"="yes"](around:' + rStation + ',' + lat + ',' + lng + ');' +
      'node["highway"="bus_stop"](around:' + rBus + ',' + lat + ',' + lng + ');' +
      ');out center 60;';
    let data;
    try { data = await overpass(body); } catch (e) { return quick; }
    const stations = [], buses = [];
    (data.elements || []).forEach((el) => {
      const t = el.tags || {};
      const la = el.lat != null ? el.lat : (el.center && el.center.lat);
      const ln = el.lon != null ? el.lon : (el.center && el.center.lon);
      if (!isFinite(la) || !isFinite(ln)) return;
      const isBus = t.highway === 'bus_stop';
      const item = {
        id: el.type + el.id,
        name: t['name:ko'] || t.name || (isBus ? '버스 정류장' : '지하철역'),
        lat: Number(la), lng: Number(ln),
        lines: t.route_ref || t.ref || t.line || t.lines || '',
        kind: isBus ? 'bus' : 'train',
      };
      (isBus ? buses : stations).push(item);
    });
    const walk = (list) => {
      list.forEach((s) => { s.distance = U.haversine(here, s); });
      list.sort((a, b) => a.distance - b.distance);
    };
    walk(stations); walk(buses);
    return { stations: stations.slice(0, 6), buses: buses.slice(0, 6) };
  }

  const WMO = {
    0: ['맑음', 'sun'], 1: ['대체로 맑음', 'cloudSun'], 2: ['구름 조금', 'cloudSun'], 3: ['흐림', 'cloud'],
    45: ['안개', 'fog'], 48: ['짙은 안개', 'fog'],
    51: ['약한 이슬비', 'rain'], 53: ['이슬비', 'rain'], 55: ['강한 이슬비', 'rain'],
    56: ['언 이슬비', 'snow'], 57: ['언 이슬비', 'snow'],
    61: ['약한 비', 'rain'], 63: ['비', 'rain'], 65: ['강한 비', 'rain'],
    66: ['언 비', 'snow'], 67: ['언 비', 'snow'],
    71: ['약한 눈', 'snow'], 73: ['눈', 'snow'], 75: ['강한 눈', 'snow'], 77: ['눈 알갱이', 'snow'],
    80: ['약한 소나기', 'rain'], 81: ['소나기', 'rain'], 82: ['강한 소나기', 'rain'],
    85: ['눈 소나기', 'snow'], 86: ['강한 눈 소나기', 'snow'],
    95: ['뇌우', 'storm'], 96: ['뇌우·우박', 'storm'], 99: ['강한 뇌우', 'storm'],
  };
  function weatherText(code) { return WMO[code] || (code == null ? ['날씨', 'cloud'] : ['날씨', 'cloud']); }

  async function weather(lat, lng) {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(4) + '&longitude=' + lng.toFixed(4) +
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&timezone=auto';
    const data = await U.fetchJSON(url, null, 9000);
    const c = data && data.current;
    if (!c) throw new Error('날씨를 불러오지 못했습니다');
    return {
      temp: Math.round(c.temperature_2m),
      feels: Math.round(c.apparent_temperature),
      code: c.weather_code,
      wind: Math.round(c.wind_speed_10m || 0),
      humidity: Math.round(c.relative_humidity_2m || 0),
      at: Date.now(),
    };
  }

  function locate() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) { reject(new Error('이 브라우저는 위치를 지원하지 않습니다')); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, at: Date.now() }),
        (err) => {
          const map = { 1: '위치 권한이 꺼져 있습니다', 2: '위치를 확인할 수 없습니다', 3: '위치 확인 시간이 초과됐습니다' };
          reject(new Error(map[err.code] || '위치를 가져오지 못했습니다'));
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 20000 }
      );
    });
  }

  function watch(onFix, onError) {
    if (!navigator.geolocation) return null;
    return navigator.geolocation.watchPosition(
      (pos) => onFix({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, at: Date.now() }),
      (err) => { if (onError) onError(err); },
      { enableHighAccuracy: true, maximumAge: 8000, timeout: 20000 }
    );
  }

  /* ------------------------------------------------------------------
     Transit planner — free OSM stop data + OSRM walking estimate.
     Live arrivals are a hook: when a public-data key is present
     (TAGO bus / 서울 열린데이터 bus) it is merged in immediately.
     ------------------------------------------------------------------ */
  function linesOf(s) {
    return String((s && (s.lines || s.route_ref || s.ref || '')) || '')
      .split(/[,;/·|]+/).map((x) => x.trim()).filter(Boolean);
  }
  function transitKind(s) { return s && s.kind === 'bus' ? 'bus' : 'subway'; }
  function transitKindLabel(k) { return k === 'bus' ? '버스' : '지하철'; }
  function sharedLine(a, b) {
    const A = linesOf(a), B = linesOf(b);
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < B.length; j++) {
        const x = A[i].replace(/\s/g, ''), y = B[j].replace(/\s/g, '');
        if (x && y && (x === y || x.includes(y) || y.includes(x))) return A[i];
      }
    }
    return null;
  }
  function rideSpeed(kind) { return kind === 'bus' ? 4.6 : 8.8; }        // ~16.5 km/h bus · ~31.7 km/h subway
  function rideWait(kind) { return kind === 'bus' ? 300 : 180; }          // avg wait (s)
  function rideSeconds(a, b, kind) {
    const d = U.haversine(a, b);
    return Math.max(60, Math.round(d / rideSpeed(kind))) + rideWait(kind);
  }
  function rideStops(a, b, kind) {
    return Math.max(1, Math.round(U.haversine(a, b) / (kind === 'bus' ? 430 : 980)));
  }
  function lineFor(a, b, kind) {
    return sharedLine(a, b) || (linesOf(a)[0] || '') || transitKindLabel(kind);
  }
  function lineBadgeText(line, kind) {
    const l = String(line || '').trim();
    if (!l) return transitKindLabel(kind);
    if (/^\d+$/.test(l)) {
      if (kind === 'bus') return l + '번';
      // 1~9호선·수도권 노선 번호는 '호선', 그 외 큰 번호는 버스 노선일 가능성이 높다
      return Number(l) <= 9 ? l + '호선' : l + '번';
    }
    if (kind === 'subway' && !/호선|선|철|line|지하철/i.test(l)) return l + '호선';
    if (kind === 'bus' && !/(번|급행|간선|지선|광역|마을|bus)/i.test(l)) return l + '번';
    return l;
  }

  function buildTransitPlan(from, to, board, alight, kind, line, extra) {
    const ex = extra || {};
    const walk1 = U.haversine(from, board);
    const walk2 = U.haversine(alight, to);
    const w1s = Math.round(walk1 / 1.25), w2s = Math.round(walk2 / 1.25);
    const rideM = Math.max(200, U.haversine(board, alight));
    const rideS = rideSeconds(board, alight, kind);
    const wait = rideWait(kind);
    const stops = rideStops(board, alight, kind);
    const legs = [];
    legs.push({
      type: 'walk', distance: walk1, duration: w1s,
      from: { name: (from.label || from.name || '출발지'), lat: from.lat, lng: from.lng },
      to: { name: board.name, lat: board.lat, lng: board.lng },
      text: '도보 ' + Math.max(1, Math.round(w1s / 60)) + '분 · ' + U.fmtDist(walk1) + ' → ' + board.name,
    });
    legs.push({
      type: 'ride', kind: kind, line: line, lineText: lineBadgeText(line, kind),
      board: { id: board.id, name: board.name, lat: board.lat, lng: board.lng },
      alight: { id: alight.id, name: alight.name, lat: alight.lat, lng: alight.lng },
      distance: rideM, duration: rideS, wait: wait, stops: stops,
      realtime: ex.realtime || null,
      text: lineBadgeText(line, kind) + ' 승차 · ' + board.name + ' → ' + alight.name + ' (' + stops + '정거장)',
    });
    if (ex.transfer) {
      const t = ex.transfer;
      const txWalk = U.haversine(t.from, t.to);
      if (txWalk > 30) legs.push({
        type: 'walk', distance: txWalk, duration: Math.round(txWalk / 1.25),
        from: { name: t.from.name, lat: t.from.lat, lng: t.from.lng },
        to: { name: t.to.name, lat: t.to.lat, lng: t.to.lng },
        text: '환승 도보 ' + Math.max(1, Math.round(txWalk / 1.25 / 60)) + '분 · ' + t.to.name,
      });
      legs.push({
        type: 'ride', kind: t.kind, line: t.line, lineText: lineBadgeText(t.line, t.kind),
        board: { id: t.from.id, name: t.from.name, lat: t.from.lat, lng: t.from.lng },
        alight: { id: t.to.id, name: t.to.name, lat: t.to.lat, lng: t.to.lng },
        distance: t.distance, duration: t.duration, wait: rideWait(t.kind), stops: t.stops,
        realtime: t.realtime || null,
        text: lineBadgeText(t.line, t.kind) + ' 승차 · ' + t.from.name + ' → ' + t.to.name + ' (' + t.stops + '정거장)',
      });
    }
    legs.push({
      type: 'walk', distance: walk2, duration: w2s,
      from: { name: alight.name, lat: alight.lat, lng: alight.lng },
      to: { name: (to.label || to.name || '도착지'), lat: to.lat, lng: to.lng },
      text: '도보 ' + Math.max(1, Math.round(w2s / 60)) + '분 · ' + U.fmtDist(walk2) + ' → ' + (to.label || to.name || '도착지'),
    });
    let duration = 0, distance = 0;
    legs.forEach((l) => { duration += l.duration || 0; distance += l.distance || 0; });
    const coords = [[from.lng, from.lat]];
    legs.forEach((l) => {
      if (l.type === 'ride') coords.push([l.board.lng, l.board.lat], [l.alight.lng, l.alight.lat]);
    });
    coords.push([to.lng, to.lat]);
    const rides = legs.filter((l) => l.type === 'ride');
    const steps = legs.map((l, i) => ({
      text: l.type === 'ride' ? l.text : l.text,
      detail: l.text,
      mode: l.type,
      kind: l.kind || 'walk',
      line: l.lineText || '',
      duration: l.duration || 0,
    }));
    return {
      from: { lat: from.lat, lng: from.lng, label: from.label || from.name || '출발지' },
      to: { lat: to.lat, lng: to.lng, label: to.label || to.name || '도착지' },
      duration: Math.round(duration), distance: Math.round(distance),
      transfers: Math.max(0, rides.length - 1),
      legs: legs, steps: steps, coords: coords,
      realtime: legs.some((l) => l.type === 'ride' && l.realtime),
      estimated: true, source: 'osm',
      note: '무료 OSM 역·정류장 데이터와 도보 거리로 계산한 예상 경로입니다. 실시간 도착·정확한 노선은 공공데이터 키를 연결하면 바로 합산됩니다.',
    };
  }

  function tagoItems(data) {
    const body = (((data || {}).response || {}).body) || {};
    const items = body.items || {};
    const it = items.item;
    return Array.isArray(it) ? it : (it ? [it] : []);
  }
  /** TAGO 주변 정류소 (getCrdntPrxmtSttnList). 앱은 네이티브 브리지, 웹은 프록시 사용. */
  async function tagoNearby(lat, lng) {
    try {
      const bridge = window.VeloMapsNav;
      if (!bridge || typeof bridge.fetchTago !== 'function') return [];
      const data = await bridge.fetchTago('BusSttnInfoInqireService/getCrdntPrxmtSttnList', {
        _type: 'json', gpsLati: lat.toFixed(6), gpsLong: lng.toFixed(6), numOfRows: 30, pageNo: 1,
      });
      const here = { lat: lat, lng: lng };
      return tagoItems(data).map((it) => {
        const p = { lat: Number(it.gpslati), lng: Number(it.gpslong) };
        return {
          id: 'tago:' + it.nodeid, nodeId: String(it.nodeid), cityCode: String(it.citycode || ''),
          name: String(it.nodenm || '버스 정류장'), lat: p.lat, lng: p.lng, kind: 'bus', lines: '',
          source: 'tago', distance: U.haversine(here, p),
        };
      }).filter((s) => isFinite(s.lat) && isFinite(s.lng)).sort((a, b) => a.distance - b.distance);
    } catch (e) { return []; }
  }
  /** TAGO 정류소별 실시간 버스 도착 (getSttnAcctoArvlPrearngeInfoList). */
  async function tagoArrivals(cityCode, nodeId) {
    try {
      const bridge = window.VeloMapsNav;
      if (!bridge || typeof bridge.fetchTago !== 'function' || !cityCode || !nodeId) return [];
      const data = await bridge.fetchTago('ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList', {
        _type: 'json', cityCode: String(cityCode), nodeId: String(nodeId), numOfRows: 20, pageNo: 1,
      });
      return tagoItems(data).map((it) => ({
        routeNo: String(it.routeno || ''), routeId: String(it.routeid || ''),
        routeType: String(it.routetp || ''), vehicleType: String(it.vehicletp || ''),
        etaMin: Math.max(1, Math.round(Number(it.arrtime || 0) / 60) || 1),
        etaSec: Number(it.arrtime) || 0,
        stopsLeft: Number(it.arrprevstationcnt) || 0,
        nodeName: String(it.nodenm || ''), nodeId: String(it.nodeid || nodeId),
      })).filter((r) => r.routeNo);
    } catch (e) { return []; }
  }
  async function mergeTagoNearby(near, lat, lng) {
    const extra = await tagoNearby(lat, lng);
    if (!extra.length) return near;
    const buses = (near.buses || []).slice();
    extra.forEach((t) => {
      const i = buses.findIndex((b) => b.name === t.name || U.haversine(b, t) < 25);
      if (i >= 0) buses[i] = Object.assign({}, buses[i], { tagoNodeId: t.nodeId, tagoCityCode: t.cityCode, source: 'tago' });
      else if (buses.length < 12) buses.push(t);
    });
    near.buses = buses;
    return near;
  }

  /** 실시간 도착 훅 — 키가 있으면 TAGO/서울시 버스 도착을 반환하고, 없으면 null. */
  async function transitRealtime(stop, line, settings) {
    const st = settings || {};
    try {
      if (st.tagoKey && stop && stop.id) {
        const url = 'https://apis.data.go.kr/1613000/ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList' +
          '?serviceKey=' + encodeURIComponent(st.tagoKey) + '&_type=json&numOfRows=12&pageNo=1' +
          '&cityCode=' + encodeURIComponent(st.cityCode || '34010') + '&nodeId=' + encodeURIComponent(String(stop.id).replace(/^[a-z]+/, '') || '');
        const data = await U.fetchJSON(url, null, 8000);
        const items = (((data || {}).response || {}).body || {}).items || {};
        const list = items.item ? (Array.isArray(items.item) ? items.item : [items.item]) : [];
        const want = String(line || '').replace(/[^0-9가-힣A-Za-z]/g, '');
        const hit = list.find((it) => want && String(it.routeno || '').includes(want)) || list[0];
        if (hit) {
          return {
            route: String(hit.routeno || line || ''), etaMin: Math.max(1, Math.round(Number(hit.arrtime || 0) / 60) || Number(hit.arrtime || 1)),
            stopsLeft: Number(hit.arrprevstationcnt) || 0, source: 'TAGO', at: Date.now(),
          };
        }
      }
      if (st.seoulKey && line && stop && stop.id) {
        const url = 'http://ws.bus.go.kr/api/rest/arrive/getArrInfoByRoute?serviceKey=' + encodeURIComponent(st.seoulKey) +
          '&stId=' + encodeURIComponent(String(stop.id)) + '&busRouteId=' + encodeURIComponent(String(line));
        const data = await U.fetchJSON(url, null, 8000);
        const item = data && data.msgBody && data.msgBody.itemList && data.msgBody.itemList[0];
        if (item) return { route: String(item.rtNm || line), etaMin: Math.max(1, Math.round(Number(item.exps1 || 0) / 60) || 1), stopsLeft: Number(item.staOrd1 || 0), source: '서울시', at: Date.now() };
      }
    } catch (e) {}
    return null;
  }

  /**
   * 대중교통 경로 계산. nearFrom/nearTo를 넘기면 그 데이터를 재사용한다.
   * 1) 출발지·도착지 주변 정류장/역 → 같은 노선(또는 같은 종류) 직접 탑승
   * 2) 직접 노선이 없으면 중간 지점 환승역/정류장 경유 1회 환승
   * 3) 그것도 없으면 가장 가까운 승·하차 지점으로 추정
   */
  async function transitPlan(from, to, opts) {
    const o = opts || {};
    const nearFrom = await mergeTagoNearby(o.nearFrom || await transitNear(from.lat, from.lng, { radius: 1400, busRadius: 700 }), from.lat, from.lng);
    const nearTo = await mergeTagoNearby(o.nearTo || await transitNear(to.lat, to.lng, { radius: 1400, busRadius: 700 }), to.lat, to.lng);
    const fromStops = [].concat(nearFrom.buses || [], nearFrom.stations || []);
    const toStops = [].concat(nearTo.buses || [], nearTo.stations || []);
    if (!fromStops.length || !toStops.length) throw new Error('주변에 대중교통 정류장이나 역이 없어요');
    const mid = { lat: (from.lat + to.lat) / 2, lng: (from.lng + to.lng) / 2 };
    let best = null;
    const totalWalk = (a, b) => U.walkSec(U.haversine(from, a)) + U.walkSec(U.haversine(b, to));
    const consider = (a, b, kind, line, extra) => {
      const score = totalWalk(a, b) + rideSeconds(a, b, kind) + (extra && extra.extraDuration || 0);
      if (!best || score < best.score) {
        best = { score: score, a: a, b: b, kind: kind, line: line, extra: extra || null };
      }
    };
    const genericOk = (a, b, kind) => kind === 'subway' || !linesOf(a).length || !linesOf(b).length || !!sharedLine(a, b);

    // 1) direct rides with an explicit shared line first
    fromStops.forEach((a) => toStops.forEach((b) => {
      const ka = transitKind(a), kb = transitKind(b);
      if (ka !== kb) return;
      const line = sharedLine(a, b);
      if (line) consider(a, b, ka, line, null);
    }));
    // 2) same-mode direct (subway network, or stops whose route tags are missing)
    if (!best) {
      fromStops.forEach((a) => toStops.forEach((b) => {
        const ka = transitKind(a), kb = transitKind(b);
        if (ka !== kb) return;
        if (!genericOk(a, b, ka)) return;
        consider(a, b, ka, lineFor(a, b, ka), null);
      }));
    }
    // 3) one transfer through a midpoint stop/station
    if (!best) {
      try {
        const nearMid = await mergeTagoNearby(await transitNear(mid.lat, mid.lng, { radius: 2600, busRadius: 1400 }), mid.lat, mid.lng);
        const mids = [].concat(nearMid.stations || [], nearMid.buses || []);
        let tb = null;
        fromStops.slice(0, 6).forEach((a) => mids.slice(0, 6).forEach((m1) => {
          const k1 = transitKind(a);
          if (transitKind(m1) !== k1) return;
          const l1 = sharedLine(a, m1);
          if (!l1 && !(k1 === 'subway' || !linesOf(a).length || !linesOf(m1).length)) return;
          toStops.slice(0, 6).forEach((b) => mids.slice(0, 6).forEach((m2) => {
            const k2 = transitKind(b);
            if (transitKind(m2) !== k2) return;
            const l2 = sharedLine(m2, b);
            if (!l2 && !(k2 === 'subway' || !linesOf(m2).length || !linesOf(b).length)) return;
            const midWalk = U.haversine(m1, m2);
            const score = totalWalk(a, m1) + rideSeconds(a, m1, k1) + U.walkSec(midWalk) + rideSeconds(m2, b, k2);
            if (!tb || score < tb.score) tb = { score: score, a: a, m1: m1, m2: m2, b: b, k1: k1, k2: k2, l1: l1 || lineFor(a, m1, k1), l2: l2 || lineFor(m2, b, k2), midWalk: midWalk };
          }));
        }));
        if (tb) {
          best = {
            score: tb.score, a: tb.a, b: tb.b, kind: tb.k1, line: tb.l1,
            extra: {
              extraDuration: U.walkSec(tb.midWalk) + rideSeconds(tb.m2, tb.b, tb.k2),
              transfer: {
                from: tb.m1, to: tb.m2, kind: tb.k2, line: tb.l2,
                distance: Math.max(200, U.haversine(tb.m1, tb.m2)), duration: rideSeconds(tb.m2, tb.b, tb.k2),
                stops: rideStops(tb.m2, tb.b, tb.k2),
              },
            },
          };
        }
      } catch (e) {}
    }
    // 4) last resort — closest pair, marked estimated
    if (!best) {
      let pair = null, sc = Infinity;
      fromStops.slice(0, 6).forEach((a) => toStops.slice(0, 6).forEach((b) => {
        const k = transitKind(a);
        const s = totalWalk(a, b) + rideSeconds(a, b, k);
        if (s < sc) { sc = s; pair = { a: a, b: b, kind: k }; }
      }));
      best = { score: sc, a: pair.a, b: pair.b, kind: pair.kind, line: lineFor(pair.a, pair.b, pair.kind), extra: { extraDuration: 0 }, rough: true };
    }
    const plan = buildTransitPlan(from, to, best.a, best.b, best.kind, best.line, best.extra);
    if (best.rough) plan.note = '정확한 노선 정보를 찾지 못해 가장 가까운 승·하차 지점으로 계산한 추정 경로입니다. 실시간 데이터를 연결하면 정확해집니다.';
    // 실시간 도착 훅 (키가 없으면 null)
    if (o.settings && (o.settings.tagoKey || o.settings.seoulKey)) {
      const ride = plan.legs.find((l) => l.type === 'ride');
      if (ride) {
        const rt = await transitRealtime(ride.board, ride.line, o.settings).catch(() => null);
        if (rt) {
          ride.realtime = rt; plan.realtime = true;
          const waitReal = Math.max(30, rt.etaMin * 60);
          plan.duration = Math.max(60, plan.duration - ride.wait + waitReal);
          ride.wait = waitReal;
        }
      }
    }
    plan.near = { from: nearFrom, to: nearTo };
    return plan;
  }

  return { CATS, suggest, search, reverse, category, route, transitNear, transitPlan, transitRealtime, tagoNearby, tagoArrivals, linesOf, locate, watch, stepText, weather, weatherText };
})();
