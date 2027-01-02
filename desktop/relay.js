/* ============================================================
   Creamy Browser for Windows — Relay (relay:v1) (relay.js)
   ------------------------------------------------------------
   · 같은 LK 계정으로 로그인한 기기(Relay 앱 · 크리미 브라우저 모바일)와
     Supabase Realtime Broadcast/Presence 로 탭 주소와 텍스트를 주고받는다.
   · 전선 규약(RelayProtocol.kt 와 동일):
       { v:1, id, fromDeviceId, fromName, toDeviceId, kind, title, body, url, app:"creamy-pc", ts }
     kind = "url" | "text" | "file_meta" | "context", 전체 대상은 toDeviceId "*".
   · 채널: LK 계정 채널 `relay:v1:<user uuid>` (Phoenix topic `realtime:relay:v1:<uid>`).
     Relay 앱(RealtimeFrames.kt)과 같이 계정 토픽을 public 모드로 먼저 잡고,
     서버가 거부하면 같은 uid 토픽을 private + access_token 으로 한 번 더 시도한다.
     토픽에 사용자 uuid 가 들어가 다른 계정의 기기와는 섞이지 않는다.
   · 전송은 Broadcast 이벤트 `relay` (ack 없이 30ms 안에 나간다).
     받은 URL 은 onReceive(payload) 로 넘기고, 화면 처리(새 탭 · 토스트)는 main.js 몫.
   · 외부 라이브러리 없이 Node/Electron 내장 WebSocket 만 쓴다.
   ============================================================ */
'use strict';

var crypto = require('crypto');

var PROTOCOL_VERSION = 1;
var APP_ID = 'creamy-pc';
var EVENT_NAME = 'relay';
var BROADCAST_ALL = '*';
var CHANNEL_PREFIX = 'relay:v1';
var PRIVATE_TOPIC_PREFIX = 'realtime:';

var MAX_BODY = 10000;
var MAX_TITLE = 200;
var MAX_URL = 2048;
var MAX_ID = 64;
var MAX_NAME = 48;
var MAX_RAW = MAX_BODY + MAX_URL + 2048;
var KINDS = ['text', 'url', 'file_meta', 'context'];

var HEARTBEAT_MS = 25000;
var PRESENCE_TRACK_MS = 30000;
var JOIN_TIMEOUT_MS = 8000;
var RECONNECT_MIN_MS = 1000;
var RECONNECT_MAX_MS = 30000;
var DEDUPE_LIMIT = 200;

/* ---------- 규약: 값 다듬기 · 검사 · 인코딩 ---------- */

function clampText(value, max) {
  var s = String(value == null ? '' : value);
  s = s.replace(/[\u0000-\u001f\u007f]/g, ' ');
  s = s.trim();
  return s.length > max ? s.slice(0, max) : s;
}

function sanitizeName(value) {
  var s = String(value == null ? '' : value);
  s = s.replace(/[\u0000-\u001f\u007f]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  return s.slice(0, 32);
}

function sanitizePlatform(value) {
  var p = String(value == null ? '' : value).trim().toLowerCase();
  if (!p || p.length > 16) return 'android';
  return p;
}

/* RelayProtocol.kt 의 isHttpUrl 과 같은 규칙 — http(s) 이고 호스트가 있어야 한다. */
function isHttpUrl(url) {
  var t = String(url == null ? '' : url).trim();
  if (!t || t.length > MAX_URL) return false;
  var lower = t.toLowerCase();
  if (!(lower.indexOf('http://') === 0 || lower.indexOf('https://') === 0)) return false;
  var rest = t.slice(t.indexOf('://') + 3);
  var host = rest.split('/')[0].split('?')[0].split('#')[0];
  if (!host || host.charAt(0) === '.' || host.charAt(host.length - 1) === '.') return false;
  if (/\s/.test(host)) return false;
  return true;
}

function newRelayId() {
  return crypto.randomBytes(12).toString('hex');
}

/* 어떤 입력이든 규약 필드 11개가 모두 있는 객체로 맞춘다. */
function normalizePayload(raw) {
  var o = raw && typeof raw === 'object' ? raw : {};
  function str(key) {
    var v = o[key];
    if (v === undefined || v === null) return '';
    return typeof v === 'string' ? v : String(v);
  }
  return {
    v: Number(o.v),
    id: str('id'),
    fromDeviceId: str('fromDeviceId'),
    fromName: str('fromName'),
    toDeviceId: str('toDeviceId'),
    kind: str('kind'),
    title: str('title'),
    body: str('body'),
    url: str('url'),
    app: str('app'),
    ts: Number(o.ts) || 0
  };
}

/* 위반한 규칙 목록. 빈 배열이면 유효하다. (RelayProtocol.validate 와 같은 기준) */
function validateRelay(p) {
  var errors = [];
  if (!p || p.v !== PROTOCOL_VERSION) errors.push('version');
  if (!p || !p.id || p.id.length > MAX_ID) errors.push('id');
  if (!p || !p.fromDeviceId) errors.push('fromDeviceId');
  if (!p || !p.toDeviceId) errors.push('toDeviceId');
  if (!p || KINDS.indexOf(p.kind) < 0) errors.push('kind');
  if (p && p.fromName.length > MAX_NAME) errors.push('fromName');
  if (p && p.title.length > MAX_TITLE) errors.push('title');
  if (p && p.body.length > MAX_BODY) errors.push('body');
  if (p && p.url.length > MAX_URL) errors.push('url');
  if (!p || !(p.ts > 0)) errors.push('ts');
  if (p && (p.kind === 'text' || p.kind === 'context')) {
    if (!p.body.trim()) errors.push('body:required');
  }
  if (p && p.kind === 'url') {
    if (!isHttpUrl(p.url)) errors.push('url:required');
  }
  if (p && p.kind === 'file_meta') {
    if (!isHttpUrl(p.url)) errors.push('url:required');
    if (!p.title.trim()) errors.push('title:required');
  }
  return errors;
}

function encodeRelay(p) {
  var n = normalizePayload(p);
  /* 필드 순서를 RelayProtocol.kt 와 같게 유지한다. */
  return JSON.stringify({
    v: n.v,
    id: n.id,
    fromDeviceId: n.fromDeviceId,
    fromName: n.fromName,
    toDeviceId: n.toDeviceId,
    kind: n.kind,
    title: n.title,
    body: n.body,
    url: n.url,
    app: n.app,
    ts: n.ts
  });
}

/* 문자열(JSON) 또는 객체를 받아 { ok:true, payload } / { ok:false, reason } 로 돌려준다. */
function decodeRelay(raw) {
  var obj;
  if (typeof raw === 'string') {
    if (raw.length > MAX_RAW) return { ok: false, reason: 'too_large' };
    try { obj = JSON.parse(raw); } catch (e) { return { ok: false, reason: 'json' }; }
  } else if (raw && typeof raw === 'object') {
    obj = raw;
  } else {
    return { ok: false, reason: 'json' };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, reason: 'json' };
  var p = normalizePayload(obj);
  var errors = validateRelay(p);
  if (errors.length) return { ok: false, reason: errors.join(',') };
  return { ok: true, payload: p };
}

/* PC 가 보낼 payload 를 만든다. input: { toDeviceId, kind, url, title, body } */
function buildRelayPayload(input, ctx) {
  input = input || {};
  ctx = ctx || {};
  var now = typeof ctx.now === 'function' ? ctx.now() : (Number(ctx.now) || Date.now());
  var kind = input.kind === 'text' ? 'text' : (input.kind === 'context' ? 'context' : 'url');
  var p = {
    v: PROTOCOL_VERSION,
    id: newRelayId(),
    fromDeviceId: clampText(ctx.deviceId, MAX_ID),
    fromName: sanitizeName(ctx.deviceName) || 'Windows PC',
    toDeviceId: clampText(input.toDeviceId, MAX_ID) || BROADCAST_ALL,
    kind: kind,
    title: clampText(input.title, MAX_TITLE),
    body: clampText(input.body, MAX_BODY),
    url: kind === 'url' ? String(input.url == null ? '' : input.url).trim().slice(0, MAX_URL) : '',
    app: ctx.app || APP_ID,
    ts: now > 0 ? Math.floor(now) : Date.now()
  };
  if (kind === 'url' && !p.body) p.body = '';
  var errors = validateRelay(p);
  if (errors.length) return { ok: false, error: errors.join(',') };
  return { ok: true, payload: p };
}

/* 이 PC 가 받은 항목이 나에게 온 것인지 판단한다. */
function isForDevice(p, selfDeviceId) {
  if (!p) return false;
  if (p.fromDeviceId === selfDeviceId) return false;
  return p.toDeviceId === BROADCAST_ALL || p.toDeviceId === selfDeviceId;
}

/* ---------- 채널 이름 ---------- */

/* LK 계정 채널. Relay 앱(RealtimeFrames.joinFrame)과 같이 계정 토픽을 public 모드로
   먼저 잡는다. 서버가 거부하면 같은 uid 토픽을 private + access_token 으로 한 번 더 시도한다. */
function channelCandidates(userId) {
  var uid = String(userId == null ? '' : userId).trim();
  if (!uid) return [];
  var name = CHANNEL_PREFIX + ':' + uid;
  return [
    { name: name, private: false },
    { name: name, private: true }
  ];
}

function channelTopic(name) {
  return PRIVATE_TOPIC_PREFIX + name;
}

/* ---------- Presence ---------- */

function parsePresenceState(payload) {
  var out = {};
  if (!payload || typeof payload !== 'object') return out;
  Object.keys(payload).forEach(function (key) {
    var entry = payload[key];
    if (!entry || !Array.isArray(entry.metas)) return;
    var metas = [];
    entry.metas.forEach(function (m) {
      if (!m || typeof m !== 'object') return;
      metas.push({
        name: sanitizeName(m.name),
        platform: sanitizePlatform(m.platform),
        ts: Number(m.ts) || 0,
        phx_ref: String(m.phx_ref || '')
      });
    });
    if (metas.length) out[key] = { metas: metas };
  });
  return out;
}

function applyPresenceDiff(state, diff) {
  var out = {};
  Object.keys(state || {}).forEach(function (k) { out[k] = state[k]; });
  if (!diff || typeof diff !== 'object') return out;
  var joins = diff.joins && typeof diff.joins === 'object' ? diff.joins : {};
  var leaves = diff.leaves && typeof diff.leaves === 'object' ? diff.leaves : {};
  Object.keys(joins).forEach(function (k) {
    var metas = parsePresenceState({ x: joins[k] }).x;
    if (metas) out[k] = metas;
  });
  Object.keys(leaves).forEach(function (k) { delete out[k]; });
  return out;
}

/* presence_state 를 기기 목록으로: 기기 id 하나에 한 줄, 최신 메타 우선, 자기 자신 제외, 이름순. */
function flattenPresence(state, selfDeviceId) {
  var latest = {};
  Object.keys(state || {}).forEach(function (key) {
    var entry = state[key];
    var metas = entry && Array.isArray(entry.metas) ? entry.metas : [];
    metas.forEach(function (m) {
      var rawKey = String(key || (m && m.phx_ref) || '');
      if (!rawKey) return;
      /* Realtime 은 같은 키가 다시 들어오면 키 뒤에 _ref... 를 붙인다. */
      var deviceId = rawKey.split('_ref')[0];
      if (!deviceId) return;
      var name = sanitizeName(m && m.name) || '기기';
      var platform = sanitizePlatform(m && m.platform);
      var ts = Number(m && m.ts) || 0;
      var prev = latest[deviceId];
      if (!prev || ts >= prev.ts) {
        latest[deviceId] = { deviceId: deviceId, name: name, platform: platform, ts: ts, isSelf: deviceId === selfDeviceId };
      }
    });
  });
  var list = Object.keys(latest).map(function (k) { return latest[k]; });
  list = list.filter(function (d) { return !d.isSelf; });
  list.sort(function (a, b) {
    var an = a.name.toLowerCase();
    var bn = b.name.toLowerCase();
    if (an < bn) return -1;
    if (an > bn) return 1;
    return a.deviceId < b.deviceId ? -1 : (a.deviceId > b.deviceId ? 1 : 0);
  });
  return list;
}

function platformLabel(platform) {
  var p = String(platform || '').toLowerCase();
  if (p === 'android') return 'Android';
  if (p === 'tablet') return '태블릿';
  if (p === 'windows' || p === 'pc') return 'Windows PC';
  if (p === 'mac' || p === 'macos') return 'Mac';
  if (p === 'web') return '웹';
  if (p === 'tv') return 'TV';
  return platform ? String(platform) : '기기';
}

/* ---------- Realtime 클라이언트 ---------- */

function createRelay(opts) {
  opts = opts || {};
  var WebSocketImpl = opts.WebSocketImpl || (typeof WebSocket !== 'undefined' ? WebSocket : null);
  var supabaseUrl = String(opts.supabaseUrl || '').replace(/\/+$/, '');
  var anonKey = String(opts.supabaseAnonKey || '');
  var getAuth = typeof opts.getAuth === 'function' ? opts.getAuth : function () { return null; };
  var getDevice = typeof opts.getDevice === 'function' ? opts.getDevice : function () { return { deviceId: 'pc', deviceName: 'Windows PC' }; };
  var onState = typeof opts.onState === 'function' ? opts.onState : function () { };
  var onReceive = typeof opts.onReceive === 'function' ? opts.onReceive : function () { };
  var onTokenExpired = typeof opts.onTokenExpired === 'function' ? opts.onTokenExpired : function () { };
  var now = typeof opts.now === 'function' ? opts.now : function () { return Date.now(); };
  var platform = sanitizePlatform(opts.platform || 'windows');
  var enabled = opts.enabled !== false;
  var timers = { heartbeat: null, presence: null, reconnect: null, join: null };
  var HEARTBEAT_MS_LOCAL = Number(opts.heartbeatMs) > 0 ? Number(opts.heartbeatMs) : HEARTBEAT_MS;
  var PRESENCE_TRACK_MS_LOCAL = Number(opts.presenceTrackMs) > 0 ? Number(opts.presenceTrackMs) : PRESENCE_TRACK_MS;
  var JOIN_TIMEOUT_LOCAL = Number(opts.joinTimeoutMs) > 0 ? Number(opts.joinTimeoutMs) : JOIN_TIMEOUT_MS;
  var RECONNECT_MIN_LOCAL = Number(opts.reconnectMinMs) > 0 ? Number(opts.reconnectMinMs) : RECONNECT_MIN_MS;
  var RECONNECT_MAX_LOCAL = Number(opts.reconnectMaxMs) > 0 ? Number(opts.reconnectMaxMs) : RECONNECT_MAX_MS;

  var started = false;
  var ws = null;
  var socketGen = 0;
  var refSeq = 0;
  var joinRef = '';
  var pendingJoin = null;
  var joined = null;           /* { name, topic, private } */
  var candidates = [];
  var auth = null;             /* { userId, token } */
  var authSeq = 0;
  var status = enabled ? 'idle' : 'disabled';
  var lastError = '';
  var lastJoinError = '';
  var presenceMap = {};
  var devices = [];
  var seenIds = [];
  var heartbeatRef = '';
  var heartbeatPending = false;
  var reconnectDelay = RECONNECT_MIN_LOCAL;
  var lastEmitted = '';

  function deviceInfo() {
    var d = null;
    try { d = getDevice(); } catch (e) { d = null; }
    d = d || {};
    var id = String(d.deviceId || 'pc');
    var name = sanitizeName(d.deviceName) || 'Windows PC';
    return { deviceId: id, deviceName: name };
  }

  function snapshot() {
    var dev = deviceInfo();
    return {
      enabled: enabled,
      status: status,
      connected: status === 'connected',
      signedIn: !!(auth && auth.userId) && status !== 'signedout',
      channel: joined ? joined.name : '',
      mode: joined ? (joined.private ? 'private' : 'public') : '',
      devices: devices.map(function (d) {
        return { deviceId: d.deviceId, name: d.name, platform: d.platform, platformLabel: platformLabel(d.platform), ts: d.ts };
      }),
      self: { deviceId: dev.deviceId, name: dev.deviceName },
      error: lastError,
      updatedAt: now()
    };
  }

  function emit() {
    var snap = snapshot();
    var json = JSON.stringify(snap);
    if (json === lastEmitted) return;
    lastEmitted = json;
    try { onState(snap); } catch (e) { /* ignore */ }
  }

  function setStatus(next, error) {
    status = next;
    if (error !== undefined) lastError = error;
    emit();
  }

  function clearTimer(name) {
    if (timers[name]) { clearTimeout(timers[name]); timers[name] = null; }
  }

  function setTimer(name, ms, fn) {
    clearTimer(name);
    timers[name] = setTimeout(function () {
      timers[name] = null;
      fn();
    }, ms);
    if (timers[name] && typeof timers[name].unref === 'function') timers[name].unref();
  }

  function clearAllTimers() {
    clearTimer('heartbeat');
    clearTimer('presence');
    clearTimer('join');
  }

  function socketUrl() {
    var base = supabaseUrl.replace(/^http/i, 'ws');
    return base + '/realtime/v1/websocket?apikey=' + encodeURIComponent(anonKey) + '&vsn=1.0.0';
  }

  function sendRaw(frame) {
    if (!ws) return false;
    try { ws.send(JSON.stringify(frame)); return true; } catch (e) { return false; }
  }

  function push(topic, event, payload, withJoinRef) {
    var ref = String(++refSeq);
    var frame = { topic: topic, event: event, payload: payload || {}, ref: ref };
    if (withJoinRef && joinRef) frame.join_ref = joinRef;
    sendRaw(frame);
    return ref;
  }

  /* 소켓을 버린다. 올라온 이벤트 핸들러는 socketGen 이 달라져 모두 무시된다. */
  function teardownSocket() {
    socketGen++;
    clearAllTimers();
    var old = ws;
    ws = null;
    joined = null;
    pendingJoin = null;
    heartbeatPending = false;
    heartbeatRef = '';
    presenceMap = {};
    devices = [];
    if (old) {
      try { old.close(); } catch (e) { /* ignore */ }
    }
  }

  function startLoops() {
    clearTimer('heartbeat');
    clearTimer('presence');
    scheduleHeartbeat();
    schedulePresence();
  }

  function scheduleHeartbeat() {
    setTimer('heartbeat', HEARTBEAT_MS_LOCAL, function () {
      if (status !== 'connected' || !ws) return;
      if (heartbeatPending) {
        /* 이전 하트비트에 답이 없다 — 죽은 연결로 보고 다시 연결한다. */
        forceReconnect('heartbeat-timeout');
        return;
      }
      heartbeatPending = true;
      heartbeatRef = push('phoenix', 'heartbeat', {});
      scheduleHeartbeat();
    });
  }

  function schedulePresence() {
    setTimer('presence', PRESENCE_TRACK_MS_LOCAL, function () {
      if (status === 'connected' && ws && joined) trackPresence();
      schedulePresence();
    });
  }

  function trackPresence() {
    if (!ws || !joined || !auth) return;
    var dev = deviceInfo();
    push(joined.topic, 'presence', {
      type: 'presence',
      event: 'track',
      payload: { name: dev.deviceName, platform: platform, ts: now() }
    }, true);
  }

  function recomputeDevices() {
    var dev = deviceInfo();
    var next = flattenPresence(presenceMap, dev.deviceId);
    devices = next;
    emit();
  }

  function joinCandidate(index) {
    if (!ws || !auth) return;
    if (index >= candidates.length) {
      lastError = lastJoinError || 'join-failed';
      teardownSocket();
      setStatus('error');
      scheduleReconnect();
      return;
    }
    var cand = candidates[index];
    var topic = channelTopic(cand.name);
    var dev = deviceInfo();
    var ref = String(++refSeq);
    joinRef = ref;
    pendingJoin = { ref: ref, index: index, topic: topic };
    if (index === 0) lastJoinError = '';
    sendRaw({
      topic: topic,
      event: 'phx_join',
      payload: {
        config: {
          broadcast: { ack: false, self: false },
          presence: { key: dev.deviceId },
          private: cand.private === true
        },
        access_token: cand.private === true ? auth.token : undefined
      },
      ref: ref,
      join_ref: ref
    });
    setTimer('join', JOIN_TIMEOUT_LOCAL, function () {
      if (pendingJoin && pendingJoin.ref === ref) {
        lastJoinError = 'join-timeout';
        pendingJoin = null;
        joinCandidate(index + 1);
      }
    });
  }

  function onJoinOk() {
    var cand = candidates[pendingJoin.index];
    joined = { name: cand.name, topic: pendingJoin.topic, private: cand.private === true };
    pendingJoin = null;
    clearTimer('join');
    status = 'connected';
    lastError = '';
    reconnectDelay = RECONNECT_MIN_LOCAL;
    startLoops();
    /* 내가 온라인임을 알린다(presence). */
    trackPresence();
    emit();
  }

  function onJoinFail(reason, index) {
    clearTimer('join');
    lastJoinError = reason || 'join-error';
    pendingJoin = null;
    /* 토큰 만료를 알리는 거부에만 LK 토큰을 갱신한다. 권한 거부마다 갱신하면
       회전하는 refresh_token 을 쓸데없이 소모한다. */
    if (/jwt|token/i.test(lastJoinError) && onTokenExpired) {
      try { onTokenExpired(); } catch (e) { /* ignore */ }
    }
    joinCandidate(index + 1);
  }

  function onMessage(data) {
    var msg = null;
    if (typeof data === 'string') {
      try { msg = JSON.parse(data); } catch (e) { return; }
    } else if (data && typeof data === 'object' && !Array.isArray(data)) {
      msg = data;
    } else {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    var event = String(msg.event || '');
    var payload = msg.payload && typeof msg.payload === 'object' ? msg.payload : {};

    if (heartbeatRef && String(msg.ref || '') === heartbeatRef) {
      heartbeatPending = false;
      heartbeatRef = '';
      if (event === 'phx_reply') return;
    }

    if (pendingJoin && String(msg.ref || '') === pendingJoin.ref) {
      if (event === 'phx_reply') {
        if (payload.status === 'ok') { onJoinOk(); return; }
        var reason = String(payload.reason || payload.message || (payload.response && (payload.response.reason || payload.response.message)) || 'join-error');
        onJoinFail(reason, pendingJoin.index);
        return;
      }
      if (event === 'phx_error' || event === 'phx_close') {
        onJoinFail(event, pendingJoin.index);
        return;
      }
    }

    if (!joined || msg.topic !== joined.topic) return;

    if (event === 'presence_state') {
      presenceMap = parsePresenceState(payload);
      recomputeDevices();
      return;
    }
    if (event === 'presence_diff') {
      presenceMap = applyPresenceDiff(presenceMap, payload);
      recomputeDevices();
      return;
    }
    if (event === 'broadcast') {
      var body = payload;
      if (body && body.event === EVENT_NAME && body.payload !== undefined) body = body.payload;
      handleIncoming(body);
      return;
    }
    if (event === 'phx_error' || event === 'phx_close') {
      forceReconnect(event);
    }
  }

  function handleIncoming(raw) {
    var dec = decodeRelay(raw);
    if (!dec.ok) return;
    var p = dec.payload;
    var dev = deviceInfo();
    if (!isForDevice(p, dev.deviceId)) return;
    if (seenIds.indexOf(p.id) >= 0) return;
    seenIds.push(p.id);
    if (seenIds.length > DEDUPE_LIMIT) seenIds.shift();
    try { onReceive(p); } catch (e) { /* ignore */ }
  }

  function forceReconnect(reason) {
    teardownSocket();
    if (!enabled) return;
    if (!auth) { setStatus('signedout'); return; }
    setStatus('offline', reason || 'offline');
    scheduleReconnect();
  }

  function scheduleReconnect() {
    if (!enabled || !auth) return;
    clearTimer('reconnect');
    var delay = reconnectDelay;
    reconnectDelay = Math.min(RECONNECT_MAX_LOCAL, Math.round(reconnectDelay * 1.8));
    setTimer('reconnect', delay, function () { refreshAndConnect(); });
  }

  function attachSocket(sock, gen) {
    sock.addEventListener('open', function () {
      if (gen !== socketGen) return;
      joinCandidate(0);
    });
    sock.addEventListener('message', function (ev) {
      if (gen !== socketGen) return;
      onMessage(ev && ev.data !== undefined ? ev.data : ev);
    });
    sock.addEventListener('close', function () {
      if (gen !== socketGen) return;
      forceReconnect('closed');
    });
    sock.addEventListener('error', function () {
      if (gen !== socketGen) return;
      forceReconnect('error');
    });
  }

  function connect(nextAuth) {
    teardownSocket();
    clearTimer('reconnect');
    auth = nextAuth;
    if (!enabled) { setStatus('disabled'); return; }
    if (!auth || !auth.userId || !auth.token) { auth = null; setStatus('signedout'); return; }
    if (!WebSocketImpl) { setStatus('error', 'no-websocket'); return; }
    candidates = channelCandidates(auth.userId);
    if (!candidates.length) { setStatus('signedout'); return; }
    status = 'connecting';
    lastError = '';
    emit();
    var gen = ++socketGen;
    var sock = null;
    try {
      sock = new WebSocketImpl(socketUrl());
    } catch (e) {
      ws = null;
      setStatus('offline', 'ws-create');
      scheduleReconnect();
      return;
    }
    ws = sock;
    attachSocket(sock, gen);
  }

  /* sync 상태가 바뀔 때마다(로그인 · 토큰 갱신 · 로그아웃) 부른다. */
  function refreshAndConnect() {
    if (!enabled) { setStatus('disabled'); return Promise.resolve(snapshot()); }
    var seq = ++authSeq;
    return Promise.resolve().then(function () { return getAuth(); }).then(function (a) {
      if (seq !== authSeq) return snapshot();
      if (!a || !a.userId || !a.token) {
        teardownSocket();
        clearTimer('reconnect');
        auth = null;
        setStatus('signedout');
        return snapshot();
      }
      if (auth && auth.userId === a.userId && auth.token === a.token &&
        (status === 'connected' || status === 'connecting')) {
        return snapshot();
      }
      reconnectDelay = RECONNECT_MIN_LOCAL;
      connect(a);
      return snapshot();
    }, function () {
      if (seq !== authSeq) return snapshot();
      /* LK 토큰을 갱신하지 못했다 — 잠시 뒤 다시 시도한다. */
      if (enabled && auth) scheduleReconnect();
      return snapshot();
    });
  }

  function start() {
    if (started) return;
    started = true;
    if (!enabled) { setStatus('disabled'); return; }
    refreshAndConnect();
  }

  function stop() {
    started = false;
    authSeq++;
    teardownSocket();
    clearTimer('reconnect');
    auth = null;
    setStatus('idle');
  }

  function send(input) {
    input = input || {};
    if (!enabled) return Promise.resolve({ ok: false, error: 'disabled' });
    if (!auth) return Promise.resolve({ ok: false, error: 'not-linked' });
    if (status !== 'connected' || !ws || !joined) return Promise.resolve({ ok: false, error: 'offline' });
    var dev = deviceInfo();
    var built = buildRelayPayload(input, {
      deviceId: dev.deviceId,
      deviceName: dev.deviceName,
      app: APP_ID,
      now: now
    });
    if (!built.ok) return Promise.resolve({ ok: false, error: built.error });
    var p = built.payload;
    push(joined.topic, 'broadcast', { type: 'broadcast', event: EVENT_NAME, payload: p }, true);
    return Promise.resolve({ ok: true, id: p.id, toDeviceId: p.toDeviceId, ts: p.ts, kind: p.kind });
  }

  return {
    start: start,
    stop: stop,
    syncChanged: refreshAndConnect,
    refresh: refreshAndConnect,
    state: snapshot,
    send: send,
    platformLabel: platformLabel
  };
}

module.exports = {
  createRelay: createRelay,
  encodeRelay: encodeRelay,
  decodeRelay: decodeRelay,
  validateRelay: validateRelay,
  normalizePayload: normalizePayload,
  buildRelayPayload: buildRelayPayload,
  isForDevice: isForDevice,
  isHttpUrl: isHttpUrl,
  clampText: clampText,
  sanitizeName: sanitizeName,
  newRelayId: newRelayId,
  channelCandidates: channelCandidates,
  channelTopic: channelTopic,
  parsePresenceState: parsePresenceState,
  applyPresenceDiff: applyPresenceDiff,
  flattenPresence: flattenPresence,
  platformLabel: platformLabel,
  PROTOCOL_VERSION: PROTOCOL_VERSION,
  APP_ID: APP_ID,
  EVENT_NAME: EVENT_NAME,
  BROADCAST_ALL: BROADCAST_ALL,
  CHANNEL_PREFIX: CHANNEL_PREFIX
};
