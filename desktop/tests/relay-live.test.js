'use strict';
/* Relay 실전송 경로 검증 — 진짜 WebSocket(내장 WebSocket) ↔ 작은 Phoenix 서버.
   relay.js 의 실제 소켓 전송과, main.js 의 LK 세션 → Relay 연결 → 렌더러/클립보드 배선을 확인한다. */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');
const R = require('../relay');
const { tmpDir, seedStore } = require('./helpers/mock-server');

function wsFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  let header;
  if (payload.length < 126) {
    header = Buffer.from([0x81, payload.length]);
  } else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81; header[1] = 126; header.writeUInt16BE(payload.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81; header[1] = 127; header.writeBigUInt64BE(BigInt(payload.length), 2);
  }
  return Buffer.concat([header, payload]);
}

/* Supabase Realtime 이 실제로 거는 것과 같은 WebSocket 핸드셰이크 + Phoenix 최소 응답. */
function createWsServer() {
  const frames = [];
  let sock = null;
  const server = http.createServer(function (req, res) { res.writeHead(404); res.end(); });
  function send(obj) {
    if (!sock) return false;
    try { sock.write(wsFrame(JSON.stringify(obj))); return true; } catch (e) { return false; }
  }
  server.on('upgrade', function (req, socket) {
    const key = req.headers['sec-websocket-key'];
    const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    sock = socket;
    server.emit('ws-socket', socket, req);
    let buf = Buffer.alloc(0);
    socket.on('data', function (chunk) {
      buf = Buffer.concat([buf, chunk]);
      for (;;) {
        if (buf.length < 2) break;
        const opcode = buf[0] & 0x0f;
        const masked = (buf[1] & 0x80) !== 0;
        let len = buf[1] & 0x7f;
        let off = 2;
        if (len === 126) { if (buf.length < 4) break; len = buf.readUInt16BE(2); off = 4; }
        else if (len === 127) { if (buf.length < 10) break; len = Number(buf.readBigUInt64BE(2)); off = 10; }
        const maskOff = off;
        if (masked) off += 4;
        if (buf.length < off + len) break;
        const data = Buffer.from(buf.slice(off, off + len));
        if (masked) for (let i = 0; i < len; i++) data[i] ^= buf[maskOff + (i % 4)];
        buf = buf.slice(off + len);
        if (opcode === 0x8) { try { socket.end(); } catch (e) { /* ignore */ } continue; }
        if (opcode === 0x9) { try { socket.write(Buffer.concat([Buffer.from([0x8a, data.length]), data])); } catch (e) { /* ignore */ } continue; }
        if (opcode !== 0x1) continue;
        let msg = null;
        try { msg = JSON.parse(data.toString('utf8')); } catch (e) { continue; }
        frames.push(msg);
        server.emit('frame', msg);
        if (msg.event === 'phx_join') send({ topic: msg.topic, event: 'phx_reply', ref: msg.ref, payload: { status: 'ok', response: {} } });
        else if (msg.event === 'heartbeat') send({ topic: 'phoenix', event: 'phx_reply', ref: msg.ref, payload: { status: 'ok', response: {} } });
      }
    });
    socket.on('close', function () { if (sock === socket) sock = null; });
    socket.on('error', function () { /* ignore */ });
  });
  return {
    frames: frames,
    send: send,
    listen: function () { return new Promise(function (resolve) { server.listen(0, '127.0.0.1', function () { resolve(server.address().port); }); }); },
    close: function () { return new Promise(function (resolve) { try { if (sock) sock.destroy(); } catch (e) { /* ignore */ } server.close(function () { resolve(); }); }); }
  };
}

async function waitFor(fn, timeoutMs, label) {
  const end = Date.now() + (timeoutMs || 4000);
  for (;;) {
    let ok = false;
    try { ok = !!(await fn()); } catch (e) { ok = false; }
    if (ok) return true;
    if (Date.now() > end) throw new Error('waitFor timeout: ' + (label || fn.toString()));
    await new Promise(function (r) { setTimeout(r, 20); });
  }
}

test('relay live transport: real WebSocket joins realtime:relay:v1:<uid>, tracks presence, receives and sends broadcasts', async function (t) {
  assert.equal(typeof WebSocket, 'function', 'Node 22 내장 WebSocket 이 있다');
  const ws = createWsServer();
  const port = await ws.listen();
  t.after(function () { return ws.close(); });
  const states = [];
  const received = [];
  const relay = R.createRelay({
    supabaseUrl: 'http://127.0.0.1:' + port,
    supabaseAnonKey: 'anon-live',
    getAuth: async function () { return { userId: 'u-live', token: 'jwt-token' }; },
    getDevice: function () { return { deviceId: 'pc_live1', deviceName: 'Creamy Browser · Windows' }; },
    onState: function (s) { states.push(s); },
    onReceive: function (p) { received.push(p); },
    heartbeatMs: 60000, presenceTrackMs: 60000, reconnectMinMs: 100
  });
  relay.start();

  await waitFor(function () { return ws.frames.find(function (f) { return f.event === 'presence'; }); }, 4000, 'presence track');
  const join = ws.frames.find(function (f) { return f.event === 'phx_join'; });
  assert.equal(join.topic, 'realtime:relay:v1:u-live');
  assert.equal(join.payload.config.private, false);
  assert.equal(join.payload.config.presence.key, 'pc_live1');
  await waitFor(function () { return relay.state().connected; }, 2000, 'connected');
  const track = ws.frames.find(function (f) { return f.event === 'presence'; });
  assert.equal(track.payload.type, 'presence');
  assert.equal(track.payload.event, 'track');
  assert.equal(track.payload.payload.name, 'Creamy Browser · Windows');
  assert.equal(track.payload.payload.platform, 'windows');
  assert.ok(track.payload.payload.ts > 0);

  ws.send({ topic: join.topic, event: 'presence_state', payload: {
    pc_live1: { metas: [{ name: 'Creamy Browser · Windows', platform: 'windows', ts: Date.now() }] },
    phone_s26: { metas: [{ name: 'Galaxy S26', platform: 'android', ts: Date.now() }] },
    tab_s11: { metas: [{ name: 'Tab S11 Ultra', platform: 'tablet', ts: Date.now() }] }
  } });
  await waitFor(function () { return relay.state().devices.length === 2; }, 2000, 'devices');
  assert.deepEqual(relay.state().devices.map(function (d) { return d.name; }), ['Galaxy S26', 'Tab S11 Ultra']);
  assert.deepEqual(relay.state().devices.map(function (d) { return d.platformLabel; }), ['Android', '태블릿']);

  const res = await relay.send({ toDeviceId: 'phone_s26', kind: 'url', url: 'https://github.com/helpaboutflux-cpu', title: 'GitHub' });
  assert.equal(res.ok, true);
  await waitFor(function () { return ws.frames.find(function (f) { return f.event === 'broadcast'; }); }, 2000, 'broadcast frame');
  const bc = ws.frames.find(function (f) { return f.event === 'broadcast'; });
  assert.equal(bc.topic, join.topic);
  assert.equal(bc.payload.type, 'broadcast');
  assert.equal(bc.payload.event, 'relay');
  const dec = R.decodeRelay(bc.payload.payload);
  assert.equal(dec.ok, true);
  assert.equal(dec.payload.app, 'creamy-pc');
  assert.equal(dec.payload.toDeviceId, 'phone_s26');
  assert.equal(dec.payload.url, 'https://github.com/helpaboutflux-cpu');

  ws.send({ topic: join.topic, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: {
    v: 1, id: 'live-1', fromDeviceId: 'phone_s26', fromName: 'Galaxy S26', toDeviceId: '*',
    kind: 'url', title: '네이버', body: '', url: 'https://www.naver.com/', app: 'relay-android', ts: Date.now()
  } } });
  await waitFor(function () { return received.length === 1; }, 2000, 'received');
  assert.equal(received[0].url, 'https://www.naver.com/');
  assert.equal(received[0].fromName, 'Galaxy S26');
  relay.stop();
});

test('main.js with Relay enabled: LK session connects over real WebSocket; received URL → renderer open, text → clipboard; relay:send goes out', async function (t) {
  const ws = createWsServer();
  const port = await ws.listen();
  t.after(function () { return ws.close(); });
  const dir = tmpDir('creamy-relay-live-');
  t.after(function () { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* ignore */ } });
  seedStore(dir, {
    lkSession: { access_token: 'access-live', refresh_token: 'refresh-live', expires_at: Date.now() + 30 * 60 * 1000, user_id: 'u-123' }
  });
  process.env.CB_TEST_USERDATA = dir;
  process.env.CB_VERSION = require('../package.json').version;
  process.env.CREAMY_SUPABASE_URL = 'http://127.0.0.1:' + port;
  process.env.CREAMY_SUPABASE_ANON_KEY = 'test-anon';
  process.env.CREAMY_DRIVE_API_BASE = 'http://127.0.0.1:' + port;
  process.env.CREAMY_AUTO_REFRESH = '0';
  process.env.CREAMY_INBOX_POLL = '0';
  process.env.CREAMY_RELAY = '1';

  const STUB = path.join(__dirname, 'helpers', 'electron-stub.js');
  const origResolve = Module._resolveFilename;
  Module._resolveFilename = function (request) {
    if (request === 'electron') return STUB;
    return origResolve.apply(this, arguments);
  };
  const electron = require(STUB);
  require('../main.js');
  const handlers = electron.ipcMain.handlers;
  function call(channel) {
    const args = Array.prototype.slice.call(arguments, 1);
    return Promise.resolve(handlers[channel]({ sender: null }, ...args));
  }

  await waitFor(function () { return ws.frames.find(function (f) { return f.event === 'phx_join'; }); }, 4000, 'main relay join');
  const join = ws.frames.find(function (f) { return f.event === 'phx_join'; });
  assert.equal(join.topic, 'realtime:relay:v1:u-123', 'seeded LK user id drives the account topic');
  assert.equal(join.payload.config.private, false);
  assert.equal(join.payload.config.presence.key, 'pc_testdevice01', 'main uses sync.device() identity');
  await waitFor(async function () { return (await call('relay:get-state')).connected === true; }, 2000, 'relay state connected');
  const st = await call('relay:get-state');
  assert.equal(st.channel, 'relay:v1:u-123');
  assert.equal(st.self.deviceId, 'pc_testdevice01');
  assert.equal(st.enabled, true);

  ws.send({ topic: join.topic, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: {
    v: 1, id: 'm1', fromDeviceId: 'phone_s26', fromName: 'Galaxy S26', toDeviceId: 'pc_testdevice01',
    kind: 'url', title: '네이버', body: '', url: 'https://www.naver.com/', app: 'relay-android', ts: Date.now()
  } } });
  await waitFor(function () { return electron.__sent.some(function (e) { return e[0] === 'relay:receive' && e[1] && e[1].action === 'open'; }); }, 3000, 'relay:receive open');
  const openEv = electron.__sent.find(function (e) { return e[0] === 'relay:receive' && e[1] && e[1].action === 'open'; });
  assert.equal(openEv[1].payload.url, 'https://www.naver.com/');
  assert.equal(openEv[1].payload.title, '네이버');

  ws.send({ topic: join.topic, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: {
    v: 1, id: 'm2', fromDeviceId: 'phone_s26', fromName: 'Galaxy S26', toDeviceId: '*',
    kind: 'text', title: '', body: '폰에서 보낸 메모', url: '', app: 'relay-android', ts: Date.now()
  } } });
  await waitFor(function () { return electron.__sent.some(function (e) { return e[0] === 'relay:receive' && e[1] && e[1].action === 'copied'; }); }, 3000, 'relay:receive copied');
  assert.equal(electron.__calls.clipboard, '폰에서 보낸 메모', 'text payload is copied to the clipboard');

  ws.send({ topic: join.topic, event: 'broadcast', payload: { type: 'broadcast', event: 'relay', payload: {
    v: 1, id: 'm3', fromDeviceId: 'phone_s26', fromName: 'Galaxy S26', toDeviceId: 'pc_testdevice01',
    kind: 'file_meta', title: '사진.jpg', body: '', url: 'http://192.168.0.5:8080/f', app: 'relay-android', ts: Date.now()
  } } });
  await waitFor(function () { return electron.__sent.some(function (e) { return e[0] === 'relay:receive' && e[1] && e[1].action === 'unsupported'; }); }, 3000, 'relay:receive unsupported');

  const sent = await call('relay:send', { toDeviceId: 'phone_s26', kind: 'url', url: 'https://example.com/p', title: '예시' });
  assert.equal(sent.ok, true);
  await waitFor(function () {
    return ws.frames.some(function (f) { return f.event === 'broadcast' && f.payload.payload && f.payload.payload.url === 'https://example.com/p'; });
  }, 2000, 'outgoing broadcast frame');
  const out = ws.frames.find(function (f) { return f.event === 'broadcast'; }).payload.payload;
  assert.equal(out.app, 'creamy-pc');
  assert.equal(out.fromDeviceId, 'pc_testdevice01');
  assert.equal(out.fromName, 'Creamy Browser · Windows');
  assert.equal(out.toDeviceId, 'phone_s26');

  /* 무효 주소는 소켓으로 나가지 않는다 */
  const count = ws.frames.filter(function (f) { return f.event === 'broadcast'; }).length;
  const bad = await call('relay:send', { toDeviceId: 'phone_s26', kind: 'url', url: 'file:///C:/x', title: 'X' });
  assert.equal(bad.ok, false);
  assert.equal(ws.frames.filter(function (f) { return f.event === 'broadcast'; }).length, count);

  /* 로그아웃하면 소켓이 닫히고 상태가 signedout 으로 바뀐다 */
  await call('sync:logout');
  await waitFor(async function () { return (await call('relay:get-state')).status === 'signedout'; }, 3000, 'signedout after logout');
});
