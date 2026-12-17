/* Velo Developer Portal — shared data layer.
   Everything the portal (and its hidden admin page) needs from the LK account:
   the session lemon-cloud.js already keeps on this origin, the owner's registry
   row in `user_sync_data`, the public store catalogue, and the counts in
   `launcher_views`. No other storage, no build step. */
(function () {
  'use strict';

  var SB_URL = 'https://dgqagaiaykmrmmyxqtol.supabase.co';
  var SB_KEY = 'sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY';
  var CATALOG = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store/apps.json';
  var CATALOG_BASE = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store/';
  var TABLE = 'user_sync_data';
  var ROW_KEY = 'velostore:portal';
  var STATS_TABLE = 'launcher_views';
  var STORE_PAGE = 'velo-store/index.html';
  var LOGIN_PAGE = 'auth.html?next=';
  var MAX_LOG = 60;

  /* ---------------- helpers ---------------- */

  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function num(n) {
    n = Number(n) || 0;
    return n.toLocaleString('ko-KR');
  }

  function fmtSize(bytes) {
    var n = Number(bytes) || 0;
    if (!n) return '';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB';
    return (n / 1024 / 1024).toFixed(1) + ' MB';
  }

  function timeAgo(iso) {
    var t = Date.parse(iso || '');
    if (!t) return '';
    var diff = Date.now() - t;
    if (diff < 60 * 1000) return '방금';
    if (diff < 3600 * 1000) return Math.round(diff / 60000) + '분 전';
    if (diff < 86400 * 1000) return Math.round(diff / 3600000) + '시간 전';
    if (diff < 30 * 86400 * 1000) return Math.round(diff / 86400000) + '일 전';
    var d = new Date(t);
    return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }

  function dateLabel(iso) {
    var t = Date.parse(iso || '');
    if (!t) return '';
    var d = new Date(t);
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  function slugId(name) {
    var base = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return base || ('app-' + Date.now().toString(36).slice(-5));
  }

  function absolute(path) {
    var p = String(path || '').trim();
    if (!p) return '';
    if (/^https?:\/\//i.test(p) || /^data:image\//i.test(p)) return p;
    return CATALOG_BASE + p.replace(/^\//, '');
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'V';
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  var CATS = [
    { id: 'media', label: '미디어' },
    { id: 'docs', label: '문서' },
    { id: 'utility', label: '유틸리티' },
    { id: 'internet', label: '인터넷' },
    { id: 'games', label: '게임' }
  ];

  function catLabel(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].label;
    return '유틸리티';
  }

  var TONES = {
    violet: { label: '바이올렛', a: '#7c3aed', b: '#c4b5fd' },
    ink: { label: '잉크', a: '#18181b', b: '#52525b' },
    emerald: { label: '에메랄드', a: '#0f766e', b: '#5eead4' },
    coral: { label: '코랄', a: '#e11d48', b: '#fda4af' },
    amber: { label: '앰버', a: '#b45309', b: '#fcd34d' },
    ocean: { label: '오션', a: '#1d4ed8', b: '#93c5fd' }
  };

  function tone(name) {
    return TONES[String(name || '')] || TONES.violet;
  }

  /* ---------------- session ---------------- */

  function lc() { return window.LemonCloud; }

  function ready() {
    if (!lc()) return Promise.reject(new Error('cloud-missing'));
    return lc().init();
  }

  function hasSession() {
    return !!(lc() && lc().hasSession());
  }

  /* The account behind the session: id, email, and the name the LK pages show. */
  function account() {
    if (!hasSession()) return Promise.resolve(null);
    return lc().getUser().then(function (u) {
      if (!u) return null;
      var meta = (u.user_metadata && typeof u.user_metadata === 'object') ? u.user_metadata : {};
      return {
        id: String(u.id || ''),
        email: String(u.email || ''),
        name: String(meta.full_name || meta.name || meta.display_name || meta.nickname || '') || String(u.email || '').split('@')[0],
        avatar: String(meta.avatar_url || ''),
        createdAt: u.created_at || ''
      };
    }, function () { return null; });
  }

  function isAdmin() {
    if (!hasSession()) return Promise.resolve(false);
    return lc().isSiteAdmin().catch(function () { return false; });
  }

  function signOut() {
    return lc().signOut().catch(function () { });
  }

  function loginUrl(next) {
    return LOGIN_PAGE + encodeURIComponent(next || 'velo-portal.html');
  }

  async function token() {
    var s = lc().session();
    return s ? s.access_token : '';
  }

  /* ---------------- catalogue ---------------- */

  async function loadCatalog() {
    var res = await fetch(CATALOG + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var json = await res.json();
    if (!json || !Array.isArray(json.apps)) throw new Error('bad-catalog');
    return json;
  }

  /* ---------------- registry (the owner's row) ---------------- */

  function emptyRegistry() {
    return {
      v: 1,
      service: 'velostore-portal',
      updatedAt: new Date().toISOString(),
      apps: [],
      developers: {},
      builds: [],
      log: []
    };
  }

  async function loadRegistry() {
    var rows = await lc().tableGet(TABLE, '?select=value,updated_at&key=eq.' + encodeURIComponent(ROW_KEY));
    var first = Array.isArray(rows) ? rows[0] : rows;
    var value = first && first.value && typeof first.value === 'object' ? first.value : null;
    var reg = value ? Object.assign(emptyRegistry(), value) : emptyRegistry();
    reg.apps = Array.isArray(reg.apps) ? reg.apps : [];
    reg.developers = (reg.developers && typeof reg.developers === 'object') ? reg.developers : {};
    reg.builds = Array.isArray(reg.builds) ? reg.builds : [];
    reg.log = Array.isArray(reg.log) ? reg.log : [];
    return { reg: reg, at: (first && first.updated_at) || '', fresh: !value };
  }

  async function putRegistry(reg, accountId) {
    reg.updatedAt = new Date().toISOString();
    var row = { user_id: accountId, key: ROW_KEY, value: reg, updated_at: reg.updatedAt };
    try {
      await lc().tableUpsert(TABLE, [row], 'user_id,key');
      return reg;
    } catch (e) {
      /* No unique pair, or a policy that only allows an update: patch, then insert. */
      var res = await sbFetch('/rest/v1/' + TABLE + '?user_id=eq.' + encodeURIComponent(accountId) +
        '&key=eq.' + encodeURIComponent(ROW_KEY), {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: { value: reg, updated_at: reg.updatedAt }
      });
      if (Array.isArray(res) && res.length) return reg;
      await sbFetch('/rest/v1/' + TABLE, {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: [row]
      });
      return reg;
    }
  }

  async function sbFetch(path, opts) {
    var tok = await token();
    var o = opts || {};
    var res = await fetch(SB_URL + path, {
      method: o.method || 'GET',
      headers: Object.assign({
        apikey: SB_KEY,
        Authorization: 'Bearer ' + (tok || SB_KEY),
        'Content-Type': 'application/json'
      }, o.headers || {}),
      body: o.body === undefined ? undefined : JSON.stringify(o.body),
      cache: 'no-store'
    });
    var text = await res.text();
    if (!res.ok) throw new Error('HTTP ' + res.status + (text ? ' ' + text.slice(0, 120) : ''));
    return text ? JSON.parse(text) : null;
  }

  /* A catalogue app as a registry row. */
  function fromCatalog(a) {
    return {
      id: a.id,
      type: a.type === 'web' ? 'web' : 'apk',
      name: a.name || '',
      developer: a.developer || 'LK Group',
      packageName: a.packageName || '',
      versionName: a.versionName || '',
      versionCode: Number(a.versionCode) || 0,
      sizeBytes: Number(a.sizeBytes) || 0,
      category: a.category || 'utility',
      icon: a.icon || '',
      apkUrl: a.apkUrl || '',
      webUrl: a.webUrl || '',
      screenshots: Array.isArray(a.screenshots) ? a.screenshots.slice(0, 6) : [],
      tagline: a.tagline || '',
      description: a.description || '',
      whatsNew: a.whatsNew || '',
      featured: !!a.featured,
      status: 'published',
      source: 'catalog',
      updatedAt: a.updatedAt || ''
    };
  }

  /* Fill the registry from the live catalogue without touching what the owner
     already edited: missing developers and missing apps only. */
  function seed(reg, catalog) {
    var devs = catalog.developers || {};
    Object.keys(devs).forEach(function (name) {
      if (!reg.developers[name]) {
        var d = devs[name] || {};
        reg.developers[name] = {
          name: name,
          tagline: d.tagline || '',
          about: d.about || '',
          since: d.since || '',
          tone: d.tone || 'violet',
          monogram: initials(name),
          logo: ''
        };
      }
    });
    (catalog.apps || []).forEach(function (a) {
      if (!a || !a.id) return;
      if (reg.apps.some(function (x) { return x.id === a.id; })) return;
      reg.apps.push(fromCatalog(a));
    });
    return reg;
  }

  /* The shape the store's apps.json wants, built from published rows. */
  function publishedCatalog(reg, catalog) {
    var out = { version: 2, updatedAt: new Date().toISOString().slice(0, 10), developer: 'LK Group' };
    out.categories = catalog.categories || { media: '미디어', docs: '문서', utility: '유틸리티', internet: '인터넷', games: '게임' };
    out.developers = {};
    Object.keys(reg.developers).forEach(function (name) {
      var d = reg.developers[name] || {};
      out.developers[name] = {
        name: name,
        tagline: d.tagline || '',
        about: d.about || '',
        since: d.since || '',
        tone: d.tone || 'violet'
      };
      if (d.monogram) out.developers[name].monogram = d.monogram;
      if (d.logo) out.developers[name].logo = d.logo;
    });
    out.apps = reg.apps.filter(function (a) { return a && a.status === 'published'; }).map(function (a) {
      var row = {
        id: a.id,
        name: a.name,
        type: a.type === 'web' ? 'web' : 'apk',
        developer: a.developer,
        category: a.category,
        updatedAt: a.updatedAt || new Date().toISOString().slice(0, 10),
        tagline: a.tagline || '',
        description: a.description || ''
      };
      if (row.type === 'apk') {
        row.packageName = a.packageName || '';
        row.versionName = a.versionName || '';
        row.versionCode = Number(a.versionCode) || 0;
        row.sizeBytes = Number(a.sizeBytes) || 0;
        row.apkUrl = a.apkUrl || '';
      } else if (a.webUrl) {
        row.webUrl = a.webUrl;
      }
      if (a.icon) row.icon = a.icon;
      if (Array.isArray(a.screenshots) && a.screenshots.length) row.screenshots = a.screenshots;
      if (a.whatsNew) row.whatsNew = a.whatsNew;
      if (a.featured) row.featured = true;
      if (a.isNew) row.new = true;
      return row;
    });
    return out;
  }

  function pushLog(reg, kind, target, note, who) {
    reg.log = (reg.log || []).slice(0, MAX_LOG - 1);
    reg.log.unshift({ at: new Date().toISOString(), kind: kind, target: target || '', note: note || '', who: who || '' });
    return reg;
  }

  /* ---------------- stats ---------------- */

  async function loadStats() {
    var res = await fetch(SB_URL + '/rest/v1/' + STATS_TABLE +
      '?select=site_id,device_type,created_at&site_id=like.vs.*&order=created_at.desc&limit=5000',
      { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var rows = await res.json();
    return Array.isArray(rows) ? rows : [];
  }

  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* One summary for both screens: totals, per app, per day, per device. */
  function summarize(rows, days) {
    var span = Math.max(1, Math.min(30, Number(days) || 7));
    var out = {
      views: 0, installs: 0, downloads: 0, opens: 0, todayViews: 0, todayInstalls: 0,
      apps: {}, days: [], devices: { mobile: 0, tablet: 0, desktop: 0 }, total: 0
    };
    var now = new Date();
    var labels = ['일', '월', '화', '수', '목', '금', '토'];
    for (var i = span - 1; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      out.days.push({ key: dayKey(d), label: labels[d.getDay()], views: 0, installs: 0 });
    }
    var byDay = {};
    out.days.forEach(function (d) { byDay[d.key] = d; });
    var todayKey = out.days[out.days.length - 1].key;

    (rows || []).forEach(function (r) {
      var parts = String(r.site_id || '').split('.');
      if (parts.length < 4 || parts[0] !== 'vs') return;
      if (parts[1] === 'portal') return;   // the portal's own visits are not app traffic
      var appId = parts[1] === 'store' ? 'velo-store' : parts[2];
      var ev = parts[3];
      if (['view', 'install', 'download', 'open'].indexOf(ev) < 0) return;
      var bucket = out.apps[appId] || (out.apps[appId] = {
        views: 0, installs: 0, downloads: 0, opens: 0, todayViews: 0, todayInstalls: 0
      });
      var key = dayKey(new Date(r.created_at));
      var day = byDay[key];
      var today = key === todayKey;
      out.total++;
      if (ev === 'view') {
        out.views++; bucket.views++;
        if (day) day.views++;
        if (today) { out.todayViews++; bucket.todayViews++; }
      } else if (ev === 'install') {
        out.installs++; bucket.installs++;
        if (day) day.installs++;
        if (today) { out.todayInstalls++; bucket.todayInstalls++; }
      } else if (ev === 'download') {
        out.downloads++; bucket.downloads++;
      } else if (ev === 'open') {
        out.opens++; bucket.opens++;
      }
      var dt = String(r.device_type || '');
      if (out.devices[dt] !== undefined) out.devices[dt]++;
    });
    return out;
  }

  /* One row in the store's beacon table — the portal's own views count too. */
  function beacon(appId, event) {
    var slug = String(appId || '').replace(/[^a-z0-9-]/gi, '');
    if (!slug) return;
    try {
      fetch(SB_URL + '/rest/v1/' + STATS_TABLE, {
        method: 'POST',
        headers: {
          apikey: SB_KEY,
          Authorization: 'Bearer ' + SB_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify([{ site_id: 'vs.portal.' + slug + '.' + event, device_type: deviceType(), referrer: 'portal' }]),
        keepalive: true
      }).catch(function () { });
    } catch (e) { /* ignore */ }
  }

  function deviceType() {
    var w = window.innerWidth || 0;
    if (w && w < 640) return 'mobile';
    if (w && w < 1024) return 'tablet';
    return 'desktop';
  }

  /* ---------------- downloads in the browser ---------------- */

  function downloadJSON(name, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return Promise.resolve(ok);
    } catch (e) { return Promise.resolve(false); }
  }

  window.VP = {
    SB_URL: SB_URL, SB_KEY: SB_KEY, CATALOG: CATALOG, CATALOG_BASE: CATALOG_BASE,
    STORE_PAGE: STORE_PAGE, ROW_KEY: ROW_KEY,
    esc: esc, num: num, fmtSize: fmtSize, timeAgo: timeAgo, dateLabel: dateLabel,
    slugId: slugId, absolute: absolute, initials: initials, tone: tone, tones: TONES,
    cats: CATS, catLabel: catLabel,
    ready: ready, hasSession: hasSession, account: account, isAdmin: isAdmin,
    signOut: signOut, loginUrl: loginUrl,
    loadCatalog: loadCatalog, loadRegistry: loadRegistry, putRegistry: putRegistry,
    seed: seed, publishedCatalog: publishedCatalog, pushLog: pushLog, fromCatalog: fromCatalog,
    loadStats: loadStats, summarize: summarize, beacon: beacon,
    downloadJSON: downloadJSON, copyText: copyText
  };
})();
