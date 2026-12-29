'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { createSync, KEYS } = require('../sync');
const { createMockServer, tmpDir, seedStore, readStore } = require('./helpers/mock-server');

const MIN = 60 * 1000;

async function setup(t, opts) {
  opts = opts || {};
  const mock = createMockServer();
  const base = await mock.start();
  const dir = tmpDir('creamy-sync-');
  t.after(async function () {
    await mock.stop();
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  });
  const session = mock.issueSession();
  const lkSession = Object.assign({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: Date.now() + 30 * MIN,
    user_id: 'u-123'
  }, opts.session || {});
  seedStore(dir, Object.assign({ lkSession: lkSession }, opts.seed || {}));
  const sync = createSync({
    userDataPath: function () { return dir; },
    supabaseUrl: base,
    supabaseAnonKey: 'test-anon-key',
    apiBase: base,
    autoRefresh: opts.autoRefresh === true,
    onInbox: opts.onInbox
  });
  sync.load();
  return { mock: mock, dir: dir, sync: sync, base: base, session: session };
}

test('load: generates device id and pairing code, migrates expires_at from JWT', function () {
  const dir = tmpDir('creamy-load-');
  const payload = Buffer.from(JSON.stringify({ exp: 1900000000 })).toString('base64url');
  const jwt = 'x.' + payload + '.y';
  fs.writeFileSync(path.join(dir, 'creamy-sync.json'), JSON.stringify({
    lkUser: { id: 'u-123', email: 'tester@example.com', name: 'Tester' },
    lkSession: { access_token: jwt, refresh_token: 'rt-x', expires_at: 0, user_id: 'u-123' }
  }));
  const sync = createSync({ userDataPath: function () { return dir; }, autoRefresh: false });
  sync.load();
  const saved = readStore(dir);
  assert.equal(saved.lkSession.expires_at, 1900000000 * 1000);
  assert.match(saved.deviceId, /^pc_[a-z0-9]{12}$/);
  assert.match(saved.pairCode, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const st = sync.state();
  assert.equal(st.pairing.code, saved.pairCode);
  assert.equal(st.linked, true);
  assert.equal(st.lkExpired, false);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('refresh: renews 5 minutes before expiry and persists rotated access/refresh tokens', async function (t) {
  const { mock, dir, sync, session } = await setup(t, { session: { expires_at: Date.now() + 4 * MIN } });
  mock.state.refreshCount = 0;

  const res = await sync.run({ bookmarks: [{ id: 1, title: 'A', url: 'https://a.example/' }], history: [] });
  assert.equal(res.ok, true);
  assert.equal(res.lkSynced, true);
  assert.equal(mock.state.refreshCount, 1, '만료 5분 전이면 한 번 갱신한다');
  const saved = readStore(dir);
  assert.notEqual(saved.lkSession.access_token, session.access_token);
  assert.notEqual(saved.lkSession.refresh_token, session.refresh_token, '회전된 refresh_token 을 저장한다');
  assert.ok(saved.lkSession.expires_at > Date.now() + 50 * MIN);
  assert.equal(sync.state().lkExpired, false);
  assert.equal(saved.lkExpired, false);
});

test('refresh: fresh token does not call refresh endpoint', async function (t) {
  const { mock, sync } = await setup(t);
  mock.state.refreshCount = 0;
  const res = await sync.run({ bookmarks: [{ id: 1, title: 'A', url: 'https://a.example/' }], history: [] });
  assert.equal(res.ok, true);
  assert.equal(mock.state.refreshCount, 0);
});

test('refresh on 401: single-flight — concurrent 401s trigger exactly one refresh', async function (t) {
  const { mock, dir, sync } = await setup(t);
  mock.state.force401 = 3; /* 동시에 보내는 요청 3개가 모두 401 을 받는다 */
  mock.state.refreshCount = 0;
  const results = await Promise.all([
    sync.pollInbox(),
    sync.sendToDevice({ url: 'https://sent.example/path', title: 'Sent page' }),
    sync.pollInbox()
  ]);
  assert.equal(mock.state.refreshCount, 1, '동시 401 이어도 refresh 는 한 번만');
  assert.equal(results[1].ok, true, '401 뒤 재시도로 보내기 성공: ' + JSON.stringify(results[1]));
  assert.equal(results[0].ok, true);
  assert.equal(results[2].ok, true);
  const saved = readStore(dir);
  assert.ok(saved.lkSession.expires_at > Date.now() + 50 * MIN);
  const inbox = mock.state.rows.get(KEYS.inbox);
  assert.ok(inbox, '보낸 항목이 저장됐다');
  assert.equal(inbox.value.items.length, 1);
});

test('refresh failure (invalid_grant) marks session expired and does not write cloud', async function (t) {
  const { mock, dir, sync } = await setup(t, { session: { expires_at: Date.now() - 1000 } });
  void dir;
  mock.state.refreshFail = 'invalid_grant';
  const res = await sync.run({ bookmarks: [{ id: 1, title: 'A', url: 'https://a.example/' }], history: [] });
  assert.equal(res.ok, false);
  assert.equal(res.error, 'lk-expired');
  assert.equal(sync.state().lkExpired, true);
  assert.equal(mock.state.rows.size, 0, '갱신 실패 시 클라우드에 아무것도 쓰지 않는다');
  assert.equal(res.bookmarks.length, 1, '로컬 데이터는 그대로 돌려준다');
});

test('LK primary sync: merges and pushes all creamy:* rows while Drive is expired', async function (t) {
  const now = Date.now();
  const { mock, sync } = await setup(t, {
    seed: { gdriveToken: { access_token: 'drive-old', expires_at: now - 1000 } }
  });
  mock.state.rows.set(KEYS.sync, {
    user_id: 'u-123', key: KEYS.sync, updated_at: now - 5000,
    value: {
      app: 'creamy-browser', schema: 1, origin: 'creamy-browser-android', updatedAt: now - 5000,
      bookmarks: [{ id: 11, title: 'Remote bm', url: 'https://remote.example/', folder: '기본' }],
      history: [{ url: 'https://remote-hist.example/', title: 'Remote history', time: now - 9000 }]
    }
  });
  mock.state.rows.set(KEYS.bag, {
    user_id: 'u-123', key: KEYS.bag, updated_at: now - 5000,
    value: { bag: [{ id: 'm1', type: 'text', content: 'remote bag item', timestamp: now - 8000 }], updatedAt: now - 5000, deviceId: 'mob1' }
  });
  mock.state.rows.set(KEYS.tabs, {
    user_id: 'u-123', key: KEYS.tabs, updated_at: now - 5000,
    value: {
      devices: { mob1: { deviceId: 'mob1', name: 'Creamy Android · Galaxy', platform: 'android', app: 'creamy-browser-android', updatedAt: now - 4000, tabs: [{ url: 'https://m.example/', title: 'Mobile tab' }] } },
      updatedAt: now - 4000
    }
  });
  mock.state.rows.set(KEYS.settings, {
    user_id: 'u-123', key: KEYS.settings, updated_at: now - 3000,
    value: { theme: 'theme-pink-light', customAccent: '', customDark: false, translateLang: 'en', adBlock: false, updatedAt: now - 3000, deviceId: 'mob1', origin: 'creamy-browser-android' }
  });

  const res = await sync.run({
    bookmarks: [{ id: 1, title: 'Local bm', url: 'https://local.example/', folder: '기본' }],
    history: [{ url: 'https://local-hist.example/', title: 'Local history', time: now - 1000 }],
    bag: [{ id: 100, title: 'Local bag', url: 'https://bag.example/', excerpt: 'ex', date: now - 100 }],
    tabs: [{ url: 'https://pc.example/', title: 'PC tab', active: true }, { url: 'file:///app/renderer/start_page.html', title: 'start' }],
    settings: { themePreset: 'default', themeMode: 'dark', accent: '', searchEngine: 'google', translateTarget: 'ko', adblockEnabled: true }
  });

  assert.equal(res.ok, true);
  assert.equal(res.lkSynced, true);
  assert.equal(res.driveBackup, false);
  assert.equal(res.driveSkipped, 'drive-expired', 'Drive 만료는 실패가 아니라 건너뜀');
  assert.equal(mock.state.driveCalls.length, 0, '만료된 Drive 토큰으로는 호출하지 않는다');

  /* 결과 병합 */
  assert.equal(res.bookmarks.length, 2);
  assert.ok(res.bookmarks.some(function (b) { return b.url === 'https://remote.example/'; }));
  assert.equal(res.history.length, 2);
  assert.equal(res.historyPulled, 1);
  assert.equal(res.bag.length, 2);
  assert.equal(res.bagPulled, 1);
  const localBag = res.bag.find(function (b) { return b.id === 100; });
  assert.ok(localBag.timestamp > 0 && localBag.date > 0, 'PC Bag 항목에 timestamp 를 채워 모바일이 시각을 읽게 한다');
  assert.equal(res.settings.themeMode, 'light', '모바일이 더 최신이면 모바일 설정을 따른다');
  assert.equal(res.settings.themePreset, 'pink');
  assert.equal(res.settings.translateTarget, 'en');
  assert.equal(res.settings.adblockEnabled, false);
  assert.equal(res.settingsPulled, 4);
  assert.equal(res.devices.length, 2);
  assert.equal(res.devices[0].thisPc, true);
  assert.ok(res.devices.some(function (d) { return d.deviceId === 'mob1' && d.tabCount === 1; }));
  assert.equal(res.otherTabs.length, 1);
  assert.equal(res.otherTabs[0].name, 'Creamy Android · Galaxy');

  /* 서버 행 */
  const syncRow = mock.state.rows.get(KEYS.sync).value;
  assert.equal(syncRow.bookmarks.length, 2);
  assert.equal(syncRow.history.length, 2);
  assert.equal(syncRow.origin, 'creamy-browser-pc');
  const bagRow = mock.state.rows.get(KEYS.bag).value;
  assert.equal(bagRow.bag.length, 2, '모바일 v2.5.0 이 읽는 bag 키로 쓴다');
  assert.equal(bagRow.items, undefined);
  const tabsRow = mock.state.rows.get(KEYS.tabs).value;
  assert.ok(tabsRow.devices.pc_testdevice01, '이 PC 기기 항목');
  assert.ok(tabsRow.devices.mob1, '다른 기기 항목 보존');
  assert.equal(tabsRow.devices.pc_testdevice01.tabs.length, 1, 'file:// 내부 탭은 올리지 않는다');
  assert.equal(tabsRow.devices.pc_testdevice01.tabs[0].url, 'https://pc.example/');
  /* 원격(모바일)이 더 최신인 설정은 받아오기만 하고 덮어쓰지 않는다 */
  const setRow = mock.state.rows.get(KEYS.settings).value;
  assert.equal(setRow.theme, 'theme-pink-light');
  assert.equal(setRow.deviceId, 'mob1');
  const pairRow = mock.state.rows.get(KEYS.pair).value;
  assert.equal(pairRow.code, sync.state().pairing.code);
  assert.equal(pairRow.deviceId, 'pc_testdevice01');
  assert.equal(mock.state.rows.has(KEYS.pass), false, '금고 동기화가 꺼져 있으면 creamy:pass 를 만들지 않는다');
});

test('empty local data never overwrites cloud data', async function (t) {
  const now = Date.now();
  const { mock, sync } = await setup(t);
  mock.state.rows.set(KEYS.sync, {
    user_id: 'u-123', key: KEYS.sync, updated_at: now - 1000,
    value: { bookmarks: [{ id: 1, title: 'Keep me', url: 'https://keep.example/' }], history: [{ url: 'https://keep.example/', title: 'Keep', time: now - 500 }] }
  });
  mock.state.rows.set(KEYS.bag, {
    user_id: 'u-123', key: KEYS.bag, updated_at: now - 1000,
    value: { bag: [{ id: 'keep-bag', title: 'Keep bag', url: 'https://bagkeep.example/', timestamp: now - 500 }], updatedAt: now - 1000 }
  });

  const res = await sync.run({ bookmarks: [], history: [], bag: [], tabs: [], settings: {} });
  assert.equal(res.ok, true);
  assert.equal(res.bookmarks.length, 1, '빈 로컬은 원격을 당겨 온다');
  assert.equal(res.bag.length, 1);
  assert.equal(res.bookmarks[0].url, 'https://keep.example/');
  const syncRow = mock.state.rows.get(KEYS.sync).value;
  assert.equal(syncRow.bookmarks.length, 1, '클라우드가 빈 값으로 덮이지 않는다');
  assert.equal(syncRow.history.length, 1);
  assert.equal(mock.state.rows.get(KEYS.bag).value.bag.length, 1);
});

test('empty local + empty cloud creates no empty creamy:sync / creamy:bag / creamy:settings rows', async function (t) {
  const { mock, sync } = await setup(t);
  const res = await sync.run({ bookmarks: [], history: [], bag: [], tabs: [], settings: {} });
  assert.equal(res.ok, true);
  assert.equal(mock.state.rows.has(KEYS.sync), false);
  assert.equal(mock.state.rows.has(KEYS.bag), false);
  assert.equal(mock.state.rows.has(KEYS.settings), false);
  assert.ok(mock.state.rows.has(KEYS.tabs), true, '열린 탭 행은 기기 등록을 위해 쓴다');
  assert.ok(mock.state.rows.has(KEYS.pair), true, '페어링 행은 코드 등록을 위해 쓴다');
});

test('Lemon Pass vault sync: push newer local, pull newer remote, empty local pulls instead of wiping', async function (t) {
  const now = Date.now();
  const localVault = { salt: 'aa', iv: 'bb', ct: 'local-ct', updated: now, count: 2 };
  const remoteVault = { salt: 'cc', iv: 'dd', ct: 'remote-ct', updated: now - 60000, count: 1 };
  const { mock, dir, sync } = await setup(t, {
    seed: { passSyncEnabled: true, passVault: JSON.stringify(localVault) }
  });
  mock.state.rows.set(KEYS.pass, { user_id: 'u-123', key: KEYS.pass, updated_at: now - 60000, value: { lemon_pass_vault: remoteVault, updatedAt: now - 60000 } });

  let res = await sync.run({ passOnly: true });
  assert.equal(res.ok, true);
  assert.equal(res.passAction, 'push');
  assert.equal(res.passPushed, true);
  assert.deepEqual(mock.state.rows.get(KEYS.pass).value.lemon_pass_vault, localVault, '암호문은 모바일과 같은 lemon_pass_vault 랩에 그대로 올라간다');
  assert.ok(mock.state.rows.get(KEYS.pass).value.updatedAt > 0);

  /* 원격이 더 최신이면 내려받는다 */
  const newerRemote = { salt: 'ee', iv: 'ff', ct: 'newer-ct', updated: now + 60000, count: 3 };
  mock.state.rows.set(KEYS.pass, { user_id: 'u-123', key: KEYS.pass, updated_at: now, value: { lemon_pass_vault: newerRemote, updatedAt: now } });
  res = await sync.run({ passOnly: true });
  assert.equal(res.ok, true);
  assert.equal(res.passAction, 'pull');
  assert.deepEqual(JSON.parse(res.passVault), newerRemote);
  assert.deepEqual(JSON.parse(readStore(dir).passVault), newerRemote);

  /* 로컬 금고가 비면 원격을 지우지 않고 그대로 당겨온다 */
  const emptyDir = tmpDir('creamy-vault-empty-');
  t.after(function () { fs.rmSync(emptyDir, { recursive: true, force: true }); });
  const s0 = mock.issueSession();
  seedStore(emptyDir, {
    passSyncEnabled: true,
    passVault: '',
    lkSession: { access_token: s0.access_token, refresh_token: s0.refresh_token, expires_at: now + 30 * MIN, user_id: 'u-123' }
  });
  const syncEmpty = createSync({ userDataPath: function () { return emptyDir; }, supabaseUrl: mock.state.base, supabaseAnonKey: 'k', autoRefresh: false });
  syncEmpty.load();
  res = await syncEmpty.run({ passOnly: true });
  assert.equal(res.ok, true);
  assert.equal(res.passAction, 'pull');
  assert.deepEqual(mock.state.rows.get(KEYS.pass).value.lemon_pass_vault, newerRemote, '빈 금고가 원격을 덮어쓰지 않는다');
  assert.deepEqual(JSON.parse(res.passVault), newerRemote);
});

test('settings push: PC change wins when no newer remote, in mobile v2.5.0 flat format', async function (t) {
  const now = Date.now();
  const seen = { themePreset: 'default', themeMode: 'dark', accent: '', searchEngine: 'google', translateTarget: 'ko', adblockEnabled: true };
  const { mock, sync } = await setup(t, { seed: { settingsSeen: seen, settingsLocalAt: now - 5000 } });
  const res = await sync.run({
    bookmarks: [], history: [], bag: [], tabs: [],
    settings: { themePreset: 'pink', themeMode: 'light', accent: '', searchEngine: 'google', translateTarget: 'ja', adblockEnabled: false }
  });
  assert.equal(res.ok, true);
  const row = mock.state.rows.get(KEYS.settings).value;
  assert.equal(row.theme, 'theme-pink-light');
  assert.equal(row.translateLang, 'ja');
  assert.equal(row.adBlock, false);
  assert.equal(row.customAccent, '');
  assert.equal(row.deviceId, 'pc_testdevice01');
  assert.equal(row.origin, 'creamy-browser-pc');
  assert.ok(row.updatedAt >= now - 1000);

  /* 커스텀 컬러가 있으면 custom 테마로 올린다 */
  const seen2 = Object.assign({}, seen, { themePreset: 'pink', themeMode: 'light', translateTarget: 'ja', adblockEnabled: false });
  const dir2 = await setup(t, { seed: { settingsSeen: seen2, settingsLocalAt: now - 4000 } });
  await dir2.sync.run({ bookmarks: [], history: [], bag: [], tabs: [], settings: { themePreset: 'pink', themeMode: 'dark', accent: '#112233', searchEngine: 'google', translateTarget: 'ja', adblockEnabled: false } });
  const row2 = dir2.mock.state.rows.get(KEYS.settings).value;
  assert.equal(row2.theme, 'theme-custom-dark');
  assert.equal(row2.customAccent, '#112233');
  assert.equal(row2.customDark, true);
});

test('settings: first sync adopts phone settings instead of overwriting them with PC defaults', async function (t) {
  const now = Date.now();
  const { mock, sync } = await setup(t);
  mock.state.rows.set(KEYS.settings, {
    user_id: 'u-123', key: KEYS.settings, updated_at: now - 1000,
    value: { theme: 'theme-pink-dark', customAccent: '', customDark: true, translateLang: 'en', adBlock: false, updatedAt: now - 1000, deviceId: 'phone_bbb', origin: 'creamy-browser-android' }
  });
  const res = await sync.run({
    bookmarks: [], history: [], bag: [], tabs: [],
    settings: { themePreset: 'default', themeMode: 'dark', accent: '', searchEngine: 'google', translateTarget: 'ko', adblockEnabled: true }
  });
  assert.equal(res.settings.themePreset, 'pink');
  assert.equal(res.settings.themeMode, 'dark');
  assert.equal(res.settings.translateTarget, 'en');
  assert.equal(res.settings.adblockEnabled, false);
  assert.equal(mock.state.rows.get(KEYS.settings).value.deviceId, 'phone_bbb', '기본값으로 모바일 설정을 덮어쓰지 않는다');
});

test('Send to Device + inbox: deliver once, consume marks device, own item is not received', async function (t) {
  const now = Date.now();
  const { mock, sync: pc } = await setup(t, { seed: { deviceId: 'pc_aaa' } });

  /* PC 가 폰으로 보내기 — 모바일 v2.5.0 이 읽는 필드(fromId·kind=url·content·ts) */
  const sent = await pc.sendToDevice({ url: 'https://send.example/a', title: '보낸 페이지' });
  assert.equal(sent.ok, true);
  assert.equal(sent.item.kind, 'url');
  assert.equal(sent.item.url, 'https://send.example/a');
  assert.equal(sent.item.fromId, 'pc_aaa');
  let inbox = mock.state.rows.get(KEYS.inbox).value;
  assert.equal(inbox.items.length, 1);
  const raw = inbox.items[0];
  assert.equal(raw.fromId, 'pc_aaa');
  assert.equal(raw.kind, 'url');
  assert.equal(raw.content, 'https://send.example/a');
  assert.ok(raw.ts > 0 && Array.isArray(raw.consumed));
  assert.equal(raw.from, undefined, '모바일이 모르는 옛 필드는 넣지 않는다');

  /* 이 PC 자신이 보낸 항목은 받지 않는다 */
  let polled = await pc.pollInbox();
  assert.equal(polled.items.length, 0);

  /* 폰(다른 기기)이 받는다 */
  const phoneDir = tmpDir('creamy-phone-');
  t.after(function () { fs.rmSync(phoneDir, { recursive: true, force: true }); });
  seedStore(phoneDir, {
    deviceId: 'phone_bbb',
    deviceName: 'Creamy Android · Galaxy',
    lkSession: { access_token: 'at-phone', refresh_token: 'rt-phone', expires_at: now + 30 * MIN, user_id: 'u-123' }
  });
  mock.state.validAccess.add('at-phone');
  const phone = createSync({ userDataPath: function () { return phoneDir; }, supabaseUrl: mock.state.base, supabaseAnonKey: 'k', autoRefresh: false });
  phone.load();
  polled = await phone.pollInbox();
  assert.equal(polled.ok, true);
  assert.equal(polled.items.length, 1);
  assert.equal(polled.items[0].url, 'https://send.example/a');
  polled = await phone.pollInbox();
  assert.equal(polled.items.length, 0, '같은 항목을 두 번 알리지 않는다');

  const consumed = await phone.consumeInbox(sent.item.id);
  assert.equal(consumed.ok, true);
  inbox = mock.state.rows.get(KEYS.inbox).value;
  assert.deepEqual(inbox.items[0].consumed, ['phone_bbb']);

  /* 폰이 보낸 항목을 PC 가 받는다 */
  const sentBack = await phone.sendToDevice({ text: '폰에서 보낸 텍스트', url: '', title: '' });
  assert.equal(sentBack.ok, true);
  assert.equal(sentBack.item.kind, 'text');
  assert.equal(sentBack.item.text, '폰에서 보낸 텍스트');
  const received = await pc.pollInbox();
  assert.equal(received.items.length, 1);
  assert.equal(received.items[0].text, '폰에서 보낸 텍스트');
  assert.equal(received.items[0].url, '');

  /* 모바일 v2.5.0 형식(item: fromId·kind=url·content·ts)을 PC 가 그대로 읽는다 */
  inbox = mock.state.rows.get(KEYS.inbox).value;
  inbox.items.unshift({ id: 'm_phone_1', fromId: 'phone_bbb', fromName: 'Creamy Android · Galaxy', kind: 'url', title: '폰 탭', content: 'https://fromphone.example/x', ts: Date.now(), consumed: [] });
  const fromPhone = await pc.pollInbox();
  assert.equal(fromPhone.items.length, 1);
  assert.equal(fromPhone.items[0].url, 'https://fromphone.example/x');
  assert.equal(fromPhone.items[0].fromName, 'Creamy Android · Galaxy');
  assert.equal(fromPhone.items[0].fromId, 'phone_bbb');
});

test('pairing: getPairPayload builds the creamy-pair QR text mobile v2.5.0 reads; force rotates tokens', async function (t) {
  const { mock, dir, sync } = await setup(t);
  const now = Date.now();
  const saved0 = readStore(dir);
  saved0.pairCode = 'TEST-CODE';
  fs.writeFileSync(path.join(dir, 'creamy-sync.json'), JSON.stringify(saved0));
  sync.load();
  mock.state.refreshCount = 0;

  const res = await sync.getPairPayload(false);
  assert.equal(res.ok, true);
  assert.ok(res.payload.indexOf('creamy-pair:#access_token=') === 0, res.payload.slice(0, 40));
  assert.ok(res.payload.indexOf('&refresh_token=') > 0);
  assert.ok(/&expires_in=\d+/.test(res.payload));
  assert.equal(mock.state.refreshCount, 0, '신선한 토큰은 그대로 QR 문구에 쓴다');
  const payload0 = res.payload;

  /* 강제 새로 고침 → refresh_token 회전, QR 문구도 바뀐다 */
  const res2 = await sync.getPairPayload(true);
  assert.equal(res2.ok, true);
  assert.equal(mock.state.refreshCount, 1);
  assert.notEqual(res2.payload, payload0);
  assert.ok(decodeURIComponent(res2.payload).indexOf(readStore(dir).lkSession.refresh_token) > 0, '회전된 새 refresh_token 이 QR 에 들어간다');
  void now;

  /* 로그아웃 상태면 QR 문구를 만들지 않는다 */
  sync.logout();
  const res3 = await sync.getPairPayload(false);
  assert.equal(res3.ok, false);
  assert.equal(res3.error, 'not-linked');
});

test('pairing: regeneratePair creates a new reference code, stores it in creamy:pair', async function (t) {
  const { mock, dir, sync } = await setup(t);
  const before = sync.state().pairing.code;
  const res = await sync.regeneratePair();
  assert.equal(res.ok, true);
  assert.match(res.pairing.code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.notEqual(res.pairing.code, before);
  assert.equal(readStore(dir).pairCode, res.pairing.code);
  assert.equal(mock.state.rows.get(KEYS.pair).value.code, res.pairing.code);
});

test('Drive backup when connected: optional backup runs alongside LK and a Drive 401 never fails the sync', async function (t) {
  const now = Date.now();
  const { mock, sync, dir } = await setup(t, {
    seed: { gdriveToken: { access_token: 'drive-ok', expires_at: now + 30 * MIN } }
  });
  let res = await sync.run({
    bookmarks: [{ id: 1, title: 'A', url: 'https://a.example/' }],
    history: [{ url: 'https://a.example/', title: 'A', time: now }],
    bag: [], tabs: [], settings: {}
  });
  assert.equal(res.ok, true);
  assert.equal(res.lkSynced, true);
  assert.equal(res.driveBackup, true);
  assert.equal(res.driveSkipped, '');
  const file = mock.state.files.get('creamy-browser-sync.json');
  assert.ok(file, 'Drive 파일 생성');
  const data = JSON.parse(file.content);
  assert.equal(data.bookmarks.length, 1);
  assert.equal(data.bookmarks[0].url, 'https://a.example/');

  /* Drive 가 401 을 돌려줘도 LK 동기화는 성공한다 */
  mock.state.driveForce401 = true;
  res = await sync.run({ bookmarks: [{ id: 1, title: 'A', url: 'https://a.example/' }], history: [], bag: [], tabs: [], settings: {} });
  assert.equal(res.ok, true);
  assert.equal(res.lkSynced, true);
  assert.equal(res.driveBackup, false);
  assert.equal(res.driveSkipped, 'drive-expired');
  assert.equal(readStore(dir).lastError, '');
});

test('auto refresh timer renews a token that is about to expire without a user action', async function (t) {
  const { mock, sync } = await setup(t, { autoRefresh: true, session: { expires_at: Date.now() + 4 * MIN } });
  assert.equal(mock.state.refreshCount, 0);
  await new Promise(function (r) { setTimeout(r, 2200); });
  assert.ok(mock.state.refreshCount >= 1, '만료 5분 전 세션은 자동 갱신 타이머가 갱신한다: ' + mock.state.refreshCount);
  assert.equal(sync.state().lkExpired, false);
});
