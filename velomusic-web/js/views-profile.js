/* 프로필 — who the library belongs to: the picker's route, and the editor. */
(function () {
  const U = window.U;
  const Views = window.Views = window.Views || {};

  // #/profiles — the picker as a screen (a bookmark, or a link from elsewhere)
  Views.profiles = async function (el) {
    el.innerHTML = `<div class="page">
      <button class="linkbtn" data-act="back">${window.Icon('arrowLeft')}나</button>
      <h1 class="h1 mt12">프로필</h1>
      <div class="sub mt8">프로필마다 좋아요·기록·재생목록이 따로 쌓입니다.</div>
      <div class="mt20">${window.Profiles.list().map((p) => {
        const on = p.id === window.Profiles.activeId();
        return `<button class="prow" data-act="profile-pick" data-id="${U.attr(p.id)}" style="--pc:${U.attr(p.color || '#111111')}">
          ${window.Profiles.avatarHtml(p, 46)}
          <span class="prow-main"><span class="prow-name">${U.esc(p.name)}</span><span class="prow-sub">${U.esc(window.Profiles.accountLabel(p.id))}</span></span>
          ${on ? `<span class="prow-on">${window.Icon('check', 15)}지금</span>` : ''}
        </button>`;
      }).join('')}</div>
      <button class="btn ghost mt16" style="width:100%" data-act="profile-new">${window.Icon('plus')}새 프로필</button>
    </div>`;
    el.querySelectorAll('[data-act="profile-pick"]').forEach((b) => b.addEventListener('click', () => {
      window.Profiles.switchTo(b.dataset.id);
      U.toast('프로필을 바꿨습니다');
      window.App.go('#/me');
    }));
  };

  // #/profile/<id> — 이름 · 사진 · 샘플 컬러 · LK 계정
  Views.profile = async function (el, params) {
    const P = window.Profiles;
    const id = (params && params.id) || P.activeId();
    const prof = P.get(id);
    if (!prof) { el.innerHTML = `<div class="page">${UI.empty('user', '프로필을 찾지 못했습니다', '설정에서 프로필을 확인해 주세요.')}</div>`; return; }

    const draft = { name: prof.name, color: prof.color, avatarDataUrl: prof.avatarDataUrl || null };
    const isActive = id === P.activeId();
    const account = P.accountOf(id);

    const renderAvatar = () => {
      const box = el.querySelector('#p-avatar');
      if (!box) return;
      box.innerHTML = P.avatarHtml({ ...prof, ...draft }, 96);
      box.style.setProperty('--pc', draft.color);
    };

    const swatches = () => P.colors.map(([hex, name]) => `
      <button class="swatch${String(draft.color).toUpperCase() === hex.toUpperCase() ? ' on' : ''}" data-color="${hex}" role="radio" aria-checked="${String(draft.color).toUpperCase() === hex.toUpperCase()}" aria-label="${name}" title="${name}" style="--sw:${hex}"><i></i></button>`).join('');

    el.innerHTML = `<div class="page">
      <button class="linkbtn" data-act="back">${window.Icon('arrowLeft')}설정</button>
      <h1 class="h1 mt12">프로필</h1>
      <div class="sub mt8">${isActive ? '지금 듣고 있는 프로필입니다.' : '저장하면 이 프로필로 바뀌지 않고, 목록의 이름과 사진만 바뀝니다.'}</div>

      <section class="sec" style="margin-top:24px">
        <div class="pedit-head">
          <div class="pedit-av" id="p-avatar" aria-hidden="true"></div>
          <div class="pedit-av-acts">
            <button class="btn ghost sm" data-act="profile-pick-avatar">${window.Icon('image')}사진 바꾸기</button>
            <button class="btn ghost sm" data-act="profile-clear-avatar">사진 지우기</button>
            <div class="tiny mt8">정사각형으로 잘라 256px로 저장합니다.</div>
          </div>
          <input type="file" id="p-avatar-file" accept="image/*" hidden>
        </div>

        <div class="field mt20"><label>이름</label><input id="p-name" type="text" maxlength="24" value="${U.attr(draft.name)}" placeholder="예: 민중, 운동, 밤"></div>

        <div class="field"><label>샘플 컬러</label>
          <div class="swatches" role="radiogroup" aria-label="샘플 컬러">${swatches()}</div>
          <div class="hint" id="p-color-name">${U.esc(P.colorName(draft.color))}</div>
        </div>
      </section>

      <section class="sec">
        <div class="sec-head"><h2 class="h2">LK 계정</h2></div>
        <div class="ptile" style="padding:16px;display:block;cursor:default">
          <div style="display:flex;align-items:center;gap:12px">
            <span class="avatar" id="p-acct-av" style="background:${draft.color};color:#fff">${window.Icon('user', 16)}</span>
            <div style="flex:1;min-width:0">
              <div class="p-title">${account ? U.esc(account.email || 'LK 계정') : '연결되지 않음'}</div>
              <div class="p-sub">${account ? '이 프로필의 기록이 이 계정과 동기화됩니다' : '이 프로필은 이 브라우저에만 저장됩니다'}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
            ${account
              ? `<button class="btn ghost sm" data-act="sync-now">${window.Icon('sync')}지금 동기화</button>
                 <button class="btn ghost sm" data-act="profile-unlink">${window.Icon('logout')}연결 해제</button>
                 <button class="btn ghost sm" data-act="profile-relogin">다른 계정으로 로그인</button>`
              : `<button class="btn sm" data-act="profile-login">${window.Icon('user')}LK 계정 연결</button>`}
          </div>
          <div class="section-note">같은 LK 계정을 여러 프로필에 연결해도 좋습니다. 프로필마다 자기 기록만 오가고, 프로필마다 다른 계정을 써도 됩니다.</div>
        </div>
      </section>

      <div class="pedit-save">
        <button class="btn" style="width:100%" data-act="profile-save">저장</button>
        ${P.list().length > 1 && !isActive ? `<button class="btn ghost" style="width:100%;color:var(--danger);margin-top:10px" data-act="profile-remove">이 프로필 삭제</button>` : ''}
      </div>
    </div>`;

    renderAvatar();

    const nameInput = el.querySelector('#p-name');
    nameInput.addEventListener('input', () => { draft.name = nameInput.value; });

    el.querySelectorAll('[data-color]').forEach((b) => b.addEventListener('click', () => {
      draft.color = b.dataset.color;
      el.querySelectorAll('[data-color]').forEach((x) => {
        const on = x.dataset.color.toUpperCase() === draft.color.toUpperCase();
        x.classList.toggle('on', on);
        x.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      const label = el.querySelector('#p-color-name');
      if (label) label.textContent = P.colorName(draft.color);
      const acctAv = el.querySelector('#p-acct-av');
      if (acctAv) acctAv.style.background = draft.color;
      renderAvatar();
    }));

    const file = el.querySelector('#p-avatar-file');
    file.addEventListener('change', async () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (!/^image\//.test(f.type)) { U.toast('사진 파일을 골라 주세요'); return; }
      try {
        draft.avatarDataUrl = await P.resizeImage(f, 256);
        renderAvatar();
        U.toast('사진을 준비했습니다. 저장을 눌러 주세요');
      } catch (e) { U.toast(U.netErr(e)); }
    });

    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'profile-clear-avatar') { draft.avatarDataUrl = null; renderAvatar(); }
      if (act === 'profile-unlink') {
        UI.confirm('LK 계정 연결 해제', '이 프로필의 기록은 이 브라우저에 남고, 계정과는 더 이상 오가지 않습니다.', '연결 해제', () => {
          window.Sync.signOut(id);
          U.toast('연결을 해제했습니다');
          window.App.render();
        });
      }
      if (act === 'profile-login' || act === 'profile-relogin') {
        if (act === 'profile-relogin') window.Sync.signOut(id);
        window.App.go('#/login?p=' + encodeURIComponent(id));
      }
      if (act === 'profile-remove') {
        UI.confirm('프로필 삭제', `‘${prof.name}’의 기록·재생목록·좋아요를 이 브라우저에서 지웁니다. 되돌릴 수 없습니다.`, '삭제', () => {
          P.remove(id);
          U.toast('프로필을 삭제했습니다');
          window.App.go('#/settings');
        });
      }
    });

    // the save button is a global action; this is what it runs
    el._profileSave = async () => {
      const name = String(draft.name || '').trim();
      if (!name) { U.toast('이름을 넣어 주세요'); return; }
      P.update(id, { name, color: draft.color, avatarDataUrl: draft.avatarDataUrl });
      U.toast('프로필을 저장했습니다');
      if (window.Store) window.Store.persist();
      if (window.Sync && window.Sync.session) window.Sync.syncNow();
      window.App.go('#/settings');
    };
  };
})();
