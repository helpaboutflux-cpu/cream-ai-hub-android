/* The listener's library: likes, playlists, plays, taste — persisted locally and merged with LK. */
(function () {
  const U = window.U;
  // The single-user key of 1.5.0 and before. 1.6.0 keeps it untouched as a backup and
  // reads each profile from its own key instead (Profiles hands the key in with setKey).
  const LS_KEY = 'velomusic.library.v1';
  const MAX_EVENTS = 3000;

  const DEFAULT = () => ({
    favorites: [],
    playlists: [],
    recent: [],
    downloads: [],
    lyricOffsets: {},
    likedTimes: {},
    playEvents: [],
    hiddenLikes: [],
    followedArtists: [],
    followedAt: {},
    hiddenHistoryArtists: [],
    blocks: { tracks: [], artists: [] },   // "이 노래/아티스트 추천 안 함" (mirrors the app's Blocklist)
    albums: [],                            // albums saved to this profile's library
    channels: [], // YouTube channels followed in the web app
  });

  const S = {
    state: DEFAULT(),
    listeners: new Set(),
    saveTimer: null,
    applying: false,
    key: LS_KEY,          // which profile's slot this is
  };

  // The app's Blocklist JSON: tracks[{id,label:"제목|아티스트"}], artists[normalised names].
  const blocksFrom = (b) => {
    if (!b) return { tracks: [], artists: [] };
    if (Array.isArray(b)) return { tracks: b.filter((x) => x && x.id).map((x) => ({ id: String(x.id), label: String(x.label || '') })), artists: [] };
    const tracks = (b.tracks || []).filter((x) => x && x.id).map((x) => ({ id: String(x.id), label: String(x.label || '') }));
    const artists = (b.artists || []).map((x) => String(x || '').trim()).filter(Boolean);
    return { tracks, artists };
  };
  S.blocksJson = blocksFrom;

  const now = () => Date.now();
  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

  // ---------- model helpers ----------
  S.trackJson = (t) => {
    const o = { id: t.id, title: t.title, artist: t.artist, duration: Math.round(t.duration || 0), kind: t.kind || 'MUSIC', explicit: !!t.explicit };
    if (t.album) o.album = t.album;
    if (t.thumbnail) o.thumbnail = t.thumbnail;
    if (t.match) o.match = t.match;
    if (t.alias) o.alias = t.alias;
    if (t.collectionId) o.collectionId = String(t.collectionId);   // the album this row belongs to
    if (t.itunesId) o.itunesId = String(t.itunesId);
    return o;
  };
  S.trackFrom = (o) => ({
    id: String(o.id || ''),
    title: String(o.title || ''),
    artist: String(o.artist || ''),
    album: o.album || null,
    thumbnail: o.thumbnail || o.thumb || null,
    duration: Number(o.duration || o.dur || 0),
    kind: o.kind || 'MUSIC',
    explicit: !!o.explicit,
    match: o.match || null,
    alias: o.alias || null,
    collectionId: o.collectionId ? String(o.collectionId) : null,
    itunesId: o.itunesId ? String(o.itunesId) : null,
  });
  S.albumJson = (a) => {
    const o = { id: String(a.id || ''), title: a.title || '', artist: a.artist || '', cover: a.cover || null, savedAt: Number(a.savedAt || 0), tracks: (a.tracks || []).map(S.trackJson) };
    if (a.year) o.year = String(a.year);
    return o;
  };
  S.albumFrom = (o) => ({
    id: String(o.id || ''),
    title: String(o.title || ''),
    artist: String(o.artist || ''),
    cover: o.cover || null,
    year: o.year ? String(o.year) : '',
    savedAt: Number(o.savedAt || 0),
    tracks: (o.tracks || []).map(S.trackFrom),
  });
  S.eventJson = (e) => {
    const o = { id: e.id, trackId: e.trackId, title: e.title, artist: e.artist, at: e.startedAt, ms: e.listenedMs, src: e.source, dur: e.durationMs || 0 };
    if (e.thumbnail) o.thumb = e.thumbnail;
    if (e.album) o.album = e.album;
    if (e.completed) o.done = true;
    if (e.skipped) o.skip = true;
    return o;
  };
  S.eventFrom = (o) => ({
    id: o.id || U.uid(12),
    trackId: o.trackId || '',
    title: o.title || '',
    artist: o.artist || '',
    thumbnail: o.thumb || null,
    album: o.album || null,
    startedAt: Number(o.at || 0),
    listenedMs: Number(o.ms || 0),
    durationMs: Number(o.dur || 0),
    source: o.src || 'other',
    completed: !!o.done,
    skipped: !!o.skip,
  });
  S.playlistJson = (p) => {
    const o = { id: p.id, name: p.name, createdAt: p.createdAt, updatedAt: p.updatedAt, tracks: (p.tracks || []).map(S.trackJson) };
    if (p.sourceId) o.sourceId = p.sourceId;
    if (p.cover) o.cover = p.cover;
    return o;
  };
  S.playlistFrom = (o) => ({
    id: o.id || U.uid(10),
    name: o.name || '재생목록',
    createdAt: Number(o.createdAt || 0),
    updatedAt: Number(o.updatedAt || o.createdAt || 0),
    sourceId: o.sourceId || null,
    cover: o.cover || null,
    tracks: (o.tracks || []).map(S.trackFrom),
  });

  // ---------- persistence ----------
  // One library object in, one out. Every profile's slot on this device has the same
  // shape, so switching profiles is a load from another key and nothing else.
  const libraryFrom = (o) => {
    const src = o || {};
    return Object.assign(DEFAULT(), {
      favorites: (src.favorites || []).map(S.trackFrom),
      playlists: (src.playlists || []).map(S.playlistFrom),
      recent: (src.recent || []).map(S.trackFrom),
      downloads: src.downloads || [],
      lyricOffsets: src.lyricOffsets || {},
      likedTimes: src.likedTimes || {},
      playEvents: (src.playEvents || src.events || []).map(S.eventFrom),
      hiddenLikes: (src.hiddenLikes || []).map(String),
      followedArtists: (src.followedArtists || []).slice(),
      followedAt: src.followedAt || {},
      hiddenHistoryArtists: (src.hiddenHistoryArtists || []).slice(),
      blocks: blocksFrom(src.blocks),
      albums: (src.albums || []).map(S.albumFrom),
      channels: src.channels || [],
    });
  };
  const libraryTo = (st) => ({
    v: 1,
    favorites: st.favorites.map(S.trackJson),
    playlists: st.playlists.map(S.playlistJson),
    recent: st.recent.map(S.trackJson),
    downloads: st.downloads,
    lyricOffsets: st.lyricOffsets,
    likedTimes: st.likedTimes,
    playEvents: st.playEvents.map(S.eventJson),
    hiddenLikes: st.hiddenLikes,
    followedArtists: st.followedArtists,
    followedAt: st.followedAt || {},
    hiddenHistoryArtists: st.hiddenHistoryArtists || [],
    blocks: blocksFrom(st.blocks),
    albums: (st.albums || []).map(S.albumJson),
    channels: st.channels,
  });
  S.libraryFrom = libraryFrom;
  S.libraryTo = libraryTo;
  S.libraryFromPayload = (p) => libraryFrom(p || {});

  S.setKey = (key) => { S.key = key || LS_KEY; };
  S.stateAt = (key) => {
    try { const raw = localStorage.getItem(key); return raw ? libraryFrom(JSON.parse(raw)) : DEFAULT(); }
    catch (e) { console.warn('library read failed', e); return DEFAULT(); }
  };
  S.load = () => {
    S.state = DEFAULT();
    try {
      const raw = localStorage.getItem(S.key);
      if (!raw) return;
      S.state = libraryFrom(JSON.parse(raw));
    } catch (e) { console.warn('library read failed', e); }
  };
  S.persist = () => {
    try { localStorage.setItem(S.key, JSON.stringify(libraryTo(S.state))); }
    catch (e) { console.warn('library write failed', e); }
  };
  S.save = U.debounce(() => S.persist(), 350);
  S.subscribe = (fn) => { S.listeners.add(fn); return () => S.listeners.delete(fn); };
  S.emit = () => { S.listeners.forEach((fn) => { try { fn(S.state); } catch (e) { console.warn(e); } }); };
  S.mutate = (fn) => {
    fn(S.state);
    S.save();
    S.emit();
    if (!S.applying) window.Sync && window.Sync.schedule();
  };

  // ---------- likes ----------
  S.isLiked = (id) => S.state.favorites.some((t) => t.id === id);
  S.toggleLike = (track) => {
    const i = S.state.favorites.findIndex((t) => t.id === track.id);
    if (i >= 0) {
      S.mutate((st) => {
        st.favorites.splice(i, 1);
        if (!st.hiddenLikes.includes(track.id)) st.hiddenLikes.push(track.id);
      });
      return false;
    }
    S.mutate((st) => {
      st.hiddenLikes = st.hiddenLikes.filter((x) => x !== track.id);
      st.favorites.unshift({ ...track, match: track.match || null });
      st.likedTimes[track.id] = now();
    });
    return true;
  };

  // ---------- recent ----------
  S.pushRecent = (track) => {
    S.mutate((st) => {
      st.recent = [track, ...st.recent.filter((t) => t.id === track.id ? false : !(t.title === track.title && t.artist === track.artist))].slice(0, 200);
    });
  };

  // ---------- play events ----------
  S.beginEvent = (track, source, durationMs) => {
    const e = {
      id: U.uid(12), trackId: track.id, title: track.title, artist: track.artist,
      thumbnail: track.thumbnail || null, album: track.album || null,
      startedAt: now(), listenedMs: 0, durationMs: Math.round(durationMs || (track.duration || 0) * 1000),
      source: source || 'other', completed: false, skipped: false,
    };
    S.mutate((st) => { st.playEvents.unshift(e); st.playEvents = st.playEvents.slice(0, MAX_EVENTS); });
    return e;
  };
  S.updateEvent = (e, patch, silent) => {
    if (!e) return;
    Object.assign(e, patch);
    if (silent) { S.save(); return; }
    S.mutate(() => {});
  };
  S.finishEvent = (e, completed, skipped) => {
    if (!e) return;
    const patch = {};
    if (completed) patch.completed = true;
    if (skipped && !completed) patch.skipped = true;
    S.updateEvent(e, patch);
  };

  // ---------- playlists ----------
  S.createPlaylist = (name, tracks) => {
    const p = { id: U.uid(10), name: name || '새 재생목록', createdAt: now(), updatedAt: now(), tracks: tracks || [], cover: null, sourceId: null };
    S.mutate((st) => { st.playlists.unshift(p); });
    return p;
  };
  S.playlistById = (id) => S.state.playlists.find((p) => p.id === id);
  S.addToPlaylist = (pid, tracks) => {
    let added = 0;
    S.mutate((st) => {
      const p = st.playlists.find((x) => x.id === pid); if (!p) return;
      const seen = new Set(p.tracks.map((t) => t.id));
      tracks.forEach((t) => { if (t.id && !seen.has(t.id)) { p.tracks.push(t); seen.add(t.id); added++; } });
      p.updatedAt = now();
    });
    return added;
  };
  S.toggleChannel = (ch) => {
    const i = S.state.channels.findIndex((c) => c.url === ch.url || c.name === ch.name);
    S.mutate((st) => {
      if (i >= 0) st.channels.splice(i, 1);
      else st.channels.unshift({ name: ch.name, url: ch.url || '', thumbnail: ch.thumbnail || null, addedAt: now() });
    });
    return i < 0;
  };
  S.isFollowing = (name) => S.state.followedArtists.some((a) => norm(a) === norm(name));
  S.toggleFollow = (name) => {
    const clean = String(name || '').trim(); if (!clean) return false;
    const had = S.isFollowing(clean);
    S.mutate((st) => {
      if (had) {
        st.followedArtists = st.followedArtists.filter((a) => norm(a) !== norm(clean));
        if (st.followedAt) delete st.followedAt[clean];
      } else {
        st.followedArtists = [clean, ...st.followedArtists];
        if (!st.followedAt) st.followedAt = {};
        st.followedAt[clean] = now();
      }
    });
    return !had;
  };

  S.setLyricOffset = (id, ms) => { S.mutate((st) => { st.lyricOffsets[id] = Math.round(ms); }); };

  // ---------- albums saved to the library ----------
  S.isAlbumSaved = (id) => S.state.albums.some((a) => String(a.id) === String(id));
  S.albumById = (id) => S.state.albums.find((a) => String(a.id) === String(id)) || null;
  S.toggleAlbum = (album) => {
    if (!album || !album.id) return false;
    const had = S.isAlbumSaved(album.id);
    if (had) {
      S.mutate((st) => { st.albums = st.albums.filter((a) => String(a.id) !== String(album.id)); });
      return false;
    }
    const row = S.albumFrom({ ...album, savedAt: now() });
    S.mutate((st) => {
      st.albums = [row, ...st.albums.filter((a) => String(a.id) !== String(row.id))].slice(0, 200);
    });
    return true;
  };

  // ---------- "추천 안 함" (the app's Blocklist, same JSON) ----------
  const blockedArtistSet = (st) => new Set(((st || S.state).blocks.artists || []).map(norm));
  S.isArtistBlocked = (name) => blockedArtistSet().has(norm(name));
  S.isTrackBlocked = (track) => !!(track && track.id) && (S.state.blocks.tracks || []).some((x) => x.id === String(track.id));
  S.isBlocked = (track) => !!track && (S.isTrackBlocked(track) || (track.artist && S.isArtistBlocked(track.artist)));
  S.filterBlocked = (list) => (list || []).filter((t) => !S.isBlocked(t));
  S.blockTrack = (track) => {
    if (!track || !track.id) return false;
    const label = `${track.title || ''}|${track.artist || ''}`;
    S.mutate((st) => {
      const rows = (st.blocks.tracks || []).filter((x) => x.id !== String(track.id));
      st.blocks.tracks = [{ id: String(track.id), label }, ...rows].slice(0, 500);
    });
    return true;
  };
  S.blockArtist = (name) => {
    const clean = String(name || '').trim(); if (!clean) return false;
    const key = norm(clean);
    S.mutate((st) => {
      const list = (st.blocks.artists || []).filter((a) => norm(a) !== key);
      st.blocks.artists = [clean, ...list].slice(0, 300);
    });
    return true;
  };
  S.unblockTrack = (track) => { if (track && track.id) S.mutate((st) => { st.blocks.tracks = (st.blocks.tracks || []).filter((x) => x.id !== String(track.id)); }); };
  S.unblockArtist = (name) => { const key = norm(name); S.mutate((st) => { st.blocks.artists = (st.blocks.artists || []).filter((a) => norm(a) !== key); }); };
  S.blockCounts = () => ({ tracks: (S.state.blocks.tracks || []).length, artists: (S.state.blocks.artists || []).length });
  S.clearBlocks = () => { S.mutate((st) => { st.blocks = { tracks: [], artists: [] }; }); };

  // ---------- Korean names for rows that were saved in English ----------
  // A row stored before the Korean lookup existed — a chart row, a like synced from
  // the phone, an old history line — keeps the English title it came with. Walk the
  // library a few rows at a time, ask the Korean storefront, and swap the name in
  // place. Slow on purpose: it runs in the background and never blocks a screen.
  const needsKo = (t) => t && t.title && !/[가-힣]/.test(String(t.title) + ' ' + String(t.artist || '').replace(/\s*-\s*topic$/i, ''));
  const koCopies = (id) => {
    const out = [];
    if (!id) return out;
    S.state.favorites.forEach((t) => { if (t.id === id) out.push(t); });
    S.state.recent.forEach((t) => { if (t.id === id) out.push(t); });
    S.state.playlists.forEach((p) => (p.tracks || []).forEach((t) => { if (t.id === id) out.push(t); }));
    (S.state.playEvents || []).forEach((e) => { if (e.trackId === id) out.push(e); });
    return out;
  };
  S.koCandidates = () => {
    const seen = new Set(), out = [];
    const take = (t) => {
      if (!t || !t.id || seen.has(t.id)) return;
      seen.add(t.id);
      if (!needsKo(t)) return;
      out.push(t);
    };
    S.state.favorites.forEach(take);
    S.state.playlists.forEach((p) => (p.tracks || []).forEach(take));
    S.state.recent.forEach(take);
    // history lines are their own copies: queue one per song that is not already looked up
    (S.state.playEvents || []).forEach((e) => {
      const id = e.trackId;
      if (!id || seen.has(id) || !needsKo(e)) return;
      seen.add(id);
      out.push(e);
    });
    return out;
  };

  S.backfillKorean = (opts) => {
    const o = opts || {};
    if (S._koRun) return S._koRun;
    const pool = S.koCandidates();
    if (!pool.length) return Promise.resolve(0);
    const limit = Math.min(pool.length, o.limit == null ? 80 : o.limit);
    const batch = 4;
    let changed = 0, done = 0;
    S._koRun = (async () => {
      for (let i = 0; i < limit; i += batch) {
        const chunk = pool.slice(i, i + batch);
        if (!chunk.length) break;
        const snap = chunk.map((t) => t.title + '\u0001' + t.artist);
        try { await API.localize(chunk, chunk.length, {}); } catch {}
        chunk.forEach((t, k) => {
          done++;
          if (snap[k] === t.title + '\u0001' + t.artist) return;
          changed++;
          // the same song can sit in a playlist, in recent and in the history
          koCopies(t.id).forEach((c) => { if (c !== t) { c.title = t.title; c.artist = t.artist; } });
        });
        if (changed && o.onProgress) { try { o.onProgress(changed, done); } catch {} }
        if (i + batch < limit) await U.wait(o.gap == null ? 800 : o.gap);
      }
      if (changed) {
        S.persist();
        S.emit();
        if (window.Sync && window.Sync.session) window.Sync.schedule();
      }
      return changed;
    })().finally(() => { S._koRun = null; });
    return S._koRun;
  };

  S.wipe = (all) => {
    S.mutate((st) => {
      st.playEvents = [];
      st.recent = [];
      st.downloads = [];
      if (all) { st.favorites = []; st.playlists = []; st.albums = []; st.likedTimes = {}; st.hiddenLikes = []; st.followedArtists = []; }
      else { st.hiddenLikes = st.favorites.map((f) => f.id).concat(st.hiddenLikes); st.favorites = []; st.likedTimes = {}; }
    });
    if (window.Sync) window.Sync.afterWipe();
  };

  // ---------- taste ----------
  // `from` lets a profile that is not on screen be scored from its own slot.
  S.taste = (from) => {
    const st = from || S.state;
    const arts = {}, tracks = {}, albums = {}, hours = new Array(24).fill(0), weekdays = new Array(7).fill(0), sources = {};
    let plays = 0, completed = 0, skipped = 0, totalMs = 0;
    const newest = st.playEvents[0] ? st.playEvents[0].startedAt : 0;
    st.playEvents.forEach((e) => {
      if (!(e.listenedMs > 0)) return;
      const ageDays = (now() - e.startedAt) / 86400e3;
      const recency = ageDays <= 7 ? 1.25 : ageDays <= 30 ? 1 : 0.7;
      const base = (e.listenedMs / 60000) * recency * (e.completed ? 1.15 : 1) * (e.skipped ? 0.65 : 1);
      arts[norm(e.artist)] = (arts[norm(e.artist)] || 0) + base;
      tracks[e.trackId || norm(e.title)] = (tracks[e.trackId || norm(e.title)] || 0) + base;
      if (e.album) albums[norm(e.album)] = (albums[norm(e.album)] || 0) + base * 0.3;
      const d = new Date(e.startedAt);
      hours[d.getHours()] += base;
      weekdays[(d.getDay() + 6) % 7] += base;
      sources[e.source] = (sources[e.source] || 0) + 1;
      plays++; totalMs += e.listenedMs;
      if (e.completed) completed++;
      if (e.skipped) skipped++;
    });
    return { updatedAt: newest, artists: arts, tracks, albums, hours, weekdays, plays, completed, skipped, totalMs, sources };
  };

  // ---------- listening stats ----------
  S.stats = () => {
    const evs = S.state.playEvents;
    const artistMs = {}, trackMs = {}, genreMs = {}, srcCount = {};
    let total = 0, count = 0, completed = 0, skipped = 0;
    evs.forEach((e) => {
      const ms = e.listenedMs || 0;
      total += ms; count++;
      if (ms > 0) {
        artistMs[e.artist] = (artistMs[e.artist] || 0) + ms;
        const k = e.trackId || e.title;
        if (!trackMs[k]) trackMs[k] = { ms: 0, title: e.title, artist: e.artist, id: e.trackId, thumb: e.thumbnail, count: 0 };
        trackMs[k].ms += ms; trackMs[k].count++;
        const g = S.genreOf(e.title, e.artist, e.album);
        genreMs[g] = (genreMs[g] || 0) + ms;
      }
      srcCount[e.source] = (srcCount[e.source] || 0) + 1;
      if (e.completed) completed++;
      if (e.skipped) skipped++;
    });
    const distinct = new Set(evs.map((e) => e.trackId || e.title)).size;
    const topArtists = Object.entries(artistMs).sort((a, b) => b[1] - a[1]);
    const topTracks = Object.values(trackMs).sort((a, b) => b.ms - a.ms);
    const topGenres = Object.entries(genreMs).sort((a, b) => b[1] - a[1]);
    // streak of consecutive days with a listen
    const days = new Set(evs.map((e) => new Date(e.startedAt).toDateString()));
    let streak = 0; const d = new Date();
    while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
    return { totalMs: total, count, distinct, completed, skipped, topArtists, topTracks, topGenres, srcCount, streak };
  };

  const GENRE_RULES = [
    ['발라드', ['발라드', 'ballad', '이별']], ['K-Pop', ['k-pop', 'kpop', '아이돌', 'idol']],
    ['힙합', ['힙합', 'hip-hop', 'hiphop', 'rap', '랩', 'feat.']], ['R&B', ['r&b', 'rnb', '알앤비', 'neo soul']],
    ['록', ['록', 'rock', '메탈', 'metal']], ['인디', ['인디', 'indie', 'folk', '포크']],
    ['재즈', ['재즈', 'jazz', 'bossa']], ['클래식', ['클래식', 'classic', '교향', 'sonata', 'nocturne']],
    ['일렉트로닉', ['일렉', 'electronic', 'edm', 'house', 'synth', 'lo-fi', 'lofi']],
    ['OST', ['ost', '사운드트랙', 'original soundtrack']], ['트로트', ['트로트', 'trot']], ['댄스', ['댄스', 'dance', 'club']],
  ];
  S.genreOf = (title, artist, album) => {
    const hay = [title, artist, album].filter(Boolean).join(' ').toLowerCase();
    const hit = GENRE_RULES.find(([, words]) => words.some((w) => hay.includes(w)));
    return hit ? hit[0] : '기타';
  };

  S.artistCount = () => {
    const m = new Map();
    S.state.playEvents.forEach((e) => {
      if (!e.artist) return;
      const cur = m.get(e.artist) || { name: e.artist, count: 0, thumb: e.thumbnail, ms: 0 };
      cur.count++; cur.ms += e.listenedMs || 0;
      if (!cur.thumb && e.thumbnail) cur.thumb = e.thumbnail;
      m.set(e.artist, cur);
    });
    return Array.from(m.values()).sort((a, b) => b.ms - a.ms || b.count - a.count);
  };

  // ---------- merge (mirror of Android SyncMerge) ----------
  const tasteJson = (taste) => ({
    v: 1, updatedAt: taste.updatedAt, artists: taste.artists, tracks: taste.tracks, albums: taste.albums,
    hours: taste.hours, weekdays: taste.weekdays, completed: taste.completed, skipped: taste.skipped,
    plays: taste.plays, totalMs: taste.totalMs, sources: taste.sources,
  });

  // The payload of one profile — the `profileData[profileId]` block both VeloMusic Web
  // 1.6.0 and the Android app from v2.15.0 write into `user_sync_data`.
  S.profilePayload = (from, extra) => {
    const st = from || S.state;
    const o = extra || {};
    return {
      favorites: st.favorites.map(S.trackJson),
      hiddenLikes: st.hiddenLikes.slice(),
      followedArtists: st.followedArtists.slice(),
      followedAt: { ...(st.followedAt || {}) },
      hiddenHistoryArtists: (st.hiddenHistoryArtists || []).slice(),
      likedTimes: { ...st.likedTimes },
      playlists: st.playlists.map(S.playlistJson),
      events: st.playEvents.map(S.eventJson),
      taste: tasteJson(S.taste(st)),
      blocks: blocksFrom(st.blocks),
      albums: (st.albums || []).map(S.albumJson),
      queue: (o.queue || []).map(S.trackJson),
      queueTitle: o.queueTitle || null,
      queueAt: o.queueAt || 0,
      savedAt: now(),
    };
  };

  // The shape 1.5.0 wrote and the Android app before 2.15 still reads: the root fields.
  S.toPayload = (device, from, extra) => {
    const p = S.profilePayload(from, extra);
    return {
      v: 1, savedAt: p.savedAt, device: device || 'Web',
      favorites: p.favorites, hiddenLikes: p.hiddenLikes, followedArtists: p.followedArtists,
      likedTimes: p.likedTimes, playlists: p.playlists, events: p.events, taste: p.taste,
    };
  };

  S.mergeInto = (local, remote) => {
    if (!remote) return local;
    const localHidden = new Set(local.hiddenLikes || []);
    const favorites = (local.favorites || []).slice();
    const known = new Set(favorites.map((t) => t.id));
    (remote.favorites || []).forEach((raw) => {
      const t = S.trackFrom(raw);
      if (t.id && !localHidden.has(t.id) && !known.has(t.id)) { favorites.push(t); known.add(t.id); }
    });
    const hidden = new Set(localHidden);
    (remote.hiddenLikes || []).forEach((id) => { if (id) hidden.add(String(id)); });
    const playlists = S.mergePlaylists(local.playlists || [], (remote.playlists || []).map(S.playlistFrom));
    const events = S.mergeEvents(local.playEvents || [], (remote.events || []).map(S.eventFrom));
    const likedTimes = { ...(local.likedTimes || {}) };
    Object.entries(remote.likedTimes || {}).forEach(([k, v]) => {
      if (!(v > 0)) return;
      likedTimes[k] = likedTimes[k] > 0 ? Math.min(likedTimes[k], v) : v;
    });
    const followed = new Set((local.followedArtists || []).map(norm));
    const artists = (local.followedArtists || []).slice();
    (remote.followedArtists || []).forEach((a) => { const n = String(a || '').trim(); if (n && !followed.has(norm(n))) { followed.add(norm(n)); artists.push(n); } });
    return {
      ...local,
      favorites: favorites.filter((t) => !hidden.has(t.id)),
      hiddenLikes: Array.from(hidden),
      playlists, playEvents: events, likedTimes, followedArtists: artists,
      blocks: S.mergeBlocks(local.blocks, remote.blocks),
      albums: S.mergeAlbums(local.albums || [], remote.albums || []),
    };
  };

  // "추천 안 함" is a union: a row blocked on either device is blocked here as well.
  S.mergeBlocks = (local, remote) => {
    const a = blocksFrom(local), b = blocksFrom(remote);
    const tracks = a.tracks.slice();
    const seen = new Set(tracks.map((x) => x.id));
    b.tracks.forEach((x) => { if (!seen.has(x.id)) { tracks.push(x); seen.add(x.id); } });
    const artists = a.artists.slice();
    const have = new Set(artists.map(norm));
    b.artists.forEach((x) => { if (!have.has(norm(x))) { artists.push(x); have.add(norm(x)); } });
    return { tracks, artists };
  };

  S.mergeAlbums = (local, remote) => {
    if (!remote.length) return local;
    const map = new Map();
    (local || []).forEach((a) => map.set(String(a.id), a));
    remote.forEach((o) => {
      if (!o || !o.id) return;
      const id = String(o.id);
      const mine = map.get(id);
      if (!mine) { map.set(id, S.albumFrom(o)); return; }
      // the same album saved on both: keep the larger track list, the newest row's name
      const rows = mine.tracks.slice();
      const seen = new Set(rows.map((t) => t.id));
      (o.tracks || []).forEach((t) => { if (t.id && !seen.has(t.id)) { rows.push(t); seen.add(t.id); } });
      map.set(id, { ...mine, title: o.title || mine.title, artist: o.artist || mine.artist, cover: mine.cover || o.cover || null, tracks: rows, savedAt: Math.max(mine.savedAt || 0, Number(o.savedAt) || 0) });
    });
    return Array.from(map.values()).sort((x, y) => (y.savedAt || 0) - (x.savedAt || 0));
  };

  S.mergePlaylists = (local, remote) => {
    if (!remote.length) return local;
    const map = new Map();
    local.forEach((p) => map.set(p.id, p));
    remote.forEach((o) => {
      if (!o.id) return;
      const mine = map.get(o.id);
      if (!mine) { map.set(o.id, o); return; }
      const rows = mine.tracks.slice();
      const seen = new Set(rows.map((t) => t.id));
      o.tracks.forEach((t) => { if (t.id && !seen.has(t.id)) { rows.push(t); seen.add(t.id); } });
      const newer = (o.updatedAt || 0) > (mine.updatedAt || 0) ? o : mine;
      map.set(o.id, {
        ...mine, name: newer.name, tracks: rows,
        createdAt: Math.min(mine.createdAt || 0, o.createdAt || 0) || mine.createdAt,
        sourceId: mine.sourceId || o.sourceId || null,
        updatedAt: Math.max(mine.updatedAt || 0, o.updatedAt || 0),
      });
    });
    return Array.from(map.values());
  };

  S.mergeEvents = (local, remote) => {
    if (!remote.length) return local;
    const map = new Map();
    local.forEach((e) => map.set(e.id, e));
    remote.forEach((o) => {
      if (!o.id) return;
      const mine = map.get(o.id);
      if (!mine) { map.set(o.id, o); return; }
      const keep = (o.listenedMs || 0) > (mine.listenedMs || 0) ? o : mine;
      const completed = mine.completed || o.completed;
      const skipped = (mine.skipped || o.skipped) && !completed;
      map.set(o.id, { ...keep, durationMs: Math.max(mine.durationMs || 0, o.durationMs || 0), completed, skipped, thumbnail: keep.thumbnail || mine.thumbnail || o.thumbnail, album: keep.album || mine.album || o.album });
    });
    return Array.from(map.values()).sort((a, b) => b.startedAt - a.startedAt).slice(0, MAX_EVENTS);
  };

  // ---------- persistence across profiles ----------
  // Merge a payload-shaped block into a profile's slot on this device without putting
  // it on screen: a profile the listener is not using keeps merging in the background,
  // so switching to it later shows what the other device did meanwhile.
  S.mergeToStorage = (key, remote) => {
    if (!remote) return S.stateAt(key);
    const merged = S.mergeInto(S.stateAt(key), remote);
    try { localStorage.setItem(key, JSON.stringify(libraryTo(merged))); } catch {}
    return merged;
  };
  // payload in, payload out — used when the old root fields have to join a profile block
  S.mergePayloads = (a, b) => {
    if (!a) return b || null;
    if (!b) return a;
    const merged = S.mergeInto(libraryFrom(a), b);
    return S.profilePayload(merged);
  };

  S.applyRemote = (remote) => {
    if (!remote) return false;
    S.applying = true;
    try {
      const merged = S.mergeInto(S.state, remote);
      S.state = merged;
      S.persist();
      S.emit();
    } finally { S.applying = false; }
    return true;
  };

  S.replaceAll = (st) => { S.state = st; S.persist(); S.emit(); };

  window.Store = S;
})();
