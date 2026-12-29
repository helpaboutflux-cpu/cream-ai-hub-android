// Rich Electron stub for exercising desktop/main.js headlessly:
// downloads, GitHub Releases updater, and the LK auth bridge.
const path = require('path');
const { EventEmitter } = require('events');

const sent = [];
const calls = { openExternal: [], openPath: [], showItemInFolder: [], userAgents: [], quits: 0 };

class FakeWebContents extends EventEmitter {
  constructor(opts) {
    super();
    this.sent = [];
    this.id = (opts && opts.id) || 1;
    this.type = (opts && opts.type) || 'window';
    this.url = (opts && opts.url) || 'file:///app/renderer/index.html';
    this.windowOpenHandler = null;
  }
  on(name, fn) { super.on(name, fn); return this; }
  send(channel, payload) { this.sent.push([channel, payload]); sent.push([channel, payload]); }
  toggleDevTools() {}
  getType() { return this.type; }
  getId() { return this.id; }
  getURL() { return this.url; }
  getTitle() { return 'Creamy'; }
  downloadURL() {}
  setUserAgent(ua) { calls.userAgents.push(ua); }
  setWindowOpenHandler(fn) { this.windowOpenHandler = fn; }
  setBackgroundThrottling() {}
  isDestroyed() { return false; }
  printToPDF() { return Promise.resolve(Buffer.from('%PDF-1.4')); }
  print() {}
}

let wcSeq = 1;
class FakeBrowserWindow {
  constructor(opts) {
    this.opts = opts || {};
    this.webContents = new FakeWebContents({ id: 100 + wcSeq++, url: 'file:///app/renderer/index.html' });
    FakeBrowserWindow.instances.push(this);
  }
  setMenuBarVisibility() {}
  loadFile() { return Promise.resolve(); }
  loadURL() { return Promise.resolve(); }
  on() {}
  once() {}
  isDestroyed() { return false; }
  isMaximized() { return false; }
  maximize() {}
  unmaximize() {}
  minimize() {}
  close() {}
  setFullScreen() {}
  isFullScreen() { return false; }
}
FakeBrowserWindow.instances = [];

class FakeDownloadItem extends EventEmitter {
  constructor(opts) {
    super();
    const o = opts || {};
    this.filename = o.filename || 'file.bin';
    this.url = o.url || 'https://example.com/file.bin';
    this.total = Number(o.total) || 0;
    this.received = 0;
    this.state = 'progressing';
    this.savePath = '';
    this.cancelled = false;
    this.destroyed = false;
  }
  guard() { if (this.destroyed) throw new Error('Object has been destroyed'); }
  getFilename() { this.guard(); return this.filename; }
  getURL() { this.guard(); return this.url; }
  getTotalBytes() { this.guard(); return this.total; }
  getReceivedBytes() { this.guard(); return this.received; }
  getSavePath() { this.guard(); return this.savePath; }
  setSavePath(p) { this.savePath = p; }
  getState() { this.guard(); return this.state; }
  pause() {}
  resume() {}
  cancel() { this.cancelled = true; this.state = 'cancelled'; }
  progress(bytes) { this.received = bytes; this.emit('updated', {}, 'progressing'); }
  finish() { this.received = this.total; this.state = 'completed'; this.emit('done', {}, 'completed'); }
}

const ipcMain = {
  handlers: {},
  listeners: {},
  handle(channel, fn) { ipcMain.handlers[channel] = fn; },
  removeHandler(channel) { delete ipcMain.handlers[channel]; },
  on(channel, fn) { ipcMain.listeners[channel] = fn; }
};

const app = {
  whenReady() { return Promise.resolve(); },
  getPath(name) {
    const base = process.env.CB_TEST_USERDATA || path.join(process.cwd(), 'userdata');
    if (name === 'downloads') return path.join(base, 'downloads');
    if (name === 'temp') return path.join(base, 'temp');
    return base;
  },
  getVersion() { return process.env.CB_VERSION || '1.3.0'; },
  on(name, fn) { (app.__handlers[name] = app.__handlers[name] || []).push(fn); },
  once(name, fn) { app.on(name, fn); },
  emit(name, ...args) { (app.__handlers[name] || []).forEach((fn) => fn({}, ...args)); },
  quit() { calls.quits = calls.quits + 1; }
};

const appH = {};
app.__handlers = appH;

const defaultSession = Object.assign(new EventEmitter(), {
  permissionRequestHandler: null,
  permissionCheckHandler: null,
  devicePermissionHandler: null,
  setPermissionRequestHandler(fn) { this.permissionRequestHandler = fn; },
  setPermissionCheckHandler(fn) { this.permissionCheckHandler = fn; },
  setDevicePermissionHandler(fn) { this.devicePermissionHandler = fn; },
  getUserAgent() {
    return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) creamy-browser/1.2.1 Chrome/130.0.6723.58 Electron/33.2.0 Safari/537.36';
  },
  setUserAgent(ua) { calls.userAgents.push(ua); },
  webRequest: { onBeforeRequest() {} }
});

module.exports = {
  app,
  BrowserWindow: FakeBrowserWindow,
  FakeDownloadItem,
  ipcMain,
  session: { defaultSession, fromPartition: function () { return defaultSession; } },
  dialog: {
    showOpenDialog: async function () { return { canceled: true, filePaths: [] }; },
    showSaveDialog: async function () { return { canceled: true }; }
  },
  webContents: { fromId: function () { return null; } },
  Menu: { buildFromTemplate: function () { return { popup: function () {} }; } },
  shell: {
    openPath: function (p) { calls.openPath.push(p); return Promise.resolve(''); },
    showItemInFolder: function (p) { calls.showItemInFolder.push(p); },
    openExternal: function (u) { calls.openExternal.push(u); }
  },
  clipboard: {
    writeText: function (t) { calls.clipboard = t; },
    readText: function () { return calls.clipboard || ''; }
  },
  __sent: sent,
  __calls: calls,
  __app: app
};
