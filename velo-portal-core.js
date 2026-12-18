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

  /* ---------------- Velo Flow line icons (1.75px · shared by portal + admin) ---------------- */

  var ICON_BODY = {
    spark: '<path d="M12 3.6 13.9 9l5.5 1.9-5.5 1.9L12 18.3l-1.9-5.5L4.6 10.9 10.1 9z"/><path d="M18.5 16.5 19 18l1.5.5-1.5.5-.5 1.5-.5-1.5L16.5 18l1.5-.5z"/>',
    check: '<path d="M4.6 12.4l4.8 4.8L19.4 7"/>',
    login: '<path d="M13.5 4H17a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3.5"/><path d="M4 12h10.5"/><path d="m10.5 8 4 4-4 4"/>',
    logout: '<path d="M10.5 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3.5"/><path d="M9.5 12H20"/><path d="m16 8 4 4-4 4"/>',
    package: '<path d="M12 3.5 19.5 7.5v9L12 20.5 4.5 16.5v-9z"/><path d="M4.5 7.5 12 11.5l7.5-4"/><path d="M12 11.5v9"/>',
    eye: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.6 9.6 0 0 1 12 5.8c5.8 0 9.2 6.2 9.2 6.2a16.8 16.8 0 0 1-3.1 3.9"/><path d="M6.4 7.8A16.2 16.2 0 0 0 2.8 12S6.2 18.2 12 18.2c1.5 0 2.9-.4 4.1-1"/><path d="M10 10a2.8 2.8 0 0 0 4 4"/>',
    install: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.4"/><path d="M12 7.2v6"/><path d="m9.4 10.6 2.6 2.6 2.6-2.6"/>',
    checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8.4 12.2 2.4 2.4 4.8-5.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3 1.8"/>',
    history: '<path d="M4.2 12a7.8 7.8 0 1 0 2.3-5.5"/><path d="M4 4.6v3.8h3.8"/><path d="M12 8v4.2l2.8 1.7"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.6 12h16.8"/><path d="M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5S9.4 5.9 12 3.5z"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.2a1.7 1.7 0 0 0-1.7-1.7H6.2a1.7 1.7 0 0 0-1.7 1.7v7.6a1.7 1.7 0 0 0 1.7 1.7h2.3"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.3 7l.9 12.2a1.4 1.4 0 0 0 1.4 1.3h6.8a1.4 1.4 0 0 0 1.4-1.3L17.7 7"/><path d="M10 11v5.6M14 11v5.6"/>',
    pencil: '<path d="M4.5 19.5l1-4.2L16 4.8a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.7 18.5z"/><path d="m14.8 6 3.2 3.2"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chevronUp: '<path d="m6 14.5 6-6 6 6"/>',
    download: '<path d="M12 4v11"/><path d="m8 11 4 4 4-4"/><path d="M5 19.5h14"/>',
    rocket: '<path d="M12 3.5c3 2.2 4.6 5.5 4.6 9.3l-2.3 2.3H9.7l-2.3-2.3c0-3.8 1.6-7.1 4.6-9.3z"/><circle cx="12" cy="10.2" r="1.7"/><path d="m9.7 15.1-2.2 2.3 2.6-.5M14.3 15.1l2.2 2.3-2.6-.5"/><path d="M10.6 18.3c.3 1 .8 1.7 1.4 2.1.6-.4 1.1-1.1 1.4-2.1"/>',
    tag: '<path d="M12.6 3.8H19a1.3 1.3 0 0 1 1.3 1.3v6.4l-8.5 8.5a1.5 1.5 0 0 1-2.1 0L4 14.4a1.5 1.5 0 0 1 0-2.1z"/><circle cx="15.8" cy="8.2" r="1.2"/>',
    shield: '<path d="M12 3.5 19 6v5.3c0 4.2-2.7 7.4-7 9.2-4.3-1.8-7-5-7-9.2V6z"/><path d="m8.8 12.2 2.3 2.3 4.2-4.6"/>',
    bell: '<path d="M6.4 16.5h11.2l-1.4-2.1V10a4.2 4.2 0 0 0-8.4 0v4.4z"/><path d="M10.1 19.3a2 2 0 0 0 3.8 0"/>',
    megaphone: '<path d="M4 10v4a1.4 1.4 0 0 0 1.4 1.4H8l5 3.6V5L8 8.6H5.4A1.4 1.4 0 0 0 4 10z"/><path d="M16.4 8.6a4.6 4.6 0 0 1 0 6.8"/><path d="M19 6.2a8 8 0 0 1 0 11.6"/>',
    wrench: '<path d="M14.5 6.3a4 4 0 0 0-5.2 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.3-.6-.6-2.3z"/>',
    inbox: '<path d="M4 13.5 6.5 5h11L20 13.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13.5h4.2l1.2 2h5.2l1.2-2H20"/>',
    key: '<circle cx="8" cy="15.2" r="3.4"/><path d="m10.5 12.7 8.3-8.3"/><path d="m15.6 7.6 2.4 2.4M13 10.2l2.2 2.2"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.4"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    external: '<path d="M13 5h6v6"/><path d="M19 5l-8.5 8.5"/><path d="M18 14v4.2a1.3 1.3 0 0 1-1.3 1.3H5.6a1.3 1.3 0 0 1-1.3-1.3V7.1a1.3 1.3 0 0 1 1.3-1.3H10"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0"/><path d="M16.2 5.7a3 3 0 0 1 0 5.6M17.8 13.8a5.6 5.6 0 0 1 3.4 5.7"/>',
    user: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    send: '<path d="M20 4 3.8 10.5l5.2 2.2L11.2 18z"/><path d="m9 12.7 11-8.7"/>',
    stats: '<path d="M4 19.5h16"/><path d="M7 19.5v-6M12 19.5V7M17 19.5v-9"/>',
    layers: '<path d="m12 3.8 8.5 4.5-8.5 4.5L3.5 8.3z"/><path d="m4.2 12.6 7.8 4.1 7.8-4.1"/><path d="m4.2 16.4 7.8 4.1 7.8-4.1"/>',
    star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/>',
    route: '<circle cx="6" cy="4.5" r="1.8"/><circle cx="18" cy="19.5" r="1.8"/><path d="M6 6.3v3.2a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v2.2"/>',
    code: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><circle cx="8.6" cy="9.5" r="1.5"/><path d="m4.5 17 5.2-4.6 3.4 3 2.6-2.2 3.8 3.4"/>',
    hash: '<path d="M9.5 4 7.5 20M16.5 4l-2 16M4.5 9h16M3.5 15h16"/>',
    note: '<path d="M6 3.8h9l3.5 3.5v12.9H6z"/><path d="M15 3.8V7.5h3.5"/><path d="M9 12h6M9 15.5h4.2"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    palette: '<path d="M12 3.6a8.4 8.4 0 1 0 0 16.8c1.2 0 1.9-.9 1.9-1.9 0-.6-.2-1-.5-1.4-.3-.3-.4-.7-.4-1.1 0-1 .8-1.7 1.7-1.7h1.6a4.1 4.1 0 0 0 4.1-4.1c0-3.6-3.6-6.6-8.4-6.6z"/><circle cx="7.8" cy="12" r="1"/><circle cx="9.8" cy="8.4" r="1"/><circle cx="14" cy="7.8" r="1"/>',
    size: '<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/><path d="M8.5 12h7"/>',
    camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2L9 5h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.2"/>',
    pin: '<path d="M12 20.5s6.5-5.4 6.5-10.5a6.5 6.5 0 0 0-13 0c0 5.1 6.5 10.5 6.5 10.5z"/><circle cx="12" cy="10" r="2.3"/>',
    folder: '<path d="M3.8 7.2A1.7 1.7 0 0 1 5.5 5.5h4l2 2h7A1.7 1.7 0 0 1 20.2 9v8.3a1.7 1.7 0 0 1-1.7 1.7h-13a1.7 1.7 0 0 1-1.7-1.7z"/>',
    save: '<rect x="4.5" y="4.5" width="15" height="15" rx="2"/><path d="M8 4.5v4.5h7V4.5M8 19.5v-5.5h8v5.5"/>',
    quote: '<path d="M9.5 7H5.8A1.8 1.8 0 0 0 4 8.8v3A1.8 1.8 0 0 0 5.8 13.6h2.4v1.2a2.6 2.6 0 0 1-2.4 2.6M19.5 7h-3.7a1.8 1.8 0 0 0-1.8 1.8v3a1.8 1.8 0 0 0 1.8 1.8h2.4v1.2a2.6 2.6 0 0 1-2.4 2.6"/>'
  };
  function icon(name) {
    var b = ICON_BODY[name];
    if (!b) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + '</svg>';
  }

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
    ic: icon,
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
