/* Profiles — one listener, several people's music.
 *
 * 1.6.0. Each profile owns its whole library (likes, playlists, history, taste, follows,
 * hidden rows, its playback queue) in its own slot of this browser, and its own LK
 * account, so switching a profile changes every list on every screen at once and two
 * profiles never see each other's rows. The account row is shared with the Android app
 * from v2.15.0:
 *
 *   { profiles: [{ id, name, color, avatarDataUrl, createdAt, updatedAt }],
 *     profileData: { [profileId]: { favorites, hiddenLikes, followedArtists, followedAt,
 *       hiddenHistoryArtists, likedTimes, playlists, events, taste, blocks, queue,
 *       queueTitle, queueAt, savedAt } } }
 *
 * The root fields 1.5.0 wrote stay in the payload (mirrored from the `default` profile)
 * so a phone that has not updated yet still reads its library, and a row that only has
 * them is folded into the `default` profile the first time 1.6.0 opens it.
 */
(function () {
  const U = window.U;

  const LS = 'velomusic.profiles.v1';
  const LIB_KEY = (id) => 'velomusic.library.' + id + '.v1';
  const SESSION_KEY = (id) => 'velomusic.lk_session.' + id;
  const QUEUE_KEY = (id) => 'velomusic.queue.' + id + '.v1';
  const LEGACY_LIB = 'velomusic.library.v1';
  const LEGACY_SESSION = 'velomusic.lk_session';
  const LEGACY_QUEUE = 'velomusic.queue.v1';
  const CHOSEN = 'velomusic.profileChosen';

  // The eight samples the phone offers in 2.15.0 — the same list, so a profile seen on
  // both sides keeps its colour.
  const COLORS = [
    ['#7C3AED', '퍼플'], ['#2563EB', '코발트'], ['#059669', '에메랄드'], ['#E11D48', '코럴'],
    ['#D97706', '엠버'], ['#0D9488', '틸'], ['#DB2777', '로즈'], ['#475569', '슬레이트'],
  ];
  const COLOR_NAMES = { '#7C3AED': '퍼플', '#2563EB': '코발트', '#059669': '에메랄드', '#E11D48': '코럴', '#D97706': '엠버', '#0D9488': '틸', '#DB2777': '로즈', '#475569': '슬레이트' };

  const readJSON = (key) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; } };
  const writeJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

  const normEmail = (s) => String(s || '').trim().toLowerCase();

  const P = {
    data: { v: 1, active: '', selectOnStart: false, profiles: [] },
    listeners: new Set(),
    picker: null,
  };

  // ---------- keys ----------
  P.libraryKey = LIB_KEY;
  P.sessionKey = SESSION_KEY;
  P.queueKey = QUEUE_KEY;
  P.colors = COLORS;
  P.colorName = (hex) => COLOR_NAMES[String(hex || '').toUpperCase()] || '샘플 컬러';
  P.isColor = (hex) => /^#[0-9a-f]{6}$/i.test(String(hex || ''));

  // ---------- state ----------
  P.list = () => P.data.profiles.slice();
  P.get = (id) => P.data.profiles.find((p) => p.id === id) || null;
  P.activeId = () => P.data.active;
  P.active = () => P.get(P.data.active) || P.data.profiles[0] || null;
  P.selectOnStart = () => !!P.data.selectOnStart;
  P.emit = () => { P.listeners.forEach((fn) => { try { fn(P.data); } catch (e) { console.warn(e); } }); };
  P.on = (fn) => { P.listeners.add(fn); return () => P.listeners.delete(fn); };

  const save = () => writeJSON(LS, P.data);

  const nextColor = () => {
    const used = new Set(P.data.profiles.map((p) => String(p.color || '').toUpperCase()));
    const free = COLORS.find(([hex]) => !used.has(hex.toUpperCase()));
    return (free || COLORS[P.data.profiles.length % COLORS.length])[0];
  };

  const newId = () => 'p' + U.uid(8);

  // ---------- the first run under 1.6.0 ----------
  // The library, session and queue of 1.5.0 become the first profile, untouched: the
  // old keys stay on disk as a backup and every later read goes to the profile slots.
  function migrate() {
    const legacySession = readJSON(LEGACY_SESSION);
    const legacyLib = (() => { try { return localStorage.getItem(LEGACY_LIB); } catch { return null; } })();
    const legacyQueue = (() => { try { return localStorage.getItem(LEGACY_QUEUE); } catch { return null; } })();
    const name = (legacySession && (String(legacySession.name || '').trim() || String(legacySession.email || '').split('@')[0])) || '내 프로필';
    const id = 'default';
    const at = Date.now();
    const profile = {
      id, name, color: COLORS[0][0], avatarDataUrl: null, createdAt: at, updatedAt: at,
      account: legacySession ? { user_id: legacySession.user_id || '', email: legacySession.email || '' } : null,
    };
    if (legacyLib) writeRaw(LIB_KEY(id), legacyLib);
    if (legacySession) writeJSON(SESSION_KEY(id), legacySession);
    if (legacyQueue) writeRaw(QUEUE_KEY(id), legacyQueue);
    P.data = { v: 1, active: id, selectOnStart: false, profiles: [profile] };
    save();
  }
  function writeRaw(key, value) { try { localStorage.setItem(key, value); } catch {} }

  P.init = () => {
    const saved = readJSON(LS);
    if (saved && Array.isArray(saved.profiles) && saved.profiles.length) {
      P.data = {
        v: 1,
        active: saved.active || saved.profiles[0].id,
        selectOnStart: !!saved.selectOnStart,
        profiles: saved.profiles.map((p) => ({
          id: String(p.id || newId()),
          name: String(p.name || '내 프로필'),
          color: P.isColor(p.color) ? p.color : COLORS[0][0],
          avatarDataUrl: p.avatarDataUrl || null,
          createdAt: Number(p.createdAt || Date.now()),
          updatedAt: Number(p.updatedAt || Date.now()),
          account: p.account || null,
        })),
      };
    } else {
      migrate();
    }
    if (!P.get(P.data.active)) P.data.active = P.data.profiles[0].id;
    save();
    applyAccent();
    return P.data;
  };

  // ---------- the profile's colour on the app ----------
  const luminance = (hex) => {
    const h = String(hex || '#111111').replace('#', '');
    const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  P.onAccent = () => (luminance(activeColor()) < 0.5 ? '#ffffff' : '#111111');
  function activeColor() {
    const p = P.active();
    return (p && P.isColor(p.color)) ? p.color : '#111111';
  }
  function applyAccent() {
    const color = activeColor();
    const root = document.documentElement;
    root.style.setProperty('--accent', color);
    root.style.setProperty('--accent-on', P.onAccent());
    root.style.setProperty('--accent-soft', `color-mix(in srgb, ${color} 14%, transparent)`);
    root.style.setProperty('--accent-line', `color-mix(in srgb, ${color} 34%, transparent)`);
  }
  P.applyAccent = applyAccent;

  // ---------- switching ----------
  const currentQueue = () => {
    const Pl = window.Player;
    if (!Pl) return null;
    return {
      queue: (Pl.queue || []).slice(0, 60),
      queueTitle: Pl.source || null,
      queueAt: Pl.queue && Pl.queue.length ? Date.now() : 0,
    };
  };

  P.switchTo = (id, opts) => {
    const target = P.get(id);
    if (!target) return false;
    const o = opts || {};
    if (id !== P.data.active) {
      const S = window.Store;
      if (S) S.persist();                    // the profile being left keeps its last row
      P.data.active = id;
      save();
      if (S) { S.setKey(LIB_KEY(id)); S.load(); S.emit(); }
      if (window.Player && window.Player.resetForProfile) window.Player.resetForProfile();
      applyAccent();
    }
    // The account follows the profile: its own LK session, its own sync.
    if (window.Sync && window.Sync.onProfileChange) window.Sync.onProfileChange();
    P.emit();
    if (!o.silent) window.dispatchEvent(new CustomEvent('velo:profile', { detail: { id } }));
    return true;
  };

  P.create = (opts) => {
    const o = opts || {};
    const at = Date.now();
    const profile = {
      id: newId(),
      name: String(o.name || '').trim() || `프로필 ${P.data.profiles.length + 1}`,
      color: P.isColor(o.color) ? o.color : nextColor(),
      avatarDataUrl: o.avatarDataUrl || null,
      createdAt: at,
      updatedAt: at,
      account: null,
    };
    P.data.profiles.push(profile);
    save();
    return profile;
  };

  P.update = (id, patch) => {
    const p = P.get(id);
    if (!p) return null;
    if (patch.name != null) p.name = String(patch.name).trim().slice(0, 30) || p.name;
    if (patch.color != null && P.isColor(patch.color)) p.color = patch.color;
    if (patch.avatarDataUrl !== undefined) p.avatarDataUrl = patch.avatarDataUrl || null;
    if (patch.account !== undefined) p.account = patch.account || null;
    p.updatedAt = Date.now();
    save();
    if (id === P.data.active) applyAccent();
    P.emit();
    return p;
  };

  P.remove = (id) => {
    if (P.data.profiles.length <= 1) return false;
    const i = P.data.profiles.findIndex((p) => p.id === id);
    if (i < 0) return false;
    P.data.profiles.splice(i, 1);
    try {
      localStorage.removeItem(LIB_KEY(id));
      localStorage.removeItem(SESSION_KEY(id));
      localStorage.removeItem(QUEUE_KEY(id));
    } catch {}
    if (P.data.active === id) {
      P.data.active = P.data.profiles[0].id;
      save();
      const S = window.Store;
      if (S) { S.setKey(LIB_KEY(P.data.active)); S.load(); S.emit(); }
      applyAccent();
      if (window.Sync && window.Sync.onProfileChange) window.Sync.onProfileChange();
    } else save();
    P.emit();
    return true;
  };

  P.setSelectOnStart = (on) => {
    P.data.selectOnStart = !!on;
    save();
    if (!on) markChosen();
    P.emit();
    return P.data.selectOnStart;
  };

  // ---------- start-of-app picker ----------
  const markChosen = () => { try { sessionStorage.setItem(CHOSEN, '1'); } catch {} };
  const chosen = () => { try { return sessionStorage.getItem(CHOSEN) === '1'; } catch { return false; } };
  P.markChosen = markChosen;
  P.needsPicker = () => P.selectOnStart() && !chosen() && P.data.profiles.length > 0;

  P.avatarHtml = (profile, size, opts) => {
    const o = opts || {};
    const px = size || 44;
    const color = (profile && P.isColor(profile.color)) ? profile.color : '#111111';
    const initial = U.esc(String((profile && profile.name) || 'V').trim().charAt(0).toUpperCase() || 'V');
    if (profile && profile.avatarDataUrl) {
      return `<span class="pav ${o.cls || ''}" style="width:${px}px;height:${px}px"><img src="${U.attr(profile.avatarDataUrl)}" alt="" style="width:100%;height:100%;object-fit:cover"></span>`;
    }
    return `<span class="pav ini ${o.cls || ''}" style="width:${px}px;height:${px};background:${U.attr(color)};color:#fff;font-size:${Math.round(px * 0.42)}px">${initial}</span>`;
  };

  P.accountOf = (id) => {
    const s = window.Sync && window.Sync.sessions ? window.Sync.sessions[id] : readJSON(SESSION_KEY(id));
    const prof = P.get(id);
    const a = (s && (s.email || s.user_id)) ? { email: s.email || '', user_id: s.user_id || '' } : (prof && prof.account) || null;
    return a && (a.email || a.user_id) ? a : null;
  };
  P.accountLabel = (id) => {
    const a = P.accountOf(id);
    if (!a) return '이 기기에만';
    return a.email || 'LK 계정';
  };

  // ---------- the account row ----------
  const sameAccount = (a, b) => {
    if (!a || !b) return false;
    const ua = String(a.user_id || '').trim(), ub = String(b.user_id || '').trim();
    if (ua && ub && ua === ub) return true;
    const ea = normEmail(a.email), eb = normEmail(b.email);
    return !!(ea && eb && ea === eb);
  };

  P.linkedTo = (session) => {
    if (!session) return [];
    const me = { user_id: session.user_id || '', email: session.email || '' };
    return P.list().filter((p) => {
      const own = window.Sync && window.Sync.sessions ? window.Sync.sessions[p.id] : readJSON(SESSION_KEY(p.id));
      if (own && sameAccount(own, me)) return true;
      return sameAccount(p.account, me);
    });
  };

  P.queueOf = (id) => {
    const raw = readJSON(QUEUE_KEY(id));
    return { queue: (raw && raw.queue) || [], title: (raw && raw.source) || null, at: (raw && raw.at) || 0 };
  };

  const payloadOfProfile = (id) => {
    const S = window.Store;
    const isActive = id === P.data.active;
    if (isActive) {
      const q = currentQueue();
      return S.profilePayload(S.state, { queue: q ? q.queue : [], queueTitle: q ? q.queueTitle : null, queueAt: q ? q.queueAt : 0 });
    }
    const saved = P.queueOf(id);
    return S.profilePayload(S.stateAt(LIB_KEY(id)), { queue: saved.queue, queueTitle: saved.title, queueAt: saved.at });
  };

  P.buildPayload = (session) => {
    const S = window.Store;
    const linked = P.linkedTo(session);
    const list = linked.length ? linked : (P.active() ? [P.active()] : []);
    const profileData = {};
    list.forEach((p) => { profileData[p.id] = payloadOfProfile(p.id); });
    const rootPid = profileData.default ? 'default' : (list[0] && list[0].id);
    const root = rootPid ? profileData[rootPid] : {};
    return {
      v: 2,
      savedAt: Date.now(),
      device: 'Web',
      profiles: list.map((p) => ({
        id: p.id, name: p.name, color: p.color, avatarDataUrl: p.avatarDataUrl || null,
        createdAt: p.createdAt || 0, updatedAt: p.updatedAt || 0,
      })),
      profileData,
      // what the app before 2.15 reads — the first profile's rows, in the old shape
      favorites: root.favorites || [],
      hiddenLikes: root.hiddenLikes || [],
      followedArtists: root.followedArtists || [],
      likedTimes: root.likedTimes || {},
      playlists: root.playlists || [],
      events: root.events || [],
      taste: root.taste || null,
      savedAtV2: root.savedAt || Date.now(),
    };
  };

  // Remote → this device. Every profile of the account is merged into its own slot; the
  // one on screen is then loaded again so the change shows at once.
  P.absorbRemote = (remote, session) => {
    const S = window.Store;
    if (!remote || !S) return false;
    // The active profile's last tap may still be waiting on the debounce: land it on disk
    // before the merge reads that slot, or the merge writes the older copy back.
    S.persist();
    const data = {};
    if (remote.profileData && typeof remote.profileData === 'object') {
      Object.keys(remote.profileData).forEach((id) => { if (remote.profileData[id]) data[id] = remote.profileData[id]; });
    }
    // A row written before 2.15 has only the root fields: they are the `default` profile.
    const legacy = legacyRoot(remote);
    if (legacy) data.default = data.default ? S.mergePayloads(data.default, legacy) : legacy;

    let activeChanged = false;
    const remoteProfiles = Array.isArray(remote.profiles) ? remote.profiles : [];
    const ids = new Set([].concat(remoteProfiles.map((p) => p && p.id).filter(Boolean), Object.keys(data)));

    ids.forEach((id) => {
      const rp = remoteProfiles.find((p) => p && p.id === id) || null;
      let local = P.get(id);
      if (!local) {
        // a profile this browser has not seen yet, made on the phone with the same account
        const at = Date.now();
        local = {
          id,
          name: (rp && String(rp.name || '').trim()) || (id === 'default' ? '내 프로필' : '프로필'),
          color: (rp && P.isColor(rp.color)) ? rp.color : nextColor(),
          avatarDataUrl: (rp && rp.avatarDataUrl) || null,
          createdAt: Number(rp && rp.createdAt) || at,
          updatedAt: Number(rp && rp.updatedAt) || at,
          account: { user_id: session.user_id || '', email: session.email || '' },
        };
        P.data.profiles.push(local);
        // the same account, so this profile can sync from here too
        if (window.Sync && window.Sync.adoptSession) window.Sync.adoptSession(id, session);
        save();
      } else {
        let touched = false;
        if (rp) {
          const remoteAt = Number(rp.updatedAt) || 0;
          if (remoteAt > (local.updatedAt || 0)) {
            if (rp.name && String(rp.name).trim() && rp.name !== local.name) { local.name = String(rp.name).trim(); touched = true; }
            if (P.isColor(rp.color) && rp.color !== local.color) { local.color = rp.color; touched = true; }
            if ((rp.avatarDataUrl || null) !== (local.avatarDataUrl || null)) { local.avatarDataUrl = rp.avatarDataUrl || null; touched = true; }
            local.updatedAt = remoteAt;
          }
        }
        if (!local.account) { local.account = { user_id: session.user_id || '', email: session.email || '' }; touched = true; }
        if (touched) save();
      }
      if (data[id]) {
        if (id === P.data.active) {
          const before = sig();
          S.mergeToStorage(LIB_KEY(id), data[id]);
          if (sigOf(S.stateAt(LIB_KEY(id))) !== before) activeChanged = true;
        } else {
          S.mergeToStorage(LIB_KEY(id), data[id]);
        }
      }
    });

    // first profile of a brand-new account: keep the colour list in order
    if (P.data.profiles.length && !P.get(P.data.active)) P.data.active = P.data.profiles[0].id;
    save();
    return activeChanged;
  };

  function legacyRoot(remote) {
    const hasRoot = ['favorites', 'playlists', 'events', 'likedTimes', 'followedArtists', 'hiddenLikes'].some((k) => Array.isArray(remote[k]) || (remote[k] && typeof remote[k] === 'object'));
    if (!hasRoot) return null;
    if (!remote.profileData || !remote.profileData.default) {
      // no profile block at all — this is a pre-2.15 row
      return {
        favorites: remote.favorites || [], hiddenLikes: remote.hiddenLikes || [], followedArtists: remote.followedArtists || [],
        followedAt: {}, hiddenHistoryArtists: [], likedTimes: remote.likedTimes || {}, playlists: remote.playlists || [],
        events: remote.events || [], taste: remote.taste || null, blocks: [], queue: [], queueTitle: null, queueAt: 0,
        savedAt: Number(remote.savedAt) || 0,
      };
    }
    // A 1.5.0 web tab or an older phone wrote the root fields after a profile row
    // existed: fold them into `default` instead of dropping them.
    const rootSavedAt = Number(remote.savedAt) || 0;
    const defSavedAt = Number(remote.profileData.default && remote.profileData.default.savedAt) || 0;
    if (!(rootSavedAt > defSavedAt)) return null;
    return {
      favorites: remote.favorites || [], hiddenLikes: remote.hiddenLikes || [], followedArtists: remote.followedArtists || [],
      followedAt: {}, hiddenHistoryArtists: [], likedTimes: remote.likedTimes || {}, playlists: remote.playlists || [],
      events: remote.events || [], taste: remote.taste || null, blocks: [], queue: [], queueTitle: null, queueAt: 0,
      savedAt: rootSavedAt,
    };
  }

  const sigOf = (st) => JSON.stringify([
    st.favorites.map((f) => f.id).sort(),
    st.playlists.map((p) => p.id + ':' + p.tracks.length).sort(),
    (st.followedArtists || []).map((a) => String(a).toLowerCase()).sort(),
    (st.playEvents || []).length,
  ]);
  const sig = () => sigOf(window.Store.state);

  // ---------- the photo ----------
  // A picture from the phone is drawn to a square canvas first: 256px is enough for an
  // avatar and keeps the synced row small (a 4MB camera file is never stored).
  P.resizeImage = (file, size) => new Promise((resolve, reject) => {
    const px = size || 256;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        const c = document.createElement('canvas');
        c.width = px; c.height = px;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, sx, sy, side, side, 0, 0, px, px);
        const out = c.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(url);
        resolve(out);
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('사진을 읽지 못했습니다')); };
    img.src = url;
  });

  // ---------- the start picker ----------
  P.showPicker = (opts) => {
    const o = opts || {};
    P.hidePicker();
    const layers = document.getElementById('layers') || document.body;
    const wrap = document.createElement('div');
    wrap.className = 'ppick' + (o.boot ? ' boot-pick' : '');
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', '프로필 선택');

    const cards = () => P.list().map((p, i) => {
      const active = p.id === P.data.active;
      return `<button class="ppick-card${active ? ' on' : ''}" data-pick="${U.attr(p.id)}" style="--pc:${U.attr(p.color || '#111111')}">
        <span class="ppick-av">${P.avatarHtml(p, 76)}</span>
        <span class="ppick-main">
          <span class="ppick-name">${U.esc(p.name)}</span>
          <span class="ppick-sub">${U.esc(P.accountLabel(p.id))}</span>
        </span>
        <span class="ppick-mark">${active ? window.Icon('check', 16) : ''}</span>
      </button>`;
    }).join('');

    const render = () => {
      wrap.innerHTML = `
        <div class="ppick-bg" aria-hidden="true"></div>
        <div class="ppick-in">
          <div class="ppick-top">
            <span class="ppick-brand"><img src="assets/app-icon.svg" alt="" width="30" height="30"><b>VeloMusic</b></span>
            ${o.dismissible ? `<button class="icon-btn ppick-x" data-ppclose aria-label="닫기">${window.Icon('close', 20)}</button>` : ''}
          </div>
          <h1 class="ppick-title">누구의 음악인가요?</h1>
          <p class="ppick-note">프로필마다 좋아요와 재생 기록, 재생목록이 따로 쌓입니다.</p>
          <div class="ppick-list">${cards()}</div>
          <button class="ppick-add" data-ppnew>${window.Icon('plus', 17)}새 프로필</button>
          <div class="ppick-foot">${o.dismissible ? '지금 프로필로 그대로 들어갑니다.' : '설정에서 ‘시작 시 프로필 선택’을 끄면 이 화면 없이 바로 열립니다.'}</div>
        </div>`;
      wrap.querySelectorAll('[data-pick]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.pick;
          choose(id);
        });
      });
      const add = wrap.querySelector('[data-ppnew]');
      if (add) add.addEventListener('click', () => {
        U.textPrompt('새 프로필', '', (name) => {
          const p = P.create({ name });
          markChosen();
          P.switchTo(p.id);
          P.hidePicker();
          if (o.onPick) o.onPick(p.id);
          else window.App && window.App.go('#/profile/' + p.id);
          U.toast(`‘${p.name}’ 프로필을 만들었습니다`);
        }, { label: '프로필 이름', placeholder: '예: 운동, 밤, 친구' });
      });
      const x = wrap.querySelector('[data-ppclose]');
      if (x) x.addEventListener('click', () => { P.hidePicker(); if (o.onPick) o.onPick(null); });
    };

    function choose(id) {
      markChosen();
      P.switchTo(id);
      P.hidePicker();
      if (o.onPick) o.onPick(id);
      else if (window.App) window.App.go('#/me');
    }

    render();
    layers.appendChild(wrap);
    P.picker = wrap;
    const key = (e) => { if (e.key === 'Escape' && o.dismissible) { P.hidePicker(); if (o.onPick) o.onPick(null); document.removeEventListener('keydown', key); } };
    document.addEventListener('keydown', key);
    return wrap;
  };

  P.hidePicker = () => {
    if (P.picker && P.picker.parentNode) P.picker.parentNode.removeChild(P.picker);
    P.picker = null;
  };

  window.Profiles = P;
})();
