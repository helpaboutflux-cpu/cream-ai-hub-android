/* v1.4.0 렌더러 QA 용 모의 브리지 — v1.3.2 모의 브리지 + Relay(relay:v1) */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search || '');
  var SENT = [];
  var listeners = { authUrl: [], syncUpdate: [], update: [], download: [], inbox: [], relayState: [], relayReceive: [], relayToggle: [] };

  var driveMode = q.get('drive') || (q.get('linked') === '1' ? 'expired' : 'missing');
  var linked = q.get('linked') === '1';
  var expired = q.get('expired') === '1';

  var mock = {
    calls: [],
    sent: SENT,
    linked: linked,
    authFail: q.get('authFail') === '1',
    authUrl: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/desktop-auth.html?port=45123&state=abc123',
    userName: q.get('name') || '테스터',
    userEmail: q.get('email') || 'tester@example.com',
    user: linked ? { id: 'u-1', email: q.get('email') || 'tester@example.com', name: q.get('name') || '테스터' } : null,
    lkExpired: expired,
    drive: driveMode === 'connected'
      ? { connected: true, wasConnected: true, expired: false, reconnectNeeded: false, email: 'tester@example.com', expiresAt: Date.now() + 3600000 }
      : (driveMode === 'expired'
        ? { connected: false, wasConnected: true, expired: true, reconnectNeeded: true, email: 'tester@example.com', expiresAt: Date.now() - 3600000 }
        : { connected: false, wasConnected: false, expired: false, reconnectNeeded: true, email: '', expiresAt: 0 }),
    pairing: { code: q.get('pair') || 'ABCD-EFGH', updatedAt: Date.now() - 1000, deviceId: 'pc_testdevice01', deviceName: 'Creamy Browser · Windows' },
    devices: linked ? [
      { deviceId: 'pc_testdevice01', name: 'Creamy Browser · Windows', platform: 'windows', app: 'creamy-browser-pc', updatedAt: Date.now() - 1000, tabCount: 2, thisPc: true },
      { deviceId: 'phone_bbb', name: 'Creamy Android · Galaxy', platform: 'android', app: 'creamy-browser-android', updatedAt: Date.now() - 5000, tabCount: 3, thisPc: false }
    ] : [],
    otherTabs: [],
    lastSyncAt: linked ? Date.now() - 60000 : 0,
    lastSync: linked ? { ts: Date.now() - 60000, bookmarks: 3, history: 5, bag: 1, lk: true, drive: false } : null,
    lastError: '',
    busy: false,
    passSyncEnabled: false,
    passVaultCount: 0,
    runInputs: [],
    runResult: null,
    consumed: [],
    sentDevices: [],
    pairPayloadSeq: 0
  };
  window.__mock = mock;

  /* ---------- Relay (relay:v1) mock ---------- */
  mock.relayMode = q.get('relay') || (linked ? 'online' : 'signedout');
  mock.relaySent = [];
  mock.relayStateCalls = 0;
  mock.relayDevices = [
    { deviceId: 'phone_s26', name: 'Galaxy S26', platform: 'android', platformLabel: 'Android', ts: Date.now() - 1000 },
    { deviceId: 'tab_s11', name: 'Tab S11 Ultra', platform: 'tablet', platformLabel: '태블릿', ts: Date.now() - 2000 }
  ];
  mock.relaySnapshot = function () {
    var mode = mock.relayMode;
    var connected = mode === 'online' || mode === 'empty';
    return {
      enabled: mode !== 'disabled',
      status: connected ? 'connected' : mode,
      connected: connected,
      signedIn: mode !== 'signedout',
      channel: connected ? 'relay:v1:u-1' : '',
      mode: connected ? 'private' : '',
      devices: connected && mode === 'online' ? mock.relayDevices.slice() : [],
      self: { deviceId: 'pc_testdevice01', name: 'Creamy Browser · Windows' },
      error: mode === 'error' ? 'Unauthorized' : '',
      updatedAt: Date.now()
    };
  };
  mock.setRelayMode = function (mode) { mock.relayMode = mode; emit('relayState', mock.relaySnapshot()); };
  mock.receiveRelay = function (msg) { emit('relayReceive', msg); };
  mock.toggleRelay = function () { emit('relayToggle', {}); };

  function emit(kind, payload) {
    SENT.push([kind, payload]);
    (listeners[kind] || []).forEach(function (fn) { try { fn(payload); } catch (e) { /* ignore */ } });
  }
  mock.emit = emit;

  function syncState() {
    return {
      linked: !!mock.user && !!mock.linked,
      lkUser: mock.user,
      lkExpired: !!mock.lkExpired,
      lkSignedIn: !!mock.linked && !mock.lkExpired,
      drive: mock.drive,
      pairing: mock.pairing,
      devices: mock.devices,
      otherTabs: mock.otherTabs,
      passSyncEnabled: mock.passSyncEnabled,
      passVaultCount: mock.passVaultCount,
      lastSyncAt: mock.lastSyncAt,
      lastSync: mock.lastSync,
      lastError: mock.lastError,
      busy: mock.busy,
      pendingAuth: false
    };
  }

  var updateState = {
    status: 'idle', currentVersion: '1.3.2', latestVersion: '', tag: '', releaseName: '', releaseUrl: '', publishedAt: '',
    assetName: 'creamy-browser-setup.exe', assetSize: 0, assetUrl: '', portable: false, received: 0, percent: 0,
    error: '', manual: false, downloadedPath: '', updatedAt: Date.now()
  };

  window.alert = function () { throw new Error('alert() is forbidden'); };
  window.confirm = function () { throw new Error('confirm() is forbidden'); };
  window.prompt = function () { throw new Error('prompt() is forbidden'); };

  window.creamy = {
    env: { getPreloadPath: function () { return Promise.resolve('C:\\app\\preload.js'); } },
    win: {
      minimize: function () { mock.calls.push('win.min'); },
      maxToggle: function () { mock.calls.push('win.max'); },
      close: function () { mock.calls.push('win.close'); },
      fullscreenToggle: function () { },
      isMaximized: function () { return Promise.resolve(false); },
      onState: function () { }
    },
    settings: {
      get: function () { return Promise.resolve({ adblockEnabled: true, autoUpdateCheck: true, city: 'Seoul', cityLat: 37.5, cityLon: 127, creamyModel: 'gpt-4o-mini' }); },
      set: function (key, value) {
        mock.calls.push('settings.set:' + key + '=' + value);
        return Promise.resolve({ adblockEnabled: value !== false, autoUpdateCheck: true, city: 'Seoul' });
      },
      pickBackground: function () { return Promise.resolve(''); },
      clearBackground: function () { return Promise.resolve(''); }
    },
    lock: {
      state: function () { return Promise.resolve({ locked: false, enabled: false, hasPassword: false }); },
      unlock: function () { return Promise.resolve({ ok: true, state: { locked: false, enabled: false, hasPassword: false } }); },
      setPassword: function () { return Promise.resolve({ ok: true, state: { locked: false, enabled: true, hasPassword: true } }); },
      enable: function () { return Promise.resolve({ ok: true, state: { locked: false, enabled: true, hasPassword: true } }); },
      disable: function () { return Promise.resolve({ ok: true, state: { locked: false, enabled: false, hasPassword: true } }); },
      lockNow: function () { return Promise.resolve({ ok: true, state: { locked: true, enabled: true, hasPassword: true } }); }
    },
    net: {
      weather: function () { return Promise.resolve({}); },
      geocode: function () { return Promise.resolve(null); },
      geocodeList: function () { return Promise.resolve([]); },
      rss: function () { return Promise.resolve([]); },
      fx: function () { return Promise.resolve({}); },
      quotes: function () { return Promise.resolve([]); },
      suggest: function () { return Promise.resolve([]); },
      creamy: function () { return Promise.resolve({}); }
    },
    translate: { batch: function () { return Promise.resolve([]); } },
    page: { savePdf: function () { return Promise.resolve({ ok: false }); }, print: function () { return Promise.resolve({}); } },
    media: { download: function () { }, checkUrl: function () { return false; } },
    downloads: {
      list: function () { return Promise.resolve([]); },
      cancel: function () { return Promise.resolve({ ok: true }); },
      open: function () { return Promise.resolve({ ok: true }); },
      show: function () { return Promise.resolve({ ok: true }); },
      openFile: function () { }, openFolder: function () { }, onUpdate: function (cb) { listeners.download.push(cb); }
    },
    updates: {
      getState: function () { return Promise.resolve(Object.assign({}, updateState)); },
      check: function () { mock.calls.push('updates.check'); return Promise.resolve(Object.assign({}, updateState)); },
      install: function () { mock.calls.push('updates.install'); return Promise.resolve({ ok: false, error: 'no-update' }); },
      launch: function () { return Promise.resolve({ ok: true }); },
      openFolder: function () { return Promise.resolve({ ok: true }); },
      openRelease: function () { return Promise.resolve({ ok: true }); },
      onState: function (cb) { listeners.update.push(cb); }
    },
    sync: {
      getState: function () { return Promise.resolve(syncState()); },
      startAuth: function () {
        mock.calls.push('sync.startAuth');
        return Promise.resolve({ ok: true, state: syncState() });
      },
      cancelAuth: function () { mock.calls.push('sync.cancelAuth'); return Promise.resolve({ ok: true }); },
      run: function (input) {
        mock.calls.push('sync.run');
        mock.runInputs.push(JSON.parse(JSON.stringify(input || {})));
        mock.lastSyncAt = Date.now();
        mock.lastError = '';
        var base = { ok: true, bookmarks: [], history: [], bag: [], passAction: 'off', lkSynced: true, driveBackup: false, driveSkipped: 'drive-expired' };
        var res = Object.assign(base, mock.runResult || {});
        emit('syncUpdate', syncState());
        return Promise.resolve(res);
      },
      logout: function () {
        mock.calls.push('sync.logout');
        mock.user = null; mock.linked = false;
        emit('syncUpdate', syncState());
        return Promise.resolve({ ok: true, state: syncState() });
      },
      setPassSync: function (v) { mock.calls.push('sync.setPassSync:' + v); mock.passSyncEnabled = !!v; return Promise.resolve({ ok: true, state: syncState() }); },
      getAuthUrl: function () { return Promise.resolve({ url: mock.authUrl }); },
      authTabReady: function () { return Promise.resolve({ ok: true }); },
      sendToDevice: function (input) {
        mock.calls.push('sync.sendToDevice');
        mock.sentDevices.push(input);
        return Promise.resolve({ ok: true, item: { id: 'pc_sent_1', kind: 'link', url: (input || {}).url || '', title: (input || {}).title || '', from: 'pc_testdevice01', createdAt: Date.now(), consumed: [] } });
      },
      consumeInbox: function (id) { mock.calls.push('sync.consumeInbox:' + id); mock.consumed.push(id); return Promise.resolve({ ok: true, found: true }); },
      pollInbox: function () { mock.calls.push('sync.pollInbox'); return Promise.resolve({ ok: true, items: [] }); },
      regeneratePair: function () {
        mock.calls.push('sync.regeneratePair');
        mock.pairing = Object.assign({}, mock.pairing, { code: 'WXYZ-6789', updatedAt: Date.now() });
        return Promise.resolve({ ok: true, pairing: mock.pairing });
      },
      getPairPayload: function (force) {
        mock.calls.push('sync.getPairPayload' + (force ? ':force' : ''));
        if (!mock.linked) return Promise.resolve({ ok: false, error: 'not-linked', pairing: mock.pairing });
        if (mock.lkExpired) return Promise.resolve({ ok: false, error: 'lk-expired', pairing: mock.pairing });
        mock.pairPayloadSeq += 1;
        /* 실제 Supabase JWT 와 비슷한 길이의 세션 문구를 만든다 */
        var tok = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' + ('eyJzdWIiOiJ1LTEiLCJlbWFpbCI6InRlc3RlckBleGFtcGxlLmNvbSIsInJvbGUiOiJhdXRoZW50aWNhdGVkIn0').padEnd(500, 'A') + '.' + ('S'.repeat(43));
        var rt = ('v1_' + 'r'.repeat(38)).slice(0, 40) + mock.pairPayloadSeq;
        var payload = 'creamy-pair:#access_token=' + encodeURIComponent(tok) + '&refresh_token=' + encodeURIComponent(rt) + '&expires_in=3540';
        return Promise.resolve({ ok: true, payload: payload, pairing: mock.pairing });
      },
      onUpdate: function (cb) { listeners.syncUpdate.push(cb); },
      onAuthUrl: function (cb) { listeners.authUrl.push(cb); },
      onInbox: function (cb) { listeners.inbox.push(cb); }
    },
    pass: {
      getVault: function () { return Promise.resolve({ ok: true, vault: '', count: 0, updatedAt: 0, passSyncEnabled: false }); },
      saveVault: function () { return Promise.resolve({ ok: true }); }
    },
    shell: { external: function (url) { mock.calls.push('shell.external:' + url); } },
    relay: {
      getState: function () { mock.relayStateCalls++; mock.calls.push('relay.getState'); return Promise.resolve(mock.relaySnapshot()); },
      send: function (input) {
        mock.calls.push('relay.send');
        input = input || {};
        if (mock.relayMode === 'offline') return Promise.resolve({ ok: false, error: 'offline' });
        if (mock.relayMode === 'signedout') return Promise.resolve({ ok: false, error: 'not-linked' });
        if (!/^https?:\/\//i.test(String(input.url || ''))) return Promise.resolve({ ok: false, error: 'url:required' });
        mock.relaySent.push(JSON.parse(JSON.stringify(input)));
        return Promise.resolve({ ok: true, id: 'sent_' + mock.relaySent.length, toDeviceId: input.toDeviceId, kind: 'url', ts: Date.now() });
      },
      refresh: function () { return Promise.resolve(mock.relaySnapshot()); },
      onState: function (cb) { listeners.relayState.push(cb); },
      onReceive: function (cb) { listeners.relayReceive.push(cb); },
      onToggle: function (cb) { listeners.relayToggle.push(cb); }
    },
    app: { version: function () { return Promise.resolve('1.4.0'); } },
    bus: { onOpenUrl: function () { }, onAction: function () { } }
  };
})();
