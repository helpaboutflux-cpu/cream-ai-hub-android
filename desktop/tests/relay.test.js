'use strict';
/* Relay (relay:v1) 규약·Presence·Realtime 클라이언트 단위 테스트 (FakeWebSocket). */
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../relay');

const NOW = 1700000000000;
const UID = 'u-1';
const TOPIC = 'realtime:relay:v1:' + UID;

function validPayload(extra) {
  return Object.assign({
    v: 1,
    id: 'abcdef0123456789abcdef01',
    fromDeviceId: 'phone_s26',
    fromName: 'Galaxy S26',
    toDeviceId: 'pc_dev1',
    kind: 'url',
    title: '네이버',
    body: '',
    url: 'https://www.naver.com/',
    app: 'relay-android',
    ts: NOW
  }, extra || {});
}

/* ---------------- FakeWebSocket ---------------- */

class FakeWebSocket {
  constructor(url) {
    this.url = url;
    this.readyState = 0;
    this.sent = [];
    this.listeners = {};
    this.closed = false;
    FakeWebSocket.instances.push(this);
  }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  emit(type, ev) { (this.listeners[type] || []).slice().forEach(function (fn) { fn(ev || {}); }); }
  open() { this.readyState = 1; this.emit('open'); }
  message(obj) { this.emit('message', { data: typeof obj === 'string' ? obj : JSON.stringify(obj) }); }
  close() { this.closed = true; this.readyState = 3; this.emit('close'); }
  send(str) { this.sent.push(JSON.parse(str)); }
  frames(event) { return this.sent.filter(function (f) { return !event || f.event === event; }); }
}
FakeWebSocket.instances = [];

function tick(ms) { return new Promise(function (r) { setTimeout(r, ms || 0); }); }

function makeRelay(overrides) {
  const states = [];
  const received = [];
  let tokenExpired = 0;
  let authObj = { userId: UID, token: 'tok-1' };
  let device = { deviceId: 'pc_dev1', deviceName: 'Creamy Browser · Windows' };
  const relay = R.createRelay(Object.assign({
    WebSocketImpl: FakeWebSocket,
    supabaseUrl: 'https://proj.supabase.co',
    supabaseAnonKey: 'anon-1',
    getAuth: async function () { return authObj; },
    getDevice: function () { return device; },
    onState: function (s) { states.push(s); },
    onReceive: function (p) { received.push(p); },
    onTokenExpired: function () { tokenExpired++; },
    now: function () { return NOW; },
    heartbeatMs: 60000,
    presenceTrackMs: 60000,
    joinTimeoutMs: 80,
    reconnectMinMs: 5,
    reconnectMaxMs: 20
  }, overrides || {}));
  return {
    relay: relay, states: states, received: received,
    setAuth: function (a) { authObj = a; },
    setDevice: function (d) { device = d; },
    expired: function () { return tokenExpired; },
    last: function () { return FakeWebSocket.instances[FakeWebSocket.instances.length - 1]; }
  };
}

async function joinOk(env, opts) {
  opts = opts || {};
  await tick(0);
  const ws = env.last();
  assert.ok(ws, 'socket created');
  ws.open();
  const join = ws.frames('phx_join')[0];
  assert.ok(join, 'phx_join sent');
  ws.message({ topic: join.topic, event: 'phx_reply', ref: join.ref, payload: { status: opts.status || 'ok', response: {} } });
  return { ws: ws, join: join };
}

test('relay protocol: encode/decode round trip carries all 11 fields in schema order', function () {
  const built = R.buildRelayPayload({ toDeviceId: 'phone_s26', kind: 'url', url: 'https://example.com/a?b=1', title: '예시 페이지' }, {
    deviceId: 'pc_dev1', deviceName: 'Creamy Browser · Windows', now: function () { return NOW; }
  });
  assert.equal(built.ok, true);
  const p = built.payload;
  assert.equal(p.v, 1);
  assert.equal(p.app, 'creamy-pc');
  assert.equal(p.kind, 'url');
  assert.equal(p.fromDeviceId, 'pc_dev1');
  assert.equal(p.toDeviceId, 'phone_s26');
  assert.equal(p.ts, NOW);
  assert.equal(p.id.length, 24);
  const raw = R.encodeRelay(p);
  assert.deepEqual(Object.keys(JSON.parse(raw)), ['v', 'id', 'fromDeviceId', 'fromName', 'toDeviceId', 'kind', 'title', 'body', 'url', 'app', 'ts']);
  const dec = R.decodeRelay(raw);
  assert.equal(dec.ok, true);
  assert.deepEqual(dec.payload, p);
  assert.equal(R.decodeRelay(p).ok, true, 'object form decodes too');
});

test('relay protocol: invalid payloads are rejected with the same rules as RelayProtocol.kt', function () {
  assert.equal(R.decodeRelay('{nope').ok, false);
  assert.equal(R.decodeRelay('{nope').reason, 'json');
  assert.equal(R.decodeRelay('[]').ok, false);
  assert.equal(R.decodeRelay('').ok, false);
  assert.equal(R.decodeRelay(null).ok, false);
  assert.equal(R.decodeRelay('x'.repeat(15000)).reason, 'too_large');

  const cases = [
    [{ v: 2 }, 'version'],
    [{ id: '' }, 'id'],
    [{ id: 'x'.repeat(65) }, 'id'],
    [{ fromDeviceId: '' }, 'fromDeviceId'],
    [{ toDeviceId: '' }, 'toDeviceId'],
    [{ kind: 'video' }, 'kind'],
    [{ fromName: 'n'.repeat(49) }, 'fromName'],
    [{ title: 't'.repeat(201) }, 'title'],
    [{ body: 'b'.repeat(10001) }, 'body'],
    [{ url: 'https://x.com/' + 'a'.repeat(2050) }, 'url'],
    [{ ts: 0 }, 'ts'],
    [{ kind: 'url', url: 'javascript:alert(1)' }, 'url:required'],
    [{ kind: 'url', url: '' }, 'url:required'],
    [{ kind: 'text', body: '   ' }, 'body:required'],
    [{ kind: 'context', body: '' }, 'body:required'],
    [{ kind: 'file_meta', url: 'ftp://x/y', title: 'a' }, 'url:required'],
    [{ kind: 'file_meta', url: 'http://x/y', title: '' }, 'title:required']
  ];
  cases.forEach(function (c) {
    const dec = R.decodeRelay(validPayload(c[0]));
    assert.equal(dec.ok, false, JSON.stringify(c[0]));
    assert.ok(dec.reason.split(',').indexOf(c[1]) >= 0 || dec.reason.indexOf(c[1]) >= 0, c[1] + ' in ' + dec.reason);
  });
  assert.equal(R.decodeRelay(validPayload({ kind: 'text', body: '메모', url: '' })).ok, true);
  assert.equal(R.decodeRelay(validPayload({ kind: 'context', body: '지금 읽는 중', url: '' })).ok, true);
  assert.equal(R.decodeRelay(validPayload({ kind: 'file_meta', url: 'http://192.168.0.5:8080/f', title: '사진.jpg' })).ok, true);
  assert.equal(R.decodeRelay(validPayload({ toDeviceId: '*' })).ok, true);
});

test('relay protocol: URL validation matches the Android isHttpUrl rules', function () {
  ['http://a.com', 'https://www.naver.com/path?q=1#h', 'https://sub.domain.co.kr:8443/x'].forEach(function (u) {
    assert.equal(R.isHttpUrl(u), true, u);
  });
  ['', 'ftp://a.com', 'javascript:alert(1)', 'http://', 'https://.a.com', 'https://a.com.', 'https://a b.com', 'a.com', ' https://a.com' + ' '.repeat(1) + 'x'].forEach(function (u) {
    if (u.trim() === 'https://a.com x') assert.equal(R.isHttpUrl(u), false, u);
    else if (u.trim() === 'https://a.com' || u.trim() === '') { /* trimmed forms are valid for http(s) only */ }
    else assert.equal(R.isHttpUrl(u), false, JSON.stringify(u));
  });
  assert.equal(R.isHttpUrl('  https://ok.com/x  '), true);
  assert.equal(R.isHttpUrl('https://x.com/' + 'a'.repeat(2050)), false);
});

test('relay protocol: buildRelayPayload clamps long fields and refuses a non-web URL', function () {
  const ctx = { deviceId: 'pc_dev1', deviceName: '  나의\tPC  ', now: function () { return NOW; } };
  const built = R.buildRelayPayload({ toDeviceId: '', kind: 'url', url: 'https://a.com/' + 'b'.repeat(300), title: 't'.repeat(300), body: 'b'.repeat(12000) }, ctx);
  assert.equal(built.ok, true);
  assert.equal(built.payload.toDeviceId, '*');
  assert.equal(built.payload.fromName, '나의 PC');
  assert.equal(built.payload.title.length, 200);
  assert.equal(built.payload.body.length, 10000);
  assert.ok(built.payload.url.length <= 2048);
  const bad = R.buildRelayPayload({ kind: 'url', url: 'file:///C:/start_page.html', title: '새 탭' }, ctx);
  assert.equal(bad.ok, false);
  assert.equal(bad.error, 'url:required');
  const text = R.buildRelayPayload({ kind: 'text', body: '안녕', toDeviceId: 'tab_s11' }, ctx);
  assert.equal(text.ok, true);
  assert.equal(text.payload.kind, 'text');
  assert.equal(text.payload.url, '');
  assert.equal(R.sanitizeName('a'.repeat(40)), 'a'.repeat(32));
  assert.equal(R.sanitizeName(' x\u0000y '), 'x y');
});

test('relay protocol: only broadcasts addressed to this device (or "*") from someone else pass', function () {
  assert.equal(R.isForDevice(validPayload({ toDeviceId: 'pc_dev1' }), 'pc_dev1'), true);
  assert.equal(R.isForDevice(validPayload({ toDeviceId: '*' }), 'pc_dev1'), true);
  assert.equal(R.isForDevice(validPayload({ toDeviceId: 'tab_s11' }), 'pc_dev1'), false);
  assert.equal(R.isForDevice(validPayload({ fromDeviceId: 'pc_dev1', toDeviceId: 'pc_dev1' }), 'pc_dev1'), false);
  assert.equal(R.isForDevice(null, 'pc_dev1'), false);
});

test('relay channel: LK account channel relay:v1:<uid> (public first like Relay app, private fallback on same topic)', function () {
  const c = R.channelCandidates(UID);
  assert.deepEqual(c, [
    { name: 'relay:v1:' + UID, private: false },
    { name: 'relay:v1:' + UID, private: true }
  ]);
  assert.equal(R.channelTopic(c[0].name), TOPIC);
  assert.deepEqual(R.channelCandidates(''), []);
  assert.deepEqual(R.channelCandidates('   '), []);
  assert.ok(c.every(function (x) { return x.name.indexOf(UID) >= 0; }), 'channel is scoped to the account uuid');
});

test('presence: state/diff dedupe devices, keep latest meta, drop self, sort by name', function () {
  const state = R.parsePresenceState({
    phone_s26: { metas: [{ name: 'Galaxy S26', platform: 'android', ts: 100, phx_ref: 'r1' }] },
    phone_s26_ref_xyz: { metas: [{ name: 'Galaxy S26', platform: 'android', ts: 200, phx_ref: 'r2' }] },
    tab_s11: { metas: [{ name: 'Tab S11 Ultra', platform: 'tablet', ts: 150 }] },
    pc_dev1: { metas: [{ name: 'Creamy Browser · Windows', platform: 'windows', ts: 120 }] },
    broken: { metas: 'nope' },
    empty: { metas: [] },
    junk: null
  });
  assert.deepEqual(Object.keys(state).sort(), ['pc_dev1', 'phone_s26', 'phone_s26_ref_xyz', 'tab_s11']);
  let list = R.flattenPresence(state, 'pc_dev1');
  assert.deepEqual(list.map(function (d) { return d.deviceId; }), ['phone_s26', 'tab_s11']);
  assert.deepEqual(list.map(function (d) { return d.name; }), ['Galaxy S26', 'Tab S11 Ultra']);
  assert.equal(list[0].ts, 200, 'latest meta wins');
  assert.equal(list[0].isSelf, false);
  assert.equal(list[1].platform, 'tablet');

  /* join diff adds, leave diff removes, malformed joins ignored */
  let after = R.applyPresenceDiff(state, { joins: { mac_pc: { metas: [{ name: 'MacBook', platform: 'mac', ts: 300 }] }, bad: { metas: [] } }, leaves: { tab_s11: { metas: [] } } });
  list = R.flattenPresence(after, 'pc_dev1');
  assert.deepEqual(list.map(function (d) { return d.name; }), ['Galaxy S26', 'MacBook']);
  assert.equal(list[1].platformLabel || R.platformLabel(list[1].platform), 'Mac');

  /* missing meta name falls back to '기기', unknown platform kept lower-case */
  const odd = R.flattenPresence(R.parsePresenceState({ x1: { metas: [{ platform: 'Wear', ts: 1 }] } }), 'pc_dev1');
  assert.equal(odd[0].name, '기기');
  assert.equal(odd[0].platform, 'wear');
  assert.equal(R.platformLabel('android'), 'Android');
  assert.equal(R.platformLabel('tablet'), '태블릿');
  assert.equal(R.platformLabel('windows'), 'Windows PC');
  assert.equal(R.platformLabel(''), '기기');
});

test('client: start joins the LK account channel realtime:relay:v1:<uid> like the Relay app (public join, presence key)', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay();
  env.relay.start();
  await tick(0);
  const ws = env.last();
  assert.equal(ws.url.indexOf('wss://proj.supabase.co/realtime/v1/websocket?apikey=anon-1&vsn=1.0.0'), 0, ws.url);
  ws.open();
  const join = ws.frames('phx_join')[0];
  assert.equal(join.topic, TOPIC);
  assert.equal(join.topic, 'realtime:relay:v1:' + UID, 'same topic as Relay app RealtimeFrames.CHANNEL_PREFIX');
  assert.equal(join.ref, join.join_ref);
  assert.equal(join.payload.access_token, undefined, 'public account join carries no access_token');
  assert.equal(join.payload.config.private, false);
  assert.deepEqual(join.payload.config.broadcast, { ack: false, self: false });
  assert.deepEqual(join.payload.config.presence, { key: 'pc_dev1' });
  assert.equal(env.relay.state().connected, false);
  assert.equal(env.relay.state().status, 'connecting');

  ws.message({ topic: TOPIC, event: 'phx_reply', ref: join.ref, payload: { status: 'ok', response: {} } });
  const st = env.relay.state();
  assert.equal(st.connected, true);
  assert.equal(st.status, 'connected');
  assert.equal(st.channel, 'relay:v1:' + UID);
  assert.equal(st.mode, 'public');
  assert.equal(st.self.deviceId, 'pc_dev1');
  const track = ws.frames('presence')[0];
  assert.ok(track, 'presence track pushed after join');
  assert.deepEqual(track.payload, { type: 'presence', event: 'track', payload: { name: 'Creamy Browser · Windows', platform: 'windows', ts: NOW } });
  assert.equal(track.join_ref, join.ref);
  assert.ok(env.states.some(function (s) { return s.connected === true; }));
});

test('client: presence state/diff updates the online device list; self is excluded', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay();
  env.relay.start();
  const { ws } = await joinOk(env);
  ws.message({ topic: TOPIC, event: 'presence_state', payload: {
    pc_dev1: { metas: [{ name: 'Creamy Browser · Windows', platform: 'windows', ts: NOW }] },
    phone_s26: { metas: [{ name: 'Galaxy S26', platform: 'android', ts: NOW }] }
  } });
  let st = env.relay.state();
  assert.equal(st.devices.length, 1);
  assert.equal(st.devices[0].name, 'Galaxy S26');
  assert.equal(st.devices[0].platformLabel, 'Android');
  ws.message({ topic: TOPIC, event: 'presence_diff', payload: { joins: { tab_s11: { metas: [{ name: 'Tab S11 Ultra', platform: 'tablet', ts: NOW }] } }, leaves: {} } });
  st = env.relay.state();
  assert.deepEqual(st.devices.map(function (d) { return d.name; }), ['Galaxy S26', 'Tab S11 Ultra']);
  ws.message({ topic: TOPIC, event: 'presence_diff', payload: { joins: {}, leaves: { phone_s26: { metas: [] } } } });
  st = env.relay.state();
  assert.deepEqual(st.devices.map(function (d) { return d.name; }), ['Tab S11 Ultra']);
});

test('client: send broadcasts a relay event to the chosen device; bad URL and offline are refused', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay();
  env.relay.start();
  const { ws, join } = await joinOk(env);

  const sent = await env.relay.send({ toDeviceId: 'phone_s26', kind: 'url', url: 'https://www.naver.com/', title: 'NAVER' });
  assert.equal(sent.ok, true);
  assert.equal(sent.toDeviceId, 'phone_s26');
  const frame = ws.frames('broadcast').pop();
  assert.equal(frame.topic, TOPIC);
  assert.equal(frame.join_ref, join.ref);
  assert.equal(frame.payload.type, 'broadcast');
  assert.equal(frame.payload.event, 'relay');
  const p = frame.payload.payload;
  assert.equal(p.v, 1);
  assert.equal(p.app, 'creamy-pc');
  assert.equal(p.fromDeviceId, 'pc_dev1');
  assert.equal(p.fromName, 'Creamy Browser · Windows');
  assert.equal(p.toDeviceId, 'phone_s26');
  assert.equal(p.kind, 'url');
  assert.equal(p.url, 'https://www.naver.com/');
  assert.equal(p.title, 'NAVER');
  assert.equal(p.ts, NOW);
  assert.equal(R.decodeRelay(p).ok, true, 'what we send passes the RelayProtocol validation');

  const count = ws.frames('broadcast').length;
  const bad = await env.relay.send({ toDeviceId: 'phone_s26', kind: 'url', url: 'file:///C:/x.html', title: '홈' });
  assert.equal(bad.ok, false);
  assert.equal(bad.error, 'url:required');
  assert.equal(ws.frames('broadcast').length, count, 'invalid url never leaves the PC');

  /* broadcast all */
  const all = await env.relay.send({ toDeviceId: '', kind: 'url', url: 'https://a.com/', title: 'A' });
  assert.equal(all.ok, true);
  assert.equal(ws.frames('broadcast').pop().payload.payload.toDeviceId, '*');

  /* offline client says so instead of pretending */
  ws.close();
  const off = await env.relay.send({ toDeviceId: 'phone_s26', kind: 'url', url: 'https://a.com/' });
  assert.equal(off.ok, false);
  assert.equal(off.error, 'offline');
  env.relay.stop();
});

test('client: incoming broadcasts reach onReceive once, only when addressed here, deduped by id', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay();
  env.relay.start();
  const { ws } = await joinOk(env);
  function deliver(payload) {
    ws.message({ topic: TOPIC, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: payload } });
  }
  const urlMsg = validPayload({ id: 'in-1', toDeviceId: 'pc_dev1', kind: 'url', url: 'https://news.example/a', title: '뉴스', body: '' });
  deliver(urlMsg);
  deliver(urlMsg);
  assert.equal(env.received.length, 1, 'same id twice → one open');
  assert.equal(env.received[0].url, 'https://news.example/a');
  assert.equal(env.received[0].fromName, 'Galaxy S26');

  deliver(validPayload({ id: 'in-2', toDeviceId: 'tab_s11', url: 'https://other.example/' }));
  assert.equal(env.received.length, 1, 'addressed to another device → ignored');

  deliver(validPayload({ id: 'in-3', fromDeviceId: 'pc_dev1', toDeviceId: 'pc_dev1', url: 'https://self.example/' }));
  assert.equal(env.received.length, 1, 'our own broadcast → ignored');

  deliver(validPayload({ id: 'in-4', toDeviceId: '*', kind: 'text', body: '폰에서 보낸 메모', url: '' }));
  assert.equal(env.received.length, 2);
  assert.equal(env.received[1].kind, 'text');
  assert.equal(env.received[1].body, '폰에서 보낸 메모');

  ws.message({ topic: TOPIC, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: { v: 1, broken: true } } });
  ws.message({ topic: TOPIC, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: 'not-an-object' } });
  assert.equal(env.received.length, 2, 'malformed payloads are dropped');
  env.relay.stop();
});

test('client: a rejected public join falls back to the same account topic in private mode with the access token', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay();
  env.relay.start();
  await tick(0);
  const ws = env.last();
  ws.open();
  const join = ws.frames('phx_join')[0];
  assert.equal(join.payload.config.private, false);
  ws.message({ topic: TOPIC, event: 'phx_reply', ref: join.ref, payload: { status: 'error', reason: 'Unauthorized: you do not have permissions to read from this Channel topic' } });
  const joins = ws.frames('phx_join');
  assert.equal(joins.length, 2, 'second join attempted');
  assert.equal(joins[1].topic, TOPIC);
  assert.equal(joins[1].payload.config.private, true);
  assert.equal(joins[1].payload.access_token, 'tok-1');
  assert.notEqual(joins[1].ref, joins[0].ref);
  assert.equal(env.expired(), 0, 'a plain permission rejection must NOT rotate the refresh token');
  ws.message({ topic: TOPIC, event: 'phx_reply', ref: joins[1].ref, payload: { status: 'ok', response: {} } });
  assert.equal(env.relay.state().connected, true);
  assert.equal(env.relay.state().mode, 'private');
});

test('client: a token-expired join rejection asks the host to refresh the LK token', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay({ reconnectMinMs: 60000 });
  env.relay.start();
  await tick(0);
  const ws = env.last();
  ws.open();
  const join = ws.frames('phx_join')[0];
  ws.message({ topic: TOPIC, event: 'phx_reply', ref: join.ref, payload: { status: 'error', reason: 'JWT expired' } });
  assert.equal(env.expired(), 1);
  assert.equal(env.relay.state().connected, false);
  env.relay.stop();
});

test('client: all join candidates failing leaves an honest error state, never connected', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay({ reconnectMinMs: 60000 });
  env.relay.start();
  await tick(0);
  const ws = env.last();
  ws.open();
  const join = ws.frames('phx_join')[0];
  ws.message({ topic: TOPIC, event: 'phx_reply', ref: join.ref, payload: { status: 'error', reason: 'Unauthorized' } });
  const join2 = ws.frames('phx_join')[1];
  ws.message({ topic: TOPIC, event: 'phx_reply', ref: join2.ref, payload: { status: 'error', reason: 'Unauthorized' } });
  const st = env.relay.state();
  assert.equal(st.connected, false);
  assert.equal(st.status, 'error');
  assert.equal(st.error, 'Unauthorized');
  assert.equal(ws.closed, true);
  env.relay.stop();
});

test('client: dropped socket turns offline and reconnects with a fresh auth', async function () {
  FakeWebSocket.instances = [];
  let authCalls = 0;
  const env = makeRelay();
  const relay = R.createRelay({
    WebSocketImpl: FakeWebSocket, supabaseUrl: 'https://proj.supabase.co', supabaseAnonKey: 'anon-1',
    getAuth: async function () { authCalls++; return { userId: UID, token: 'tok-' + authCalls }; },
    getDevice: function () { return { deviceId: 'pc_dev1', deviceName: 'Windows PC' }; },
    onState: function () {}, now: function () { return NOW; },
    heartbeatMs: 60000, presenceTrackMs: 60000, joinTimeoutMs: 80, reconnectMinMs: 5, reconnectMaxMs: 20
  });
  relay.start();
  await tick(0);
  const ws1 = env.last();
  ws1.open();
  const join1 = ws1.frames('phx_join')[0];
  assert.equal(join1.payload.config.private, false);
  ws1.message({ topic: TOPIC, event: 'phx_reply', ref: join1.ref, payload: { status: 'ok', response: {} } });
  assert.equal(relay.state().connected, true);

  /* server drops the connection */
  ws1.close();
  assert.equal(relay.state().connected, false);
  assert.equal(relay.state().status, 'offline');
  await tick(40);
  assert.equal(FakeWebSocket.instances.length, 2, 'reconnected on a new socket');
  const ws2 = env.last();
  assert.equal(authCalls, 2, 'getAuth asked again for a fresh token');
  ws2.open();
  const join2 = ws2.frames('phx_join')[0];
  assert.equal(join2.topic, TOPIC);
  assert.equal(join2.payload.config.private, false);
  ws2.message({ topic: TOPIC, event: 'phx_reply', ref: join2.ref, payload: { status: 'ok', response: {} } });
  assert.equal(relay.state().connected, true);
  relay.stop();
});

test('client: heartbeat keeps the socket alive and a missing reply triggers a reconnect', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay({ heartbeatMs: 40, reconnectMinMs: 100000 });
  env.relay.start();
  const { ws } = await joinOk(env);
  await tick(50);
  const beats = ws.frames('heartbeat');
  assert.ok(beats.length >= 1, 'heartbeat frame sent');
  assert.equal(beats[0].topic, 'phoenix');
  /* answer the heartbeat: connection stays up */
  ws.message({ topic: 'phoenix', event: 'phx_reply', ref: beats[0].ref, payload: { status: 'ok', response: {} } });
  assert.equal(env.relay.state().connected, true);
  /* now stop answering → next heartbeat sees no reply and drops the socket */
  await tick(110);
  assert.equal(ws.closed, true, 'dead socket closed after unanswered heartbeat');
  assert.equal(env.relay.state().connected, false);
  env.relay.stop();
});

test('client: syncChanged follows login/logout state', async function () {
  FakeWebSocket.instances = [];
  const env = makeRelay();
  env.relay.start();
  const { ws } = await joinOk(env);
  assert.equal(env.relay.state().connected, true);
  /* same token → no reconnect */
  await env.relay.syncChanged();
  assert.equal(FakeWebSocket.instances.length, 1);
  /* logout */
  env.setAuth(null);
  await env.relay.syncChanged();
  assert.equal(env.relay.state().status, 'signedout');
  assert.equal(env.relay.state().connected, false);
  assert.equal(env.relay.state().signedIn, false);
  assert.equal(ws.closed, true);
  assert.equal((await env.relay.send({ toDeviceId: 'phone_s26', kind: 'url', url: 'https://a.com/' })).error, 'not-linked');
  /* login again → new socket, fresh join */
  env.setAuth({ userId: UID, token: 'tok-9' });
  await env.relay.syncChanged();
  assert.equal(FakeWebSocket.instances.length, 2);
  const ws2 = env.last();
  ws2.open();
  const join = ws2.frames('phx_join')[0];
  assert.equal(join.topic, TOPIC);
  ws2.message({ topic: TOPIC, event: 'phx_reply', ref: join.ref, payload: { status: 'ok', response: {} } });
  assert.equal(env.relay.state().connected, true);
  env.relay.stop();
});

test('client: disabled relay never opens a socket; missing WebSocket reports an honest error', async function () {
  FakeWebSocket.instances = [];
  const off = makeRelay({ enabled: false });
  await off.relay.syncChanged();
  assert.equal(off.relay.state().status, 'disabled');
  assert.equal(FakeWebSocket.instances.length, 0);
  assert.equal((await off.relay.send({ toDeviceId: 'x', kind: 'url', url: 'https://a.com/' })).error, 'disabled');

  const none = makeRelay({ enabled: true });
  /* Node 22 has a global WebSocket, so force the no-implementation branch explicitly */
  const original = global.WebSocket;
  try {
    delete global.WebSocket;
    const relayNoWs = R.createRelay({ supabaseUrl: 'https://a.supabase.co', supabaseAnonKey: 'k', getAuth: async function () { return { userId: UID, token: 't' }; }, getDevice: function () { return { deviceId: 'pc', deviceName: 'pc' }; } });
    await relayNoWs.syncChanged();
    assert.equal(relayNoWs.state().status, 'error');
    assert.equal(relayNoWs.state().error, 'no-websocket');
  } finally {
    if (original) global.WebSocket = original;
  }
});
