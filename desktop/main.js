const { app, BrowserWindow, ipcMain, session, dialog, webContents, Menu, shell, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const https = require('https');
const http = require('http');
const { execFile, spawn } = require('child_process');
const { setupAdblock } = require('./adblock');
const { translateTexts } = require('./translate');
const { createSync, DEFAULT_AUTH_URL, DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_ANON } = require('./sync');
const { createRelay } = require('./relay');

let mainWindow = null;
let shellContents = null;
let sync = null;
let relay = null;
let inboxTimer = null;
const INBOX_POLL_MS = 15000;
let pendingAuthUrl = '';
/* 인증 탭이 실제로 열렸는지 확인하기 위한 값. 렌더러가 탭을 만들면 wcId 를 알려 준다. */
let authTabReady = false;
let authTabWcId = 0;
let authTabRetryTimer = null;
let authTabRetryCount = 0;
/* LK 인증 페이지의 출처. 이 출처만 127.0.0.1 브리지 접근(로컬 네트워크)을 묻지 않고 허용한다. */
let authPageOrigin = '';

const AUTH_TAB_RETRY_MS = 4000;
const AUTH_TAB_RETRIES = 2;
const LOCAL_NETWORK_PERMISSIONS = ['local-network-access', 'private-network-access', 'local-network'];

function userDataPath() {
  return app.getPath('userData');
}

function settingsFile() {
  return path.join(userDataPath(), 'creamy-settings.json');
}

let settings = {
  adblockEnabled: true,
  autoUpdateCheck: true,
  userName: '',
  city: 'Seoul',
  cityLat: 37.5665,
  cityLon: 126.978,
  startBackground: '',
  sitePermissions: {}
};

function loadSettings() {
  try {
    const raw = fs.readFileSync(settingsFile(), 'utf8');
    const parsed = JSON.parse(raw);
    Object.keys(settings).forEach(function (k) {
      if (parsed[k] !== undefined) settings[k] = parsed[k];
    });
  } catch (err) { /* first run */ }
}

function saveSettings() {
  try {
    fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2), 'utf8');
  } catch (err) { /* ignore */ }
}

/* ---------- Downloads ---------- */

/* Electron의 session.defaultSession 에는 getAllDownloads() 가 없고,
   DownloadItem 에도 getUniqueId() 가 없다. 다운로드 기록은 이 프로세스가
   직접 Map 으로 들고 있으면서 실제 DownloadItem API 만 사용한다. */

const downloadRegistry = new Map();
const DOWNLOAD_HISTORY_LIMIT = 100;
let downloadSeq = 0;

function nextDownloadId() {
  downloadSeq = downloadSeq + 1;
  return 'dl_' + Date.now().toString(36) + '_' + downloadSeq;
}

function safeRead(fn, fallback) {
  try {
    const value = fn();
    return value === undefined || value === null ? fallback : value;
  } catch (err) {
    return fallback;
  }
}

function normalizeDownloadState(state) {
  if (state === 'completed') return 'completed';
  if (state === 'cancelled' || state === 'canceled') return 'canceled';
  if (state === 'interrupted') return 'interrupted';
  return 'progressing';
}

function downloadSnapshot(rec) {
  const item = rec.item;
  const live = !!item && rec.state === 'progressing';
  const total = live ? Number(safeRead(function () { return item.getTotalBytes(); }, rec.total)) || 0 : rec.total;
  const received = live ? Number(safeRead(function () { return item.getReceivedBytes(); }, rec.received)) || 0 : rec.received;
  const state = live ? normalizeDownloadState(safeRead(function () { return item.getState(); }, 'progressing')) : rec.state;
  const pathText = (live ? safeRead(function () { return item.getSavePath(); }, '') : '') || rec.path;
  const filename = (live ? safeRead(function () { return item.getFilename(); }, '') : '') || rec.filename;
  return {
    id: rec.id,
    kind: 'file',
    filename: filename,
    path: pathText,
    url: rec.url,
    total: total,
    received: received,
    state: state,
    startedAt: rec.startedAt
  };
}

function syncDownloadRecord(rec, forcedState) {
  const item = rec.item;
  if (item) {
    rec.total = Number(safeRead(function () { return item.getTotalBytes(); }, rec.total)) || 0;
    rec.received = Number(safeRead(function () { return item.getReceivedBytes(); }, rec.received)) || 0;
    rec.path = safeRead(function () { return item.getSavePath(); }, rec.path) || rec.path;
    rec.filename = safeRead(function () { return item.getFilename(); }, rec.filename) || rec.filename;
  }
  if (forcedState) {
    rec.state = normalizeDownloadState(forcedState);
  } else if (item) {
    rec.state = normalizeDownloadState(safeRead(function () { return item.getState(); }, rec.state));
  }
}

function broadcastDownload(rec) {
  sendToRenderer('dl:update', downloadSnapshot(rec));
}

function trimDownloadHistory() {
  if (downloadRegistry.size <= DOWNLOAD_HISTORY_LIMIT) return;
  const keys = Array.from(downloadRegistry.keys());
  for (let i = 0; i < keys.length && downloadRegistry.size > DOWNLOAD_HISTORY_LIMIT; i++) {
    const rec = downloadRegistry.get(keys[i]);
    if (rec && rec.state !== 'progressing') downloadRegistry.delete(keys[i]);
  }
}

function downloadStates() {
  return Array.from(downloadRegistry.values()).map(downloadSnapshot);
}

function findDownload(id) {
  if (id === undefined || id === null) return null;
  return downloadRegistry.get(String(id)) || null;
}

function registerDownloads() {
  const dl = session.defaultSession;
  dl.on('will-download', function (event, item) {
    const downloadPath = app.getPath('downloads');
    if (!item.getSavePath()) {
      const savePath = path.join(downloadPath, item.getFilename());
      let finalPath = savePath;
      let n = 1;
      const ext = path.extname(savePath);
      const stem = path.basename(savePath, ext);
      while (fs.existsSync(finalPath)) {
        finalPath = path.join(downloadPath, stem + ' (' + n + ')' + ext);
        n = n + 1;
      }
      item.setSavePath(finalPath);
    }
    const rec = {
      id: nextDownloadId(),
      item: item,
      filename: safeRead(function () { return item.getFilename(); }, ''),
      url: safeRead(function () { return item.getURL(); }, ''),
      path: safeRead(function () { return item.getSavePath(); }, ''),
      total: Number(safeRead(function () { return item.getTotalBytes(); }, 0)) || 0,
      received: 0,
      state: 'progressing',
      startedAt: Date.now()
    };
    downloadRegistry.set(rec.id, rec);
    trimDownloadHistory();
    broadcastDownload(rec);

    item.on('updated', function (e, state) {
      syncDownloadRecord(rec, state === 'interrupted' ? 'interrupted' : '');
      broadcastDownload(rec);
    });
    item.on('done', function (e, state) {
      syncDownloadRecord(rec, state);
      rec.item = null;
      broadcastDownload(rec);
    });
  });
}

/* ---------- Browser lock ---------- */

const LOCK_MIN_PASSWORD = 4;

let lockStore = { enabled: false, salt: '', hash: '', updatedAt: '' };
let isLocked = false;
let failedUnlocks = 0;

function lockFilePath() {
  return path.join(userDataPath(), 'creamy-lock.json');
}

function loadLockStore() {
  try {
    const raw = fs.readFileSync(lockFilePath(), 'utf8');
    const parsed = JSON.parse(raw);
    lockStore = {
      enabled: parsed.enabled === true,
      salt: typeof parsed.salt === 'string' ? parsed.salt : '',
      hash: typeof parsed.hash === 'string' ? parsed.hash : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : ''
    };
  } catch (err) {
    lockStore = { enabled: false, salt: '', hash: '', updatedAt: '' };
  }
  if (!lockStore.salt || !lockStore.hash) lockStore.enabled = false;
  isLocked = !!(lockStore.enabled && lockStore.salt && lockStore.hash);
}

function saveLockStore() {
  try {
    fs.writeFileSync(lockFilePath(), JSON.stringify(lockStore, null, 2), { encoding: 'utf8', mode: 384 });
  } catch (err) { /* ignore */ }
}

function lockHasPassword() {
  return !!(lockStore.salt && lockStore.hash);
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString('hex');
}

function passwordMatches(password) {
  if (!lockHasPassword()) return false;
  let trial = null;
  try {
    trial = crypto.scryptSync(String(password), lockStore.salt, 64);
  } catch (err) {
    return false;
  }
  let stored = null;
  try {
    stored = Buffer.from(lockStore.hash, 'hex');
  } catch (err) {
    return false;
  }
  if (!stored || stored.length !== trial.length) return false;
  try {
    return crypto.timingSafeEqual(trial, stored);
  } catch (err) {
    return false;
  }
}

function lockState() {
  return { locked: isLocked, enabled: lockStore.enabled === true, hasPassword: lockHasPassword() };
}

function passwordText(value) {
  return typeof value === 'string' ? value : '';
}

function unlockPenalty() {
  const delay = Math.min(250 + failedUnlocks * 250, 2500);
  return new Promise(function (resolve) { setTimeout(resolve, delay); });
}

function sendToRenderer(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function fetchBuffer(url, destPath, maxRedirects) {
  return new Promise(function (resolve, reject) {
    let redirects = maxRedirects || 5;
    function run(currentUrl) {
      const lib = currentUrl.indexOf('https://') === 0 ? https : http;
      const req = lib.get(currentUrl, function (res) {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
          res.resume();
          redirects = redirects - 1;
          let next = res.headers.location;
          if (next.indexOf('https://') !== 0 && next.indexOf('http://') !== 0) {
            const base = new URL(currentUrl);
            next = base.protocol + '//' + base.host + next;
          }
          run(next);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error('HTTP ' + res.statusCode));
          return;
        }
        const chunks = [];
        res.on('data', function (c) { chunks.push(c); });
        res.on('end', function () {
          const buf = Buffer.concat(chunks);
          if (destPath) {
            fs.writeFileSync(destPath, buf);
          }
          resolve(buf);
        });
      });
      req.on('error', reject);
      req.setTimeout(30000, function () { req.destroy(new Error('timeout')); });
    }
    run(url);
  });
}

function fetchText(url, headers) {
  return new Promise(function (resolve, reject) {
    const req = https.get(url, { headers: headers || {} }, function (res) {
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error('HTTP ' + res.statusCode));
        return;
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', function (c) { body = body + c; });
      res.on('end', function () { resolve(body); });
    });
    req.on('error', reject);
    req.setTimeout(15000, function () { req.destroy(new Error('timeout')); });
  });
}

function postJson(url, data, headers) {
  return new Promise(function (resolve, reject) {
    const target = new URL(url);
    const payload = JSON.stringify(data);
    const options = {
      hostname: target.hostname,
      port: 443,
      path: target.pathname + target.search,
      method: 'POST',
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }, headers || {})
    };
    const req = https.request(options, function (res) {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', function (c) { body = body + c; });
      res.on('end', function () {
        if (res.statusCode >= 400) {
          reject(new Error('HTTP ' + res.statusCode + ' ' + body.slice(0, 300)));
          return;
        }
        try { resolve(JSON.parse(body)); } catch (err) { reject(err); }
      });
    });
    req.on('error', reject);
    req.setTimeout(120000, function () { req.destroy(new Error('timeout')); });
    req.write(payload);
    req.end();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1520,
    height: 940,
    minWidth: 980,
    minHeight: 600,
    frame: false,
    backgroundColor: '#000000',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  shellContents = mainWindow.webContents;
  const shellWc = shellContents;

  mainWindow.webContents.on('before-input-event', function (event, input) {
    if (input.key === 'F12' || (input.control && input.shift && (input.key === 'I' || input.key === 'i'))) {
      mainWindow.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('did-fail-load', function (event, errorCode, errorDescription, validatedURL) {
    console.error('Failed to load:', errorCode, errorDescription, validatedURL);
  });

  mainWindow.on('maximize', function () { sendToRenderer('win:state', { maximized: true }); });
  mainWindow.on('unmaximize', function () { sendToRenderer('win:state', { maximized: false }); });
  mainWindow.on('closed', function () { mainWindow = null; if (shellContents === shellWc) shellContents = null; });
}

/* ---------- 웹사이트 팝업 창(window.open) ---------- */

/* 로그인·연동·결제는 window.opener / postMessage 로 결과를 돌려받는 팝업 창을 쓴다.
   이런 요청은 탭으로 보내면 opener 가 사라져 로그인이 끝나지 않으므로, 아래 조건에
   해당하면 진짜 Electron 팝업 창을 허용하고 나머지 새 창 요청만 탭으로 라우팅한다. */

const POPUP_DEFAULT_WIDTH = 520;
const POPUP_DEFAULT_HEIGHT = 680;
const POPUP_MIN_WIDTH = 320;
const POPUP_MIN_HEIGHT = 240;
const POPUP_MAX_WIDTH = 1600;
const POPUP_MAX_HEIGHT = 1200;

// 로그인·연동 팝업으로 흔히 쓰이는 URL. 새 창 요청이 이곳을 향하면 팝업 창으로 연다.
const POPUP_URL_PATTERNS = [
  /^about:blank/i,
  /\/\/accounts\.google\.com\//i,
  /\/\/accounts\.youtube\.com\//i,
  /\/\/appleid\.apple\.com\//i,
  /\/\/login\.microsoftonline\.com\//i,
  /\/\/login\.live\.com\//i,
  /\/\/kauth\.kakao\.com\//i,
  /\/\/nid\.naver\.com\//i,
  /\/dialog\/oauth/i,
  /\/oauth2?\/authorize/i
];

// window.open(url, 'oauthPopup') 처럼 팝업 의도가 드러난 창 이름.
const POPUP_FRAME_NAME = /^(popup|pop|oauth2?|auth|authorize|login|signin|sign-in|connect|share|dialog|picker|accounts?|_oauth)/i;

function parseWindowFeatures(features) {
  const out = { width: 0, height: 0, hasSize: false, wantsPopup: false };
  if (!features || typeof features !== 'string') return out;
  features.split(/[,\s]+/).forEach(function (token) {
    if (!token) return;
    const eq = token.indexOf('=');
    if (eq === -1) {
      if (/^popup$/i.test(token)) out.wantsPopup = true;
      return;
    }
    const key = token.slice(0, eq).trim().toLowerCase();
    const value = parseInt(token.slice(eq + 1).trim(), 10);
    if (!isFinite(value)) return;
    if (key === 'width' || key === 'innerwidth' || key === 'outerwidth') {
      out.width = value;
      out.hasSize = true;
    } else if (key === 'height' || key === 'innerheight' || key === 'outerheight') {
      out.height = value;
      out.hasSize = true;
    }
  });
  return out;
}

function clampPopupSize(value, min, max, fallback) {
  const num = Math.round(Number(value));
  if (!isFinite(num) || num <= 0) return fallback;
  return Math.min(max, Math.max(min, num));
}

function looksLikePopupUrl(url) {
  const target = String(url || '');
  return POPUP_URL_PATTERNS.some(function (re) { return re.test(target); });
}

function shouldOpenPopupWindow(details) {
  if (!details) return false;
  const features = parseWindowFeatures(details.features);
  if (features.hasSize || features.wantsPopup) return true;
  if (looksLikePopupUrl(details.url)) return true;
  const name = String(details.frameName || '');
  if (name && name !== '_blank' && name !== '_self' && POPUP_FRAME_NAME.test(name)) return true;
  /* 크기·이름·로그인 URL 이 없는 새 창 요청(target="_blank" 링크, window.open(url))은
     Chrome 처럼 새 탭으로 연다. 주소 표시줄 없는 팝업 창으로 띄우면 카드·링크가 열린 뒤
     돌아올 길이 없어 오히려 막힌 것처럼 보인다. */
  return false;
}

function popupWindowOptions(details) {
  const features = parseWindowFeatures(details && details.features);
  const options = {
    width: clampPopupSize(features.width, POPUP_MIN_WIDTH, POPUP_MAX_WIDTH, POPUP_DEFAULT_WIDTH),
    height: clampPopupSize(features.height, POPUP_MIN_HEIGHT, POPUP_MAX_HEIGHT, POPUP_DEFAULT_HEIGHT),
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    modal: false,
    show: true,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      webviewTag: false,
      plugins: false
    }
  };
  if (mainWindow && !mainWindow.isDestroyed()) options.parent = mainWindow;
  return options;
}

function windowOpenHandlerFor(wc) {
  return function (details) {
    try {
      if (shouldOpenPopupWindow(details)) {
        return { action: 'allow', overrideBrowserWindowOptions: popupWindowOptions(details) };
      }
      sendToRenderer('cb:open-url', { url: details.url });
    } catch (err) {
      sendToRenderer('cb:open-url', { url: details && details.url });
    }
    return { action: 'deny' };
  };
}

/* Electron 기본 UA 에는 앱 이름과 Electron 버전이 들어간다("Creamy Browser/1.3.0 ...
   Chrome/143.0.7499.40 Electron/45.7.0"). Cloudflare Turnstile 같은 봇 검사는 이 토큰과
   워커(shared/service worker)의 UA 불일치를 보고 챌린지를 실패시키므로, 앱을 시작할 때
   한 번만 표준 Windows Chrome UA 로 바꾸고 세션·웹뷰·워커가 모두 같은 값을 쓰게 한다. */
let chromeUaValue = '';

function reduceChromeVersion(ua) {
  // Chrome 은 UA 에 주 버전만 줄여서 보낸다(143.0.7499.40 → 143.0.0.0).
  return String(ua || '').replace(/Chrome\/(\d+)\.\d+\.\d+\.\d+/, 'Chrome/$1.0.0.0');
}

function buildChromeUserAgent() {
  const raw = safeRead(function () { return app.userAgentFallback; }, '')
    || safeRead(function () { return session.defaultSession.getUserAgent(); }, '')
    || '';
  const stripped = String(raw)
    .replace(/Electron\/[\d.]+\s*/i, '')
    .replace(/creamy-browser\/[\d.]+\s*/i, '')
    .replace(/Creamy Browser\/[\d.]+\s*/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return reduceChromeVersion(stripped);
}

function chromeUserAgent() {
  if (!chromeUaValue) chromeUaValue = buildChromeUserAgent();
  return chromeUaValue;
}

/* ---------- 사이트 권한 (카메라·마이크·위치·알림·클립보드) ---------- */

/* Electron 기본값은 권한을 묻지 않고 거부하거나(위치 등) 무조건 허용하는 식이라
   사이트 입장에서 기능이 조용히 망가진다. 웹뷰가 요청하면 앱 안 배너로 물어보고,
   사용자가 고른 결과를 origin 단위로 기억한다(creamy-settings.json 의 sitePermissions). */

const PERMISSION_TIMEOUT_MS = 30000;

const PERMISSION_LABELS = {
  camera: '카메라',
  microphone: '마이크',
  geolocation: '위치',
  'geolocation-approximate': '대략적 위치',
  notifications: '알림',
  'clipboard-read': '클립보드 읽기',
  'clipboard-sanitized-write': '클립보드 쓰기',
  midi: 'MIDI 장치',
  midiSysex: 'MIDI 장치',
  pointerLock: '마우스 잠금',
  keyboardLock: '키보드 잠금',
  fullscreen: '전체 화면',
  openExternal: '외부 앱 열기',
  'display-capture': '화면 공유',
  'captured-surface-control': '탭 공유',
  'speaker-selection': '스피커 선택',
  'idle-detection': '유휴 상태 감지',
  'window-management': '창 배치',
  'storage-access': '저장소 접근',
  'top-level-storage-access': '저장소 접근',
  'mediaKeySystem': 'DRM 콘텐츠 재생',
  'screen-wake-lock': '화면 켜짐 유지',
  'local-network-access': '로컬 네트워크 접근',
  media: '카메라·마이크'
};

/* 묻지 않고 허용해도 위험하지 않은 권한. 나머지는 반드시 사용자에게 묻는다.
   Electron 45 는 mediaKeySystem·keyboardLock 처럼 이름이 바뀐 권한이 있어 둘 다 둔다. */
const PERMISSION_ALWAYS_ALLOWED = [
  'fullscreen',
  'pointerLock',
  'keyboardLock',
  'clipboard-sanitized-write',
  'mediaKeySystem',
  'media-key-system',
  'screen-wake-lock'
];

let permissionSeq = 0;
const pendingPermissions = new Map();

function sitePermissions() {
  if (!settings.sitePermissions || typeof settings.sitePermissions !== 'object') settings.sitePermissions = {};
  return settings.sitePermissions;
}

function urlOrigin(url) {
  try { return new URL(String(url || '')).origin; } catch (err) { return ''; }
}

function originHost(origin) {
  try { return new URL(String(origin || '')).host || origin; } catch (err) { return String(origin || ''); }
}

/* LK 인증 페이지(우리 Soft Hub 페이지)가 127.0.0.1 연결 브리지로 세션을 보내려면
   Chromium 의 로컬 네트워크 접근 권한이 필요하다. 이 출처에 한해 묻지 않고 허용한다.
   다른 사이트는 지금처럼 배너로 물어본다(로컬 네트워크 스캔 방지). */
function isAuthBridgeOrigin(origin) {
  const host = originHost(origin);
  if (!host || !authPageOrigin) return false;
  return host === authPageOrigin;
}

function isAuthBridgePermission(permission) {
  return LOCAL_NETWORK_PERMISSIONS.indexOf(permission) !== -1;
}

/* Cloudflare 보안 챌린지(Turnstile)는 iframe 안에서 3자 쿠키(cf_clearance 등)를 쓰기 위해
   저장소 접근을 요청한다. 이 출처는 묻지 않고 허용해 챌린지가 막히지 않게 한다. */
const CHALLENGE_STORAGE_PERMISSIONS = ['storage-access', 'top-level-storage-access'];
const CHALLENGE_HOSTS = ['challenges.cloudflare.com', 'cloudflare.com'];

function hostMatchesDomain(host, domain) {
  const h = String(host || '').toLowerCase();
  const d = String(domain || '').toLowerCase();
  if (!h || !d) return false;
  return h === d || h.slice(-1 * (d.length + 1)) === '.' + d;
}

function isChallengeStorageRequest(permission, origin) {
  if (CHALLENGE_STORAGE_PERMISSIONS.indexOf(permission) === -1) return false;
  const host = originHost(origin);
  for (let i = 0; i < CHALLENGE_HOSTS.length; i++) {
    if (hostMatchesDomain(host, CHALLENGE_HOSTS[i])) return true;
  }
  return false;
}

/* 'media' 는 카메라·마이크를 함께 묶어 오므로 실제 장치 단위로 나눠 저장한다. */
function permissionKeys(permission, details) {
  if (permission === 'media') {
    const types = details && Array.isArray(details.mediaTypes) ? details.mediaTypes : [];
    const keys = [];
    if (types.indexOf('video') !== -1) keys.push('camera');
    if (types.indexOf('audio') !== -1) keys.push('microphone');
    return keys.length ? keys : ['camera', 'microphone'];
  }
  return [permission];
}

function permissionLabel(key) {
  return PERMISSION_LABELS[key] || '권한';
}

function permissionDecision(origin, keys) {
  const stored = sitePermissions()[origin];
  if (!stored) return null;
  const known = keys.every(function (k) { return typeof stored[k] === 'boolean'; });
  if (!known) return null;
  return keys.every(function (k) { return stored[k] === true; });
}

function resolvePermission(id, allow, remember, timedOut) {
  const req = pendingPermissions.get(String(id));
  if (!req) return false;
  pendingPermissions.delete(String(id));
  clearTimeout(req.timer);
  if (remember && req.origin) {
    const map = sitePermissions();
    const entry = Object.assign({}, map[req.origin] || {});
    req.keys.forEach(function (k) { entry[k] = allow === true; });
    entry.updatedAt = Date.now();
    map[req.origin] = entry;
    saveSettings();
  }
  try { req.callback(allow === true); } catch (err) { /* 요청자가 이미 사라졌다 */ }
  sendToRenderer('perm:resolved', {
    id: req.id,
    allow: allow === true,
    remember: remember === true,
    timedOut: timedOut === true,
    origin: req.origin
  });
  return true;
}

function askPermission(wc, permission, keys, origin, callback) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    try { callback(false); } catch (err) { /* ignore */ }
    return;
  }
  permissionSeq = permissionSeq + 1;
  const id = 'perm_' + Date.now().toString(36) + '_' + permissionSeq;
  const timer = setTimeout(function () { resolvePermission(id, false, false, true); }, PERMISSION_TIMEOUT_MS);
  pendingPermissions.set(id, {
    id: id,
    callback: callback,
    timer: timer,
    permission: permission,
    keys: keys,
    origin: origin,
    wcId: safeRead(function () { return wc.getId(); }, 0)
  });
  sendToRenderer('perm:request', {
    id: id,
    permission: permission,
    keys: keys,
    origin: origin,
    host: originHost(origin),
    labels: keys.map(permissionLabel)
  });
}

function permissionRequestHandler(wc, permission, callback, details) {
  const info = details || {};
  const requestingUrl = String(info.requestingUrl || info.securityOrigin || safeRead(function () { return wc.getURL(); }, '') || '');
  const origin = urlOrigin(requestingUrl);
  const keys = permissionKeys(permission, info);

  // 앱 셸과 로컬 시작 페이지는 우리 UI 이므로 파일 출처를 신뢰한다.
  if (wc === shellContents || requestingUrl.indexOf('file://') === 0) {
    const localOk = PERMISSION_ALWAYS_ALLOWED.indexOf(permission) !== -1 || permission === 'notifications' || permission === 'clipboard-read';
    try { callback(localOk); } catch (err) { /* ignore */ }
    return;
  }

  if (PERMISSION_ALWAYS_ALLOWED.indexOf(permission) !== -1) {
    try { callback(true); } catch (err) { /* ignore */ }
    return;
  }

  // LK 인증 페이지 → 127.0.0.1 연결 브리지
  if (isAuthBridgePermission(permission) && isAuthBridgeOrigin(origin)) {
    try { callback(true); } catch (err) { /* ignore */ }
    return;
  }

  // Cloudflare 챌린지 iframe 의 3자 쿠키 접근
  if (isChallengeStorageRequest(permission, origin)) {
    try { callback(true); } catch (err) { /* ignore */ }
    return;
  }

  const decided = permissionDecision(origin, keys);
  if (decided !== null) {
    try { callback(decided); } catch (err) { /* ignore */ }
    return;
  }

  askPermission(wc, permission, keys, origin, callback);
}

function permissionCheckHandler(wc, permission, requestingOrigin) {
  if (PERMISSION_ALWAYS_ALLOWED.indexOf(permission) !== -1) return true;
  if (wc === shellContents) return permission === 'notifications' || permission === 'clipboard-read';
  if (isAuthBridgePermission(permission) && isAuthBridgeOrigin(requestingOrigin)) return true;
  if (isChallengeStorageRequest(permission, requestingOrigin)) return true;
  const origin = urlOrigin(requestingOrigin);
  if (!origin) return false;
  return permissionDecision(origin, permissionKeys(permission, null)) === true;
}

function cancelPermissionsForWebContents(wcId) {
  Array.from(pendingPermissions.keys()).forEach(function (id) {
    const req = pendingPermissions.get(id);
    if (req && req.wcId === wcId) resolvePermission(id, false, false, false);
  });
}

function registerPermissions() {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler(permissionRequestHandler);
  if (typeof ses.setPermissionCheckHandler === 'function') {
    ses.setPermissionCheckHandler(permissionCheckHandler);
  }
  if (typeof ses.setDevicePermissionHandler === 'function') {
    ses.setDevicePermissionHandler(function () {
      // 이 핸들러는 HID·시리얼·USB 장치 선택용이다(카메라·마이크는 media 권한으로 처리).
      // 장치 단위 허용 UI 는 아직 없으므로 명시적으로 거부한다.
      return false;
    });
  }
}

/* 웹뷰 탭과 팝업 창 모두에 같은 정책을 건다: Electron 토큰이 없는 Chrome UA,
   팝업/새 탭 라우팅, 컨텍스트 메뉴, 그리고 팝업 안에서 또 열리는 창까지 이어서 적용. */
function attachWindowPolicy(wc) {
  if (!wc || wc.__creamyWindowPolicy) return;
  wc.__creamyWindowPolicy = true;
  const ua = chromeUserAgent();
  if (ua && typeof wc.setUserAgent === 'function') {
    try { wc.setUserAgent(ua, 'ko-KR'); } catch (err) { /* ignore */ }
  }
  if (typeof wc.setWindowOpenHandler === 'function') {
    wc.setWindowOpenHandler(windowOpenHandlerFor(wc));
  }
  wc.on('context-menu', function (event, params) {
    event.preventDefault();
    buildContextMenu(wc, params);
  });
  /* 탭(webview·팝업)에 포커스가 있을 때 누른 Ctrl+Shift+R 도 Relay 팝오버를 연다.
     셸 창에 포커스가 있을 때는 렌더러의 keydown 핸들러가 맡는다(중복 토글 방지). */
  wc.on('before-input-event', function (event, input) {
    if (!input || input.type !== 'keyDown') return;
    if (input.control && input.shift && (input.key === 'R' || input.key === 'r')) {
      event.preventDefault();
      sendToRenderer('relay:toggle', {});
    }
  });
  wc.on('did-create-window', function (win) {
    if (win && win.webContents) attachWindowPolicy(win.webContents);
    if (win) {
      try { win.setMenuBarVisibility(false); } catch (err) { /* ignore */ }
    }
  });
  /* 탭이 닫히면 남아 있던 권한 요청은 즉시 거부한다. */
  wc.on('destroyed', function () { cancelPermissionsForWebContents(safeRead(function () { return wc.getId(); }, 0)); });
}

function registerWebviewContents() {
  app.on('web-contents-created', function (event, wc) {
    const type = safeRead(function () { return wc.getType(); }, '');
    if (type === 'webview') {
      wc.setBackgroundThrottling(false);
      attachWindowPolicy(wc);
      return;
    }
    if (type === 'window') {
      /* 앱 UI 셸 창은 대상이 아니다. new BrowserWindow 직후에는 mainWindow 대입 전이라
         다음 틱에서 셸 여부를 확인한다(팝업 창은 이때 셸과 다른 webContents 다). */
      setImmediate(function () {
        if (wc === shellContents) return;
        if (safeRead(function () { return wc.isDestroyed(); }, false)) return;
        attachWindowPolicy(wc);
      });
    }
  });
}

function buildContextMenu(wc, params) {
  try {
    buildContextMenuItems(wc, params);
  } catch (err) {
    /* 메뉴 하나를 만들다 실패해도 오른쪽 클릭 메뉴 자체가 사라지지 않게 최소 메뉴로 대신한다. */
    try {
      const items = [];
      if (params && params.linkURL) {
        items.push({ label: '새 탭에서 링크 열기', click: function () { sendToRenderer('cb:open-url', { url: params.linkURL }); } });
        items.push({ type: 'separator' });
      }
      items.push({ label: '뒤로', click: function () { wc.goBack(); } });
      items.push({ label: '앞으로', click: function () { wc.goForward(); } });
      items.push({ label: '새로고침', click: function () { wc.reload(); } });
      Menu.buildFromTemplate(items).popup({ window: mainWindow || undefined });
    } catch (inner) { /* ignore */ }
  }
}

function buildContextMenuItems(wc, params) {
  const items = [];
  if (params.linkURL) {
    items.push({
      label: '새 탭에서 링크 열기',
      click: function () { sendToRenderer('cb:open-url', { url: params.linkURL }); }
    });
    items.push({
      label: '링크 주소 복사',
      click: function () {
        try { clipboard.writeText(String(params.linkURL)); } catch (err) { /* ignore */ }
      }
    });
    items.push({ type: 'separator' });
  }
  if (params.mediaType === 'image' && params.srcURL) {
    items.push({
      label: '이미지 저장',
      click: function () {
        try { wc.downloadURL(params.srcURL); } catch (err) { /* ignore */ }
      }
    });
  }
  if (params.mediaType === 'video' || params.mediaType === 'audio') {
    items.push({
      label: params.mediaType === 'video' ? '동영상 저장' : '음원 저장',
      click: function () { startMediaDownload(params.srcURL, params.mediaType === 'video' ? 'video' : 'audio'); }
    });
  }
  if (params.mediaType === 'none' || !params.mediaType) {
    items.push({
      label: '페이지 번역',
      click: function () { sendToRenderer('cb:action', { action: 'translate', webContentsId: wc.getId() }); }
    });
    items.push({
      label: 'PDF로 저장',
      click: function () { sendToRenderer('cb:action', { action: 'pdf', webContentsId: wc.getId() }); }
    });
    items.push({
      label: 'My Bag에 보관',
      click: function () { sendToRenderer('cb:action', { action: 'bag', webContentsId: wc.getId() }); }
    });
    items.push({ type: 'separator' });
    items.push({
      label: '뒤로',
      enabled: !!(safeRead(function () { return wc.navigationHistory.canGoBack(); }, false)),
      click: function () { wc.goBack(); }
    });
    items.push({
      label: '앞으로',
      enabled: !!(safeRead(function () { return wc.navigationHistory.canGoForward(); }, false)),
      click: function () { wc.goForward(); }
    });
    items.push({
      label: '새로고침',
      click: function () { wc.reload(); }
    });
  }
  if (params.editable) {
    const flags = params.editFlags || {};
    items.push({ type: 'separator' });
    items.push({ label: '잘라내기', role: 'cut', enabled: flags.canCut !== false });
    items.push({ label: '복사', role: 'copy', enabled: flags.canCopy !== false });
    items.push({ label: '붙여넣기', role: 'paste', enabled: flags.canPaste !== false });
    items.push({ label: '모두 선택', role: 'selectAll' });
  } else if (params.selectionText && params.selectionText.length > 0) {
    items.push({ type: 'separator' });
    items.push({ label: '복사', role: 'copy' });
  }
  if (items.length === 0) return;
  const ownerWindow = safeRead(function () { return BrowserWindow.fromWebContents(wc); }, null) || mainWindow;
  Menu.buildFromTemplate(items).popup({ window: ownerWindow || undefined });
}

/* ---------- GitHub Releases 자동 업데이트 ---------- */

const UPDATE_REPO = 'helpaboutflux-cpu/cream-ai-hub-android';
const UPDATE_API_BASE = (process.env.CREAMY_UPDATE_API_BASE || 'https://api.github.com').replace(/\/$/, '');
const UPDATE_ASSET_SETUP = 'creamy-browser-setup.exe';
const UPDATE_ASSET_PORTABLE = 'creamy-browser-portable.exe';
const UPDATE_AUTO_DELAY = 4000;

let updateState = {
  status: 'idle',
  currentVersion: '',
  latestVersion: '',
  tag: '',
  releaseName: '',
  releaseUrl: '',
  publishedAt: '',
  assetName: '',
  assetSize: 0,
  assetUrl: '',
  assetSha256: '',
  portable: false,
  received: 0,
  percent: 0,
  error: '',
  manual: false,
  downloadedPath: '',
  updatedAt: 0
};

let updateCheckPromise = null;
let updateDownloadPromise = null;

function versionParts(raw) {
  const match = String(raw || '').match(/(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function isNewerVersion(candidate, current) {
  const a = versionParts(candidate);
  const b = versionParts(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}

function compareVersionParts(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

/* 같은 저장소에 lk-account-v… · velostore-v… · creamy-mobile-v… 같은 다른 앱 릴리즈가 함께 있어
   /releases/latest 는 엉뚱한 앱을 돌려줄 수 있다. PC 크리미 브라우저 태그(creamy-vX.Y.Z)만,
   초안·사전 릴리즈는 빼고, 그중 가장 높은 버전을 고른다. */
const UPDATE_RELEASE_TAG_RE = /^creamy-v(\d+\.\d+\.\d+)$/i;
const UPDATE_RELEASES_PER_PAGE = 30;

function pickLatestCreamyRelease(releases) {
  if (!Array.isArray(releases)) return null;
  let picked = null;
  for (let i = 0; i < releases.length; i++) {
    const release = releases[i];
    if (!release || release.draft || release.prerelease) continue;
    const tag = String(release.tag_name || '').trim();
    const match = UPDATE_RELEASE_TAG_RE.exec(tag);
    if (!match) continue;
    const version = match[1];
    if (!picked || compareVersionParts(versionParts(version), versionParts(picked.version)) > 0) {
      picked = { release: release, tag: tag, version: version };
    }
  }
  return picked;
}

function isPortableBuild() {
  const portablePath = process.env.PORTABLE_EXECUTABLE_FILE;
  return !!(portablePath && safeRead(function () { return fs.existsSync(portablePath); }, false));
}

function patchUpdateState(patch) {
  updateState = Object.assign({}, updateState, patch || {}, { updatedAt: Date.now() });
  sendToRenderer('update:state', updateState);
  return updateState;
}

function fetchJson(url, headers) {
  return new Promise(function (resolve, reject) {
    let target = null;
    try { target = new URL(url); } catch (err) { reject(new Error('bad-url')); return; }
    const lib = target.protocol === 'http:' ? http : https;
    const options = {
      headers: Object.assign({
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'CreamyBrowser/' + app.getVersion()
      }, headers || {})
    };
    const req = lib.get(target, options, function (res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        const next = new URL(res.headers.location, target).toString();
        fetchJson(next, headers).then(resolve, reject);
        return;
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', function (chunk) { body = body + chunk; });
      res.on('end', function () {
        if (res.statusCode !== 200) {
          reject(new Error('HTTP ' + res.statusCode));
          return;
        }
        try { resolve(JSON.parse(body)); } catch (err) { reject(new Error('invalid-json')); }
      });
    });
    req.on('error', function (err) { reject(err); });
    req.setTimeout(15000, function () { req.destroy(new Error('timeout')); });
  });
}

function checkForUpdate(options) {
  const manual = !!(options && options.manual);
  if (updateCheckPromise) return updateCheckPromise;
  const current = app.getVersion();
  patchUpdateState({
    status: 'checking',
    error: '',
    manual: manual,
    currentVersion: current,
    received: 0,
    percent: 0,
    downloadedPath: ''
  });
  const url = UPDATE_API_BASE + '/repos/' + UPDATE_REPO + '/releases?per_page=' + UPDATE_RELEASES_PER_PAGE;
  updateCheckPromise = fetchJson(url).then(function (releases) {
    if (!Array.isArray(releases)) throw new Error('invalid-response');
    const portable = isPortableBuild();
    const wanted = portable ? UPDATE_ASSET_PORTABLE : UPDATE_ASSET_SETUP;
    const picked = pickLatestCreamyRelease(releases);
    if (!picked) {
      /* PC 크리미 브라우저 릴리즈가 없으면 다른 앱 릴리즈를 새 버전으로 착각하지 않고
         현재 버전을 최신으로 둔다. */
      return patchUpdateState({
        status: 'current',
        error: '',
        currentVersion: current,
        latestVersion: current,
        tag: '',
        releaseName: '',
        releaseUrl: '',
        publishedAt: '',
        assetName: '',
        assetSize: 0,
        assetUrl: '',
        assetSha256: '',
        portable: portable
      });
    }
    const release = picked.release;
    const tag = picked.tag;
    const latest = picked.version;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    let asset = null;
    for (let i = 0; i < assets.length; i++) {
      if (assets[i] && assets[i].name === wanted) { asset = assets[i]; break; }
    }
    if (!asset) {
      for (let i = 0; i < assets.length; i++) {
        if (assets[i] && assets[i].name === UPDATE_ASSET_SETUP) { asset = assets[i]; break; }
      }
    }
    const digest = asset && typeof asset.digest === 'string' ? asset.digest : '';
    const base = {
      currentVersion: current,
      latestVersion: latest,
      tag: tag,
      releaseName: (release && release.name) || '',
      releaseUrl: (release && release.html_url) || '',
      publishedAt: (release && release.published_at) || '',
      assetName: asset ? asset.name : wanted,
      assetSize: asset ? Number(asset.size) || 0 : 0,
      assetUrl: asset ? String(asset.browser_download_url || asset.url || '') : '',
      assetSha256: digest.indexOf('sha256:') === 0 ? digest.slice(7).toLowerCase() : '',
      portable: portable
    };
    if (latest && isNewerVersion(latest, current)) {
      return patchUpdateState(Object.assign({ status: 'available', error: '' }, base));
    }
    return patchUpdateState(Object.assign({ status: 'current', error: '' }, base));
  }).catch(function (err) {
    return patchUpdateState({
      status: 'error',
      error: (err && err.message) || 'check-failed',
      currentVersion: current
    });
  }).then(function (result) {
    updateCheckPromise = null;
    return result;
  });
  return updateCheckPromise;
}

function downloadUpdateAsset(url, destPath, onProgress) {
  return new Promise(function (resolve, reject) {
    let redirects = 5;
    let finished = false;
    const partPath = destPath + '.part';

    function fail(err) {
      if (finished) return;
      finished = true;
      try { fs.unlinkSync(partPath); } catch (e) { /* ignore */ }
      reject(err);
    }

    function run(currentUrl) {
      let target = null;
      try { target = new URL(currentUrl); } catch (err) { fail(new Error('bad-url')); return; }
      const lib = target.protocol === 'http:' ? http : https;
      const req = lib.get(target, {
        headers: { 'User-Agent': 'CreamyBrowser/' + app.getVersion() }
      }, function (res) {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
          res.resume();
          redirects = redirects - 1;
          run(new URL(res.headers.location, target).toString());
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          fail(new Error('HTTP ' + res.statusCode));
          return;
        }
        const total = Number(res.headers['content-length'] || 0) || 0;
        const hash = crypto.createHash('sha256');
        let received = 0;
        const out = fs.createWriteStream(partPath);
        out.on('error', fail);
        res.on('data', function (chunk) {
          received = received + chunk.length;
          hash.update(chunk);
          out.write(chunk);
          if (onProgress) onProgress(received, total);
        });
        res.on('error', fail);
        res.on('end', function () {
          if (finished) return;
          out.end(function () {
            if (finished) return;
            const sha256 = hash.digest('hex');
            try {
              if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
              fs.renameSync(partPath, destPath);
            } catch (err) { fail(err); return; }
            finished = true;
            resolve({ size: received, total: total, sha256: sha256 });
          });
        });
      });
      req.on('error', fail);
      req.setTimeout(180000, function () { req.destroy(new Error('timeout')); });
    }

    run(url);
  });
}

function installUpdate() {
  if (updateDownloadPromise) return updateDownloadPromise;
  if (updateState.status === 'downloaded') return Promise.resolve(launchUpdateInstaller());
  if (updateState.status !== 'available' || !updateState.assetUrl) {
    return Promise.resolve({ ok: false, error: updateState.status === 'available' ? 'asset-missing' : 'no-update' });
  }

  const version = String(updateState.latestVersion || 'latest').replace(/[^0-9A-Za-z._-]/g, '_');
  const dir = path.join(app.getPath('temp'), 'creamy-browser-update', version);
  const fileName = updateState.assetName || (isPortableBuild() ? UPDATE_ASSET_PORTABLE : UPDATE_ASSET_SETUP);
  const destPath = path.join(dir, fileName);
  let lastEmit = 0;

  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (err) {
    return Promise.resolve({ ok: false, error: 'temp-failed' });
  }

  patchUpdateState({ status: 'downloading', error: '', received: 0, percent: 0 });

  updateDownloadPromise = downloadUpdateAsset(updateState.assetUrl, destPath, function (received, total) {
    const now = Date.now();
    const size = total || updateState.assetSize || 0;
    const percent = size > 0 ? Math.min(100, Math.round((received / size) * 100)) : 0;
    if (now - lastEmit < 180 && percent < 100) return;
    lastEmit = now;
    patchUpdateState({ received: received, percent: percent });
  }).then(function (result) {
    if (updateState.assetSha256 && result.sha256 !== updateState.assetSha256) {
      try { fs.unlinkSync(destPath); } catch (err) { /* ignore */ }
      return patchUpdateState({ status: 'available', error: 'checksum-mismatch', received: 0, percent: 0 });
    }
    return patchUpdateState({
      status: 'downloaded',
      error: '',
      received: result.size,
      percent: 100,
      downloadedPath: destPath
    });
  }).catch(function (err) {
    return patchUpdateState({ status: 'available', error: (err && err.message) || 'download-failed', received: 0, percent: 0 });
  }).then(function (result) {
    updateDownloadPromise = null;
    return { ok: updateState.status === 'downloaded', error: updateState.error, state: updateState, result: result };
  });
  return updateDownloadPromise;
}

function launchUpdateInstaller() {
  const file = updateState.downloadedPath;
  if (!file || !safeRead(function () { return fs.existsSync(file); }, false)) {
    return { ok: false, error: 'missing-file' };
  }
  let child = null;
  let quitTimer = null;
  try {
    child = spawn(file, [], { detached: true, stdio: 'ignore' });
    if (child && typeof child.unref === 'function') child.unref();
  } catch (err) {
    return { ok: false, error: 'launch-failed' };
  }
  if (child && typeof child.on === 'function') {
    child.on('error', function (err) {
      if (quitTimer) { clearTimeout(quitTimer); quitTimer = null; }
      patchUpdateState({ status: 'downloaded', error: 'launch-failed' });
    });
  }
  patchUpdateState({ status: 'installing', error: '' });
  quitTimer = setTimeout(function () { app.quit(); }, 1500);
  return { ok: true, path: file };
}

function applyAdblock() {
  if (settings.adblockEnabled) {
    setupAdblock(session.defaultSession);
  } else {
    session.defaultSession.webRequest.onBeforeRequest(null);
  }
}

function ensureYtDlp() {
  const exePath = path.join(userDataPath(), 'yt-dlp.exe');
  if (fs.existsSync(exePath) && fs.statSync(exePath).size > 1000000) {
    return Promise.resolve(exePath);
  }
  const url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe';
  return fetchBuffer(url, exePath, 5).then(function () {
    return exePath;
  });
}

function startMediaDownload(url, mode) {
  const args = [];
  const outDir = app.getPath('downloads');
  const template = path.join(outDir, '%(title)s.%(ext)s');
  if (mode === 'audio') {
    args.push('-f', 'bestaudio[ext=m4a]/bestaudio');
  } else {
    args.push('-f', 'b[ext=mp4][height<=1080]/b[ext=mp4]/b');
  }
  args.push('--newline', '--no-playlist', '-o', template, url);

  const mediaId = 'media-' + Date.now();
  sendToRenderer('dl:update', {
    id: mediaId,
    kind: 'media',
    mode: mode,
    url: url,
    filename: url,
    path: '',
    total: 0,
    received: 0,
    state: 'progressing'
  });

  ensureYtDlp().then(function (exePath) {
    return new Promise(function (resolve, reject) {
      let lastFile = '';
      const child = spawn(exePath, args, { windowsHide: true });
      child.stdout.on('data', function (chunk) {
        const lines = chunk.toString().split(/\r?\n/);
        lines.forEach(function (line) {
          const m = line.match(/\[download\]\s+([\d.]+)%/);
          if (m) {
            sendToRenderer('dl:update', {
              id: mediaId,
              kind: 'media',
              mode: mode,
              url: url,
              filename: lastFile || url,
              path: lastFile,
              total: 100,
              received: parseFloat(m[1]),
              state: 'progressing'
            });
          }
          const dest = line.match(/\[download\] Destination: (.+)/);
          if (dest) {
            lastFile = dest[1].trim();
          }
          const merged = line.match(/\[Merger\] (.+)/) || line.match(/has already been downloaded/);
          if (dest && merged) { lastFile = dest[1].trim(); }
        });
      });
      child.stderr.on('data', function (chunk) {
        const text = chunk.toString();
        const dest = text.match(/Destination: (.+)/);
        if (dest) { lastFile = dest[1].trim(); }
      });
      child.on('close', function (code) {
        if (code === 0) {
          sendToRenderer('dl:update', {
            id: mediaId,
            kind: 'media',
            mode: mode,
            url: url,
            filename: path.basename(lastFile),
            path: lastFile,
            total: 100,
            received: 100,
            state: 'completed'
          });
          resolve();
        } else {
          sendToRenderer('dl:update', {
            id: mediaId,
            kind: 'media',
            mode: mode,
            url: url,
            filename: url,
            path: '',
            total: 0,
            received: 0,
            state: 'failed'
          });
          reject(new Error('yt-dlp exited with code ' + code));
        }
      });
    });
  }).catch(function (err) {
    sendToRenderer('dl:update', {
      id: mediaId,
      kind: 'media',
      mode: mode,
      url: url,
      filename: url,
      path: '',
      total: 0,
      received: 0,
      state: 'failed'
    });
  });
}

function parseRssItems(xml, limit) {
  const items = [];
  const blocks = xml.split(/<item[\s>]/).slice(1);
  blocks.forEach(function (block) {
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1];
    let link = (block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/) || [])[1];
    if (!link) {
      const anchor = block.match(/<a[^>]+href="([^"]+)"/);
      if (anchor) link = anchor[1];
    }
    const pub = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1];
    if (title) {
      items.push({
        title: title.trim(),
        link: link ? link.trim() : '',
        date: pub ? pub.trim() : ''
      });
    }
  });
  return items.slice(0, limit || 10);
}

function registerIpc() {
  initSync();

  // webview의 preload 속성에 쓸 경로. 샌드박스 프리로드는 __filename을 쓸 수 없어 여기서 넘긴다.
  ipcMain.handle('env:preload-path', function () {
    // Electron 45 의 <webview preload> 는 file: URL 형식을 권장한다.
    try { return require('url').pathToFileURL(path.join(__dirname, 'preload.js')).href; } catch (err) { return path.join(__dirname, 'preload.js'); }
  });

  ipcMain.on('win:min', function () { if (mainWindow) mainWindow.minimize(); });
  ipcMain.on('win:max', function () {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.on('win:fullscreen', function () {
    if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });
  ipcMain.on('win:close', function () { if (mainWindow) mainWindow.close(); });
  ipcMain.handle('win:is-max', function () {
    return mainWindow ? mainWindow.isMaximized() : false;
  });

  ipcMain.handle('lock:state', function () { return lockState(); });

  ipcMain.handle('lock:unlock', async function (event, password) {
    if (!isLocked) return { ok: true, state: lockState() };
    if (!lockStore.enabled || !lockHasPassword()) {
      isLocked = false;
      return { ok: true, state: lockState() };
    }
    await unlockPenalty();
    if (passwordMatches(passwordText(password))) {
      isLocked = false;
      failedUnlocks = 0;
      return { ok: true, state: lockState() };
    }
    failedUnlocks = failedUnlocks + 1;
    return { ok: false, error: '비밀번호가 올바르지 않습니다.', state: lockState() };
  });

  ipcMain.handle('lock:set-password', function (event, currentPassword, newPassword) {
    const next = passwordText(newPassword);
    if (next.length < LOCK_MIN_PASSWORD) {
      return { ok: false, error: '비밀번호는 ' + LOCK_MIN_PASSWORD + '자 이상이어야 합니다.', state: lockState() };
    }
    if (next.length > 128) {
      return { ok: false, error: '비밀번호는 128자까지 입력할 수 있습니다.', state: lockState() };
    }
    if (lockHasPassword() && !passwordMatches(passwordText(currentPassword))) {
      return { ok: false, error: '현재 비밀번호가 올바르지 않습니다.', state: lockState() };
    }
    const salt = crypto.randomBytes(16).toString('hex');
    lockStore.salt = salt;
    lockStore.hash = hashPassword(next, salt);
    lockStore.enabled = true;
    lockStore.updatedAt = new Date().toISOString();
    saveLockStore();
    failedUnlocks = 0;
    return { ok: true, state: lockState() };
  });

  ipcMain.handle('lock:enable', function () {
    if (!lockHasPassword()) {
      return { ok: false, error: '비밀번호를 먼저 설정하세요.', state: lockState() };
    }
    lockStore.enabled = true;
    lockStore.updatedAt = new Date().toISOString();
    saveLockStore();
    return { ok: true, state: lockState() };
  });

  ipcMain.handle('lock:disable', function (event, password) {
    if (lockHasPassword() && !passwordMatches(passwordText(password))) {
      return { ok: false, error: '현재 비밀번호가 올바르지 않습니다.', state: lockState() };
    }
    lockStore.enabled = false;
    lockStore.updatedAt = new Date().toISOString();
    saveLockStore();
    isLocked = false;
    failedUnlocks = 0;
    return { ok: true, state: lockState() };
  });

  ipcMain.handle('lock:lock-now', function () {
    if (!lockStore.enabled || !lockHasPassword()) {
      return { ok: false, error: '브라우저 잠금이 설정되지 않았습니다.', state: lockState() };
    }
    isLocked = true;
    return { ok: true, state: lockState() };
  });

  /* ---------- LK 계정 · Google Drive 동기화 ---------- */

  function initSync() {
    const configuredAuthUrl = process.env.CREAMY_AUTH_URL || DEFAULT_AUTH_URL;
    authPageOrigin = originHost(urlOrigin(configuredAuthUrl));
    sync = createSync({
      userDataPath: userDataPath,
      /* 인증 페이지는 오직 크리미 브라우저 안의 전용 탭에서만 연다.
         시스템 브라우저(shell.openExternal)로 여는 경로는 두지 않는다. */
      openAuthUrl: function (url) {
        pendingAuthUrl = url;
        authTabReady = false;
        authTabWcId = 0;
        authTabRetryCount = 0;
        sendToRenderer('sync:auth-url', { url: url, inApp: true });
        scheduleAuthTabRetry();
        return true;
      },
      focusWindow: function () {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      },
      onUpdate: function (snapshot) {
        sendToRenderer('sync:updated', snapshot);
        /* LK 로그인 · 토큰 갱신 · 로그아웃에 맞춰 Relay 연결을 따라가게 한다. */
        if (relay) safeRead(function () { relay.syncChanged(); }, null);
      },
      /* 다른 기기(모바일 v2.5.0)가 Send to Device 로 보낸 항목 — 인라인 배너로 띄운다. */
      onInbox: function (items) { sendToRenderer('sync:inbox', { items: items }); },
      apiBase: process.env.CREAMY_DRIVE_API_BASE || undefined,
      supabaseUrl: process.env.CREAMY_SUPABASE_URL || DEFAULT_SUPABASE_URL,
      supabaseAnonKey: process.env.CREAMY_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON,
      authUrl: configuredAuthUrl,
      autoRefresh: process.env.CREAMY_AUTO_REFRESH === '0' ? false : true,
      timeoutMs: process.env.CREAMY_AUTH_TIMEOUT_MS ? Number(process.env.CREAMY_AUTH_TIMEOUT_MS) : undefined
    });
    sync.load();
    startInboxPolling();
    initRelay();
  }

  /* ---------- Relay (relay:v1) — 같은 LK 계정 기기와 탭 · 텍스트 주고받기 ---------- */

  function initRelay() {
    if (relay) return;
    relay = createRelay({
      supabaseUrl: process.env.CREAMY_SUPABASE_URL || DEFAULT_SUPABASE_URL,
      supabaseAnonKey: process.env.CREAMY_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON,
      enabled: process.env.CREAMY_RELAY !== '0',
      platform: 'windows',
      /* LK 세션이 살아 있고 만료되지 않았을 때만 토큰과 사용자 id 를 넘긴다. */
      getAuth: function () {
        if (!sync) return null;
        const snap = sync.state();
        if (!snap || !snap.lkSignedIn || !snap.lkUser || !snap.lkUser.id) return null;
        return Promise.resolve().then(function () { return sync.refreshToken(false); }).then(function (token) {
          if (!token) return null;
          return { userId: String(snap.lkUser.id), token: String(token) };
        });
      },
      getDevice: function () {
        if (!sync) return { deviceId: 'pc', deviceName: 'Windows PC' };
        return sync.device();
      },
      onState: function (snap) { sendToRenderer('relay:state', snap); },
      onReceive: function (payload) { handleRelayReceive(payload); },
      /* 비공개 채널이 거부·만료를 알리면 LK 토큰을 강제로 한 번 갱신해 본다. */
      onTokenExpired: function () {
        if (!sync) return;
        safeRead(function () { sync.refreshToken(true).then(function () { relay && relay.syncChanged(); }, function () { }); }, null);
      }
    });
    relay.start();
  }

  /* 받은 Relay 항목 처리: URL 은 새 탭(렌더러), 텍스트는 클립보드 복사 + 글래스 토스트. */
  function handleRelayReceive(p) {
    if (!p) return;
    if (p.kind === 'url') {
      nudgeWindowForRelay();
      sendToRenderer('relay:receive', { action: 'open', payload: p });
      return;
    }
    if (p.kind === 'text' || p.kind === 'context') {
      try { clipboard.writeText(String(p.body || '')); } catch (err) { /* ignore */ }
      nudgeWindowForRelay();
      sendToRenderer('relay:receive', { action: 'copied', payload: p });
      return;
    }
    sendToRenderer('relay:receive', { action: 'unsupported', payload: p });
  }

  /* 받은 항목이 있으면 최소화된 창을 되살리고 작업 표시줄을 잠깐 깜빡여 조용히 알린다. */
  function nudgeWindowForRelay() {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    safeRead(function () { if (mainWindow.isMinimized && mainWindow.isMinimized()) mainWindow.restore(); }, null);
    safeRead(function () { mainWindow.show(); }, null);
    safeRead(function () { mainWindow.focus(); }, null);
    safeRead(function () {
      if (mainWindow.flashFrame) mainWindow.flashFrame(true);
      setTimeout(function () { safeRead(function () { if (mainWindow && mainWindow.flashFrame) mainWindow.flashFrame(false); }, null); }, 1200);
    }, null);
  }

  /* LK 로그인이 살아 있는 동안 15초마다 creamy:inbox 행을 살펴 받은 항목을 알린다. */
  function startInboxPolling() {
    if (inboxTimer) { clearInterval(inboxTimer); inboxTimer = null; }
    if (process.env.CREAMY_INBOX_POLL === '0') return;
    inboxTimer = setInterval(function () {
      if (!sync) return;
      const snap = sync.state();
      if (!snap || !snap.linked || !snap.lkSignedIn || snap.busy) return;
      safeRead(function () { sync.pollInbox(); }, null);
    }, INBOX_POLL_MS);
    if (inboxTimer && typeof inboxTimer.unref === 'function') inboxTimer.unref();
  }

  /* 렌더러가 인증 탭을 실제로 만들었는지 확인한다. 화면이 아직 준비되지 않아
     sync:auth-url 을 놓쳤다면 몇 번 더 보낸다(외부 브라우저로 대신 열지 않는다). */
  function clearAuthTabRetry() {
    if (authTabRetryTimer) { clearTimeout(authTabRetryTimer); authTabRetryTimer = null; }
  }

  function scheduleAuthTabRetry() {
    clearAuthTabRetry();
    if (!pendingAuthUrl || authTabReady) return;
    if (authTabRetryCount > AUTH_TAB_RETRIES) return;
    authTabRetryTimer = setTimeout(function () {
      authTabRetryTimer = null;
      if (!pendingAuthUrl || authTabReady) return;
      authTabRetryCount = authTabRetryCount + 1;
      sendToRenderer('sync:auth-url', { url: pendingAuthUrl, inApp: true, retry: authTabRetryCount });
      scheduleAuthTabRetry();
    }, AUTH_TAB_RETRY_MS);
    if (authTabRetryTimer && typeof authTabRetryTimer.unref === 'function') authTabRetryTimer.unref();
  }

  ipcMain.handle('sync:get-state', function () {
    if (!sync) {
      return {
        linked: false, lkUser: null,
        drive: { connected: false, wasConnected: false, expired: false, email: '', expiresAt: 0 },
        passSyncEnabled: false, passVaultCount: 0, lastSyncAt: 0, lastSync: null,
        lastError: 'sync-unavailable', busy: false, pendingAuth: false
      };
    }
    return sync.state();
  });

  ipcMain.handle('sync:start-auth', async function () {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    try {
      const result = await sync.startAuth();
      pendingAuthUrl = '';
      clearAuthTabRetry();
      return result;
    } catch (err) {
      const code = (err && err.code) || 'start-failed';
      if (code === 'busy') {
        /* 이미 진행 중인 연결은 같은 탭을 다시 보여 주면 이어진다. */
        return { ok: false, error: code, url: pendingAuthUrl };
      }
      pendingAuthUrl = '';
      clearAuthTabRetry();
      return { ok: false, error: code };
    }
  });

  /* 렌더러가 인증 탭을 만들었음을 알린다 — 재전송을 멈추고 그 탭을 기억한다. */
  ipcMain.handle('sync:auth-tab-ready', function (event, wcId) {
    authTabReady = true;
    authTabWcId = Number(wcId) || 0;
    clearAuthTabRetry();
    return { ok: true };
  });

  ipcMain.handle('sync:cancel-auth', function () {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    pendingAuthUrl = '';
    authTabReady = false;
    authTabWcId = 0;
    clearAuthTabRetry();
    return sync.cancelAuth();
  });

  ipcMain.handle('sync:get-auth-url', function () {
    return { url: pendingAuthUrl, inApp: true };
  });

  ipcMain.handle('sync:run', function (event, input) {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.run(input || {});
  });

  ipcMain.handle('sync:logout', function () {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.logout();
  });

  ipcMain.handle('sync:set-pass-sync', function (event, enabled) {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.setPassSync(enabled === true);
  });

  ipcMain.handle('sync:send-to-device', function (event, input) {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.sendToDevice(input || {});
  });

  ipcMain.handle('sync:consume-inbox', function (event, id) {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.consumeInbox(id);
  });

  ipcMain.handle('sync:poll-inbox', function () {
    if (!sync) return { ok: false, error: 'sync-unavailable', items: [] };
    return sync.pollInbox();
  });

  ipcMain.handle('sync:regenerate-pair', function () {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.regeneratePair();
  });

  ipcMain.handle('sync:get-pair-payload', function (event, force) {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.getPairPayload(force === true);
  });

  /* ---------- Relay (relay:v1) IPC ---------- */

  ipcMain.handle('relay:get-state', function () {
    if (!relay) {
      return {
        enabled: false, status: 'disabled', connected: false, signedIn: false,
        channel: '', mode: '', devices: [], self: { deviceId: '', name: '' }, error: '', updatedAt: Date.now()
      };
    }
    return relay.state();
  });

  ipcMain.handle('relay:send', function (event, input) {
    if (!relay) return { ok: false, error: 'unavailable' };
    return relay.send(input || {});
  });

  ipcMain.handle('relay:refresh', function () {
    if (relay) return relay.syncChanged().then(function () { return relay.state(); }, function () { return relay.state(); });
    return null;
  });

  ipcMain.handle('pass:get-vault', function () {
    if (!sync) return { ok: false, error: 'sync-unavailable', vault: '', count: 0, updatedAt: 0, passSyncEnabled: false };
    return sync.getVault();
  });

  ipcMain.handle('pass:save-vault', function (event, raw) {
    if (!sync) return { ok: false, error: 'sync-unavailable' };
    return sync.saveVault(raw);
  });

  ipcMain.handle('settings:get', function () { return settings; });
  ipcMain.handle('settings:set', function (event, key, value) {
    settings[key] = value;
    saveSettings();
    if (key === 'adblockEnabled') applyAdblock();
    if (key === 'autoUpdateCheck' && value === true) checkForUpdate({ manual: false });
    return settings;
  });

  /* 사이트 권한: 배너에서 온 응답을 처리하고, 설정 패널에 기억된 목록을 보여준다. */
  ipcMain.handle('perm:respond', function (event, id, allow, remember) {
    const ok = resolvePermission(String(id || ''), allow === true, remember === true, false);
    return { ok: ok };
  });

  ipcMain.handle('perm:list', function () {
    const map = sitePermissions();
    return Object.keys(map).map(function (origin) {
      const entry = map[origin] || {};
      return {
        origin: origin,
        host: originHost(origin),
        updatedAt: entry.updatedAt || 0,
        items: Object.keys(entry)
          .filter(function (k) { return typeof entry[k] === 'boolean' && PERMISSION_LABELS[k]; })
          .map(function (k) { return { key: k, label: permissionLabel(k), allow: entry[k] === true }; })
      };
    }).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
  });

  ipcMain.handle('perm:clear', function (event, origin) {
    if (origin) {
      const map = sitePermissions();
      delete map[String(origin)];
    } else {
      settings.sitePermissions = {};
    }
    saveSettings();
    return { ok: true, items: [] };
  });

  ipcMain.handle('settings:pick-background', async function () {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '배경 이미지 선택',
      properties: ['openFile'],
      filters: [{ name: '이미지', extensions: ['png', 'jpg', 'jpeg', 'webp', 'bmp'] }]
    });
    if (result.canceled || result.filePaths.length === 0) return '';
    const src = result.filePaths[0];
    const bgDir = path.join(userDataPath(), 'backgrounds');
    if (!fs.existsSync(bgDir)) fs.mkdirSync(bgDir, { recursive: true });
    const dest = path.join(bgDir, 'custom-background' + path.extname(src).toLowerCase());
    fs.copyFileSync(src, dest);
    settings.startBackground = dest;
    saveSettings();
    return dest;
  });
  ipcMain.handle('settings:clear-background', function () {
    settings.startBackground = '';
    saveSettings();
    return '';
  });

  ipcMain.handle('net:weather', async function (event, lat, lon) {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4';
    const body = await fetchText(url);
    return JSON.parse(body);
  });

  ipcMain.handle('net:geocode', async function (event, name) {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?count=1&language=ko&name=' + encodeURIComponent(name);
    const body = await fetchText(url);
    const data = JSON.parse(body);
    if (data.results && data.results.length > 0) {
      return { lat: data.results[0].latitude, lon: data.results[0].longitude, name: data.results[0].name };
    }
    return null;
  });

  ipcMain.handle('net:geocode-list', async function (event, name) {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?count=6&language=ko&format=json&name=' + encodeURIComponent(name);
    const body = await fetchText(url);
    const data = JSON.parse(body);
    const list = (data.results || []).map(function (r) {
      return {
        name: r.name,
        lat: r.latitude,
        lon: r.longitude,
        region: [r.admin1, r.country].filter(Boolean).join(' · ')
      };
    });
    return list;
  });

  ipcMain.handle('net:rss', async function () {
    const body = await fetchText('https://news.google.com/rss?hl=ko&gl=KR&ceid=KR:ko');
    return parseRssItems(body, 8);
  });

  ipcMain.handle('net:fx', async function () {
    const body = await fetchText('https://open.er-api.com/v6/latest/USD');
    const data = JSON.parse(body);
    const rates = data.rates || {};
    return {
      KRW: rates.KRW,
      JPY: rates.JPY,
      EUR: rates.EUR,
      updated: data.time_last_update_utc || ''
    };
  });

  ipcMain.handle('net:quotes', async function () {
    const url = 'https://stooq.com/q/l/?s=^ks11,^dji,^ixic,^spx&f=sd2t2c1p1&e=csv';
    const body = await fetchText(url);
    const lines = body.trim().split(/\r?\n/);
    const out = [];
    const names = { '^ks11': 'KOSPI', '^dji': 'DOW', '^ixic': 'NASDAQ', '^spx': 'S&P 500' };
    lines.slice(1).forEach(function (line) {
      const cols = line.split(',');
      if (cols.length >= 5 && cols[2]) {
        out.push({ symbol: cols[0], name: names[cols[0]] || cols[0], close: parseFloat(cols[2]) });
      }
    });
    return out;
  });

  ipcMain.handle('net:suggest', async function (event, q) {
    if (!q || q.trim().length === 0) return [];
    const url = 'https://suggestqueries.google.com/complete/search?client=firefox&q=' + encodeURIComponent(q);
    try {
      const body = await fetchText(url);
      const data = JSON.parse(body);
      return Array.isArray(data[1]) ? data[1].slice(0, 8) : [];
    } catch (err) {
      return [];
    }
  });

  ipcMain.handle('net:creamy', async function (event, payload) {
    const baseUrl = payload.baseUrl || 'https://api.openai.com/v1';
    const endpoint = baseUrl.replace(/\/$/, '') + '/chat/completions';
    const headers = { 'Authorization': 'Bearer ' + payload.apiKey };
    return postJson(endpoint, {
      model: payload.model || 'gpt-4o-mini',
      messages: payload.messages,
      temperature: 0.4
    }, headers);
  });

  ipcMain.handle('translate:batch', async function (event, texts, target) {
    return translateTexts(texts, target || 'ko');
  });

  ipcMain.handle('page:save-pdf', async function (event, webContentsId) {
    const wc = webContents.fromId(webContentsId);
    if (!wc) return { ok: false, error: 'no webContents' };
    let title = 'page';
    try { title = wc.getTitle() || 'page'; } catch (err) { /* ignore */ }
    const safe = title.replace(/[\\/:*?"<>|]/g, '_').slice(0, 80) || 'page';
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'PDF로 저장',
      defaultPath: path.join(app.getPath('downloads'), safe + '.pdf'),
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    const pdfData = await wc.printToPDF({
      landscape: false,
      displayHeaderFooter: false,
      printBackground: true,
      pageSize: 'A4',
      scale: 1.58,
      preferCSSPageSize: false
    });
    fs.writeFileSync(result.filePath, pdfData);
    return { ok: true, path: result.filePath };
  });

  ipcMain.handle('page:print', async function (event, webContentsId) {
    const wc = webContents.fromId(webContentsId);
    if (!wc) return { ok: false };
    wc.print();
    return { ok: true };
  });

  ipcMain.handle('media:download', function (event, url, mode) {
    startMediaDownload(url, mode);
    return { started: true };
  });

  ipcMain.handle('media:check-url', function (event, url) {
    return /youtube\.com|youtu\.be/.test(url);
  });

  ipcMain.handle('dl:open-file', function (event, filePath) {
    if (filePath && fs.existsSync(filePath)) shell.openPath(filePath);
  });
  ipcMain.handle('dl:open-folder', function () {
    shell.openPath(app.getPath('downloads'));
  });
  ipcMain.handle('dl:cancel', function (event, id) {
    const rec = findDownload(id);
    if (!rec) return { ok: false, error: 'not-found' };
    if (rec.state !== 'progressing' || !rec.item) return { ok: false, error: 'not-running' };
    safeRead(function () { rec.item.cancel(); }, null);
    syncDownloadRecord(rec, 'cancelled');
    rec.item = null;
    broadcastDownload(rec);
    return { ok: true, item: downloadSnapshot(rec) };
  });
  ipcMain.handle('dl:open', function (event, id) {
    const rec = findDownload(id);
    if (!rec || !rec.path) return { ok: false, error: 'not-found' };
    if (!fs.existsSync(rec.path)) return { ok: false, error: 'missing-file' };
    shell.openPath(rec.path);
    return { ok: true };
  });
  ipcMain.handle('dl:show', function (event, id) {
    const rec = findDownload(id);
    if (!rec || !rec.path) return { ok: false, error: 'not-found' };
    if (!fs.existsSync(rec.path)) return { ok: false, error: 'missing-file' };
    shell.showItemInFolder(rec.path);
    return { ok: true };
  });
  ipcMain.handle('shell:external', function (event, url) {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
  });
  ipcMain.handle('app:version', function () { return app.getVersion(); });
  ipcMain.handle('dl:list', function () { return downloadStates(); });

  ipcMain.handle('update:get-state', function () {
    return Object.assign({}, updateState, { currentVersion: app.getVersion() });
  });
  ipcMain.handle('update:check', function () { return checkForUpdate({ manual: true }); });
  ipcMain.handle('update:install', function () { return installUpdate(); });
  ipcMain.handle('update:launch', function () { return launchUpdateInstaller(); });
  ipcMain.handle('update:open-folder', function () {
    const file = updateState.downloadedPath;
    if (!file || !safeRead(function () { return fs.existsSync(file); }, false)) return { ok: false, error: 'missing-file' };
    shell.showItemInFolder(file);
    return { ok: true };
  });
  ipcMain.handle('update:open-release', function () {
    if (updateState.releaseUrl) shell.openExternal(updateState.releaseUrl);
    return { ok: true };
  });
}

app.whenReady().then(function () {
  loadSettings();
  loadLockStore();
  const ua = chromeUserAgent();
  if (ua) {
    /* 워커 컨텍스트는 세션 UA 가 아니라 이 값으로 요청을 보낸다 — 챌린지 통과를 위해 함께 맞춘다. */
    safeRead(function () { app.userAgentFallback = ua; }, null);
    session.defaultSession.setUserAgent(ua, 'ko-KR');
  }
  registerPermissions();

  registerWebviewContents();
  registerDownloads();
  registerIpc();
  applyAdblock();
  createWindow();

  if (settings.autoUpdateCheck !== false) {
    setTimeout(function () { checkForUpdate({ manual: false }); }, UPDATE_AUTO_DELAY);
  }

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  app.quit();
});
