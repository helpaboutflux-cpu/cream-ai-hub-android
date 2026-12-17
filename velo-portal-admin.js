/* Velo Developer Portal — hidden admin console.
   Reached only by its own URL (velo-portal-admin.html, noindex/nofollow,
   linked from nowhere). The page renders only for a site admin, and every
   write it makes is checked again by Supabase RLS (is_site_admin()). */
(function () {
  'use strict';

  var state = {
    account: null,
    admin: false,
    reg: null,
    regAt: '',
    catalog: null,
    community: null,
    communityError: '',
    tab: 'apps',
    busy: false,
    confirmDelete: '',
    rejectFor: '',
    rejectText: ''
  };

  var mainEl = document.getElementById('admMain');
  var topEl = document.getElementById('topRight');
  var toastEl = document.getElementById('vpToast');
  var toastTimer = null;

  function esc(v) { return VP.esc(v); }
  function num(n) { return VP.num(n); }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ------------------------------------------------------------------ */

  async function boot() {
    try { await VP.ready(); } catch (e) {
      mainEl.innerHTML = card('연결을 확인하지 못했어요', '잠시 뒤 새로고침해 주세요.');
      return;
    }
    state.account = await VP.account();
    if (!state.account) {
      topEl.innerHTML = '';
      mainEl.innerHTML = card('로그인이 필요해요', 'LK 관리자 계정으로 로그인한 뒤 다시 열어 주세요.',
        '<a class="btn primary" href="' + VP.loginUrl('velo-portal-admin.html') + '">로그인</a>');
      return;
    }
    state.admin = await VP.isAdmin();
    if (!state.admin) {
      topEl.innerHTML = '<span class="vp-who"><span class="avatar">' + esc(VP.initials(state.account.name)) + '</span></span>';
      mainEl.innerHTML = card('이 화면은 열 수 없어요', '이 계정에는 관리자 권한이 없습니다.', '');
      return;
    }
    topEl.innerHTML = '<span class="vp-who"><span class="avatar">' + esc(VP.initials(state.account.name)) + '</span>' +
      '<span class="name">' + esc(state.account.name) + '</span></span>';
    await loadAll();
    render();
  }

  async function loadAll() {
    try { state.catalog = await VP.loadCatalog(); } catch (e) { state.catalog = null; }
    try {
      var got = await VP.loadRegistry();
      state.reg = got.reg;
      state.regAt = got.at;
      if (state.catalog) VP.seed(state.reg, state.catalog);
    } catch (e) { state.reg = null; }
    try {
      state.community = await window.LemonCloud.adminListCommunityApps('pending');
      state.communityError = '';
    } catch (e) {
      state.community = null;
      state.communityError = '커뮤니티 신청 목록을 불러오지 못했어요.';
    }
  }

  function card(title, body, action) {
    return '<div class="center-card"><h1>' + esc(title) + '</h1><p>' + esc(body) + '</p>' +
      (action ? '<div class="acts">' + action + '</div>' : '') + '</div>';
  }

  async function save(note, target) {
    if (!state.reg) return false;
    VP.pushLog(state.reg, 'admin', target || '', note, state.account.name);
    try {
      await VP.putRegistry(state.reg, state.account.id);
      state.regAt = state.reg.updatedAt;
      return true;
    } catch (e) {
      toast('저장하지 못했어요');
      return false;
    }
  }

  /* ------------------------------------------------------------------ */

  function statusChip(s) {
    var cls = s === 'published' ? 'pub' : (s === 'pending' ? 'wait' : 'hide');
    var label = s === 'published' ? '게시 중' : (s === 'pending' ? '검토 대기' : (s === 'hidden' ? '비공개' : s));
    return '<span class="chip ' + cls + '">' + esc(label) + '</span>';
  }

  function iconSrc(a) {
    if (a && a.icon) return VP.absolute(a.icon);
    return 'velo-store/icons/velo-store.png';
  }

  function renderApps() {
    var reg = state.reg;
    if (!reg) return '<div class="empty"><strong>내 앱 목록을 불러오지 못했어요</strong><p>잠시 뒤 새로고침해 주세요.</p></div>';
    var rows = reg.apps.slice().sort(function (x, y) {
      var rank = { pending: 0, published: 1, hidden: 2 };
      return (rank[x.status] || 0) - (rank[y.status] || 0) || String(x.name).localeCompare(String(y.name), 'ko');
    });
    if (!rows.length) return '<div class="empty"><strong>등록된 앱이 없어요</strong><p>포털의 앱 탭에서 먼저 등록해 주세요.</p></div>';
    return '<table class="table responsive"><thead><tr><th>앱</th><th>상태</th><th class="hide-sm">버전</th><th>검토</th></tr></thead><tbody>' +
      rows.map(function (a) {
        return '<tr><td><span class="app-cell"><img src="' + esc(iconSrc(a)) + '" alt="">' +
          '<span><span class="nm">' + esc(a.name) + '</span><span class="sb">' + esc(a.developer) + ' · ' + esc(a.packageName || '웹') + '</span></span></span></td>' +
          '<td>' + statusChip(a.status) + '</td>' +
          '<td class="hide-sm">' + (a.versionName ? 'v' + esc(a.versionName) : '-') + '</td>' +
          '<td class="adm-acts-cell"><div class="adm-acts">' +
            (a.status !== 'published' ? '<button class="btn purple sm" data-action="setStatus" data-id="' + esc(a.id) + '" data-status="published">게시</button>' : '') +
            (a.status !== 'hidden' ? '<button class="btn ghost sm" data-action="setStatus" data-id="' + esc(a.id) + '" data-status="hidden">비공개</button>' : '') +
            (a.status !== 'pending' ? '<button class="btn line sm" data-action="setStatus" data-id="' + esc(a.id) + '" data-status="pending">검토 대기</button>' : '') +
            '<button class="btn danger sm" data-action="deleteApp" data-id="' + esc(a.id) + '">' +
              (state.confirmDelete === a.id ? '정말 삭제' : '삭제') + '</button>' +
          '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderCommunity() {
    if (state.communityError) {
      return '<div class="empty"><strong>' + esc(state.communityError) + '</strong><p>Soft Hub의 community_apps 표를 읽지 못했습니다.</p></div>';
    }
    if (!state.community) return '<div class="empty"><strong>불러오는 중이에요</strong></div>';
    if (!state.community.length) return '<div class="empty"><strong>검토할 신청이 없어요</strong><p>Soft Hub 발견 탭에 새 도구가 올라오면 여기에 표시됩니다.</p></div>';
    return state.community.map(function (c) {
      return '<div class="vp-sec" style="margin-bottom:18px">' +
        '<div class="vp-sec-head"><h2>' + esc(c.name) + '</h2><span class="meta">' + esc(c.author_name || '') + ' · ' + esc(VP.timeAgo(c.created_at)) + '</span></div>' +
        '<p style="font-size:12.5px;color:var(--muted);margin-bottom:8px">' + esc(c.description || '') + '</p>' +
        '<p style="font-size:12px;color:var(--muted-2);margin-bottom:10px">' + esc(c.url || '') + '</p>' +
        '<div class="adm-acts" style="justify-content:flex-start">' +
          '<button class="btn purple sm" data-action="review" data-id="' + esc(c.id) + '" data-status="approved">승인</button>' +
          '<button class="btn danger sm" data-action="reviewReject" data-id="' + esc(c.id) + '">반려</button>' +
        '</div>' +
        (state.rejectFor === c.id ? '<div class="reject-box"><input id="rejectInput" value="' + esc(state.rejectText) + '" placeholder="반려 사유 (선택)">' +
          '<button class="btn ghost sm" data-action="reviewRejectGo" data-id="' + esc(c.id) + '">반려하기</button></div>' : '') +
      '</div>';
    }).join('');
  }

  function renderDevelopers() {
    var reg = state.reg;
    if (!reg) return '<div class="empty"><strong>불러오지 못했어요</strong></div>';
    var names = Object.keys(reg.developers || {});
    if (!names.length) return '<div class="empty"><strong>개발자가 없어요</strong></div>';
    return names.map(function (name) {
      var d = reg.developers[name] || {};
      var apps = (reg.apps || []).filter(function (a) { return a.developer === name; });
      return '<div class="vp-sec">' +
        '<div class="vp-sec-head"><h2>' + esc(name) + '</h2><span class="meta">앱 ' + apps.length + '개 · ' + esc(VP.tone(d.tone).label) + '</span></div>' +
        '<div class="editor" style="border-top:0;border-radius:16px">' +
          '<div class="grid2">' +
            '<div class="field"><label>한 줄 소개</label><input type="text" id="a-tag-' + esc(name) + '" value="' + esc(d.tagline || '') + '"></div>' +
            '<div class="field"><label>톤</label><select id="a-tone-' + esc(name) + '">' +
              Object.keys(VP.tones).map(function (k) {
                return '<option value="' + k + '"' + (d.tone === k ? ' selected' : '') + '>' + esc(VP.tones[k].label) + '</option>';
              }).join('') + '</select></div>' +
          '</div>' +
          '<div class="foot"><button class="btn purple" data-action="saveDev" data-name="' + esc(name) + '">저장</button></div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderLog() {
    var reg = state.reg || { log: [] };
    var items = (reg.log || []).slice(0, 40);
    if (!items.length) return '<div class="empty"><strong>기록이 없어요</strong></div>';
    return '<div class="log-list">' + items.map(function (l) {
      return '<div class="log-row"><span class="when">' + esc(VP.timeAgo(l.at)) + '</span>' +
        '<span class="what">' + (l.target ? '<b>' + esc(l.target) + '</b> · ' : '') + esc(l.note || l.kind) +
        (l.who ? ' <span style="color:var(--muted-2)">· ' + esc(l.who) + '</span>' : '') + '</span></div>';
    }).join('') + '</div>';
  }

  function counts() {
    var reg = state.reg || { apps: [], builds: [] };
    return {
      apps: reg.apps.length,
      published: reg.apps.filter(function (a) { return a.status === 'published'; }).length,
      pending: reg.apps.filter(function (a) { return a.status === 'pending'; }).length,
      hidden: reg.apps.filter(function (a) { return a.status === 'hidden'; }).length,
      builds: (reg.builds || []).length,
      community: state.community ? state.community.length : 0
    };
  }

  var TABS = [
    { id: 'apps', label: '앱 검토' },
    { id: 'community', label: '커뮤니티 신청' },
    { id: 'developers', label: '개발자' },
    { id: 'log', label: '기록' }
  ];

  function render() {
    var c = counts();
    var rel = (state.catalog && state.catalog.storeRelease) || {};
    var head = '<div class="vp-head"><h1>관리자 콘솔</h1>' +
      '<p>' + esc(state.account.email) + ' · 이 주소는 어디에도 링크되어 있지 않습니다.</p></div>' +
      '<div class="adm-grid">' +
        '<div class="tile"><div class="k">검토 대기</div><div class="v">' + num(c.pending) + '</div><div class="s">' + num(c.community) + '건 커뮤니티</div></div>' +
        '<div class="tile"><div class="k">게시 중</div><div class="v">' + num(c.published) + '</div></div>' +
        '<div class="tile"><div class="k">비공개</div><div class="v">' + num(c.hidden) + '</div></div>' +
        '<div class="tile"><div class="k">스토어 릴리스</div><div class="v" style="font-size:22px">v' + esc(rel.versionName || '-') + '</div>' +
          '<div class="s">' + esc(rel.versionCode ? 'code ' + rel.versionCode : '') + '</div></div>' +
      '</div>' +
      '<p class="adm-note">빌드 요청 ' + num(c.builds) + '건 · 레지스트리 ' +
        (state.regAt ? esc(VP.timeAgo(state.regAt)) + ' 저장' : '저장 전') +
        (state.catalog ? ' · 카탈로그 앱 ' + state.catalog.apps.length + '개' : '') + '</p>' +
      '<nav class="vp-rail" style="flex-direction:row;position:static;border-bottom:1px solid var(--line-2);margin-bottom:20px">' +
        TABS.map(function (t) {
          return '<button data-action="tab" data-tab="' + t.id + '"' + (state.tab === t.id ? ' class="on"' : '') + '>' + t.label + '</button>';
        }).join('') +
      '</nav>';

    var body;
    if (state.tab === 'community') body = renderCommunity();
    else if (state.tab === 'developers') body = renderDevelopers();
    else if (state.tab === 'log') body = renderLog();
    else body = renderApps();

    mainEl.innerHTML = '<div class="vp-shell">' + head + '<div class="vp-body">' + body + '</div></div>';
  }

  /* ------------------------------------------------------------------ */

  async function setStatus(id, status) {
    var app = state.reg.apps.filter(function (x) { return x.id === id; })[0];
    if (!app) return;
    var before = app.status;
    app.status = status;
    app.updatedAt = new Date().toISOString().slice(0, 10);
    var ok = await save((status === 'published' ? '게시' : status === 'hidden' ? '비공개' : '검토 대기') +
      (before ? ' (' + before + ' → ' + status + ')' : ''), app.name);
    if (ok) toast(app.name + ' · ' + (status === 'published' ? '게시했어요' : status === 'hidden' ? '비공개로 돌렸어요' : '검토 대기로 돌렸어요'));
    render();
  }

  async function deleteApp(id) {
    if (state.confirmDelete !== id) {
      state.confirmDelete = id;
      render();
      toast('한 번 더 누르면 삭제해요');
      return;
    }
    state.confirmDelete = '';
    var app = state.reg.apps.filter(function (x) { return x.id === id; })[0];
    state.reg.apps = state.reg.apps.filter(function (x) { return x.id !== id; });
    var ok = await save('삭제', app ? app.name : id);
    if (ok) toast('삭제했어요');
    render();
  }

  async function review(id, status, reason) {
    try {
      await window.LemonCloud.adminReviewCommunityApp(id, status, reason || '');
      state.community = (state.community || []).filter(function (x) { return x.id !== id; });
      state.rejectFor = '';
      state.rejectText = '';
      toast(status === 'approved' ? '승인했어요' : '반려했어요');
      render();
    } catch (e) {
      toast('처리하지 못했어요');
    }
  }

  async function saveDev(name) {
    var d = state.reg.developers[name] || {};
    var tagEl = document.getElementById('a-tag-' + name);
    var toneEl = document.getElementById('a-tone-' + name);
    d.tagline = tagEl ? tagEl.value.trim() : d.tagline;
    d.tone = toneEl ? toneEl.value : d.tone;
    state.reg.developers[name] = d;
    var ok = await save('개발자 페이지 톤·소개 수정', name);
    if (ok) toast(name + ' 페이지를 저장했어요');
    render();
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id') || '';
    if (action === 'tab') { state.tab = el.getAttribute('data-tab'); state.confirmDelete = ''; render(); return; }
    if (action === 'setStatus') { setStatus(id, el.getAttribute('data-status')); return; }
    if (action === 'deleteApp') { deleteApp(id); return; }
    if (action === 'review') { review(id, 'approved'); return; }
    if (action === 'reviewReject') {
      var box = document.getElementById('rejectInput');
      if (state.rejectFor === id) {
        state.rejectFor = '';
        state.rejectText = box ? box.value : '';
      } else {
        state.rejectFor = id;
        state.rejectText = '';
      }
      render();
      return;
    }
    if (action === 'reviewRejectGo') {
      var input = document.getElementById('rejectInput');
      review(id, 'rejected', input ? input.value.trim() : '');
      return;
    }
    if (action === 'saveDev') { saveDev(el.getAttribute('data-name')); return; }
  });

  boot();
})();
