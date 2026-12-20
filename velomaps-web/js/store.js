/* Velo Maps — local state (places, settings, recents) + LK sync payloads */
window.Store = (function () {
  const KEY = 'velomaps:v1';
  const U = window.U;

  // 빌트인 기본값 — API 키는 설정 화면에 노출하지 않고 여기서만 관리한다.
  // 공공데이터(TAGO·교통·CCTV·지하철) 키는 Cloudflare Worker(velomaps-api)에만 있고,
  // 웹과 APK는 이 프록시 주소로만 호출한다.
  const DEFAULT_SETTINGS = {
    engine: 'kakao',
    style: 'light',
    theme: 'auto',
    kakaoJs: '8485d7b6686ff4d131d8a85285714656',
    kakaoRest: '',
    foursquareKey: '',
    mapillaryToken: 'MLY|29468160749460899|24706a0d57b6be4b044dbef30a57993b',
    apiBase: 'https://velomaps-api.helpaboutflux.workers.dev',
    tagoProxy: '',
  };

  const state = {
    places: [],
    recent: [],
    routeHistory: [],
    settings: Object.assign({}, DEFAULT_SETTINGS),
    camera: null,
    updatedAt: 0,
  };

  const listeners = new Set();
  const emit = (what) => listeners.forEach((fn) => { try { fn(what, state); } catch (e) { console.warn(e); } });

  function sanitizePlace(p) {
    if (!p || typeof p !== 'object') return null;
    const lat = Number(p.lat), lng = Number(p.lng);
    if (!isFinite(lat) || !isFinite(lng)) return null;
    return {
      id: String(p.id || U.uuid()),
      name: String(p.name || '이름 없는 장소').slice(0, 120),
      cat: ['home', 'work', 'food', 'want', 'other'].indexOf(p.cat) >= 0 ? p.cat : 'other',
      lat: lat, lng: lng,
      address: String(p.address || '').slice(0, 300),
      memo: String(p.memo || '').slice(0, 400),
      createdAt: Number(p.createdAt) || Date.now(),
      updatedAt: Number(p.updatedAt) || Date.now(),
    };
  }

  function load() {
    const raw = U.readLS(KEY, null);
    if (!raw || typeof raw !== 'object') return;
    state.places = Array.isArray(raw.places) ? raw.places.map(sanitizePlace).filter(Boolean) : [];
    state.recent = Array.isArray(raw.recent) ? raw.recent.filter((r) => r && isFinite(r.lat) && isFinite(r.lng)).slice(0, 16) : [];
    state.routeHistory = Array.isArray(raw.routeHistory) ? raw.routeHistory.filter((r) => r && r.from && r.to).slice(0, 12) : [];
    state.settings = Object.assign({}, DEFAULT_SETTINGS, raw.settings || {});
    if (!state.settings.kakaoJs) {
      state.settings.kakaoJs = DEFAULT_SETTINGS.kakaoJs;
      state.settings.engine = 'kakao';
    }
    if (!state.settings.mapillaryToken) state.settings.mapillaryToken = DEFAULT_SETTINGS.mapillaryToken;
    if (!state.settings.apiBase) state.settings.apiBase = DEFAULT_SETTINGS.apiBase;
    state.camera = raw.camera && isFinite(raw.camera.lat) ? raw.camera : null;
    state.updatedAt = Number(raw.updatedAt) || 0;
  }

  let saveTimer = null;
  function persist(immediate) {
    state.updatedAt = Date.now();
    const write = () => {
      U.writeLS(KEY, {
        places: state.places,
        recent: state.recent,
        routeHistory: state.routeHistory,
        settings: state.settings,
        camera: state.camera,
        updatedAt: state.updatedAt,
      });
    };
    if (immediate) { clearTimeout(saveTimer); write(); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(write, 250);
  }

  load();

  const Store = {
    state,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit,

    get settings() { return state.settings; },
    setSettings(patch, opts) {
      Object.assign(state.settings, patch || {});
      persist(opts && opts.immediate);
      emit('settings');
    },

    get places() { return state.places; },
    find(id) { return state.places.find((p) => p.id === id) || null; },
    findNear(lat, lng, meters) {
      return state.places.find((p) => U.haversine(p, { lat, lng }) < (meters || 30)) || null;
    },
    add(place) {
      const p = sanitizePlace(Object.assign({}, place, { id: U.uuid(), createdAt: Date.now(), updatedAt: Date.now() }));
      if (!p) return null;
      state.places.unshift(p);
      persist(true); emit('places');
      if (window.Sync) window.Sync.schedule();
      return p;
    },
    update(id, patch) {
      const p = Store.find(id);
      if (!p) return null;
      Object.assign(p, patch, { updatedAt: Date.now() });
      persist(true); emit('places');
      if (window.Sync) window.Sync.schedule();
      return p;
    },
    remove(id) {
      const i = state.places.findIndex((p) => p.id === id);
      if (i < 0) return false;
      state.places.splice(i, 1);
      persist(true); emit('places');
      if (window.Sync) window.Sync.schedule();
      return true;
    },

    pushRecent(entry) {
      if (!entry || !isFinite(entry.lat) || !isFinite(entry.lng)) return;
      const key = (entry.text || '').trim().toLowerCase() + '@' + entry.lat.toFixed(4) + ',' + entry.lng.toFixed(4);
      state.recent = state.recent.filter((r) => ((r.text || '').trim().toLowerCase() + '@' + r.lat.toFixed(4) + ',' + r.lng.toFixed(4)) !== key);
      state.recent.unshift(Object.assign({ at: Date.now() }, entry, { text: String(entry.text || '').slice(0, 120) }));
      state.recent = state.recent.slice(0, 12);
      persist(); emit('recent');
    },
    clearRecent() { state.recent = []; persist(true); emit('recent'); },

    get routeHistory() { return state.routeHistory; },
    pushRoute(entry) {
      if (!entry || !entry.from || !entry.to) return;
      const key = (entry.mode || 'car') + '|' + entry.from.lat.toFixed(4) + ',' + entry.from.lng.toFixed(4) + '|' + entry.to.lat.toFixed(4) + ',' + entry.to.lng.toFixed(4);
      state.routeHistory = state.routeHistory.filter((r) => (r.mode || 'car') + '|' + r.from.lat.toFixed(4) + ',' + r.from.lng.toFixed(4) + '|' + r.to.lat.toFixed(4) + ',' + r.to.lng.toFixed(4) !== key);
      state.routeHistory.unshift(Object.assign({ id: U.uuid(), at: Date.now() }, entry));
      state.routeHistory = state.routeHistory.slice(0, 10);
      persist(); emit('route');
    },
    removeRoute(id) {
      state.routeHistory = state.routeHistory.filter((r) => r.id !== id);
      persist(true); emit('route');
    },
    clearRoutes() { state.routeHistory = []; persist(true); emit('route'); },

    setCamera(cam) {
      state.camera = { lat: cam.lat, lng: cam.lng, zoom: cam.zoom, bearing: cam.bearing || 0, pitch: cam.pitch || 0 };
      persist();
    },

    /** LK account payload — API keys are never uploaded. */
    toPayload() {
      return {
        v: 1,
        app: 'velomaps',
        source: 'Web',
        updatedAt: Date.now(),
        places: state.places,
        recent: state.recent.slice(0, 12),
        routeHistory: state.routeHistory.slice(0, 10),
        settings: { engine: state.settings.engine, style: state.settings.style, theme: state.settings.theme },
      };
    },
    applyRemote(remote) {
      if (!remote || typeof remote !== 'object') return false;
      let changed = false;
      if (Array.isArray(remote.places)) {
        const byId = {};
        state.places.forEach((p) => { byId[p.id] = p; });
        remote.places.map(sanitizePlace).filter(Boolean).forEach((r) => {
          const mine = byId[r.id];
          if (!mine) { state.places.push(r); changed = true; }
          else if ((r.updatedAt || 0) > (mine.updatedAt || 0)) { Object.assign(mine, r); changed = true; }
        });
      }
      if (Array.isArray(remote.recent)) {
        remote.recent.slice(0, 12).forEach((r) => {
          if (!state.recent.some((x) => x.text === r.text && Math.abs(x.lat - r.lat) < 1e-5 && Math.abs(x.lng - r.lng) < 1e-5)) {
            state.recent.push(r); changed = true;
          }
        });
        state.recent = state.recent.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 12);
      }
      if (Array.isArray(remote.routeHistory)) {
        remote.routeHistory.slice(0, 10).forEach((r) => {
          if (!r || !r.from || !r.to) return;
          if (!state.routeHistory.some((x) => x.id === r.id)) { state.routeHistory.push(r); changed = true; }
        });
        state.routeHistory = state.routeHistory.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 10);
      }
      if (remote.settings) {
        ['engine', 'style', 'theme'].forEach((k) => {
          if (remote.settings[k] && remote.settings[k] !== state.settings[k] && !state._touched || false) { /* theme stays local */ }
        });
      }
      if (changed) { persist(true); emit('places'); }
      return changed;
    },

    exportJSON() {
      return JSON.stringify({
        app: 'velomaps', version: 1, exportedAt: new Date().toISOString(),
        places: state.places, recent: state.recent,
      }, null, 2);
    },
    importJSON(text) {
      let data;
      try { data = JSON.parse(text); } catch (e) { throw new Error('JSON을 읽지 못했습니다'); }
      const list = Array.isArray(data) ? data : (data && data.places);
      if (!Array.isArray(list)) throw new Error('장소 목록이 없습니다');
      let added = 0;
      list.map(sanitizePlace).filter(Boolean).forEach((p) => {
        if (!Store.find(p.id) && !Store.findNear(p.lat, p.lng, 8)) { state.places.push(p); added++; }
      });
      persist(true); emit('places');
      if (window.Sync) window.Sync.schedule();
      return added;
    },
    clearAll() {
      state.places = []; state.recent = []; state.camera = null;
      persist(true); emit('places'); emit('recent');
      if (window.Sync) window.Sync.schedule();
    },
  };

  Object.assign(Store, { KEY, DEFAULT_SETTINGS });
  window.Store = Store;
  return Store;
})();
