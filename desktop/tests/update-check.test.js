'use strict';
/* v1.3.3 자동 업데이트: 같은 저장소의 여러 앱 릴리즈 사이에서 PC 크리미 브라우저
   creamy-vX.Y.Z 릴리즈만 골라 가장 높은 버전을 찾는지 main.js 를 Electron 스텁으로 확인한다.
   /releases/latest 는 lk-account-v… 같은 다른 앱을 돌려줄 수 있어 쓰지 않는다. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const Module = require('module');

const STUB = path.join(__dirname, 'helpers', 'electron-stub.js');
const SHA = 'ab'.repeat(32);

function asset(name, size) {
  return {
    name: name,
    size: size,
    digest: 'sha256:' + SHA,
    browser_download_url: 'https://github.com/helpaboutflux-cpu/cream-ai-hub-android/releases/download/x/' + name
  };
}

function rel(tag, extra) {
  return Object.assign({
    tag_name: tag,
    name: 'release ' + tag,
    html_url: 'https://github.com/helpaboutflux-cpu/cream-ai-hub-android/releases/tag/' + tag,
    published_at: '2027-01-02T00:00:00Z',
    draft: false,
    prerelease: false,
    assets: [asset('creamy-browser-setup.exe', 121), asset('creamy-browser-portable.exe', 110)]
  }, extra || {});
}

function tmpDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('main.js: update check picks the highest creamy-vX.Y.Z from mixed releases', async function (t) {
  let listBody = [];
  let statusCode = 200;
  const requested = [];

  const server = http.createServer(function (req, res) {
    requested.push(req.url);
    if (req.url.indexOf('/repos/helpaboutflux-cpu/cream-ai-hub-android/releases') === 0) {
      res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(listBody));
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end('{}');
  });
  await new Promise(function (r) { server.listen(0, '127.0.0.1', r); });
  const base = 'http://127.0.0.1:' + server.address().port;

  const dir = tmpDir('creamy-update-');
  const portableFile = path.join(dir, 'Cream-ai-Hub-Windows-Portable.exe');
  fs.writeFileSync(path.join(dir, 'creamy-settings.json'), JSON.stringify({ autoUpdateCheck: false }), 'utf8');

  process.env.CB_TEST_USERDATA = dir;
  process.env.CB_VERSION = '1.3.1';
  process.env.CREAMY_UPDATE_API_BASE = base;
  process.env.CREAMY_INBOX_POLL = '0';
  process.env.CREAMY_AUTO_REFRESH = '0';
  delete process.env.PORTABLE_EXECUTABLE_FILE;

  const origResolve = Module._resolveFilename;
  Module._resolveFilename = function (request) {
    if (request === 'electron') return STUB;
    return origResolve.apply(this, arguments);
  };
  const electron = require(STUB);
  require('../main.js');
  await new Promise(function (r) { setTimeout(r, 30); });

  t.after(function () {
    server.close();
    delete process.env.PORTABLE_EXECUTABLE_FILE;
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  });

  const handlers = electron.ipcMain.handlers;
  assert.equal(typeof handlers['update:check'], 'function');
  async function check(version) {
    process.env.CB_VERSION = version;
    return Promise.resolve(handlers['update:check']({ sender: null }));
  }

  const MIXED = [
    rel('lk-account-v1.0.2'),
    rel('velostore-v1.0.13'),
    rel('creamy-mobile-v2.5.0'),
    rel('creamy-v1.3.2'),
    rel('creamy-v9.9.9', { draft: true }),
    rel('creamy-v1.3.3'),
    rel('creamy-v9.9.8', { prerelease: true }),
    rel('test-probe')
  ];

  /* 1) 섞인 목록에서 creamy-v1.3.3 을 고른다 — 다른 앱·초안·사전 릴리즈는 제외, 순서와 무관. */
  listBody = MIXED;
  statusCode = 200;
  const fromOld = await check('1.3.1');
  assert.equal(fromOld.status, 'available');
  assert.equal(fromOld.latestVersion, '1.3.3');
  assert.equal(fromOld.tag, 'creamy-v1.3.3');
  assert.equal(fromOld.currentVersion, '1.3.1');
  assert.equal(fromOld.releaseName, 'release creamy-v1.3.3');
  assert.equal(fromOld.releaseUrl, 'https://github.com/helpaboutflux-cpu/cream-ai-hub-android/releases/tag/creamy-v1.3.3');
  assert.equal(fromOld.assetName, 'creamy-browser-setup.exe');
  assert.equal(fromOld.assetSize, 121);
  assert.equal(fromOld.assetSha256, SHA);
  assert.ok(/creamy-browser-setup\.exe$/.test(fromOld.assetUrl));
  assert.equal(fromOld.error, '');
  /* 예전 /releases/latest 가 아니라 목록 API 를 부른다. */
  assert.equal(requested[requested.length - 1],
    '/repos/helpaboutflux-cpu/cream-ai-hub-android/releases?per_page=30');
  assert.ok(requested.every(function (u) { return u.indexOf('/releases/latest') === -1; }));
  assert.ok(electron.__sent.some(function (e) { return e[0] === 'update:state' && e[1].status === 'available'; }));

  /* 2) 1.3.3 에서는 최신(current). */
  const onLatest = await check('1.3.3');
  assert.equal(onLatest.status, 'current');
  assert.equal(onLatest.latestVersion, '1.3.3');
  assert.equal(onLatest.tag, 'creamy-v1.3.3');
  assert.equal(onLatest.error, '');

  /* 3) 1.3.2 에서도 1.3.3 이 새 버전으로 잡힌다. */
  const from132 = await check('1.3.2');
  assert.equal(from132.status, 'available');
  assert.equal(from132.latestVersion, '1.3.3');

  /* 4) creamy-v* 릴리즈가 하나도 없으면 다른 앱을 고르지 않고 현재 버전으로 안전하게 끝난다. */
  listBody = [
    rel('lk-account-v9.0.0'),
    rel('velostore-v9.0.0'),
    rel('creamy-mobile-v9.0.0'),
    rel('test-probe')
  ];
  const none = await check('1.3.1');
  assert.equal(none.status, 'current');
  assert.equal(none.latestVersion, '1.3.1');
  assert.equal(none.tag, '');
  assert.equal(none.assetUrl, '');
  assert.equal(none.releaseUrl, '');
  assert.equal(none.error, '');

  /* 5) 버전 비교는 문자열이 아니라 숫자 기준 — 1.3.10 이 1.3.9 보다 높다. */
  listBody = [rel('creamy-v1.3.9'), rel('creamy-v1.3.10'), rel('creamy-v1.3.2')];
  const numeric = await check('1.3.9');
  assert.equal(numeric.status, 'available');
  assert.equal(numeric.latestVersion, '1.3.10');
  assert.equal(numeric.tag, 'creamy-v1.3.10');

  /* 6) 무설치판(PORTABLE_EXECUTABLE_FILE)은 portable 에셋을 고른다. 없으면 setup 으로 폴백. */
  fs.writeFileSync(portableFile, 'stub', 'utf8');
  process.env.PORTABLE_EXECUTABLE_FILE = portableFile;
  listBody = MIXED;
  const portable = await check('1.3.1');
  assert.equal(portable.portable, true);
  assert.equal(portable.assetName, 'creamy-browser-portable.exe');
  assert.equal(portable.assetSize, 110);

  listBody = [rel('creamy-v1.3.3', { assets: [asset('creamy-browser-setup.exe', 121)] })];
  const fallback = await check('1.3.1');
  assert.equal(fallback.portable, true);
  assert.equal(fallback.assetName, 'creamy-browser-setup.exe');
  assert.equal(fallback.assetSize, 121);
  delete process.env.PORTABLE_EXECUTABLE_FILE;

  /* 7) 배열이 아닌 응답과 HTTP 오류는 error 상태로 끝나고 다른 앱을 새 버전으로 섞지 않는다. */
  listBody = { message: 'unexpected object' };
  const badShape = await check('1.3.1');
  assert.equal(badShape.status, 'error');
  assert.equal(badShape.error, 'invalid-response');

  listBody = { message: 'rate limited' };
  statusCode = 403;
  const httpErr = await check('1.3.1');
  assert.equal(httpErr.status, 'error');
  assert.equal(httpErr.error, 'HTTP 403');
});
