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

  function stopRef(s) {
    if (!s) return null;
    return {
      id: s.id || '', name: s.name || '', lat: Number(s.lat), lng: Number(s.lng),
      cityCode: s.cityCode || s.tagoCityCode || '', nodeId: s.nodeId || s.tagoNodeId || '',
      stopNo: s.stopNo || s.tagoStopNo || '', routeId: s.routeId || '', routeType: s.routeType || '',
      start: s.start || '', end: s.end || '', baseName: s.baseName || stationBaseName(s.name || ''),
    };
  }
  function routeInfoOf(r) {
    if (!r) return null;
    return { routeId: r.routeId || '', routeNo: r.routeNo || '', routeType: r.routeType || '', start: r.start || '', end: r.end || '' };
  }
  function stationBaseName(name) {
    return String(name || '').replace(/\s*\d+호선$/, '').replace(/\s*(GTX[-A-Z]*|수인분당선|신분당선|경의중앙선|공항철도|경춘선|과천선|분당선|우이신설선)$/i, '').trim();
  }
  function normLine(s) {
    return String(s || '').replace(/\s+/g, '').replace(/^수도권/, '').replace(/^서울/, '').trim();
  }
  function rno(s) {
    return String(s || '').replace(/\s+/g, '').replace(/번$/, '').trim();
  }
  function linesFromCategory(cat) {
    const parts = String(cat || '').split('>').map((s) => s.trim()).filter(Boolean);
    const out = [];
    parts.forEach((p) => {
      if (/지하철|전철|교통|수송/.test(p)) return;
      let s = p.replace(/^수도권/, '').replace(/^서울\s*/, '').trim();
      if (!s || out.indexOf(s) >= 0) return;
      if (/^\d+호선$/.test(s) || /(선|철|철도|GTX.*|경전철)$/i.test(s)) out.push(s);
    });
    return out;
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
    const lineText = lineBadgeText(line, kind);
    legs.push({
      type: 'walk', distance: walk1, duration: w1s,
      from: { name: (from.label || from.name || '출발지'), lat: from.lat, lng: from.lng },
      to: { name: board.name, lat: board.lat, lng: board.lng },
      text: '도보 ' + Math.max(1, Math.round(w1s / 60)) + '분 · ' + U.fmtDist(walk1) + ' → ' + board.name,
    });
    legs.push({
      type: 'ride', kind: kind, line: line, lineText: lineText,
      board: stopRef(board), alight: stopRef(alight),
      route: routeInfoOf(ex.route), routeType: (ex.route && ex.route.routeType) || board.routeType || '',
      distance: rideM, duration: rideS, wait: wait, stops: stops,
      realtime: ex.realtime || null,
      text: lineText + ' 승차 · ' + board.name + ' → ' + alight.name + ' (' + stops + '정거장)',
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
        board: stopRef(t.from), alight: stopRef(t.to),
        route: routeInfoOf(t.route), routeType: (t.route && t.route.routeType) || '',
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
    const steps = legs.map((l) => ({
      text: l.text,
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
      estimated: true, source: ex.route ? 'tago' : 'osm',
      note: '주변 역·정류장과 노선 정보로 계산한 예상 경로입니다. 도보·대기 시간은 거리 기준 추정치예요.',
    };
  }

  function tagoItems(data) {
    const body = (((data || {}).response || {}).body) || {};
    const items = body.items || {};
    const it = items.item;
    return Array.isArray(it) ? it : (it ? [it] : []);
  }
  function tagoFetch(endpoint, params, timeout) {
    try {
      const bridge = window.VeloMapsNav;
      if (!bridge || typeof bridge.fetchTago !== 'function') return Promise.resolve(null);
      return Promise.resolve(bridge.fetchTago(endpoint, Object.assign({ _type: 'json' }, params || {}), timeout || 9000)).catch(() => null);
    } catch (e) { return Promise.resolve(null); }
  }
  /** TAGO 주변 정류소 (getCrdntPrxmtSttnList). 앱은 네이티브 브리지, 웹은 프록시 사용. */
  const tagoNearCache = new Map();
  async function tagoNearby(lat, lng) {
    const ck = lat.toFixed(4) + ',' + lng.toFixed(4);
    const hit = tagoNearCache.get(ck);
    if (hit && Date.now() - hit.at < 3 * 60 * 1000) return hit.list;
    try {
      const data = await tagoFetch('BusSttnInfoInqireService/getCrdntPrxmtSttnList', {
        gpsLati: lat.toFixed(6), gpsLong: lng.toFixed(6), numOfRows: 30, pageNo: 1,
      });
      const here = { lat: lat, lng: lng };
      const list = tagoItems(data).map((it) => {
        const p = { lat: Number(it.gpslati), lng: Number(it.gpslong) };
        return {
          id: 'tago:' + it.nodeid, nodeId: String(it.nodeid), cityCode: String(it.citycode || ''),
          stopNo: String(it.nodeno || ''),
          name: String(it.nodenm || '버스 정류장'), lat: p.lat, lng: p.lng, kind: 'bus', lines: '',
          source: 'tago', distance: U.haversine(here, p),
        };
      }).filter((s) => isFinite(s.lat) && isFinite(s.lng)).sort((a, b) => a.distance - b.distance);
      if (list.length) tagoNearCache.set(ck, { at: Date.now(), list });
      return list;
    } catch (e) { return []; }
  }
  /** TAGO 정류소별 실시간 버스 도착 (getSttnAcctoArvlPrearngeInfoList). */
  async function tagoArrivals(cityCode, nodeId, timeout) {
    try {
      if (!cityCode || !nodeId) return [];
      const data = await tagoFetch('ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList', {
        cityCode: String(cityCode), nodeId: String(nodeId), numOfRows: 30, pageNo: 1,
      }, timeout || 3500);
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
  /** TAGO 정류소·특정 노선의 실시간 도착 (getSttnAcctoSpcifyRouteBusArvlPrearngeInfoList). */
  async function tagoRouteArrival(cityCode, nodeId, routeId, timeout) {
    try {
      if (!cityCode || !nodeId || !routeId) return null;
      const data = await tagoFetch('ArvlInfoInqireService/getSttnAcctoSpcifyRouteBusArvlPrearngeInfoList', {
        cityCode: String(cityCode), nodeId: String(nodeId), routeId: String(routeId), numOfRows: 5, pageNo: 1,
      }, timeout || 3000);
      const it = tagoItems(data)[0];
      if (!it || !it.routeno) return null;
      return {
        routeNo: String(it.routeno), routeId: String(it.routeid || routeId), routeType: String(it.routetp || ''),
        vehicleType: String(it.vehicletp || ''), etaMin: Math.max(1, Math.round(Number(it.arrtime || 0) / 60) || 1),
        etaSec: Number(it.arrtime) || 0, stopsLeft: Number(it.arrprevstationcnt) || 0,
        nodeName: String(it.nodenm || ''), nodeId: String(it.nodeid || nodeId),
      };
    } catch (e) { return null; }
  }
  /** TAGO 정류소 경유 노선 목록 (getSttnThrghRouteList) — 기점·종점·노선유형 포함. */
  async function tagoStopRoutes(cityCode, nodeId, timeout) {
    try {
      if (!cityCode || !nodeId) return [];
      const data = await tagoFetch('BusSttnInfoInqireService/getSttnThrghRouteList', {
        cityCode: String(cityCode), nodeId: String(nodeId), numOfRows: 120, pageNo: 1,
      }, timeout || 3500);
      return tagoItems(data).map((it) => ({
        routeId: String(it.routeid || ''), routeNo: String(it.routeno || ''),
        routeType: String(it.routetp || ''), start: String(it.startnodenm || ''), end: String(it.endnodenm || ''),
      })).filter((r) => r.routeNo);
    } catch (e) { return []; }
  }
  /** TAGO 노선 정보 (getRouteInfoIem) — 버스노선정보 활용승인 후 사용 가능. */
  async function tagoRouteInfo(cityCode, routeId) {
    try {
      if (!cityCode || !routeId) return null;
      const data = await tagoFetch('BusRouteInfoInqireService/getRouteInfoIem', { cityCode: String(cityCode), routeId: String(routeId) });
      const it = tagoItems(data)[0];
      if (!it) return null;
      return {
        routeId: String(it.routeid || routeId), routeNo: String(it.routeno || ''), routeType: String(it.routetp || ''),
        start: String(it.startnodenm || ''), end: String(it.endnodenm || ''),
        firstTime: String(it.startvehicletime || ''), lastTime: String(it.endvehicletime || ''),
        interval: String(it.intervaltime || ''), intervalSat: String(it.intervalsattime || ''), intervalSun: String(it.intervalsuntime || ''),
      };
    } catch (e) { return null; }
  }
  /** TAGO 노선 경유 정류소 목록 (getRouteAcctoThrghSttnList) — 버스노선정보 승인 후 사용 가능. */
  async function tagoRouteStops(cityCode, routeId) {
    try {
      if (!cityCode || !routeId) return null;
      const data = await tagoFetch('BusRouteInfoInqireService/getRouteAcctoThrghSttnList', {
        cityCode: String(cityCode), routeId: String(routeId), numOfRows: 300, pageNo: 1,
      });
      const items = tagoItems(data).map((it) => ({
        ord: Number(it.nodeord) || 0, name: String(it.nodenm || ''), nodeId: String(it.nodeid || ''),
        lat: Number(it.gpslati), lng: Number(it.gpslong),
      })).filter((s) => s.name);
      if (!items.length) return null;
      items.sort((a, b) => a.ord - b.ord);
      return items;
    } catch (e) { return null; }
  }
  /** TAGO 노선 실시간 버스 위치 (getRouteAcctoBusLcList) — 버스위치정보 승인 후 사용 가능. */
  async function tagoBusLocations(cityCode, routeId) {
    try {
      if (!cityCode || !routeId) return null;
      const data = await tagoFetch('BusLcInfoInqireService/getRouteAcctoBusLcList', {
        cityCode: String(cityCode), routeId: String(routeId), numOfRows: 60, pageNo: 1,
      });
      const items = tagoItems(data).map((it) => ({
        vehicleNo: String(it.vehicleno || ''), nodeOrd: Number(it.nodeord) || 0, nodeName: String(it.nodenm || ''),
        lat: Number(it.gpslati), lng: Number(it.gpslong),
      })).filter((b) => b.vehicleNo || b.nodeOrd > 0);
      return items.length ? items : null;
    } catch (e) { return null; }
  }
  async function mergeTagoNearby(near, lat, lng) {
    const extra = await tagoNearby(lat, lng);
    if (!extra.length) return near;
    const buses = (near.buses || []).slice();
    extra.forEach((t) => {
      const i = buses.findIndex((b) => b.name === t.name || U.haversine(b, t) < 25);
      if (i >= 0) buses[i] = Object.assign({}, buses[i], { tagoNodeId: t.nodeId, tagoCityCode: t.cityCode, tagoStopNo: t.stopNo, nodeId: t.nodeId, cityCode: t.cityCode, stopNo: t.stopNo, source: 'tago' });
      else if (buses.length < 12) buses.push(t);
    });
    // nearest first
    buses.forEach((b) => { b.distance = U.haversine({ lat: lat, lng: lng }, b); });
    buses.sort((a, b) => a.distance - b.distance);
    near.buses = buses;
    return near;
  }
  /** 카카오맵 장소 상세(영업시간·메뉴·편의시설·로드뷰·지하철 출구) — Worker /place 경유. */
  async function placeDetail(placeId, timeout) {
    if (!window.Api || !placeId) return null;
    try {
      const d = await window.Api.place(String(placeId), { timeout: timeout || 3000 });
      return d && d.ok ? d : null;
    } catch (e) { return null; }
  }
  async function trafficData(params) {
    if (!window.Api) return null;
    try { const d = await window.Api.traffic(params || {}); return d && d.ok ? d : null; } catch (e) { return null; }
  }
  async function cctvData(bbox, road) {
    if (!window.Api) return null;
    try { const d = await window.Api.cctv(bbox, road || 'ex'); return d || { ok: false, error: 'FAILED' }; } catch (e) { return { ok: false, error: 'FAILED' }; }
  }
  async function subwayArrivals(name, timeout) {
    if (!window.Api) return { ok: false, error: 'NO_API' };
    try { const d = await window.Api.subway(name, timeout || 3500); return d || { ok: false, error: 'FAILED' }; } catch (e) { return { ok: false, error: 'FAILED' }; }
  }
  /** 지하철 출구(OSM railway=subway_entrance) — Worker /exits 프록시(미러 재시도+1일 캐시) 우선, 실패 시 직접 Overpass. */
  async function stationExits(lat, lng) {
    const norm = (list) => (list || []).map((it) => {
      const nm = String(it.name || '').trim();
      const ref = String(it.ref || '').trim();
      const m = /(\d+)\s*번?\s*출구/.exec(nm) || (ref ? [null, ref] : null);
      return {
        id: it.id || ('exit:' + lat.toFixed(4) + ',' + lng.toFixed(4) + ':' + (nm || ref)), name: nm || (ref ? ref + '번 출구' : '출구'),
        no: m ? m[1] : '', lat: Number(it.lat), lng: Number(it.lng),
      };
    }).filter((x) => isFinite(x.lat) && isFinite(x.lng)).sort((a, b) => (parseInt(a.no || '99', 10) || 99) - (parseInt(b.no || '99', 10) || 99));
    try {
      if (window.Api && window.Api.exits) {
        const d = await window.Api.exits(lat, lng, 420, 2800);
        if (d && d.ok && d.items && d.items.length) return norm(d.items);
      }
    } catch (e) {}
    // Overpass 직접 호출은 Worker(/exits)가 실패했을 때만, 짧은 타임아웃으로 시도한다.
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2600);
    try {
      const body = '(node["railway"="subway_entrance"](around:420,' + lat.toFixed(5) + ',' + lng.toFixed(5) + '););out body 40;';
      const data = await U.fetchJSON(OVERPASS[0], { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent('[out:json][timeout:2];' + body), signal: ctrl.signal }, 2600);
      return norm((data.elements || []).map((el) => {
        const t = el.tags || {};
        return { id: el.type + el.id, name: t['name:ko'] || t.name || '', ref: t.ref || '', lat: el.lat, lng: el.lon };
      }));
    } catch (e) { return []; }
    finally { clearTimeout(timer); }
  }

  /** 실시간 도착 — TAGO 버스 / 서울 지하철 (Worker 프록시 경유). 없으면 null. */
  async function transitRealtime(stop, line, settings) {
    try {
      if (stop && (stop.cityCode || stop.tagoCityCode) && (stop.nodeId || stop.tagoNodeId)) {
        const list = await tagoArrivals(stop.cityCode || stop.tagoCityCode, stop.nodeId || stop.tagoNodeId);
        const want = rno(line);
        const hit = list.find((r) => rno(r.routeNo) === want) || list.find((r) => rno(r.routeNo).includes(want) || want.includes(rno(r.routeNo)));
        if (hit) return { route: hit.routeNo, etaMin: hit.etaMin, stopsLeft: hit.stopsLeft, source: 'TAGO', at: Date.now() };
      }
      if (stop && stop.kind !== 'bus' && stop.baseName) {
        const res = await subwayArrivals(stop.baseName);
        if (res && res.ok && res.items && res.items.length) {
          const wantLine = normLine(line);
          const hit = res.items.find((it) => normLine(it.line) === wantLine) || res.items[0];
          if (hit) return { route: hit.line, etaMin: Math.max(1, Math.ceil((hit.etaSec || 0) / 60)), stopsLeft: 0, source: '서울 지하철', at: Date.now() };
        }
      }
    } catch (e) {}
    return null;
  }

  const stopRouteCache = new Map();
  async function routesAtStop(stop) {
    const city = stop.cityCode || stop.tagoCityCode || '';
    const node = stop.nodeId || stop.tagoNodeId || '';
    if (!city || !node) return [];
    const key = city + ':' + node;
    const hit = stopRouteCache.get(key);
    if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.list;
    const list = await tagoStopRoutes(city, node);
    if (list.length) stopRouteCache.set(key, { at: Date.now(), list });
    return list;
  }

  function prepTransitStops(near, point) {
    const buses = (near.buses || []).map((b) => {
      const o = Object.assign({}, b);
      o.cityCode = o.cityCode || o.tagoCityCode || '';
      o.nodeId = o.nodeId || o.tagoNodeId || (String(o.id || '').startsWith('tago:') ? String(o.id).slice(5) : '');
      o.stopNo = o.stopNo || o.tagoStopNo || '';
      o.kind = 'bus';
      if (Array.isArray(o.routes)) o.routesLoaded = true;
      o.distance = U.haversine(point, o);
      return o;
    }).filter((b) => isFinite(b.lat) && isFinite(b.lng)).sort((a, b) => a.distance - b.distance).slice(0, 6);
    const stations = (near.stations || []).map((s) => {
      const o = Object.assign({}, s);
      o.kind = 'train';
      const fromTags = linesOf(o);
      const parsed = linesFromCategory(o.category || o.categoryPath || '');
      o.lines = (fromTags.length ? fromTags : parsed).join(',');
      o.baseName = stationBaseName(o.name);
      o.distance = U.haversine(point, o);
      return o;
    }).filter((s) => isFinite(s.lat) && isFinite(s.lng)).sort((a, b) => a.distance - b.distance).slice(0, 6);
    return { buses, stations };
  }

  function sharedStationLine(a, b) {
    const la = linesOf(a), lb = linesOf(b);
    if (la.length && lb.length) {
      for (let i = 0; i < la.length; i++) {
        for (let j = 0; j < lb.length; j++) {
          if (normLine(la[i]) === normLine(lb[j])) return la[i];
        }
      }
      return null;
    }
    if (!la.length && !lb.length) return '지하철';
    return null;
  }
  function sharedRoute(ra, rb) {
    if (!ra || !ra.length || !rb || !rb.length) return null;
    const byId = new Map(); const byNo = new Map();
    rb.forEach((r) => { if (r.routeId) byId.set(r.routeId, r); if (r.routeNo) byNo.set(rno(r.routeNo), r); });
    for (let i = 0; i < ra.length; i++) {
      const r = ra[i];
      const hit = (r.routeId && byId.get(r.routeId)) || byNo.get(rno(r.routeNo));
      if (hit) return { a: r, b: hit };
    }
    return null;
  }

  function subwayDirectCandidate(F, T, from, to) {
    let best = null;
    F.stations.forEach((a) => {
      T.stations.forEach((b) => {
        if (a === b) return;
        const shared = sharedStationLine(a, b);
        if (!shared) return;
        const sc = U.walkSec(U.haversine(from, a)) + rideWait('subway') + Math.round(Math.max(300, U.haversine(a, b)) / rideSpeed('subway')) + U.walkSec(U.haversine(b, to));
        if (!best || sc < best.score) best = { score: sc, a: a, b: b, kind: 'subway', line: shared };
      });
    });
    return best;
  }

  async function ensureRoutes(list) {
    const need = (list || []).filter((b) => !b.routesLoaded);
    if (!need.length) return;
    await Promise.all(need.map((b) => routesAtStop(b).then((r) => { b.routes = r || []; b.routesLoaded = true; }).catch(() => { b.routes = b.routes || []; b.routesLoaded = true; })));
  }

  async function busDirectCandidate(F, T, from, to) {
    await Promise.all([ensureRoutes(F.buses), ensureRoutes(T.buses)]);
    let best = null;
    F.buses.forEach((a) => {
      if (!a.routes || !a.routes.length) return;
      T.buses.forEach((b) => {
        if (!b.routes || !b.routes.length) return;
        const hit = sharedRoute(a.routes, b.routes);
        if (!hit) return;
        const sc = U.walkSec(U.haversine(from, a)) + rideWait('bus') + Math.round(Math.max(200, U.haversine(a, b)) / rideSpeed('bus')) + U.walkSec(U.haversine(b, to));
        if (!best || sc < best.score) best = { score: sc, a: a, b: b, kind: 'bus', line: hit.a.routeNo, route: hit.a, routeB: hit.b };
      });
    });
    return best;
  }

  async function transferCandidate(F, T, from, to, mid, midStops) {
    await Promise.all([ensureRoutes(F.buses), ensureRoutes(T.buses)]);
    let M = null;
    if (midStops && midStops.length) {
      // Worker /transit already fetched midpoint stops + their routes in the same edge batch.
      const buses = midStops.map((b) => Object.assign({}, b, {
        kind: 'bus', cityCode: b.cityCode || '', nodeId: b.nodeId || '',
        routes: b.routes || [], routesLoaded: true, distance: U.haversine(mid, b),
      }));
      M = { buses: buses.sort((x, y) => x.distance - y.distance).slice(0, 5) };
    } else {
      let nearMid = { stations: [], buses: [] };
      try {
        const osmP = transitNear(mid.lat, mid.lng, { radius: 2600, busRadius: 1600 }).catch(() => null);
        const osm = await Promise.race([osmP, new Promise((r) => setTimeout(() => r(null), 2500))]);
        nearMid = await mergeTagoNearby(osm || { stations: [], buses: [] }, mid.lat, mid.lng);
      } catch (e) { return null; }
      M = prepTransitStops(nearMid, mid);
      if (!M.buses.length) return null;
      await ensureRoutes(M.buses);
    }
    if (!M || !M.buses.length) return null;
    let best = null;
    F.buses.forEach((a) => {
      if (!a.routes || !a.routes.length) return;
      M.buses.forEach((m1) => {
        if (!m1.routes || !m1.routes.length) return;
        const h1 = sharedRoute(a.routes, m1.routes);
        if (!h1) return;
        T.buses.forEach((b) => {
          if (!b.routes || !b.routes.length) return;
          M.buses.forEach((m2) => {
            if (!m2.routes || !m2.routes.length) return;
            if (m1 === m2) return;
            const h2 = sharedRoute(m2.routes, b.routes);
            if (!h2) return;
            const txWalk = U.haversine(m1, m2);
            if (txWalk > 420) return;
            const sc = U.walkSec(U.haversine(from, a)) + rideWait('bus') + Math.round(Math.max(200, U.haversine(a, m1)) / rideSpeed('bus')) +
              U.walkSec(txWalk) + rideWait('bus') + Math.round(Math.max(200, U.haversine(m2, b)) / rideSpeed('bus')) + U.walkSec(U.haversine(b, to));
            if (!best || sc < best.score) {
              best = {
                score: sc, a: a, b: b, m1: m1, m2: m2, kind: 'bus', line: h1.a.routeNo, route: h1.a,
                transfer: { from: m1, to: m2, kind: 'bus', line: h2.a.routeNo, route: h2.a,
                  distance: Math.max(200, U.haversine(m2, b)), duration: Math.round(Math.max(200, U.haversine(m2, b)) / rideSpeed('bus')) + rideWait('bus'),
                  stops: rideStops(m2, b, 'bus') },
              };
            }
          });
        });
      });
    });
    return best;
  }

  async function enrichPlanRealtime(plan) {
    const rides = (plan.legs || []).filter((l) => l.type === 'ride');
    // 모든 구간의 실시간 도착을 병렬로 조회한다 (짧은 타임아웃 — 늦으면 그냥 예상치로 남긴다).
    await Promise.all(rides.map(async (leg) => {
      try {
        if (leg.kind === 'bus') {
          const cc = leg.board && leg.board.cityCode; const nid = leg.board && leg.board.nodeId;
          const rid = (leg.route && leg.route.routeId) || (leg.board && leg.board.routeId) || '';
          if (!cc || !nid) return;
          let hit = null;
          if (rid) hit = await tagoRouteArrival(cc, nid, rid, 2800).catch(() => null);
          if (!hit) {
            const list = await tagoArrivals(cc, nid, 2800).catch(() => []);
            const want = rno(leg.line);
            hit = list.find((r) => rno(r.routeNo) === want) || list.find((r) => rno(r.routeNo).includes(want) || want.includes(rno(r.routeNo)));
          }
          if (hit) {
            leg.realtime = { route: hit.routeNo, etaMin: hit.etaMin, stopsLeft: hit.stopsLeft, vehicleType: hit.vehicleType, source: 'TAGO', at: Date.now() };
            const waitReal = Math.max(30, hit.etaMin * 60);
            plan.duration = Math.max(60, plan.duration - (leg.wait || 0) + waitReal);
            leg.wait = waitReal;
            plan.realtime = true;
          }
        } else if (leg.board && leg.board.baseName && leg.board.kind !== 'bus') {
          const res = await subwayArrivals(leg.board.baseName, 2800).catch(() => null);
          if (res && res.ok && res.items && res.items.length) {
            const want = normLine(leg.line);
            const hit = res.items.find((it) => normLine(it.line) === want) || res.items[0];
            if (hit) {
              const etaMin = Math.max(1, Math.ceil((hit.etaSec || 0) / 60));
              leg.realtime = { route: hit.line, etaMin: etaMin, stopsLeft: 0, message: hit.message, dest: hit.destination, source: '서울 지하철', at: Date.now() };
              const waitReal = Math.max(20, etaMin * 60);
              plan.duration = Math.max(60, plan.duration - (leg.wait || 0) + waitReal);
              leg.wait = waitReal;
              plan.realtime = true;
            }
          }
        }
      } catch (e) { /* ignore one leg */ }
    }));
    if (plan.realtime) plan.note = '실시간 도착을 반영한 예상 경로입니다. 도보·환승 시간은 거리 기준 추정치예요.';
    return plan;
  }

  /** Worker /transit 응답의 TAGO 정류소(+경유 노선)를 플래너용 버스 정류장으로 병합한다. */
  function busStopsFrom(workerSide, near, point) {
    const out = [];
    const add = (b) => {
      const o = Object.assign({}, b);
      o.kind = 'bus';
      o.cityCode = o.cityCode || o.tagoCityCode || '';
      o.nodeId = o.nodeId || o.tagoNodeId || (String(o.id || '').startsWith('tago:') ? String(o.id).slice(5) : '');
      o.stopNo = o.stopNo || o.tagoStopNo || '';
      o.id = o.id || (o.cityCode && o.nodeId ? ('tago:' + o.nodeId) : ('buses:' + o.name + ':' + (o.lat || '') + ',' + (o.lng || '')));
      o.distance = U.haversine(point, o);
      if (!isFinite(o.lat) || !isFinite(o.lng)) return;
      const dup = out.some((x) => (x.nodeId && o.nodeId && x.nodeId === o.nodeId && x.cityCode === o.cityCode) || U.haversine(x, o) < 12);
      if (dup) return;
      out.push(o);
    };
    if (workerSide && Array.isArray(workerSide.stops)) {
      workerSide.stops.forEach((s) => add(Object.assign({}, s, { routes: s.routes || [], routesLoaded: true, source: 'tago' })));
    }
    ((near && near.buses) || []).forEach(add);
    out.sort((a, b) => a.distance - b.distance);
    return out.slice(0, 6);
  }

  /**
   * v1.1.3 — 즉시 1차 대중교통 경로. 카카오에서 막 받은 지하철역(transitStationsQuick)만으로
   * 지하철 직행 후보를 만든다. TAGO Worker 응답을 기다리지 않고 화면·지도에 바로 띄우는 용도이며,
   * 노선이 맞는 역 쌍이 없으면 가장 가까운 역 쌍으로 임시 경로(rough)를 만든다. 역이 한쪽에라도
   * 없으면 null을 돌려주고 호출부가 전체 계산으로 넘어간다.
   */
  function transitPlanQuick(from, to, opts) {
    const o = opts || {};
    const F = { stations: prepTransitStops({ stations: (o.nearFrom && o.nearFrom.stations) || [], buses: [] }, from).stations, buses: [] };
    const T = { stations: prepTransitStops({ stations: (o.nearTo && o.nearTo.stations) || [], buses: [] }, to).stations, buses: [] };
    if (!F.stations.length || !T.stations.length) return null;
    let best = subwayDirectCandidate(F, T, from, to);
    if (!best) {
      let pair = null, sc = Infinity;
      F.stations.forEach((a) => T.stations.forEach((b) => {
        if (a === b) return;
        const s = U.walkSec(U.haversine(from, a)) + rideSeconds(a, b, 'subway') + U.walkSec(U.haversine(b, to));
        if (s < sc) { sc = s; pair = { a: a, b: b }; }
      }));
      if (!pair) return null;
      best = { score: sc, a: pair.a, b: pair.b, kind: 'subway', line: '', rough: true };
    }
    const plan = buildTransitPlan(from, to, best.a, best.b, best.kind, best.line, {});
    plan.source = 'subway';
    plan.stationsOnly = true;
    plan.rough = !!best.rough;
    if (best.rough) plan.note = '가까운 역 기준 임시 경로예요. 버스·환승 노선을 확인하는 중…';
    plan.near = { from: { stations: F.stations, buses: [] }, to: { stations: T.stations, buses: [] } };
    plan.meta = { quick: true, stationsOnly: true };
    return plan;
  }

  async function transitPlan(from, to, opts) {
    const o = opts || {};
    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    // 엣지 플래너(Worker /transit): 양끝+중간 정류소와 경유 노선을 한 번에 병렬 조회한다.
    const workerP = o.workerPromise || ((window.Api && window.Api.transit) ? window.Api.transit(from.lat, from.lng, to.lat, to.lng, { timeout: 14000, k: 2, mk: 2 }).catch(() => null) : Promise.resolve(null));
    const [worker, nearPair] = await Promise.all([
      Promise.resolve(workerP).catch(() => null),
      (async () => {
        const needF = !(o.nearFrom && (o.nearFrom.stations || o.nearFrom.buses));
        const needT = !(o.nearTo && (o.nearTo.stations || o.nearTo.buses));
        const [a, b] = await Promise.all([
          needF ? tagoNearby(from.lat, from.lng).then((buses) => ({ stations: [], buses: buses || [] })).catch(() => ({ stations: [], buses: [] })) : Promise.resolve(o.nearFrom),
          needT ? tagoNearby(to.lat, to.lng).then((buses) => ({ stations: [], buses: buses || [] })).catch(() => ({ stations: [], buses: [] })) : Promise.resolve(o.nearTo),
        ]);
        return [a, b];
      })(),
    ]);
    const nearFromBase = nearPair[0] || { stations: [], buses: [] };
    const nearToBase = nearPair[1] || { stations: [], buses: [] };
    const wf = worker && worker.ok ? worker.from : null;
    const wt = worker && worker.ok ? worker.to : null;
    const wm = worker && worker.ok && worker.mid ? worker.mid : null;
    const F = {
      stations: prepTransitStops({ stations: nearFromBase.stations || [], buses: [] }, from).stations,
      buses: busStopsFrom(wf, nearFromBase, from),
    };
    const T = {
      stations: prepTransitStops({ stations: nearToBase.stations || [], buses: [] }, to).stations,
      buses: busStopsFrom(wt, nearToBase, to),
    };
    // Worker가 한쪽 정류소를 비워 보냈으면(업스트림 지연) 클라이언트의 TAGO 주변 정류소로 보강한다.
    if (!F.buses.length || !T.buses.length) {
      const [fb, tb] = await Promise.all([
        !F.buses.length ? tagoNearby(from.lat, from.lng).catch(() => []) : Promise.resolve([]),
        !T.buses.length ? tagoNearby(to.lat, to.lng).catch(() => []) : Promise.resolve([]),
      ]);
      if (!F.buses.length) F.buses = busStopsFrom(null, { buses: fb || [] }, from);
      if (!T.buses.length) T.buses = busStopsFrom(null, { buses: tb || [] }, to);
    }
    if ((!F.buses.length && !F.stations.length) || (!T.buses.length && !T.stations.length)) {
      throw new Error('주변에 대중교통 정류장이나 역이 없어요');
    }
    const mid = { lat: (from.lat + to.lat) / 2, lng: (from.lng + to.lng) / 2 };
    const subC = subwayDirectCandidate(F, T, from, to);
    let busC = null;
    try { busC = await busDirectCandidate(F, T, from, to); } catch (e) { busC = null; }
    let best = null;
    [subC, busC].forEach((c) => { if (c && (!best || c.score < best.score)) best = c; });
    if (!best) {
      try { best = await transferCandidate(F, T, from, to, mid, wm ? wm.stops : null); } catch (e) { best = null; }
    }
    if (!best) {
      // fallback — closest pair, marked estimated
      const fromStops = [].concat(F.buses, F.stations);
      const toStops = [].concat(T.buses, T.stations);
      let pair = null, sc = Infinity;
      fromStops.forEach((a) => toStops.forEach((b) => {
        if (transitKind(a) !== transitKind(b)) return;
        const s = U.walkSec(U.haversine(from, a)) + rideSeconds(a, b, transitKind(a)) + U.walkSec(U.haversine(b, to));
        if (s < sc) { sc = s; pair = { a: a, b: b, kind: transitKind(a) }; }
      }));
      if (!pair) {
        pair = { a: fromStops[0], b: toStops[0], kind: transitKind(fromStops[0]) };
        sc = U.walkSec(U.haversine(from, pair.a)) + rideSeconds(pair.a, pair.b, pair.kind) + U.walkSec(U.haversine(pair.b, to));
      }
      best = { score: sc, a: pair.a, b: pair.b, kind: pair.kind, line: lineFor(pair.a, pair.b, pair.kind), rough: true };
    }
    let plan;
    if (best.transfer) {
      plan = buildTransitPlan(from, to, best.a, best.b, best.kind, best.line, { route: best.route, transfer: best.transfer });
    } else {
      plan = buildTransitPlan(from, to, best.a, best.b, best.kind, best.line, { route: best.route || null });
    }
    if (best.rough) plan.note = '정확한 노선 정보를 찾지 못해 가장 가까운 승·하차 지점으로 계산한 추정 경로입니다.';
    else await enrichPlanRealtime(plan);
    plan.near = {
      from: { stations: F.stations, buses: F.buses },
      to: { stations: T.stations, buses: T.buses },
    };
    plan.meta = {
      workerMs: worker && worker.elapsedMs != null ? worker.elapsedMs : null,
      workerDirect: worker && worker.ok ? !!worker.direct : null,
      elapsedMs: Math.round(((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - t0),
    };
    return plan;
  }

  return {
    CATS, suggest, search, reverse, category, route, transitNear, transitPlan, transitPlanQuick, enrichTransitRealtime: enrichPlanRealtime, transitRealtime,
    tagoNearby, tagoArrivals, tagoRouteArrival, tagoStopRoutes, tagoRouteInfo, tagoRouteStops, tagoBusLocations,
    placeDetail, trafficData, cctvData, subwayArrivals, stationExits,
    linesOf, linesFromCategory, stationBaseName, locate, watch, stepText, weather, weatherText,
  };
})();
