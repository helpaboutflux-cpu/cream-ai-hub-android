/* Velo Maps — MapLibre GL engine with free raster basemaps (no key needed) */
(function () {
  const U = window.U;

  // Free vector basemaps (no key): OpenFreeMap styles on OpenMapTiles data.
  const VECTOR_STYLES = {
    light: 'https://tiles.openfreemap.org/styles/bright',
    positron: 'https://tiles.openfreemap.org/styles/positron',
    dark: 'https://tiles.openfreemap.org/styles/dark',
    liberty: 'https://tiles.openfreemap.org/styles/liberty',
    bright: 'https://tiles.openfreemap.org/styles/bright',
  };

  // Raster extras (satellite / terrain) and an offline fallback.
  const STYLES = {
    satellite: {
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256, bg: '#0b1722', maxZoom: 19,
      labels: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    },
    terrain: {
      tiles: ['https://a.tile.opentopomap.org/{z}/{x}/{y}.png', 'https://b.tile.opentopomap.org/{z}/{x}/{y}.png'],
      tileSize: 256, bg: '#f1ede2', maxZoom: 17,
      attribution: '© OpenStreetMap © SRTM · OpenTopoMap (CC-BY-SA)',
    },
    fallback: {
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256, bg: '#efede7', maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    },
  };

  function rasterStyle(name) {
    const s = STYLES[name] || STYLES.fallback;
    const layers = [
      { id: 'bg', type: 'background', paint: { 'background-color': s.bg } },
      { id: 'base', type: 'raster', source: 'base', paint: { 'raster-fade-duration': 220 } },
    ];
    const sources = {
      base: { type: 'raster', tiles: s.tiles, tileSize: s.tileSize, maxzoom: s.maxZoom, attribution: s.attribution },
    };
    if (s.labels) {
      sources.labels = { type: 'raster', tiles: s.labels, tileSize: 256, maxzoom: s.maxZoom };
      layers.push({ id: 'labels', type: 'raster', source: 'labels', paint: { 'raster-fade-duration': 220, 'raster-opacity': 0.9 } });
    }
    return { version: 8, sources: sources, layers: layers };
  }

  /** Prefer Korean place names (OpenMapTiles ships name:nonlatin for Korea). */
  function localizeStyle(style) {
    const ko = ['coalesce', ['get', 'name:nonlatin'], ['get', 'name'], ['get', 'name:latin']];
    (style.layers || []).forEach((l) => {
      if (!l.layout || !l.layout['text-field']) return;
      if (/shield|housenum|waterway|airport|station/.test(l.id)) {
        if (/shield|housenum/.test(l.id)) return;
      }
      l.layout['text-field'] = ko;
    });
    return style;
  }

  const styleCache = {};
  async function loadStyle(name) {
    if (VECTOR_STYLES[name]) {
      if (styleCache[name]) return styleCache[name];
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 9000);
        const res = await fetch(VECTOR_STYLES[name], { signal: ctrl.signal });
        clearTimeout(t);
        if (!res.ok) throw new Error('style ' + res.status);
        const json = localizeStyle(await res.json());
        styleCache[name] = json;
        return json;
      } catch (e) {
        U.trail('vector style unavailable, using raster fallback: ' + (e && e.message));
        return rasterStyle('fallback');
      }
    }
    return rasterStyle(name);
  }

  class OsmEngine {
    constructor(container, opts) {
      this.container = container;
      this.opts = opts || {};
      this.map = null;
      this.styleName = this.opts.style || 'light';
      this.markers = new Map();
      this.savedMarkers = new Map();
      this.endpointMarkers = [];
      this.userMarker = null;
      this.routeCoords = null;
      this.routeMode = 'car';
      this.measurePoints = [];
      this.measureMarkers = [];
      this._cctv = [];
      this._traffic = [];
      this._alerts = [];
      this._trafficOn = false;
      this.ready = false;
      this._readyWaiters = [];
      this.onMarkerClick = this.opts.onMarkerClick || function () {};
    }

    async init() {
      const style = await loadStyle(this.styleName);
      const map = new maplibregl.Map({
        container: this.container,
        style: style,
        center: this.opts.center ? [this.opts.center.lng, this.opts.center.lat] : [126.978, 37.5665],
        zoom: this.opts.zoom || 15,
        maxZoom: 19.5,
        minZoom: 2,
        pitchWithRotate: true,
        dragRotate: true,
        attributionControl: { compact: true },
        fadeDuration: 120,
        logoPosition: 'bottom-left',
      });
      this.map = map;
      if (this.container) this.container.classList.toggle('is-night', this.styleName === 'dark');
      // 사용자가 지도를 직접 드래그·회전·줌할 때만 자동 추적을 해제한다 (프로그램 이동은 originalEvent 없음)
      const userPan = () => { if (this.opts.onUserPan) this.opts.onUserPan(); };
      map.on('dragstart', userPan);
      map.on('rotatestart', (e) => { if (e && e.originalEvent) userPan(); });
      map.on('zoomstart', (e) => { if (e && e.originalEvent) userPan(); });
      if (this.container) {
        this.container.addEventListener('wheel', userPan, { passive: true });
        this.container.addEventListener('touchstart', (e) => { if (e.touches && e.touches.length >= 2) userPan(); }, { passive: true });
      }
      map.touchZoomRotate.enableRotation();
      map.dragRotate.enable();
      map.keyboard.enable();

      map.on('style.load', () => this._onStyleLoad());
      map.on('moveend', () => {
        if (this.opts.onMove) this.opts.onMove(this.getCenter());
      });
      map.on('rotate', () => {
        if (this.opts.onRotate) this.opts.onRotate(map.getBearing());
      });
      map.on('click', (e) => {
        if (this.opts.onClick) this.opts.onClick({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      });
      map.on('contextmenu', (e) => {
        if (e && e.originalEvent && e.originalEvent.preventDefault) e.originalEvent.preventDefault();
        if (this.opts.onLongPress) this.opts.onLongPress({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      });
      map.on('error', (e) => {
        const msg = e && e.error ? e.error.message : '';
        if (msg && /tile|fetch|network/i.test(msg)) U.trail('map error: ' + msg);
      });

      await new Promise((resolve) => {
        if (map.loaded()) return resolve();
        map.once('load', resolve);
        setTimeout(resolve, 6000);
      });
      this.ready = true;
      return this;
    }

    _onStyleLoad() {
      this._addRouteLayers();
      this._addMeasureLayers();
      this._readyWaiters.splice(0).forEach((fn) => fn());
    }

    whenReady(fn) {
      if (this.ready) fn();
      else this._readyWaiters.push(fn);
    }

    _addRouteLayers() {
      const map = this.map;
      if (!map || !map.isStyleLoaded()) return;
      if (!map.getSource('route')) {
        map.addSource('route', { type: 'geojson', data: this._routeGeoJSON() });
      }
      if (!map.getLayer('route-casing')) {
        map.addLayer({
          id: 'route-casing', type: 'line', source: 'route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': 0.9 },
        });
      }
      if (!map.getLayer('route-line')) {
        map.addLayer({
          id: 'route-line', type: 'line', source: 'route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': this.routeMode === 'walk' ? '#1f7a4d' : '#F43F5E',
            'line-width': 5.2,
            'line-opacity': 0.96,
          },
        });
      }
    }

    _addMeasureLayers() {
      const map = this.map;
      if (!map || !map.isStyleLoaded()) return;
      if (!map.getSource('measure')) {
        map.addSource('measure', { type: 'geojson', data: this._measureGeoJSON() });
        map.addLayer({
          id: 'measure-line', type: 'line', source: 'measure',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#F43F5E', 'line-width': 3.4, 'line-dasharray': [1.6, 1.2] },
        });
      }
    }

    _measureGeoJSON() {
      const pts = this.measurePoints || [];
      if (pts.length < 2) return { type: 'FeatureCollection', features: [] };
      return {
        type: 'FeatureCollection',
        features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map((p) => [p.lng, p.lat]) } }],
      };
    }

    setMeasure(points) {
      this.measurePoints = points || [];
      const map = this.map;
      this.measureMarkers.forEach((m) => m.remove());
      this.measureMarkers = [];
      if (!map) return;
      const apply = () => {
        const src = map.getSource('measure');
        if (src && src.setData) src.setData(this._measureGeoJSON());
        else this._addMeasureLayers();
      };
      if (map.isStyleLoaded()) apply(); else map.once('idle', apply);
      this.measurePoints.forEach((p, i) => {
        const el = this._el(String(i + 1), 'mk-measure');
        this.measureMarkers.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(map));
      });
    }

    clearMeasure() {
      this.measurePoints = [];
      this.measureMarkers.forEach((m) => m.remove());
      this.measureMarkers = [];
      const map = this.map;
      if (!map) return;
      const src = map.getSource('measure');
      if (src && src.setData) src.setData({ type: 'FeatureCollection', features: [] });
    }

    _routeGeoJSON() {
      if (!this.routeCoords || !this.routeCoords.length) {
        return { type: 'FeatureCollection', features: [] };
      }
      return {
        type: 'FeatureCollection',
        features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: this.routeCoords } }],
      };
    }

    async setStyle(name) {
      if (!VECTOR_STYLES[name] && !STYLES[name]) name = 'light';
      this.styleName = name;
      if (this.container) this.container.classList.toggle('is-night', name === 'dark');
      if (!this.map) return;
      const token = (this._styleToken = (this._styleToken || 0) + 1);
      const style = await loadStyle(name);
      if (token !== this._styleToken || !this.map) return;
      this.map.setStyle(style);
    }

    /* ---------- traffic & CCTV overlays ---------- */
    setTraffic(on) {
      this._trafficOn = !!on;
      if (!on) this.clearTraffic();
      return true;
    }
    /** 고속도로 소통 지점(좌표가 있는 경우)을 원활·서행·정체 색 점으로 그린다. */
    showTraffic(items) {
      this.clearTraffic();
      const map = this.map;
      if (!map) return;
      (items || []).forEach((it) => {
        const x = Number(it.x != null ? it.x : it.lng); const y = Number(it.y != null ? it.y : it.lat);
        if (!isFinite(x) || !isFinite(y)) return;
        const grade = String(it.grade || '1');
        const el = document.createElement('div');
        el.className = 'mk-traffic g' + grade;
        el.title = (it.conzone || it.name || '') + ' · ' + (it.gradeLabel || '') + (it.speed != null ? ' · ' + it.speed + 'km/h' : '');
        const m = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([x, y]).addTo(map);
        this._traffic.push(m);
      });
    }
    clearTraffic() { this._traffic.forEach((m) => m.remove()); this._traffic = []; }
    showCctv(items, onTap) {
      this.clearCctv();
      const map = this.map;
      if (!map) return;
      (items || []).forEach((it) => {
        const x = Number(it.x != null ? it.x : it.lng); const y = Number(it.y != null ? it.y : it.lat);
        if (!isFinite(x) || !isFinite(y)) return;
        const el = document.createElement('div');
        el.className = 'mk-cctv';
        el.innerHTML = '<i>' + I.svg('camera') + '</i>';
        el.title = it.name || 'CCTV';
        el.addEventListener('click', (ev) => { ev.stopPropagation(); onTap(it); });
        const m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 4] }).setLngLat([x, y]).addTo(map);
        this._cctv.push(m);
      });
    }
    clearCctv() { this._cctv.forEach((m) => m.remove()); this._cctv = []; }
    /** 경로 위험 마커: 단속카메라(제한속도 배지)·과속방지턱·톨게이트·돌발상황 */
    showAlerts(items) {
      this.clearAlerts();
      const map = this.map;
      if (!map || !window.Hazards) return;
      (items || []).forEach((a) => {
        if (!isFinite(a.lat) || !isFinite(a.lng)) return;
        const el = Hazards.markerEl(a);
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (this.opts.onAlertClick) this.opts.onAlertClick(a);
        });
        const m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 4] }).setLngLat([a.lng, a.lat]).addTo(map);
        this._alerts.push(m);
      });
    }
    clearAlerts() { (this._alerts || []).forEach((m) => m.remove()); this._alerts = []; }

    navPose(lat, lng, bearing, pitch, zoom) {
      if (!this.map) return;
      const b = isFinite(bearing) ? bearing : this.map.getBearing();
      const narrow = window.innerWidth < 900;
      this.map.easeTo({
        center: [lng, lat],
        bearing: b,
        pitch: pitch == null ? 52 : pitch,
        zoom: zoom || 17.2,
        padding: narrow ? { top: 240, bottom: 40, left: 0, right: 0 } : { top: 150, bottom: 40, left: 0, right: 0 },
        duration: 650,
        easing: (t) => 1 - Math.pow(1 - t, 2.2),
        essential: true,
      });
    }

    getCenter() {
      if (!this.map) return { lat: 37.5665, lng: 126.978, zoom: 15 };
      const c = this.map.getCenter();
      return { lat: c.lat, lng: c.lng, zoom: this.map.getZoom(), bearing: this.map.getBearing(), pitch: this.map.getPitch() };
    }

    flyTo(lat, lng, zoom, opts) {
      if (!this.map) return;
      const o = Object.assign({ center: [lng, lat], duration: 900, essential: false, curve: 1.35, speed: 1.15 }, opts || {});
      if (zoom != null) o.zoom = zoom;
      this.map.flyTo(o);
    }

    easeTo(lat, lng, zoom) {
      if (!this.map) return;
      const o = { center: [lng, lat], duration: 600 };
      if (zoom != null) o.zoom = zoom;
      this.map.easeTo(o);
    }

    fitCoords(coords, padding) {
      if (!this.map || !coords || !coords.length) return;
      const b = new maplibregl.LngLatBounds(coords[0], coords[0]);
      coords.forEach((c) => b.extend(c));
      this.map.fitBounds(b, { padding: padding || { top: 90, right: 80, bottom: 220, left: 60 }, duration: 900, maxZoom: 16.4 });
    }

    zoomBy(d) {
      if (this.map) this.map.easeTo({ zoom: this.map.getZoom() + d, duration: 260 });
    }

    resetBearing() {
      if (this.map) this.map.easeTo({ bearing: 0, pitch: 0, duration: 500 });
    }

    getBearing() { return this.map ? this.map.getBearing() : 0; }

    // ---------- markers ----------
    _el(html, cls) {
      const el = document.createElement('div');
      el.className = cls || 'mk';
      el.innerHTML = html;
      return el;
    }

    showResults(items, activeId) {
      const map = this.map;
      if (!map) return;
      const keep = new Set((items || []).map((i) => String(i.id)));
      this.markers.forEach((m, key) => {
        if (!keep.has(key)) { m.remove(); this.markers.delete(key); }
      });
      (items || []).forEach((item, idx) => {
        const key = String(item.id);
        let m = this.markers.get(key);
        if (m) {
          const num = m.getElement().querySelector('i');
          if (num) num.textContent = String(idx + 1);
          return;
        }
        const el = this._el('<i>' + (idx + 1) + '</i><span class="mk-label">' + U.esc(item.name) + '</span>', 'mk num');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', item.name);
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.onMarkerClick(item);
        });
        m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 6] })
          .setLngLat([item.lng, item.lat]).addTo(map);
        this.markers.set(key, m);
      });
      this.setActive(activeId);
    }

    setActive(id) {
      this.markers.forEach((m, key) => {
        const el = m.getElement();
        const on = id != null && key === String(id);
        el.classList.toggle('active', on);
        el.classList.toggle('show-label', on);
      });
    }

    showSaved(places) {
      const map = this.map;
      if (!map) return;
      const keep = new Set((places || []).map((p) => String(p.id)));
      this.savedMarkers.forEach((m, key) => {
        if (!keep.has(key)) { m.remove(); this.savedMarkers.delete(key); }
      });
      (places || []).forEach((p) => {
        const key = String(p.id);
        if (this.savedMarkers.has(key)) return;
        const el = this._el('<i>' + I.cat(p.cat) + '</i><span class="mk-label">' + U.esc(p.name) + '</span>', 'mk saved');
        el.addEventListener('click', (ev) => { ev.stopPropagation(); this.onMarkerClick(p, true); });
        const m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 6] })
          .setLngLat([p.lng, p.lat]).addTo(map);
        this.savedMarkers.set(key, m);
      });
    }

    setEndpoints(from, to) {
      const map = this.map;
      if (!map) return;
      this.endpointMarkers.forEach((m) => m.remove());
      this.endpointMarkers = [];
      if (from) {
        const el = this._el('', 'mk-end');
        this.endpointMarkers.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([from.lng, from.lat]).addTo(map));
      }
      if (to) {
        const el = this._el('', 'mk-end to');
        this.endpointMarkers.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([to.lng, to.lat]).addTo(map));
      }
    }

    setUser(fix, follow) {
      const map = this.map;
      if (!map || !fix) return;
      if (!this.userMarker) {
        const el = this._el('', 'mk-me');
        this.userMarker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([fix.lng, fix.lat]).addTo(map);
      } else {
        this.userMarker.setLngLat([fix.lng, fix.lat]);
      }
      if (follow) this.map.easeTo({ center: [fix.lng, fix.lat], zoom: Math.max(map.getZoom(), 15.4), duration: 700 });
    }

    removeUser() {
      if (this.userMarker) { this.userMarker.remove(); this.userMarker = null; }
    }

    drawRoute(coords, mode) {
      this.routeCoords = coords || [];
      this.routeMode = mode === 'walk' ? 'walk' : 'car';
      const map = this.map;
      if (!map) return;
      const apply = () => {
        const src = map.getSource('route');
        if (src && src.setData) src.setData(this._routeGeoJSON());
        else this._addRouteLayers();
        if (map.getLayer('route-line')) {
          map.setPaintProperty('route-line', 'line-color', this.routeMode === 'walk' ? '#1f7a4d' : '#F43F5E');
        }
        try {
          if (this.routeMode === 'walk' && map.getLayer('route-line')) {
            map.setPaintProperty('route-line', 'line-dasharray', [1.1, 1.2]);
          } else if (map.getLayer('route-line')) {
            map.setPaintProperty('route-line', 'line-dasharray', [1, 0]);
          }
        } catch (e) {}
      };
      if (map.isStyleLoaded()) apply();
      else map.once('idle', apply);
    }

    clearRoute() {
      this.routeCoords = null;
      const map = this.map;
      if (!map) return;
      const src = map.getSource('route');
      if (src && src.setData) src.setData({ type: 'FeatureCollection', features: [] });
    }

    resize() { if (this.map) this.map.resize(); }
    destroy() { this.clearCctv(); this.clearTraffic(); this.clearAlerts(); if (this.map) { this.map.remove(); this.map = null; } }
  }

  window.OsmEngine = OsmEngine;
  window.MAP_STYLES = STYLES;
})();
