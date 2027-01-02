'use strict';
/* main.js 를 Electron 스텁으로 헤드리스 실행해 v1.3.2 동기화 IPC 배선을 확인한다. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { createMockServer, tmpDir, seedStore, readStore } = require('./helpers/mock-server');

const STUB = path.join(__dirname, 'helpers', 'electron-stub.js');

test('main.js: sync IPC wiring (state · run via LK · pairing · send-to-device · consume)', async function (t) {
  const mock = createMockServer();
  const base = await mock.start();
  const dir = tmpDir('creamy-main-');
  t.after(async function () {
    await mock.stop();
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  });

  const session = mock.issueSession();
  seedStore(dir, {
    lkSession: {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: Date.now() + 30 * 60 * 1000,
      user_id: 'u-123'
    },
    gdriveToken: { access_token: 'drive-old', expires_at: Date.now() - 1000 }
  });

  process.env.CB_TEST_USERDATA = dir;
  process.env.CB_VERSION = require('../package.json').version;
  process.env.CREAMY_SUPABASE_URL = base;
  process.env.CREAMY_SUPABASE_ANON_KEY = 'test-anon-key';
  process.env.CREAMY_DRIVE_API_BASE = base;
  process.env.CREAMY_AUTO_REFRESH = '0';
  process.env.CREAMY_INBOX_POLL = '0';
  process.env.CREAMY_RELAY = '0';

  const origResolve = Module._resolveFilename;
  Module._resolveFilename = function (request) {
    if (request === 'electron') return STUB;
    return origResolve.apply(this, arguments);
  };
  const electron = require(STUB);
  require('../main.js');
  await new Promise(function (r) { setTimeout(r, 30); });

  const handlers = electron.ipcMain.handlers;
  function call(channel) {
    const args = Array.prototype.slice.call(arguments, 1);
    const fn = handlers[channel];
    assert.equal(typeof fn, 'function', 'missing IPC handler: ' + channel);
    return Promise.resolve(fn({ sender: null }, ...args));
  }

  /* v1.3.2 새 IPC */
  for (const ch of ['sync:send-to-device', 'sync:consume-inbox', 'sync:poll-inbox', 'sync:regenerate-pair']) {
    assert.equal(typeof handlers[ch], 'function', 'v1.3.2 IPC missing: ' + ch);
  }
  assert.equal(handlers['sync:open-auth-external'], undefined, 'v1.3.1 에서 지운 외부 브라우저 경로는 다시 생기지 않는다');
  assert.equal(require('../package.json').version, '1.4.0');
  for (const ch of ['relay:get-state', 'relay:send', 'relay:refresh']) {
    assert.equal(typeof handlers[ch], 'function', 'v1.4.0 Relay IPC missing: ' + ch);
  }
  const relayState = await call('relay:get-state');
  assert.equal(relayState.enabled, false, 'CREAMY_RELAY=0 이면 소켓을 열지 않고 꺼진 상태를 알린다');
  assert.equal(relayState.connected, false);
  assert.equal((await call('relay:send', { toDeviceId: 'phone', kind: 'url', url: 'https://a.com/' })).ok, false);

  const st = await call('sync:get-state');
  assert.equal(st.linked, true);
  assert.equal(st.lkExpired, false);
  assert.equal(st.drive.connected, false);
  assert.equal(st.drive.expired, true, 'Drive 토큰 만료');
  assert.equal(st.drive.reconnectNeeded, true);
  assert.ok(st.pairing && /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(st.pairing.code));
  assert.ok(Array.isArray(st.devices));
  assert.ok(Array.isArray(st.otherTabs));

  const regen = await call('sync:regenerate-pair');
  assert.equal(regen.ok, true);
  assert.notEqual(regen.pairing.code, st.pairing.code);
  assert.equal(mock.state.rows.get('creamy:pair').value.code, regen.pairing.code);

  const pair = await call('sync:get-pair-payload', false);
  assert.equal(pair.ok, true);
  assert.ok(pair.payload.indexOf('creamy-pair:#access_token=') === 0, String(pair.payload).slice(0, 50));
  assert.ok(pair.payload.indexOf('&refresh_token=') > 0);

  const sent = await call('sync:send-to-device', { url: 'https://frompc.example/a', title: 'PC 탭' });
  assert.equal(sent.ok, true);
  assert.equal(sent.item.url, 'https://frompc.example/a');

  const poll = await call('sync:poll-inbox');
  assert.equal(poll.ok, true);
  assert.equal(poll.items.length, 0, '이 PC 가 보낸 항목은 받지 않는다');

  const consumed = await call('sync:consume-inbox', 'no-such-item');
  assert.equal(consumed.ok, true);
  assert.equal(consumed.found, false);

  /* Drive 가 만료돼도 LK 동기화는 성공한다 — 예전에는 버튼이 잠기고 실패했다. */
  const res = await call('sync:run', {
    bookmarks: [{ id: 1, title: 'PC bookmark', url: 'https://pc.example/' }],
    history: [{ url: 'https://pc.example/', title: 'PC bookmark', time: Date.now() }],
    bag: [{ id: 7, title: 'PC bag', url: 'https://bag.example/', excerpt: 'ex', date: Date.now() }],
    tabs: [{ url: 'https://pc.example/', title: 'PC bookmark', active: true }],
    settings: { themePreset: 'default', themeMode: 'dark', accent: '', searchEngine: 'google', translateTarget: 'ko', adblockEnabled: true }
  });
  assert.equal(res.ok, true);
  assert.equal(res.lkSynced, true);
  assert.equal(res.driveBackup, false);
  assert.equal(res.driveSkipped, 'drive-expired');
  assert.equal(res.bookmarks.length, 1);
  assert.equal(mock.state.rows.get('creamy:sync').value.bookmarks.length, 1);
  assert.equal(mock.state.rows.get('creamy:bag').value.bag.length, 1);
  assert.equal(mock.state.rows.get('creamy:tabs').value.devices[readStore(dir).deviceId].tabs.length, 1);

  const st2 = await call('sync:get-state');
  assert.ok(st2.lastSyncAt > 0);
  assert.equal(st2.lastSync.lk, true);
  assert.equal(st2.lastSync.drive, false);
  assert.equal(st2.lastError, '');
  assert.ok(electron.__sent.some(function (e) { return e[0] === 'sync:updated'; }), 'sync:updated 이벤트');
});
