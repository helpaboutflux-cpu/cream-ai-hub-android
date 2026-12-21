/* Velo Maps — Velo UI layer + native bridge.
   - Velo UI components that need script: Sliding Tabs, Velo Switch, Water Flow reveals
   - window.VeloMapsNav → Android WebView bridge (Now Bar / Live Updates, bus pin, TTS, widget)
   Bridge contract (Android @JavascriptInterface object `VeloMapsNative`):
     updateNav(json) stopNav() pinBus(json) stopBusPin() speak(text)
     updateWidget(json) requestNotificationPermission() notificationState()
     openNotificationSettings() openPromotionSettings()   (v1.1.3: 나우바 승격 설정)
   Every call is silently ignored on the plain web (no native object). */
window.VeloUI = (function () {
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ---------------- native bridge ---------------- */
  const bridge = {
    lastNav: null, lastBus: null, lastWidget: null, lastSpeech: '', log: [],
  };
  const listeners = {};
  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt, data) {
    (listeners[evt] || []).forEach((fn) => { try { fn(data); } catch (e) {} });
    try { window.dispatchEvent(new CustomEvent('veloui:' + evt, { detail: data })); } catch (e) {}
  }
  bridge.record = function (type, payload) {
    bridge.log.push({ type: type, payload: payload, at: Date.now() });
    if (bridge.log.length > 80) bridge.log.shift();
  };
  const Native = {
    available() {
      try { return !!(window.VeloMapsNative && typeof window.VeloMapsNative === 'object'); } catch (e) { return false; }
    },
    call(name, arg) {
      try {
        const n = window.VeloMapsNative;
        if (!n) return undefined;
        const fn = n[name];
        if (typeof fn !== 'function') return undefined;
        if (arg === undefined) return fn();
        return fn(typeof arg === 'string' ? arg : JSON.stringify(arg));
      } catch (e) { return undefined; }
    },
  };
  // v1.1.2: speak() calls bridge.available() — it was never attached in v1.1.1, so native TTS
  // silently fell through to the WebView speechSynthesis fallback.
  bridge.available = () => Native.available();

  window.VeloMapsNav = {
    update(state) {
      bridge.lastNav = state; bridge.record('nav', state);
      Native.call('updateNav', state); emit('nav', state); return true;
    },
    stop() {
      bridge.lastNav = null; bridge.record('nav-stop', null);
      Native.call('stopNav'); emit('nav-stop'); return true;
    },
    pinBus(state) {
      bridge.lastBus = state; bridge.record('bus', state);
      Native.call('pinBus', state); emit('bus', state); return true;
    },
    stopBusPin() {
      bridge.lastBus = null; bridge.record('bus-stop', null);
      Native.call('stopBusPin'); emit('bus-stop'); return true;
    },
    speak(text, lang) {
      if (!text) return false;
      if (bridge.available()) {
        bridge.lastSpeech = text; bridge.record('speak', text);
        Native.call('speak', String(text)); return true;
      }
      return false;
    },
    updateWidget(state) {
      bridge.lastWidget = state; bridge.record('widget', state);
      Native.call('updateWidget', state); return state;
    },
    requestNotification() { Native.call('requestNotificationPermission'); },
    /* 앱 네이티브 알림/라이브 상태 — 앱이 아니면 null */
    notificationState() {
      if (!Native.available()) return null;
      try {
        const raw = Native.call('notificationState');
        if (!raw) return null;
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) { return null; }
    },
    openNotificationSettings() { Native.call('openNotificationSettings'); },
    /* Android 16+ 앱별 라이브 업데이트(나우바) 승격 설정 화면 (v1.1.3) */
    openPromotionSettings() { Native.call('openPromotionSettings'); },
    onNotificationResult(ok) {
      emit('notif-permission', { granted: !!ok });
      if (window.VeloMapsApp && window.VeloMapsApp.onNotificationResult) window.VeloMapsApp.onNotificationResult(!!ok);
      return true;
    },
    setTheme(mode) { Native.call('setTheme', String(mode || 'light')); },
    /* 알림의 종료/해제 액션이 네이티브에서 돌아올 때 웹 상태를 맞춘다 */
    stopFromNative(kind) {
      emit('native-stop', kind);
      if (window.VeloMapsApp && window.VeloMapsApp.onNativeStop) window.VeloMapsApp.onNativeStop(kind);
      return true;
    },
    isNative: () => Native.available(),
    /* TAGO 공공데이터 프록시 — 앱 안에서는 네이티브가 CORS 없이 호출한다.
       웹 단독이면 settings.tagoProxy(있을 때) 또는 null(안내 폴백). */
    fetchTago(endpoint, params, timeout) {
      return new Promise((resolve) => {
        (async () => {
          try {
            // 1) Cloudflare Worker 프록시 (웹·앱 공통, 키는 서버에만)
            if (window.Api && window.Api.tagoRaw) {
              bridge.record('tago', { endpoint: endpoint, params: params || {} });
              const r = await window.Api.tagoRaw(endpoint, params || {}, timeout || 9000);
              if (r) return resolve(r);
            }
            // 2) 구버전 APK 네이티브 브리지 (키가 있을 때만)
            const n = window.VeloMapsNative;
            if (n && typeof n.fetchTago === 'function' && (!n.hasTagoKey || n.hasTagoKey())) {
              const raw = n.fetchTago(String(endpoint), JSON.stringify(params || {}));
              try { const parsed = raw ? JSON.parse(String(raw)) : null; if (parsed) return resolve(parsed); } catch (e) {}
            }
            // 3) 사용자 지정 프록시
            const st = (window.Store && window.Store.settings) || {};
            const proxy = st.tagoProxy || '';
            if (!proxy) { resolve(null); return; }
            try {
              const qs = new URLSearchParams(Object.assign({ endpoint: endpoint }, params || {})).toString();
              window.U.fetchJSON(proxy + (proxy.indexOf('?') >= 0 ? '&' : '?') + qs, null, timeout || 9000).then(resolve).catch(() => resolve(null));
            } catch (e) { resolve(null); }
          } catch (e) { resolve(null); }
        })();
      });
    },
    isNative: () => Native.available(),
    /* ---------------- VeloMusic bridge (v1.1.2) ---------------- */
    musicState() {
      if (!Native.available()) return null;
      try {
        const raw = Native.call('musicState');
        return raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
      } catch (e) { return null; }
    },
    musicCommand(cmd) {
      if (!Native.available()) return false;
      Native.call('musicCommand', String(cmd || 'toggle'));
      bridge.record('music', String(cmd || 'toggle'));
      return true;
    },
    openVeloMusic(mode) {
      if (!Native.available()) return false;
      Native.call('openVeloMusic', String(mode || 'open'));
      bridge.record('music-open', String(mode || 'open'));
      return true;
    },
    bridge: bridge,
  };

  /* ---------------- Velo UI · Sliding Tabs ---------------- */
  function tabsHtml(group, items, active) {
    return '<div class="vu-tabs" data-vu-tabs="' + group + '" role="tablist">' +
      '<span class="vu-tab-ind" aria-hidden="true"></span>' +
      items.map((it) => {
        const on = it.key === active;
        return '<button type="button" class="vu-tab' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-vu-tab="' + Uesc(it.key) + '">' +
          (it.icon ? '<span class="vu-tab-ic" data-icon="' + Uesc(it.icon) + '"></span>' : '') + '<span>' + Uesc(it.label) + '</span></button>';
      }).join('') + '</div>';
  }
  function Uesc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function moveTabInd(container, btn) {
    if (!container || !btn) return;
    const ind = container.querySelector('.vu-tab-ind');
    if (!ind) return;
    ind.style.left = btn.offsetLeft + 'px';
    ind.style.width = btn.offsetWidth + 'px';
  }
  function mountTabs(root) {
    const scope = root || document;
    $$('.vu-tabs', scope).forEach((t) => {
      const active = t.querySelector('.vu-tab.is-active') || t.querySelector('.vu-tab');
      if (active) requestAnimationFrame(() => moveTabInd(t, active));
    });
    if (window.I && window.I.mount) window.I.mount(scope);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.vu-tab');
    if (!b) return;
    const box = b.closest('.vu-tabs');
    if (!box) return;
    $$('.vu-tab', box).forEach((x) => {
      x.classList.toggle('is-active', x === b);
      x.setAttribute('aria-selected', x === b ? 'true' : 'false');
    });
    moveTabInd(box, b);
    emit('tab', { group: box.getAttribute('data-vu-tabs'), value: b.getAttribute('data-vu-tab') });
  }, true);
  window.addEventListener('resize', () => {
    $$('.vu-tabs').forEach((t) => moveTabInd(t, t.querySelector('.vu-tab.is-active')));
  });

  /* ---------------- Velo UI · Switch ---------------- */
  function switchHtml(id, checked, title, desc, extra) {
    return '<button type="button" class="vu-switch" role="switch" aria-checked="' + (checked ? 'true' : 'false') + '" data-vu-switch="' + Uesc(id) + '"' + (extra || '') + '>' +
      '<span class="track"><span class="knob"></span></span>' +
      '<span class="sw-text"><b>' + Uesc(title) + '</b>' + (desc ? '<small>' + Uesc(desc) + '</small>' : '') + '</span></button>';
  }
  document.addEventListener('click', (e) => {
    const sw = e.target.closest && e.target.closest('.vu-switch');
    if (!sw) return;
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    emit('switch', { id: sw.getAttribute('data-vu-switch'), on: on });
  });

  /* ---------------- Water Flow helpers ---------------- */
  function flowIn(el, cls) {
    if (!el) return;
    el.classList.remove(cls || 'vf-in');
    void el.offsetWidth;
    el.classList.add(cls || 'vf-in');
  }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  return {
    on, emit, bridge, Native,
    tabsHtml, mountTabs, moveTabInd,
    switchHtml, flowIn, reduced,
    toast: (m) => window.U && window.U.toast(m),
  };
})();
