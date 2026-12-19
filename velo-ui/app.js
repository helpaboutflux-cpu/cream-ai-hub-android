/* ==========================================================================
   Velo UI — Velo Flow UI Kit (v1.0)
   바닐라 JS · 외부 라이브러리 0
   조작 전환 ~200ms · Water Flow 280–380ms · prefers-reduced-motion 지원
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reduce() { return reduceQuery.matches; }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ==================================================================
     Data · 32 animated icons
     ================================================================== */

  var ICONS = [
    { id: 'search', ko: '검색', en: 'Search', desc: '렌즈가 톡 커지고 손잡이가 28도 휘둘러집니다.', keys: 'search 돋보기 찾기',
      inner: '<circle class="a-pop" cx="11" cy="11" r="6.5"/><path class="a-arc" style="transform-box:view-box;transform-origin:15.8px 15.8px;--rot:28deg" d="M15.8 15.8L20 20"/>' },
    { id: 'heart', ko: '하트', en: 'Heart', desc: '하트 외곽이 탄성 있게 튀고 안쪽이 보라색으로 채워집니다.', keys: 'heart 좋아요 like 사랑',
      inner: '<path class="a-fill a-pop" fill="currentColor" d="M12 20s-7-4.4-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.6-7 10-7 10z"/>' },
    { id: 'playpause', ko: '재생 · 일시정지', en: 'Play / Pause', desc: '재생 삼각형이 사라지며 일시정지 두 막대로 모핑했다가 돌아옵니다.', keys: 'play pause 재생 일시정지 플레이 music',
      inner: '<path class="a-pp-play" d="M8 5.5v13l11-6.5z"/><path class="a-pp-bar" d="M9 5.5v13"/><path class="a-pp-bar" d="M15 5.5v13"/>' },
    { id: 'download', ko: '다운로드', en: 'Download', desc: '화살표가 아래로 흘러 내려가며 받침 위에 착지합니다.', keys: 'download 다운 저장 받기 arrow',
      inner: '<g class="a-drop"><path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/></g><path d="M4.5 19.5h15"/>' },
    { id: 'check', ko: '체크', en: 'Check', desc: '원이 먼저 그려지고 체크 표시가 따라 그려집니다.', keys: 'check 완료 확인 ok circle',
      inner: '<circle class="a-draw" pathLength="1" cx="12" cy="12" r="8.5"/><path class="a-draw a-delay" pathLength="1" d="M8 12.4l2.8 2.8L16.2 9.4"/>' },
    { id: 'bell', ko: '알림 종', en: 'Bell', desc: '종이 좌우로 14도씩 흔들리며 알림을 알립니다.', keys: 'bell 알림 종 notification alarm',
      inner: '<g class="a-swing" style="transform-origin:50% 12%"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></g>' },
    { id: 'settings', ko: '설정', en: 'Settings', desc: '기어 바깥 톱니가 360도 돌며 설정을 엽니다.', keys: 'settings 설정 기어 톱니 gear cog',
      inner: '<circle cx="12" cy="12" r="3.2"/><g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2L18 18M18 6l-1.8 1.8M7.8 16.2L6 18"/></g>' },
    { id: 'lock', ko: '자물쇠', en: 'Lock', desc: '고리가 살짝 들리며 열쇠 구멍이 맥동합니다.', keys: 'lock 자물쇠 잠금 보안 unlock',
      inner: '<rect x="5.5" y="11" width="13" height="9" rx="2"/><path class="a-shackle" style="transform-origin:50% 100%" d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/><circle class="a-pulse" cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>' },
    { id: 'refresh', ko: '새로고침', en: 'Refresh', desc: '원형 화살표가 한 바퀴 돌며 다시 불러옵니다.', keys: 'refresh 새로고침 다시 reload sync',
      inner: '<g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/></g>' },
    { id: 'music', ko: '음악', en: 'Music', desc: '음표 두 개가 함께 위아래로 통통 튑니다.', keys: 'music 음악 노래 note 노트',
      inner: '<g class="a-bounce-y"><path d="M9 17V6.5l9-2V15"/><circle cx="7" cy="17" r="2"/><circle cx="16" cy="15" r="2"/></g>' },
    { id: 'mappin', ko: '지도 핀', en: 'Map Pin', desc: '핀이 위에서 떨어져 목적지에 톡 내려앉습니다.', keys: 'map pin 지도 핀 위치 location place 장소',
      inner: '<g class="a-drop"><path d="M12 21s6.5-5.4 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.6 12 21 12 21z"/><circle class="a-pulse" cx="12" cy="10.5" r="2.3"/></g>' },
    { id: 'folder', ko: '폴더', en: 'Folder', desc: '폴더 뚜껑이 왼쪽 경첩을 축으로 열립니다.', keys: 'folder 폴더 파일 file',
      inner: '<path class="a-lid" style="transform-origin:0% 100%" d="M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v1"/><path d="M3.5 10h17v8a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/>' },
    { id: 'send', ko: '전송', en: 'Send', desc: '종이비행기가 오른쪽 위로 날아갔다가 돌아옵니다.', keys: 'send 전송 보내기 paper plane',
      inner: '<g class="a-fly"><path d="M20 4L3.8 10.6l6.2 2.6 2.6 6.2z"/><path d="M10 13.2L20 4"/></g>' },
    { id: 'share', ko: '공유', en: 'Share', desc: '세 노드가 차례로 튀고 잇는 선이 그려집니다.', keys: 'share 공유 node 공유하기',
      inner: '<circle class="a-pop" cx="17.5" cy="5.5" r="2.5"/><circle class="a-pop a-delay" cx="6.5" cy="12" r="2.5"/><circle class="a-pop a-delay2" cx="17.5" cy="18.5" r="2.5"/><path class="a-draw" pathLength="1" d="M8.7 10.8l6.6-3.9M8.7 13.2l6.6 3.9"/>' },
    { id: 'copy', ko: '복사', en: 'Copy', desc: '두 장이 살짝 어긋나며 복사본이 겹쳐집니다.', keys: 'copy 복사 duplicate',
      inner: '<rect class="a-shift" x="8.5" y="8.5" width="11" height="11" rx="2"/><path class="a-shift a-delay" d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>' },
    { id: 'filter', ko: '필터', en: 'Filter', desc: '깔때기가 볼록해지며 아래 선이 맥동합니다.', keys: 'filter 필터 정렬',
      inner: '<path class="a-pop" d="M4 5.5h16l-6.2 7.3v5.2l-3.6 1.6v-6.8z"/><path class="a-pulse a-delay" d="M9.5 14.5h5"/>' },
    { id: 'moon', ko: '다크모드', en: 'Moon', desc: '초승달이 -16도 기울고 별이 톡 튀어 오릅니다.', keys: 'moon 다크 dark mode 밤 초승달 테마',
      inner: '<path class="a-arc" style="--rot:-16deg" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path class="a-pop" d="M17 4.5v3M15.5 6h3"/>' },
    { id: 'star', ko: '별', en: 'Star', desc: '별이 72도 돌며 안쪽이 채워집니다.', keys: 'star 별 즐겨찾기 favorite',
      inner: '<g class="a-arc" style="--rot:72deg"><path class="a-fill" fill="currentColor" d="M12 3.6l2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.7l-5.2 2.8 1.2-5.8-4.4-4 5.9-.7z"/></g>' },
    { id: 'cart', ko: '장바구니', en: 'Cart', desc: '카트가 좌우로 흔들리고 바퀴가 톡 튑니다.', keys: 'cart 장바구니 쇼핑 bag 구매',
      inner: '<g class="a-bounce-x"><path d="M3.5 5h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h7.8a1.5 1.5 0 0 0 1.5-1.1L20 8.5H7"/><circle class="a-pop" cx="10" cy="19.5" r="1.4"/><circle class="a-pop a-delay" cx="17" cy="19.5" r="1.4"/></g>' },
    { id: 'link', ko: '링크', en: 'Link', desc: '두 고리가 차례로 그려지며 이어집니다.', keys: 'link 링크 연결 url 체인',
      inner: '<path class="a-draw" pathLength="1" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path class="a-draw a-delay" pathLength="1" d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>' },
    { id: 'mail', ko: '메일', en: 'Mail', desc: '봉투 뚜껑 선이 V자로 그려집니다.', keys: 'mail 메일 email 편지 봉투',
      inner: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path class="a-draw" pathLength="1" d="M4.2 7l7.8 6 7.8-6"/>' },
    { id: 'calendar', ko: '캘린더', en: 'Calendar', desc: '날짜 칸 하나가 톡 튀어 오르며 일정을 표시합니다.', keys: 'calendar 캘린더 달력 일정 날짜',
      inner: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/><rect class="a-pop" x="7.8" y="12.6" width="3.2" height="3.2" rx=".7" fill="currentColor" stroke="none"/>' },
    { id: 'camera', ko: '카메라', en: 'Camera', desc: '렌즈 원이 셔터처럼 커졌다 돌아옵니다.', keys: 'camera 카메라 사진 촬영',
      inner: '<path d="M4 8.5a2 2 0 0 1 2-2h2l1.2-2h5.6L16 6.5h2a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle class="a-pop" cx="12" cy="12.5" r="3.4"/>' },
    { id: 'cloud', ko: '클라우드', en: 'Cloud', desc: '구름이 살짝 떠오르며 저장을 알립니다.', keys: 'cloud 클라우드 구름 저장 동기화',
      inner: '<path class="a-float" d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17 8.7a4 4 0 0 1 .5 7.96z"/>' },
    { id: 'trash', ko: '휴지통', en: 'Trash', desc: '휴지통 안쪽 두 선이 위에서 아래로 그려집니다.', keys: 'trash 휴지통 삭제 delete bin',
      inner: '<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2a1.5 1.5 0 0 0 1.5 1.3h6.2a1.5 1.5 0 0 0 1.5-1.3L17.5 7"/><path class="a-draw" pathLength="1" d="M10 11v6M14 11v6"/>' },
    { id: 'edit', ko: '편집', en: 'Edit', desc: '연필이 좌우로 짧게 흔들리며 글을 씁니다.', keys: 'edit 편집 연필 pencil 수정 write',
      inner: '<g class="a-bounce-x"><path d="M4.5 19.5l1-4L16.8 4.2a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8.5 18.5z"/><path d="M14.8 6.2l3 3"/></g>' },
    { id: 'eye', ko: '눈', en: 'Eye', desc: '눈이 커지며 동공이 또렷하게 열립니다.', keys: 'eye 눈 보기 view 미리보기',
      inner: '<path class="a-pulse" d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle class="a-pop" cx="12" cy="12" r="2.8"/>' },
    { id: 'user', ko: '사용자', en: 'User', desc: '머리가 톡 튀고 어깨 선이 아래로 그려집니다.', keys: 'user 사용자 프로필 사람 계정 account',
      inner: '<circle class="a-pop" cx="12" cy="8.5" r="3.5"/><path class="a-draw a-delay" pathLength="1" d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>' },
    { id: 'wifi', ko: '와이파이', en: 'Wi-Fi', desc: '세 신호 호가 차례로 밝아지며 연결을 찾습니다.', keys: 'wifi 와이파이 무선 신호 network',
      inner: '<path class="a-wifi" d="M3 9.5a13 13 0 0 1 18 0"/><path class="a-wifi a-delay" d="M6.2 13a8.5 8.5 0 0 1 11.6 0"/><path class="a-wifi a-delay2" d="M9.2 16.4a4.2 4.2 0 0 1 5.6 0"/><circle class="a-pulse" cx="12" cy="19.4" r="1.2" fill="currentColor" stroke="none"/>' },
    { id: 'clock', ko: '시계', en: 'Clock', desc: '바늘이 12시에서 42도 넘어가며 시간을 가리킵니다.', keys: 'clock 시계 시간 timer 타이머',
      inner: '<circle cx="12" cy="12" r="8.5"/><path class="a-arc" style="transform-box:view-box;transform-origin:12px 12px;--rot:42deg" d="M12 7.5V12l3.2 1.9"/>' },
    { id: 'image', ko: '이미지', en: 'Image', desc: '해가 톡 튀고 산 능선이 왼쪽에서 오른쪽으로 그려집니다.', keys: 'image 이미지 사진 그림 picture gallery',
      inner: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><circle class="a-pop" cx="9" cy="9.5" r="1.6"/><path class="a-draw" pathLength="1" d="M4.5 16.8l4.6-4.4 3.4 3.2 2.6-2.4 4.4 4.2"/>' },
    { id: 'code', ko: '코드', en: 'Code', desc: '꺾쇠 두 개가 바깥으로 벌어지고 슬래시가 맥동합니다.', keys: 'code 코드 개발 slash 꺽쇠',
      inner: '<path class="a-slide-l" d="M8.5 8l-4 4 4 4"/><path class="a-slide-r" d="M15.5 8l4 4-4 4"/><path class="a-pulse" d="M13.5 5.5l-3 13"/>' }
  ];

  var SVG_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  function iconSvg(ic) {
    return '<svg class="vi vi-' + ic.id + '" ' + SVG_ATTRS + '>' + ic.inner + '</svg>';
  }

  /* shared icon strings for buttons inside snippets */
  var I = {
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 8l-4 4 4 4M15.5 8l4 4-4 4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20 20"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9h12v-9"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9.5v8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2L18 18M18 6l-1.8 1.8M7.8 16.2L6 18"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17V6.5l9-2V15"/><circle cx="7" cy="17" r="2"/><circle cx="16" cy="15" r="2"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h11l3 3V19.5H5z"/><path d="M8.5 4.5V9h7V4.5M8.5 19.5v-5h7v5"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2a1.5 1.5 0 0 0 1.5 1.3h6.2a1.5 1.5 0 0 0 1.5-1.3L17.5 7"/></svg>'
  };

  /* ==================================================================
     Data · motion buttons (6)
     ================================================================== */

  function dotsMarkup() {
    var out = '';
    for (var i = 0; i < 8; i++) {
      var a = (i * 45) * Math.PI / 180;
      var tx = Math.round(Math.cos(a) * 34);
      var ty = Math.round(Math.sin(a) * 34);
      out += '<span class="dot' + (i % 2 ? ' alt' : '') + '" style="--tx:' + tx + 'px;--ty:' + ty + 'px;--delay:' + ((i % 4) * 22) + 'ms"></span>';
    }
    return out;
  }

  var BUTTONS = [
    {
      id: 'water', ko: 'Water Flow 버튼', tag: 'Water Flow',
      desc: '보라색 주 버튼 위로 물결 하이라이트와 스윕 광택이 380ms Water Flow 곡선으로 흐르고, 화살표가 오른쪽으로 미끄러집니다.',
      stage: '<button type="button" class="mb mb-water">Water Flow 버튼' + I.arrow + '</button>',
      code: '<button class="mb-water">\n  Water Flow 버튼\n  ' + I.arrow + '\n</button>\n\n<style>\n.mb-water {\n  position: relative; display: inline-flex; align-items: center; gap: 8px;\n  height: 46px; padding: 0 22px; border: 1px solid #7c3aed; border-radius: 10px;\n  background: #7c3aed; color: #fff; font: 700 14.5px Pretendard, sans-serif;\n  cursor: pointer; overflow: hidden; isolation: isolate; transition: transform .16s ease;\n}\n.mb-water:active { transform: scale(.98); }\n.mb-water::before {\n  content: ""; position: absolute; inset: -50% -20%; z-index: -1;\n  background: radial-gradient(60% 80% at 18% 100%, rgba(255,255,255,.42), transparent 62%),\n              radial-gradient(50% 70% at 82% 0%, rgba(255,255,255,.3), transparent 60%);\n  transform: translate3d(-30%, 45%, 0) rotate(-8deg); opacity: 0;\n  transition: transform .38s cubic-bezier(.208,0,.043,.997), opacity .2s ease;\n}\n.mb-water:hover::before, .mb-water:focus-visible::before { opacity: 1; transform: none; }\n.mb-water::after {\n  content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 34%; z-index: -1;\n  background: linear-gradient(100deg, transparent, rgba(255,255,255,.38), transparent);\n  transform: skewX(-18deg) translateX(-150%);\n  transition: transform .38s cubic-bezier(.208,0,.043,.997);\n}\n.mb-water:hover::after { transform: skewX(-18deg) translateX(420%); }\n.mb-water svg { transition: transform .38s cubic-bezier(.208,0,.043,.997); }\n.mb-water:hover svg { transform: translateX(4px); }\n</style>'
    },
    {
      id: 'arrow', ko: 'Arrow Slide 버튼', tag: 'Arrow Slide',
      desc: '호버하면 화살표가 오른쪽으로 빠져나가고 반대쪽에서 새 화살표가 280ms 곡선으로 들어옵니다.',
      stage: '<button type="button" class="mb mb-outline mb-arrow">다음 단계<span class="arrow-slot" aria-hidden="true">' + I.arrow + I.arrow + '</span></button>',
      code: '<button class="mb-arrow">\n  다음 단계\n  <span class="arrow-slot" aria-hidden="true">\n    ' + I.arrow + '\n    ' + I.arrow + '\n  </span>\n</button>\n\n<style>\n.mb-arrow {\n  display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 22px;\n  border: 1px solid #e3e3e8; border-radius: 10px; background: #fff; color: #111114;\n  font: 700 14.5px Pretendard, sans-serif; cursor: pointer; transition: background .2s, border-color .2s, color .2s;\n}\n.mb-arrow:hover { background: #f1ebff; border-color: #d8c9fb; color: #5b21b6; }\n.mb-arrow .arrow-slot { position: relative; width: 18px; height: 18px; overflow: hidden; display: block; }\n.mb-arrow .arrow-slot svg { position: absolute; inset: 0; transition: transform .28s cubic-bezier(.208,0,.043,.997); }\n.mb-arrow .arrow-slot svg + svg { transform: translateX(-140%); }\n.mb-arrow:hover .arrow-slot svg:first-child { transform: translateX(140%); }\n.mb-arrow:hover .arrow-slot svg + svg { transform: translateX(0); }\n</style>'
    },
    {
      id: 'roll', ko: 'Text Roll 버튼', tag: 'Text Roll',
      desc: '두 줄의 문구가 세로 슬롯 안에서 한 줄씩 380ms Water Flow로 굴러 올라갑니다.',
      stage: '<button type="button" class="mb mb-outline mb-roll"><span class="roll-slot"><span class="roll-track"><span>시작하기</span><span>지금 시작</span></span></span></button>',
      code: '<button class="mb-roll">\n  <span class="roll-slot">\n    <span class="roll-track">\n      <span>시작하기</span>\n      <span>지금 시작</span>\n    </span>\n  </span>\n</button>\n\n<style>\n.mb-roll {\n  display: inline-flex; align-items: center; height: 46px; padding: 0 26px;\n  border: 1px solid #e3e3e8; border-radius: 10px; background: #fff; color: #111114;\n  font: 700 14.5px Pretendard, sans-serif; cursor: pointer; overflow: hidden;\n  transition: background .2s, border-color .2s, color .2s;\n}\n.mb-roll:hover { background: #f1ebff; border-color: #d8c9fb; color: #5b21b6; }\n.mb-roll .roll-slot { display: block; height: 1.4em; line-height: 1.4em; overflow: hidden; }\n.mb-roll .roll-track { display: flex; flex-direction: column; transition: transform .38s cubic-bezier(.208,0,.043,.997); }\n.mb-roll .roll-track span { display: block; height: 1.4em; line-height: 1.4em; }\n.mb-roll:hover .roll-track, .mb-roll:focus-visible .roll-track { transform: translateY(-50%); }\n</style>'
    },
    {
      id: 'dots', ko: 'Dot Bloom 버튼', tag: 'Dot Bloom',
      desc: '호버하면 보라색 점 8개가 버튼 바깥으로 둥글게 피어나며 22ms 간격으로 살짝 늦게 따라옵니다.',
      stage: '<button type="button" class="mb mb-dots">Dot Bloom' + dotsMarkup() + '</button>',
      code: '<button class="mb-dots">\n  Dot Bloom\n' + dotsMarkup().split('></span>').filter(Boolean).map(function (s) { return '  ' + s + '></span>'; }).join('\n') + '\n</button>\n\n<style>\n.mb-dots {\n  position: relative; display: inline-flex; align-items: center; height: 46px; padding: 0 22px;\n  border: 1px solid #e3e3e8; border-radius: 10px; background: #fff; color: #111114;\n  font: 700 14.5px Pretendard, sans-serif; cursor: pointer;\n  transition: background .2s, border-color .2s, color .2s;\n}\n.mb-dots:hover { background: #f1ebff; border-color: #d8c9fb; color: #5b21b6; }\n.mb-dots .dot {\n  position: absolute; left: 50%; top: 50%; width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px;\n  border-radius: 50%; background: #7c3aed; opacity: 0; transform: translate(0, 0) scale(.4);\n  transition: transform .38s cubic-bezier(.208,0,.043,.997), opacity .22s ease;\n  transition-delay: var(--delay, 0ms); pointer-events: none;\n}\n.mb-dots .dot.alt { background: #c4b5fd; }\n.mb-dots:hover .dot, .mb-dots:focus-visible .dot { opacity: 1; transform: translate(var(--tx), var(--ty)) scale(1); }\n</style>'
    },
    {
      id: 'magnet', ko: 'Magnetic 버튼', tag: 'Magnetic',
      desc: '포인터가 가까이 오면 버튼이 최대 12px까지 따라 움직이고, 벗어나면 380ms Water Flow로 제자리로 돌아옵니다.',
      stage: '<div class="cmp-stack"><button type="button" class="mb mb-magnet">Magnetic 버튼</button><p class="comp-note">스테이지 안에서 포인터를 움직여 보세요</p></div>',
      bind: 'magnet',
      code: '<div class="magnet-stage">\n  <button class="mb-magnet">Magnetic 버튼</button>\n</div>\n\n<style>\n.magnet-stage { display: grid; place-items: center; min-height: 200px; }\n.mb-magnet {\n  height: 46px; padding: 0 22px; border: 1px solid #e3e3e8; border-radius: 10px;\n  background: #fff; color: #111114; font: 700 14.5px Pretendard, sans-serif; cursor: pointer;\n  transition: transform .38s cubic-bezier(.208,0,.043,.997), background .2s, border-color .2s;\n  will-change: transform;\n}\n.mb-magnet.is-moving { transition: transform .09s linear; }\n.mb-magnet:hover { background: #f1ebff; border-color: #d8c9fb; color: #5b21b6; }\n</style>\n\n<script>\nconst stage = document.querySelector(".magnet-stage");\nconst btn = stage.querySelector(".mb-magnet");\nstage.addEventListener("pointermove", (e) => {\n  const r = stage.getBoundingClientRect();\n  const x = Math.max(-12, Math.min(12, (e.clientX - r.left - r.width / 2) * 0.22));\n  const y = Math.max(-12, Math.min(12, (e.clientY - r.top - r.height / 2) * 0.22));\n  btn.classList.add("is-moving");\n  btn.style.transform = "translate(" + x + "px," + y + "px)";\n});\nstage.addEventListener("pointerleave", () => {\n  btn.classList.remove("is-moving");\n  btn.style.transform = "";\n});\n<\/script>'
    },
    {
      id: 'focus', ko: 'Focus Frame 버튼', tag: 'Focus Frame',
      desc: '호버하거나 키보드 포커스를 받으면 네 모서리 꺾쇠가 바깥에서 안쪽으로 조여 들어옵니다.',
      stage: '<button type="button" class="mb mb-focus">Focus Frame<span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span></button>',
      code: '<button class="mb-focus">\n  Focus Frame\n  <span class="corner tl"></span><span class="corner tr"></span>\n  <span class="corner bl"></span><span class="corner br"></span>\n</button>\n\n<style>\n.mb-focus {\n  position: relative; height: 46px; padding: 0 28px; border: 1px solid #e3e3e8;\n  border-radius: 10px; background: #fff; color: #111114;\n  font: 700 14.5px Pretendard, sans-serif; cursor: pointer;\n  transition: background .2s, border-color .2s, color .2s;\n}\n.mb-focus:hover, .mb-focus:focus-visible { background: #f1ebff; border-color: #d8c9fb; color: #5b21b6; }\n.mb-focus .corner {\n  position: absolute; width: 16px; height: 16px; border: 2px solid #7c3aed; opacity: 0;\n  transition: transform .28s cubic-bezier(.208,0,.043,.997), opacity .18s ease; pointer-events: none;\n}\n.corner.tl { left: -5px; top: -5px; border-right: 0; border-bottom: 0; border-top-left-radius: 4px; transform: translate(12px, 12px); }\n.corner.tr { right: -5px; top: -5px; border-left: 0; border-bottom: 0; border-top-right-radius: 4px; transform: translate(-12px, 12px); }\n.corner.bl { left: -5px; bottom: -5px; border-right: 0; border-top: 0; border-bottom-left-radius: 4px; transform: translate(12px, -12px); }\n.corner.br { right: -5px; bottom: -5px; border-left: 0; border-top: 0; border-bottom-right-radius: 4px; transform: translate(-12px, -12px); }\n.mb-focus:hover .corner, .mb-focus:focus-visible .corner { opacity: 1; transform: none; }\n</style>'
    }
  ];

  /* ==================================================================
     Data · navigation & input (5)
     ================================================================== */

  var INPUTS = [
    {
      id: 'tabs', ko: 'Sliding Tabs', tag: 'Tab Indicator',
      desc: '흰색 알약 인디케이터가 선택한 탭까지 320ms Water Flow 곡선으로 미끄러지며 너비도 함께 바뀝니다.',
      bind: 'tabs',
      stage: '<div class="cmp-stack"><div class="cmp-tabs" role="tablist" aria-label="예시 탭"><span class="cmp-tab-ind" aria-hidden="true"></span>' +
        '<button type="button" class="is-active" role="tab" aria-selected="true" data-tab="홈">' + I.home + '홈</button>' +
        '<button type="button" role="tab" aria-selected="false" data-tab="검색">' + I.search + '검색</button>' +
        '<button type="button" role="tab" aria-selected="false" data-tab="보관함">' + I.folder + '보관함</button>' +
        '<button type="button" role="tab" aria-selected="false" data-tab="설정">' + I.gear + '설정</button>' +
        '</div><p class="cmp-out">선택한 탭: <strong>홈</strong></p></div>',
      code: '<div class="cmp-tabs" role="tablist">\n  <span class="cmp-tab-ind" aria-hidden="true"></span>\n  <button class="is-active" role="tab" aria-selected="true">홈</button>\n  <button role="tab" aria-selected="false">검색</button>\n  <button role="tab" aria-selected="false">보관함</button>\n  <button role="tab" aria-selected="false">설정</button>\n</div>\n\n<style>\n.cmp-tabs {\n  position: relative; display: inline-flex; padding: 4px; gap: 2px;\n  background: #f5f5f7; border: 1px solid #e3e3e8; border-radius: 999px;\n}\n.cmp-tabs button {\n  position: relative; z-index: 1; border: 0; background: transparent; padding: 8px 14px;\n  border-radius: 999px; font: 600 13px Pretendard, sans-serif; color: #666670; cursor: pointer;\n  transition: color .2s ease;\n}\n.cmp-tabs button.is-active { color: #5b21b6; }\n.cmp-tab-ind {\n  position: absolute; top: 4px; bottom: 4px; left: 0; width: 0; border-radius: 999px;\n  background: #fff; border: 1px solid #e3e3e8;\n  transition: left .32s cubic-bezier(.208,0,.043,.997), width .32s cubic-bezier(.208,0,.043,.997);\n}\n</style>\n\n<script>\nconst tabs = document.querySelector(".cmp-tabs");\nconst ind = tabs.querySelector(".cmp-tab-ind");\nconst btns = [...tabs.querySelectorAll("button")];\nfunction move(btn) {\n  ind.style.left = btn.offsetLeft + "px";\n  ind.style.width = btn.offsetWidth + "px";\n}\nbtns.forEach((b) => b.addEventListener("click", () => {\n  btns.forEach((x) => {\n    x.classList.toggle("is-active", x === b);\n    x.setAttribute("aria-selected", x === b ? "true" : "false");\n  });\n  move(b);\n}));\nrequestAnimationFrame(() => move(tabs.querySelector(".is-active")));\n<\/script>'
    },
    {
      id: 'search', ko: 'Morphing Search', tag: 'Search Field',
      desc: '포커스를 받으면 알약 검색창이 320ms Water Flow로 넓어지고 돋보기가 살짝 기울며 보라 테두리가 켜집니다.',
      bind: 'search',
      stage: '<div class="cmp-stack"><div class="cmp-search">' + I.search + '<input type="search" placeholder="장소·앨범 검색" aria-label="검색어 입력"><button type="button" class="clear" aria-label="검색어 지우기" hidden>' + I.x + '</button></div><p class="cmp-out">검색어: <strong>—</strong></p></div>',
      code: '<div class="cmp-search">\n  ' + I.search + '\n  <input type="search" placeholder="장소·앨범 검색" aria-label="검색어 입력">\n</div>\n\n<style>\n.cmp-search {\n  display: flex; align-items: center; gap: 8px; width: 200px; max-width: 100%;\n  height: 46px; padding: 0 14px; border: 1px solid #e3e3e8; border-radius: 999px; background: #fff;\n  transition: width .32s cubic-bezier(.208,0,.043,.997), border-color .2s, box-shadow .2s;\n}\n.cmp-search:focus-within {\n  width: 100%; max-width: 330px; border-color: #7c3aed; box-shadow: 0 0 0 4px #f1ebff;\n}\n.cmp-search svg { flex: none; color: #666670; transition: transform .32s cubic-bezier(.208,0,.043,.997), color .2s; }\n.cmp-search:focus-within svg { color: #7c3aed; transform: scale(1.08) rotate(-8deg); }\n.cmp-search input {\n  flex: 1; min-width: 0; border: 0; outline: 0; background: transparent;\n  font: 500 14px Pretendard, sans-serif; color: #111114;\n}\n</style>'
    },
    {
      id: 'switch', ko: 'Switch', tag: 'Toggle',
      desc: '스위치 손잡이가 240ms Water Flow로 오른쪽으로 미끄러지고 트랙이 Velo 보라색으로 켜집니다.',
      bind: 'switch',
      stage: '<div class="cmp-stack"><button type="button" class="cmp-switch" role="switch" aria-checked="false"><span class="track"><span class="knob"></span></span><span class="sw-label">알림 꺼짐</span></button><p class="cmp-out">상태: <strong>꺼짐</strong></p></div>',
      code: '<button class="cmp-switch" role="switch" aria-checked="false">\n  <span class="track"><span class="knob"></span></span>\n  <span class="sw-label">알림 꺼짐</span>\n</button>\n\n<style>\n.cmp-switch {\n  display: inline-flex; align-items: center; gap: 12px; border: 0; background: transparent;\n  font: 600 14px Pretendard, sans-serif; color: #111114; cursor: pointer;\n}\n.cmp-switch .track {\n  position: relative; width: 52px; height: 30px; border-radius: 999px;\n  background: #eeeef2; border: 1px solid #e3e3e8; transition: background .2s, border-color .2s;\n}\n.cmp-switch .knob {\n  position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%;\n  background: #fff; box-shadow: 0 1px 3px rgba(17,17,20,.2);\n  transition: transform .24s cubic-bezier(.208,0,.043,.997);\n}\n.cmp-switch[aria-checked="true"] .track { background: #7c3aed; border-color: #7c3aed; }\n.cmp-switch[aria-checked="true"] .knob { transform: translateX(22px); }\n</style>\n\n<script>\nconst sw = document.querySelector(".cmp-switch");\nsw.addEventListener("click", () => {\n  const on = sw.getAttribute("aria-checked") !== "true";\n  sw.setAttribute("aria-checked", on ? "true" : "false");\n  sw.querySelector(".sw-label").textContent = on ? "알림 켜짐" : "알림 꺼짐";\n});\n<\/script>'
    },
    {
      id: 'stepper', ko: 'Quantity Stepper', tag: 'Number',
      desc: '더하기·빼기 버튼으로 수량을 바꾸면 숫자가 220ms 탄성으로 톡 튀어 오르며 1~99 범위를 지킵니다.',
      bind: 'stepper',
      stage: '<div class="cmp-stack"><div class="cmp-stepper" role="group" aria-label="수량"><button type="button" data-step="-1" aria-label="수량 줄이기">' + I.minus + '</button><span class="qty" aria-live="polite">1</span><button type="button" data-step="1" aria-label="수량 늘리기">' + I.plus + '</button></div><p class="cmp-out">선택 수량: <strong>1개</strong></p></div>',
      code: '<div class="cmp-stepper" role="group" aria-label="수량">\n  <button data-step="-1" aria-label="수량 줄이기">-</button>\n  <span class="qty">1</span>\n  <button data-step="1" aria-label="수량 늘리기">+</button>\n</div>\n\n<style>\n.cmp-stepper {\n  display: inline-flex; align-items: center; gap: 2px; padding: 3px;\n  border: 1px solid #e3e3e8; border-radius: 999px; background: #fff;\n}\n.cmp-stepper button {\n  width: 36px; height: 36px; border: 0; border-radius: 50%; background: #f5f5f7;\n  color: #111114; font: 700 18px Pretendard, sans-serif; cursor: pointer;\n  transition: background .18s, color .18s, transform .12s;\n}\n.cmp-stepper button:hover { background: #f1ebff; color: #5b21b6; }\n.cmp-stepper button:active { transform: scale(.93); }\n.cmp-stepper .qty {\n  display: inline-block; width: 52px; text-align: center; font: 700 17px Pretendard, sans-serif;\n  font-variant-numeric: tabular-nums;\n}\n.cmp-stepper .qty.is-bump { animation: qty-bump .22s cubic-bezier(.208,0,.043,.997); }\n@keyframes qty-bump { 40% { transform: translateY(-3px); } }\n</style>\n\n<script>\nconst box = document.querySelector(".cmp-stepper");\nconst qty = box.querySelector(".qty");\nlet n = 1;\nbox.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {\n  n = Math.max(1, Math.min(99, n + Number(b.dataset.step)));\n  qty.textContent = n;\n  qty.classList.remove("is-bump");\n  void qty.offsetWidth;\n  qty.classList.add("is-bump");\n}));\n<\/script>'
    },
    {
      id: 'otp', ko: 'OTP 6자리 입력', tag: 'One-time Code',
      desc: '숫자를 넣으면 다음 칸으로 저절로 넘어가고, 지우면 이전 칸으로 돌아가며, 붙여넣기는 6자리를 한 번에 채웁니다.',
      bind: 'otp',
      stage: '<div class="cmp-stack"><div class="cmp-otp" role="group" aria-label="인증번호 6자리">' +
        [1, 2, 3, 4, 5, 6].map(function (n) { return '<input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="' + n + '번째 자리">'; }).join('') +
        '</div><p class="cmp-out">입력 현황: <strong>0 / 6 자리</strong></p></div>',
      code: '<div class="cmp-otp">\n' + [1, 2, 3, 4, 5, 6].map(function (n) { return '  <input inputmode="numeric" maxlength="1" aria-label="' + n + '번째 자리">'; }).join('\n') + '\n</div>\n\n<style>\n.cmp-otp { display: flex; gap: 7px; width: min(100%, 300px); }\n.cmp-otp input {\n  flex: 1 1 0; min-width: 0; height: 52px; text-align: center; font: 700 20px Pretendard, sans-serif;\n  color: #111114; border: 1px solid #e3e3e8; border-radius: 12px; background: #fff; outline: 0;\n  transition: border-color .18s, box-shadow .18s, background .18s, transform .18s;\n}\n.cmp-otp input:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px #f1ebff; }\n.cmp-otp input.is-filled { border-color: #d8c9fb; background: #f1ebff; transform: translateY(-2px); }\n</style>\n\n<script>\nconst otp = document.querySelector(".cmp-otp");\nconst cells = [...otp.querySelectorAll("input")];\ncells.forEach((c, i) => {\n  c.addEventListener("input", () => {\n    c.value = c.value.replace(/\\D/g, "").slice(-1);\n    c.classList.toggle("is-filled", !!c.value);\n    if (c.value && cells[i + 1]) cells[i + 1].focus();\n  });\n  c.addEventListener("keydown", (e) => {\n    if (e.key === "Backspace" && !c.value && cells[i - 1]) cells[i - 1].focus();\n  });\n});\notp.addEventListener("paste", (e) => {\n  const digits = (e.clipboardData.getData("text") || "").replace(/\\D/g, "").slice(0, 6);\n  if (!digits) return;\n  e.preventDefault();\n  digits.split("").forEach((d, i) => {\n    cells[i].value = d;\n    cells[i].classList.add("is-filled");\n  });\n  cells[Math.min(digits.length, 5)].focus();\n});\n<\/script>'
    }
  ];

  /* ==================================================================
     Data · feedback & cards (5)
     ================================================================== */

  var FEEDBACK = [
    {
      id: 'morph', ko: 'Water Flow 커버 모핑', tag: 'Card Morph',
      desc: '작은 가로 카드를 누르면 커버가 54px에서 112px로 커지고 설명이 아래에서 올라오며 카드 전체가 380ms Water Flow로 펼쳐집니다.',
      bind: 'morph',
      stage: '<div class="cmp-morph-space"><button type="button" class="cmp-morph" aria-expanded="false"><span class="cover" aria-hidden="true">' + I.note + '</span><span class="meta"><strong>Midnight Flow</strong><span class="meta-sub">VeloMusic · 3:42</span><span class="more">커버가 커지고 메타가 아래에서 올라옵니다. 380ms Water Flow 곡선으로 카드와 커버가 함께 변합니다.</span></span></button></div>',
      code: '<button class="cmp-morph" aria-expanded="false">\n  <span class="cover" aria-hidden="true"><span class="cover-mark"></span></span>\n  <span class="meta">\n    <strong>Midnight Flow</strong>\n    <span class="meta-sub">VeloMusic · 3:42</span>\n    <span class="more">커버가 커지고 메타가 아래에서 올라옵니다.</span>\n  </span>\n</button>\n\n<style>\n.cmp-morph {\n  width: 232px; display: flex; align-items: center; gap: 12px; padding: 10px;\n  border: 1px solid #e3e3e8; border-radius: 16px; background: #fff; text-align: left;\n  font-family: Pretendard, sans-serif; cursor: pointer;\n  transition: width .38s cubic-bezier(.208,0,.043,.997), padding .38s cubic-bezier(.208,0,.043,.997),\n    gap .38s cubic-bezier(.208,0,.043,.997), border-radius .38s cubic-bezier(.208,0,.043,.997),\n    box-shadow .38s cubic-bezier(.208,0,.043,.997);\n}\n.cmp-morph.is-open { width: 100%; padding: 14px; gap: 16px; align-items: flex-end; border-radius: 22px; box-shadow: 0 16px 36px rgba(17,17,20,.11); }\n.cmp-morph .cover {\n  flex: none; width: 54px; height: 54px; border-radius: 12px; display: grid; place-items: center;\n  background: linear-gradient(145deg, #6d28d9, #7c3aed 38%, #a78bfa 76%, #c4b5fd); color: #fff;\n  transition: width .38s cubic-bezier(.208,0,.043,.997), height .38s cubic-bezier(.208,0,.043,.997), border-radius .38s;\n}\n.cmp-morph .cover-mark { width: 18px; height: 18px; border-radius: 5px; background: #fff; opacity: .9; }\n.cmp-morph.is-open .cover { width: 112px; height: 112px; border-radius: 18px; }\n.cmp-morph .meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n.cmp-morph .meta strong { font-size: 15px; font-weight: 700; }\n.cmp-morph .meta-sub { font-size: 12px; color: #666670; }\n.cmp-morph .more {\n  max-height: 0; opacity: 0; overflow: hidden; transform: translateY(8px);\n  font-size: 12.5px; line-height: 1.55; color: #3b3b44;\n  transition: opacity .26s ease, transform .38s cubic-bezier(.208,0,.043,.997), max-height .38s cubic-bezier(.208,0,.043,.997);\n}\n.cmp-morph.is-open .more { max-height: 90px; opacity: 1; transform: none; margin-top: 4px; transition-delay: 90ms; }\n</style>\n\n<script>\nconst morph = document.querySelector(".cmp-morph");\nmorph.addEventListener("click", () => {\n  const open = morph.classList.toggle("is-open");\n  morph.setAttribute("aria-expanded", open ? "true" : "false");\n});\n<\/script>'
    },
    {
      id: 'counter', ko: 'Number Counter', tag: 'Count Up',
      desc: '보이면 0에서 12,480까지 1.1초 동안 빠르게 출발해 길게 감속하며 올라가고, 버튼으로 다시 재생합니다.',
      bind: 'counter',
      stage: '<div class="cmp-counter"><div class="num"><span class="num-val">0</span><small>회 재생</small></div><button type="button" class="mini-btn">' + I.refresh + '카운트</button></div>',
      code: '<div class="cmp-counter">\n  <div class="num"><span class="num-val">0</span><small>회 재생</small></div>\n  <button class="mini-btn">카운트</button>\n</div>\n\n<style>\n.cmp-counter { display: flex; flex-direction: column; align-items: center; gap: 16px; }\n.cmp-counter .num {\n  display: inline-flex; align-items: baseline; font: 700 46px/1 Pretendard, sans-serif;\n  letter-spacing: -.035em; font-variant-numeric: tabular-nums;\n}\n.cmp-counter .num small { margin-left: 5px; font-size: 16px; font-weight: 600; color: #666670; letter-spacing: 0; }\n.mini-btn {\n  height: 38px; padding: 0 16px; border: 1px solid #e3e3e8; border-radius: 10px; background: #fff;\n  font: 600 13px Pretendard, sans-serif; cursor: pointer; transition: background .18s, border-color .18s, color .18s;\n}\n.mini-btn:hover { background: #f1ebff; border-color: #d8c9fb; color: #5b21b6; }\n</style>\n\n<script>\nconst box = document.querySelector(".cmp-counter");\nconst el = box.querySelector(".num-val");\nconst target = 12480;\nlet running = false;\nfunction run() {\n  if (running) return;\n  running = true;\n  const start = performance.now();\n  function step(t) {\n    const p = Math.min(1, (t - start) / 1100);\n    const e = 1 - Math.pow(1 - p, 4);\n    el.textContent = Math.round(target * e).toLocaleString("ko-KR");\n    if (p < 1) requestAnimationFrame(step); else running = false;\n  }\n  requestAnimationFrame(step);\n}\nbox.querySelector(".mini-btn").addEventListener("click", run);\nnew IntersectionObserver((entries, io) => {\n  if (entries[0].isIntersecting) { run(); io.disconnect(); }\n}, { threshold: 0.4 }).observe(box);\n<\/script>'
    },
    {
      id: 'faq', ko: 'FAQ Accordion', tag: 'Expand',
      desc: '질문을 누르면 답변이 넘치지 않는 높이로 280ms Water Flow 곡선을 따라 펼쳐지고 화살표가 뒤집힙니다.',
      bind: 'faq',
      stage: '<div class="cmp-faq">' +
        '<div class="cmp-faq-item is-open"><button type="button" class="cmp-faq-q" aria-expanded="true">Water Flow 모션이 뭔가요?' + I.chevron + '</button><div class="cmp-faq-a"><div><p>부드럽게 출발해 길게 감속하는 Velo Flow의 핵심 곡선입니다. 소개 화면은 Water Flow 400ms를 기준으로 합니다.</p></div></div></div>' +
        '<div class="cmp-faq-item"><button type="button" class="cmp-faq-q" aria-expanded="false">버튼 전환은 얼마나 빠른가요?' + I.chevron + '</button><div class="cmp-faq-a"><div><p>조작 UI는 약 200ms, Water Flow 전환은 280~380ms로 운용합니다.</p></div></div></div>' +
        '<div class="cmp-faq-item"><button type="button" class="cmp-faq-q" aria-expanded="false">팝업 대신 무엇을 쓰나요?' + I.chevron + '</button><div class="cmp-faq-a"><div><p>코드 보기와 상세 설정은 모달 팝업 대신 인라인 확장 패널과 카드 내 토글로 처리합니다.</p></div></div></div>' +
        '</div>',
      code: '<div class="cmp-faq">\n  <div class="cmp-faq-item is-open">\n    <button class="cmp-faq-q" aria-expanded="true">Water Flow 모션이 뭔가요?<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>\n    <div class="cmp-faq-a"><div><p>부드럽게 출발해 길게 감속하는 Velo Flow의 핵심 곡선입니다.</p></div></div>\n  </div>\n  <div class="cmp-faq-item">\n    <button class="cmp-faq-q" aria-expanded="false">버튼 전환은 얼마나 빠른가요?<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>\n    <div class="cmp-faq-a"><div><p>조작 UI는 약 200ms, Water Flow 전환은 280~380ms로 운용합니다.</p></div></div>\n  </div>\n</div>\n\n<style>\n.cmp-faq { width: 100%; max-width: 360px; border: 1px solid #e3e3e8; border-radius: 14px; background: #fff; overflow: hidden; }\n.cmp-faq-item + .cmp-faq-item { border-top: 1px solid #ededf1; }\n.cmp-faq-q {\n  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px;\n  padding: 13px 14px; border: 0; background: #fff; text-align: left;\n  font: 600 13.5px/1.4 Pretendard, sans-serif; color: #111114; cursor: pointer;\n}\n.cmp-faq-q .chev { transition: transform .28s cubic-bezier(.208,0,.043,.997); }\n.cmp-faq-item.is-open .cmp-faq-q .chev { transform: rotate(180deg); }\n.cmp-faq-a { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .28s cubic-bezier(.208,0,.043,.997); }\n.cmp-faq-item.is-open .cmp-faq-a { grid-template-rows: 1fr; }\n.cmp-faq-a > div { overflow: hidden; }\n.cmp-faq-a p { margin: 0; padding: 0 14px 14px; font-size: 12.5px; line-height: 1.6; color: #666670; }\n</style>\n\n<script>\nconst faq = document.querySelector(".cmp-faq");\nfaq.querySelectorAll(".cmp-faq-q").forEach((q) => q.addEventListener("click", () => {\n  const item = q.closest(".cmp-faq-item");\n  const open = !item.classList.contains("is-open");\n  faq.querySelectorAll(".cmp-faq-item").forEach((x) => {\n    x.classList.toggle("is-open", x === item && open);\n    x.querySelector(".cmp-faq-q").setAttribute("aria-expanded", x === item && open ? "true" : "false");\n  });\n}));\n<\/script>'
    },
    {
      id: 'ring', ko: 'Progress Ring', tag: 'Circular',
      desc: '원형 진행 링이 +25%씩 380ms Water Flow로 채워지고 가운데 숫자가 함께 바뀝니다.',
      bind: 'ring',
      stage: '<div class="cmp-stack"><div class="cmp-ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25" aria-label="진행률"><svg viewBox="0 0 132 132" aria-hidden="true"><circle class="ring-bg" cx="66" cy="66" r="52"/><circle class="ring-fg" cx="66" cy="66" r="52"/></svg><span class="ring-val">25%</span></div><button type="button" class="mini-btn">' + I.plus + '+25%</button></div>',
      code: '<div class="cmp-ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25">\n  <svg viewBox="0 0 132 132" aria-hidden="true">\n    <circle class="ring-bg" cx="66" cy="66" r="52"/>\n    <circle class="ring-fg" cx="66" cy="66" r="52"/>\n  </svg>\n  <span class="ring-val">25%</span>\n</div>\n\n<style>\n.cmp-ring { position: relative; width: 132px; height: 132px; display: grid; place-items: center; }\n.cmp-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }\n.cmp-ring .ring-bg { fill: none; stroke: #eeeef2; stroke-width: 9; }\n.cmp-ring .ring-fg {\n  fill: none; stroke: #7c3aed; stroke-width: 9; stroke-linecap: round;\n  transition: stroke-dashoffset .38s cubic-bezier(.208,0,.043,.997);\n}\n.cmp-ring .ring-val { position: relative; font: 700 25px Pretendard, sans-serif; font-variant-numeric: tabular-nums; }\n</style>\n\n<script>\nconst ring = document.querySelector(".cmp-ring");\nconst fg = ring.querySelector(".ring-fg");\nconst val = ring.querySelector(".ring-val");\nconst C = 2 * Math.PI * 52;\nlet pct = 25;\nfg.style.strokeDasharray = C;\nfunction render() {\n  fg.style.strokeDashoffset = C * (1 - pct / 100);\n  val.textContent = pct + "%";\n  ring.setAttribute("aria-valuenow", pct);\n}\nrender();\nring.nextElementSibling.addEventListener("click", () => {\n  pct = (pct + 25) % 125;\n  render();\n});\n<\/script>'
    },
    {
      id: 'toast', ko: 'Inline Toast', tag: 'Status',
      desc: '저장하면 화면 안의 자리를 지킨 채 어두운 토스트가 아래에서 올라와 2.2초 뒤 스스로 사라집니다. 팝업이나 오버레이가 없습니다.',
      bind: 'toast',
      stage: '<div class="cmp-toast-space"><div class="cmp-toast-slot" aria-live="polite"><div class="cmp-toast" role="status">' + I.check + '<span>저장했습니다</span></div></div><button type="button" class="mini-btn">' + I.save + '저장하기</button></div>',
      code: '<div class="cmp-toast-space">\n  <div class="cmp-toast-slot" aria-live="polite">\n    <div class="cmp-toast" role="status"><span class="dot"></span><span>저장했습니다</span></div>\n  </div>\n  <button class="mini-btn">저장하기</button>\n</div>\n\n<style>\n.cmp-toast-space { display: flex; flex-direction: column; align-items: center; gap: 10px; }\n.cmp-toast-slot { min-height: 44px; display: grid; place-items: center; }\n.cmp-toast {\n  display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 12px;\n  background: #111114; color: #fff; font: 600 13px Pretendard, sans-serif;\n  box-shadow: 0 10px 24px rgba(17,17,20,.18); opacity: 0; transform: translateY(10px) scale(.97);\n  transition: opacity .2s ease, transform .28s cubic-bezier(.208,0,.043,.997); pointer-events: none;\n}\n.cmp-toast .dot { width: 8px; height: 8px; border-radius: 50%; background: #c4b5fd; }\n.cmp-toast.is-show { opacity: 1; transform: none; }\n</style>\n\n<script>\nconst space = document.querySelector(".cmp-toast-space");\nconst toast = space.querySelector(".cmp-toast");\nlet timer;\nspace.querySelector(".mini-btn").addEventListener("click", () => {\n  toast.classList.add("is-show");\n  clearTimeout(timer);\n  timer = setTimeout(() => toast.classList.remove("is-show"), 2200);\n});\n<\/script>'
    }
  ];

  /* ==================================================================
     Render · cards
     ================================================================== */

  function actionButtons(isIcon) {
    var copyLabel = isIcon ? 'SVG 복사' : '복사';
    return '<button type="button" class="act-btn" data-action="code" aria-expanded="false">' + I.code + '<span>코드 보기</span></button>' +
      '<button type="button" class="act-btn" data-action="copy" data-label="' + copyLabel + '">' + I.copy + '<span>' + copyLabel + '</span></button>';
  }

  function iconCardHTML(ic) {
    var svg = iconSvg(ic);
    var keys = (ic.ko + ' ' + ic.en + ' ' + ic.desc + ' ' + (ic.keys || '')).toLowerCase();
    return '<article class="card icon-card" data-reveal data-id="' + ic.id + '" data-keys="' + esc(keys) + '">' +
      '<div class="card-stage"><button type="button" class="icon-tile" aria-label="' + esc(ic.ko) + ' 아이콘 모션 재생">' + svg + '</button></div>' +
      '<div class="card-body"><div class="card-title"><h3>' + esc(ic.ko) + '</h3><span class="card-tag">' + esc(ic.en) + '</span></div>' +
      '<p class="card-desc">' + esc(ic.desc) + '</p></div>' +
      '<div class="card-actions">' + actionButtons(true) + '</div>' +
      '<div class="code-panel" hidden><pre><code>' + esc(svg) + '</code></pre></div>' +
      '</article>';
  }

  function compCardHTML(item, cat) {
    return '<article class="card comp-card" data-reveal data-comp="' + item.id + '" data-cat="' + cat + '">' +
      '<div class="card-stage comp-stage' + (item.id === 'morph' ? ' wide' : '') + '">' + item.stage + '</div>' +
      '<div class="card-body"><div class="card-title"><h3>' + esc(item.ko) + '</h3><span class="card-tag">' + esc(item.tag) + '</span></div>' +
      '<p class="card-desc">' + esc(item.desc) + '</p></div>' +
      '<div class="card-actions">' + actionButtons(false) + '</div>' +
      '<div class="code-panel" hidden><pre><code>' + esc(item.code) + '</code></pre></div>' +
      '</article>';
  }

  var gridIcons = $('#grid-icons');
  var gridButtons = $('#grid-buttons');
  var gridInputs = $('#grid-inputs');
  var gridFeedback = $('#grid-feedback');

  gridIcons.innerHTML = ICONS.map(iconCardHTML).join('');
  gridButtons.innerHTML = BUTTONS.map(function (x) { return compCardHTML(x, 'buttons'); }).join('');
  gridInputs.innerHTML = INPUTS.map(function (x) { return compCardHTML(x, 'inputs'); }).join('');
  gridFeedback.innerHTML = FEEDBACK.map(function (x) { return compCardHTML(x, 'feedback'); }).join('');

  /* ==================================================================
     Playground state
     ================================================================== */

  var state = { size: 24, speed: 1, trigger: 'hover' };
  function kNow() { return state.speed === 1 ? 1 : 1 / state.speed; }

  var pgTile = $('#pgTile');
  var pgSize = $('#pgSize');
  var pgSizeOut = $('#pgSizeOut');
  var pgTitle = $('#pgTitle');
  var pgSub = $('#pgSub');
  var pgHint = $('#pgHint');
  var previewTimer = null;

  var HINTS = {
    hover: '호버 모드 · 아이콘에 마우스를 올리면 재생됩니다.',
    click: '클릭 모드 · 아이콘을 누를 때마다 재생됩니다.',
    playall: '전체 재생 모드 · 모든 아이콘이 차례로 물결처럼 재생됩니다. 다시 누르면 처음부터 재생합니다.'
  };

  function syncPlaygroundLabels() {
    var sp = state.speed === 1 ? '1.0x' : state.speed + 'x';
    pgTitle.textContent = '스파클 · 크기 ' + state.size + 'px · 속도 ' + sp;
    pgSub.textContent = HINTS[state.trigger].split(' · ')[1] || HINTS[state.trigger];
    pgHint.textContent = HINTS[state.trigger];
    document.body.setAttribute('data-trigger', state.trigger);
  }

  function playPreview(hold) {
    pgTile.classList.remove('play');
    void pgTile.offsetWidth;
    pgTile.classList.add('play');
    clearTimeout(previewTimer);
    if (hold) {
      previewTimer = setTimeout(function () { pgTile.classList.remove('play'); }, Math.max(1200, 1900 * kNow()));
    }
  }

  pgSize.addEventListener('input', function () {
    state.size = Number(pgSize.value);
    root.style.setProperty('--vi-size', state.size + 'px');
    pgSizeOut.textContent = state.size + 'px';
    syncPlaygroundLabels();
    playPreview(false);
  });

  $$('#pgSpeed .seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.speed = Number(btn.dataset.speed);
      root.style.setProperty('--k', String(kNow()));
      $$('#pgSpeed .seg-btn').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      syncPlaygroundLabels();
      playPreview(false);
    });
  });

  function setTrigger(mode) {
    state.trigger = mode;
    $$('#pgTrigger .seg-btn').forEach(function (b) {
      var on = b.dataset.trigger === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    syncPlaygroundLabels();
    playPreview(true);
    if (mode === 'playall') playAllIcons();
  }

  $$('#pgTrigger .seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { setTrigger(btn.dataset.trigger); });
  });

  pgTile.addEventListener('mouseenter', function () { if (state.trigger === 'hover') playPreview(false); });
  pgTile.addEventListener('mouseleave', function () {
    if (state.trigger === 'hover') { clearTimeout(previewTimer); pgTile.classList.remove('play'); }
  });
  pgTile.addEventListener('click', function () { playPreview(true); });

  /* ==================================================================
     Icon card triggers (hover / click / play all)
     ================================================================== */

  var iconCards = $$('.icon-card', gridIcons);
  var playTimers = [];

  function playIcon(card) {
    clearTimeout(card._t);
    card.classList.remove('play', 'is-active');
    void card.offsetWidth;
    card.classList.add('play', 'is-active');
    card._t = setTimeout(function () {
      card.classList.remove('play', 'is-active');
    }, Math.max(900, 1900 * kNow()));
  }

  function stopIcon(card) {
    clearTimeout(card._t);
    card.classList.remove('play', 'is-active');
  }

  iconCards.forEach(function (card) {
    var tile = $('.icon-tile', card);
    tile.addEventListener('mouseenter', function () {
      if (state.trigger === 'hover') playIcon(card);
    });
    tile.addEventListener('mouseleave', function () {
      if (state.trigger === 'hover') stopIcon(card);
    });
    tile.addEventListener('click', function () {
      playIcon(card);
    });
  });

  function playAllIcons() {
    playTimers.forEach(function (t) { clearTimeout(t); });
    playTimers = [];
    var visible = iconCards.filter(function (c) { return !c.hidden && !c.closest('section').hidden; });
    var step = 55 * kNow();
    visible.forEach(function (card, i) {
      playTimers.push(setTimeout(function () { playIcon(card); }, i * step));
    });
  }

  /* ==================================================================
     Icon search
     ================================================================== */

  var iconSearch = $('#iconSearch');
  var iconCount = $('#iconCount');
  var iconEmpty = $('#iconEmpty');

  function filterIcons() {
    var q = (iconSearch.value || '').trim().toLowerCase();
    var shown = 0;
    iconCards.forEach(function (card) {
      var hit = !q || card.dataset.keys.indexOf(q) !== -1;
      card.hidden = !hit;
      if (hit) shown++;
    });
    iconCount.textContent = shown + ' / ' + iconCards.length + '개 아이콘';
    iconEmpty.hidden = shown !== 0;
  }
  iconSearch.addEventListener('input', filterIcons);

  /* ==================================================================
     Category tabs
     ================================================================== */

  var catTabs = $('#catTabs');
  var catInd = $('#catInd');
  var catBtns = $$('.cat-tab', catTabs);
  var sections = $$('[data-section]');
  var layouts = [];

  function moveCatInd(btn) {
    catInd.style.left = btn.offsetLeft + 'px';
    catInd.style.width = btn.offsetWidth + 'px';
  }

  function selectCat(cat, doScroll) {
    var btn = catBtns.filter(function (b) { return b.dataset.cat === cat; })[0];
    if (!btn) return;
    catBtns.forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    moveCatInd(btn);
    sections.forEach(function (sec) {
      sec.hidden = cat !== 'all' && sec.dataset.section !== cat;
    });
    var wrap = catTabs.parentElement;
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      var target = Math.max(0, btn.offsetLeft - 24);
      if (wrap.scrollTo) wrap.scrollTo({ left: target, behavior: reduce() ? 'auto' : 'smooth' });
    }
    requestAnimationFrame(function () {
      layouts.forEach(function (fn) { fn(); });
    });
    if (doScroll) {
      var anchor = cat === 'all' ? $('#catalog') : $('[data-section="' + cat + '"]');
      if (anchor) {
        var offset = (window.innerWidth <= 700 ? 112 : 122) + 8;
        var top = anchor.getBoundingClientRect().top + window.pageYOffset - offset;
        if (cat === 'all') {
          var catTop = $('#catbar').getBoundingClientRect().top + window.pageYOffset;
          top = catTop;
        }
        window.scrollTo({ top: Math.max(0, top), behavior: reduce() ? 'auto' : 'smooth' });
      }
    }
  }

  catBtns.forEach(function (b) {
    b.addEventListener('click', function () { selectCat(b.dataset.cat, true); });
  });

  /* anchor links to sections switch category first */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#top') { e.preventDefault(); selectCat('all', false); window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' }); return; }
    if (href === '#catalog') { e.preventDefault(); selectCat('all', true); return; }
    var map = { '#icons': 'icons', '#buttons': 'buttons', '#inputs': 'inputs', '#feedback': 'feedback' };
    if (map[href]) { e.preventDefault(); selectCat(map[href], true); }
  });

  window.addEventListener('resize', function () {
    if (window._viRaf) cancelAnimationFrame(window._viRaf);
    window._viRaf = requestAnimationFrame(function () {
      var active = catBtns.filter(function (b) { return b.classList.contains('is-active'); })[0];
      if (active) moveCatInd(active);
      layouts.forEach(function (fn) { fn(); });
    });
  });

  /* ==================================================================
     Action buttons — code toggle + copy
     ================================================================== */

  var copyTimers = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, cb) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { cb(true); }, function () { cb(fallbackCopy(text)); });
    } else {
      cb(fallbackCopy(text));
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.act-btn') : null;
    if (!btn) return;
    var card = btn.closest('.card');
    if (!card) return;
    var action = btn.dataset.action;

    if (action === 'code') {
      var panel = $('.code-panel', card);
      if (!panel) return;
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = $('span', btn);
      if (label) label.textContent = open ? '코드 닫기' : '코드 보기';
      return;
    }

    if (action === 'copy') {
      var codeEl = $('.code-panel code', card);
      if (!codeEl) return;
      var text = codeEl.textContent;
      var labelSpan = $('span', btn);
      var original = btn.dataset.label || (labelSpan ? labelSpan.textContent : '복사');
      copyText(text, function (ok) {
        btn.classList.add('is-copied');
        btn.classList.remove('is-copy-fail');
        btn.innerHTML = I.check + '<span>' + (ok ? '복사됨' : '복사 실패') + '</span>';
        if (!ok) btn.classList.add('is-copy-fail');
        var prev = copyTimers ? copyTimers.get(btn) : btn._t;
        clearTimeout(prev);
        var t = setTimeout(function () {
          btn.classList.remove('is-copied', 'is-copy-fail');
          btn.innerHTML = I.copy + '<span>' + original + '</span>';
        }, 1500);
        if (copyTimers) copyTimers.set(btn, t); else btn._t = t;
      });
    }
  });

  /* ==================================================================
     Component binders
     ================================================================== */

  function bindCompCard(card, bind) {
    if (bind === 'tabs') {
      var tabs = $('.cmp-tabs', card);
      var ind = $('.cmp-tab-ind', tabs);
      var btns = $$('button', tabs);
      var out = $('.cmp-out strong', card);
      function move(btn) {
        if (!btn) return;
        ind.style.left = btn.offsetLeft + 'px';
        ind.style.width = btn.offsetWidth + 'px';
      }
      function select(btn) {
        btns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (out) out.textContent = btn.dataset.tab;
        move(btn);
      }
      btns.forEach(function (b) { b.addEventListener('click', function () { select(b); }); });
      layouts.push(function () { move(tabs.querySelector('.is-active')); });
      requestAnimationFrame(function () { move(tabs.querySelector('.is-active')); });
    }

    if (bind === 'search') {
      var field = $('.cmp-search', card);
      var input = $('input', field);
      var clearBtn = $('.clear', field);
      var out2 = $('.cmp-out strong', card);
      function sync() {
        var v = input.value.trim();
        clearBtn.hidden = !v;
        out2.textContent = v || '—';
      }
      input.addEventListener('input', sync);
      clearBtn.addEventListener('click', function () {
        input.value = '';
        sync();
        input.focus();
      });
    }

    if (bind === 'switch') {
      var sw = $('.cmp-switch', card);
      var lab = $('.sw-label', sw);
      var out3 = $('.cmp-out strong', card);
      sw.addEventListener('click', function () {
        var on = sw.getAttribute('aria-checked') !== 'true';
        sw.setAttribute('aria-checked', on ? 'true' : 'false');
        lab.textContent = on ? '알림 켜짐' : '알림 꺼짐';
        out3.textContent = on ? '켜짐' : '꺼짐';
      });
    }

    if (bind === 'stepper') {
      var box = $('.cmp-stepper', card);
      var qty = $('.qty', box);
      var out4 = $('.cmp-out strong', card);
      var minusBtn = $('button[data-step="-1"]', box);
      var n = 1;
      function render() {
        qty.textContent = n;
        out4.textContent = n + '개';
        minusBtn.disabled = n <= 1;
      }
      $$('button', box).forEach(function (b) {
        b.addEventListener('click', function () {
          n = Math.max(1, Math.min(99, n + Number(b.dataset.step)));
          render();
          qty.classList.remove('is-bump');
          void qty.offsetWidth;
          qty.classList.add('is-bump');
        });
      });
      render();
    }

    if (bind === 'otp') {
      var otp = $('.cmp-otp', card);
      var cells = $$('input', otp);
      var out5 = $('.cmp-out strong', card);
      function update() {
        var filled = cells.filter(function (c) { return c.value.length === 1; }).length;
        out5.textContent = filled + ' / 6 자리';
      }
      cells.forEach(function (c, i) {
        c.addEventListener('input', function () {
          var digits = c.value.replace(/[^0-9]/g, '');
          c.value = digits.slice(-1);
          c.classList.toggle('is-filled', !!c.value);
          if (c.value && cells[i + 1]) cells[i + 1].focus();
          update();
        });
        c.addEventListener('keydown', function (e) {
          if (e.key === 'Backspace') {
            if (c.value) {
              c.value = '';
              c.classList.remove('is-filled');
              update();
            } else if (cells[i - 1]) {
              cells[i - 1].focus();
              cells[i - 1].value = '';
              cells[i - 1].classList.remove('is-filled');
              update();
            }
          } else if (e.key === 'ArrowLeft' && cells[i - 1]) {
            e.preventDefault(); cells[i - 1].focus();
          } else if (e.key === 'ArrowRight' && cells[i + 1]) {
            e.preventDefault(); cells[i + 1].focus();
          }
        });
        c.addEventListener('focus', function () { c.select(); });
      });
      otp.addEventListener('paste', function (e) {
        var text = (e.clipboardData || window.clipboardData).getData('text') || '';
        var digits = text.replace(/[^0-9]/g, '').slice(0, 6);
        if (!digits) return;
        e.preventDefault();
        digits.split('').forEach(function (d, i) {
          cells[i].value = d;
          cells[i].classList.add('is-filled');
        });
        cells[Math.min(digits.length, 5)].focus();
        update();
      });
    }

    if (bind === 'magnet') {
      var stage = $('.comp-stage', card);
      var mag = $('.mb-magnet', card);
      if (!reduce()) {
        stage.addEventListener('pointermove', function (e) {
          var r = stage.getBoundingClientRect();
          var x = Math.max(-12, Math.min(12, (e.clientX - r.left - r.width / 2) * 0.22));
          var y = Math.max(-12, Math.min(12, (e.clientY - r.top - r.height / 2) * 0.22));
          mag.classList.add('is-moving');
          mag.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        });
        stage.addEventListener('pointerleave', function () {
          mag.classList.remove('is-moving');
          mag.style.transform = '';
        });
      }
    }

    if (bind === 'morph') {
      var morph = $('.cmp-morph', card);
      morph.addEventListener('click', function () {
        var open = morph.classList.toggle('is-open');
        morph.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    if (bind === 'counter') {
      var cbox = $('.cmp-counter', card);
      var numEl = $('.num-val', cbox);
      var runBtn = $('.mini-btn', cbox);
      var TARGET = 12480;
      var running = false;
      function run() {
        if (reduce()) { numEl.textContent = TARGET.toLocaleString('ko-KR'); return; }
        if (running) return;
        running = true;
        var start = performance.now();
        var dur = 1100;
        function step(t) {
          var p = Math.min(1, (t - start) / dur);
          var ease = 1 - Math.pow(1 - p, 4);
          numEl.textContent = Math.round(TARGET * ease).toLocaleString('ko-KR');
          if (p < 1) requestAnimationFrame(step); else running = false;
        }
        requestAnimationFrame(step);
      }
      runBtn.addEventListener('click', function () {
        numEl.textContent = '0';
        running = false;
        run();
      });
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { run(); io.disconnect(); }
          });
        }, { threshold: 0.35 });
        io.observe(cbox);
      } else {
        run();
      }
    }

    if (bind === 'faq') {
      var faq = $('.cmp-faq', card);
      var items = $$('.cmp-faq-item', faq);
      items.forEach(function (item) {
        var q = $('.cmp-faq-q', item);
        q.addEventListener('click', function () {
          var willOpen = !item.classList.contains('is-open');
          items.forEach(function (x) {
            var on = x === item && willOpen;
            x.classList.toggle('is-open', on);
            $('.cmp-faq-q', x).setAttribute('aria-expanded', on ? 'true' : 'false');
          });
        });
      });
    }

    if (bind === 'ring') {
      var ring = $('.cmp-ring', card);
      var fg = $('.ring-fg', ring);
      var val = $('.ring-val', ring);
      var C = 2 * Math.PI * 52;
      var pct = 25;
      function renderRing() {
        fg.style.strokeDasharray = String(C);
        fg.style.strokeDashoffset = String(C * (1 - pct / 100));
        val.textContent = pct + '%';
        ring.setAttribute('aria-valuenow', String(pct));
      }
      renderRing();
      $('.mini-btn', card).addEventListener('click', function () {
        pct = (pct + 25) % 125;
        renderRing();
      });
    }

    if (bind === 'toast') {
      var tSpace = $('.cmp-toast-space', card);
      var toast = $('.cmp-toast', tSpace);
      var tBtn = $('.mini-btn', tSpace);
      var tTimer = null;
      tBtn.addEventListener('click', function () {
        toast.classList.add('is-show');
        clearTimeout(tTimer);
        tTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2200);
      });
    }
  }

  $$('.comp-card').forEach(function (card) {
    var id = card.dataset.comp;
    var def = BUTTONS.concat(INPUTS, FEEDBACK).filter(function (x) { return x.id === id; })[0];
    if (def && def.bind) bindCompCard(card, def.bind);
  });

  /* ==================================================================
     Scroll reveal + hero entrance
     ================================================================== */

  function revealNow(el) {
    el.classList.add('is-in');
  }

  if ('IntersectionObserver' in window && !reduce()) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var parent = el.parentElement;
        var idx = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
        var cols = 6;
        if (parent && window.getComputedStyle(parent).display.indexOf('grid') !== -1) {
          var colsStr = window.getComputedStyle(parent).gridTemplateColumns || '';
          cols = Math.max(1, colsStr.trim().split(/\s+/).filter(Boolean).length);
        } else {
          cols = 1;
        }
        el.style.setProperty('--rd', (Math.min(idx % cols, 5) * 40) + 'ms');
        revealNow(el);
        revealObs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    $$('[data-reveal]').forEach(function (el) { revealObs.observe(el); });
  } else {
    $$('[data-reveal]').forEach(revealNow);
  }

  var heroSeqs = $$('.hero-seq');
  if (reduce()) {
    heroSeqs.forEach(function (el) { el.classList.add('is-settled'); });
  } else {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        heroSeqs.forEach(function (el) { el.classList.add('is-settled'); });
      });
    });
  }

  /* ==================================================================
     Init
     ================================================================== */

  root.style.setProperty('--vi-size', state.size + 'px');
  root.style.setProperty('--k', '1');
  syncPlaygroundLabels();
  filterIcons();
  requestAnimationFrame(function () {
    var active = catTabs.querySelector('.cat-tab.is-active');
    if (active) moveCatInd(active);
    layouts.forEach(function (fn) { fn(); });
    catTabs.classList.remove('no-anim');
  });
  setTimeout(function () { playPreview(true); }, 700);

})();
