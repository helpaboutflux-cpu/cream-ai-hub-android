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

    try {
      const quick = await byPhoton();
      if (quick.stations.length || quick.buses.length) return quick;
    } catch (e) {}

    const body = '(' +
      'node["railway"="station"]["station"~"^(subway|light_rail)$"](around:' + rStation + ',' + lat + ',' + lng + ');' +
      'way["railway"="station"]["station"~"^(subway|light_rail)$"](around:' + rStation + ',' + lat + ',' + lng + ');' +
      'node["public_transport"="station"]["subway"="yes"](around:' + rStation + ',' + lat + ',' + lng + ');' +
      'node["highway"="bus_stop"](around:' + rBus + ',' + lat + ',' + lng + ');' +
      ');out center 60;';
    const data = await overpass(body);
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

  return { CATS, suggest, search, reverse, category, route, transitNear, locate, watch, stepText, weather, weatherText };
})();
