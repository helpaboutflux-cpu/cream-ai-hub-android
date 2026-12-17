/* LK ID (soft-hub Supabase) — the same account and the same `user_sync_data` row the Android app uses.
 *
 * 1.6.0: one session per profile. A profile can be signed in with its own LK account, or
 * with the same account as another profile — the row then holds one `profiles` list and
 * a `profileData[profileId]` block per profile, so two profiles on one account still
 * never share likes, history or playlists.
 */
(function () {
  const U = window.U;
  const PROJECT = 'https://dgqagaiaykmrmmyxqtol.supabase.co';
  const ANON = 'sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY';
  const STATE_KEY = 'velomusic:v1';
  const LS_SESSION = 'velomusic.lk_session';     // 1.5.0's single session (migrated)
  const OAUTH_PID = 'velomusic.oauth.pid';
  const REFRESH_MARGIN = 90e3;

  const sessionKey = (pid) => 'velomusic.lk_session.' + (pid || 'default');

  const Sync = {
    session: null,          // the active profile's session
    pid: null,              // which profile that is
    sessions: {},           // profileId -> session on this device
    syncing: false,
    lastAt: 0,
    error: null,
    message: null,
    remoteEvents: 0,
    listeners: new Set(),
  };

  Sync.on = (fn) => { Sync.listeners.add(fn); return () => Sync.listeners.delete(fn); };
  const emit = () => { Sync.listeners.forEach((fn) => { try { fn(Sync); } catch (e) { console.warn(e); } }); };
  Sync.state = () => ({ signedIn: !!Sync.session, syncing: Sync.syncing, lastAt: Sync.lastAt, error: Sync.error, message: Sync.message, remoteEvents: Sync.remoteEvents, email: Sync.session && Sync.session.email, name: Sync.name(), profileId: Sync.pid });

  Sync.name = () => {
    const s = Sync.session; if (!s) return '';
    return (s.name || '').trim() || (s.email || '').split('@')[0];
  };

  // ---------- sessions, one per profile ----------
  const readJSON = (key) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; } };

  Sync.loadSessions = () => {
    Sync.sessions = {};
    const list = (window.Profiles && window.Profiles.list) ? window.Profiles.list() : [];
    list.forEach((p) => {
      const s = readJSON(sessionKey(p.id));
      if (s && s.access_token) Sync.sessions[p.id] = s;
    });
    // a phone-first install that also used 1.5.0 here: the old session belongs to `default`
    if (!Sync.sessions.default) {
      const legacy = readJSON(LS_SESSION);
      const first = list.find((p) => p.id === 'default') || null;
      if (legacy && first) { Sync.sessions.default = legacy; try { localStorage.setItem(sessionKey('default'), JSON.stringify(legacy)); } catch {} }
    }
    const activeId = (window.Profiles && window.Profiles.activeId()) || 'default';
    Sync.setActive(activeId);
  };

  Sync.setActive = (pid) => {
    Sync.pid = pid;
    Sync.session = Sync.sessions[pid] || null;
    Sync.lastAt = Number((Sync.session || {}).lastSync || 0);
    Sync.error = null;
  };

  // Called when the profile changes: the account (and its row) changes with it.
  Sync.onProfileChange = () => {
    if (!window.Profiles) return;
    Sync.setActive(window.Profiles.activeId());
    Sync.message = null;
    emit();
    if (Sync.session) Sync.syncNow();
  };

  // The same account on another profile: hand it the session object as well.
  Sync.adoptSession = (pid, session) => {
    if (!pid || !session) return;
    const copy = { ...session, lastSync: 0 };
    Sync.sessions[pid] = copy;
    try { localStorage.setItem(sessionKey(pid), JSON.stringify(copy)); } catch {}
  };

  const saveSession = (s, pid) => {
    const id = pid || Sync.pid;
    if (s) { Sync.sessions[id] = s; try { localStorage.setItem(sessionKey(id), JSON.stringify(s)); } catch {} }
    else { delete Sync.sessions[id]; try { localStorage.removeItem(sessionKey(id)); } catch {} }
    if (id === Sync.pid) Sync.session = s || null;
    emit();
  };

  const fresh = (s) => s && s.access_token && (!s.expires_at || Date.now() < s.expires_at - REFRESH_MARGIN);

  const headers = (token) => ({ apikey: ANON, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' });

  const jsonOrThrow = async (resp) => {
    const text = await resp.text();
    let data = null; try { data = JSON.parse(text); } catch {}
    if (!resp.ok) {
      const raw = (data && (data.msg || data.error_description || data.message || data.error)) || '';
      throw new Error(friendly(raw, resp.status));
    }
    return data;
  };

  function friendly(raw, code) {
    if (!raw) return code === 429 ? '메일 전송이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요' : `요청을 처리하지 못했습니다 (${code})`;
    if (/invalid login/i.test(raw)) return '이메일 또는 비밀번호가 맞지 않습니다';
    if (/email not confirmed/i.test(raw)) return '이메일 인증이 필요합니다';
    if (/otp_disabled|signups not allowed/i.test(raw)) return '이 이메일은 아직 LK ID에 가입되어 있지 않습니다';
    if (/rate limit|security purposes/i.test(raw)) return '메일 전송이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요';
    if (/token has expired|expired/i.test(raw)) return '코드가 만료되었습니다. 다시 받아 주세요';
    if (/invalid/i.test(raw)) return '인증 정보가 맞지 않습니다';
    return raw;
  }

  const adopt = (json, pid) => {
    if (!json || !json.access_token) throw new Error('로그인 응답에 세션이 없습니다');
    const u = json.user || {};
    const meta = u.user_metadata || {};
    const s = {
      access_token: json.access_token,
      refresh_token: json.refresh_token || '',
      expires_at: Date.now() + (Number(json.expires_in) || 3600) * 1000,
      user_id: u.id || '',
      email: u.email || '',
      name: meta.full_name || meta.name || (u.email || '').split('@')[0],
      lastSync: 0,
      signedAt: Date.now(),
    };
    saveSession(s, pid);
    if (window.Profiles && pid) {
      window.Profiles.update(pid, { account: { user_id: s.user_id, email: s.email } });
    }
    return s;
  };

  Sync.init = async () => {
    Sync.loadSessions();
    // OAuth redirect back from Supabase (Google) carries tokens in the fragment.
    if (location.hash.includes('access_token=')) {
      const frag = U.fromQuery(location.hash.slice(1));
      const target = (() => { try { return localStorage.getItem(OAUTH_PID) || Sync.pid; } catch { return Sync.pid; } })();
      if (frag.access_token) {
        try {
          const user = await fetch(`${PROJECT}/auth/v1/user`, { headers: { apikey: ANON, Authorization: 'Bearer ' + frag.access_token } }).then((r) => r.ok ? r.json() : null).catch(() => null);
          adopt({ access_token: frag.access_token, refresh_token: frag.refresh_token, expires_in: frag.expires_in, user }, target);
          U.toast('LK 계정으로 로그인했습니다');
          Sync.setActive((window.Profiles && window.Profiles.activeId()) || target);
        } catch (e) { U.toast('로그인 응답을 읽지 못했습니다'); }
        try { localStorage.removeItem(OAUTH_PID); } catch {}
        history.replaceState(null, '', location.pathname + location.search + '#/me');
      }
    }
    if (Sync.session) Sync.syncNow();
    emit();
  };

  Sync.sendCode = async (email, createUser) => {
    const r = await fetch(`${PROJECT}/auth/v1/otp`, {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: String(email || '').trim(), create_user: !!createUser }),
    });
    await jsonOrThrow(r);
  };

  Sync.verifyCode = async (email, code, pid) => {
    const token = String(code || '').replace(/\D/g, '').slice(0, 8);
    if (token.length < 6) throw new Error('인증 코드 6자리를 입력해 주세요');
    const r = await fetch(`${PROJECT}/auth/v1/verify`, {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'email', email: String(email || '').trim(), token }),
    });
    adopt(await jsonOrThrow(r), pid || Sync.pid);
    if ((pid || Sync.pid) === Sync.pid) await Sync.syncNow();
  };

  Sync.signIn = async (email, password, pid) => {
    const r = await fetch(`${PROJECT}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: String(email || '').trim(), password }),
    });
    adopt(await jsonOrThrow(r), pid || Sync.pid);
    if ((pid || Sync.pid) === Sync.pid) await Sync.syncNow();
  };

  Sync.google = (pid) => {
    try { localStorage.setItem(OAUTH_PID, pid || Sync.pid || ''); } catch {}
    const redirect = location.origin + location.pathname;
    location.href = `${PROJECT}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirect)}`;
  };

  Sync.signOut = (pid) => {
    const id = pid || Sync.pid;
    const s = Sync.sessions[id];
    if (s) fetch(`${PROJECT}/auth/v1/logout`, { method: 'POST', headers: headers(s.access_token), body: '{}' }).catch(() => {});
    saveSession(null, id);
    if (window.Profiles) window.Profiles.update(id, { account: null });
    if (id === Sync.pid) { Sync.message = null; Sync.error = null; }
  };

  Sync.unlink = (pid) => Sync.signOut(pid);

  Sync.token = async (pid) => {
    const id = pid || Sync.pid;
    const s = Sync.sessions[id] || (id === Sync.pid ? Sync.session : null);
    if (!s) return null;
    if (fresh(s)) return s.access_token;
    if (!s.refresh_token) { saveSession(null, id); return null; }
    const r = await fetch(`${PROJECT}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token }),
    });
    if (!r.ok) { saveSession(null, id); return null; }
    const j = await r.json();
    const u = { id: j.user && j.user.id, email: j.user && j.user.email, user_metadata: j.user && j.user.user_metadata };
    const next = adopt({ ...j, user: u }, id);
    next.lastSync = s.lastSync || 0; saveSession(next, id);
    return next.access_token;
  };

  // ---------- data ----------
  Sync.fetchState = async () => {
    const token = await Sync.token(); if (!token) return null;
    const r = await fetch(`${PROJECT}/rest/v1/user_sync_data?select=value,updated_at&key=eq.${encodeURIComponent(STATE_KEY)}`, { headers: headers(token) });
    if (!r.ok) return null;
    const arr = await r.json();
    const row = Array.isArray(arr) ? arr[0] : null;
    return row && row.value ? row.value : null;
  };

  Sync.putState = async (payload) => {
    const token = await Sync.token(); if (!token) return false;
    const row = { user_id: Sync.session.user_id, key: STATE_KEY, value: payload };
    const r = await fetch(`${PROJECT}/rest/v1/user_sync_data?on_conflict=user_id,key`, {
      method: 'POST',
      headers: { apikey: ANON, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([row]),
    });
    return r.ok;
  };

  let scheduled = null;
  let lastAttempt = 0;

  Sync.schedule = () => {
    if (!Sync.session) return;
    clearTimeout(scheduled);
    scheduled = setTimeout(() => {
      const wait = 45e3 - (Date.now() - lastAttempt);
      if (wait > 0) setTimeout(() => Sync.syncNow(), wait); else Sync.syncNow();
    }, 4000);
  };

  // anything a merge can bring back — likes, playlists, follows, history
  const librarySig = () => JSON.stringify([
    window.Store.state.favorites.map((f) => f.id).sort(),
    window.Store.state.playlists.map((p) => p.id + ':' + p.tracks.length).sort(),
    (window.Store.state.followedArtists || []).map((a) => String(a).toLowerCase()).sort(),
    (window.Store.state.playEvents || []).length,
  ]);

  Sync.syncNow = async () => {
    if (!Sync.session || Sync.syncing) return;
    Sync.syncing = true; Sync.error = null; emit();
    lastAttempt = Date.now();
    const pid = Sync.pid;
    try {
      if (window.Store) window.Store.persist();
      const remote = await Sync.fetchState();
      const before = librarySig();
      // Every profile of this account is merged into its own slot; only the one on
      // screen is loaded again here.
      const changed = window.Profiles ? window.Profiles.absorbRemote(remote, Sync.session) : false;
      if (changed) { window.Store.load(); window.Store.emit(); }
      const payload = window.Profiles ? window.Profiles.buildPayload(Sync.session) : window.Store.toPayload('Web');
      const ok = await Sync.putState(payload);
      if (!ok) throw new Error('계정에 저장하지 못했습니다');
      Sync.lastAt = Date.now();
      Sync.remoteEvents = (payload.profileData && payload.profileData[pid] ? payload.profileData[pid].events : payload.events || []).length;
      Sync.message = `기록 ${Sync.remoteEvents}건이 계정과 맞춰졌습니다`;
      if (Sync.session) { Sync.session.lastSync = Sync.lastAt; saveSession(Sync.session, pid); }
      if (before !== librarySig()) window.dispatchEvent(new CustomEvent('velo:library-merged'));
      emit();
      return true;
    } catch (e) {
      Sync.error = U.netErr(e); emit(); return false;
    } finally { Sync.syncing = false; emit(); }
  };

  Sync.afterWipe = async () => {
    if (!Sync.session) return;
    try {
      const payload = window.Profiles ? window.Profiles.buildPayload(Sync.session) : window.Store.toPayload('Web');
      await Sync.putState(payload);
    } catch {}
  };

  window.Sync = Sync;
})();
