/* ============================================================
   Velo OS 0.1 Preview — os.js
   부팅 → 초기 설정(OOBE) → 잠금화면 → 홈 → 내장 앱 · 제어센터 · 최근 앱
   외부 라이브러리 0 (Pretendard 로컬 폰트, 순수 JS QR 생성)
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     helpers
     ------------------------------------------------------------ */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------------
     linear SVG icon set (1.8px stroke, round caps)
     ------------------------------------------------------------ */
  const ICONS = {
    wifi: '<path d="M2.5 9.5a14 14 0 0 1 19 0"/><path d="M5.5 12.8a9.6 9.6 0 0 1 13 0"/><path d="M8.6 16a5.2 5.2 0 0 1 6.8 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor" stroke="none"/>',
    bt: '<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/>',
    battery: '<rect x="2.5" y="7.5" width="16.5" height="9" rx="2.5"/><path d="M21.5 10.5v3"/><rect class="batt-fill" x="4.5" y="9.5" width="10" height="5" rx="1" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    volume: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>',
    'volume-mute': '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
    power: '<path d="M12 3v8"/><path d="M7.5 6.3a7.5 7.5 0 1 0 9 0"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5"/><path d="M4 4.5v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.3L20 15.5"/><path d="M20 19.5v-4h-4"/>',
    'chevron-up': '<path d="M6 14.5l6-6 6 6"/>',
    'chevron-down': '<path d="M6 9.5l6 6 6-6"/>',
    'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
    'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
    home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/>',
    recents: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="7" y="5.5" width="3.5" height="13" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5.5" width="3.5" height="13" rx="1.2" fill="currentColor" stroke="none"/>',
    prev: '<path d="M18 6l-9 6 9 6z" fill="currentColor" stroke="none"/><path d="M6 6v12"/>',
    next: '<path d="M6 6l9 6-9 6z" fill="currentColor" stroke="none"/><path d="M18 6v12"/>',
    pin: '<path d="M12 21s7-5.8 7-11.5a7 7 0 1 0-14 0C5 15.2 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    clipboard: '<rect x="6" y="4.5" width="12" height="16" rx="2.5"/><path d="M9.5 4.5V3.5h5v1"/><path d="M9 11h6M9 15h4"/>',
    folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    doc: '<path d="M7 3.5h7l4 4v13h-11z"/><path d="M14 3.5v4h4"/><path d="M9.5 12h5M9.5 15.5h5"/>',
    calc: '<rect x="5.5" y="3" width="13" height="18" rx="2.5"/><path d="M8.5 7h7"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    bag: '<path d="M5.5 8h13l1 12.5h-15z"/><path d="M9 10V6.8a3 3 0 0 1 6 0V10"/>',
    spark: '<path d="M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9z"/><path d="M18.5 4.5v3M17 6h3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    'check-circle': '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.2l2.6 2.6 4.8-5.2"/>',
    external: '<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5L11 13"/><path d="M18 14.5v3.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5"/>',
    embed: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 9h17"/><path d="M8.5 12.5L6.5 14.5l2 2M15.5 12.5l2 2-2 2"/>',
    rotate: '<rect x="9.2" y="8.6" width="5.6" height="7.4" rx="1.4"/><path d="M19.5 6.2A8.4 8.4 0 0 0 5 4.8"/><path d="M4.8 2.2v3h3"/><path d="M4.5 17.8A8.4 8.4 0 0 0 19 19.2"/><path d="M19.2 21.8v-3h-3"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".5" fill="currentColor" stroke="none"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    backspace: '<path d="M9 5.5h10.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5.5-6.5z"/><path d="M11.5 9.5l5 5M16.5 9.5l-5 5"/>',
    package: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17.5l5-4.5 3.5 3 2.5-2 4 3.5"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    qr: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20.5 14v.01M14 20.5h3M20.5 17.5v3"/>'
  };

  function icon(name, size) {
    const s = size || 20;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function hydrateIcons(root) {
    $$('[data-ic]', root || document).forEach((el) => {
      const sz = Number(el.dataset.size) || 20;
      el.innerHTML = icon(el.dataset.ic, sz);
      el.classList.add('ic');
      el.removeAttribute('data-ic');
    });
  }

  /* ------------------------------------------------------------
     pure-JS QR encoder (byte mode · ECC M · versions 1–10)
     ------------------------------------------------------------ */
  const QR = (function () {
    const ECC_M = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
    const BLK_M = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };

    function rawModules(v) {
      let r = (16 * v + 128) * v + 64;
      if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; }
      if (v >= 7) r -= 36;
      return r;
    }
    function mul(x, y) {
      let z = 0;
      for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
      return z & 0xFF;
    }
    function divisor(deg) {
      const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1;
      for (let i = 0; i < deg; i++) {
        for (let j = 0; j < deg; j++) { r[j] = mul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; }
        root = mul(root, 2);
      }
      return r;
    }
    function remainder(data, div) {
      const r = new Array(div.length).fill(0);
      for (let k = 0; k < data.length; k++) {
        const f = data[k] ^ r.shift(); r.push(0);
        for (let i = 0; i < div.length; i++) r[i] ^= mul(div[i], f);
      }
      return r;
    }
    const getBit = (x, i) => ((x >>> i) & 1) !== 0;

    function encode(text) {
      const bytes = Array.from(new TextEncoder().encode(text));
      let version = 0;
      for (let v = 1; v <= 10; v++) {
        const dataCw = (rawModules(v) >> 3) - ECC_M[v] * BLK_M[v];
        const cci = v <= 9 ? 8 : 16;
        if (4 + cci + bytes.length * 8 <= dataCw * 8) { version = v; break; }
      }
      if (!version) throw new Error('QR payload too long');
      const rawCw = rawModules(version) >> 3;
      const dataCw = rawCw - ECC_M[version] * BLK_M[version];
      const bits = [];
      const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
      push(4, 4); push(bytes.length, version <= 9 ? 8 : 16);
      bytes.forEach((b) => push(b, 8));
      const cap = dataCw * 8;
      for (let i = 0; i < 4 && bits.length < cap; i++) bits.push(0);
      while (bits.length % 8) bits.push(0);
      const data = [];
      for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
      for (let p = 0xEC; data.length < dataCw; p ^= 0xEC ^ 0x11) data.push(p);
      // blocks + ECC + interleave
      const nb = BLK_M[version], eccLen = ECC_M[version], div = divisor(eccLen);
      const shortLen = Math.floor(rawCw / nb), numShort = nb - (rawCw % nb);
      const blocks = []; let off = 0;
      for (let i = 0; i < nb; i++) {
        const len = shortLen - eccLen + (i < numShort ? 0 : 1);
        const d = data.slice(off, off + len); off += len;
        blocks.push({ d: d, e: remainder(d, div) });
      }
      const out = [];
      const maxD = Math.max.apply(null, blocks.map((b) => b.d.length));
      for (let i = 0; i < maxD; i++) for (let k = 0; k < blocks.length; k++) if (i < blocks[k].d.length) out.push(blocks[k].d[i]);
      for (let i = 0; i < eccLen; i++) for (let k = 0; k < blocks.length; k++) out.push(blocks[k].e[i]);
      // matrix
      const size = version * 4 + 17;
      const mods = Array.from({ length: size }, () => new Array(size).fill(false));
      const fn = Array.from({ length: size }, () => new Array(size).fill(false));
      const set = (x, y, v) => { mods[y][x] = v; fn[y][x] = true; };
      for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
      const finder = (cx, cy) => {
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const xx = cx + dx, yy = cy + dy;
          if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          set(xx, yy, d !== 2 && d !== 4);
        }
      };
      finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
      const pos = ALIGN[version];
      for (let i = 0; i < pos.length; i++) for (let j = 0; j < pos.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) continue;
        const cx = pos[i], cy = pos[j];
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
      const putFormat = (m, mask, mark) => {
        const d = mask; let rem = d;
        for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
        const bv = ((d << 10) | rem) ^ 0x5412;
        const sf = (x, y, v) => { m[y][x] = v; if (mark) fn[y][x] = true; };
        for (let i = 0; i <= 5; i++) sf(8, i, getBit(bv, i));
        sf(8, 7, getBit(bv, 6)); sf(8, 8, getBit(bv, 7)); sf(7, 8, getBit(bv, 8));
        for (let i = 9; i < 15; i++) sf(14 - i, 8, getBit(bv, i));
        for (let i = 0; i < 8; i++) sf(size - 1 - i, 8, getBit(bv, i));
        for (let i = 8; i < 15; i++) sf(8, size - 15 + i, getBit(bv, i));
        sf(8, size - 8, true);
      };
      putFormat(mods, 0, true);
      if (version >= 7) {
        let rem = version;
        for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
        const bv = (version << 12) | rem;
        for (let i = 0; i < 18; i++) {
          const bit = getBit(bv, i), a = size - 11 + (i % 3), b = Math.floor(i / 3);
          mods[b][a] = bit; mods[a][b] = bit; fn[b][a] = true; fn[a][b] = true;
        }
      }
      // place data bits (right-to-left, 2 col zigzag, skip timing col 6)
      let bi = 0;
      for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
          const x = right - j, upward = ((right + 1) & 2) === 0, y = upward ? size - 1 - vert : vert;
          if (!fn[y][x] && bi < out.length * 8) { mods[y][x] = getBit(out[bi >>> 3], 7 - (bi & 7)); bi++; }
        }
      }
      const maskFns = [
        (x, y) => (x + y) % 2 === 0,
        (x, y) => y % 2 === 0,
        (x, y) => x % 3 === 0,
        (x, y) => (x + y) % 3 === 0,
        (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
        (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
        (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0,
        (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0
      ];
      const pat = [true, false, true, true, true, false, true];
      function penalty(m) {
        let p = 0, dark = 0;
        for (let y = 0; y < size; y++) { let run = 1; for (let x = 1; x <= size; x++) { if (x < size && m[y][x] === m[y][x - 1]) run++; else { if (run >= 5) p += 3 + run - 5; run = 1; } } }
        for (let x = 0; x < size; x++) { let run = 1; for (let y = 1; y <= size; y++) { if (y < size && m[y][x] === m[y - 1][x]) run++; else { if (run >= 5) p += 3 + run - 5; run = 1; } } }
        for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
        const scan = (get) => {
          for (let a = 0; a < size; a++) for (let b = 0; b <= size - 7; b++) {
            let ok = true;
            for (let k = 0; k < 7; k++) if (get(a, b + k) !== pat[k]) { ok = false; break; }
            if (!ok) continue;
            let pre = true, post = true;
            for (let k = 1; k <= 4; k++) { if (b - k >= 0 && get(a, b - k)) pre = false; if (b + 6 + k < size && get(a, b + 6 + k)) post = false; }
            if (pre || post) p += 40;
          }
        };
        scan((a, b) => m[a][b]); scan((a, b) => m[b][a]);
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (m[y][x]) dark++;
        const total = size * size;
        p += Math.ceil(Math.abs(dark * 20 - total * 10) / total) * 10;
        return p;
      }
      let best = null, bestP = Infinity, bestMask = 0;
      for (let mask = 0; mask < 8; mask++) {
        const m = mods.map((r) => r.slice());
        putFormat(m, mask, false);
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && maskFns[mask](x, y)) m[y][x] = !m[y][x];
        const pn = penalty(m);
        if (pn < bestP) { bestP = pn; best = m; bestMask = mask; }
      }
      return { size: size, version: version, mask: bestMask, modules: best };
    }

    function svg(text) {
      const q = encode(text), qz = 4, N = q.size + qz * 2;
      let d = '';
      for (let y = 0; y < q.size; y++) {
        let x = 0;
        while (x < q.size) {
          if (!q.modules[y][x]) { x++; continue; }
          let w = 1; while (x + w < q.size && q.modules[y][x + w]) w++;
          d += 'M' + (x + qz) + ' ' + (y + qz) + 'h' + w + 'v1h-' + w + 'z';
          x += w;
        }
      }
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + N + ' ' + N + '" shape-rendering="crispEdges" role="img" aria-label="Velo Wearable 페어링 QR 코드"><rect width="' + N + '" height="' + N + '" fill="#ffffff"/><path d="' + d + '" fill="#111114"/></svg>';
    }
    return { encode: encode, svg: svg };
  })();

  /* ------------------------------------------------------------
     constants
     ------------------------------------------------------------ */
  const LIVE = {
    base: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/',
    music: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomusic-web/',
    maps: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomaps-web/',
    store: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store/',
    cream: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/'
  };
  const APPS = {
    music: { name: 'VeloMusic', sub: 'YouTube 음악 플레이어', icon: 'music', tile: 'grad', live: LIVE.music },
    maps: { name: 'Velo Maps', sub: '지도 · 길찾기', icon: 'pin', tile: 'rose', live: LIVE.maps },
    folio: { name: 'Folio', sub: '한글 문서 리더·편집기', icon: 'doc', tile: 'ink', live: null },
    store: { name: 'Velo Store', sub: 'APK 스토어', icon: 'bag', tile: 'amber', live: LIVE.store },
    cream: { name: 'Cream ai Hub', sub: 'AI 슈퍼앱', icon: 'spark', tile: 'soft', live: LIVE.cream },
    files: { name: '파일', sub: '저장소 탐색', icon: 'folder', tile: 'neutral' },
    calc: { name: '계산기', sub: '사칙연산', icon: 'calc', tile: 'line' },
    settings: { name: '설정', sub: 'Velo OS 설정', icon: 'gear', tile: 'neutral' }
  };
  const GRID = ['music', 'maps', 'folio', 'store', 'cream', 'files', 'calc', 'settings'];
  const DOCK = ['music', 'maps', 'cream', 'settings'];

  const SETUP_KEY = 'velo_os_setup_done';
  const KEY = 'velo-os-state-v1';
  const DEFAULTS = {
    theme: 'light', wall: 'flow', wifi: true, bt: true, s26: true, mirror: true, clip: false,
    pin: false, pinCode: '0000', brightness: 88, volume: 65, recents: [],
    displayMode: null, orient: 'portrait', lk: '', pairId: null, pairPin: null
  };

  /* ------------------------------------------------------------
     state
     ------------------------------------------------------------ */
  let S = (function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign({}, DEFAULTS, JSON.parse(raw));
    } catch (e) {}
    return Object.assign({}, DEFAULTS);
  })();

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function makePairId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = '';
    for (let i = 0; i < 8; i++) { s += chars[Math.floor(Math.random() * chars.length)]; if (i === 3) s += '-'; }
    return 'VOS-' + s;
  }
  function makePairPin() { return String(Math.floor(100000 + Math.random() * 900000)); }
  if (!S.pairId) S.pairId = makePairId();
  if (!S.pairPin) S.pairPin = makePairPin();
  if (!S.displayMode) S.displayMode = window.innerWidth >= 760 ? '7' : 'fit';
  save();

  const pairPayload = () => 'velo://pair?os=veloos&id=' + encodeURIComponent(S.pairId) + '&pin=' + S.pairPin;
  const pairCodeText = () => S.pairPin.slice(0, 3) + ' ' + S.pairPin.slice(3);
  const displayName = (m) => (m === '7' ? '7인치 · 720 × 1280' : m === '5' ? '5인치 · 540 × 960' : '전체화면 · 기기 맞춤');

  /* ------------------------------------------------------------
     DOM refs
     ------------------------------------------------------------ */
  const osEl = $('#os');
  const device = $('#device');
  const deviceWrap = $('#device-wrap');
  const deviceLabel = $('#device-label');
  const lockInner = $('#lock-inner');
  const appStage = $('#app-stage');
  const appBody = $('#app-body');
  const recentsEl = $('#recents');
  const controlEl = $('#control');
  const ccSheet = $('#cc-sheet');
  const setupEl = $('#setup');

  let view = 'boot';
  let currentApp = null;
  let appBack = null;
  let embedOn = false;
  let controlOpen = false;
  let recentsPrev = null;
  let suppressClick = false;
  let layoutInfo = { w: 390, h: 844, scalePct: 100, mode: 'fit', orient: 'portrait' };

  /* ------------------------------------------------------------
     layout (7-inch 720×1280 / 5-inch 540×960 / fit)
     ------------------------------------------------------------ */
  function layout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const mode = S.displayMode;
    let W, H, root, scale = 1, vwOs, vhOs;
    osEl.classList.remove('wide', 'landscape');
    if (mode === 'fit') {
      device.classList.remove('framed');
      deviceLabel.hidden = true;
      W = vw; H = vh;
      const aspect = vw / vh;
      root = aspect > 1.3 ? Math.min(vw / 844, vh / 390) * 16 * 0.95 : Math.min(vw / 390, vh / 844) * 16;
      root = Math.max(13.5, Math.min(root, 30));
      deviceWrap.style.width = W + 'px'; deviceWrap.style.height = H + 'px';
      device.style.width = W + 'px'; device.style.height = H + 'px';
      device.style.transform = 'none';
      vwOs = W; vhOs = H;
      layoutInfo = { w: W, h: H, scalePct: 100, mode: mode, orient: vw > vh ? 'landscape' : 'portrait' };
    } else {
      const base = mode === '7' ? [720, 1280] : [540, 960];
      W = S.orient === 'landscape' ? base[1] : base[0];
      H = S.orient === 'landscape' ? base[0] : base[1];
      const framed = vw >= 760;
      device.classList.add('framed');
      const padX = framed ? 56 : 0;
      const padY = framed ? 76 : 44;
      scale = Math.min((vw - padX) / W, (vh - padY) / H, 1);
      scale = Math.max(scale, 0.15);
      deviceWrap.style.width = (W * scale) + 'px'; deviceWrap.style.height = (H * scale) + 'px';
      device.style.width = W + 'px'; device.style.height = H + 'px';
      device.style.transform = 'scale(' + scale + ')';
      root = mode === '7' ? 20 : 16;
      deviceLabel.hidden = false;
      deviceLabel.textContent = (mode === '7' ? '7인치' : '5인치') + ' · ' + W + ' × ' + H + ' ' + (S.orient === 'landscape' ? '가로' : '세로') + ' · ' + Math.round(scale * 100) + '% 표시';
      vwOs = W; vhOs = H;
      layoutInfo = { w: W, h: H, scalePct: Math.round(scale * 100), mode: mode, orient: S.orient };
    }
    document.documentElement.style.fontSize = root.toFixed(2) + 'px';
    osEl.classList.toggle('wide', W / root >= 32);
    osEl.classList.toggle('landscape', W > H);
    syncDisplayUI();
  }

  function syncDisplayUI() {
    $$('#cc-seg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === S.displayMode));
    const ccNow = $('#cc-d-now');
    if (ccNow) ccNow.textContent = S.displayMode === 'fit' ? '전체화면 · ' + layoutInfo.w + ' × ' + layoutInfo.h : displayName(S.displayMode);
    const rot = $('#cc-rotate');
    if (rot) {
      rot.classList.toggle('off', S.displayMode === 'fit');
      $('#cc-orient-txt').textContent = S.displayMode === 'fit' ? '기기 방향' : (S.orient === 'landscape' ? '가로' : '세로');
    }
    refreshSettings();
  }

  function setDisplayMode(mode) {
    if (['7', '5', 'fit'].indexOf(mode) < 0) return;
    S.displayMode = mode; save(); layout();
  }
  function setOrient(o) {
    if (S.displayMode === 'fit') return;
    S.orient = o === 'landscape' ? 'landscape' : 'portrait'; save(); layout();
  }
  function toggleOrient() {
    if (S.displayMode === 'fit') return;
    S.orient = S.orient === 'landscape' ? 'portrait' : 'landscape'; save(); layout();
  }

  /* ------------------------------------------------------------
     applyState
     ------------------------------------------------------------ */
  function setToggle(id, on, stateText) {
    const el = $('#' + id); if (!el) return;
    el.setAttribute('aria-checked', on ? 'true' : 'false');
    const st = $('#' + id + '-state'); if (st) st.textContent = stateText;
  }
  function setRangeFill(input, pct) { input.style.setProperty('--val', pct.toFixed(1) + '%'); }

  function applyState() {
    const html = document.documentElement;
    html.dataset.theme = S.theme;
    html.dataset.wall = S.wall;
    $('#dim').style.opacity = (((100 - S.brightness) / 100) * 0.72).toFixed(3);
    $('#sb-wifi').classList.toggle('off', !S.wifi);
    $('#sb-bt').classList.toggle('off', !S.bt);
    $('#sb-wear').classList.toggle('off', !S.s26);
    const ww = $('#wg-wear');
    ww.classList.toggle('off', !S.s26);
    $('#wg-wear-on').innerHTML = '<i></i>' + (S.s26 ? '연결됨' : '연결 안 됨');
    $('#wg-wear-desc').textContent = '알림 미러링 ' + (S.mirror ? '켜짐' : '꺼짐') + ' · 클립보드 공유 ' + (S.clip ? '켜짐' : '꺼짐');
    setToggle('tg-wifi', S.wifi, S.wifi ? 'Velo-5G 연결됨' : '꺼짐');
    setToggle('tg-bt', S.bt, S.bt ? 'S26 · 켜짐' : '꺼짐');
    setToggle('tg-s26', !!S.s26, s26Busy ? '페어링 중…' : (S.s26 ? '연결됨 · 78%' : '연결 안 됨'));
    setToggle('tg-theme', S.theme === 'dark', S.theme === 'dark' ? '켜짐' : '꺼짐');
    const br = $('#bright-range'), vr = $('#vol-range');
    br.value = S.brightness; vr.value = S.volume;
    setRangeFill(br, (S.brightness - 10) / 90 * 100); setRangeFill(vr, S.volume);
    $('#bright-val').textContent = S.brightness + '%';
    $('#vol-val').textContent = S.volume + '%';
    $('#vol-ic').innerHTML = '<span class="ic">' + icon(S.volume === 0 ? 'volume-mute' : 'volume', 16) + '</span>';
    updateNav();
    save();
    refreshSettings();
  }

  /* ------------------------------------------------------------
     clock · weather · battery · player
     ------------------------------------------------------------ */
  const DAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  const TRACKS = [
    { t: '새벽의 온도', a: 'Velo Sessions', d: 222 },
    { t: 'Flow State', a: 'Velo Sessions', d: 248 },
    { t: '오렌지 스카이', a: 'Velo Sessions', d: 195 },
    { t: 'Water Flow', a: 'Velo Sessions', d: 301 }
  ];
  const P = { i: 0, playing: false, pos: 0 };

  function fmtTime(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + pad2(s % 60); }

  function tick() {
    const d = new Date();
    const hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    const dateTxt = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DAYS[d.getDay()];
    $('#lock-clock').textContent = hm;
    $('#sb-time').textContent = hm;
    $('#wg-clock').textContent = hm;
    $('#cc-clock').textContent = hm;
    $('#lock-date').textContent = dateTxt;
    $('#wg-date').textContent = dateTxt;
    if (P.playing) {
      P.pos++;
      if (P.pos >= TRACKS[P.i].d) { P.i = (P.i + 1) % TRACKS.length; P.pos = 0; }
      syncPlayerProgress();
    }
  }

  function syncPlayerProgress() {
    const t = TRACKS[P.i];
    const pct = Math.min(100, P.pos / t.d * 100);
    $$('[data-p-bar]').forEach((el) => { el.style.width = pct.toFixed(1) + '%'; });
    $$('[data-p-pos]').forEach((el) => { el.textContent = fmtTime(P.pos); });
    $$('[data-p-dur]').forEach((el) => { el.textContent = fmtTime(t.d); });
  }
  function syncPlayer() {
    $$('[data-p-title]').forEach((el) => { el.textContent = TRACKS[P.i].t; });
    $$('[data-p-artist]').forEach((el) => { el.textContent = TRACKS[P.i].a; });
    $$('[data-p-play]').forEach((el) => { el.innerHTML = icon(P.playing ? 'pause' : 'play', Number(el.dataset.size) || 16); });
    $$('[data-p-toggle]').forEach((el) => { el.setAttribute('aria-label', P.playing ? '일시정지' : '재생'); });
    $$('[data-track]').forEach((el) => { el.classList.toggle('on', Number(el.dataset.track) === P.i); });
    syncPlayerProgress();
  }
  function togglePlay() { P.playing = !P.playing; syncPlayer(); }
  function nextTrack() { P.i = (P.i + 1) % TRACKS.length; P.pos = 0; syncPlayer(); }
  function prevTrack() {
    if (P.pos > 3) { P.pos = 0; } else { P.i = (P.i - 1 + TRACKS.length) % TRACKS.length; P.pos = 0; }
    syncPlayer();
  }
  function setTrack(i) { if (i < 0 || i >= TRACKS.length) return; P.i = i; P.pos = 0; P.playing = true; syncPlayer(); }

  function bindPlayerButtons(root) {
    $$('[data-p-toggle]', root).forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); }));
    $$('[data-p-prev]', root).forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); prevTrack(); }));
    $$('[data-p-next]', root).forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(); }));
  }

  const WMO = { 0: '맑음', 1: '대체로 맑음', 2: '구름 조금', 3: '흐림', 45: '안개', 48: '안개', 51: '이슬비', 53: '이슬비', 55: '이슬비', 56: '어는 이슬비', 57: '어는 이슬비', 61: '비', 63: '비', 65: '강한 비', 66: '어는 비', 67: '어는 비', 71: '눈', 73: '눈', 75: '강한 눈', 77: '눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 85: '소낙눈', 86: '소낙눈', 95: '뇌우', 96: '뇌우', 99: '뇌우' };
  async function loadWeather() {
    try {
      const u = 'https://api.open-meteo.com/v1/forecast?latitude=37.4979&longitude=127.0276&current=temperature_2m,weather_code,apparent_temperature&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FSeoul&forecast_days=1';
      const r = await fetch(u);
      if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json();
      const t = Math.round(j.current.temperature_2m);
      const hi = Math.round(j.daily.temperature_2m_max[0]);
      const lo = Math.round(j.daily.temperature_2m_min[0]);
      $('#wg-temp').textContent = t + '°';
      $('#wg-cond').textContent = (WMO[j.current.weather_code] || '날씨') + ' · 최고 ' + hi + '° 최저 ' + lo + '°';
    } catch (e) {
      $('#wg-temp').textContent = '--°';
      $('#wg-cond').textContent = '날씨를 불러올 수 없음 · 눌러서 다시 시도';
    }
  }

  async function loadBattery() {
    try {
      if (!navigator.getBattery) return;
      const b = await navigator.getBattery();
      const paint = () => {
        const pct = Math.round(b.level * 100);
        $('#sb-batt-txt').textContent = pct + '%';
        $$('.batt-fill').forEach((r) => r.setAttribute('width', (12.5 * pct / 100).toFixed(2)));
        const holder = $('.sb-batt');
        holder.classList.toggle('charging', !!b.charging);
        holder.setAttribute('title', b.charging ? '충전 중' : '배터리');
      };
      paint();
      b.addEventListener('levelchange', paint);
      b.addEventListener('chargingchange', paint);
    } catch (e) {}
  }

  /* ------------------------------------------------------------
     views & navigation
     ------------------------------------------------------------ */
  function setView(v) {
    view = v;
    osEl.dataset.view = v;
    updateNav();
  }
  function updateNav() {
    const back = $('#nav-back'), home = $('#nav-home'), rec = $('#nav-recents');
    const canBack = view === 'app' || view === 'recents';
    back.classList.toggle('dim', !canBack);
    home.classList.toggle('on', view === 'home');
    rec.classList.toggle('on', view === 'recents');
  }

  /* boot splash (1s) */
  let bootTimers = [];
  function runBoot(done) {
    bootTimers.forEach(clearTimeout); bootTimers = [];
    const boot = $('#boot');
    boot.classList.remove('out');
    const bar = $('.boot-bar i', boot);
    if (bar) { bar.style.animation = 'none'; void boot.offsetWidth; bar.style.animation = ''; }
    setView('boot');
    bootTimers.push(setTimeout(() => {
      boot.classList.add('out');
      bootTimers.push(setTimeout(() => { if (view === 'boot') done(); }, 300));
    }, 1000));
  }

  /* lock screen */
  let pinEntry = '';
  function renderPin() {
    $$('#pin-dots i').forEach((d, i) => d.classList.toggle('on', i < pinEntry.length));
    const msg = $('#pin-msg');
    if (msg && !msg.classList.contains('err')) msg.textContent = 'PIN 4자리를 입력하세요';
  }
  function showLock() {
    setView('lock');
    pinEntry = '';
    const msg = $('#pin-msg'); if (msg) msg.classList.remove('err');
    renderPin();
    lockInner.style.transform = ''; lockInner.style.opacity = '';
    $('#pin-pad').hidden = !S.pin;
    $('#lock-swipe').hidden = !!S.pin;
  }
  function unlockNow() {
    pinEntry = '';
    setView('home');
  }
  function pinPress(key) {
    $('#pin-msg').classList.remove('err');
    if (key === 'del') { pinEntry = pinEntry.slice(0, -1); renderPin(); return; }
    if (pinEntry.length >= 4) return;
    pinEntry += key;
    renderPin();
    if (pinEntry.length === 4) {
      if (pinEntry === S.pinCode) {
        setTimeout(() => { if (view === 'lock') unlockNow(); }, 140);
      } else {
        const msg = $('#pin-msg');
        msg.textContent = 'PIN이 올바르지 않습니다'; msg.classList.add('err');
        const pad = $('#pin-pad');
        pad.classList.remove('shake'); void pad.offsetWidth; pad.classList.add('shake');
        setTimeout(() => { pinEntry = ''; renderPin(); }, 460);
      }
    }
  }

  /* open app / home */
  function tileHTML(id, variant) {
    const a = APPS[id];
    const cls = variant === 'sm' ? 'tile-sm' : (variant === 'md' ? 'tile-md' : '');
    return '<span class="tile t-' + a.tile + ' ' + cls + '">' + icon(a.icon, 26) + '</span>';
  }
  function buildHeadActions(id) {
    const app = APPS[id]; const el = $('#app-head-actions');
    let h = '';
    if (app.live) {
      h += '<button type="button" class="head-btn" id="btn-embed" aria-pressed="false">' + icon('embed', 14) + '임베드</button>';
      h += '<a class="head-btn head-primary" href="' + app.live + '" target="_blank" rel="noopener">' + icon('external', 14) + '라이브 열기</a>';
    }
    if (id === 'folio') {
      h += '<a class="head-btn head-primary" href="' + LIVE.store + '" target="_blank" rel="noopener">' + icon('external', 14) + 'Velo Store</a>';
    }
    el.innerHTML = h;
    const eb = $('#btn-embed');
    if (eb) eb.addEventListener('click', toggleEmbed);
  }
  function toggleEmbed() {
    const app = APPS[currentApp];
    if (!app || !app.live) return;
    embedOn = !embedOn;
    const eb = $('#btn-embed');
    if (eb) { eb.setAttribute('aria-pressed', embedOn ? 'true' : 'false'); eb.innerHTML = icon('embed', 14) + (embedOn ? '미리보기' : '임베드'); }
    if (embedOn) {
      appBody.className = 'app-body embed';
      appBody.innerHTML = '<div class="embed-wrap"><div class="embed-bar">' + icon('external', 12) + '<span>' + esc(app.live) + '</span></div><iframe class="embed-frame" src="' + app.live + '" title="' + esc(app.name) + ' 라이브" loading="lazy" referrerpolicy="no-referrer"></iframe></div>';
      appBack = () => { toggleEmbed(); return true; };
    } else {
      appBody.className = 'app-body';
      mountApp(currentApp);
    }
  }
  function openApp(id, opts) {
    const app = APPS[id]; if (!app) return;
    closeControl();
    hideRecents(true);
    currentApp = id; embedOn = false; appBack = null;
    S.recents = [id].concat(S.recents.filter((x) => x !== id)).slice(0, 6);
    save();
    $('#app-head-tile').innerHTML = tileHTML(id, 'head');
    $('#app-head-name').textContent = app.name;
    buildHeadActions(id);
    mountApp(id);
    appBody.scrollTop = 0;
    appStage.hidden = false;
    void appStage.offsetWidth;
    appStage.classList.add('show');
    appBody.classList.remove('enter'); void appBody.offsetWidth; appBody.classList.add('enter');
    setView('app');
    if (opts && opts.section) {
      setTimeout(() => {
        if (currentApp !== id) return;
        const el = $('#' + opts.section);
        if (el) appBody.scrollTo({ top: Math.max(0, el.offsetTop - 14), behavior: 'smooth' });
      }, 140);
    }
  }
  function goHome() {
    hideRecents(true);
    closeControl();
    if (view === 'app' || currentApp) {
      appStage.classList.remove('show');
      const st = appStage;
      setTimeout(() => { if (view !== 'app') st.hidden = true; }, 320);
      currentApp = null; appBack = null; embedOn = false;
    }
    setView('home');
  }
  function goBack() {
    if (controlOpen) { closeControl(); return; }
    if (view === 'recents') { closeRecents(); return; }
    if (view === 'app') {
      if (typeof appBack === 'function' && appBack()) return;
      goHome(); return;
    }
  }
  function lockNow() {
    closeControl();
    hideRecents(true);
    appStage.classList.remove('show');
    appStage.hidden = true;
    currentApp = null; appBack = null; embedOn = false;
    showLock();
  }
  function reboot() {
    closeControl();
    hideRecents(true);
    appStage.classList.remove('show');
    appStage.hidden = true;
    currentApp = null; appBack = null; embedOn = false;
    runBoot(afterBoot);
  }
  function afterBoot() {
    if (!localStorage.getItem(SETUP_KEY)) openSetup({ first: true });
    else showLock();
  }

  /* ------------------------------------------------------------
     recents (multitasking)
     ------------------------------------------------------------ */
  function openRecents() {
    if (view === 'recents' || view === 'boot' || view === 'setup' || view === 'lock') return;
    closeControl();
    recentsPrev = view === 'app' ? 'app' : 'home';
    renderRecents();
    recentsEl.hidden = false;
    void recentsEl.offsetWidth;
    recentsEl.classList.add('show');
    setView('recents');
  }
  function hideRecents(instant) {
    if (recentsEl.hidden) return;
    recentsEl.classList.remove('show');
    if (instant) recentsEl.hidden = true;
    else setTimeout(() => { if (view !== 'recents') recentsEl.hidden = true; }, 320);
  }
  function closeRecents() {
    hideRecents();
    setView(recentsPrev === 'app' ? 'app' : 'home');
  }
  function removeRecent(id) {
    S.recents = S.recents.filter((x) => x !== id);
    save();
    renderRecents();
  }
  function renderRecents() {
    const cards = $('#rec-cards');
    $('#rec-clear').disabled = S.recents.length === 0;
    if (!S.recents.length) {
      cards.innerHTML = '<div class="rec-empty">' + icon('recents', 34) + '<b>최근에 연 앱이 없습니다</b><span>앱을 열면 여기에 카드가 쌓입니다</span></div>';
      return;
    }
    cards.innerHTML = S.recents.map((id) => {
      const a = APPS[id];
      return '<div class="rec-card" data-rec="' + id + '" role="button" tabindex="0" aria-label="' + esc(a.name) + ' 카드">' +
        '<div class="rec-prev">' + tileHTML(id) + '</div>' +
        '<div class="rec-bar">' + tileHTML(id, 'sm') + '<span class="rec-name">' + esc(a.name) + '</span>' +
        '<button type="button" class="rec-close" data-rec-close="' + id + '" aria-label="' + esc(a.name) + ' 닫기">' + icon('x', 14) + '</button></div>' +
        '</div>';
    }).join('');
    $$('.rec-card', cards).forEach((el) => bindRecCard(el, el.dataset.rec));
    $$('[data-rec-close]', cards).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); removeRecent(b.dataset.recClose); }));
  }
  function bindRecCard(el, id) {
    let sy = 0, dy = 0, drag = false, moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.rec-close')) return;
      drag = true; moved = false; sy = e.clientY; dy = 0;
      el.style.transition = 'none';
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      dy = e.clientY - sy;
      const d = dy < 0 ? dy : dy * 0.3;
      el.style.transform = 'translateY(' + d.toFixed(1) + 'px)';
      el.style.opacity = String(Math.max(0.3, 1 - Math.abs(d) / 280));
      if (Math.abs(dy) > 10) moved = true;
    });
    const end = () => {
      if (!drag) return;
      drag = false;
      el.style.transition = '';
      if (dy < -84) {
        el.style.transform = 'translateY(-120%)'; el.style.opacity = '0';
        setTimeout(() => removeRecent(id), 260);
      } else {
        el.style.transform = ''; el.style.opacity = '';
        if (!moved) openApp(id);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openApp(id); } });
  }

  /* ------------------------------------------------------------
     control center
     ------------------------------------------------------------ */
  let s26Busy = false;
  function openControl() {
    if (view === 'boot' || view === 'setup' || view === 'lock' || controlOpen) return;
    controlOpen = true;
    controlEl.classList.add('open');
    controlEl.setAttribute('aria-hidden', 'false');
  }
  function closeControl() {
    if (!controlOpen) return;
    controlOpen = false;
    controlEl.classList.remove('open');
    controlEl.setAttribute('aria-hidden', 'true');
    ccSheet.style.transition = ''; ccSheet.style.transform = '';
  }
  function toggleS26() {
    if (s26Busy) return;
    if (S.s26) { S.s26 = false; applyState(); return; }
    s26Busy = true; applyState();
    setTimeout(() => { s26Busy = false; S.s26 = true; applyState(); }, 700);
  }
  function pairTestS26() {
    if (s26Busy) return;
    if (S.s26) { applyState(); return; }
    s26Busy = true;
    const b = $('[data-pair-test]'); if (b) { b.disabled = true; b.innerHTML = icon('refresh', 14) + '페어링 중…'; }
    const st = $('#tg-s26-state'); if (st) st.textContent = '페어링 중…';
    setTimeout(() => { s26Busy = false; S.s26 = true; applyState(); }, 700);
  }

  /* ------------------------------------------------------------
     apps: renderers
     ------------------------------------------------------------ */
  /* --- settings --- */
  let otaBusy = false, otaResult = '';
  function otaText() {
    if (otaBusy) return '업데이트 서버를 확인하는 중…';
    return otaResult || 'Velo OS 0.1 Preview · Target: Raspberry Pi 5';
  }
  function runOta() {
    if (otaBusy) return;
    otaBusy = true; otaResult = ''; refreshSettings();
    setTimeout(() => { otaBusy = false; otaResult = '최신 버전입니다 · 0.1 Preview (2026.12.21 확인)'; refreshSettings(); }, 1100);
  }
  function pairBlock() {
    return '<div class="pair-card">' +
      '<div class="pair-qr" data-payload="' + esc(pairPayload()) + '">' + QR.svg(pairPayload()) + '</div>' +
      '<div class="pair-info">' +
        '<div class="pair-k">' + icon('qr', 15) + '모바일로 연결</div>' +
        '<p class="pair-desc">갤럭시 S26 카메라나 Velo 앱으로 QR을 스캔하세요.</p>' +
        '<div class="pair-code"><span>페어링 코드</span><b>' + pairCodeText() + '</b></div>' +
        '<div class="pair-id">' + esc(S.pairId) + '</div>' +
      '</div></div>';
  }
  function modeOpt(mode, name, tag, desc) {
    const on = S.displayMode === mode;
    return '<button type="button" class="opt ' + (on ? 'on' : '') + '" data-set-mode="' + mode + '" role="radio" aria-checked="' + on + '">' +
      '<span class="opt-radio">' + (on ? icon('check', 12) : '') + '</span>' +
      '<span class="opt-text"><b>' + name + '<em>' + tag + '</em></b><span>' + desc + '</span></span></button>';
  }
  function wallOpt(id, label) {
    const on = S.wall === id;
    return '<button type="button" class="wall-opt ' + (on ? 'on' : '') + '" data-set-wall="' + id + '" aria-pressed="' + on + '">' +
      '<span class="wall-swatch sw-' + id + '"></span><span class="wall-name">' + label + '</span></button>';
  }
  function renderSettings() {
    const m = S.displayMode, o = S.orient;
    return '' +
    '<p class="sec-title">디스플레이</p>' +
    '<div class="set-group">' +
      '<div class="set-row">' +
        '<div class="set-label"><b>테마</b><span>라이트와 다크 모드를 즉시 바꿉니다</span></div>' +
        '<div class="seg" role="group" aria-label="테마">' +
          '<button type="button" data-set-theme="light" class="' + (S.theme === 'light' ? 'on' : '') + '">' + icon('sun', 14) + '라이트</button>' +
          '<button type="button" data-set-theme="dark" class="' + (S.theme === 'dark' ? 'on' : '') + '">' + icon('moon', 14) + '다크</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row set-col">' +
        '<div class="set-label"><b>화면 크기</b><span>7인치가 기본이며 5인치 컴팩트와 기기 맞춤을 지원합니다</span></div>' +
        '<div class="opt-list" role="radiogroup" aria-label="화면 크기">' +
          modeOpt('7', '7인치', '기본', '720 × 1280 · 라즈베리 파이 7인치 터치 디스플레이') +
          modeOpt('5', '5인치', '컴팩트', '540 × 960 · 작은 화면에 더 촘촘하게') +
          modeOpt('fit', '전체화면', '내 기기', '이 기기 화면에 가득 맞추기') +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><b>화면 방향</b><span>' + (m === 'fit' ? '전체화면에서는 기기 방향을 따릅니다' : '세로와 가로를 바꿉니다') + '</span></div>' +
        '<div class="seg ' + (m === 'fit' ? 'is-off' : '') + '" role="group" aria-label="화면 방향">' +
          '<button type="button" data-set-orient="portrait" class="' + (o === 'portrait' ? 'on' : '') + '">세로</button>' +
          '<button type="button" data-set-orient="landscape" class="' + (o === 'landscape' ? 'on' : '') + '">가로</button>' +
        '</div>' +
      '</div>' +
      '<div class="set-row"><div class="set-label"><b>배경 스타일</b><span>잠금화면과 홈의 컬러 블러를 바꿉니다</span></div></div>' +
      '<div class="wall-row">' + wallOpt('flow', 'Flow') + wallOpt('midnight', 'Midnight') + wallOpt('paper', 'Paper') + '</div>' +
      '<div class="set-note">' + icon('info', 14) + '<span>현재 OS 크기 ' + layoutInfo.w + ' × ' + layoutInfo.h + ' · 표시 배율 ' + layoutInfo.scalePct + '% · 창 ' + window.innerWidth + ' × ' + window.innerHeight + '</span></div>' +
    '</div>' +

    '<p class="sec-title">잠금 화면</p>' +
    '<div class="set-group">' +
      '<div class="set-row">' +
        '<div class="set-label"><b>PIN 잠금</b><span>켜면 잠금 해제에 PIN ' + esc(S.pinCode) + '을 요구합니다</span></div>' +
        '<button type="button" class="switch" data-toggle="pin" role="switch" aria-checked="' + (S.pin ? 'true' : 'false') + '" aria-label="PIN 잠금"></button>' +
      '</div>' +
    '</div>' +

    '<p class="sec-title" id="set-wearable">Velo Wearable</p>' +
    '<div class="set-group">' +
      '<div class="set-row">' +
        '<div class="set-label"><b>Galaxy S26</b><span>' + (S.s26 ? '연결됨 · 배터리 78% (시뮬레이션)' : '연결 안 됨 · 모바일 QR로 페어링합니다') + '</span></div>' +
        '<span class="set-val">' + (S.s26 ? '연결됨' : '연결 안 됨') + '</span>' +
      '</div>' +
      '<div class="set-pair">' + pairBlock() +
        '<div class="pair-actions">' +
          '<button type="button" class="btn-line btn-primary" data-pair-test>' + icon('check', 14) + '연결 완료 테스트</button>' +
          (S.s26 ? '<button type="button" class="btn-line" data-pair-off>' + icon('x', 14) + '연결 해제</button>' : '<span class="pair-hint">QR 스캔 또는 테스트로 연결</span>') +
        '</div>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><b>알림 미러링</b><span>폰 알림을 Velo OS 상단에 표시합니다</span></div>' +
        '<button type="button" class="switch" data-toggle="mirror" role="switch" aria-checked="' + (S.mirror ? 'true' : 'false') + '" aria-label="알림 미러링"></button>' +
      '</div>' +
      '<div class="set-row">' +
        '<div class="set-label"><b>클립보드 공유</b><span>폰과 Velo OS 사이에 복사한 내용을 이어 줍니다</span></div>' +
        '<button type="button" class="switch" data-toggle="clip" role="switch" aria-checked="' + (S.clip ? 'true' : 'false') + '" aria-label="클립보드 공유"></button>' +
      '</div>' +
    '</div>' +

    '<p class="sec-title">시스템</p>' +
    '<div class="set-group">' +
      '<div class="set-row"><div class="set-label"><b>버전</b></div><span class="set-val">Velo OS 0.1 Preview</span></div>' +
      '<div class="set-row"><div class="set-label"><b>대상 기기</b></div><span class="set-val">Raspberry Pi 5</span></div>' +
      '<div class="set-row"><div class="set-label"><b>디스플레이</b></div><span class="set-val">' + layoutInfo.w + ' × ' + layoutInfo.h + ' · ' + (layoutInfo.orient === 'landscape' ? '가로' : '세로') + '</span></div>' +
      '<div class="set-row"><div class="set-label"><b>LK 계정</b><span>' + (S.lk ? esc(S.lk) : '로그인 안 함 · 초기 설정에서 연결할 수 있습니다') + '</span></div><span class="set-val">' + (S.lk ? '연결됨' : '없음') + '</span></div>' +
      '<div class="set-row">' +
        '<div class="set-label"><b>소프트웨어 업데이트</b><span>' + esc(otaText()) + '</span></div>' +
        '<button type="button" class="btn-line" data-ota ' + (otaBusy ? 'disabled' : '') + '>' + (otaBusy ? '확인 중…' : '업데이트 확인') + '</button>' +
      '</div>' +
      '<div class="set-row set-col">' +
        '<div class="set-label"><b>초기 설정</b><span>환영합니다 화면부터 초기 설정을 다시 진행합니다</span></div>' +
        '<button type="button" class="btn-line" data-reopen-setup>' + icon('refresh', 14) + '초기 설정 화면 다시 열기</button>' +
      '</div>' +
      '<div class="set-note">' + icon('info', 14) + '<span>Velo OS 0.1 Preview · Target: Raspberry Pi 5</span></div>' +
    '</div>';
  }
  function refreshSettings() {
    if (currentApp === 'settings' && view === 'app' && !embedOn) {
      const st = appBody.scrollTop;
      appBody.innerHTML = renderSettings();
      appBody.scrollTop = st;
    }
  }

  /* --- calculator --- */
  const CALC = { cur: '0', acc: null, op: null, fresh: true, expr: '' };
  const COPS = { add: '+', sub: '−', mul: '×', div: '÷' };
  function calcCompute(a, b, op) {
    if (op === 'add') return a + b;
    if (op === 'sub') return a - b;
    if (op === 'mul') return a * b;
    if (op === 'div') return b === 0 ? null : a / b;
    return b;
  }
  function calcFmt(n) {
    if (!isFinite(n)) return '0';
    const v = parseFloat(n.toPrecision(12));
    return String(v === 0 ? 0 : v);
  }
  function syncCalc() {
    const c = $('#calc-cur'), x = $('#calc-expr');
    if (!c) return;
    c.textContent = CALC.cur; x.textContent = CALC.expr;
    c.classList.toggle('sm', CALC.cur.length > 9);
  }
  function calcKey(k) {
    if (/^[0-9]$/.test(k)) {
      if (CALC.fresh) { CALC.cur = k; CALC.fresh = false; }
      else if (CALC.cur.replace('-', '').replace('.', '').length < 12) CALC.cur = CALC.cur === '0' ? k : CALC.cur + k;
    } else if (k === 'dot') {
      if (CALC.fresh) { CALC.cur = '0.'; CALC.fresh = false; }
      else if (CALC.cur.indexOf('.') < 0) CALC.cur += '.';
    } else if (k === 'ac') {
      CALC.cur = '0'; CALC.acc = null; CALC.op = null; CALC.fresh = true; CALC.expr = '';
    } else if (k === 'del') {
      if (!CALC.fresh) { CALC.cur = CALC.cur.length > 1 ? CALC.cur.slice(0, -1) : '0'; if (CALC.cur === '-' || CALC.cur === '') CALC.cur = '0'; }
    } else if (k === 'neg') {
      if (CALC.cur !== '0') CALC.cur = CALC.cur.charAt(0) === '-' ? CALC.cur.slice(1) : '-' + CALC.cur;
    } else if (k === 'pct') {
      CALC.cur = calcFmt(parseFloat(CALC.cur) / 100); CALC.fresh = true;
    } else if (k === 'eq') {
      if (CALC.op && CALC.acc !== null) {
        const rhs = parseFloat(CALC.cur);
        const r = calcCompute(CALC.acc, rhs, CALC.op);
        if (r === null) {
          CALC.expr = calcFmt(CALC.acc) + ' ' + COPS[CALC.op] + ' ' + calcFmt(rhs) + ' · 0으로 나눌 수 없음';
          CALC.cur = '0'; CALC.acc = null; CALC.op = null; CALC.fresh = true;
        } else {
          CALC.expr = calcFmt(CALC.acc) + ' ' + COPS[CALC.op] + ' ' + calcFmt(rhs) + ' =';
          CALC.cur = calcFmt(r); CALC.acc = null; CALC.op = null; CALC.fresh = true;
        }
      }
    } else {
      const v = parseFloat(CALC.cur);
      if (CALC.op && CALC.acc !== null && !CALC.fresh) {
        const r = calcCompute(CALC.acc, v, CALC.op);
        if (r === null) {
          CALC.expr = calcFmt(CALC.acc) + ' ' + COPS[CALC.op] + ' ' + calcFmt(v) + ' · 0으로 나눌 수 없음';
          CALC.cur = '0'; CALC.acc = null; CALC.op = null; CALC.fresh = true; syncCalc(); return;
        }
        CALC.acc = r; CALC.cur = calcFmt(r);
      } else if (CALC.acc === null) {
        CALC.acc = v;
      }
      CALC.op = k; CALC.fresh = true;
      CALC.expr = calcFmt(CALC.acc) + ' ' + COPS[k];
    }
    syncCalc();
  }
  function renderCalc() {
    const keys = [
      ['ac', 'AC', 'ck-fn'], ['del', icon('backspace', 20), 'ck-fn ck-ic'], ['pct', '%', 'ck-fn'], ['div', '÷', 'ck-op'],
      ['7', '7', ''], ['8', '8', ''], ['9', '9', ''], ['mul', '×', 'ck-op'],
      ['4', '4', ''], ['5', '5', ''], ['6', '6', ''], ['sub', '−', 'ck-op'],
      ['1', '1', ''], ['2', '2', ''], ['3', '3', ''], ['add', '+', 'ck-op'],
      ['neg', '±', 'ck-fn'], ['0', '0', ''], ['dot', '.', ''], ['eq', '=', 'ck-eq']
    ];
    return '<div class="calc">' +
      '<div class="calc-display"><div class="calc-expr" id="calc-expr">' + esc(CALC.expr) + '</div><div class="calc-cur' + (CALC.cur.length > 9 ? ' sm' : '') + '" id="calc-cur">' + esc(CALC.cur) + '</div></div>' +
      '<div class="calc-keys">' + keys.map((k) => '<button type="button" class="ck ' + k[2] + '" data-k="' + k[0] + '"' + (k[0] === 'del' ? ' aria-label="지우기"' : '') + '>' + k[1] + '</button>').join('') + '</div>' +
      '</div>';
  }

  /* --- files --- */
  const FS = {
    '/': [
      { name: 'home', type: 'dir', to: '/home' },
      { name: 'system', type: 'dir', to: '/system' }
    ],
    '/home': [
      { name: 'velo', type: 'dir', to: '/home/velo' }
    ],
    '/home/velo': [
      { name: 'Documents', type: 'dir', to: '/home/velo/Documents' },
      { name: 'Downloads', type: 'dir', to: '/home/velo/Downloads' },
      { name: 'Pictures', type: 'dir', to: '/home/velo/Pictures' }
    ],
    '/home/velo/Documents': [
      { name: '겨울방학 문법 커리큘럼.hwpx', type: 'doc', size: '248 KB', date: '2026. 12. 18. 21:12' },
      { name: 'Velo OS 기획 메모.hwp', type: 'doc', size: '64 KB', date: '2026. 12. 21. 14:05' },
      { name: '푸른솔 중3 영어 시험 분석.hwpx', type: 'doc', size: '1.2 MB', date: '2026. 12. 03. 19:40' }
    ],
    '/home/velo/Downloads': [
      { name: 'VeloMaps-v1.1.3.apk', type: 'apk', size: '1.6 MB', date: '2026. 12. 21. 16:12' },
      { name: 'VeloMusic-v2.15.6.apk', type: 'apk', size: '7.6 MB', date: '2026. 12. 20. 23:48' },
      { name: 'VeloStore-v1.0.10.apk', type: 'apk', size: '5.6 MB', date: '2026. 12. 19. 22:10' }
    ],
    '/home/velo/Pictures': [
      { name: 'velo-flow-wallpaper.webp', type: 'img', size: '2.4 MB', date: '2026. 12. 18. 20:31' }
    ],
    '/system': [
      { name: 'velo-os', type: 'dir', to: '/system/velo-os' },
      { name: 'etc', type: 'dir', to: '/system/etc' }
    ],
    '/system/velo-os': [
      { name: 'os-release', type: 'file', size: '86 B', date: '2026. 12. 21. 18:00', preview: 'NAME="Velo OS"\nVERSION="0.1 Preview"\nTARGET="Raspberry Pi 5"' },
      { name: 'version', type: 'file', size: '8 B', date: '2026. 12. 21. 18:00', preview: '0.1-preview' }
    ],
    '/system/etc': [
      { name: 'display.conf', type: 'file', size: '142 B', date: '2026. 12. 21. 18:00', preview: 'panel=720x1280\nrotation=0\ntouch=true' }
    ]
  };
  let filePath = '/', fileSel = -1;
  function filesParent(p) {
    if (p === '/') return null;
    const parts = p.split('/').filter(Boolean); parts.pop();
    return '/' + parts.join('/');
  }
  function fileIcon(it) {
    if (it.type === 'dir') return 'folder';
    if (it.type === 'apk') return 'package';
    if (it.type === 'img') return 'image';
    return 'doc';
  }
  function renderFilePreview(it) {
    let body;
    if (it.preview) body = '<pre>' + esc(it.preview) + '</pre>';
    else if (it.type === 'apk') body = '<p>' + it.size + ' · ' + it.date + '<br>APK 설치 패키지 · Velo Store에서 설치합니다.</p>';
    else if (it.type === 'img') body = '<p>' + it.size + ' · ' + it.date + '<br>WebP 이미지 · 홈 배경으로 쓸 수 있습니다.</p>';
    else body = '<p>' + it.size + ' · ' + it.date + '<br>내장 뷰어로 미리 볼 수 있는 형식이 아닙니다.</p>';
    return '<div class="file-preview"><b>' + esc(it.name) + '</b>' + body + '</div>';
  }
  function renderFiles() {
    const items = FS[filePath] || [];
    const parts = filePath.split('/').filter(Boolean);
    let crumbs = '<button type="button" class="crumb ' + (filePath === '/' ? 'cur' : '') + '" data-crumb="/">Velo OS</button>';
    let acc = '';
    parts.forEach((p, i) => {
      acc += '/' + p;
      const cur = i === parts.length - 1;
      crumbs += '<span class="crumb-sep">' + icon('chevron-right', 12) + '</span><button type="button" class="crumb ' + (cur ? 'cur' : '') + '" data-crumb="' + acc + '">' + esc(p) + '</button>';
    });
    const dirs = items.filter((i) => i.type === 'dir').length;
    const filesN = items.length - dirs;
    const rows = items.map((it, i) => {
      const meta = it.type === 'dir' ? '폴더' : (it.size + ' · ' + it.date);
      return '<button type="button" class="file-row ' + (fileSel === i ? 'on' : '') + '" data-file="' + i + '">' +
        '<span class="file-ic ' + (it.type === 'dir' ? 'dir' : '') + '">' + icon(fileIcon(it), 20) + '</span>' +
        '<span class="file-t"><b>' + esc(it.name) + '</b><span>' + esc(meta) + '</span></span>' +
        (it.type === 'dir' ? '<span class="file-go">' + icon('chevron-right', 16) + '</span>' : '') + '</button>';
    }).join('');
    return '<div class="files-crumbs">' + crumbs + '</div>' +
      '<p class="files-meta">' + esc(filePath) + ' · 폴더 ' + dirs + '개 · 파일 ' + filesN + '개</p>' +
      '<div class="file-list">' + (rows || '<div class="file-row"><span class="file-t"><b>빈 폴더</b><span>항목이 없습니다</span></span></div>') + '</div>' +
      (fileSel >= 0 && items[fileSel] ? renderFilePreview(items[fileSel]) : '');
  }
  function rerenderFiles() {
    const st = appBody.scrollTop;
    appBody.innerHTML = renderFiles();
    appBody.scrollTop = st;
  }
  function filesBack() {
    if (fileSel >= 0) { fileSel = -1; rerenderFiles(); return true; }
    const p = filesParent(filePath);
    if (p) { filePath = p; fileSel = -1; rerenderFiles(); return true; }
    return false;
  }

  /* --- VeloMusic preview --- */
  function renderMusic() {
    return '<div class="music-hero">' +
      '<div class="mh-cover" aria-hidden="true">' + icon('music', 30) + '</div>' +
      '<div class="mh-info"><p class="mh-k">지금 재생 중 · VeloMusic 미리보기</p><h2 data-p-title>' + esc(TRACKS[P.i].t) + '</h2><p data-p-artist>' + esc(TRACKS[P.i].a) + '</p></div>' +
      '</div>' +
      '<div class="m-bar-wrap"><div class="m-bar" aria-hidden="true"><i data-p-bar></i></div>' +
      '<div class="m-times"><span data-p-pos>0:00</span><span data-p-dur>' + fmtTime(TRACKS[P.i].d) + '</span></div></div>' +
      '<div class="m-ctrl">' +
        '<button type="button" class="ic-btn" data-p-prev aria-label="이전 곡">' + icon('prev', 22) + '</button>' +
        '<button type="button" class="ic-btn ic-btn-play" data-p-toggle aria-label="재생 또는 일시정지"><span class="ic" data-p-play data-size="24"></span></button>' +
        '<button type="button" class="ic-btn" data-p-next aria-label="다음 곡">' + icon('next', 22) + '</button>' +
      '</div>' +
      '<p class="sec-title">재생 목록</p>' +
      '<div class="m-list">' + TRACKS.map((t, i) =>
        '<button type="button" class="m-track ' + (i === P.i ? 'on' : '') + '" data-track="' + i + '">' +
        '<span class="m-track-no">' + (i + 1) + '</span>' +
        '<span class="m-track-t"><b>' + esc(t.t) + '</b><span>' + esc(t.a) + '</span></span>' +
        '<span class="m-track-d">' + fmtTime(t.d) + '</span></button>').join('') + '</div>' +
      '<p class="app-note">' + icon('info', 14) + '<span>VeloMusic 웹 v2.15.6 미리보기입니다. 상단 라이브 열기로 실제 플레이어를 엽니다.</span></p>';
  }

  /* --- Velo Maps preview --- */
  const MAP_DESTS = {
    home: { label: '집', title: '집까지 12분', sub: '3.1 km · 자동차' },
    gangnam: { label: '강남역', title: '강남역까지 18분', sub: '4.2 km · 자동차' },
    seoul: { label: '서울역', title: '서울역까지 31분', sub: '9.8 km · 자동차' }
  };
  let mapDest = 'gangnam';
  function renderMaps() {
    const d = MAP_DESTS[mapDest];
    return '<div class="map-card">' +
      '<div class="map-canvas" aria-hidden="true"><svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">' +
        '<defs><linearGradient id="vmap-route" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F43F5E"/><stop offset="1" stop-color="#FB923C"/></linearGradient></defs>' +
        '<rect width="360" height="200" fill="var(--surface-2)"/>' +
        '<path d="M0 40 C 80 60, 150 20, 240 44 S 330 70, 360 56" fill="none" stroke="var(--paper)" stroke-width="26" opacity=".9"/>' +
        '<g stroke="var(--line)" stroke-width="5" fill="none" opacity=".9"><path d="M-10 130 L 370 110"/><path d="M40 -10 L 70 210"/><path d="M150 -10 L 140 210"/><path d="M250 -10 L 262 210"/><path d="M-10 176 L 370 162"/></g>' +
        '<g stroke="var(--line-soft)" stroke-width="2.5" fill="none"><path d="M-10 96 L 370 86"/><path d="M100 -10 L 104 210"/><path d="M200 -10 L 196 210"/><path d="M310 -10 L 300 210"/></g>' +
        '<path d="M52 168 L 140 152 L 140 88 L 250 80 L 262 56" fill="none" stroke="url(#vmap-route)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="52" cy="168" r="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>' +
        '<g transform="translate(262 56)"><circle r="13" fill="url(#vmap-route)"/><circle r="4" fill="#fff"/></g>' +
      '</svg></div>' +
      '<div class="map-search">' + icon('search', 17) + '<span>어디로 갈까요?</span></div>' +
      '<div class="map-chips">' + Object.keys(MAP_DESTS).map((k) =>
        '<button type="button" class="map-chip ' + (k === mapDest ? 'on' : '') + '" data-mapq="' + k + '">' + icon('pin', 13) + MAP_DESTS[k].label + '</button>').join('') + '</div>' +
      '</div>' +
      '<div class="nav-card"><span class="tile t-rose tile-md">' + icon('pin', 22) + '</span>' +
      '<div class="nav-card-text"><b>' + d.title + '</b><span>' + d.sub + '</span></div></div>' +
      '<p class="app-note">' + icon('info', 14) + '<span>Velo Maps v1.1.3 미리보기입니다. 상단 라이브 열기로 실제 지도와 길찾기를 엽니다.</span></p>';
  }
  function rerenderMaps() {
    const st = appBody.scrollTop;
    appBody.innerHTML = renderMaps();
    appBody.scrollTop = st;
  }

  /* --- Folio preview --- */
  const FOLIO_DOCS = [
    { name: '겨울방학 문법 커리큘럼.hwpx', meta: '문서 · 248 KB · 2026. 12. 18.', pages: [
      { h: '1주 · 문장의 구조', p: ['주어와 서술어의 관계를 문장에서 찾아 표시한다.', '어순을 바꾸어 강조하는 표현을 연습한다.'] },
      { h: '2주 · 시제와 조동사', p: ['현재·과거·미래 시제의 형태를 비교한다.', '조동사 can, may, must의 쓰임을 정리한다.'] },
      { h: '3주 · 관계사', p: ['who, which, that으로 두 문장을 하나로 잇는다.'] }
    ] },
    { name: 'Velo OS 기획 메모.hwp', meta: '문서 · 64 KB · 2026. 12. 21.', pages: [
      { h: 'Velo OS 0.1 Preview', p: ['대상 기기: Raspberry Pi 5 터치 디스플레이 720 × 1280 세로.', 'Velo Flow 원칙 위에서 잠금화면·제어센터·최근 앱을 구성한다.'] },
      { h: '다음 단계', p: ['초기 설정 마법사와 모바일 QR 페어링을 붙인다.'] }
    ] },
    { name: '푸른솔 중3 영어 시험 분석.hwpx', meta: '문서 · 1.2 MB · 2026. 12. 03.', pages: [
      { h: '문항 구성', p: ['어휘 6문항 · 문법 8문항 · 독해 12문항.', '오답률이 높은 문항은 관계대명사와 시제 일치였다.'] }
    ] }
  ];
  let folioOpen = -1;
  function renderFolio() {
    if (folioOpen >= 0) {
      const d = FOLIO_DOCS[folioOpen];
      return '<div class="folio-bar"><button type="button" class="btn-line" data-folio="back">' + icon('chevron-left', 14) + '문서 목록</button><span>' + esc(d.name) + '</span></div>' +
        '<article class="folio-page"><h3>' + esc(d.name.replace(/\.hwpx?$/, '')) + '</h3><div class="fp-meta">' + esc(d.meta) + '</div>' +
        d.pages.map((s) => '<h4>' + esc(s.h) + '</h4>' + s.p.map((t) => '<p>' + esc(t) + '</p>').join('')).join('') +
        '<div class="fp-line"></div><div class="fp-line short"></div></article>';
    }
    return '<div class="folio-hero"><span class="tile tile-md">' + icon('doc', 22) + '</span>' +
      '<div><b>내 문서 ' + FOLIO_DOCS.length + '개</b><span>서버 없이 기기에서 읽고 편집합니다 · Folio v1.0.2</span></div></div>' +
      '<div class="folio-list">' + FOLIO_DOCS.map((d, i) =>
        '<button type="button" class="file-row" data-folio="' + i + '"><span class="file-ic">' + icon('doc', 20) + '</span>' +
        '<span class="file-t"><b>' + esc(d.name) + '</b><span>' + esc(d.meta) + '</span></span>' +
        '<span class="file-go">' + icon('chevron-right', 16) + '</span></button>').join('') + '</div>' +
      '<p class="app-note">' + icon('info', 14) + '<span>Folio는 Android 앱입니다. 상단 Velo Store에서 설치 페이지를 엽니다.</span></p>';
  }
  function rerenderFolio() {
    appBody.innerHTML = renderFolio();
    appBody.scrollTop = 0;
  }
  function folioBack() {
    if (folioOpen >= 0) { folioOpen = -1; rerenderFolio(); return true; }
    return false;
  }

  /* --- Velo Store preview --- */
  const STORE_APPS = [
    { id: 'music', name: 'VeloMusic', version: '2.15.6', size: '7.6 MB' },
    { id: 'maps', name: 'Velo Maps', version: '1.1.3', size: '1.6 MB' },
    { id: 'folio', name: 'Folio', version: '1.0.2', size: '3.6 MB' },
    { id: 'store', name: 'Velo Store', version: '1.0.10', size: '5.6 MB' },
    { id: 'cream', name: 'Cream ai Hub', version: '1.0.0', size: '6.1 MB' }
  ];
  function renderStore() {
    return '<div class="store-hero"><span class="tile t-grad tile-md">' + icon('bag', 22) + '</span>' +
      '<div><b>설치된 앱 ' + STORE_APPS.length + '개</b><span>Velo OS에 설치된 앱과 버전입니다</span></div></div>' +
      '<p class="sec-title">설치된 앱</p>' +
      '<div class="store-list">' + STORE_APPS.map((a) =>
        '<div class="store-row">' + tileHTML(a.id, 'sm') +
        '<div class="store-row-t"><b>' + esc(a.name) + '</b><span>v' + a.version + ' · ' + a.size + '</span></div>' +
        '<span class="store-row-s">' + icon('check-circle', 14) + '설치됨</span></div>').join('') + '</div>' +
      '<p class="app-note">' + icon('info', 14) + '<span>Velo Store 미리보기입니다. 상단 라이브 열기에서 APK 업데이트와 설치를 진행합니다.</span></p>';
  }

  /* --- Cream ai Hub preview --- */
  const CREAM_CARDS = [
    { k: 'Creamy', d: '대화로 묻고 답하기', ic: 'spark' },
    { k: '검색', d: '최신 정보를 찾아 요약', ic: 'search' },
    { k: 'Writer', d: '글을 쓰고 다듬기', ic: 'doc' },
    { k: 'Prism', d: '강의와 문제로 학습', ic: 'check-circle' }
  ];
  let creamPick = -1;
  function renderCream() {
    return '<div class="cream-hero"><h2>무엇을 도와드릴까요?</h2>' +
      '<div class="cream-input">' + icon('spark', 17) + '<span id="cream-q">' + (creamPick >= 0 ? esc(CREAM_CARDS[creamPick].k) + ' 시작하기' : '질문을 입력하거나 카드를 골라 보세요') + '</span></div></div>' +
      '<div class="cream-cards">' + CREAM_CARDS.map((c, i) =>
        '<button type="button" class="cream-card ' + (i === creamPick ? 'on' : '') + '" data-cream="' + i + '"><span class="cream-ic">' + icon(c.ic, 18) + '</span><b>' + esc(c.k) + '</b><span>' + esc(c.d) + '</span></button>').join('') + '</div>' +
      '<p class="app-note">' + icon('info', 14) + '<span>Cream ai Hub 미리보기입니다. 상단 라이브 열기로 실제 AI 도구를 엽니다.</span></p>';
  }
  function rerenderCream() {
    const st = appBody.scrollTop;
    appBody.innerHTML = renderCream();
    appBody.scrollTop = st;
  }

  /* --- mount dispatcher --- */
  const RENDERERS = { settings: renderSettings, calc: renderCalc, files: renderFiles, music: renderMusic, maps: renderMaps, folio: renderFolio, store: renderStore, cream: renderCream };
  function mountApp(id) {
    appBody.className = 'app-body' + (id === 'calc' ? ' calc-mode' : '');
    appBody.innerHTML = RENDERERS[id] ? RENDERERS[id]() : '';
    if (id === 'calc') { syncCalc(); appBack = null; }
    else if (id === 'files') { appBack = filesBack; }
    else if (id === 'folio') { appBack = folioBack; }
    else if (id === 'music') { bindPlayerButtons(appBody); syncPlayer(); appBack = null; }
    else { appBack = null; }
  }

  /* ------------------------------------------------------------
     setup wizard (OOBE)
     ------------------------------------------------------------ */
  const WIFI_LIST = [
    { name: 'Velo-5G', note: 'WPA2 · 신호 강함' },
    { name: 'KT_GiGA_5G', note: 'WPA2 · 신호 보통' },
    { name: 'iptime', note: 'WPA2 · 신호 약함' }
  ];
  let setupStep = 0;
  let setupReopen = false;
  let setupPrevView = 'home';
  let setupChoice = null;
  let setupPinErr = '', setupLkErr = '';

  function initSetupChoice(first) {
    setupChoice = {
      wifi: S.wifi ? 'Velo-5G' : null,
      s26: first ? false : !!S.s26,
      pinOn: first ? true : !!S.pin,
      pinDigits: (first ? '0000' : (S.pinCode || '0000')).padEnd(4, '0').slice(0, 4).split(''),
      lk: !!S.lk,
      lkId: S.lk || ''
    };
    setupPinErr = ''; setupLkErr = '';
  }

  const SETUP_STEPS = [
    { // 1 · 환영합니다
      body: function () {
        return '<div class="setup-hero">' +
          '<div class="setup-logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9c2.25-3 4.5-3 6.75 0s4.5 3 6.75 0 4.5-3 6.75 0"/><path d="M3 15.5c2.25-3 4.5-3 6.75 0s4.5 3 6.75 0 4.5-3 6.75 0"/></svg></div>' +
          '<h1 class="setup-title">환영합니다</h1>' +
          '<p class="setup-sub">Velo OS · Raspberry Pi 5</p>' +
          '<p class="setup-desc">라즈베리 파이 5 터치 디스플레이에서 바로 켜지는 Velo OS를 준비합니다. 다섯 단계만 지나면 홈 화면이 열립니다.</p>' +
          '<div class="setup-feats">' +
            '<div class="setup-feat"><span class="feat-ic">' + icon('lock', 16) + '</span>잠금화면 · 제어센터 · 최근 앱</div>' +
            '<div class="setup-feat"><span class="feat-ic">' + icon('rotate', 16) + '</span>7인치 720 × 1280 터치에 맞춘 Velo Flow</div>' +
            '<div class="setup-feat"><span class="feat-ic">' + icon('phone', 16) + '</span>Galaxy S26 Velo Wearable 연동</div>' +
          '</div></div>';
      },
      foot: function () {
        return '<button type="button" class="btn-primary" data-su="next">시작하기' + icon('chevron-right', 18) + '</button>';
      }
    },
    { // 2 · 화면 스타일 & 크기
      body: function () {
        const light = S.theme !== 'dark';
        return '<h2 class="setup-h">화면 스타일과 크기</h2>' +
          '<p class="setup-lead">테마와 디스플레이 프리셋을 고릅니다. 선택하는 즉시 적용됩니다.</p>' +
          '<p class="setup-label">테마</p>' +
          '<div class="theme-row">' +
            '<button type="button" class="theme-opt ' + (light ? 'on' : '') + '" data-su-theme="light" aria-pressed="' + light + '"><span class="theme-prev light" aria-hidden="true"><i class="tp-bar"></i><i class="tp-pill"></i><i class="tp-bar"></i></span><b>' + icon('sun', 15) + '라이트</b></button>' +
            '<button type="button" class="theme-opt ' + (!light ? 'on' : '') + '" data-su-theme="dark" aria-pressed="' + (!light) + '"><span class="theme-prev dark" aria-hidden="true"><i class="tp-bar"></i><i class="tp-pill"></i><i class="tp-bar"></i></span><b>' + icon('moon', 15) + '다크</b></button>' +
          '</div>' +
          '<p class="setup-label">디스플레이 크기</p>' +
          '<div class="opt-list" role="radiogroup" aria-label="디스플레이 크기">' +
            '<button type="button" class="opt ' + (S.displayMode === '7' ? 'on' : '') + '" data-su-mode="7" role="radio" aria-checked="' + (S.displayMode === '7') + '"><span class="opt-radio">' + (S.displayMode === '7' ? icon('check', 12) : '') + '</span><span class="opt-text"><b>7인치<em>기본</em></b><span>720 × 1280 · 라즈베리 파이 7인치 터치</span></span></button>' +
            '<button type="button" class="opt ' + (S.displayMode === '5' ? 'on' : '') + '" data-su-mode="5" role="radio" aria-checked="' + (S.displayMode === '5') + '"><span class="opt-radio">' + (S.displayMode === '5' ? icon('check', 12) : '') + '</span><span class="opt-text"><b>5인치<em>컴팩트</em></b><span>540 × 960 · 작은 화면에 더 촘촘하게</span></span></button>' +
            '<button type="button" class="opt ' + (S.displayMode === 'fit' ? 'on' : '') + '" data-su-mode="fit" role="radio" aria-checked="' + (S.displayMode === 'fit') + '"><span class="opt-radio">' + (S.displayMode === 'fit' ? icon('check', 12) : '') + '</span><span class="opt-text"><b>전체화면<em>내 기기</em></b><span>이 기기 화면에 가득 맞추기</span></span></button>' +
          '</div>';
      },
      foot: function () {
        return '<button type="button" class="btn-ghost" data-su="prev">이전</button><button type="button" class="btn-primary" data-su="next">다음' + icon('chevron-right', 18) + '</button>';
      }
    },
    { // 3 · 네트워크 & Velo Wearable (QR 페어링)
      body: function () {
        return '<h2 class="setup-h">네트워크와 Velo Wearable</h2>' +
          '<p class="setup-lead">Wi-Fi를 고르고 Galaxy S26을 Velo Wearable로 연결합니다.</p>' +
          '<p class="setup-label">Wi-Fi</p>' +
          '<div class="opt-list" role="radiogroup" aria-label="Wi-Fi">' +
            WIFI_LIST.map((w) => '<button type="button" class="opt ' + (setupChoice.wifi === w.name ? 'on' : '') + '" data-su-wifi="' + w.name + '" role="radio" aria-checked="' + (setupChoice.wifi === w.name) + '">' +
              '<span class="opt-radio">' + (setupChoice.wifi === w.name ? icon('check', 12) : '') + '</span>' +
              '<span class="opt-text"><b>' + w.name + '</b><span>' + w.note + '</span></span></button>').join('') +
          '</div>' +
          (setupChoice.wifi ? '' : '<p class="setup-hint">' + icon('info', 13) + '<span>네트워크를 고르지 않으면 Wi-Fi를 끈 채로 시작합니다.</span></p>') +
          '<p class="setup-label">Velo Wearable · 모바일 QR 연결</p>' +
          (setupChoice.s26
            ? '<div class="pair-state on">' + icon('check-circle', 19) + '<div><b>Galaxy S26 연결됨</b><span>알림 미러링 · 배터리 78% (시뮬레이션)</span></div></div>'
            : '<div class="pair-state">' + icon('phone', 19) + '<div><b>Galaxy S26 연결 안 됨</b><span>아래 QR로 페어링하거나 나중에 연결할 수 있습니다</span></div></div>') +
          pairBlock() +
          '<div class="pair-actions">' +
            '<button type="button" class="btn-line btn-primary" data-su-pair-test>' + icon('check', 14) + '연결 완료 테스트</button>' +
            '<button type="button" class="btn-line" data-su-pair-later>' + icon('x', 14) + '나중에 연결</button>' +
          '</div>';
      },
      foot: function () {
        return '<button type="button" class="btn-ghost" data-su="prev">이전</button><button type="button" class="btn-primary" data-su="next">다음' + icon('chevron-right', 18) + '</button>';
      }
    },
    { // 4 · 보안 PIN & LK 계정
      body: function () {
        return '<h2 class="setup-h">보안 PIN과 LK 계정</h2>' +
          '<p class="setup-lead">잠금 화면을 보호할 4자리 PIN을 정하고, LK ID 로그인을 연결합니다.</p>' +
          '<div class="setup-card">' +
            '<div class="setup-card-head"><div class="set-label"><b>잠금 PIN</b><span>켜면 잠금 해제에 4자리 PIN을 입력합니다 (기본 0000)</span></div>' +
            '<button type="button" class="switch" data-su-pin-switch role="switch" aria-checked="' + (setupChoice.pinOn ? 'true' : 'false') + '" aria-label="잠금 PIN"></button></div>' +
            '<div class="pin-inputs" id="pin-inputs">' + [0, 1, 2, 3].map((i) =>
              '<input class="pin-in" type="tel" inputmode="numeric" maxlength="1" value="' + (setupChoice.pinOn ? esc(setupChoice.pinDigits[i] || '') : '') + '" ' + (setupChoice.pinOn ? '' : 'disabled ') + 'aria-label="PIN ' + (i + 1) + '번째 자리" autocomplete="off">').join('') + '</div>' +
            '<p class="setup-err" id="setup-pin-err">' + esc(setupPinErr) + '</p>' +
          '</div>' +
          '<div class="setup-card">' +
            '<div class="setup-card-head"><div class="set-label"><b>LK ID 로그인</b><span>VeloMusic · Velo Maps · Velo Store와 같은 LK Group 계정</span></div>' +
            '<button type="button" class="switch" data-su-lk-switch role="switch" aria-checked="' + (setupChoice.lk ? 'true' : 'false') + '" aria-label="LK ID 로그인"></button></div>' +
            (setupChoice.lk
              ? '<input class="lk-in" id="su-lk-in" type="text" value="' + esc(setupChoice.lkId) + '" placeholder="LK ID 또는 이메일" autocomplete="off" spellcheck="false" aria-label="LK ID"><p class="setup-err" id="setup-lk-err">' + esc(setupLkErr) + '</p>'
              : '<p class="setup-hint">' + icon('info', 13) + '<span>로그인하지 않아도 모든 기능을 그대로 쓸 수 있습니다.</span></p>') +
          '</div>';
      },
      foot: function () {
        return '<button type="button" class="btn-ghost" data-su="prev">이전</button><button type="button" class="btn-primary" data-su="next">다음' + icon('chevron-right', 18) + '</button>';
      }
    },
    { // 5 · 준비 완료
      body: function () {
        const pinTxt = setupChoice.pinOn ? ('사용 · ' + (setupChoice.pinDigits.join('') || '0000')) : '사용 안 함';
        const lkTxt = setupChoice.lk && setupChoice.lkId.trim() ? setupChoice.lkId.trim() : '로그인 안 함';
        return '<div class="setup-hero setup-done">' +
          '<div class="setup-logo" aria-hidden="true">' + icon('check', 44) + '</div>' +
          '<h1 class="setup-title">Velo OS가 준비됐어요</h1>' +
          '<p class="setup-desc">아래 설정으로 Velo OS를 시작합니다. 설정 앱에서 언제든 다시 바꿀 수 있습니다.</p>' +
          '<div class="sum-list">' +
            '<div class="sum-row"><span class="sum-ic">' + icon(S.theme === 'dark' ? 'moon' : 'sun', 15) + '</span><span class="sum-k">테마</span><b>' + (S.theme === 'dark' ? '다크' : '라이트') + '</b></div>' +
            '<div class="sum-row"><span class="sum-ic">' + icon('rotate', 15) + '</span><span class="sum-k">화면 크기</span><b>' + esc(displayName(S.displayMode)) + '</b></div>' +
            '<div class="sum-row"><span class="sum-ic">' + icon('wifi', 15) + '</span><span class="sum-k">Wi-Fi</span><b>' + esc(setupChoice.wifi || '사용 안 함') + '</b></div>' +
            '<div class="sum-row"><span class="sum-ic">' + icon('phone', 15) + '</span><span class="sum-k">Velo Wearable</span><b>' + (setupChoice.s26 ? 'Galaxy S26 연결됨' : '나중에 연결') + '</b></div>' +
            '<div class="sum-row"><span class="sum-ic">' + icon('lock', 15) + '</span><span class="sum-k">잠금 PIN</span><b>' + esc(pinTxt) + '</b></div>' +
            '<div class="sum-row"><span class="sum-ic">' + icon('user', 15) + '</span><span class="sum-k">LK 계정</span><b>' + esc(lkTxt) + '</b></div>' +
          '</div></div>';
      },
      foot: function () {
        return '<button type="button" class="btn-ghost" data-su="prev">이전</button><button type="button" class="btn-primary" data-su="finish">시작하기' + icon('chevron-right', 18) + '</button>';
      }
    }
  ];

  function openSetup(opts) {
    opts = opts || {};
    setupReopen = !opts.first;
    initSetupChoice(!!opts.first);
    setupStep = 0;
    if (view !== 'setup') setupPrevView = (view === 'app') ? 'app' : 'home';
    $('#setup-close').hidden = !setupReopen;
    setupEl.hidden = false;
    renderSetup();
    void setupEl.offsetWidth;
    setupEl.classList.add('show');
    setView('setup');
  }
  function renderSetup() {
    $('#setup-step').textContent = (setupStep + 1) + ' / 5';
    $('#setup-progress').style.width = (((setupStep + 1) / 5) * 100) + '%';
    const body = $('#setup-body'), foot = $('#setup-foot');
    body.innerHTML = SETUP_STEPS[setupStep].body();
    foot.innerHTML = SETUP_STEPS[setupStep].foot();
    body.scrollTop = 0;
    body.classList.remove('anim'); void body.offsetWidth; body.classList.add('anim');
  }
  function closeSetupOverlay() {
    setupEl.classList.remove('show');
    setTimeout(() => { if (view !== 'setup') setupEl.hidden = true; }, 420);
  }
  function cancelSetup() {
    closeSetupOverlay();
    setView(setupPrevView === 'app' ? 'app' : 'home');
  }
  function validateSetupStep4() {
    setupPinErr = ''; setupLkErr = '';
    if (setupChoice.pinOn && setupChoice.pinDigits.join('').length !== 4) {
      setupPinErr = 'PIN 4자리를 모두 입력하세요'; renderSetup(); return false;
    }
    if (setupChoice.lk && !setupChoice.lkId.trim()) {
      setupLkErr = 'LK ID 또는 이메일을 입력하세요'; renderSetup(); return false;
    }
    return true;
  }
  function finishSetup() {
    if (setupStep === 3 && !validateSetupStep4()) return;
    S.wifi = !!setupChoice.wifi;
    S.s26 = !!setupChoice.s26;
    S.pin = !!setupChoice.pinOn;
    if (setupChoice.pinOn) S.pinCode = setupChoice.pinDigits.join('') || '0000';
    S.lk = setupChoice.lk ? setupChoice.lkId.trim() : '';
    save();
    try { localStorage.setItem(SETUP_KEY, '1'); } catch (e) {}
    closeSetupOverlay();
    hideRecents(true); closeControl();
    appStage.classList.remove('show'); appStage.hidden = true; currentApp = null; appBack = null; embedOn = false;
    applyState();
    setView('home');
  }

  /* setup events */
  setupEl.addEventListener('click', (e) => {
    const su = e.target.closest('[data-su]');
    if (su) {
      const a = su.dataset.su;
      if (a === 'next') {
        if (setupStep === 3 && !validateSetupStep4()) return;
        if (setupStep < 4) { setupStep++; renderSetup(); }
      } else if (a === 'prev') {
        if (setupStep > 0) { setupStep--; renderSetup(); }
      } else if (a === 'finish') {
        finishSetup();
      }
      return;
    }
    if (e.target.closest('#setup-close')) { cancelSetup(); return; }
    const th = e.target.closest('[data-su-theme]');
    if (th) { S.theme = th.dataset.suTheme; applyState(); renderSetup(); return; }
    const md = e.target.closest('[data-su-mode]');
    if (md) { setDisplayMode(md.dataset.suMode); renderSetup(); return; }
    const wf = e.target.closest('[data-su-wifi]');
    if (wf) { setupChoice.wifi = setupChoice.wifi === wf.dataset.suWifi ? null : wf.dataset.suWifi; renderSetup(); return; }
    if (e.target.closest('[data-su-pair-test]')) { setupChoice.s26 = true; renderSetup(); return; }
    if (e.target.closest('[data-su-pair-later]')) { setupChoice.s26 = false; renderSetup(); return; }
    if (e.target.closest('[data-su-pin-switch]')) { setupChoice.pinOn = !setupChoice.pinOn; setupPinErr = ''; renderSetup(); return; }
    if (e.target.closest('[data-su-lk-switch]')) { setupChoice.lk = !setupChoice.lk; setupLkErr = ''; renderSetup(); return; }
  });
  setupEl.addEventListener('input', (e) => {
    const t = e.target;
    if (t.classList && t.classList.contains('pin-in')) {
      const digits = t.value.replace(/\D/g, '');
      const v = digits ? digits.slice(-1) : '';
      t.value = v;
      const inputs = $$('.pin-in');
      const idx = inputs.indexOf(t);
      if (idx >= 0) setupChoice.pinDigits[idx] = v;
      setupPinErr = ''; const errEl = $('#setup-pin-err'); if (errEl) errEl.textContent = '';
      if (v && idx >= 0 && idx < 3) inputs[idx + 1].focus();
    } else if (t.id === 'su-lk-in') {
      setupChoice.lkId = t.value;
      setupLkErr = '';
      const errEl = $('#setup-lk-err'); if (errEl) errEl.textContent = '';
    }
  });
  setupEl.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t.classList && t.classList.contains('pin-in') && e.key === 'Backspace' && !t.value) {
      const inputs = $$('.pin-in'); const idx = inputs.indexOf(t);
      if (idx > 0) inputs[idx - 1].focus();
    }
  });
  setupEl.addEventListener('focusin', (e) => {
    if (e.target.classList && e.target.classList.contains('pin-in')) { try { e.target.select(); } catch (err) {} }
  });

  /* ------------------------------------------------------------
     app body events
     ------------------------------------------------------------ */
  appBody.addEventListener('click', (e) => {
    const t = e.target;
    if (currentApp === 'settings') {
      const th = t.closest('[data-set-theme]'); if (th) { S.theme = th.dataset.setTheme; applyState(); return; }
      const md = t.closest('[data-set-mode]'); if (md) { setDisplayMode(md.dataset.setMode); return; }
      const or = t.closest('[data-set-orient]'); if (or) { setOrient(or.dataset.setOrient); return; }
      const wl = t.closest('[data-set-wall]'); if (wl) { S.wall = wl.dataset.setWall; applyState(); return; }
      const tg = t.closest('[data-toggle]'); if (tg) { const k = tg.dataset.toggle; S[k] = !S[k]; applyState(); return; }
      if (t.closest('[data-s26-toggle]')) { toggleS26(); return; }
      if (t.closest('[data-pair-test]')) { pairTestS26(); return; }
      if (t.closest('[data-pair-off]')) { if (S.s26 && !s26Busy) { S.s26 = false; applyState(); } return; }
      if (t.closest('[data-ota]')) { runOta(); return; }
      if (t.closest('[data-reopen-setup]')) { openSetup({ first: false }); return; }
      return;
    }
    if (currentApp === 'calc') {
      const k = t.closest('[data-k]'); if (k) calcKey(k.dataset.k);
      return;
    }
    if (currentApp === 'files') {
      const crumb = t.closest('[data-crumb]');
      if (crumb) { filePath = crumb.dataset.crumb; fileSel = -1; rerenderFiles(); appBody.scrollTop = 0; return; }
      const f = t.closest('[data-file]');
      if (f) {
        const i = Number(f.dataset.file);
        const it = (FS[filePath] || [])[i];
        if (it && it.type === 'dir') { filePath = it.to; fileSel = -1; rerenderFiles(); appBody.scrollTop = 0; }
        else { fileSel = fileSel === i ? -1 : i; rerenderFiles(); }
      }
      return;
    }
    if (currentApp === 'music') {
      const tr = t.closest('[data-track]'); if (tr) { setTrack(Number(tr.dataset.track)); }
      return;
    }
    if (currentApp === 'maps') {
      const mq = t.closest('[data-mapq]'); if (mq) { mapDest = mq.dataset.mapq; rerenderMaps(); }
      return;
    }
    if (currentApp === 'folio') {
      const fo = t.closest('[data-folio]');
      if (fo) { folioOpen = fo.dataset.folio === 'back' ? -1 : Number(fo.dataset.folio); rerenderFolio(); }
      return;
    }
    if (currentApp === 'cream') {
      const cc = t.closest('[data-cream]');
      if (cc) { creamPick = Number(cc.dataset.cream); rerenderCream(); }
      return;
    }
  });

  /* ------------------------------------------------------------
     static bindings & navigation
     ------------------------------------------------------------ */
  function renderHomeIcons() {
    $('#app-grid').innerHTML = GRID.map((id) => {
      const a = APPS[id];
      return '<button type="button" class="app-btn" data-app="' + id + '" aria-label="' + esc(a.name) + ' 열기">' + tileHTML(id) + '<span class="app-name">' + esc(a.name) + '</span></button>';
    }).join('');
    $('#dock').innerHTML = DOCK.map((id) => {
      const a = APPS[id];
      return '<button type="button" class="dock-btn" data-app="' + id + '" aria-label="' + esc(a.name) + ' 열기" title="' + esc(a.name) + '">' + tileHTML(id) + '</button>';
    }).join('');
    $('#app-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-app]'); if (b) openApp(b.dataset.app); });
    $('#dock').addEventListener('click', (e) => { const b = e.target.closest('[data-app]'); if (b) openApp(b.dataset.app); });
  }

  function bindStatic() {
    /* status bar → control center */
    const sb = $('#status-bar');
    sb.addEventListener('click', openControl);
    sb.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openControl(); } });

    /* home widgets */
    $('#wg-weather').addEventListener('click', loadWeather);
    $('#wg-wear').addEventListener('click', () => openApp('settings', { section: 'set-wearable' }));

    /* nav bar */
    $('#nav-back').addEventListener('click', () => { if (!suppressClick) goBack(); });
    $('#nav-home').addEventListener('click', () => { if (!suppressClick) goHome(); });
    $('#nav-recents').addEventListener('click', () => {
      if (suppressClick) return;
      if (view === 'recents') closeRecents(); else openRecents();
    });
    let navDrag = null;
    const navBar = $('#nav-bar');
    navBar.addEventListener('pointerdown', (e) => { navDrag = { x: e.clientX, y: e.clientY }; });
    navBar.addEventListener('pointermove', (e) => {
      if (!navDrag) return;
      if (navDrag.y - e.clientY > 34 && Math.abs(e.clientX - navDrag.x) < 60) {
        navDrag = null;
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 60);
        if (view !== 'recents') openRecents();
      }
    });
    const clearNavDrag = () => { navDrag = null; };
    navBar.addEventListener('pointerup', clearNavDrag);
    navBar.addEventListener('pointercancel', clearNavDrag);

    /* recents header */
    $('#rec-clear').addEventListener('click', () => { S.recents = []; save(); renderRecents(); });

    /* lock: swipe / tap to unlock */
    let lockDrag = null;
    lockInner.addEventListener('pointerdown', (e) => {
      if (S.pin) return;
      if (e.target.closest('.nowbar')) return;
      lockDrag = { y: e.clientY, dy: 0, t: Date.now(), moved: false };
      try { lockInner.setPointerCapture(e.pointerId); } catch (err) {}
    });
    lockInner.addEventListener('pointermove', (e) => {
      if (!lockDrag) return;
      const dy = Math.min(0, e.clientY - lockDrag.y);
      if (Math.abs(e.clientY - lockDrag.y) > 8) lockDrag.moved = true;
      lockDrag.dy = dy;
      if (dy < 0) {
        lockInner.style.transform = 'translateY(' + (dy * 0.92) + 'px)';
        lockInner.style.opacity = String(Math.max(0.15, 1 + dy / 420));
      }
    });
    const endLockDrag = () => {
      if (!lockDrag) return;
      const d = lockDrag; lockDrag = null;
      lockInner.style.transform = ''; lockInner.style.opacity = '';
      if (d.dy < -72 || (!d.moved && Date.now() - d.t < 700)) unlockNow();
    };
    lockInner.addEventListener('pointerup', endLockDrag);
    lockInner.addEventListener('pointercancel', () => { lockDrag = null; lockInner.style.transform = ''; lockInner.style.opacity = ''; });

    /* lock PIN pad */
    $('#pin-grid').addEventListener('click', (e) => {
      const k = e.target.closest('[data-key]'); if (!k) return;
      pinPress(k.dataset.key);
    });

    /* lock nowbars */
    $('#lock-music').addEventListener('click', (e) => {
      if (e.target.closest('[data-p-toggle]') || S.pin) return;
      unlockNow();
      setTimeout(() => { if (view === 'home') openApp('music'); }, 140);
    });
    $('#lock-nav').addEventListener('click', () => {
      if (S.pin) return;
      unlockNow();
      setTimeout(() => { if (view === 'home') openApp('maps'); }, 140);
    });
    [$('#lock-music'), $('#lock-nav')].forEach((el) => {
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
    });

    /* control center */
    $('#cc-scrim').addEventListener('click', closeControl);
    $('#cc-grip').addEventListener('click', closeControl);
    let gripDrag = null;
    $('#cc-grip').addEventListener('pointerdown', (e) => {
      gripDrag = { y: e.clientY };
      ccSheet.style.transition = 'none';
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    });
    $('#cc-grip').addEventListener('pointermove', (e) => {
      if (!gripDrag) return;
      const dy = Math.min(0, e.clientY - gripDrag.y);
      ccSheet.style.transform = 'translateY(' + dy + 'px)';
    });
    const endGrip = () => {
      if (!gripDrag) return;
      const g = gripDrag; gripDrag = null;
      ccSheet.style.transition = ''; ccSheet.style.transform = '';
      if (g && g.moved) closeControl();
    };
    $('#cc-grip').addEventListener('pointermove', (e) => { if (gripDrag && gripDrag.y - e.clientY > 44) { gripDrag.moved = true; } });
    $('#cc-grip').addEventListener('pointerup', endGrip);
    $('#cc-grip').addEventListener('pointercancel', endGrip);

    $('#tg-wifi').addEventListener('click', () => { S.wifi = !S.wifi; applyState(); });
    $('#tg-bt').addEventListener('click', () => { S.bt = !S.bt; applyState(); });
    $('#tg-s26').addEventListener('click', toggleS26);
    $('#tg-theme').addEventListener('click', () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; applyState(); });
    $('#bright-range').addEventListener('input', (e) => { S.brightness = Number(e.target.value); applyState(); });
    $('#vol-range').addEventListener('input', (e) => { S.volume = Number(e.target.value); applyState(); });
    $('#cc-seg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]'); if (b) setDisplayMode(b.dataset.mode);
    });
    $('#cc-rotate').addEventListener('click', toggleOrient);
    const ccNowOpen = $('#cc-now-open');
    ccNowOpen.addEventListener('click', () => { closeControl(); openApp('music'); });
    ccNowOpen.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeControl(); openApp('music'); } });
    $('#cc-lock').addEventListener('click', lockNow);
    $('#cc-reboot').addEventListener('click', reboot);

    /* top-edge swipe down → control center */
    let topSwipe = null;
    osEl.addEventListener('pointerdown', (e) => {
      if (view !== 'home' && view !== 'app') return;
      if (controlOpen || view === 'lock' || view === 'setup') return;
      const r = osEl.getBoundingClientRect();
      const edge = 46 * (r.width / layoutInfo.w);
      if (e.clientY - r.top <= edge) topSwipe = { y: e.clientY };
    });
    osEl.addEventListener('pointermove', (e) => {
      if (!topSwipe) return;
      const r = osEl.getBoundingClientRect();
      const scale = r.width / layoutInfo.w;
      if (e.clientY - topSwipe.y > 46 * scale) { topSwipe = null; openControl(); }
    });
    const clearTop = () => { topSwipe = null; };
    osEl.addEventListener('pointerup', clearTop);
    osEl.addEventListener('pointercancel', clearTop);
  }

  /* keyboard */
  document.addEventListener('keydown', (e) => {
    if (controlOpen && e.key === 'Escape') { closeControl(); return; }
    if (view === 'lock' && S.pin) {
      if (/^[0-9]$/.test(e.key)) pinPress(e.key);
      else if (e.key === 'Backspace') pinPress('del');
      return;
    }
    if (view === 'app' && currentApp === 'calc' && !controlOpen && !embedOn) {
      const map = { '+': 'add', '-': 'sub', '*': 'mul', 'x': 'mul', 'X': 'mul', '/': 'div', 'Enter': 'eq', '=': 'eq', 'Backspace': 'del', 'Escape': 'ac', '%': 'pct', '.': 'dot' };
      if (/^[0-9]$/.test(e.key)) { calcKey(e.key); e.preventDefault(); }
      else if (map[e.key]) { calcKey(map[e.key]); e.preventDefault(); }
    }
  });

  /* ------------------------------------------------------------
     init
     ------------------------------------------------------------ */
  function init() {
    hydrateIcons(document);
    renderHomeIcons();
    bindStatic();
    bindPlayerButtons(document);   // lock / home / control center static controls
    // overflow:hidden 컨테이너가 scrollIntoView 등으로 밀리지 않게 고정
    [device, osEl, document.documentElement, document.body].forEach((el) => {
      el.addEventListener('scroll', () => { if (el.scrollTop !== 0) el.scrollTop = 0; if (el.scrollLeft !== 0) el.scrollLeft = 0; });
    });
    layout();
    applyState();
    tick();
    setInterval(tick, 1000);
    syncPlayer();
    loadWeather();
    loadBattery();
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', () => setTimeout(layout, 120));
    runBoot(afterBoot);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
