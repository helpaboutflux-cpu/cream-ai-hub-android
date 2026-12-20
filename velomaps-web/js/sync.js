/* Velo Maps — LK ID sync. Same Soft Hub Supabase project and `user_sync_data`
   row shape the VeloMusic apps use, with its own app key `velomaps:v1`. */
(function () {
  const U = window.U;
  const PROJECT = 'https://dgqagaiaykmrmmyxqtol.supabase.co';
  const ANON = 'sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY';
  const STATE_KEY = 'velomaps:v1';
  const LS_SESSION = 'velomaps.lk_session';
  const REFRESH_MARGIN = 90e3;

  const Sync = {
    session: null,
    syncing: false,
    lastAt: 0,
    error: null,
    message: null,
    listeners: new Set(),
  };
  const emit = () => Sync.listeners.forEach((fn) => { try { fn(Sync); } catch (e) { console.warn(e); } });
  Sync.on = (fn) => { Sync.listeners.add(fn); return () => Sync.listeners.delete(fn); };
  Sync.state = () => ({
    signedIn: !!Sync.session, syncing: Sync.syncing, lastAt: Sync.lastAt,
    error: Sync.error, message: Sync.message,
    email: Sync.session && Sync.session.email, name: Sync.name(),
  });
  Sync.name = () => {
    const s = Sync.session; if (!s) return '';
    return (s.name || '').trim() || (s.email || '').split('@')[0];
  };

  const saveSession = (s) => {
    Sync.session = s;
    try { if (s) localStorage.setItem(LS_SESSION, JSON.stringify(s)); else localStorage.removeItem(LS_SESSION); } catch (e) {}
    emit();
  };
  const readSession = () => {
    try { const raw = localStorage.getItem(LS_SESSION); if (raw) Sync.session = JSON.parse(raw); } catch (e) {}
    if (Sync.session) Sync.lastAt = Number(Sync.session.lastSync || 0);
  };
  const fresh = (s) => s && s.access_token && (!s.expires_at || Date.now() < s.expires_at - REFRESH_MARGIN);
  const headers = (token) => ({ apikey: ANON, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' });

  function friendly(raw, code) {
    if (!raw) return code === 429 ? '메일 전송이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요' : '요청을 처리하지 못했습니다 (' + code + ')';
    if (/invalid login/i.test(raw)) return '이메일 또는 비밀번호가 맞지 않습니다';
    if (/email not confirmed/i.test(raw)) return '이메일 인증이 필요합니다';
    if (/otp_disabled|signups not allowed/i.test(raw)) return '이 이메일은 아직 LK ID에 가입되어 있지 않습니다';
    if (/rate limit|security purposes/i.test(raw)) return '메일 전송이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요';
    if (/token has expired|expired/i.test(raw)) return '코드가 만료되었습니다. 다시 받아 주세요';
    if (/invalid/i.test(raw)) return '인증 정보가 맞지 않습니다';
    return raw;
  }

  async function jsonOrThrow(resp) {
    const text = await resp.text();
    let data = null; try { data = JSON.parse(text); } catch (e) {}
    if (!resp.ok) {
      const raw = (data && (data.msg || data.error_description || data.message || data.error)) || '';
      throw new Error(friendly(raw, resp.status));
    }
    return data;
  }

  const adopt = (json) => {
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
      lastSync: Sync.lastAt || 0,
      signedAt: Date.now(),
    };
    saveSession(s);
    return s;
  };

  Sync.init = async () => {
    readSession();
    if (location.hash.includes('access_token=')) {
      const frag = new URLSearchParams(location.hash.slice(1));
      if (frag.get('access_token')) {
        try {
          const user = await fetch(PROJECT + '/auth/v1/user', { headers: { apikey: ANON, Authorization: 'Bearer ' + frag.get('access_token') } })
            .then((r) => (r.ok ? r.json() : null)).catch(() => null);
          adopt({ access_token: frag.get('access_token'), refresh_token: frag.get('refresh_token'), expires_in: frag.get('expires_in'), user });
          U.toast('LK 계정으로 로그인했습니다');
        } catch (e) { U.toast('로그인 응답을 읽지 못했습니다'); }
        history.replaceState(null, '', location.pathname + location.search);
      }
    }
    if (Sync.session) Sync.syncNow();
    emit();
  };

  Sync.sendCode = async (email, createUser) => {
    const r = await fetch(PROJECT + '/auth/v1/otp', {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: String(email || '').trim(), create_user: !!createUser }),
    });
    await jsonOrThrow(r);
  };

  Sync.verifyCode = async (email, code) => {
    const token = String(code || '').replace(/\D/g, '').slice(0, 8);
    if (token.length < 6) throw new Error('인증 코드 6자리를 입력해 주세요');
    const r = await fetch(PROJECT + '/auth/v1/verify', {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'email', email: String(email || '').trim(), token }),
    });
    adopt(await jsonOrThrow(r));
    await Sync.syncNow();
  };

  Sync.google = () => {
    const redirect = location.origin + location.pathname;
    location.href = PROJECT + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(redirect);
  };

  Sync.signOut = () => {
    if (Sync.session) {
      fetch(PROJECT + '/auth/v1/logout', { method: 'POST', headers: headers(Sync.session.access_token), body: '{}' }).catch(() => {});
    }
    saveSession(null);
    Sync.message = null; Sync.error = null;
    emit();
  };

  let refreshing = null;
  Sync.token = async () => {
    const s = Sync.session;
    if (!s) return null;
    if (fresh(s)) return s.access_token;
    if (!s.refresh_token) { saveSession(null); return null; }
    // 동시에 여러 번 갱신 요청이 와도 refresh_token은 한 번만 쓴다 (Supabase는 회전식 refresh token)
    if (refreshing) { try { return await refreshing; } catch (e) { return null; } }
    refreshing = (async () => {
      try {
        const r = await fetch(PROJECT + '/auth/v1/token?grant_type=refresh_token', {
          method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: s.refresh_token }),
        });
        if (!r.ok) {
          // 400/401/403 = refresh token 자체가 만료·무효일 때만 로그아웃.
          // 5xx·429·네트워크 오류는 일시적이므로 저장된 세션을 지우지 않는다 (앱 업데이트·잠시 오프라인에서도 로그인 유지).
          if (r.status === 400 || r.status === 401 || r.status === 403) saveSession(null);
          return null;
        }
        const j = await r.json();
        if (!j || !j.access_token) return null;
        const u = { id: j.user && j.user.id, email: j.user && j.user.email, user_metadata: j.user && j.user.user_metadata };
        const next = adopt({ access_token: j.access_token, refresh_token: j.refresh_token || s.refresh_token, expires_in: j.expires_in, user: u });
        next.lastSync = Sync.lastAt; saveSession(next);
        return next.access_token;
      } catch (e) { return null; }
    })();
    try { return await refreshing; } finally { refreshing = null; }
  };

  Sync.fetchState = async () => {
    const token = await Sync.token(); if (!token) return null;
    const r = await fetch(PROJECT + '/rest/v1/user_sync_data?select=value,updated_at&key=eq.' + encodeURIComponent(STATE_KEY), { headers: headers(token) });
    if (!r.ok) return null;
    const arr = await r.json();
    const row = Array.isArray(arr) ? arr[0] : null;
    return row && row.value ? row.value : null;
  };

  Sync.putState = async (payload) => {
    const token = await Sync.token(); if (!token) return false;
    const row = { user_id: Sync.session.user_id, key: STATE_KEY, value: payload };
    const r = await fetch(PROJECT + '/rest/v1/user_sync_data?on_conflict=user_id,key', {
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
    }, 3500);
  };

  Sync.syncNow = async () => {
    if (!Sync.session || Sync.syncing) return false;
    Sync.syncing = true; Sync.error = null; emit();
    lastAttempt = Date.now();
    try {
      const remote = await Sync.fetchState();
      window.Store.applyRemote(remote);
      const ok = await Sync.putState(window.Store.toPayload());
      if (!ok) throw new Error('계정에 저장하지 못했습니다');
      Sync.lastAt = Date.now();
      Sync.message = (window.Store.places.length || 0) + '곳이 LK 계정과 맞춰졌습니다';
      if (Sync.session) { Sync.session.lastSync = Sync.lastAt; saveSession(Sync.session); }
      emit();
      return true;
    } catch (e) {
      Sync.error = (e && e.message) || '동기화하지 못했습니다'; emit(); return false;
    } finally { Sync.syncing = false; emit(); }
  };

  window.Sync = Sync;
})();
