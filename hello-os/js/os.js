/* ============================================================
   Hello OS 0.1 Preview — interactive prototype
   외부 라이브러리 0 · Pretendard 로컬 폰트 · 순수 JS QR 생성
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------------
     icon set (all inline svg, zero emoji)
     ------------------------------------------------------------ */
  const ICONS = {
    wifi: '<path d="M2.5 8.6a14.2 14.2 0 0 1 19 0"/><path d="M5.6 12.1a9.6 9.6 0 0 1 12.8 0"/><path d="M8.7 15.5a4.8 4.8 0 0 1 6.6 0"/><circle cx="12" cy="19" r="1.15" fill="currentColor" stroke="none"/>',
    'wifi-low': '<path d="M8.7 15.5a4.8 4.8 0 0 1 6.6 0"/><circle cx="12" cy="19" r="1.15" fill="currentColor" stroke="none"/>',
    bluetooth: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
    phone: '<rect x="7" y="2.4" width="10" height="19.2" rx="2.7"/><path d="M11 18.4h2"/>',
    moon: '<path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a7.2 7.2 0 1 0 10.8 10.8z"/>',
    sun: '<circle cx="12" cy="12" r="3.9"/><path d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
    volume: '<path d="M4 9.6v4.8h3.3l4.5 3.7V5.9L7.3 9.6H4z"/><path d="M15.4 9.2a4.1 4.1 0 0 1 0 5.6"/><path d="M18 6.7a7.8 7.8 0 0 1 0 10.6"/>',
    'volume-mute': '<path d="M4 9.6v4.8h3.3l4.5 3.7V5.9L7.3 9.6H4z"/><path d="M15.8 9.5l5 5M20.8 9.5l-5 5"/>',
    brightness: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M5.8 18.2l1.4-1.4M16.8 7.2l1.4-1.4"/>',
    lock: '<rect x="5" y="10.4" width="14" height="10.2" rx="2.7"/><path d="M8.6 10.4V7.9a3.4 3.4 0 0 1 6.8 0v2.5"/><circle cx="12" cy="15.4" r="1.15" fill="currentColor" stroke="none"/>',
    reboot: '<path d="M19.8 12a7.8 7.8 0 1 1-2.5-5.7"/><path d="M19.8 3.6V8h-4.4"/>',
    home: '<path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.4v-6H9.4v6H5a1 1 0 0 1-1-1z"/>',
    recents: '<rect x="7.4" y="7.4" width="12.2" height="12.2" rx="2.7"/><path d="M16.6 7.4V6A2.6 2.6 0 0 0 14 3.4H6A2.6 2.6 0 0 0 3.4 6v8A2.6 2.6 0 0 0 6 16.6h1.4"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.4 4.4L19 7.6"/>',
    'chevron-right': '<path d="M9 5l7 7-7 7"/>',
    'chevron-left': '<path d="M15 5l-7 7 7 7"/>',
    'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
    'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    music: '<path d="M9 18.4V6l10-2v12.4"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    play: '<path d="M8 5.4v13.2L19 12 8 5.4z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.4" y="5.2" width="3.8" height="13.6" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="5.2" width="3.8" height="13.6" rx="1.2" fill="currentColor" stroke="none"/>',
    prev: '<path d="M19 6.2v11.6L10 12l9-5.8z" fill="currentColor" stroke="none"/><path d="M6 6v12"/>',
    next: '<path d="M5 6.2v11.6L14 12 5 6.2z" fill="currentColor" stroke="none"/><path d="M18 6v12"/>',
    pin: '<path d="M12 21s7-6.1 7-11.3A7 7 0 0 0 5 9.7C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
    doc: '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M8.6 13h6.8M8.6 17h4.8"/>',
    bag: '<path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    spark: '<path d="M12 3.4c.6 4.7 3.5 7.6 8.2 8.2-4.7.6-7.6 3.5-8.2 8.2-.6-4.7-3.5-7.6-8.2-8.2 4.7-.6 7.6-3.5 8.2-8.2z"/>',
    folder: '<path d="M3.5 7A2 2 0 0 1 5.5 5h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    calc: '<rect x="5" y="2.6" width="14" height="18.8" rx="2.6"/><path d="M8.4 7h7.2"/><path d="M8.5 11.4h.01M12 11.4h.01M15.5 11.4h.01M8.5 15.2h.01M12 15.2h.01M15.5 15.2h.01M8.5 18.8h.01M12 18.8h.01M15.5 18.8h.01" stroke-width="2.5"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 14.6a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34h-.01a1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87v-.01a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.56 1.03z"/>',
    qr: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20.5 14v.01M14 20.5h3M20.5 17.5v3"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5"/>',
    refresh: '<path d="M19.6 12a7.6 7.6 0 0 1-13 5.4M4.4 12a7.6 7.6 0 0 1 13-5.4"/><path d="M17.4 3v3.8h-3.8M6.6 21v-3.8h3.8"/>',
    shield: '<path d="M12 3l7.5 3v5.4c0 4.6-3 8.2-7.5 9.6-4.5-1.4-7.5-5-7.5-9.6V6L12 3z"/><path d="M9 12l2.2 2.2L15.2 10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.2M12 7.7h.01" stroke-width="2.4"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-.8 2-1.8 0-.9-.5-1.4-.5-2.2 0-1 .8-1.8 1.9-1.8H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2z"/><circle cx="7.8" cy="11.2" r="1.05" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r="1.05" fill="currentColor" stroke="none"/><circle cx="15" cy="7.8" r="1.05" fill="currentColor" stroke="none"/>',
    monitor: '<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 17v3.5"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 2"/>',
    battery: '<rect x="2.5" y="8" width="16.5" height="8" rx="2.4"/><path d="M21.4 10.6v2.8"/><rect x="4.6" y="10" width="9" height="4" rx="1" fill="currentColor" stroke="none"/>',
    del: '<path d="M9 5h10.4A1.6 1.6 0 0 1 21 6.6v10.8a1.6 1.6 0 0 1-1.6 1.6H9l-5.2-7L9 5z"/><path d="M12 9.6l4.4 4.8M16.4 9.6L12 14.4"/>',
    embed: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18M7 6.2h.01M9.5 6.2h.01"/>',
    layers: '<path d="M12 3.2l9 5-9 5-9-5 9-5z"/><path d="M3 12.2l9 5 9-5M3 16.2l9 5 9-5"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.4" cy="9.6" r="1.6"/><path d="M4 17.5l5.4-5 4 3.6 2.8-2.6 3.8 3.8"/>',
    download: '<path d="M12 3.5v11.5M7.2 10.4L12 15.2l4.8-4.8"/><path d="M4.5 19.5h15"/>',
    apk: '<rect x="5" y="2.8" width="14" height="18.4" rx="2.8"/><path d="M9 8.5l1.4 1.6M15 8.5l-1.4 1.6"/><circle cx="9" cy="11.4" r=".85" fill="currentColor" stroke="none"/><circle cx="15" cy="11.4" r=".85" fill="currentColor" stroke="none"/><path d="M8.8 16.4h6.4"/>',
    archive: '<rect x="3.5" y="4" width="17" height="5" rx="1.6"/><path d="M5 9v9.4A1.6 1.6 0 0 0 6.6 20h10.8a1.6 1.6 0 0 0 1.6-1.6V9M10 13h4"/>',
    dot: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>'
  };

  function ic(name, size) {
    const s = size == null ? 1 : size;
    const body = ICONS[name] || ICONS.dot;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:' + s + 'rem;height:' + s + 'rem;display:block;flex:none">' + body + '</svg>';
  }

  function hydrateIcons(root) {
    $$('[data-ic]', root || document).forEach((el) => {
      if (el.classList.contains('ic-hyd')) return;
      if (!el.innerHTML.trim()) el.innerHTML = ic(el.dataset.ic, Number(el.dataset.sz || 1));
      el.classList.add('ic-hyd');
    });
  }

  function wordmarkSvg() {
    return '<svg viewBox="0 0 300 120" fill="none" stroke="currentColor" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path class="wm-h" pathLength="100" d="M20 16v80M20 68C20 44 62 44 62 68v28"/>' +
      '<path class="wm-e" pathLength="100" d="M84 68h44C128 46 84 42 84 68c0 28 42 28 50 10"/>' +
      '<path class="wm-l1" pathLength="100" d="M156 16v80"/>' +
      '<path class="wm-l2" pathLength="100" d="M180 16v80"/>' +
      '<circle class="wm-o" pathLength="100" cx="224" cy="72" r="24"/>' +
      '<circle class="wm-dot" cx="272" cy="89" r="7.5" fill="var(--accent)" stroke="none"/>' +
      '</svg>';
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
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + N + ' ' + N + '" shape-rendering="crispEdges" role="img" aria-label="Hello OS 휴대폰 페어링 QR 코드"><rect width="' + N + '" height="' + N + '" fill="#ffffff"/><path d="' + d + '" fill="#111114"/></svg>';
    }
    return { encode: encode, svg: svg };
  })();

  /* ------------------------------------------------------------
     constants & data
     ------------------------------------------------------------ */
  const PALETTES = {
    aurora: { name: 'Aurora', ko: '오로라', desc: '시안·민트·코랄이 흐르는 기본', colors: ['#7DE3F4', '#7CEBC0', '#FDA4AF', '#FDE68A'] },
    ocean: { name: 'Ocean', ko: '오션', desc: '깊은 블루와 물빛', colors: ['#4CC9F0', '#38BDF8', '#3B82F6', '#5EEAD4'] },
    sunset: { name: 'Sunset', ko: '선셋', desc: '코랄·앰버로 물드는 저녁', colors: ['#FDA4AF', '#FDBA74', '#F9A8D4', '#FDE047'] },
    forest: { name: 'Forest', ko: '포레스트', desc: '초록과 햇살', colors: ['#86EFAC', '#5EEAD4', '#BEF264', '#FDE68A'] },
    lavender: { name: 'Lavender', ko: '라벤더', desc: '보랏빛과 분홍 안개', colors: ['#C4B5FD', '#F0ABFC', '#A5B4FC', '#FBCFE8'] },
    mono: { name: 'Mono', ko: '모노', desc: '크림과 차콜, 단정한 흑백', colors: ['#EFEBE2', '#D6D0C4', '#F7F3EA', '#C7C0B3'] }
  };
  const MOOD_ORDER = ['aurora', 'ocean', 'sunset', 'forest', 'lavender', 'mono'];

  const LIVE = {
    music: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomusic-web/',
    maps: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomaps-web/',
    store: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store/',
    cream: 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/'
  };
  const APPS = {
    music: { name: 'VeloMusic', sub: 'YouTube 음악 플레이어', icon: 'music', live: LIVE.music, prev: ['#FF6B9A', '#8B5CF6'] },
    maps: { name: 'Velo Maps', sub: '지도 · 길찾기', icon: 'pin', live: LIVE.maps, prev: ['#2DD4BF', '#0EA5E9'] },
    folio: { name: 'Folio', sub: '한글 문서 리더·편집기', icon: 'doc', live: null, prev: ['#FDBA4D', '#F4602E'] },
    store: { name: 'Velo Store', sub: 'APK 스토어', icon: 'bag', live: LIVE.store, prev: ['#5B8CFF', '#8B5CF6'] },
    cream: { name: 'Cream ai Hub', sub: 'AI 슈퍼앱', icon: 'spark', live: LIVE.cream, prev: ['#FFB067', '#B794F6'] },
    files: { name: '파일', sub: '저장소 탐색', icon: 'folder', live: null, prev: ['#5CC8FF', '#6D5EF8'] },
    calc: { name: '계산기', sub: '사칙연산', icon: 'calc', live: null, prev: ['#4A4F63', '#171821'] },
    settings: { name: '설정', sub: 'Hello OS 설정', icon: 'gear', live: null, prev: ['#C7B8FF', '#7B8CFF'] }
  };
  const GRID = ['music', 'maps', 'folio', 'store', 'cream', 'files', 'calc', 'settings'];
  const DOCK = ['music', 'maps', 'cream', 'settings'];

  const TRACKS = [
    { title: '새벽의 온도', artist: 'Velo Sessions', dur: 198, c1: '#FF6B9A', c2: '#8B5CF6' },
    { title: '오로라 드라이브', artist: 'Hello Tapes', dur: 224, c1: '#2DD4BF', c2: '#3B82F6' },
    { title: '창가의 오후', artist: '민트 테라스', dur: 186, c1: '#FBBF24', c2: '#FB7185' }
  ];

  const WMO = { 0: '맑음', 1: '대체로 맑음', 2: '구름 조금', 3: '흐림', 45: '안개', 48: '안개', 51: '이슬비', 53: '이슬비', 55: '이슬비', 56: '어는 이슬비', 57: '어는 이슬비', 61: '비', 63: '비', 65: '강한 비', 66: '어는 비', 67: '어는 비', 71: '눈', 73: '눈', 75: '강한 눈', 77: '눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 85: '소낙눈', 86: '소낙눈', 95: '뇌우', 96: '뇌우', 99: '뇌우' };

  const FOLDERS = {
    docs: { name: '문서', icon: 'doc', cls: 'f-docs', total: '74 KB', files: [
      { name: '겨울방학 문법 노트.hwpx', meta: 'hwpx · 오늘 18:02', size: '24 KB', ic: 'doc', cls: 'fi-doc' },
      { name: 'Hello OS 브리프.hwp', meta: 'hwp · 어제 21:14', size: '18 KB', ic: 'doc', cls: 'fi-doc' },
      { name: '스톤 아레나 기획서.hwpx', meta: 'hwpx · 12월 19일', size: '32 KB', ic: 'doc', cls: 'fi-doc' }
    ] },
    music: { name: '음악', icon: 'music', cls: 'f-music', total: '13.3 MB', files: [
      { name: '새벽의 온도.mp3', meta: 'mp3 · 3:18', size: '6.2 MB', ic: 'music', cls: 'fi-music' },
      { name: '오로라 드라이브.mp3', meta: 'mp3 · 3:44', size: '7.1 MB', ic: 'music', cls: 'fi-music' }
    ] },
    photos: { name: '사진', icon: 'image', cls: 'f-photos', total: '6.2 MB', files: [
      { name: '오로라_1219.png', meta: 'png · 1440×2560', size: '2.4 MB', ic: 'image', cls: 'fi-img' },
      { name: '강남_저녁.jpg', meta: 'jpg · 3024×4032', size: '3.8 MB', ic: 'image', cls: 'fi-img' }
    ] },
    downloads: { name: '다운로드', icon: 'download', cls: 'f-down', total: '32.8 MB', files: [
      { name: 'VeloMusic-v2.15.6.apk', meta: 'apk · 어제', size: '14.2 MB', ic: 'apk', cls: 'fi-apk' },
      { name: 'VeloMaps-v1.1.2.apk', meta: 'apk · 12월 20일', size: '18.6 MB', ic: 'apk', cls: 'fi-apk' }
    ] },
    backups: { name: '앱 백업', icon: 'archive', cls: 'f-backup', total: '48.2 MB', files: [
      { name: 'hello-os-backup.zip', meta: 'zip · 오늘 03:00', size: '48.2 MB', ic: 'archive', cls: 'fi-zip' }
    ] }
  };
  const FOLDER_ORDER = ['docs', 'music', 'photos', 'downloads', 'backups'];

  const FOLIO_DOCS = [
    { name: '겨울방학 문법 노트.hwpx', meta: 'hwpx · 24 KB · 오늘', body: [
      '중3 영어 겨울방학 문법 커리큘럼을 정리한 노트입니다. <b>문장의 형식</b>부터 관계사까지 6주 동안 차근차근 따라가요.',
      '1주차 · 문장의 기본 구조 / 2주차 · 시제와 조동사 / 3주차 · to부정사와 동명사 / 4주차 · 비교급과 최상급 / 5주차 · 관계사 / 6주차 · 실전 모의고사'
    ] },
    { name: 'Hello OS 브리프.hwp', meta: 'hwp · 18 KB · 어제', body: [
      '고정 브랜드 컬러 없이 오로라처럼 흐르는 무드 팔레트 여섯 가지(Aurora·Ocean·Sunset·Forest·Lavender·Mono)를 중심으로 한 새 OS 프로토타입입니다.',
      '<b>hello.</b> 부팅 스플래시, 감성 타이포 잠금화면, 비대칭 위젯 홈, 오로라 블러 제어센터, 초기 설정 다섯 걸음을 담았습니다.'
    ] },
    { name: '스톤 아레나 기획서.hwpx', meta: 'hwpx · 32 KB · 12월 19일', body: [
      '판 위에서 알과 스톤이 부딪히는 3D 전략 대전 게임 기획서입니다. 보드가 주인공이고 UI는 최소한으로 둡니다.',
      '필드 스코어·리워드 박스·최대 Lv.11 경제 규칙은 출시 이후에도 바꾸지 않는 것을 원칙으로 합니다.'
    ] }
  ];

  const MAP_DEST = {
    gangnam: { title: '강남역까지 18분', sub: '4.2 km · 자동차 · 현재 위치에서 출발' },
    home: { title: '집까지 12분', sub: '3.1 km · 자동차 · 곧 출발' },
    school: { title: '채움클래스까지 9분', sub: '2.4 km · 자동차 · 현재 위치에서 출발' }
  };

  const CREAM_IDEAS = [
    { t: 'Creamy 시작하기', d: '무엇이든 편하게 물어보세요', ic: 'spark' },
    { t: '오늘 날씨 요약', d: '서울 강남구 · 옷차림까지', ic: 'sun' },
    { t: '일정 정리', d: '이번 주 할 일을 한눈에', ic: 'clock' },
    { t: '웹 만들기', d: 'Kite로 페이지 바로 띄우기', ic: 'layers' }
  ];

  const STORE_APPS = [
    { id: 'music', name: 'VeloMusic', meta: 'v2.15.6 · 14.2 MB', chip: '업데이트', upd: true },
    { id: 'maps', name: 'Velo Maps', meta: 'v1.1.2 · 18.6 MB', chip: '업데이트', upd: true },
    { id: 'folio', name: 'Folio', meta: 'v1.0.2 · 3.6 MB', chip: '설치됨', upd: false },
    { id: 'store', name: 'Velo Store', meta: 'v1.0.10 · 4.1 MB', chip: '설치됨', upd: false },
    { id: 'cream', name: 'Cream ai Hub', meta: 'v0.9.4 · 8.8 MB', chip: '설치', upd: true }
  ];

  /* ------------------------------------------------------------
     state
     ------------------------------------------------------------ */
  const SETUP_KEY = 'hello_os_setup_done';
  const KEY = 'hello-os-state-v1';
  const DEFAULTS = {
    theme: 'light', mood: 'aurora', moodAuto: false,
    wifi: true, wifiName: 'Hello-5G', bt: true,
    phone: false, mirror: true, clip: false,
    pin: true, pinCode: '0000', brightness: 88, volume: 65,
    displayMode: null, recents: [], pairId: null, pairPin: null
  };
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
    return 'HLO-' + s;
  }
  function makePairPin() { return String(Math.floor(100000 + Math.random() * 900000)); }
  if (!S.pairId) S.pairId = makePairId();
  if (!S.pairPin) S.pairPin = makePairPin();
  if (!S.displayMode) S.displayMode = window.innerWidth >= 760 ? '7' : 'fit';
  save();

  const pairPayload = () => 'hello://pair?os=helloos&id=' + encodeURIComponent(S.pairId) + '&pin=' + S.pairPin;
  const pairCodeText = () => S.pairPin.slice(0, 3) + ' ' + S.pairPin.slice(3);
  const displayName = (m) => (m === '7' ? '7인치 · 720 × 1280' : m === '5' ? '5인치 · 540 × 960' : '전체화면 · 기기 맞춤');
  const swatchStyle = (id) => {
    const c = PALETTES[id].colors;
    return 'background:radial-gradient(58% 62% at 18% 22%, ' + c[0] + ' 0%, transparent 70%),' +
      'radial-gradient(52% 58% at 85% 24%, ' + c[1] + ' 0%, transparent 72%),' +
      'radial-gradient(60% 62% at 76% 92%, ' + c[2] + ' 0%, transparent 72%),' +
      'radial-gradient(56% 58% at 18% 86%, ' + c[3] + ' 0%, transparent 74%),' +
      'linear-gradient(135deg, #1b1c26, #2d2f3c)';
  };

  /* ------------------------------------------------------------
     DOM refs
     ------------------------------------------------------------ */
  const osEl = $('#os');
  const device = $('#device');
  const deviceWrap = $('#device-wrap');
  const deviceLabel = $('#device-label');
  const setupEl = $('#setup');
  const setupScroll = $('#setup-scroll');
  const appStage = $('#app-stage');
  const appBody = $('#app-body');
  const recentsEl = $('#recents');
  const controlEl = $('#control');
  const bootWm = $('#boot-wm');
  const lockEl = $('#lock');

  let view = 'boot';
  let currentApp = null;
  let appBack = null;
  let embedOn = false;
  let controlOpen = false;
  let recentsPrev = 'home';
  let phoneBusy = false;
  let pairBusy = false;
  let pinEntry = '';
  let pinVisible = false;
  let lastHour = 12;
  let bootTimer = null;
  const ui = { ota: 'idle' };
  let layoutInfo = { w: 390, h: 844, scalePct: 100, mode: 'fit' };

  /* ------------------------------------------------------------
     clock helpers (Asia/Seoul)
     ------------------------------------------------------------ */
  let tzFmt;
  try {
    tzFmt = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  } catch (e) {
    tzFmt = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  }
  function seoulNow() {
    const parts = {};
    tzFmt.formatToParts(new Date()).forEach((p) => { if (p.type !== 'literal') parts[p.type] = p.value; });
    const hour = parseInt(parts.hour, 10) % 24;
    const month = parseInt(parts.month, 10);
    const day = parseInt(parts.day, 10);
    const hh = String(hour).padStart(2, '0');
    const mm = String(parts.minute || '00').padStart(2, '0');
    return { hour: hour, month: month, day: day, weekday: parts.weekday || '', hh: hh, mm: mm, time: hh + ':' + mm, date: month + '월 ' + day + '일', fullDate: month + '월 ' + day + '일 ' + (parts.weekday || '') };
  }
  function greetingFor(hour) {
    if (hour >= 5 && hour < 8) return '좋은 아침이에요.';
    if (hour >= 8 && hour < 12) return '상쾌한 오전이에요.';
    if (hour >= 12 && hour < 17) return '나른한 오후예요.';
    if (hour >= 17 && hour < 21) return '좋은 저녁이에요.';
    return '편안한 밤 되세요.';
  }
  function tintFor(hour) {
    if (hour >= 5 && hour < 9) return 'rgba(255, 214, 160, .16)';
    if (hour >= 9 && hour < 16) return 'rgba(180, 225, 255, .07)';
    if (hour >= 16 && hour < 19) return 'rgba(255, 168, 140, .16)';
    if (hour >= 19 && hour < 22) return 'rgba(120, 110, 220, .12)';
    return 'rgba(70, 70, 160, .16)';
  }
  function autoMoodFor(hour) {
    if (hour >= 5 && hour < 10) return 'aurora';
    if (hour >= 10 && hour < 16) return 'ocean';
    if (hour >= 16 && hour < 19) return 'sunset';
    if (hour >= 19 && hour < 22) return 'lavender';
    return 'mono';
  }
  function resolvedMood() { return S.moodAuto ? autoMoodFor(lastHour) : S.mood; }

  function tick(force) {
    const t = seoulNow();
    const prevHour = lastHour;
    lastHour = t.hour;
    $('#sb-time').textContent = t.time;
    $('#wg-clock').textContent = t.time;
    $('#wg-clock-date').textContent = t.date;
    $('#wg-clock-day').textContent = t.weekday;
    $('#lock-clock').textContent = t.time;
    $('#lock-date').textContent = t.fullDate;
    const g = greetingFor(t.hour);
    $('#lock-greet').textContent = g;
    $('#home-greet').textContent = g + ' 오늘도 반가워요.';
    $('#home-date').textContent = t.fullDate;
    document.documentElement.style.setProperty('--time-tint', tintFor(t.hour));
    if (force || (S.moodAuto && prevHour !== t.hour)) applyMood();
  }

  /* ------------------------------------------------------------
     layout (7-inch 720×1280 / 5-inch 540×960 / fit)
     ------------------------------------------------------------ */
  function layout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const mode = S.displayMode;
    let W, H, root, scale = 1;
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
      layoutInfo = { w: W, h: H, scalePct: 100, mode: mode };
    } else {
      const base = mode === '7' ? [720, 1280] : [540, 960];
      W = base[0]; H = base[1];
      const framed = vw >= 760;
      device.classList.add('framed');
      const padX = framed ? 56 : 0;
      const padY = framed ? 84 : 44;
      scale = Math.min((vw - padX) / W, (vh - padY) / H, 1);
      scale = Math.max(scale, 0.15);
      deviceWrap.style.width = (W * scale) + 'px'; deviceWrap.style.height = (H * scale) + 'px';
      device.style.width = W + 'px'; device.style.height = H + 'px';
      device.style.transform = 'scale(' + scale + ')';
      root = mode === '7' ? 20 : 16;
      deviceLabel.hidden = false;
      deviceLabel.textContent = (mode === '7' ? '7인치' : '5인치') + ' · ' + W + ' × ' + H + ' 세로 · ' + Math.round(scale * 100) + '% 표시';
      layoutInfo = { w: W, h: H, scalePct: Math.round(scale * 100), mode: mode };
    }
    document.documentElement.style.fontSize = root.toFixed(2) + 'px';
    osEl.classList.toggle('wide', W / root >= 32);
    osEl.classList.toggle('landscape', W > H);
    syncDisplayUI();
  }

  function syncDisplayUI() {
    $$('#cc-seg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === S.displayMode));
    const ccNow = $('#cc-d-now');
    if (ccNow) ccNow.textContent = S.displayMode === 'fit' ? ('전체화면 · ' + layoutInfo.w + ' × ' + layoutInfo.h) : (displayName(S.displayMode) + ' 세로');
    $$('[data-set-mode]').forEach((b) => b.classList.toggle('on', b.dataset.setMode === S.displayMode));
    const setSizeNow = $('#set-size-now'); if (setSizeNow) setSizeNow.textContent = displayName(S.displayMode);
    const setRes = $('#set-res'); if (setRes) setRes.textContent = '현재 ' + layoutInfo.w + ' × ' + layoutInfo.h + ' · ' + Math.round(layoutInfo.scalePct || 100) + '% 표시';
    $$('#setup-body .size-opt').forEach((b) => {
      const on = b.dataset.suMode === S.displayMode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      const r = b.querySelector('.size-radio'); if (r) r.innerHTML = on ? ic('check', 0.82) : '';
    });
    const suNow = $('#su-size-now'); if (suNow) suNow.textContent = displayName(S.displayMode);
  }

  function setDisplayMode(mode) {
    if (['7', '5', 'fit'].indexOf(mode) < 0) return;
    S.displayMode = mode; save(); layout();
  }

  /* ------------------------------------------------------------
     apply state / theme / mood
     ------------------------------------------------------------ */
  function setSwitch(id, on, stateText) {
    const el = $('#' + id); if (!el) return;
    el.setAttribute('aria-checked', on ? 'true' : 'false');
    const st = $('#' + id + '-state'); if (st) st.textContent = stateText;
  }
  function setRangeFill(input, pct) { input.style.setProperty('--val', pct.toFixed(1) + '%'); }

  function setTheme(theme) {
    S.theme = theme === 'dark' ? 'dark' : 'light';
    save(); applyState();
    if (currentApp === 'settings') rerenderApp(true);
    syncSetupTheme();
  }
  function setMood(id) {
    if (!PALETTES[id]) return;
    S.mood = id; S.moodAuto = false;
    save(); applyState();
    if (currentApp === 'settings') rerenderApp(true);
    syncSetupMood();
  }

  function applyMood() {
    const rm = resolvedMood();
    document.documentElement.dataset.mood = rm;
    const p = PALETTES[rm];
    const wm = $('#wg-mood-name'); if (wm) wm.textContent = S.moodAuto ? (p.name + ' · 자동') : p.name;
    const cm = $('#cc-mood-name'); if (cm) cm.textContent = p.name + ' · ' + p.ko + (S.moodAuto ? ' · 자동' : '');
    $$('#cc-moods .cc-mood').forEach((b) => {
      const id = b.dataset.mood;
      const active = S.moodAuto ? (id === rm) : (id === S.mood);
      b.classList.toggle('active', active);
      b.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    $$('#setup-body .mood-card').forEach((c) => {
      const on = c.dataset.suMood === S.mood && !S.moodAuto;
      c.classList.toggle('on', on);
      c.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  function applyState() {
    const root = document.documentElement;
    root.dataset.theme = S.theme;
    root.style.setProperty('--time-tint', tintFor(lastHour));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', S.theme === 'dark' ? '#0B0C12' : '#F5F1E8');
    $('#dim').style.opacity = (((100 - S.brightness) / 100) * 0.72).toFixed(3);
    $('#sb-wifi').classList.toggle('off', !S.wifi);
    $('#sb-bt').classList.toggle('off', !S.bt);
    $('#sb-phone').classList.toggle('off', !S.phone);
    const lw = $('#lock-wifi'); if (lw) { lw.classList.toggle('off', !S.wifi); lw.style.opacity = S.wifi ? '' : '.3'; }
    const ww = $('#wg-phone');
    ww.classList.toggle('off', !S.phone);
    $('#wg-phone-on').textContent = S.phone ? '연결됨' : '연결 안 됨';
    $('#wg-phone-desc').textContent = S.phone ? ('알림 미러링 ' + (S.mirror ? '켜짐' : '꺼짐') + ' · 클립보드 ' + (S.clip ? '켜짐' : '꺼짐')) : '탭해서 설정에서 다시 연결하세요';
    setSwitch('tg-wifi', S.wifi, S.wifi ? (S.wifiName + ' 연결됨') : '꺼짐');
    setSwitch('tg-bt', S.bt, S.bt ? 'S26 · 켜짐' : '꺼짐');
    setSwitch('tg-phone', S.phone, phoneBusy ? '페어링 중…' : (S.phone ? '연결됨 · 78%' : '연결 안 됨'));
    setSwitch('tg-theme', S.theme === 'dark', S.theme === 'dark' ? '켜짐' : '꺼짐');
    const br = $('#bright-range'), vr = $('#vol-range');
    br.value = S.brightness; vr.value = S.volume;
    setRangeFill(br, ((S.brightness - 10) / 90) * 100);
    setRangeFill(vr, S.volume);
    $('#bright-val').textContent = S.brightness + '%';
    $('#vol-val').textContent = S.volume + '%';
    $('#vol-ic').innerHTML = ic(S.volume === 0 ? 'volume-mute' : 'volume', 1.15);
    const sw = $('#lock-swipe-txt'); if (sw && view === 'lock') sw.textContent = S.pin ? '위로 밀어 열기 · PIN' : '위로 밀어 열기';
    applyMood();
    save();
    syncDisplayUI();
  }

  /* ------------------------------------------------------------
     weather
     ------------------------------------------------------------ */
  function weatherIcon(code) {
    const sun = '<circle cx="27" cy="21" r="9.2" fill="#FBBF24"/><circle cx="24" cy="18" r="3.8" fill="#FDE68A" opacity=".85"/>' +
      '<g stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"><path d="M27 5.5v3.8M27 32.7v3.8M11.5 21h3.8M38.7 21h3.8M16 10l2.7 2.7M35.3 29.3L38 32M16 32l2.7-2.7M35.3 12.7L38 10"/></g>';
    const cloud = '<path d="M14 30.5a7.1 7.1 0 0 1 .8-14.1 9.6 9.6 0 0 1 18.2-.9 7.5 7.5 0 0 1 1 15H14z" fill="#CBD5E1"/><path d="M14.6 30a6.6 6.6 0 0 1 .7-13 8.9 8.9 0 0 1 17-1" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round" opacity=".65"/>';
    if (code === 0) return '<svg viewBox="0 0 48 48">' + sun + '</svg>';
    if (code === 1 || code === 2) return '<svg viewBox="0 0 48 48"><g transform="translate(2 -5) scale(.76)">' + sun + '</g>' + cloud + '</svg>';
    if (code === 3) return '<svg viewBox="0 0 48 48">' + cloud + '</svg>';
    if (code === 45 || code === 48) return '<svg viewBox="0 0 48 48">' + cloud + '<g stroke="#94A3B8" stroke-width="2.3" stroke-linecap="round"><path d="M12 35.5h24M16 40.5h16"/></g></svg>';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return '<svg viewBox="0 0 48 48">' + cloud + '<g stroke="#38BDF8" stroke-width="2.7" stroke-linecap="round"><path d="M17 35.5l-2 5M25 35.5l-2 5M33 35.5l-2 5"/></g></svg>';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return '<svg viewBox="0 0 48 48">' + cloud + '<g fill="#7DD3FC"><circle cx="17" cy="37.5" r="2"/><circle cx="25" cy="40.5" r="2"/><circle cx="33" cy="37.5" r="2"/></g></svg>';
    return '<svg viewBox="0 0 48 48">' + cloud + '<path d="M26 32.5l-4.2 7h5l-2 6 7.4-9.4h-5.2l3.2-3.6z" fill="#FBBF24"/></svg>';
  }
  async function loadWeather() {
    try {
      const u = 'https://api.open-meteo.com/v1/forecast?latitude=37.4979&longitude=127.0276&current=temperature_2m,weather_code,apparent_temperature&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FSeoul&forecast_days=1';
      const r = await fetch(u);
      if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json();
      const code = j.current.weather_code;
      $('#wg-temp').textContent = Math.round(j.current.temperature_2m) + '°';
      $('#wg-cond').textContent = WMO[code] || '날씨';
      $('#wg-hl').textContent = '최고 ' + Math.round(j.daily.temperature_2m_max[0]) + '° · 최저 ' + Math.round(j.daily.temperature_2m_min[0]) + '°';
      $('#wg-ic').innerHTML = weatherIcon(code);
      $('#wg-weather').classList.add('loaded');
    } catch (e) {
      $('#wg-temp').textContent = '--°';
      $('#wg-cond').textContent = '날씨를 불러올 수 없어요 · 눌러서 다시 시도';
    }
  }

  /* ------------------------------------------------------------
     player (shared across lock / home / music app)
     ------------------------------------------------------------ */
  const P = { i: 0, playing: false, pos: 0 };
  const curTrack = () => TRACKS[P.i];
  const fmtDur = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function syncPlayer() {
    const t = curTrack();
    document.documentElement.style.setProperty('--pc1', t.c1);
    document.documentElement.style.setProperty('--pc2', t.c2);
    $$('[data-p-title]').forEach((el) => { el.textContent = t.title; });
    $$('[data-p-artist]').forEach((el) => { el.textContent = t.artist; });
    $$('[data-p-fill]').forEach((el) => { el.style.width = Math.min(100, (P.pos / t.dur) * 100).toFixed(1) + '%'; });
    $$('[data-p-toggle]').forEach((el) => {
      el.setAttribute('aria-label', P.playing ? '일시정지' : '재생');
      const host = el.querySelector('[data-p-ic]');
      if (host) { host.classList.add('ic-hyd'); host.innerHTML = ic(P.playing ? 'pause' : 'play', el.classList.contains('live-play') ? 0.98 : (el.classList.contains('wm-play') ? 1.02 : 1.02)); }
    });
    ['#lock-music', '#wg-music'].forEach((sel) => { const el = $(sel); if (el) el.classList.toggle('playing', P.playing); });
    $$('.mp-track').forEach((el) => el.classList.toggle('on', Number(el.dataset.track) === P.i));
  }
  function togglePlay() { P.playing = !P.playing; syncPlayer(); }
  function nextTrack() { P.i = (P.i + 1) % TRACKS.length; P.pos = 0; P.playing = true; syncPlayer(); }
  function prevTrack() {
    if (P.pos > 3) { P.pos = 0; } else { P.i = (P.i - 1 + TRACKS.length) % TRACKS.length; P.pos = 0; }
    syncPlayer();
  }
  function setTrack(i) { if (i < 0 || i >= TRACKS.length) return; P.i = i; P.pos = 0; P.playing = true; syncPlayer(); }
  setInterval(() => {
    if (!P.playing) return;
    P.pos += 1;
    if (P.pos >= curTrack().dur) { P.i = (P.i + 1) % TRACKS.length; P.pos = 0; }
    syncPlayer();
  }, 1000);

  /* ------------------------------------------------------------
     app tiles / grid / dock
     ------------------------------------------------------------ */
  function appTileHtml(id) {
    const a = APPS[id];
    return '<span class="app-tile t-' + id + '">' + ic(a.icon, 1.55) + '</span>';
  }
  function appBtnHtml(id, inDock) {
    const a = APPS[id];
    return '<button type="button" class="app-btn" data-app="' + id + '" aria-label="' + esc(a.name) + ' 열기">' + appTileHtml(id) + (inDock ? '' : '<span class="app-name">' + esc(a.name) + '</span>') + '</button>';
  }
  function buildHome() {
    $('#app-grid').innerHTML = GRID.map((id) => appBtnHtml(id)).join('');
    $('#dock').innerHTML = DOCK.map((id) => appBtnHtml(id, true)).join('');
  }
  function buildMoodChips() {
    $('#cc-moods').innerHTML = MOOD_ORDER.map((id) => {
      const p = PALETTES[id];
      return '<button type="button" class="cc-mood" data-mood="' + id + '" role="radio" aria-checked="false" aria-label="' + p.name + ' 무드">' +
        '<span class="cc-mood-sw" style="' + swatchStyle(id) + '"></span>' +
        '<span class="cc-mood-name">' + p.name + '</span>' +
      '</button>';
    }).join('');
  }

  /* ------------------------------------------------------------
     view switching
     ------------------------------------------------------------ */
  function setView(v) {
    view = v;
    osEl.dataset.view = v;
    const map = { boot: '#boot', lock: '#lock', home: '#home', app: '#app-stage' };
    Object.keys(map).forEach((k) => { $(map[k]).classList.toggle('on', k === v); });
    setupEl.classList.toggle('show', v === 'setup');
  }

  function restartWordmark() {
    bootWm.innerHTML = wordmarkSvg();
  }
  function runBoot(next) {
    clearTimeout(bootTimer);
    setView('boot');
    restartWordmark();
    bootTimer = setTimeout(() => { bootTimer = null; if (next) next(); }, 1650);
  }

  /* ------------------------------------------------------------
     lock screen / PIN
     ------------------------------------------------------------ */
  function goLock() {
    closeControl(); hideRecents(true);
    pinEntry = ''; pinVisible = false;
    $('#pin-pad').classList.remove('open');
    $('#pin-pad').hidden = true;
    $('#pin-msg').textContent = ''; $('#pin-msg').classList.remove('err');
    $('#lock-swipe-txt').textContent = S.pin ? '위로 밀어 열기 · PIN' : '위로 밀어 열기';
    renderPinDots();
    tick(false);
    setView('lock');
  }
  function requestUnlock() {
    if (S.pin) showPinPad(); else unlockNow();
  }
  function showPinPad() {
    pinEntry = ''; pinVisible = true;
    $('#pin-msg').textContent = ''; $('#pin-msg').classList.remove('err');
    const pad = $('#pin-pad');
    pad.hidden = false;
    void pad.offsetWidth;
    pad.classList.add('open');
    renderPinDots();
  }
  function hidePinPad() {
    pinVisible = false;
    const pad = $('#pin-pad');
    pad.classList.remove('open');
    pad.hidden = true;
  }
  function unlockNow() { hidePinPad(); setView('home'); }
  function renderPinDots() {
    $$('#pin-dots i').forEach((d, i) => d.classList.toggle('on', i < pinEntry.length));
  }
  function pinPress(key) {
    const msg = $('#pin-msg'); msg.classList.remove('err');
    if (key === 'cancel') { hidePinPad(); return; }
    if (key === 'del') { pinEntry = pinEntry.slice(0, -1); renderPinDots(); return; }
    if (pinEntry.length >= 4) return;
    pinEntry += key; renderPinDots(); msg.textContent = '';
    if (pinEntry.length === 4) {
      if (pinEntry === S.pinCode) {
        setTimeout(() => { if (view === 'lock') unlockNow(); }, 140);
      } else {
        msg.textContent = 'PIN이 올바르지 않습니다'; msg.classList.add('err');
        const pad = $('#pin-pad');
        pad.classList.remove('shake'); void pad.offsetWidth; pad.classList.add('shake');
        setTimeout(() => { pinEntry = ''; renderPinDots(); }, 460);
      }
    }
  }

  /* ------------------------------------------------------------
     apps
     ------------------------------------------------------------ */
  function syncBackBtn() {
    const b = $('#app-back'); if (b) b.hidden = false;
  }
  function goHome() {
    hideRecents(true); closeControl();
    if (currentApp) { currentApp = null; appBack = null; embedOn = false; }
    appBody.innerHTML = '';
    appBody.className = 'app-body scroll';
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
  function openApp(id, opts) {
    const app = APPS[id]; if (!app) return;
    closeControl(); hideRecents(true);
    currentApp = id; embedOn = false; appBack = null;
    S.recents = [id].concat(S.recents.filter((x) => x !== id)).slice(0, 6);
    save();
    $('#app-head-ic').innerHTML = appTileHtml(id);
    $('#app-head-name').textContent = app.name;
    $('#app-head-sub').textContent = app.sub;
    syncBackBtn();
    appBody.className = 'app-body scroll';
    appBody.innerHTML = '';
    mountApp(id);
    appBody.scrollTop = 0;
    setView('app');
    appBody.classList.remove('enter'); void appBody.offsetWidth; appBody.classList.add('enter');
    if (opts && opts.section) {
      setTimeout(() => {
        if (currentApp !== id) return;
        const el = $('#' + opts.section); if (!el) return;
        const top = el.getBoundingClientRect().top - appBody.getBoundingClientRect().top + appBody.scrollTop - 8;
        appBody.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }, 220);
    }
  }
  function mountApp(id) {
    appBody.className = 'app-body scroll';
    appBody.innerHTML = '';
    if (id === 'settings') { appBody.innerHTML = renderSettings(); appBack = null; }
    else if (id === 'calc') { resetCalc(); renderCalc(); appBack = null; }
    else if (id === 'files') { filesOpen = null; appBack = filesBack; renderFiles(); }
    else if (id === 'folio') { folioOpen = -1; appBack = folioBack; renderFolio(); }
    else { renderWeb(id); appBack = function () { if (embedOn) { toggleEmbed(); return true; } return false; }; }
    syncBackBtn();
  }
  function rerenderApp(keepScroll) {
    if (!currentApp) return;
    const sc = appBody.scrollTop;
    if (currentApp === 'settings') appBody.innerHTML = renderSettings();
    else if (currentApp === 'files') appBody.innerHTML = renderFilesView();
    else if (currentApp === 'folio') appBody.innerHTML = renderFolioView();
    if (keepScroll) appBody.scrollTop = sc;
    syncBackBtn();
  }

  /* ---------------- settings ---------------- */
  function renderSettings() {
    const rm = resolvedMood();
    const p = PALETTES[rm];
    const moodCards = MOOD_ORDER.map((id) => {
      const on = S.mood === id && !S.moodAuto;
      return '<button type="button" class="set-mood' + (on ? ' on' : '') + '" data-set-mood="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="mood-swatch" style="' + swatchStyle(id) + '"></span>' +
        '<span class="set-mood-name">' + PALETTES[id].name + '</span>' +
      '</button>';
    }).join('');
    const payload = pairPayload();
    const modeBtns = ['7', '5', 'fit'].map((m) => '<button type="button" data-set-mode="' + m + '" class="' + (S.displayMode === m ? 'on' : '') + '">' + (m === '7' ? '7인치' : m === '5' ? '5인치' : '전체화면') + '</button>').join('');
    const themeBtns = '<button type="button" data-set-theme="light" class="' + (S.theme === 'light' ? 'on' : '') + '">라이트</button><button type="button" data-set-theme="dark" class="' + (S.theme === 'dark' ? 'on' : '') + '">다크</button>';
    const otaMsg = ui.ota === 'busy' ? '확인 중…' : (ui.ota === 'done' ? '최신 버전입니다 · 0.1.0-preview' : '');
    return '<div class="set">' +
      '<div class="set-hero glass"><div class="wordmark static">' + wordmarkSvg() + '</div><div class="set-hero-meta"><b>Hello OS 0.1 Preview</b><span>Raspberry Pi 5 · 720 × 1280</span></div></div>' +

      '<section class="set-sec" id="set-mood">' +
        '<div class="set-h"><b>무드 컬러</b><span>' + p.name + ' · ' + p.ko + (S.moodAuto ? ' · 자동' : '') + '</span></div>' +
        '<div class="set-moods" role="group" aria-label="무드 컬러">' + moodCards + '</div>' +
        '<button type="button" class="set-auto" data-set-auto-mood role="switch" aria-checked="' + (S.moodAuto ? 'true' : 'false') + '">' +
          '<span class="set-auto-ic">' + ic('sun', 0.95) + '</span>' +
          '<span class="set-auto-txt"><b>시간에 따라 자동 전환</b><span>아침·낮·노을·밤에 어울리는 무드로 흐르듯 바뀌어요</span></span>' +
          '<span class="switch" aria-hidden="true"></span>' +
        '</button>' +
      '</section>' +

      '<section class="set-sec" id="set-display">' +
        '<div class="set-h"><b>테마와 화면 크기</b><span id="set-size-now">' + esc(displayName(S.displayMode)) + '</span></div>' +
        '<div class="set-card glass set-display-rows">' +
          '<div class="set-row"><div class="set-row-k"><b>화면 톤</b><span>라이트와 다크를 자유롭게</span></div><div class="seg">' + themeBtns + '</div></div>' +
          '<div class="set-row"><div class="set-row-k"><b>화면 크기</b><span>7인치 기본 · 5인치 · 전체화면</span></div><div class="seg">' + modeBtns + '</div></div>' +
          '<div class="set-size-now" id="set-res">현재 ' + layoutInfo.w + ' × ' + layoutInfo.h + ' · ' + Math.round(layoutInfo.scalePct || 100) + '% 표시</div>' +
        '</div>' +
      '</section>' +

      '<section class="set-sec" id="set-phone">' +
        '<div class="set-h"><b>폰 연결과 알림 미러링</b><span>Galaxy S26</span></div>' +
        '<div class="set-card glass set-pair">' +
          '<div class="set-pair-top">' +
            '<div class="pair-qr" data-payload="' + esc(payload) + '">' + QR.svg(payload) + '</div>' +
            '<div class="set-pair-info">' +
              '<span class="set-pair-state' + (S.phone ? ' on' : '') + '"><i></i>' + (S.phone ? '연결됨 · 78%' : '연결 안 됨') + '</span>' +
              '<div class="pair-code"><b>' + pairCodeText() + '</b></div>' +
              '<span class="set-pair-url">' + esc(payload) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="set-btns">' +
            '<button type="button" class="set-btn primary" data-pair-test' + (pairBusy ? ' disabled' : '') + '>' + ic('phone', 0.85) + (pairBusy ? '연결 중…' : '연결 테스트') + '</button>' +
            (S.phone || pairBusy ? '<button type="button" class="set-btn" data-pair-off>연결 해제</button>' : '') +
          '</div>' +
          '<div class="set-toggles">' +
            '<div class="set-row"><div class="set-row-k"><b>알림 미러링</b><span>폰 알림을 Hello OS에 조용히 모아 보여줘요</span></div><button type="button" class="switch" data-toggle-mirror role="switch" aria-checked="' + (S.mirror ? 'true' : 'false') + '" aria-label="알림 미러링"></button></div>' +
            '<div class="set-row"><div class="set-row-k"><b>클립보드 공유</b><span>복사한 내용을 기기 사이에 나눠요</span></div><button type="button" class="switch" data-toggle-clip role="switch" aria-checked="' + (S.clip ? 'true' : 'false') + '" aria-label="클립보드 공유"></button></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="set-sec" id="set-pin">' +
        '<div class="set-h"><b>보안</b><span>잠금화면</span></div>' +
        '<div class="set-card glass set-toggles">' +
          '<button type="button" class="set-row" data-set-pin role="switch" aria-checked="' + (S.pin ? 'true' : 'false') + '"><div class="set-row-k"><b>PIN 잠금</b><span>잠금화면을 열 때 4자리 PIN을 입력해요</span></div><span class="switch" aria-hidden="true"></span></button>' +
          '<div class="set-row"><div class="set-row-k"><b>현재 PIN</b><span>' + (S.pin ? '시작 PIN으로 설정됨' : '사용 안 함 · 밀어서 바로 열림') + '</span></div><span class="set-row-v">' + (S.pin ? esc(S.pinCode) : '—') + '</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="set-sec" id="set-system">' +
        '<div class="set-h"><b>시스템</b><span>Hello OS 0.1 Preview</span></div>' +
        '<div class="set-card glass" style="padding:.35rem .78rem .7rem">' +
          '<div class="set-info-row"><span>버전</span><b>Hello OS 0.1 Preview</b></div>' +
          '<div class="set-info-row"><span>빌드</span><b>0.1.0-preview · 2026.12</b></div>' +
          '<div class="set-info-row"><span>기기</span><b>Raspberry Pi 5</b></div>' +
          '<div class="set-info-row"><span>표시</span><b>' + layoutInfo.w + ' × ' + layoutInfo.h + ' · ' + Math.round(layoutInfo.scalePct || 100) + '%</b></div>' +
          '<div class="set-info-row"><span>저장공간</span><b>18.4GB 여유 / 32GB</b></div>' +
          '<div class="set-info-row"><span>계정</span><b>hello@local</b></div>' +
          '<div class="set-ota-row"><button type="button" class="set-btn" data-ota' + (ui.ota === 'busy' ? ' disabled' : '') + '>' + ic('refresh', 0.82) + (ui.ota === 'busy' ? '확인 중…' : '업데이트 확인') + '</button><span class="set-ota-msg" id="set-ota-msg">' + esc(otaMsg) + '</span></div>' +
          '<div class="set-note">' + ic('info', 0.9) + '<span>Hello OS 0.1 Preview · Target: Raspberry Pi 5 · 웹 프로토타입</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="set-sec" id="set-setup">' +
        '<div class="set-h"><b>초기 설정</b><span>다시 둘러보기</span></div>' +
        '<button type="button" class="set-reopen" data-reopen-setup><span class="set-reopen-ic">' + ic('spark', 1.02) + '</span><span class="set-reopen-txt"><b>초기 설정 다시 열기</b><span>무드·화면 크기·QR 연결·PIN을 다시 정할 수 있어요</span></span>' + ic('chevron-right', 1) + '</button>' +
      '</section>' +
      '<p class="set-foot">hello. — 매일 켜는 순간이 조금 더 다정해지도록.</p>' +
    '</div>';
  }

  function startSettingsPairTest() {
    if (pairBusy) return;
    pairBusy = true;
    const btn = appBody.querySelector('[data-pair-test]');
    if (btn) { btn.disabled = true; btn.textContent = '연결 중…'; }
    const st = appBody.querySelector('.set-pair-state');
    if (st) { st.classList.remove('on'); st.innerHTML = '<i></i>연결 중…'; }
    setTimeout(() => {
      pairBusy = false; S.phone = true; save(); applyState();
      if (currentApp === 'settings') rerenderApp(true);
    }, 750);
  }
  function startOtaCheck() {
    if (ui.ota === 'busy') return;
    ui.ota = 'busy';
    rerenderApp(true);
    setTimeout(() => { ui.ota = 'done'; if (currentApp === 'settings') rerenderApp(true); }, 1100);
  }

  /* ---------------- calculator ---------------- */
  let calc = { cur: '0', expr: '', acc: null, op: null, fresh: true, err: '' };
  const OPSYM = { add: '+', sub: '−', mul: '×', div: '÷' };
  function resetCalc() { calc = { cur: '0', expr: '', acc: null, op: null, fresh: true, err: '' }; }
  function fmtNum(n) {
    if (!isFinite(n)) return '0';
    let r = Math.round(n * 1e10) / 1e10;
    if (Math.abs(r) >= 1e12) return r.toExponential(6).replace('e+', 'e');
    return String(r);
  }
  function calcApply(a, op, b) {
    if (op === 'add') return a + b;
    if (op === 'sub') return a - b;
    if (op === 'mul') return a * b;
    if (op === 'div') return b === 0 ? NaN : a / b;
    return b;
  }
  function calcDisplay() {
    const cur = $('#calc-cur'), expr = $('#calc-expr');
    if (!cur || !expr) return;
    cur.textContent = calc.cur;
    expr.textContent = calc.err || calc.expr || ' ';
    expr.classList.toggle('err', !!calc.err);
  }
  function renderCalc() {
    appBody.innerHTML = '<div class="calc">' +
      '<div class="calc-display glass"><div class="calc-expr" id="calc-expr"> </div><div class="calc-cur" id="calc-cur">0</div></div>' +
      '<div class="calc-keys">' +
        '<button type="button" class="calc-key ac" data-k="ac">AC</button>' +
        '<button type="button" class="calc-key fn" data-k="sign">±</button>' +
        '<button type="button" class="calc-key fn" data-k="pct">%</button>' +
        '<button type="button" class="calc-key op" data-k="div">÷</button>' +
        ['7', '8', '9'].map((d) => '<button type="button" class="calc-key" data-k="' + d + '">' + d + '</button>').join('') + '<button type="button" class="calc-key op" data-k="mul">×</button>' +
        ['4', '5', '6'].map((d) => '<button type="button" class="calc-key" data-k="' + d + '">' + d + '</button>').join('') + '<button type="button" class="calc-key op" data-k="sub">−</button>' +
        ['1', '2', '3'].map((d) => '<button type="button" class="calc-key" data-k="' + d + '">' + d + '</button>').join('') + '<button type="button" class="calc-key op" data-k="add">+</button>' +
        '<button type="button" class="calc-key zero" data-k="0">0</button><button type="button" class="calc-key" data-k="dot">.</button><button type="button" class="calc-key eq" data-k="eq">=</button>' +
      '</div>' +
    '</div>';
    calcDisplay();
  }
  function calcPress(k) {
    calc.err = '';
    if (k === 'ac') { resetCalc(); calcDisplay(); return; }
    if (k === 'sign') { if (calc.cur !== '0') calc.cur = calc.cur.startsWith('-') ? calc.cur.slice(1) : '-' + calc.cur; calcDisplay(); return; }
    if (k === 'pct') { const v = parseFloat(calc.cur); calc.cur = fmtNum(v / 100); calcDisplay(); return; }
    if (/^\d$/.test(k)) {
      if (calc.fresh || calc.cur === '0') { calc.cur = k; calc.fresh = false; }
      else if (calc.cur.replace(/[-.]/g, '').length < 12) calc.cur += k;
      calcDisplay(); return;
    }
    if (k === 'dot') {
      if (calc.fresh) { calc.cur = '0.'; calc.fresh = false; }
      else if (!calc.cur.includes('.')) calc.cur += '.';
      calcDisplay(); return;
    }
    if (k === 'add' || k === 'sub' || k === 'mul' || k === 'div') {
      const v = parseFloat(calc.cur);
      if (calc.op && !calc.fresh) {
        const r = calcApply(calc.acc, calc.op, v);
        if (!isFinite(r)) { calc.err = '0으로 나눌 수 없음'; calc.cur = '0'; calc.expr = ''; calc.acc = null; calc.op = null; calc.fresh = true; calcDisplay(); return; }
        calc.acc = r; calc.cur = fmtNum(r);
      } else { calc.acc = v; }
      calc.op = k; calc.fresh = true;
      calc.expr = fmtNum(calc.acc) + ' ' + OPSYM[k] + ' ';
      calcDisplay(); return;
    }
    if (k === 'eq') {
      if (calc.op == null || calc.acc == null) { calc.expr = calc.cur + ' ='; calc.fresh = true; calcDisplay(); return; }
      const b = parseFloat(calc.cur);
      const r = calcApply(calc.acc, calc.op, b);
      if (!isFinite(r)) { calc.err = '0으로 나눌 수 없음'; calc.cur = '0'; calc.op = null; calc.acc = null; calc.fresh = true; calcDisplay(); return; }
      calc.expr = fmtNum(calc.acc) + ' ' + OPSYM[calc.op] + ' ' + fmtNum(b) + ' =';
      calc.cur = fmtNum(r); calc.acc = null; calc.op = null; calc.fresh = true;
      calcDisplay(); return;
    }
  }

  /* ---------------- files ---------------- */
  let filesOpen = null;
  function renderFiles() { appBody.innerHTML = renderFilesView(); appBody.className = 'app-body scroll'; syncBackBtn(); }
  function renderFilesView() {
    if (!filesOpen) {
      const folders = FOLDER_ORDER.map((key) => {
        const f = FOLDERS[key];
        return '<button type="button" class="folder-card" data-folder="' + key + '"><span class="folder-ic ' + f.cls + '">' + ic(f.icon, 1.15) + '</span><span class="folder-txt"><b>' + esc(f.name) + '</b><span>' + f.files.length + '개 · ' + esc(f.total) + '</span></span></button>';
      }).join('');
      return '<div class="files">' +
        '<div class="files-hero"><div class="files-hero-top"><b>저장소</b><span>13.6GB 사용 · 18.4GB 여유</span></div>' +
          '<div class="storage-bar"><i style="width:22%"></i><i style="width:12%"></i><i style="width:8%"></i></div>' +
          '<div class="files-legend"><span><i style="background:var(--accent)"></i>앱·시스템 7.0GB</span><span><i style="background:var(--a1)"></i>문서·사진 3.8GB</span><span><i style="background:var(--a4)"></i>기타 2.8GB</span></div>' +
        '</div>' +
        '<div class="files-folders">' + folders + '</div>' +
        '<div class="files-list-card card">' +
          '<div class="files-crumbs">' + ic('clock', 0.85) + '최근 항목</div>' +
          '<div class="file-row"><span class="file-ic fi-doc">' + ic('doc', 1) + '</span><span class="file-txt"><b>겨울방학 문법 노트.hwpx</b><span>문서 · 오늘 18:02</span></span><span class="file-size">24 KB</span></div>' +
          '<div class="file-row"><span class="file-ic fi-apk">' + ic('apk', 1) + '</span><span class="file-txt"><b>VeloMusic-v2.15.6.apk</b><span>다운로드 · 어제</span></span><span class="file-size">14.2 MB</span></div>' +
          '<div class="file-row"><span class="file-ic fi-img">' + ic('image', 1) + '</span><span class="file-txt"><b>오로라_1219.png</b><span>사진 · 12월 19일</span></span><span class="file-size">2.4 MB</span></div>' +
        '</div>' +
      '</div>';
    }
    const f = FOLDERS[filesOpen];
    const rows = f.files.map((x) => '<div class="file-row"><span class="file-ic ' + x.cls + '">' + ic(x.ic, 1) + '</span><span class="file-txt"><b>' + esc(x.name) + '</b><span>' + esc(x.meta) + '</span></span><span class="file-size">' + esc(x.size) + '</span></div>').join('');
    return '<div class="files">' +
      '<div class="files-crumbs">' + ic('folder', 0.9) + '저장소 › ' + esc(f.name) + '</div>' +
      '<div class="files-hero"><div class="files-hero-top"><b>' + esc(f.name) + '</b><span>' + f.files.length + '개 항목 · ' + esc(f.total) + '</span></div></div>' +
      '<div class="files-list-card card">' + rows + '</div>' +
    '</div>';
  }
  function filesBack() {
    if (filesOpen) { filesOpen = null; rerenderApp(false); return true; }
    return false;
  }

  /* ---------------- folio ---------------- */
  let folioOpen = -1;
  function renderFolio() { appBody.innerHTML = renderFolioView(); appBody.className = 'app-body scroll'; syncBackBtn(); }
  function renderFolioView() {
    if (folioOpen >= 0) {
      const d = FOLIO_DOCS[folioOpen];
      return '<div class="folio">' +
        '<div class="folio-bar"><button type="button" class="btn-mini" data-folio="back">' + ic('chevron-left', 0.8) + '문서 목록</button><span>' + esc(d.name) + '</span></div>' +
        '<article class="folio-page"><h3>' + esc(d.name.replace(/\.hwpx?$/, '')) + '</h3><div class="fp-meta">' + esc(d.meta) + '</div>' + d.body.map((p) => '<p class="folio-p">' + p + '</p>').join('') + '</article>' +
      '</div>';
    }
    const rows = FOLIO_DOCS.map((d, i) => '<button type="button" class="file-row" data-folio="' + i + '"><span class="file-ic fi-doc">' + ic('doc', 1) + '</span><span class="file-txt"><b>' + esc(d.name) + '</b><span>' + esc(d.meta) + '</span></span>' + ic('chevron-right', 0.95) + '</button>').join('');
    return '<div class="folio">' +
      '<div class="folio-hero">' + appTileHtml('folio') + '<div class="folio-hero-txt"><b>내 문서함</b><span>서버 없이 기기에서 바로 읽는 한글 문서</span></div></div>' +
      '<div class="folio-list card">' + rows + '</div>' +
      '<p class="web-note">Folio는 서버 없이 도는 한글(.hwp·.hwpx) 리더·편집기예요. 여기서는 문서 미리보기를 보여줘요.</p>' +
    '</div>';
  }
  function folioBack() {
    if (folioOpen >= 0) { folioOpen = -1; rerenderApp(false); return true; }
    return false;
  }

  /* ---------------- web apps ---------------- */
  function mapSvg() {
    return '<svg viewBox="0 0 340 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="mapbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCEFE9"/><stop offset="1" stop-color="#EAE6F6"/></linearGradient>' +
        '<linearGradient id="river" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="#60A5FA"/></linearGradient>' +
      '</defs>' +
      '<rect width="340" height="230" fill="url(#mapbg)"/>' +
      '<g fill="#ffffff" opacity=".55"><rect x="20" y="18" width="52" height="30" rx="5"/><rect x="108" y="20" width="64" height="28" rx="5"/><rect x="250" y="16" width="70" height="32" rx="5"/><rect x="30" y="82" width="46" height="36" rx="5"/><rect x="120" y="78" width="60" height="34" rx="5"/><rect x="258" y="70" width="58" height="30" rx="5"/><rect x="24" y="176" width="56" height="36" rx="5"/><rect x="240" y="168" width="70" height="40" rx="5"/></g>' +
      '<path d="M-10 150 C60 120 110 172 170 150 S290 118 350 140" fill="none" stroke="url(#river)" stroke-width="26" stroke-linecap="round" opacity=".85"/>' +
      '<g fill="none" stroke="#ffffff" stroke-linecap="round"><path d="M0 62 H340" stroke-width="10"/><path d="M0 112 H340" stroke-width="6"/><path d="M92 0 V230" stroke-width="9"/><path d="M232 0 V230" stroke-width="7"/><path d="M40 230 L300 0" stroke-width="5"/></g>' +
      '<g fill="none" stroke="#94A3B8" stroke-width="1" opacity=".35"><path d="M0 62 H340"/><path d="M92 0 V230"/><path d="M232 0 V230"/></g>' +
      '<g font-family="Pretendard, sans-serif" font-size="11" font-weight="700" fill="#475569"><text x="24" y="50">서울숲</text><text x="250" y="104">강남역</text><text x="100" y="188">한강</text></g>' +
      '<g transform="translate(188 108)"><circle class="map-pulse" r="26" fill="var(--accent)" opacity=".3"/><circle r="11" fill="var(--accent)" opacity=".2"/><path class="map-pin" d="M0 -34c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16z" fill="var(--accent)"/><circle cy="-18" r="5.5" fill="#ffffff"/></g>' +
    '</svg>';
  }
  function musicPreviewHtml() {
    const t = curTrack();
    return '<div class="music-pv">' +
      '<div class="mp-hero glass">' +
        '<span class="mp-art">' + ic('music', 1.55) + '</span>' +
        '<span class="mp-info"><span class="mp-k">VELOMUSIC</span><b class="mp-title" data-p-title>' + esc(t.title) + '</b><span class="mp-artist" data-p-artist>' + esc(t.artist) + '</span><span class="p-bar"><i data-p-fill></i></span></span>' +
        '<span class="mp-ctrl">' +
          '<button type="button" class="wm-skip" data-p-prev aria-label="이전 곡">' + ic('prev', 0.95) + '</button>' +
          '<button type="button" class="wm-play" data-p-toggle aria-label="' + (P.playing ? '일시정지' : '재생') + '"><span class="ic" data-p-ic>' + ic(P.playing ? 'pause' : 'play', 1.02) + '</span></button>' +
          '<button type="button" class="wm-skip" data-p-next aria-label="다음 곡">' + ic('next', 0.95) + '</button>' +
        '</span>' +
      '</div>' +
      '<div class="mp-list">' + TRACKS.map((tr, i) => '<button type="button" class="mp-track' + (i === P.i ? ' on' : '') + '" data-track="' + i + '"><span class="mp-num">' + (i + 1) + '</span><span class="mp-tmeta"><b class="mp-tname">' + esc(tr.title) + '</b><span class="mp-tartist">' + esc(tr.artist) + '</span></span><span class="mp-dur">' + fmtDur(tr.dur) + '</span></button>').join('') + '</div>' +
      '<p class="web-note">Hello OS 안에서 재생 상태를 함께 보여줘요. 오른쪽 위 버튼으로 실제 VeloMusic 웹앱을 이 안이나 새 창에서 열 수 있어요.</p>' +
    '</div>';
  }
  function mapsPreviewHtml() {
    return '<div class="maps-pv">' +
      '<div class="map-canvas glass">' + mapSvg() + '</div>' +
      '<div class="maps-card glass">' +
        '<span class="nav-k">길안내</span>' +
        '<b class="nav-title" id="nav-title">' + MAP_DEST.gangnam.title + '</b>' +
        '<span class="nav-sub" id="nav-sub">' + MAP_DEST.gangnam.sub + '</span>' +
        '<div class="maps-chips">' +
          '<button type="button" class="maps-chip on" data-mapq="gangnam">강남역</button>' +
          '<button type="button" class="maps-chip" data-mapq="home">집</button>' +
          '<button type="button" class="maps-chip" data-mapq="school">채움클래스</button>' +
        '</div>' +
      '</div>' +
      '<p class="web-note">Velo Maps 미리보기예요. 실시간 지도와 안내는 위 주소의 라이브 앱에서 볼 수 있어요.</p>' +
    '</div>';
  }
  function creamPreviewHtml() {
    const cards = CREAM_IDEAS.map((x, i) => '<button type="button" class="cream-card' + (i === 0 ? ' on' : '') + '" data-cream="' + i + '"><span class="cream-ic">' + ic(x.ic, 1) + '</span><b>' + x.t + '</b><span>' + x.d + '</span></button>').join('');
    return '<div class="cream-pv">' +
      '<div class="cream-hero"><span class="cream-k">CREAM AI HUB</span><h3>무엇을 도와드릴까요?</h3><p>Creamy · 답변 블럭 · 검색 · Maker</p></div>' +
      '<div class="cream-cards">' + cards + '</div>' +
      '<div class="cream-input glass"><span id="cream-q">Creamy 시작하기</span><span class="cream-send">' + ic('arrow-up', 1) + '</span></div>' +
      '<p class="web-note">Cream ai Hub 미리보기예요. 실제 AI 대화는 위 주소의 라이브 앱에서 이어집니다.</p>' +
    '</div>';
  }
  function storePreviewHtml() {
    const rows = STORE_APPS.map((x) => '<div class="store-row">' + appTileHtml(x.id) + '<span class="store-txt"><b>' + x.name + '</b><span>' + x.meta + '</span></span><button type="button" class="store-chip' + (x.upd ? ' upd' : '') + '" data-store-chip>' + x.chip + '</button></div>').join('');
    return '<div class="store-pv">' +
      '<div class="store-head"><b>Velo Store · 내 앱</b><span>2개 업데이트</span></div>' +
      '<div class="store-list card">' + rows + '</div>' +
      '<p class="web-note">Velo Store 미리보기예요. APK 설치는 위 주소의 라이브 앱에서 이어집니다.</p>' +
    '</div>';
  }
  function webPreviewHtml(id) {
    if (id === 'music') return musicPreviewHtml();
    if (id === 'maps') return mapsPreviewHtml();
    if (id === 'cream') return creamPreviewHtml();
    if (id === 'store') return storePreviewHtml();
    return '';
  }
  function renderWeb(id) {
    const a = APPS[id];
    appBody.className = 'app-body scroll';
    appBody.innerHTML = '<div class="webapp">' +
      '<div class="web-bar">' +
        '<span class="web-url">' + ic('lock', 0.72) + '<span>' + esc(a.live.replace(/^https?:\/\//, '')) + '</span></span>' +
        '<button type="button" class="web-btn" data-web-refresh aria-label="새로고침">' + ic('refresh', 0.92) + '</button>' +
        '<button type="button" class="web-btn" data-web-embed aria-label="라이브 임베드">' + ic('embed', 0.92) + '</button>' +
        '<a class="web-btn" href="' + a.live + '" target="_blank" rel="noopener" aria-label="새 창에서 열기">' + ic('external', 0.92) + '</a>' +
      '</div>' +
      '<div class="web-body scroll" id="web-body">' + webPreviewHtml(id) + '</div>' +
    '</div>';
    embedOn = false;
    syncBackBtn();
  }
  function toggleEmbed() {
    const a = APPS[currentApp]; if (!a || !a.live) return;
    embedOn = !embedOn;
    if (embedOn) {
      appBody.className = 'app-body embed';
      appBody.innerHTML = '<div class="embed-wrap"><div class="embed-bar">' + ic('external', 0.72) + '<span>' + esc(a.live) + '</span></div><iframe class="embed-frame" src="' + a.live + '" title="' + esc(a.name) + ' 라이브" loading="lazy" referrerpolicy="no-referrer"></iframe></div>';
    } else {
      renderWeb(currentApp);
    }
    syncBackBtn();
  }

  /* ------------------------------------------------------------
     control center
     ------------------------------------------------------------ */
  function openControl() {
    if (view !== 'home' && view !== 'app') return;
    controlOpen = true;
    controlEl.classList.add('open');
    controlEl.setAttribute('aria-hidden', 'false');
  }
  function closeControl() {
    if (!controlOpen) return;
    controlOpen = false;
    controlEl.classList.remove('open');
    controlEl.setAttribute('aria-hidden', 'true');
  }
  function togglePhoneFromCC() {
    if (phoneBusy) return;
    if (S.phone) { S.phone = false; save(); applyState(); return; }
    phoneBusy = true; applyState();
    setTimeout(() => {
      phoneBusy = false; S.phone = true; save(); applyState();
    }, 750);
  }

  /* ------------------------------------------------------------
     recents
     ------------------------------------------------------------ */
  let recDrag = null, recSuppress = false;
  function openRecents() {
    if (view === 'lock' || view === 'boot' || view === 'setup') return;
    recentsPrev = view === 'app' && currentApp ? 'app' : 'home';
    view = 'recents'; osEl.dataset.view = 'recents';
    recentsEl.hidden = false;
    renderRecents();
    void recentsEl.offsetWidth;
    recentsEl.classList.add('show');
  }
  function hideRecents(instant) {
    if (recentsEl.hidden) return;
    recentsEl.classList.remove('show');
    if (instant) { recentsEl.hidden = true; }
    else { setTimeout(() => { if (view !== 'recents') recentsEl.hidden = true; }, 340); }
  }
  function closeRecents() {
    hideRecents(false);
    view = recentsPrev === 'app' && currentApp ? 'app' : 'home';
    osEl.dataset.view = view;
  }
  function renderRecents() {
    const cards = $('#rec-cards');
    $('#rec-count').textContent = S.recents.length + '개';
    $('#rec-clear').disabled = S.recents.length === 0;
    if (!S.recents.length) {
      cards.innerHTML = '<div class="rec-empty"><span class="rec-empty-ic">' + ic('recents', 1.7) + '</span><b>최근에 연 앱이 없어요</b><span>앱을 열면 여기에 차곡차곡 쌓여요</span></div>';
      return;
    }
    cards.innerHTML = S.recents.map((id) => {
      const a = APPS[id]; if (!a) return '';
      const bg = 'linear-gradient(155deg, ' + a.prev[0] + ', ' + a.prev[1] + ')';
      return '<article class="rec-card" data-rec="' + id + '">' +
        '<div class="rec-card-top">' + appTileHtml(id) + '<b>' + esc(a.name) + '</b><button type="button" class="rec-close" aria-label="' + esc(a.name) + ' 닫기">' + ic('x', 0.85) + '</button></div>' +
        '<div class="rec-prev" style="--rec-bg:' + bg + ';--rec-c1:' + a.prev[0] + ';--rec-c2:' + a.prev[1] + '" role="button" tabindex="0" aria-label="' + esc(a.name) + ' 열기">' +
          '<span class="rec-prev-ic">' + ic(a.icon, 1.4) + '</span>' +
          '<span class="rec-prev-hint">' + ic('arrow-up', 0.62) + '밀면 닫기</span>' +
          '<b class="rec-prev-name">' + esc(a.name) + '</b>' +
          '<span class="rec-prev-sub">' + esc(a.sub) + '</span>' +
        '</div>' +
      '</article>';
    }).join('');
  }
  function dismissRec(id, cardEl) {
    if (cardEl) cardEl.classList.add('bye');
    S.recents = S.recents.filter((x) => x !== id); save();
    setTimeout(() => { if (view === 'recents') renderRecents(); }, 260);
  }

  /* ------------------------------------------------------------
     OOBE setup
     ------------------------------------------------------------ */
  const su = { step: 1, editing: false, prevView: 'home', usePin: true, pin: '0000', pinErr: '', pairBusy: false };
  function pairQrHtml() {
    const payload = pairPayload();
    return '<div class="pair-qr" data-payload="' + esc(payload) + '">' + QR.svg(payload) + '</div>';
  }
  function openSetup(opts) {
    opts = opts || {};
    su.step = 1; su.editing = !opts.first; su.prevView = view;
    su.usePin = !!S.pin; su.pin = S.pinCode || '0000'; su.pinErr = ''; su.pairBusy = false;
    closeControl(); hideRecents(true);
    setView('setup');
    renderSetup();
    setupScroll.scrollTop = 0;
  }
  function closeSetup() {
    if (!su.editing) return;
    const back = currentApp ? 'app' : 'home';
    setView(back);
  }
  function suFoot() {
    return '<button type="button" class="su-btn ghost" data-su="prev">이전</button><button type="button" class="su-btn primary" data-su="next"><span>다음</span>' + ic('arrow-right', 1.05) + '</button>';
  }
  function stepWelcome() {
    return '<div class="su su-welcome">' +
      '<div class="su-wm wordmark">' + wordmarkSvg() + '</div>' +
      '<div class="su-brand">HELLO OS · 0.1 PREVIEW</div>' +
      '<h1 class="su-title">환영합니다</h1>' +
      '<p class="su-desc">라즈베리 파이 5 터치 디스플레이에서 바로 켜지는 <b>Hello OS</b>를 준비합니다.<br>다섯 걸음이면 충분해요.</p>' +
      '<div class="su-cards">' +
        '<div class="su-card"><span class="su-card-ic ic-aurora">' + ic('palette', 1.1) + '</span><b>오로라 무드 컬러</b><span>6가지 무드가 흐르는 배경과 위젯</span></div>' +
        '<div class="su-card"><span class="su-card-ic ic-phone">' + ic('phone', 1.1) + '</span><b>폰 연동</b><span>Galaxy S26 알림과 클립보드</span></div>' +
        '<div class="su-card wide"><span class="su-card-ic ic-layers">' + ic('spark', 1.1) + '</span><div class="su-card-txt"><b>잠금화면 · 홈 · 제어센터 · 최근 앱</b><span>Hello OS 0.1 Preview 전체 둘러보기</span></div></div>' +
      '</div>' +
    '</div>';
  }
  function stepMood() {
    const cards = MOOD_ORDER.map((id) => {
      const p = PALETTES[id]; const on = S.mood === id && !S.moodAuto;
      return '<button type="button" class="mood-card' + (on ? ' on' : '') + '" data-su-mood="' + id + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '">' +
        '<span class="mood-swatch" style="' + swatchStyle(id) + '"></span>' +
        '<span class="mood-meta"><b>' + p.name + '<em>' + p.ko + '</em></b><span>' + p.desc + '</span></span>' +
        '<span class="mood-check">' + ic('check', 0.8) + '</span>' +
      '</button>';
    }).join('');
    return '<div class="su su-mood">' +
      '<h1 class="su-title">어떤 기분으로<br>시작할까요?</h1>' +
      '<p class="su-desc">무드 컬러는 배경과 유리 광택, 위젯 색감을 한꺼번에 바꿔요. 언제든 제어센터에서 바꿀 수 있어요.</p>' +
      '<div class="mood-grid" role="radiogroup" aria-label="무드 컬러">' + cards + '</div>' +
      '<div class="su-row"><div class="su-row-k"><b>화면 톤</b><span>낮에는 라이트, 밤에는 다크</span></div>' +
        '<div class="seg seg-theme" role="group" aria-label="화면 톤">' +
          '<button type="button" data-su-theme="light" class="' + (S.theme === 'light' ? 'on' : '') + '">' + ic('sun', 0.9) + '라이트</button>' +
          '<button type="button" data-su-theme="dark" class="' + (S.theme === 'dark' ? 'on' : '') + '">' + ic('moon', 0.9) + '다크</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function stepSize() {
    const mode = S.displayMode;
    const opt = (m, cls, title, badge, desc) =>
      '<button type="button" class="size-opt' + (mode === m ? ' on' : '') + '" data-su-mode="' + m + '" role="radio" aria-checked="' + (mode === m ? 'true' : 'false') + '">' +
        '<span class="dev-ico ' + cls + '"></span>' +
        '<span class="size-txt"><b>' + title + (badge ? '<em>' + badge + '</em>' : '') + '</b><span>' + desc + '</span></span>' +
        '<span class="size-radio">' + (mode === m ? ic('check', 0.82) : '') + '</span>' +
      '</button>';
    return '<div class="su su-size">' +
      '<h1 class="su-title">화면에 맞춰볼게요</h1>' +
      '<p class="su-desc">7인치 터치 디스플레이가 기본이에요. 지금 쓰는 기기에 맞게 언제든 바꿀 수 있어요.</p>' +
      '<div class="size-list" role="radiogroup" aria-label="화면 크기">' +
        opt('7', 'd7', '7인치', '기본', '720 × 1280 · 라즈베리 파이 7인치 터치') +
        opt('5', 'd5', '5인치', '컴팩트', '540 × 960 · 작은 화면에 더 촘촘하게') +
        opt('fit', 'dfit', '전체화면', '내 기기', '지금 화면에 가득 맞추기') +
      '</div>' +
      '<div class="su-note">' + ic('info', 0.95) + '<span>현재 OS 크기 <b id="su-size-now">' + displayName(S.displayMode) + '</b> · 고르면 바로 미리 보여요.</span></div>' +
    '</div>';
  }
  function stepPair() {
    const nets = ['Hello-5G', 'Hello_Home_2G', 'iptime-Guest'];
    const sig = ['신호 강함', '보통', '약함'];
    const netBtns = nets.map((n, i) => {
      const on = S.wifi && S.wifiName === n;
      return '<button type="button" class="net-opt' + (on ? ' on' : '') + '" data-su-wifi="' + n + '">' + ic(on ? 'wifi' : 'wifi-low', 0.95) + '<span>' + n + '</span><span class="net-st">' + (on ? '연결됨' : sig[i]) + '</span></button>';
    }).join('');
    const connected = S.phone && !su.pairBusy;
    const stateHtml = su.pairBusy
      ? '<div class="pair-state busy">' + ic('refresh', 1.05) + '<div><b>연결 중…</b><span>Galaxy S26와 신호를 맞추고 있어요</span></div></div>'
      : (connected
        ? '<div class="pair-state on">' + ic('phone', 1.05) + '<div><b>Galaxy S26 연결됨</b><span>알림 미러링 ' + (S.mirror ? '켜짐' : '꺼짐') + ' · 78%</span></div></div>'
        : '<div class="pair-state">' + ic('phone', 1.05) + '<div><b>Galaxy S26 연결 안 됨</b><span>QR 스캔 또는 연결 테스트로 이어요</span></div></div>');
    return '<div class="su su-pair">' +
      '<h1 class="su-title">네트워크와 폰을<br>이어볼게요</h1>' +
      '<p class="su-desc">Wi-Fi에 연결하고 휴대폰으로 QR을 스캔하면 알림과 클립보드를 이어 쓸 수 있어요.</p>' +
      '<div class="net-card glass">' +
        '<div class="net-head">' + ic('wifi', 1.05) + '<b>Wi-Fi</b><em id="su-wifi-now">' + (S.wifi ? S.wifiName + ' 연결됨' : '꺼짐') + '</em></div>' +
        '<div class="net-list">' + netBtns + '</div>' +
      '</div>' +
      '<div class="pair-card glass">' +
        pairQrHtml() +
        '<div class="pair-info">' +
          '<span class="pair-k">휴대폰으로 연결</span>' +
          '<b class="pair-title">QR을 스캔하세요</b>' +
          '<p>Galaxy S26 카메라나 Hello 앱으로 스캔하거나, 6자리 코드를 입력하세요.</p>' +
          '<div class="pair-code"><b>' + pairCodeText() + '</b></div>' +
          stateHtml +
          '<div class="pair-btns">' +
            '<button type="button" class="btn-mini primary" data-su-pair-test' + (su.pairBusy ? ' disabled' : '') + '>' + (su.pairBusy ? '연결 중…' : '연결 테스트') + '</button>' +
            '<button type="button" class="btn-mini" data-su-pair-later>나중에</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function stepPin() {
    const digits = (su.pin || '').split('').slice(0, 4);
    while (digits.length < 4) digits.push('');
    const inputs = digits.map((d, i) => '<input class="pin-in" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="PIN ' + (i + 1) + '자리" value="' + esc(d) + '"' + (su.usePin ? '' : ' disabled') + '>').join('');
    const conn = S.phone ? 'Galaxy S26 연결됨' : 'Galaxy S26 연결 안 됨';
    const pinTxt = su.usePin ? ('사용 · ' + ((su.pin || '').length ? su.pin : '----')) : '사용 안 함';
    return '<div class="su su-pin">' +
      '<h1 class="su-title">거의 다 왔어요</h1>' +
      '<p class="su-desc">잠금화면을 열 때 쓸 4자리 PIN을 정해 주세요. 기본값은 <b>0000</b>이에요.</p>' +
      '<div class="su-pin-card glass">' +
        '<div class="su-pin-head"><b>시작 PIN</b>' +
          '<button type="button" class="su-pin-toggle" data-su-pin-toggle role="switch" aria-checked="' + (su.usePin ? 'true' : 'false') + '">PIN 잠금 <span class="switch" aria-hidden="true"></span></button>' +
        '</div>' +
        '<div class="pin-inputs' + (su.usePin ? '' : ' off') + '" id="su-pin-inputs">' + inputs + '</div>' +
        '<div class="su-err" id="setup-pin-err" role="status">' + esc(su.pinErr || '') + '</div>' +
      '</div>' +
      '<div class="sum-card glass">' +
        '<div class="sum-row"><span class="sum-ic">' + ic('palette', 0.85) + '</span><span class="sum-k">무드</span><b>' + esc(PALETTES[resolvedMood()].name + (S.moodAuto ? ' (자동)' : '') + ' · ' + (S.theme === 'dark' ? '다크' : '라이트')) + '</b></div>' +
        '<div class="sum-row"><span class="sum-ic">' + ic('monitor', 0.85) + '</span><span class="sum-k">화면</span><b>' + esc(displayName(S.displayMode)) + '</b></div>' +
        '<div class="sum-row"><span class="sum-ic">' + ic('wifi', 0.85) + '</span><span class="sum-k">네트워크</span><b>' + esc(S.wifi ? S.wifiName : 'Wi-Fi 꺼짐') + '</b></div>' +
        '<div class="sum-row"><span class="sum-ic">' + ic('phone', 0.85) + '</span><span class="sum-k">폰</span><b>' + conn + '</b></div>' +
        '<div class="sum-row"><span class="sum-ic">' + ic('lock', 0.85) + '</span><span class="sum-k">시작 PIN</span><b id="su-sum-pin">' + esc(pinTxt) + '</b></div>' +
      '</div>' +
    '</div>';
  }
  function renderSetup() {
    $('#setup-step').textContent = su.step + ' / 5';
    $('#setup-prog-fill').style.width = (su.step / 5 * 100) + '%';
    $('#setup-close').hidden = !su.editing;
    let body = '', foot = '';
    if (su.step === 1) { body = stepWelcome(); foot = '<button type="button" class="su-btn primary" data-su="next"><span>시작하기</span>' + ic('arrow-right', 1.05) + '</button>'; }
    else if (su.step === 2) { body = stepMood(); foot = suFoot(); }
    else if (su.step === 3) { body = stepSize(); foot = suFoot(); }
    else if (su.step === 4) { body = stepPair(); foot = suFoot(); }
    else { body = stepPin(); foot = '<button type="button" class="su-btn ghost" data-su="prev">이전</button><button type="button" class="su-btn primary" data-su="finish">' + ic('spark', 1.05) + '<span>Hello OS 시작하기</span></button>'; }
    const bodyEl = $('#setup-body');
    bodyEl.innerHTML = body;
    bodyEl.style.animation = 'none'; void bodyEl.offsetWidth; bodyEl.style.animation = '';
    $('#setup-foot').innerHTML = foot;
    bindSetupPinInputs();
    syncDisplayUI();
  }
  function rerenderSetup() {
    const sc = setupScroll.scrollTop;
    renderSetup();
    setupScroll.scrollTop = sc;
  }
  function bindSetupPinInputs() {
    const ins = $$('#su-pin-inputs .pin-in');
    if (!ins.length) return;
    ins.forEach((inp, idx) => {
      inp.addEventListener('input', () => {
        inp.value = inp.value.replace(/[^0-9]/g, '').slice(-1);
        su.pinErr = '';
        const err = $('#setup-pin-err'); if (err) err.textContent = '';
        collectPin(); syncSumPin();
        if (inp.value && idx < ins.length - 1) ins[idx + 1].focus();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !inp.value && idx > 0) { ins[idx - 1].focus(); ins[idx - 1].value = ''; collectPin(); syncSumPin(); e.preventDefault(); }
        if (e.key === 'ArrowLeft' && idx > 0) { ins[idx - 1].focus(); e.preventDefault(); }
        if (e.key === 'ArrowRight' && idx < ins.length - 1) { ins[idx + 1].focus(); e.preventDefault(); }
      });
    });
  }
  function collectPin() {
    const ins = $$('#su-pin-inputs .pin-in');
    if (!ins.length) return su.pin;
    su.pin = ins.map((i) => (i.value || '').replace(/[^0-9]/g, '')).join('');
    return su.pin;
  }
  function syncSumPin() {
    const el = $('#su-sum-pin');
    if (el) el.textContent = su.usePin ? ('사용 · ' + (collectPin() || '----')) : '사용 안 함';
  }
  function syncSetupMood() {
    $$('#setup-body .mood-card').forEach((c) => {
      const on = c.dataset.suMood === S.mood && !S.moodAuto;
      c.classList.toggle('on', on);
      c.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  function syncSetupTheme() {
    $$('#setup-body [data-su-theme]').forEach((b) => b.classList.toggle('on', b.dataset.suTheme === S.theme));
  }
  function finishSetup() {
    if (su.usePin) {
      const pin = collectPin();
      if (!/^\d{4}$/.test(pin)) {
        su.pinErr = 'PIN 4자리를 모두 입력해 주세요.';
        const err = $('#setup-pin-err'); if (err) { err.textContent = su.pinErr; err.style.animation = 'none'; void err.offsetWidth; err.style.animation = ''; }
        return;
      }
      S.pin = true; S.pinCode = pin;
    } else {
      S.pin = false;
    }
    save();
    try { localStorage.setItem(SETUP_KEY, '1'); } catch (e) {}
    su.editing = false;
    goHome();
  }
  function startPairTest() {
    if (su.pairBusy) return;
    su.pairBusy = true;
    const card = $('#setup-body .pair-card');
    if (card) {
      const st = card.querySelector('.pair-state');
      if (st) { st.className = 'pair-state busy'; st.innerHTML = ic('refresh', 1.05) + '<div><b>연결 중…</b><span>Galaxy S26와 신호를 맞추고 있어요</span></div>'; }
      const tb = card.querySelector('[data-su-pair-test]');
      if (tb) { tb.disabled = true; tb.textContent = '연결 중…'; }
    }
    setTimeout(() => {
      su.pairBusy = false; S.phone = true; save(); applyState();
      if (view === 'setup' && su.step === 4) rerenderSetup();
    }, 750);
  }

  /* ------------------------------------------------------------
     event bindings
     ------------------------------------------------------------ */
  function bindEvents() {
    /* home */
    $('#status-bar').addEventListener('click', openControl);
    $('#wg-weather').addEventListener('click', loadWeather);
    $('#wg-phone').addEventListener('click', () => openApp('settings', { section: 'set-phone' }));
    $('#wg-mood').addEventListener('click', () => {
      const i = MOOD_ORDER.indexOf(resolvedMood());
      setMood(MOOD_ORDER[(i + 1) % MOOD_ORDER.length]);
    });
    $('#app-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-app]'); if (b) openApp(b.dataset.app); });
    $('#dock').addEventListener('click', (e) => { const b = e.target.closest('[data-app]'); if (b) openApp(b.dataset.app); });
    $('#dock-recents').addEventListener('click', openRecents);

    /* lock */
    $('#lock-swipe').addEventListener('click', requestUnlock);
    $('#lock-music').addEventListener('click', (e) => { if (e.target.closest('button')) return; togglePlay(); });
    $('#pin-grid').addEventListener('click', (e) => { const k = e.target.closest('[data-key]'); if (k) pinPress(k.dataset.key); });
    let swipeStart = null;
    lockEl.addEventListener('pointerdown', (e) => {
      if (view !== 'lock' || pinVisible || e.target.closest('button')) return;
      swipeStart = { x: e.clientX, y: e.clientY };
    });
    lockEl.addEventListener('pointerup', (e) => {
      if (!swipeStart) return;
      const dy = swipeStart.y - e.clientY, dx = Math.abs(swipeStart.x - e.clientX);
      swipeStart = null;
      const sc = (osEl.getBoundingClientRect().width || 1) / (layoutInfo.w || 1);
      if (dy > 46 * sc && dy > dx) requestUnlock();
    });
    lockEl.addEventListener('pointercancel', () => { swipeStart = null; });

    /* app header */
    $('#app-home').addEventListener('click', goHome);
    $('#app-back').addEventListener('click', goBack);
    $('#app-recents').addEventListener('click', () => { if (view === 'recents') closeRecents(); else openRecents(); });

    /* recents */
    $('#rec-clear').addEventListener('click', () => { S.recents = []; save(); renderRecents(); });
    $('#rec-done').addEventListener('click', closeRecents);
    $('#rec-scrim').addEventListener('click', closeRecents);
    const cardsEl = $('#rec-cards');
    cardsEl.addEventListener('pointerdown', (e) => {
      const prev = e.target.closest('.rec-prev'); if (!prev) return;
      const card = prev.closest('.rec-card');
      recDrag = { card: card, id: card.dataset.rec, x: e.clientX, y: e.clientY };
    });
    cardsEl.addEventListener('pointermove', (e) => {
      if (!recDrag) return;
      const dy = e.clientY - recDrag.y;
      if (dy < 0) recDrag.card.style.transform = 'translateY(' + Math.max(dy, -140) + 'px)';
    });
    cardsEl.addEventListener('pointerup', (e) => {
      if (!recDrag) return;
      const d = recDrag; recDrag = null;
      const dy = e.clientY - d.y, dx = Math.abs(e.clientX - d.x);
      d.card.style.transform = '';
      if (dy < -70) {
        recSuppress = true; setTimeout(() => { recSuppress = false; }, 80);
        dismissRec(d.id, d.card);
      } else if (Math.abs(dy) >= 8 || dx >= 8) {
        recSuppress = true; setTimeout(() => { recSuppress = false; }, 80);
      }
    });
    cardsEl.addEventListener('click', (e) => {
      if (recSuppress) { e.preventDefault(); e.stopPropagation(); return; }
      const cl = e.target.closest('.rec-close');
      if (cl) { const card = cl.closest('.rec-card'); if (card) dismissRec(card.dataset.rec, card); return; }
      const prev = e.target.closest('.rec-prev');
      if (prev) { const card = prev.closest('.rec-card'); if (card) openApp(card.dataset.rec); }
    });

    /* control center */
    $('#cc-close').addEventListener('click', closeControl);
    $('#cc-scrim').addEventListener('click', closeControl);
    $('#tg-wifi').addEventListener('click', () => { S.wifi = !S.wifi; save(); applyState(); });
    $('#tg-bt').addEventListener('click', () => { S.bt = !S.bt; save(); applyState(); });
    $('#tg-phone').addEventListener('click', togglePhoneFromCC);
    $('#tg-theme').addEventListener('click', () => setTheme(S.theme === 'dark' ? 'light' : 'dark'));
    $('#cc-moods').addEventListener('click', (e) => {
      const b = e.target.closest('.cc-mood'); if (!b) return;
      setMood(b.dataset.mood);
    });
    $('#bright-range').addEventListener('input', (e) => { S.brightness = Math.max(10, Math.min(100, Number(e.target.value))); applyState(); });
    $('#vol-range').addEventListener('input', (e) => { S.volume = Math.max(0, Math.min(100, Number(e.target.value))); applyState(); });
    $('#cc-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { setDisplayMode(b.dataset.mode); if (currentApp === 'settings') rerenderApp(true); } });
    $('#cc-lock').addEventListener('click', () => { closeControl(); goLock(); });
    $('#cc-reboot').addEventListener('click', () => { closeControl(); runBoot(() => goLock()); });

    /* setup */
    $('#setup-close').addEventListener('click', closeSetup);
    setupEl.addEventListener('click', (e) => {
      const fb = e.target.closest('#setup-foot [data-su]');
      if (fb) {
        const act = fb.dataset.su;
        if (act === 'next' && su.step < 5) { su.step++; su.pinErr = ''; renderSetup(); setupScroll.scrollTop = 0; }
        else if (act === 'prev' && su.step > 1) { if (su.step === 5) collectPin(); su.step--; su.pinErr = ''; renderSetup(); setupScroll.scrollTop = 0; }
        else if (act === 'finish') finishSetup();
        return;
      }
      const moodB = e.target.closest('[data-su-mood]');
      if (moodB) { setMood(moodB.dataset.suMood); return; }
      const themeB = e.target.closest('[data-su-theme]');
      if (themeB) { setTheme(themeB.dataset.suTheme); return; }
      const modeB = e.target.closest('[data-su-mode]');
      if (modeB) { setDisplayMode(modeB.dataset.suMode); return; }
      const wifiB = e.target.closest('[data-su-wifi]');
      if (wifiB) { S.wifi = true; S.wifiName = wifiB.dataset.suWifi; save(); applyState(); if (su.step === 4) rerenderSetup(); return; }
      if (e.target.closest('[data-su-pair-test]')) { startPairTest(); return; }
      if (e.target.closest('[data-su-pair-later]')) { if (su.pairBusy) return; S.phone = false; save(); applyState(); if (su.step === 4) rerenderSetup(); return; }
      if (e.target.closest('[data-su-pin-toggle]')) { collectPin(); su.usePin = !su.usePin; su.pinErr = ''; rerenderSetup(); return; }
    });

    /* app body */
    appBody.addEventListener('click', (e) => {
      if (currentApp === 'settings') {
        const sm = e.target.closest('[data-set-mood]');
        if (sm) { setMood(sm.dataset.setMood); return; }
        if (e.target.closest('[data-set-auto-mood]')) { S.moodAuto = !S.moodAuto; save(); applyState(); rerenderApp(true); return; }
        const st = e.target.closest('[data-set-theme]');
        if (st) { setTheme(st.dataset.setTheme); return; }
        const sd = e.target.closest('[data-set-mode]');
        if (sd) { setDisplayMode(sd.dataset.setMode); rerenderApp(true); return; }
        if (e.target.closest('[data-set-pin]')) { S.pin = !S.pin; save(); applyState(); rerenderApp(true); return; }
        if (e.target.closest('[data-toggle-mirror]')) { S.mirror = !S.mirror; save(); applyState(); rerenderApp(true); return; }
        if (e.target.closest('[data-toggle-clip]')) { S.clip = !S.clip; save(); applyState(); rerenderApp(true); return; }
        if (e.target.closest('[data-pair-test]')) { startSettingsPairTest(); return; }
        if (e.target.closest('[data-pair-off]')) { if (pairBusy) return; S.phone = false; save(); applyState(); rerenderApp(true); return; }
        if (e.target.closest('[data-ota]')) { startOtaCheck(); return; }
        if (e.target.closest('[data-reopen-setup]')) { openSetup({ editing: true }); return; }
        return;
      }
      if (currentApp === 'calc') {
        const k = e.target.closest('[data-k]');
        if (k) calcPress(k.dataset.k);
        return;
      }
      if (currentApp === 'files') {
        const fo = e.target.closest('[data-folder]');
        if (fo) { filesOpen = fo.dataset.folder; rerenderApp(false); }
        return;
      }
      if (currentApp === 'folio') {
        const fo = e.target.closest('[data-folio]');
        if (fo) { folioOpen = fo.dataset.folio === 'back' ? -1 : Number(fo.dataset.folio); rerenderApp(false); }
        return;
      }
      /* web apps */
      if (e.target.closest('[data-web-embed]')) { toggleEmbed(); return; }
      if (e.target.closest('[data-web-refresh]')) {
        if (embedOn) { const f = appBody.querySelector('.embed-frame'); if (f && APPS[currentApp]) f.src = APPS[currentApp].live; }
        else if (currentApp) renderWeb(currentApp);
        return;
      }
      const cr = e.target.closest('[data-cream]');
      if (cr) {
        const i = Number(cr.dataset.cream);
        $$('.cream-card', appBody).forEach((el, j) => el.classList.toggle('on', j === i));
        const q = $('#cream-q'); if (q) q.textContent = CREAM_IDEAS[i].t;
        return;
      }
      const mq = e.target.closest('[data-mapq]');
      if (mq) {
        const d = MAP_DEST[mq.dataset.mapq]; if (!d) return;
        $$('.maps-chip', appBody).forEach((el) => el.classList.toggle('on', el === mq));
        const t = $('#nav-title'), s = $('#nav-sub');
        if (t) t.textContent = d.title; if (s) s.textContent = d.sub;
        return;
      }
      const sc = e.target.closest('[data-store-chip]');
      if (sc) { const upd = sc.classList.toggle('upd'); sc.textContent = upd ? '업데이트' : '설치됨'; return; }
    });

    /* global player buttons (lock, home, music app) */
    document.addEventListener('click', (e) => {
      const tg = e.target.closest('[data-p-toggle]');
      if (tg) { e.stopPropagation(); togglePlay(); return; }
      const pv = e.target.closest('[data-p-prev]');
      if (pv) { e.stopPropagation(); prevTrack(); return; }
      const nx = e.target.closest('[data-p-next]');
      if (nx) { e.stopPropagation(); nextTrack(); return; }
      const tr = e.target.closest('[data-track]');
      if (tr) { setTrack(Number(tr.dataset.track)); return; }
    });

    /* keyboard */
    document.addEventListener('keydown', (e) => {
      if (view === 'lock' && pinVisible) {
        if (/^\d$/.test(e.key)) { pinPress(e.key); e.preventDefault(); return; }
        if (e.key === 'Backspace') { pinPress('del'); e.preventDefault(); return; }
        if (e.key === 'Escape') { hidePinPad(); e.preventDefault(); return; }
      }
      if (e.key === 'Escape') {
        if (controlOpen) { closeControl(); e.preventDefault(); return; }
        if (view === 'recents') { closeRecents(); e.preventDefault(); return; }
        if (view === 'setup' && su.editing) { closeSetup(); e.preventDefault(); return; }
        if (view === 'app') { goBack(); e.preventDefault(); return; }
      }
    });
  }

  /* ------------------------------------------------------------
     init
     ------------------------------------------------------------ */
  function hydrateStatic() {
    bootWm.innerHTML = wordmarkSvg();
    ['#lock-brand', '#setup-brand'].forEach((sel) => {
      const el = $(sel); if (!el) return;
      el.classList.add('static');
      el.innerHTML = wordmarkSvg();
    });
    hydrateIcons(document);
  }

  function init() {
    hydrateStatic();
    buildMoodChips();
    buildHome();
    bindEvents();
    layout();
    window.addEventListener('resize', layout);
    applyState();
    tick(true);
    setInterval(() => { tick(false); }, 1000);
    syncPlayer();
    loadWeather();
    runBoot(() => {
      if (!localStorage.getItem(SETUP_KEY)) openSetup({ first: true });
      else goLock();
    });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
