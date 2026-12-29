'use strict';
/* 테스트용 가짜 서버 — soft-hub Supabase(LK 인증 · user_sync_data)와 Google Drive REST v3.
   실제 네트워크 없이 sync.js 의 토큰 갱신 · 클라우드 동기화 · Drive 백업을 검증한다. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

function readBody(req) {
  return new Promise(function (resolve) {
    const chunks = [];
    req.on('data', function (c) { chunks.push(c); });
    req.on('end', function () { resolve(Buffer.concat(chunks).toString('utf8')); });
  });
}

function createMockServer() {
  const state = {
    rows: new Map(),
    folderId: 'folder-1',
    files: new Map(),
    fileSeq: 0,
    accessSeq: 0,
    refreshSeq: 0,
    validAccess: new Set(),
    refreshTokens: new Map(),
    refreshCount: 0,
    refreshFail: '',         // 'invalid_grant' → 400
    force401: 0,             // 다음 REST 요청 n번을 401 로
    driveForce401: false,
    driveCalls: [],
    requests: [],
    user: { id: 'u-123', email: 'tester@example.com', user_metadata: { name: 'Tester' } }
  };

  function issueSession(refreshToken) {
    state.accessSeq += 1;
    state.refreshSeq += 1;
    const access = 'at-' + state.accessSeq;
    const refresh = refreshToken || ('rt-' + state.refreshSeq);
    state.validAccess.add(access);
    state.refreshTokens.set(refresh, state.user);
    return { access_token: access, token_type: 'bearer', expires_in: 3600, refresh_token: refresh, user: state.user };
  }

  function json(res, status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(payload === undefined ? '' : JSON.stringify(payload));
  }

  const server = http.createServer(function (req, res) {
    const url = new URL(req.url, 'http://127.0.0.1');
    const p = url.pathname;
    readBody(req).then(function (raw) {
      let body = null;
      try { body = raw ? JSON.parse(raw) : null; } catch (e) { body = raw; }
      state.requests.push({ method: req.method, path: p + url.search, headers: req.headers, body: body });
      const auth = String(req.headers.authorization || '');
      const token = auth.indexOf('Bearer ') === 0 ? auth.slice(7) : '';

      /* ---- auth ---- */
      if (p === '/auth/v1/token' && req.method === 'POST') {
        state.refreshCount += 1;
        if (state.refreshFail) return json(res, 400, { error: state.refreshFail, error_description: 'Invalid Refresh Token' });
        const rt = body && body.refresh_token;
        if (!state.refreshTokens.has(rt)) return json(res, 400, { error: 'invalid_grant', error_description: 'Invalid Refresh Token' });
        state.refreshTokens.delete(rt); /* 회전: 1회용 */
        const sess = issueSession();
        return json(res, 200, sess);
      }
      if (p === '/auth/v1/user' && req.method === 'GET') {
        if (!state.validAccess.has(token)) return json(res, 401, { message: 'invalid token' });
        return json(res, 200, state.user);
      }

      /* ---- user_sync_data ---- */
      if (p === '/rest/v1/user_sync_data') {
        if (!state.validAccess.has(token)) return json(res, 401, { message: 'JWT expired' });
        if (state.force401 > 0) { state.force401 -= 1; return json(res, 401, { message: 'JWT expired' }); }
        if (req.method === 'GET') {
          const m = /key=eq\.([^&]+)/.exec(url.search);
          const key = m ? decodeURIComponent(m[1]) : '';
          const row = state.rows.get(key);
          return json(res, 200, row ? [{ key: row.key, value: row.value, updated_at: new Date(row.updated_at).toISOString() }] : []);
        }
        if (req.method === 'POST') {
          const rows = Array.isArray(body) ? body : [body];
          rows.forEach(function (r) {
            if (!r || !r.key) return;
            state.rows.set(r.key, { user_id: r.user_id, key: r.key, value: r.value, updated_at: Date.now() });
          });
          res.writeHead(201);
          res.end('');
          return;
        }
      }

      /* ---- Drive ---- */
      if (p.indexOf('/drive/v3/') === 0 || p.indexOf('/upload/drive/v3/') === 0) {
        state.driveCalls.push({ method: req.method, path: p + url.search });
        if (state.driveForce401) return json(res, 401, { error: 'invalid_token' });
        if (!token) return json(res, 401, { error: 'missing' });

        if (p === '/drive/v3/files' && req.method === 'GET') {
          const q = url.searchParams.get('q') || '';
          if (q.indexOf('application/vnd.google-apps.folder') >= 0) {
            return json(res, 200, { files: [{ id: state.folderId, name: 'Soft Hub Backup' }] });
          }
          const m = /name = '([^']+)'/.exec(q);
          const name = m ? m[1] : '';
          const f = state.files.get(name);
          return json(res, 200, { files: f ? [{ id: f.id, name: f.name, modifiedTime: new Date().toISOString() }] : [] });
        }
        if (p === '/drive/v3/files' && req.method === 'POST') {
          if (body && body.mimeType === 'application/vnd.google-apps.folder') return json(res, 200, { id: state.folderId });
          state.fileSeq += 1;
          const id = 'file-' + state.fileSeq;
          const name = (body && body.name) || ('untitled-' + state.fileSeq);
          state.files.set(name, { id: id, name: name, content: '' });
          return json(res, 200, { id: id, name: name });
        }
        if (p === '/upload/drive/v3/files' && req.method === 'POST') {
          /* multipart/related: 메타(json) + 내용 */
          const ct = String(req.headers['content-type'] || '');
          const bm = /boundary=([^\s;]+)/.exec(ct);
          const boundary = bm ? bm[1] : '';
          const parts = raw.split('--' + boundary).filter(function (x) { return x && x.trim() !== '--' && x.trim() !== ''; });
          let meta = {};
          let metaSeen = false;
          let content = '';
          parts.forEach(function (part) {
            const idx = part.indexOf('\r\n\r\n');
            if (idx < 0) return;
            const head = part.slice(0, idx);
            const val = part.slice(idx + 4).replace(/\r\n$/, '');
            if (!metaSeen && head.indexOf('application/json') >= 0) {
              metaSeen = true;
              try { meta = JSON.parse(val); } catch (e) { meta = {}; }
            } else content = val;
          });
          state.fileSeq += 1;
          const id = 'file-' + state.fileSeq;
          const name = meta.name || ('untitled-' + state.fileSeq);
          state.files.set(name, { id: id, name: name, content: content });
          return json(res, 200, { id: id, name: name, modifiedTime: new Date().toISOString() });
        }
        if (p.indexOf('/upload/drive/v3/files/') === 0 && req.method === 'PATCH') {
          const id = p.slice('/upload/drive/v3/files/'.length);
          for (const f of state.files.values()) {
            if (f.id === id) { f.content = raw; return json(res, 200, { id: id, name: f.name }); }
          }
          return json(res, 404, { error: 'not found' });
        }
        if (/^\/drive\/v3\/files\/[^/]+$/.test(p) && req.method === 'GET') {
          const id = p.slice('/drive/v3/files/'.length);
          for (const f of state.files.values()) {
            if (f.id === id) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(f.content); return; }
          }
          return json(res, 404, { error: 'not found' });
        }
      }

      json(res, 404, { error: 'not-found', path: p });
    });
  });

  return {
    state: state,
    start: function () {
      return new Promise(function (resolve) {
        server.listen(0, '127.0.0.1', function () {
          const port = server.address().port;
          state.base = 'http://127.0.0.1:' + port;
          resolve(state.base);
        });
      });
    },
    stop: function () { return new Promise(function (resolve) { server.close(function () { resolve(); }); }); },
    issueSession: issueSession
  };
}

function tmpDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix || 'creamy-test-'));
}

function seedStore(dir, patch) {
  const data = Object.assign({
    lkUser: { id: 'u-123', email: 'tester@example.com', name: 'Tester' },
    lkSession: null,
    gdriveToken: null,
    gdriveEmail: 'tester@example.com',
    deviceId: 'pc_testdevice01',
    deviceName: 'Creamy Browser · Windows',
    pairCode: 'TEST-CODE',
    pairUpdatedAt: 1000,
    passSyncEnabled: false,
    passVault: '',
    settingsSeen: {},
    settingsFieldAt: {}
  }, patch || {});
  fs.writeFileSync(path.join(dir, 'creamy-sync.json'), JSON.stringify(data, null, 2));
  return data;
}

function readStore(dir) {
  return JSON.parse(fs.readFileSync(path.join(dir, 'creamy-sync.json'), 'utf8'));
}

module.exports = { createMockServer: createMockServer, tmpDir: tmpDir, seedStore: seedStore, readStore: readStore };
