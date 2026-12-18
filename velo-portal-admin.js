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
    rejectText: '',
    notices: null,
    noticesError: '',
    noticeEditing: '',
    noticeConfirmDelete: '',
    noticeBusy: false
  };

  var mainEl = document.getElementById('admMain');
  var topEl = document.getElementById('topRight');
  var toastEl = document.getElementById('vpToast');
  var toastTimer = null;

  /* Velo Flow — uniform 1.75px line icons */
  var ICONS = {
    apps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M4 10h16M10 10v10"/></svg>',
    community: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0"/><path d="M16.2 5.7a3 3 0 0 1 0 5.6M17.8 13.8a5.6 5.6 0 0 1 3.4 5.7"/></svg>',
    developers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3 1.9"/></svg>',
    notices: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a1.4 1.4 0 0 0 1.4 1.4H8l5 3.6V5L8 8.6H5.4A1.4 1.4 0 0 0 4 10z"/><path d="M16.4 8.6a4.6 4.6 0 0 1 0 6.8"/><path d="M19 6.2a8 8 0 0 1 0 11.6"/></svg>'
  };
  function ic(name) { return ICONS[name] || (window.VP && VP.ic ? VP.ic(name) : ''); }
  function emptyHTML(iconName, title, body) {
    return '<div class="empty"><span class="empty-ic" aria-hidden="true">' + ic(iconName || 'inbox') + '</span>' +
      '<div><strong>' + esc(title) + '</strong>' + (body ? '<p>' + esc(body) + '</p>' : '') + '</div></div>';
  }

  /* Velo Flow — Water Flow (640ms) continuity between renders */
  var FLOW_EASE = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
  var FLOW_MS = 200;
  function reducedMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function flowNodes() {
    var out = [];
    Array.prototype.forEach.call(mainEl.querySelectorAll('.adm-grid .tile'), function (el, i) { out.push({ key: 't:' + i, el: el }); });
    Array.prototype.forEach.call(mainEl.querySelectorAll('.vp-body > .vp-sec, .vp-body > .empty, .vp-body > table'), function (el, i) { out.push({ key: 'b:' + i, el: el }); });
    return out;
  }
  function snapFlow() {
    var map = {};
    flowNodes().forEach(function (n) { map[n.key] = n.el.getBoundingClientRect(); });
    return map;
  }
  function playFlow(prev) {
    if (!prev || reducedMotion()) return;
    flowNodes().forEach(function (n) {
      var a = prev[n.key]; if (!a) return;
      var b = n.el.getBoundingClientRect();
      var dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      try {
        n.el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }],
          { duration: FLOW_MS, easing: FLOW_EASE });
      } catch (e) { /* ignore */ }
    });
  }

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
        '<a class="btn primary" href="' + VP.loginUrl('velo-portal-admin.html') + '">' + ic('login') + '로그인</a>', 'key');
      return;
    }
    state.admin = await VP.isAdmin();
    if (!state.admin) {
      topEl.innerHTML = '<span class="vp-who"><span class="avatar">' + esc(VP.initials(state.account.name)) + '</span></span>';
      mainEl.innerHTML = card('이 화면은 열 수 없어요', '이 계정에는 관리자 권한이 없습니다.', '', 'shield');
      return;
    }
    topEl.innerHTML = '<span class="vp-role">' + ic('shield') + '관리자</span>' +
      '<span class="vp-who"><span class="avatar">' + esc(VP.initials(state.account.name)) + '</span>' +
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
    try {
      state.notices = (window.LemonCloud && window.LemonCloud.getPortalNotices)
        ? await window.LemonCloud.getPortalNotices()
        : [];
      state.noticesError = '';
    } catch (e) {
      state.notices = null;
      state.noticesError = '공지·알림을 불러오지 못했어요.';
    }
  }

  function card(title, body, action, iconName) {
    return '<div class="center-card"><span class="center-ic" aria-hidden="true">' + ic(iconName || 'inbox') + '</span>' +
      '<h1>' + esc(title) + '</h1><p>' + esc(body) + '</p>' +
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
    var icn = s === 'published' ? 'checkCircle' : (s === 'pending' ? 'clock' : 'eyeOff');
    var label = s === 'published' ? '게시 중' : (s === 'pending' ? '검토 대기' : (s === 'hidden' ? '비공개' : s));
    return '<span class="chip ' + cls + '">' + ic(icn) + esc(label) + '</span>';
  }

  function iconSrc(a) {
    if (a && a.icon) return VP.absolute(a.icon);
    return 'velo-store/icons/velo-store.png';
  }

  function renderApps() {
    var reg = state.reg;
    if (!reg) return emptyHTML('inbox', '내 앱 목록을 불러오지 못했어요', '잠시 뒤 새로고침해 주세요.');
    var rows = reg.apps.slice().sort(function (x, y) {
      var rank = { pending: 0, published: 1, hidden: 2 };
      return (rank[x.status] || 0) - (rank[y.status] || 0) || String(x.name).localeCompare(String(y.name), 'ko');
    });
    if (!rows.length) return emptyHTML('package', '등록된 앱이 없어요', '포털의 앱 탭에서 먼저 등록해 주세요.');
    return '<table class="table responsive"><thead><tr>' +
      '<th><span class="th-lbl">' + ic('package') + '앱</span></th>' +
      '<th><span class="th-lbl">' + ic('checkCircle') + '상태</span></th>' +
      '<th class="hide-sm"><span class="th-lbl">' + ic('tag') + '버전</span></th>' +
      '<th><span class="th-lbl">' + ic('sliders') + '검토</span></th></tr></thead><tbody>' +
      rows.map(function (a) {
        return '<tr><td><span class="app-cell"><img src="' + esc(iconSrc(a)) + '" alt="">' +
          '<span><span class="nm">' + esc(a.name) + '</span><span class="sb">' + esc(a.developer) + ' · ' + esc(a.packageName || '웹') + '</span></span></span></td>' +
          '<td>' + statusChip(a.status) + '</td>' +
          '<td class="hide-sm">' + (a.versionName ? 'v' + esc(a.versionName) : '-') + '</td>' +
          '<td class="adm-acts-cell"><div class="adm-acts">' +
            (a.status !== 'published' ? '<button class="btn purple sm" data-action="setStatus" data-id="' + esc(a.id) + '" data-status="published">' + ic('check') + '게시</button>' : '') +
            (a.status !== 'hidden' ? '<button class="btn ghost sm" data-action="setStatus" data-id="' + esc(a.id) + '" data-status="hidden">' + ic('eyeOff') + '비공개</button>' : '') +
            (a.status !== 'pending' ? '<button class="btn line sm" data-action="setStatus" data-id="' + esc(a.id) + '" data-status="pending">' + ic('clock') + '검토 대기</button>' : '') +
            '<button class="btn danger sm" data-action="deleteApp" data-id="' + esc(a.id) + '">' + ic('trash') +
              (state.confirmDelete === a.id ? '정말 삭제' : '삭제') + '</button>' +
          '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function renderCommunity() {
    if (state.communityError) {
      return emptyHTML('inbox', state.communityError, 'Soft Hub의 community_apps 표를 읽지 못했습니다.');
    }
    if (!state.community) return emptyHTML('inbox', '불러오는 중이에요', '');
    if (!state.community.length) return emptyHTML('inbox', '검토할 신청이 없어요', 'Soft Hub 발견 탭에 새 도구가 올라오면 여기에 표시됩니다.');
    return state.community.map(function (c) {
      return '<div class="vp-sec" style="margin-bottom:18px">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('community') + '</span>' + esc(c.name) + '</h2><span class="meta"><span class="meta-i">' + ic('developers') + esc(c.author_name || '') + '</span> · <span class="meta-i">' + ic('clock') + esc(VP.timeAgo(c.created_at)) + '</span></span></div>' +
        '<p style="font-size:12.5px;color:var(--muted);margin-bottom:8px">' + esc(c.description || '') + '</p>' +
        '<p style="font-size:12px;color:var(--muted-2);margin-bottom:10px;display:flex;align-items:center;gap:5px"><span class="url-i">' + ic('link') + esc(c.url || '') + '</span></p>' +
        '<div class="adm-acts" style="justify-content:flex-start">' +
          '<button class="btn purple sm" data-action="review" data-id="' + esc(c.id) + '" data-status="approved">' + ic('check') + '승인</button>' +
          '<button class="btn danger sm" data-action="reviewReject" data-id="' + esc(c.id) + '">' + ic('close') + '반려</button>' +
        '</div>' +
        (state.rejectFor === c.id ? '<div class="reject-box"><input id="rejectInput" value="' + esc(state.rejectText) + '" placeholder="반려 사유 (선택)">' +
          '<button class="btn ghost sm" data-action="reviewRejectGo" data-id="' + esc(c.id) + '">' + ic('send') + '반려하기</button></div>' : '') +
      '</div>';
    }).join('');
  }

  function renderDevelopers() {
    var reg = state.reg;
    if (!reg) return emptyHTML('inbox', '불러오지 못했어요', '');
    var names = Object.keys(reg.developers || {});
    if (!names.length) return emptyHTML('developers', '개발자가 없어요', '');
    return names.map(function (name) {
      var d = reg.developers[name] || {};
      var apps = (reg.apps || []).filter(function (a) { return a.developer === name; });
      return '<div class="vp-sec">' +
        '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('developers') + '</span>' + esc(name) + '</h2><span class="meta"><span class="meta-i">' + ic('package') + '앱 ' + apps.length + '개</span> · <span class="meta-i">' + ic('palette') + esc(VP.tone(d.tone).label) + '</span></span></div>' +
        '<div class="editor" style="border-top:0;border-radius:16px">' +
          '<div class="grid2">' +
            '<div class="field"><label for="a-tag-' + esc(name) + '">' + ic('quote') + '한 줄 소개</label><input type="text" id="a-tag-' + esc(name) + '" value="' + esc(d.tagline || '') + '"></div>' +
            '<div class="field"><label for="a-tone-' + esc(name) + '">' + ic('palette') + '톤</label><select id="a-tone-' + esc(name) + '">' +
              Object.keys(VP.tones).map(function (k) {
                return '<option value="' + k + '"' + (d.tone === k ? ' selected' : '') + '>' + esc(VP.tones[k].label) + '</option>';
              }).join('') + '</select></div>' +
          '</div>' +
          '<div class="foot"><button class="btn purple" data-action="saveDev" data-name="' + esc(name) + '">' + ic('check') + '저장</button></div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderLog() {
    var reg = state.reg || { log: [] };
    var items = (reg.log || []).slice(0, 40);
    var head = '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('log') + '</span>변경 기록</h2><span class="meta">최대 40건</span></div>';
    if (!items.length) return head + emptyHTML('history', '기록이 없어요', '');
    return head + '<div class="log-list">' + items.map(function (l) {
      var lk = l.kind === 'admin' ? 'shield' : (l.kind === 'save' ? 'pencil' : 'history');
      return '<div class="log-row"><span class="log-ic" aria-hidden="true">' + ic(lk) + '</span><span class="when">' + esc(VP.timeAgo(l.at)) + '</span>' +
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
    { id: 'notices', label: '공지·알림' },
    { id: 'developers', label: '개발자' },
    { id: 'log', label: '기록' }
  ];

  /* ---------------- 공지사항 · 알림 (site_config.portal_notices) ----------------
     Soft Hub Supabase 의 site_config 행 portal_notices { items: [...] } 를 그대로 쓴다.
     쓰기 권한은 RLS is_site_admin(). 유형 tag: notice(공지사항) · alert(알림) · maintenance(점검),
     대상 target: 'all' 또는 앱 id, visible: 노출 여부. */
  var NOTICE_TYPES = [
    { id: 'notice', label: '공지사항', ic: 'megaphone' },
    { id: 'alert', label: '알림', ic: 'bell' },
    { id: 'maintenance', label: '점검', ic: 'wrench' }
  ];

  function noticeTypeLabel(tag) {
    if (tag === 'maintenance') return '점검';
    if (tag === 'alert') return '알림';
    if (tag === 'update') return '업데이트';
    if (tag === 'event') return '이벤트';
    return '공지사항';
  }

  function noticeTargetLabel(target) {
    if (!target || target === 'all') return '전체';
    var apps = (state.reg && state.reg.apps) || [];
    var hit = apps.filter(function (a) { return a.id === target; })[0];
    return hit ? (hit.name + ' 앱') : target;
  }

  function noticeErrorText(e) {
    var m = String((e && e.message) || (e && e.error_description) || e || '');
    if (/admin-login-required|JWT|401/i.test(m)) return '관리자 계정으로 로그인해야 저장할 수 있어요.';
    if (/permission|policy|42501|403/i.test(m)) return '이 계정에는 공지를 저장할 권한이 없어요.';
    if (/cloud-not-configured/i.test(m)) return 'Soft Hub 클라우드가 연결되지 않았어요.';
    return '저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
  }

  function renderNotices() {
    var items = state.notices;
    var editing = state.noticeEditing;
    var editItem = (editing && items) ? items.filter(function (n) { return n.id === editing; })[0] : null;
    var d = editItem || { tag: 'notice', target: 'all', visible: true, title: '', body: '' };
    var apps = ((state.reg && state.reg.apps) || []).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ko'); });
    var activeType = ['notice', 'alert', 'maintenance'].indexOf(d.tag) >= 0 ? d.tag : 'notice';
    var form = '<div class="vp-sec">' +
      '<div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('notices') + '</span>' + (editing ? '공지 수정' : '새 공지·알림') + '</h2><span class="meta">site_config · portal_notices · is_site_admin()</span></div>' +
      '<div class="notice-form">' +
        '<div class="notice-types" role="group" aria-label="유형">' + NOTICE_TYPES.map(function (t) {
          var on = activeType === t.id;
          return '<button type="button" class="ntype' + (on ? ' on' : '') + '" data-action="ntype" data-v="' + t.id + '" aria-pressed="' + on + '">' + ic(t.ic) + t.label + '</button>';
        }).join('') + '</div>' +
        '<div class="grid2">' +
          '<div class="field"><label for="n-title">' + ic('pencil') + '제목</label><input type="text" id="n-title" maxlength="120" placeholder="예: Velo Store v1.0.7 업데이트 안내" value="' + esc(d.title || '') + '"></div>' +
          '<div class="field"><label for="n-target">' + ic('send') + '대상</label><select id="n-target"><option value="all"' + (!d.target || d.target === 'all' ? ' selected' : '') + '>전체</option>' +
            apps.map(function (a) { return '<option value="' + esc(a.id) + '"' + (d.target === a.id ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="field full"><label for="n-body">' + ic('note') + '내용</label><textarea id="n-body" maxlength="4000" placeholder="공지 내용을 적어 주세요.">' + esc(d.body || '') + '</textarea></div>' +
        '</div>' +
        '<div class="foot">' +
          '<label class="switch"><input type="checkbox" id="n-visible"' + (d.visible !== false ? ' checked' : '') + '>' + ic('eye') + '노출</label>' +
          '<button type="button" class="btn primary" data-action="noticeSave"' + (state.noticeBusy ? ' disabled' : '') + '>' + ic(editing ? 'check' : 'plus') + (editing ? '수정 저장' : '등록') + '</button>' +
          (editing ? '<button type="button" class="btn ghost" data-action="noticeCancel">' + ic('close') + '취소</button>' : '') +
          '<span class="hint">' + (state.noticeBusy ? '저장하는 중…' : '숨김은 포털 소식에 보이지 않아요') + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';

    var list;
    if (state.noticesError) list = emptyHTML('inbox', state.noticesError, '잠시 뒤 새로고침해 주세요.');
    else if (!items) list = emptyHTML('inbox', '불러오는 중이에요', '');
    else if (!items.length) list = emptyHTML('notices', '아직 공지·알림이 없어요', '위에서 첫 공지를 등록해 보세요.');
    else list = '<div class="cards">' + items.map(function (n) {
      var tag = ['notice', 'alert', 'maintenance'].indexOf(n.tag) >= 0 ? n.tag : 'notice';
      var vis = n.visible !== false;
      var confirming = state.noticeConfirmDelete === n.id;
      var tic = tag === 'maintenance' ? 'wrench' : (tag === 'alert' ? 'bell' : 'megaphone');
      return '<article class="app-card notice-card" data-nid="' + esc(n.id) + '">' +
        '<div class="top"><div class="body">' +
          '<div class="name">' + esc(n.title) +
            '<span class="chip ' + (tag === 'notice' ? 'pub' : tag === 'maintenance' ? 'wait' : 'src') + '">' + ic(tic) + esc(noticeTypeLabel(n.tag)) + '</span>' +
            '<span class="chip src">' + ic('package') + esc(noticeTargetLabel(n.target)) + '</span>' +
            '<span class="chip ' + (vis ? 'pub' : 'hide') + '">' + ic(vis ? 'eye' : 'eyeOff') + (vis ? '노출 중' : '숨김') + '</span>' +
          '</div>' +
          (n.body ? '<div class="nbody">' + esc(n.body).replace(/\n/g, '<br>') + '</div>' : '') +
          '<div class="sub">' + esc(VP.dateLabel(n.at) || '') + ' · ' + esc(VP.timeAgo(n.at)) + (n.updatedAt ? ' · 수정 ' + esc(VP.timeAgo(n.updatedAt)) : '') + '</div>' +
        '</div>' +
        '<div class="acts">' +
          '<button class="btn ghost sm" data-action="noticeEdit" data-id="' + esc(n.id) + '">' + ic('pencil') + '편집</button>' +
          '<button class="btn line sm" data-action="noticeToggle" data-id="' + esc(n.id) + '">' + ic(vis ? 'eyeOff' : 'eye') + (vis ? '숨기기' : '노출') + '</button>' +
          '<button class="btn danger sm" data-action="noticeDelete" data-id="' + esc(n.id) + '">' + ic('trash') + (confirming ? '정말 삭제' : '삭제') + '</button>' +
        '</div></div>' +
      '</article>';
    }).join('') + '</div>';
    return form + '<div class="vp-sec"><div class="vp-sec-head"><h2><span class="sec-ic" aria-hidden="true">' + ic('bell') + '</span>공지사항 · 알림 목록</h2><span class="meta">' + (items ? items.length + '건' : '') + '</span></div>' + list + '</div>';
  }

  async function saveNotice() {
    if (!state.admin) { toast('관리자 권한이 필요해요'); return; }
    if (state.noticeBusy) return;
    if (!(window.LemonCloud && window.LemonCloud.savePortalNotices)) { toast('공지 저장 기능을 사용할 수 없어요'); return; }
    var titleEl = document.getElementById('n-title'), bodyEl = document.getElementById('n-body'), targetEl = document.getElementById('n-target'), visEl = document.getElementById('n-visible');
    var title = String((titleEl && titleEl.value) || '').trim().slice(0, 120);
    var body = String((bodyEl && bodyEl.value) || '').trim().slice(0, 4000);
    if (!title) { toast('제목을 넣어 주세요'); if (titleEl) titleEl.focus(); return; }
    var tagBtn = document.querySelector('.ntype.on');
    var tag = tagBtn ? tagBtn.getAttribute('data-v') : 'notice';
    var target = (targetEl && targetEl.value) || 'all';
    var visible = !visEl || !!visEl.checked;
    var now = new Date().toISOString();
    var list = (state.notices || []).slice();
    var editing = state.noticeEditing;
    if (editing) {
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === editing) { idx = i; break; }
      if (idx >= 0) list[idx] = Object.assign({}, list[idx], { title: title, body: body, tag: tag, target: target, visible: visible, updatedAt: now });
      else { list.unshift({ id: editing, title: title, tag: tag, body: body, at: now, target: target, visible: visible }); }
    } else {
      list.unshift({ id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: title, tag: tag, body: body, at: now, target: target, visible: visible });
    }
    state.noticeBusy = true;
    render();
    try {
      var saved = await window.LemonCloud.savePortalNotices(list);
      state.notices = Array.isArray(saved) ? saved : list;
      state.noticeEditing = '';
      state.noticeBusy = false;
      state.noticesError = '';
      render();
      toast(editing ? '공지를 수정했어요' : (visible ? '공지를 등록했어요' : '숨김 상태로 등록했어요'));
    } catch (e) {
      state.noticeBusy = false;
      render();
      toast(noticeErrorText(e));
    }
  }

  async function toggleNotice(id) {
    var cur = (state.notices || []).filter(function (n) { return n.id === id; })[0];
    if (!cur) return;
    var nextVis = !(cur.visible !== false);
    var list = (state.notices || []).map(function (n) {
      return n.id === id ? Object.assign({}, n, { visible: nextVis, updatedAt: new Date().toISOString() }) : n;
    });
    try {
      var saved = await window.LemonCloud.savePortalNotices(list);
      state.notices = Array.isArray(saved) ? saved : list;
      render();
      toast(nextVis ? '노출로 바꿨어요' : '숨김으로 바꿨어요');
    } catch (e) { toast(noticeErrorText(e)); }
  }

  async function deleteNotice(id) {
    if (state.noticeConfirmDelete !== id) { state.noticeConfirmDelete = id; render(); toast('한 번 더 누르면 삭제해요'); return; }
    state.noticeConfirmDelete = '';
    var list = (state.notices || []).filter(function (n) { return n.id !== id; });
    try {
      var saved = await window.LemonCloud.savePortalNotices(list);
      state.notices = Array.isArray(saved) ? saved : list;
      if (state.noticeEditing === id) state.noticeEditing = '';
      render();
      toast('삭제했어요');
    } catch (e) { toast(noticeErrorText(e)); }
  }

  function render() {
    var prev = snapFlow();
    var c = counts();
    var rel = (state.catalog && state.catalog.storeRelease) || {};
    var head = '<div class="vp-head"><p class="vp-eyebrow">' + ic('shield') + '<span>VELO DEVELOPER PORTAL · ADMIN CONSOLE</span></p><h1>관리자 콘솔</h1>' +
      '<p>' + esc(state.account.email) + ' · 이 주소는 어디에도 링크되어 있지 않습니다.</p></div>' +
      '<div class="adm-grid">' +
        '<div class="tile"><div class="tile-head"><span class="tile-ic" aria-hidden="true">' + ic('clock') + '</span><div class="k">검토 대기</div></div><div class="v">' + num(c.pending) + '</div><div class="s">' + num(c.community) + '건 커뮤니티</div></div>' +
        '<div class="tile"><div class="tile-head"><span class="tile-ic" aria-hidden="true">' + ic('checkCircle') + '</span><div class="k">게시 중</div></div><div class="v">' + num(c.published) + '</div></div>' +
        '<div class="tile"><div class="tile-head"><span class="tile-ic" aria-hidden="true">' + ic('eyeOff') + '</span><div class="k">비공개</div></div><div class="v">' + num(c.hidden) + '</div></div>' +
        '<div class="tile"><div class="tile-head"><span class="tile-ic" aria-hidden="true">' + ic('tag') + '</span><div class="k">스토어 릴리스</div></div><div class="v" style="font-size:22px">v' + esc(rel.versionName || '-') + '</div>' +
          '<div class="s">' + esc(rel.versionCode ? 'code ' + rel.versionCode : '') + '</div></div>' +
      '</div>' +
      '<p class="adm-note"><span class="an">' + ic('rocket') + '빌드 요청 ' + num(c.builds) + '건</span><span class="an">' + ic('history') + '레지스트리 ' +
        (state.regAt ? esc(VP.timeAgo(state.regAt)) + ' 저장' : '저장 전') + '</span>' +
        (state.catalog ? '<span class="an">' + ic('globe') + '카탈로그 앱 ' + state.catalog.apps.length + '개</span>' : '') + '</p>' +
      '<nav class="vp-rail" style="flex-direction:row;position:static;overflow-x:auto;border-bottom:1px solid var(--line-2);margin-bottom:20px;padding-bottom:8px">' +
        TABS.map(function (t) {
          var n = t.id === 'apps' ? c.pending : (t.id === 'community' ? c.community : (t.id === 'notices' ? (state.notices ? state.notices.length : 0) : 0));
          return '<button data-action="tab" data-tab="' + t.id + '"' + (state.tab === t.id ? ' class="on"' : '') + '>' +
            '<span class="ic" aria-hidden="true">' + ic(t.id) + '</span>' + t.label +
            (n ? '<span class="n">' + n + '</span>' : '') + '</button>';
        }).join('') +
      '</nav>';

    var body;
    if (state.tab === 'community') body = renderCommunity();
    else if (state.tab === 'notices') body = renderNotices();
    else if (state.tab === 'developers') body = renderDevelopers();
    else if (state.tab === 'log') body = renderLog();
    else body = renderApps();

    mainEl.innerHTML = '<div class="vp-shell">' + head + '<div class="vp-body flow-in">' + body + '</div></div>';
    playFlow(prev);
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
    if (action === 'tab') { state.tab = el.getAttribute('data-tab'); state.confirmDelete = ''; state.noticeConfirmDelete = ''; render(); return; }
    if (action === 'ntype') {
      Array.prototype.forEach.call(document.querySelectorAll('.ntype'), function (b) {
        var on = b === el;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      return;
    }
    if (action === 'noticeSave') { saveNotice(); return; }
    if (action === 'noticeCancel') { state.noticeEditing = ''; render(); return; }
    if (action === 'noticeEdit') {
      state.noticeEditing = id; state.noticeConfirmDelete = '';
      render();
      var tEl = document.getElementById('n-title'); if (tEl) { try { tEl.focus(); } catch (e) {} }
      window.scrollTo(0, 0);
      return;
    }
    if (action === 'noticeToggle') { toggleNotice(id); return; }
    if (action === 'noticeDelete') { deleteNotice(id); return; }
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
