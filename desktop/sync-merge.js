/* ============================================================
   Creamy Browser for Windows — 동기화 병합 규칙 (sync-merge.js)
   ------------------------------------------------------------
   네트워크·파일 입출력이 없는 순수 함수만 둔다.
   main.js(sync.js)와 테스트가 같은 규칙을 쓴다.

   · 북마크  : URL 기준 합집합. 같은 URL 이면 더 최근 항목의 제목·폴더를 쓴다.
   · 방문기록: URL 기준 합집합. 같은 URL 이면 더 최근 방문 시각을 남기고 500개로 자른다.
   · Bag     : id(없으면 type+content·url) 기준 합집합. 최신 순, 200개 상한.
   · 설정    : 모바일 v2.5.0 과 같은 평면 형식(theme · customAccent · customDark · translateLang · adBlock · updatedAt · deviceId)으로 주고받는다.
   · 금고    : lemon_pass_vault 의 meta.updated 가 더 큰 쪽을 쓴다.
               (암호문은 절대 복호화하지 않고 그대로 옮긴다)
   ============================================================ */
'use strict';

var HISTORY_CAP = 500;
var BAG_CAP = 200;
var SETTINGS_VALUE_MAX = 240;
var SETTINGS_KEYS = ['themePreset', 'themeMode', 'accent', 'searchEngine', 'translateTarget', 'adblockEnabled'];

function num(v) {
  var n = Number(v);
  return isFinite(n) ? n : 0;
}

function urlKey(url) {
  return String(url === null || url === undefined ? '' : url).trim().replace(/\/+$/, '');
}

function bookmarkTime(b) {
  return num(b && (b.ts || b.time || b.id));
}

function historyTime(h) {
  return num(h && (h.time || h.ts || h.id));
}

/* 북마크: 로컬 순서를 유지하고, 원격에만 있는 항목을 뒤에 붙인다. */
function mergeBookmarks(local, remote) {
  var localList = Array.isArray(local) ? local : [];
  var remoteList = Array.isArray(remote) ? remote : [];
  var remoteMap = {};
  remoteList.forEach(function (b) {
    var k = urlKey(b && b.url);
    if (!k) return;
    var prev = remoteMap[k];
    if (!prev || bookmarkTime(b) > bookmarkTime(prev)) remoteMap[k] = b;
  });

  var out = [];
  var seen = {};
  var pulled = 0;
  localList.forEach(function (b) {
    var k = urlKey(b && b.url);
    if (!k || seen[k]) return;
    seen[k] = 1;
    var r = remoteMap[k];
    if (r && bookmarkTime(r) > bookmarkTime(b)) {
      out.push({ id: b.id || r.id, title: r.title || b.title, url: b.url, folder: r.folder || b.folder || '기본', ts: bookmarkTime(r) });
      pulled = pulled + 1;
    } else {
      out.push(b);
    }
  });

  var extra = [];
  remoteList.forEach(function (b) {
    var k = urlKey(b && b.url);
    if (!k || seen[k]) return;
    seen[k] = 1;
    extra.push(b);
    pulled = pulled + 1;
  });
  extra.sort(function (a, b) { return bookmarkTime(b) - bookmarkTime(a); });

  return { list: out.concat(extra), pulled: pulled };
}

/* 방문기록: 최신 순으로 정렬하고 상한을 넘는 오래된 항목은 버린다. */
function mergeHistory(local, remote, cap) {
  var limit = num(cap) > 0 ? num(cap) : HISTORY_CAP;
  var localList = Array.isArray(local) ? local : [];
  var remoteList = Array.isArray(remote) ? remote : [];
  var map = {};
  var order = [];
  function add(h) {
    var k = urlKey(h && h.url);
    if (!k) return;
    if (!map[k]) {
      map[k] = { url: String(h.url), title: h.title || String(h.url), time: historyTime(h) };
      order.push(k);
      return;
    }
    var t = historyTime(h);
    if (t > map[k].time) {
      map[k].time = t;
      map[k].title = h.title || map[k].title;
    }
  }
  localList.forEach(add);
  remoteList.forEach(add);

  var list = order.map(function (k) { return map[k]; });
  list.sort(function (a, b) { return b.time - a.time; });
  var localCount = localList.length;
  var out = list.slice(0, limit);
  var pulled = 0;
  out.forEach(function (h) {
    if (!localList.some(function (x) { return urlKey(x && x.url) === urlKey(h.url); })) pulled = pulled + 1;
  });
  var merged = out.length !== localCount || pulled > 0;
  return { list: out, pulled: pulled, changed: merged };
}

/* ---------------- My Bag ---------------- */

function hasOwn(obj, key) {
  return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
}

/* 모바일(Creamy Browser v2.5.0)은 timestamp/ts/time 을 시각으로 읽는다.
   PC 의 date 도 함께 채워 어느 쪽 기기에서나 같은 순서로 보이게 한다. */
function bagTime(b) {
  return num(b && (b.timestamp || b.ts || b.time || b.date));
}

function bagKey(b) {
  if (!b || typeof b !== 'object') return '';
  var id = (b.id === null || b.id === undefined) ? '' : String(b.id).trim();
  if (id) return 'id:' + id;
  var type = String(b.type === undefined || b.type === null ? '' : b.type).trim();
  var content = String(b.content !== undefined && b.content !== null ? b.content : (b.excerpt || b.url || '')).trim();
  if (!content) return '';
  return type + '|' + content;
}

function normalizeBagItem(b) {
  if (!b || typeof b !== 'object') return null;
  var out = {};
  Object.keys(b).forEach(function (k) { out[k] = b[k]; });
  var t = bagTime(b);
  if (!num(out.timestamp)) out.timestamp = t;
  if (!num(out.date)) out.date = t;
  if (!out.title && out.content) out.title = String(out.content).slice(0, 120);
  if (out.title === undefined || out.title === null) out.title = '';
  if (out.url === undefined || out.url === null) out.url = '';
  if (!bagKey(out)) return null;
  return out;
}

/* Bag: id 기준 합집합. 같은 항목이면 시각이 더 큰 쪽을 남기고 최신 순 200개로 자른다. */
function mergeBag(local, remote, cap) {
  var limit = num(cap) > 0 ? num(cap) : BAG_CAP;
  var localList = Array.isArray(local) ? local : [];
  var remoteList = Array.isArray(remote) ? remote : [];
  var map = {};
  var keys = [];
  var localKeys = {};
  var pulled = 0;
  localList.forEach(function (raw) {
    var b = normalizeBagItem(raw);
    if (!b) return;
    var k = bagKey(b);
    localKeys[k] = 1;
    if (!map[k]) { map[k] = b; keys.push(k); return; }
    if (bagTime(b) > bagTime(map[k])) map[k] = b;
  });
  remoteList.forEach(function (raw) {
    var b = normalizeBagItem(raw);
    if (!b) return;
    var k = bagKey(b);
    if (!localKeys[k]) pulled = pulled + 1;
    if (!map[k]) { map[k] = b; keys.push(k); return; }
    if (bagTime(b) > bagTime(map[k])) map[k] = b;
  });
  var list = keys.map(function (k) { return map[k]; });
  list.sort(function (a, b) { return bagTime(b) - bagTime(a); });
  var out = list.slice(0, limit);
  var changed = pulled > 0 || out.length !== localList.length;
  return { list: out, pulled: pulled, changed: changed };
}

/* ---------------- 설정(테마·번역 언어·광고 차단) ---------------- */

function sanitizeSettingValue(key, value) {
  if (SETTINGS_KEYS.indexOf(key) < 0) return undefined;
  if (key === 'adblockEnabled') return typeof value === 'boolean' ? value : undefined;
  if (typeof value !== 'string') return undefined;
  var text = value.trim();
  if (text.length > SETTINGS_VALUE_MAX) text = text.slice(0, SETTINGS_VALUE_MAX);
  if (key === 'accent' && text && !/^#[0-9a-fA-F]{3,8}$/.test(text)) return '';
  if (key === 'translateTarget') return text.toLowerCase().slice(0, 12);
  return text;
}

function sanitizeSettingsFields(fields) {
  var out = {};
  if (!fields || typeof fields !== 'object') return out;
  SETTINGS_KEYS.forEach(function (k) {
    if (!hasOwn(fields, k)) return;
    var v = sanitizeSettingValue(k, fields[k]);
    if (v !== undefined) out[k] = v;
  });
  return out;
}

function accent6(v) {
  var t = String(v || '').trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(t) ? t : '';
}

/* PC 설정 필드 → 모바일 v2.5.0 과 같은 평면 creamy:settings 행 값.
   테마는 'theme-dark' · 'theme-light' · 'theme-pink-dark' · 'theme-pink-light' · 'theme-custom-dark|light'.
   커스텀 컬러가 있으면 테마는 custom 으로 올린다(모바일이 customAccent + customDark 를 읽는다). */
function toCloudSettings(fields, deviceId, updatedAt) {
  var f = sanitizeSettingsFields(fields);
  var mode = f.themeMode === 'light' ? 'light' : 'dark';
  var preset = f.themePreset === 'pink' ? 'pink' : 'default';
  var accent = accent6(f.accent);
  var theme;
  if (accent) theme = 'theme-custom-' + mode;
  else theme = 'theme-' + (preset === 'pink' ? 'pink-' : '') + mode;
  return {
    theme: theme,
    customAccent: accent,
    customDark: mode === 'dark',
    translateLang: typeof f.translateTarget === 'string' && f.translateTarget ? f.translateTarget : 'ko',
    adBlock: f.adblockEnabled !== false,
    updatedAt: num(updatedAt) || Date.now(),
    deviceId: String(deviceId || ''),
    origin: 'creamy-browser-pc'
  };
}

/* 모바일 평면 creamy:settings 값 → PC 설정 필드(아는 키만). */
function fromCloudSettings(obj) {
  var o = (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
  var out = {};
  var theme = String(o.theme || '').trim();
  if (theme) {
    var mode = /light$/.test(theme) ? 'light' : 'dark';
    var preset = theme.indexOf('pink') >= 0 ? 'pink' : 'default';
    out.themeMode = mode;
    out.themePreset = preset;
  }
  if (hasOwn(o, 'customAccent')) {
    var accent = accent6(o.customAccent);
    if (theme && theme.indexOf('custom') >= 0) out.accent = accent;
    else if (theme) out.accent = accent;
  }
  if (typeof o.translateLang === 'string' && o.translateLang.trim()) out.translateTarget = o.translateLang.trim().toLowerCase().slice(0, 12);
  if (typeof o.adBlock === 'boolean') out.adblockEnabled = o.adBlock;
  return out;
}

function cloudSettingsDiffer(a, b) {
  if (!a || !b) return true;
  return a.theme !== b.theme || a.customAccent !== b.customAccent || a.customDark !== b.customDark ||
    a.translateLang !== b.translateLang || a.adBlock !== b.adBlock;
}

function countSettingsDiff(a, b) {
  var n = 0;
  SETTINGS_KEYS.forEach(function (k) { if ((a && a[k]) !== (b && b[k])) n = n + 1; });
  return n;
}

/* ---------------- Lemon Pass 금고 ---------------- */

/* 저장값은 JSON 문자열(브라우저 localStorage) 또는 이미 파싱된 객체(snapshot.keys) 둘 다 받는다. */
function parseVault(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'object') {
    return (raw && typeof raw.salt === 'string' && typeof raw.ct === 'string') ? raw : null;
  }
  try {
    var v = JSON.parse(String(raw));
    return (v && typeof v.salt === 'string' && typeof v.ct === 'string') ? v : null;
  } catch (e) {
    return null;
  }
}

function vaultUpdatedAt(raw) {
  var v = parseVault(raw);
  if (!v) return 0;
  return num(v.updated) || num(v.created) || 0;
}

function vaultCount(raw) {
  var v = parseVault(raw);
  return v ? num(v.count) : 0;
}

function sameVault(a, b) {
  var x = parseVault(a);
  var y = parseVault(b);
  if (!x || !y) return !x && !y;
  return x.ct === y.ct && x.iv === y.iv && x.salt === y.salt;
}

/* 어느 쪽 금고를 쓸지 정한다.
   action: 'empty'(둘 다 없음) · 'same' · 'push'(로컬이 더 최신) · 'pull'(원격이 더 최신) */
function decideVault(localRaw, remoteRaw) {
  var local = parseVault(localRaw);
  var remote = parseVault(remoteRaw);
  if (!local && !remote) return { action: 'empty', vault: null, updatedAt: 0 };
  if (local && !remote) return { action: 'push', vault: local, updatedAt: vaultUpdatedAt(local) };
  if (!local && remote) return { action: 'pull', vault: remote, updatedAt: vaultUpdatedAt(remote) };
  if (sameVault(local, remote)) return { action: 'same', vault: local, updatedAt: vaultUpdatedAt(local) };
  var lu = vaultUpdatedAt(local);
  var ru = vaultUpdatedAt(remote);
  if (lu >= ru) return { action: 'push', vault: local, updatedAt: lu };
  return { action: 'pull', vault: remote, updatedAt: ru };
}

/* Snapshot 의 다른 키(설정·작업물 메타)는 그대로 두고 금고 키만 바꾼다. */
function withVault(snap, vault) {
  var out = {};
  if (snap && typeof snap === 'object') {
    Object.keys(snap).forEach(function (k) { out[k] = snap[k]; });
  }
  if (!out.app) out.app = 'soft-hub';
  if (!out.schema) out.schema = 2;
  if (!out.keys || typeof out.keys !== 'object') out.keys = {};
  out.keys = {};
  if (snap && snap.keys && typeof snap.keys === 'object') {
    Object.keys(snap.keys).forEach(function (k) { out.keys[k] = snap.keys[k]; });
  }
  if (vault) out.keys.lemon_pass_vault = vault;
  else delete out.keys.lemon_pass_vault;
  out.updatedAt = Date.now();
  if (!out.createdAt) out.createdAt = out.updatedAt;
  return out;
}

module.exports = {
  HISTORY_CAP: HISTORY_CAP,
  BAG_CAP: BAG_CAP,
  SETTINGS_KEYS: SETTINGS_KEYS,
  urlKey: urlKey,
  bagTime: bagTime,
  bagKey: bagKey,
  normalizeBagItem: normalizeBagItem,
  mergeBookmarks: mergeBookmarks,
  mergeHistory: mergeHistory,
  mergeBag: mergeBag,
  sanitizeSettingValue: sanitizeSettingValue,
  sanitizeSettingsFields: sanitizeSettingsFields,
  accent6: accent6,
  toCloudSettings: toCloudSettings,
  fromCloudSettings: fromCloudSettings,
  cloudSettingsDiffer: cloudSettingsDiffer,
  countSettingsDiff: countSettingsDiff,
  parseVault: parseVault,
  vaultUpdatedAt: vaultUpdatedAt,
  vaultCount: vaultCount,
  sameVault: sameVault,
  decideVault: decideVault,
  withVault: withVault
};
