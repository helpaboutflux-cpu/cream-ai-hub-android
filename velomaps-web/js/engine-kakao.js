/* Velo Maps — Kakao Maps adapter, on by default (key is built in).
   Falls back cleanly; routing stays on the free engine. */
(function () {
  const U = window.U;

  const CAT_CODE = { cafe: 'CE7', food: 'FD6', store: 'CS2', subway: 'SW8', parking: 'PK6' };
  const MAP_TYPE = {
    light: 'ROADMAP', dark: 'ROADMAP', satellite: 'HYBRID', terrain: 'TERRAIN',
  };

  let sdkPromise = null;
  function loadSdk(key) {
    if (window.kakao && window.kakao.maps && window.kakao.maps.Map) return Promise.resolve();
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + encodeURIComponent(key) + '&autoload=false&libraries=services,clusterer';
      s.onload = () => {
        if (!window.kakao || !window.kakao.maps) {
          reject(new Error('카카오맵을 불러오지 못했어요. 기본 지도로 바꿔 주세요'));
          return;
        }
        window.kakao.maps.load(() => resolve());
      };
      s.onerror = () => {
        sdkPromise = null;
        reject(new Error('카카오맵을 불러오지 못했어요. 기본 지도로 바꿔 주세요'));
      };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  function placeItem(p) {
    const cg = p.category_group_code || '';
    const cat = p.category_name || '';
    let kind = cg || 'place';
    if (!cg && /버스|정류장/.test(cat)) kind = 'bus';
    if (!cg && /지하철|전철/.test(cat)) kind = 'subway';
    return {
      id: 'kakao:' + p.id,
      placeId: String(p.id || ''),
      name: p.place_name || '장소',
      lat: Number(p.y),
      lng: Number(p.x),
      address: p.road_address_name || p.address_name || '',
      roadAddress: p.road_address_name || '',
      jibunAddress: p.address_name || '',
      category: cat,
      kind: kind,
      source: 'kakao',
      phone: p.phone || '',
      url: p.place_url ? String(p.place_url).replace(/^http:/, 'https:') : '',
    };
  }

  class KakaoEngine {
    constructor(container, opts) {
      this.container = container;
      this.opts = opts || {};
      this.styleName = this.opts.style || 'light';
      this.key = this.opts.key || '';
      this.map = null;
      this.places = null;
      this.geocoder = null;
      this.markers = new Map();
      this.savedMarkers = new Map();
      this.endpointMarkers = [];
      this.userMarker = null;
      this.polyline = null;
      this.measureLine = null;
      this.measureMarkers = [];
      this.routeCoords = null;
      this.ready = false;
      this.caps = { rotate: false, dark: false, pick: true };
      this._traffic = false;
      this._cctv = [];
      this._alerts = [];
      this._progUntil = 0;
      this.onMarkerClick = this.opts.onMarkerClick || function () {};
    }

    async init() {
      await loadSdk(this.key);
      const kakao = window.kakao;
      const center = this.opts.center || { lat: 37.5665, lng: 126.978 };
      this.map = new kakao.maps.Map(this.container, {
        center: new kakao.maps.LatLng(center.lat, center.lng),
        level: this.opts.zoom ? Math.max(1, Math.min(14, 20 - Math.round(this.opts.zoom))) : 6,
        draggable: true,
      });
      this.map.setMapTypeId(kakao.maps.MapTypeId[MAP_TYPE[this.styleName] || 'ROADMAP']);
      this.places = new kakao.maps.services.Places();
      this.geocoder = new kakao.maps.services.Geocoder();
      kakao.maps.event.addListener(this.map, 'idle', () => {
        if (this.opts.onMove) this.opts.onMove(this.getCenter());
      });
      kakao.maps.event.addListener(this.map, 'click', (e) => {
        // 드래그·핀치줌·멀티터치 직후에는 지도 탭을 장소 열기로 처리하지 않는다.
        const now = Date.now();
        if (this._dragging || this._zoomActive) return;
        if (this._progUntil && now < this._progUntil) return;
        if (now < (this._multiUntil || 0)) return;
        if (this._lastDragEnd && now - this._lastDragEnd < 300) return;
        if (this._lastZoomEnd && now - this._lastZoomEnd < 350) return;
        if (window.App && now < (App.suppressMapClickUntil || 0)) return;
        if (this.opts.onClick) this.opts.onClick({ lat: e.latLng.getLat(), lng: e.latLng.getLng() });
      });
      // 사용자가 지도를 직접 드래그·휠 줌할 때만 자동 추적을 해제한다 (프로그램 이동 제외)
      this._lastDragEnd = 0; this._lastZoomEnd = 0; this._dragging = false; this._zoomActive = false; this._multiUntil = 0;
      const suppressTap = (ms) => { try { if (window.App) App.suppressMapClickUntil = Math.max(App.suppressMapClickUntil || 0, Date.now() + ms); } catch (e) {} };
      kakao.maps.event.addListener(this.map, 'dragstart', () => {
        if (this._progUntil && Date.now() < this._progUntil) return;
        this._dragging = true; suppressTap(900);
        if (this.opts.onUserPan) this.opts.onUserPan();
      });
      kakao.maps.event.addListener(this.map, 'dragend', () => {
        this._dragging = false; this._lastDragEnd = Date.now(); suppressTap(350);
      });
      kakao.maps.event.addListener(this.map, 'zoomstart', () => {
        if (this._progUntil && Date.now() < this._progUntil) return;
        this._zoomActive = true; suppressTap(900);
        if (this.opts.onUserPan) this.opts.onUserPan();
      });
      kakao.maps.event.addListener(this.map, 'zoomend', () => {
        this._zoomActive = false; this._lastZoomEnd = Date.now(); suppressTap(400);
      });
      if (this.container) {
        const el = this.container;
        let downX = 0, downY = 0, downT = 0, moved = 0, pointers = 0, multi = false;
        el.addEventListener('pointerdown', (e) => {
          pointers += 1;
          if (pointers > 1 || e.isPrimary === false) { multi = true; this._multiUntil = Date.now() + 500; suppressTap(500); }
          downX = e.clientX; downY = e.clientY; downT = Date.now(); moved = 0;
        }, true);
        el.addEventListener('pointermove', (e) => {
          if (pointers === 0) return;
          const d = Math.hypot(e.clientX - downX, e.clientY - downY);
          if (d > moved) moved = d;
          if (moved > 8) suppressTap(450);
        }, true);
        const endPtr = (e) => {
          pointers = Math.max(0, pointers - 1);
          const longPress = downT && (Date.now() - downT > 700);
          if (moved > 8 || multi || longPress || (e && e.type === 'pointercancel')) {
            this._lastDragEnd = Date.now(); suppressTap(350);
          }
          if (pointers === 0) multi = false;
        };
        el.addEventListener('pointerup', endPtr, true);
        el.addEventListener('pointercancel', endPtr, true);
        el.addEventListener('touchstart', (e) => {
          if (e.touches && e.touches.length > 1) { this._multiUntil = Date.now() + 550; suppressTap(550); }
        }, { passive: true, capture: true });
        el.addEventListener('touchmove', () => { suppressTap(300); }, { passive: true, capture: true });
        el.addEventListener('wheel', () => { this._lastZoomEnd = Date.now(); suppressTap(450); }, { passive: true, capture: true });
      }
      this.ready = true;
      return this;
    }

    setStyle(name) {
      if (!this.map || !window.kakao) return;
      this.styleName = name;
      const id = window.kakao.maps.MapTypeId[MAP_TYPE[name] || 'ROADMAP'];
      this.map.setMapTypeId(id);
      if (this._traffic) { try { this.map.addOverlayMapTypeId(window.kakao.maps.MapTypeId.TRAFFIC); } catch (e) {} }
    }

    /** 도로 혼잡도 레이어 — 카카오맵 교통정보 오버레이(TRAFFIC). 실시간 색상(원활/서행/정체). */
    setTraffic(on) {
      if (!this.map || !window.kakao) return false;
      try {
        if (on) this.map.addOverlayMapTypeId(window.kakao.maps.MapTypeId.TRAFFIC);
        else this.map.removeOverlayMapTypeId(window.kakao.maps.MapTypeId.TRAFFIC);
        this._traffic = !!on;
        return true;
      } catch (e) { return false; }
    }

    /** CCTV 마커 — 좌표 위 카메라 핀. */
    showCctv(items, onTap) {
      if (!this.map || !window.kakao) return;
      this.clearCctv();
      (items || []).forEach((it) => {
        const x = Number(it.x != null ? it.x : it.lng); const y = Number(it.y != null ? it.y : it.lat);
        if (!isFinite(x) || !isFinite(y)) return;
        const el = document.createElement('div');
        el.className = 'mk-cctv';
        el.innerHTML = '<i>' + I.svg('camera') + '</i>';
        el.title = it.name || 'CCTV';
        el.addEventListener('click', (ev) => { ev.stopPropagation(); onTap(it); });
        const ov = new window.kakao.maps.CustomOverlay({
          position: new window.kakao.maps.LatLng(y, x), content: el, yAnchor: 1, zIndex: 4,
        });
        ov.setMap(this.map);
        this._cctv.push(ov);
      });
    }

    clearCctv() {
      (this._cctv || []).forEach((o) => { try { o.setMap(null); } catch (e) {} });
      this._cctv = [];
    }

    /** 경로 위험 마커(단속카메라·과속방지턱·톨게이트·돌발상황). */
    showAlerts(items) {
      if (!this.map || !window.kakao || !window.Hazards) return;
      this.clearAlerts();
      (items || []).forEach((a) => {
        if (!isFinite(a.lat) || !isFinite(a.lng)) return;
        const el = Hazards.markerEl(a);
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (this.opts.onAlertClick) this.opts.onAlertClick(a);
        });
        const ov = new window.kakao.maps.CustomOverlay({
          position: new window.kakao.maps.LatLng(a.lat, a.lng), content: el, yAnchor: 1, zIndex: 4,
        });
        ov.setMap(this.map);
        this._alerts.push(ov);
      });
    }

    clearAlerts() {
      (this._alerts || []).forEach((o) => { try { o.setMap(null); } catch (e) {} });
      this._alerts = [];
    }

    getCenter() {
      if (!this.map) return { lat: 37.5665, lng: 126.978, zoom: 14 };
      const c = this.map.getCenter();
      return { lat: c.getLat(), lng: c.getLng(), zoom: 20 - this.map.getLevel(), bearing: 0, pitch: 0 };
    }

    flyTo(lat, lng, zoom) {
      if (!this.map || !window.kakao) return;
      this._progUntil = Date.now() + 900;
      const pos = new window.kakao.maps.LatLng(lat, lng);
      // 줌 레벨을 먼저 바꾼 뒤 panTo — 카카오맵은 레벨 애니메이션이 진행 중인 panTo를 취소한다
      if (zoom != null) {
        const lv = Math.max(1, Math.min(14, 20 - Math.round(zoom)));
        if (this.map.getLevel() !== lv) this.map.setLevel(lv);
      }
      this.map.panTo(pos);
    }

    easeTo(lat, lng, zoom) { this.flyTo(lat, lng, zoom); }

    fitCoords(coords, padding) {
      if (!this.map || !window.kakao || !coords || !coords.length) return;
      const kakao = window.kakao;
      const b = new kakao.maps.LatLngBounds();
      coords.forEach((c) => b.extend(new kakao.maps.LatLng(c[1], c[0])));
      this.map.setBounds(b, padding ? 40 : 20, 40, 40);
    }

    navPose(lat, lng, bearing, pitch, zoom) {
      this._progUntil = Date.now() + 900;
      this.flyTo(lat, lng, zoom || 17);
    }

    zoomBy(d) {
      if (!this.map) return;
      this._progUntil = Date.now() + 700;
      this.map.setLevel(Math.max(1, Math.min(14, this.map.getLevel() - d)), { animate: true });
    }

    /** 길안내 카메라 — 레벨이 같으면 매 틱마다 panTo로 따라간다. */
    resetBearing() {}
    getBearing() { return 0; }
    resize() { if (this.map && window.kakao) this.map.relayout(); }
    destroy() { this.clearCctv(); this.clearAlerts(); if (this.map) { this.map = null; } }

    // ---------- markers ----------
    _overlay(item, cls, html, anchorY) {
      const kakao = window.kakao;
      const el = document.createElement('div');
      el.className = cls;
      el.innerHTML = html;
      el.addEventListener('click', (ev) => { ev.stopPropagation(); this.onMarkerClick(item); });
      return new kakao.maps.CustomOverlay({
        position: new kakao.maps.LatLng(item.lat, item.lng),
        content: el,
        yAnchor: anchorY == null ? 1 : anchorY,
        zIndex: 3,
      });
    }

    _sync(list, store, cls, numbered) {
      const keep = new Set((list || []).map((i) => String(i.id)));
      store.forEach((ov, key) => {
        if (!keep.has(key)) { ov.setMap(null); store.delete(key); }
      });
      (list || []).forEach((item, idx) => {
        const key = String(item.id);
        if (store.has(key)) return;
        const html = numbered
          ? '<i>' + (idx + 1) + '</i><span class="mk-label">' + U.esc(item.name) + '</span>'
          : '<i>' + I.cat(item.cat) + '</i><span class="mk-label">' + U.esc(item.name) + '</span>';
        const ov = this._overlay(item, cls, html, 1);
        ov.setMap(this.map);
        store.set(key, ov);
      });
    }

    showResults(items) { this._sync(items, this.markers, 'mk num', true); }
    showSaved(places) { this._sync(places, this.savedMarkers, 'mk saved', false); }

    setActive(id) {
      this.markers.forEach((ov, key) => {
        const el = ov.getContent();
        const on = id != null && key === String(id);
        el.classList.toggle('active', on);
        el.classList.toggle('show-label', on);
      });
    }

    setEndpoints(from, to) {
      if (!this.map) return;
      this.endpointMarkers.forEach((o) => o.setMap(null));
      this.endpointMarkers = [];
      if (from) {
        const o = this._overlay(from, 'mk-end', '', 0.5);
        o.setMap(this.map); this.endpointMarkers.push(o);
      }
      if (to) {
        const o = this._overlay(to, 'mk-end to', '', 0.5);
        o.setMap(this.map); this.endpointMarkers.push(o);
      }
    }

    setUser(fix, follow) {
      if (!this.map || !window.kakao || !fix) return;
      if (!this.userMarker) {
        this.userMarker = this._overlay(fix, 'mk-me', '', 0.5);
        this.userMarker.setMap(this.map);
      } else {
        this.userMarker.setPosition(new window.kakao.maps.LatLng(fix.lat, fix.lng));
      }
      if (follow) this.flyTo(fix.lat, fix.lng, 16);
    }

    removeUser() {
      if (this.userMarker) { this.userMarker.setMap(null); this.userMarker = null; }
    }

    drawRoute(coords, mode) {
      if (!this.map || !window.kakao) return;
      this.routeCoords = coords || [];
      if (this.polyline) this.polyline.setMap(null);
      if (!this.routeCoords.length) return;
      const path = this.routeCoords.map((c) => new window.kakao.maps.LatLng(c[1], c[0]));
      this.polyline = new window.kakao.maps.Polyline({
        path: path,
        strokeWeight: 5,
        strokeColor: mode === 'walk' ? '#1f7a4d' : '#F43F5E',
        strokeOpacity: 0.95,
        strokeStyle: mode === 'walk' ? 'dashed' : 'solid',
        strokeStyle: mode === 'walk' ? 'shortdash' : 'solid',
      });
      this.polyline.setMap(this.map);
    }

    clearRoute() {
      this.routeCoords = null;
      if (this.polyline) { this.polyline.setMap(null); this.polyline = null; }
    }

    setMeasure(points) {
      if (!this.map || !window.kakao) return;
      this.measureMarkers.forEach((o) => o.setMap(null));
      this.measureMarkers = [];
      if (this.measureLine) { this.measureLine.setMap(null); this.measureLine = null; }
      const pts = points || [];
      if (pts.length > 1) {
        this.measureLine = new window.kakao.maps.Polyline({
          path: pts.map((p) => new window.kakao.maps.LatLng(p.lat, p.lng)),
          strokeWeight: 4, strokeColor: '#FB923C', strokeOpacity: 0.95, strokeStyle: 'shortdash',
        });
        this.measureLine.setMap(this.map);
      }
      pts.forEach((p, i) => {
        const ov = this._overlay(p, 'mk-measure', String(i + 1), 0.5);
        ov.setMap(this.map);
        this.measureMarkers.push(ov);
      });
    }

    clearMeasure() {
      this.measureMarkers.forEach((o) => o.setMap(null));
      this.measureMarkers = [];
      if (this.measureLine) { this.measureLine.setMap(null); this.measureLine = null; }
    }

    // ---------- search ----------
    _searchKeyword(q, near) {
      return new Promise((resolve, reject) => {
        if (!this.places) return reject(new Error('카카오 검색을 사용할 수 없습니다'));
        const opts = { size: 15, sort: window.kakao.maps.services.SortBy.ACCURACY };
        if (near) {
          opts.location = new window.kakao.maps.LatLng(near.lat, near.lng);
        }
        this.places.keywordSearch(q, (data, status) => {
          if (status === window.kakao.maps.services.Status.OK) {
            const items = data.map(placeItem);
            const ql = (q || '').trim().toLowerCase().replace(/\s+/g, '');
            items.sort((a, b) => {
              const an = (a.name || '').toLowerCase().replace(/\s+/g, '');
              const bn = (b.name || '').toLowerCase().replace(/\s+/g, '');
              const aExact = an === ql ? 2 : (an.startsWith(ql) ? 1 : 0);
              const bExact = bn === ql ? 2 : (bn.startsWith(ql) ? 1 : 0);
              if (aExact !== bExact) return bExact - aExact;
              return 0;
            });
            resolve(items);
          }
          else if (status === window.kakao.maps.services.Status.ZERO_RESULT) resolve([]);
          else reject(new Error('카카오 검색 오류'));
        }, opts);
      });
    }

    search(q, near) { return this._searchKeyword(q, near); }
    suggest(q, near) { return this._searchKeyword(q, near); }

    category(key, center) {
      return new Promise((resolve, reject) => {
        const code = CAT_CODE[key];
        if (!code) return resolve([]);
        this.places.categorySearch(code, (data, status) => {
          if (status === window.kakao.maps.services.Status.OK) resolve(data.map(placeItem));
          else if (status === window.kakao.maps.services.Status.ZERO_RESULT) resolve([]);
          else reject(new Error('카카오 주변 검색 오류'));
        }, {
          location: new window.kakao.maps.LatLng(center.lat, center.lng),
          radius: 2000,
          sort: 'distance',
          size: 15,
        });
      });
    }

    reverse(lat, lng) {
      return new Promise((resolve) => {
        if (!this.geocoder) return resolve(Geo.reverse(lat, lng));
        const kakao = window.kakao;
        const pos = new kakao.maps.LatLng(lat, lng);
        // 확대(카카오 레벨 작음)일수록 좁게: 30~60m 안에서 가장 가까운 실제 POI를 찾는다.
        const level = this.map && this.map.getLevel ? Number(this.map.getLevel()) : 4;
        const radius = Math.max(30, Math.min(60, Math.round(22 + (isFinite(level) ? level : 4) * 7)));
        const hits = [];
        let pending = 0, finished = false, fallback = null, fallbackReady = false, settle = null;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (settle) { clearTimeout(settle); settle = null; }
          if (hits.length) {
            hits.sort((a, b) => a.d - b.d);
            return resolve(hits[0].item);
          }
          if (fallbackReady) return resolve(fallback);
          resolve({ name: '지도 위치', address: lat.toFixed(5) + ', ' + lng.toFixed(5), kind: 'point', lat: lat, lng: lng });
        };
        const tryFinish = () => {
          if (finished) return;
          if (pending <= 0) return finish();
          // 첫 POI가 오면 나머지 병렬 조회를 짧게만(650ms) 더 기다리고 가장 가까운 것으로 확정한다.
          if (hits.length && !settle) settle = setTimeout(finish, 650);
        };
        const addHit = (p) => {
          if (!p) return;
          const plat = Number(p.y), plng = Number(p.x);
          if (!isFinite(plat) || !isFinite(plng)) return;
          const d = U.haversine({ lat: lat, lng: lng }, { lat: plat, lng: plng });
          if (d > radius) return;
          const id = String(p.id || '');
          if (hits.some((h) => (id && h.item.placeId === id) || (h.item.name === p.place_name && h.d < 3))) return;
          hits.push({ d: d, item: Object.assign(placeItem(p), { distance: Math.round(d) }) });
        };
        const keyword = (q, r) => {
          if (!this.places || !q) return;
          pending += 1;
          try {
            this.places.keywordSearch(q, (data, st) => {
              pending -= 1;
              if (st === kakao.maps.services.Status.OK && data) data.slice(0, 6).forEach(addHit);
              tryFinish();
            }, { location: pos, radius: r, sort: kakao.maps.services.SortBy.DISTANCE, size: 5 });
          } catch (e) { pending -= 1; tryFinish(); }
        };
        // 1) 좌표 → 주소(폴백용) — 병렬 POI 조회와 함께 즉시 출발
        this.geocoder.coord2Address(lng, lat, (result, status) => {
          const ok = status === kakao.maps.services.Status.OK && result && result[0];
          const road = ok ? result[0].road_address : null;
          const addr = ok ? result[0].address : null;
          const bName = road && road.building_name ? road.building_name.trim() : '';
          const fullAddr = (road && road.address_name) || (addr && addr.address_name) || '';
          fallback = { name: bName || fullAddr || '지도 위치', address: fullAddr || (lat.toFixed(5) + ', ' + lng.toFixed(5)), kind: 'point', lat: lat, lng: lng };
          fallbackReady = true;
          if (bName) keyword(bName, 100);
          tryFinish();
        });
        // 2) 주변 POI 카테고리 전부를 동시에 조회 (가까운 순으로 골라짐)
        if (this.places) {
          const cats = ['FD6', 'CE7', 'CS2', 'MT1', 'AT4', 'CT1', 'PK6', 'HP8', 'PM9', 'BK9', 'SW8', 'AD5', 'PO3', 'SC4', 'AC5'];
          cats.forEach((code) => {
            pending += 1;
            try {
              this.places.categorySearch(code, (data, st) => {
                pending -= 1;
                if (st === kakao.maps.services.Status.OK && data) data.slice(0, 6).forEach(addHit);
                tryFinish();
              }, { location: pos, radius: radius, sort: kakao.maps.services.SortBy.DISTANCE, size: 6 });
            } catch (e) { pending -= 1; tryFinish(); }
          });
        }
        // 전체 안전 상한: 2.3초 뒤엔 가진 것 중 최선으로 확정
        setTimeout(finish, 2300);
      });
    }
  }

  KakaoEngine.load = loadSdk;
  window.KakaoEngine = KakaoEngine;
})();
