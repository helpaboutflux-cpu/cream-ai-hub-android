/* Velo Store — editorial storefront for LK Group APKs.
   Pure white, tonal surfaces, one Velo purple accent. */
(function () {
  'use strict';

  var REMOTE_CATALOG = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store/apps.json';
  var REMOTE_BASE = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store/';

  /* ---- LK ID (soft-hub Supabase) ---------------------------------- */
  /* The same account every Lemon soft page and app uses: the store only reads and
     writes one row of `user_sync_data` underneath it (`velostore:devices`). */
  var SB_URL = 'https://dgqagaiaykmrmmyxqtol.supabase.co';
  var SB_KEY = 'sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY';
  var SYNC_TABLE = 'user_sync_data';
  var SYNC_ROW_KEY = 'velostore:devices';
  /* The portal keeps one row of its own: the apps and developer pages the owner
     edits on the web, which the store merges over the public catalogue. */
  var PORTAL_ROW_KEY = 'velostore:portal';
  /* Views and installs land in the shared `launcher_views` table, one row per
     event, under ids that start with `vs.` — the portal reads the same rows. */
  var STATS_TABLE = 'launcher_views';
  var PORTAL_URL = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-portal.html';
  /* Not linked anywhere in the UI: five taps on the store version open it. */
  var ADMIN_URL = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-portal-admin.html';
  var LK_PAGE = 'https://helpaboutflux-cpu.github.io/cream-ai-hub-android/auth.html';
  var LK_BRIDGE = 'velo-store-auth.html';
  var STORE_WEB_PAGE = 'velo-store/index.html';
  var K_SESSION = 'velostore_session';
  var K_LEMON = 'lemon_cloud_session';
  var K_DEVICE = 'velostore_device';
  var K_PREFS = 'velostore_prefs';
  var REFRESH_MARGIN = 90000;

  var ICONS = {
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.6V20h13V9.6"/><path d="M9.5 20v-5.6h5V20"/>',
    person: '<circle cx="12" cy="8.2" r="4"/><path d="M4.5 20.2c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>',
    code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 4.5-3 15"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.7"/>',
    update: '<path d="M20 12a8 8 0 0 1-13.7 5.6"/><path d="M4 12a8 8 0 0 1 13.7-5.6"/><path d="M18 3.5v4h-4"/><path d="M6 20.5v-4h4"/>',
    gamepad: '<path d="M8.2 8.6h7.6a4.6 4.6 0 0 1 4.5 3.7l.7 3.4a2.6 2.6 0 0 1-4.6 2.2l-1.2-1.5H9.8l-1.2 1.5a2.6 2.6 0 0 1-4.6-2.2l.7-3.4a4.6 4.6 0 0 1 3.5-3.7z"/><path d="M9.3 11.4v3M7.8 12.9h3"/><circle cx="15.6" cy="12.2" r="1.05"/><circle cx="17.6" cy="14.4" r="1.05"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    tool: '<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8" cy="17" r="2.3"/>',
    document: '<path d="M6.5 3.5h7l5 5v12h-12z"/><path d="M13.5 3.5v5h5"/><path d="M9.2 13h5.6M9.2 16.5h5.6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.6 3.8 5.5 3.8 8.5s-1.3 5.9-3.8 8.5c-2.5-2.6-3.8-5.5-3.8-8.5S9.5 6.1 12 3.5z"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.4 8.6-2.1 4.7-4.7 2.1 2.1-4.7z"/>',
    archive: '<rect x="4" y="9" width="16" height="11" rx="2.2"/><path d="M3 4.5h18v4.5H3z"/><path d="M10 13.4h4"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    download: '<path d="M12 4.5v10.5"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20h15"/>',
    launch: '<path d="M14 5h5v5"/><path d="M19 5l-8 8"/><path d="M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10"/>',
    upload: '<path d="M12 16V5"/><path d="m7.5 9 4.5-4.5L16.5 9"/><path d="M4.5 20h15"/>',
    box: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4"/><path d="M12 11v10"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m8.8 12.2 2.3 2.3 4.2-4.4"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.5 3.5v3.6h-3.6"/><path d="M6.5 20.5v-3.6h3.6"/>',
    phone: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 18.6h2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="7.9" r=".9"/>',
    spark: '<path d="M12 3.6 13.6 9 19 10.6 13.6 12.2 12 17.6 10.4 12.2 5 10.6 10.4 9z"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    tag: '<path d="M20.5 13.2 13.2 20.5a2 2 0 0 1-2.8 0L3.5 13.7V3.5h10.2l6.8 6.9a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/>',
    sliders: '<path d="M4 6.5h6M14 6.5h6M4 12h2.5M10.5 12h9.5M4 17.5h8.5M16.5 17.5h3.5"/><circle cx="12" cy="6.5" r="2"/><circle cx="8.5" cy="12" r="2"/><circle cx="14.5" cy="17.5" r="2"/>',
    eye: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    check: '<path d="m5 12.5 4.4 4.4L19 7.6"/>',
    devices: '<rect x="2.8" y="4.8" width="12.4" height="9.4" rx="1.8"/><path d="M6.2 18h5.6M9 14.2V18"/><rect x="16.6" y="8.2" width="4.9" height="11.2" rx="1.5"/><path d="M18.7 17.2h.7"/>',
    layers: '<path d="M12 3.8 4 8l8 4.2L20 8z"/><path d="m4 12.2 8 4.2 8-4.2"/><path d="m4 16.4 8 4.2 8-4.2"/>',
    star: '<path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
    logout: '<path d="M14.5 5H18a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 19h-3.5"/><path d="m10 8-4 4 4 4"/><path d="M6 12h9"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2L18 18M18 6l-1.8 1.8M7.8 16.2L6 18"/>',
    share: '<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.7 10.8l6.6-3.9M8.7 13.2l6.6 3.9"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M17 4.5v3M15.5 6h3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>'
  };

  /* Velo UI 실시간 키트(velo-ui/)의 애니메이션 아이콘 — 정지 상태는 ICONS와 같은 선형 SVG이고,
     탭할 때만 1회(.play) 재생된다. 좌표와 클래스는 velo-ui/app.js와 동일 기준. */
  var ANIM_ICONS = {
    search: '<circle class="a-pop" cx="11" cy="11" r="6.5"/><path class="a-arc" style="transform-box:view-box;transform-origin:15.8px 15.8px;--rot:28deg" d="M15.8 15.8L20 20"/>',
    bell: '<g class="a-swing" style="transform-origin:50% 12%"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></g>',
    home: '<path class="a-pop" d="M3.5 10.5 12 3.5l8.5 7"/><path class="a-draw" pathLength="1" d="M5.5 9.6V20h13V9.6"/><path class="a-draw a-delay" pathLength="1" d="M9.5 20v-5.6h5V20"/>',
    person: '<circle class="a-pop" cx="12" cy="8.2" r="4"/><path class="a-draw a-delay" pathLength="1" d="M4.5 20.2c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>',
    code: '<path class="a-slide-l" d="m8 7-5 5 5 5"/><path class="a-slide-r" d="m16 7 5 5-5 5"/><path class="a-pulse" d="m13.5 4.5-3 15"/>',
    refresh: '<g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.5 3.5v3.6h-3.6"/><path d="M6.5 20.5v-3.6h3.6"/></g>',
    update: '<g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><path d="M20 12a8 8 0 0 1-13.7 5.6"/><path d="M4 12a8 8 0 0 1 13.7-5.6"/><path d="M18 3.5v4h-4"/><path d="M6 20.5v-4h4"/></g>',
    grid: '<rect class="a-pop" x="3.5" y="3.5" width="7" height="7" rx="1.7"/><rect class="a-pop a-delay" x="13.5" y="3.5" width="7" height="7" rx="1.7"/><rect class="a-pop a-delay2" x="3.5" y="13.5" width="7" height="7" rx="1.7"/><rect class="a-pop" x="13.5" y="13.5" width="7" height="7" rx="1.7"/>',
    gamepad: '<path d="M8.2 8.6h7.6a4.6 4.6 0 0 1 4.5 3.7l.7 3.4a2.6 2.6 0 0 1-4.6 2.2l-1.2-1.5H9.8l-1.2 1.5a2.6 2.6 0 0 1-4.6-2.2l.7-3.4a4.6 4.6 0 0 1 3.5-3.7z"/><path class="a-pulse" d="M9.3 11.4v3M7.8 12.9h3"/><circle class="a-pop a-delay" cx="15.6" cy="12.2" r="1.05"/><circle class="a-pop a-delay2" cx="17.6" cy="14.4" r="1.05"/>',
    music: '<g class="a-bounce-y"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></g>',
    tool: '<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle class="a-pop" cx="15.5" cy="7" r="2.3"/><circle class="a-pop a-delay" cx="8" cy="17" r="2.3"/>',
    document: '<path d="M6.5 3.5h7l5 5v12h-12z"/><path class="a-draw" pathLength="1" d="M13.5 3.5v5h5"/><path class="a-draw a-delay" pathLength="1" d="M9.2 13h5.6M9.2 16.5h5.6"/>',
    globe: '<g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.6 3.8 5.5 3.8 8.5s-1.3 5.9-3.8 8.5c-2.5-2.6-3.8-5.5-3.8-8.5S9.5 6.1 12 3.5z"/></g>',
    download: '<g class="a-drop"><path d="M12 4.5v10.5"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/></g><path d="M4.5 20h15"/>',
    share: '<circle class="a-pop" cx="17.5" cy="5.5" r="2.5"/><circle class="a-pop a-delay" cx="6.5" cy="12" r="2.5"/><circle class="a-pop a-delay2" cx="17.5" cy="18.5" r="2.5"/><path class="a-draw" pathLength="1" d="M8.7 10.8l6.6-3.9M8.7 13.2l6.6 3.9"/>',
    copy: '<rect class="a-shift" x="8.5" y="8.5" width="11" height="11" rx="2"/><path class="a-shift a-delay" d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    launch: '<g class="a-slide-r"><path d="M14 5h5v5"/><path d="M19 5l-8 8"/></g><path d="M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path class="a-draw" pathLength="1" d="m8.8 12.2 2.3 2.3 4.2-4.4"/>',
    spark: '<path class="a-spin" style="transform-box:view-box;transform-origin:12px 12px" d="M12 3.6 13.6 9 19 10.6 13.6 12.2 12 17.6 10.4 12.2 5 10.6 10.4 9z"/>',
    sliders: '<path d="M4 6.5h6M14 6.5h6M4 12h2.5M10.5 12h9.5M4 17.5h8.5M16.5 17.5h3.5"/><circle class="a-pop" cx="12" cy="6.5" r="2"/><circle class="a-pop a-delay" cx="8.5" cy="12" r="2"/><circle class="a-pop a-delay2" cx="14.5" cy="17.5" r="2"/>',
    phone: '<g class="a-float"><rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 18.6h2"/></g>',
    devices: '<g class="a-pop"><rect x="2.8" y="4.8" width="12.4" height="9.4" rx="1.8"/><path d="M6.2 18h5.6M9 14.2V18"/><rect x="16.6" y="8.2" width="4.9" height="11.2" rx="1.5"/><path d="M18.7 17.2h.7"/></g>',
    tag: '<path d="M20.5 13.2 13.2 20.5a2 2 0 0 1-2.8 0L3.5 13.7V3.5h10.2l6.8 6.9a2 2 0 0 1 0 2.8Z"/><circle class="a-pop" cx="7.5" cy="7.5" r="1.2"/>',
    box: '<g class="a-pop"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4"/><path d="M12 11v10"/></g>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/><rect class="a-pop" x="7.4" y="12.6" width="4" height="3.6" rx="0.8"/>',
    eye: '<g class="a-pulse"><path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z"/><circle class="a-pop" cx="12" cy="12" r="2.8"/></g>',
    star: '<g class="a-arc" style="--rot:72deg"><path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/></g>',
    layers: '<g class="a-pop"><path d="M12 3.8 4 8l8 4.2L20 8z"/><path d="m4 12.2 8 4.2 8-4.2"/><path d="m4 16.4 8 4.2 8-4.2"/></g>',
    check: '<path class="a-draw" pathLength="1" d="m5 12.5 4.4 4.4L19 7.6"/>',
    logout: '<path d="M14.5 5H18a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 19h-3.5"/><path class="a-slide-l" d="m10 8-4 4 4 4"/><path class="a-draw" pathLength="1" d="M6 12h9"/>',
    info: '<circle class="a-pulse" cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle class="a-pop" cx="12" cy="7.9" r=".9"/>',
    back: '<path class="a-slide-l" d="M15 5 8 12l7 7"/>',
    close: '<path class="a-pop" d="m6 6 12 12M18 6 6 18"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2L18 18M18 6l-1.8 1.8M7.8 16.2L6 18"/></g>',
    moon: '<path class="a-arc" style="--rot:-16deg" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path class="a-pop" d="M17 4.5v3M15.5 6h3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><g class="a-spin" style="transform-box:view-box;transform-origin:12px 12px"><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/></g>',
    chev: '<path class="a-slide-r" d="m9 5 7 7-7 7"/>',
    compass: '<circle class="a-pop" cx="12" cy="12" r="8.5"/><g class="a-arc" style="transform-box:view-box;transform-origin:12px 12px;--rot:40deg"><path d="m15.4 8.6-2.1 4.7-4.7 2.1 2.1-4.7z"/></g>',
    archive: '<g class="a-pop"><rect x="4" y="9" width="16" height="11" rx="2.2"/><path d="M3 4.5h18v4.5H3z"/></g><path class="a-draw" pathLength="1" d="M10 13.4h4"/>',
    pin: '<g class="a-pop"><path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z"/></g><circle class="a-pop a-delay" cx="12" cy="10" r="2.3"/>'
  };

  var CATS = [
    { id: 'all', label: '전체', icon: 'grid' },
    { id: 'updates', label: '업데이트', icon: 'update' },
    { id: 'games', label: '게임', icon: 'gamepad' },
    { id: 'media', label: '미디어', icon: 'music' },
    { id: 'docs', label: '문서', icon: 'document' },
    { id: 'utility', label: '유틸리티', icon: 'tool' },
    { id: 'internet', label: '인터넷', icon: 'globe' },
    { id: 'maps', label: '지도', icon: 'pin' }
  ];

  /* Real artwork shipped in velo-store/art for the spotlight card; the first real
     screenshot is used when an app has one, otherwise its own icon. */
  var ART = { 'hello-city': 'art/hello-city-hero.webp', 'isle-survival': 'art/isle-survival-hero.webp' };

  var DEMO_INSTALLED = [
    { packageName: 'com.velomusic.app', versionName: '2.14.8', versionCode: 53, label: 'VeloMusic' },
    { packageName: 'com.lkgroup.folio', versionName: '1.0.2', versionCode: 3, label: 'Folio' },
    { packageName: 'com.cream.browser.debug', versionName: '2.4.2', versionCode: 21, label: 'Creamy Browser' }
  ];

  var params = new URLSearchParams(location.search);
  var state = {
    native: false,
    demo: params.has('demo'),
    offline: params.has('offline'),
    apps: [],
    byId: new Map(),
    updatedAt: '',
    installed: {},
    demoInstalled: null,
    canInstall: true,
    device: null,
    storeVersion: '1.0.1',
    storeVersionCode: 2,
    storeRelease: null,
    storeInstall: null,
    tab: 'home',
    searchReturn: 'home',
    devOrigin: 'me',
    tabDir: 0,
    detailId: null,
    detailOpen: false,
    detailOrigin: null,
    detailCloseAnim: null,
    category: 'all',
    query: '',
    spot: 0,
    sliding: false,
    installs: {},
    lastChecked: null,
    simTimers: {},

    /* account + cloud sync */
    auth: { session: null, busy: false, syncing: false, error: '', lastSyncAt: null, pulledAt: null },
    deviceId: '',
    sync: { devices: [], installRequests: [], updatedAt: '', loaded: false },
    /* the owner's portal row, merged over the catalogue when signed in */
    portal: { value: null, loaded: false, at: '' },
    /* view / install counts from launcher_views */
    stats: { rows: [], loaded: false, loading: false, error: '', at: 0 },
    /* the developer console opens only after the LK session is confirmed */
    devAuth: { status: 'idle' },
    sheet: { open: false, appId: null, sendingTo: '' },
    viewStack: [],
    devName: '',
    remoteLaunch: null,
    developers: {},
    prefs: { notify: true, theme: 'system' },
    theme: 'light',
    nativeDark: null,
    focusSearch: false,
    lastTab: '',
    booted: false,
    pendingUpdateTap: null
  };

  if (params.has('store')) {
    state.storeVersion = params.get('store') || state.storeVersion;
    state.storeVersionCode = Number(params.get('storeCode')) || storeCodeFromName(state.storeVersion);
  }

  var appEl = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function ic(name) {
    var live = ANIM_ICONS[name];
    if (live && !reducedMotion()) {
      return '<svg class="ic vi vi-' + name + '" viewBox="0 0 24 24" aria-hidden="true">' + live + '</svg>';
    }
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  var playTimers = new WeakMap();
  /** 탭할 때만 1회 재생 — 정지 상태에서는 아무 애니메이션도 돌지 않는다. */
  function playIcon(svg) {
    if (!svg || !svg.classList || !svg.classList.contains('vi') || reducedMotion()) return;
    svg.classList.remove('play');
    void svg.getBoundingClientRect();
    svg.classList.add('play');
    var prev = playTimers.get(svg);
    if (prev) clearTimeout(prev);
    playTimers.set(svg, setTimeout(function () { svg.classList.remove('play'); }, 1120));
  }

  function playIconsIn(root) {
    if (!root || !root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('svg.ic.vi'), playIcon);
  }

  /** 탭 직후 화면이 다시 그려지는 버튼(업데이트 확인·동기화)은 새 버튼에서 아이콘을 1회 재생한다. */
  function replayIcon(selector) {
    var host = document.getElementById('main');
    var svg = host ? host.querySelector(selector + ' svg.ic.vi') : null;
    if (svg) playIcon(svg);
  }

  /* Water Flow 표면: 주 버튼을 탭/호버하면 광택이 한 번 흐른다. */
  var wfTimers = new WeakMap();
  function waterFlowPlay(el) {
    if (!el || !el.classList || reducedMotion()) return;
    el.classList.remove('wf-play');
    void el.getBoundingClientRect();
    el.classList.add('wf-play');
    var prev = wfTimers.get(el);
    if (prev) clearTimeout(prev);
    wfTimers.set(el, setTimeout(function () { el.classList.remove('wf-play'); }, 440));
  }

  function arrowSlot(cls) {
    var a = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    return '<span class="arrow-slot' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + a + a + '</span>';
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtSize(bytes) {
    if (!bytes) return '';
    var mb = bytes / 1000000;
    return (mb >= 100 ? Math.round(mb) : mb.toFixed(1)) + 'MB';
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    return p[0] + '. ' + Number(p[1]) + '. ' + Number(p[2]);
  }

  function versionLabel(app) {
    if (app.type === 'web') return app.versionName || '웹 앱';
    return 'v' + app.versionName;
  }

  function catLabel(id) {
    var c = CATS.filter(function (x) { return x.id === id; })[0];
    return c ? c.label : id;
  }

  function catIcon(id) {
    var c = CATS.filter(function (x) { return x.id === id; })[0];
    return c ? c.icon : 'grid';
  }

  /* Small inline icon + text pair used in meta lines (version, size, category). */
  function metaPiece(icon, html) {
    return '<span class="rmeta">' + ic(icon) + '<span>' + html + '</span></span>';
  }

  function pillLabel(act) {
    return (act.icon ? ic(act.icon) : '') + '<span class="pill-label">' + act.label + '</span>';
  }

  function resolveAsset(base, path) {
    if (!path) return '';
    if (/^https?:\/\//.test(path)) return path;
    if (!base) return path;
    return base.replace(/\/?$/, '/') + path.replace(/^\//, '');
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ------------------------------------------------------------------ */
  /* catalog & installed apps                                            */
  /* ------------------------------------------------------------------ */

  function artFor(app, base) {
    var p = ART[app.id];
    if (p) return { kind: 'wide', src: resolveAsset(base, p) };
    if (app._shots && app._shots.length) return { kind: 'shot', src: app._shots[0] };
    return { kind: 'icon', src: app._icon };
  }

  function applyCatalog(data, base) {
    state.updatedAt = data.updatedAt || '';
    state.storeRelease = data.storeRelease || null;
    state.developers = data.developers || {};
    state.apps = (data.apps || []).map(function (a) {
      var copy = Object.assign({}, a);
      copy._icon = resolveAsset(base, a.icon);
      copy._shots = (a.screenshots || []).map(function (s) { return resolveAsset(base, s); });
      copy._art = artFor(copy, base);
      return copy;
    });
    state.byId = new Map(state.apps.map(function (a) { return [a.id, a]; }));
  }

  async function fetchRemoteCatalog() {
    if (state.offline) return null;
    try {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 5000);
      var res = await fetch(REMOTE_CATALOG + '?t=' + Date.now(), { cache: 'no-store', signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        var json = await res.json();
        if (json && Array.isArray(json.apps) && json.apps.length) return json;
      }
    } catch (e) { /* fall through */ }
    if (state.native) {
      try {
        var text = window.VeloStore.fetchText(REMOTE_CATALOG + '?t=' + Date.now());
        if (text) {
          var parsed = JSON.parse(text);
          if (parsed && Array.isArray(parsed.apps) && parsed.apps.length) return parsed;
        }
      } catch (e2) { /* fall through */ }
    }
    return null;
  }

  async function loadCatalog(forceRemote) {
    var remote = await fetchRemoteCatalog();
    if (remote) {
      applyCatalog(remote, REMOTE_BASE);
      return 'remote';
    }
    var res = await fetch('data/apps.json', { cache: 'no-store' });
    var bundled = await res.json();
    applyCatalog(bundled, '');
    return 'bundled';
  }

  function parseInstalled(raw) {
    var out = {};
    (raw || []).forEach(function (p) {
      if (!p || !p.packageName) return;
      out[p.packageName] = {
        packageName: p.packageName,
        versionName: p.versionName || '',
        versionCode: Number(p.versionCode) || 0,
        label: p.label || p.packageName
      };
    });
    return out;
  }

  function refreshInstalled() {
    if (state.native) {
      try {
        state.installed = parseInstalled(JSON.parse(window.VeloStore.getInstalledApps() || '[]'));
      } catch (e) { state.installed = {}; }
      try { state.canInstall = !!window.VeloStore.canRequestPackageInstalls(); } catch (e3) { state.canInstall = true; }
    } else if (state.demo) {
      state.installed = parseInstalled(state.demoInstalled || DEMO_INSTALLED);
      state.canInstall = true;
    } else {
      state.installed = {};
      state.canInstall = true;
    }
  }

  /* ------------------------------------------------------------------ */
  /* LK account                                                          */
  /* ------------------------------------------------------------------ */

  function readStore(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function writeStore(key, value) {
    try {
      if (value === null || value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* private mode */ }
  }

  function nativeInfo() {
    if (!state.native) return {};
    try { return JSON.parse(window.VeloStore.getDeviceInfo() || '{}') || {}; } catch (e) { return {}; }
  }

  /** One id per install, made here the first time and then kept. */
  function deviceId() {
    if (state.deviceId) return state.deviceId;
    var id = '';
    if (state.native) id = String(nativeInfo().deviceId || '');
    if (!id) {
      var saved = readStore(K_DEVICE);
      id = saved && saved.id ? String(saved.id) : '';
    }
    if (!id) {
      id = 'vs-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      writeStore(K_DEVICE, { id: id, at: Date.now() });
    }
    state.deviceId = id;
    return id;
  }

  function deviceName() {
    var info = state.device || {};
    if (info.model) return String(info.model);
    return state.native ? '이 기기' : '웹 브라우저';
  }

  function authUser() {
    var s = state.auth.session;
    return s && s.user ? s.user : null;
  }

  function accountName() {
    var u = authUser();
    if (!u) return '';
    var meta = u.user_metadata || {};
    var keys = ['full_name', 'name', 'display_name', 'nickname'];
    for (var i = 0; i < keys.length; i++) {
      var v = meta[keys[i]];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    var mail = String(u.email || '');
    return mail.indexOf('@') > 0 ? mail.split('@')[0] : mail;
  }

  function accountEmail() {
    var u = authUser();
    return u ? String(u.email || '') : '';
  }

  function accountInitial() {
    var n = accountName() || accountEmail();
    return n ? n.trim().charAt(0).toUpperCase() : '·';
  }

  function signedIn() { return !!(state.auth.session && state.auth.session.access_token); }

  /* A session is `{access_token, refresh_token, expires_at, user}` — the shape
     lemon-cloud.js keeps for every LK page, so a browser tab and the app agree. */
  function saveSession(session) {
    state.auth.session = session && session.access_token ? session : null;
    writeStore(K_SESSION, state.auth.session);
    if (state.native && window.VeloStore) {
      try {
        if (!state.auth.session) {
          if (window.VeloStore.clearAuthSession) window.VeloStore.clearAuthSession();
        } else if (window.VeloStore.setAuthSession) {
          window.VeloStore.setAuthSession(JSON.stringify({
            access_token: state.auth.session.access_token,
            refresh_token: state.auth.session.refresh_token || '',
            expires_at: Number(state.auth.session.expires_at) || 0,
            user_id: authUser() ? String(authUser().id || '') : '',
            email: accountEmail(),
            name: accountName(),
            device_id: deviceId()
          }));
        }
      } catch (e) { /* the background check simply stays off */ }
    }
  }

  function loadSession() {
    var s = readStore(K_SESSION);
    /* The web build sits on the same origin as auth.html, so the session the LK pages
       already keep in this browser is the one to use — nothing to log in again. */
    if (!s || !s.access_token) {
      var lemon = readStore(K_LEMON);
      if (lemon && lemon.access_token) {
        s = { access_token: lemon.access_token, refresh_token: lemon.refresh_token || '',
              expires_at: Number(lemon.expires_at) || 0, user: lemon.user || null };
      }
    }
    state.auth.session = s && s.access_token ? s : null;
    return state.auth.session;
  }

  function tokenIsFresh() {
    var s = state.auth.session;
    if (!s || !s.access_token) return false;
    var exp = Number(s.expires_at) || 0;
    return !exp || Date.now() < exp - REFRESH_MARGIN;
  }

  function refreshSession() {
    var s = state.auth.session;
    if (!s || !s.refresh_token) return Promise.reject(new Error('no-refresh-token'));
    return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (res) {
      if (!res.ok) throw new Error('refresh-' + res.status);
      return res.json();
    }).then(function (d) {
      var next = {
        access_token: d.access_token,
        refresh_token: d.refresh_token || s.refresh_token,
        expires_at: d.expires_in ? Date.now() + d.expires_in * 1000 : 0,
        user: d.user || s.user
      };
      saveSession(next);
      return next;
    });
  }

  /** A fresh access token, or a rejection that means 'sign in again'. */
  async function accessToken() {
    if (!signedIn()) throw new Error('login-required');
    if (tokenIsFresh()) return state.auth.session.access_token;
    try {
      var refreshed = await refreshSession();
      return refreshed.access_token;
    } catch (e) {
      saveSession(null);
      throw new Error('login-expired');
    }
  }

  async function sbRest(path, options) {
    var token = await accessToken();
    var opts = options || {};
    var headers = Object.assign({
      apikey: SB_KEY,
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    }, opts.headers || {});
    var res = await fetch(SB_URL + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: 'no-store'
    });
    if (res.status === 401 || res.status === 403) {
      saveSession(null);
      throw new Error('login-expired');
    }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  function sbGetRow() {
    return sbRest(SYNC_TABLE + '?select=value,updated_at&key=eq.' +encodeURIComponent(SYNC_ROW_KEY));
  }

  async function sbPutRow(value) {
    var user = authUser() || {};
    var row = {
      user_id: String(user.id || ''),
      key: SYNC_ROW_KEY,
      value: value,
      updated_at: new Date().toISOString()
    };
    try {
      await sbRest(SYNC_TABLE + '?on_conflict=user_id,key', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: [row]
      });
      return;
    } catch (e) {
      /* No unique pair on the table, or a policy that only allows updates:
         change the row we know is there, and insert when it is not. */
      var filter = '?user_id=eq.' + encodeURIComponent(row.user_id) +
        '&key=eq.' + encodeURIComponent(SYNC_ROW_KEY);
      var patched = await sbRest(SYNC_TABLE + filter, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: { value: value, updated_at: row.updated_at }
      }).catch(function () { return undefined; });
      if (patched === undefined) throw e;
      if (Array.isArray(patched) && patched.length) return;
      await sbRest(SYNC_TABLE, {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: [row]
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* view · install counts (the shared launcher_views table)             */
  /* ------------------------------------------------------------------ */

  function deviceType() {
    var w = Math.min(window.innerWidth || 0, (window.screen && window.screen.width) || 0);
    if (w && w < 600) return 'mobile';
    if (w && w < 1024) return 'tablet';
    return 'desktop';
  }

  /* One row per event, sent and forgotten: a count never blocks the screen. */
  function statsHit(appId, event) {
    if (state.offline) return;
    var slug = String(appId || '').replace(/[^a-z0-9-]/gi, '');
    if (!slug) return;
    var siteId = 'vs.app.' + slug + '.' + String(event || 'view');
    try {
      fetch(SB_URL + '/rest/v1/' + STATS_TABLE, {
        method: 'POST',
        headers: {
          apikey: SB_KEY,
          Authorization: 'Bearer ' + SB_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify([{ site_id: siteId, device_type: deviceType(), referrer: state.native ? 'app' : 'web' }]),
        keepalive: true
      }).catch(function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }

  async function fetchStats() {
    if (state.stats.loading) return;
    state.stats.loading = true;
    try {
      var res = await fetch(SB_URL + '/rest/v1/' + STATS_TABLE +
        '?select=site_id,device_type,created_at&site_id=like.vs.*&order=created_at.desc&limit=5000',
        { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var rows = await res.json();
      state.stats.rows = Array.isArray(rows) ? rows : [];
      state.stats.error = '';
    } catch (e) {
      state.stats.rows = [];
      state.stats.error = '기록을 불러오지 못했어요';
    }
    state.stats.loading = false;
    state.stats.loaded = true;
    state.stats.at = Date.now();
  }

  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function statsSummary() {
    var out = {
      views: 0, installs: 0, downloads: 0, opens: 0, todayViews: 0, todayInstalls: 0,
      apps: {}, devices: { mobile: 0, tablet: 0, desktop: 0 }, days: []
    };
    var now = new Date();
    var labels = ['일', '월', '화', '수', '목', '금', '토'];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      out.days.push({ key: dayKey(d), label: labels[d.getDay()], views: 0, installs: 0 });
    }
    var byDay = {};
    out.days.forEach(function (d) { byDay[d.key] = d; });
    var todayKey = out.days[out.days.length - 1].key;

    state.stats.rows.forEach(function (r) {
      var parts = String(r.site_id || '').split('.');
      if (parts.length < 4 || parts[0] !== 'vs') return;
      var appId = parts[1] === 'store' ? 'velo-store' : parts[2];
      var ev = parts[3];
      var bucket = out.apps[appId] || (out.apps[appId] = { views: 0, installs: 0, downloads: 0, opens: 0, todayViews: 0, todayInstalls: 0 });
      var key = dayKey(new Date(r.created_at));
      var day = byDay[key];
      var today = key === todayKey;
      if (ev === 'view') {
        out.views++; bucket.views++;
        if (day) day.views++;
        if (today) { out.todayViews++; bucket.todayViews++; }
      } else if (ev === 'install') {
        out.installs++; bucket.installs++;
        if (day) day.installs++;
        if (today) { out.todayInstalls++; bucket.todayInstalls++; }
      } else if (ev === 'download') {
        out.downloads++; bucket.downloads++;
      } else if (ev === 'open') {
        out.opens++; bucket.opens++;
      } else {
        return;
      }
      var dt = String(r.device_type || '');
      if (out.devices[dt] !== undefined) out.devices[dt]++;
    });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* the portal's row: edited apps and developer pages                   */
  /* ------------------------------------------------------------------ */

  function portalAsset(path) {
    if (!path) return '';
    return /^https?:\/\//i.test(path) ? path : resolveAsset(REMOTE_BASE, path);
  }

  /* A portal app with no icon of its own still gets a square, not a broken image. */
  function portalIconFallback(name) {
    var ch = String(name || 'V').replace(/[<>&"']/g, '').trim().charAt(0) || 'V';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#f2ecfe"/>' +
      '<text x="32" y="43" font-family="sans-serif" font-size="30" font-weight="700" fill="#5b21b6" text-anchor="middle">' + ch + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* True when the public catalogue's release is ahead of the owner's portal row.
     The portal row edits metadata; it must never roll a newer release back — before
     v1.0.12 a stale row overwrote the fresh apps.json right after boot and the
     updates that had just shown up disappeared again. */
  function portalBaseIsNewer(baseApp, r) {
    var base = baseApp || {};
    var row = r || {};
    var baseCode = Number(base.versionCode) || 0;
    var rowCode = Number(row.versionCode) || 0;
    if (baseCode && rowCode) return baseCode > rowCode;
    if (baseCode && !rowCode && !row.versionName) return true;
    return cmpVersion(base.versionName, row.versionName) > 0;
  }

  var PORTAL_META_KEYS = ['name', 'packageName', 'tagline', 'description', 'category', 'developer'];
  var PORTAL_RELEASE_KEYS = ['versionName', 'whatsNew', 'apkUrl'];

  function mergePortalApp(baseApp, r) {
    var base = baseApp || {};
    var row = r || {};
    var baseIsNewer = portalBaseIsNewer(base, row);
    var merged = Object.assign({}, base);
    (baseIsNewer ? PORTAL_META_KEYS : PORTAL_META_KEYS.concat(PORTAL_RELEASE_KEYS)).forEach(function (k) {
      if (typeof row[k] === 'string' && row[k]) merged[k] = row[k];
    });
    if (baseIsNewer) {
      /* The newer catalogue stays: version, size, APK link, release notes and date
         are the catalogue's. Only the portal's metadata is laid on top. */
      if (base.developer && (!row.developer || row.developer === base.developer)) merged.developer = base.developer;
    } else {
      if (Number(row.versionCode)) merged.versionCode = Number(row.versionCode);
      if (Number(row.sizeBytes)) merged.sizeBytes = Number(row.sizeBytes);
      if (row.updatedAt) merged.updatedAt = row.updatedAt;
    }
    if (typeof row.featured === 'boolean') merged.featured = row.featured;
    merged.type = row.type ? (row.type === 'web' ? 'web' : 'apk') : (base.type === 'web' ? 'web' : 'apk');
    merged._icon = portalAsset(row.icon) || portalAsset(base.icon) || portalIconFallback(row.name || base.name);
    merged._shots = (Array.isArray(row.screenshots) && row.screenshots.length
      ? row.screenshots : (base.screenshots || [])).map(portalAsset);
    merged._portal = true;
    return merged;
  }

  /* Published rows in the owner's portal row win over the public catalogue,
     hidden ones drop out, and new ones join the store. */
  function applyPortalRegistry() {
    var reg = state.portal.value;
    if (!reg || !Array.isArray(reg.apps)) return;
    var edited = {};
    reg.apps.forEach(function (r) { if (r && r.id) edited[r.id] = r; });
    var next = [];
    state.apps.forEach(function (a) {
      var r = edited[a.id];
      if (r && r.status === 'hidden') return;
      next.push(r && r.status === 'published' ? mergePortalApp(a, r) : a);
    });
    reg.apps.forEach(function (r) {
      if (!r || !r.id || r.status !== 'published') return;
      if (state.apps.some(function (a) { return a.id === r.id; })) return;
      var fresh = mergePortalApp({ id: r.id, type: r.type === 'web' ? 'web' : 'apk' }, r);
      if (fresh.name && (fresh.apkUrl || fresh.type === 'web')) next.push(fresh);
    });
    state.apps = next;
    state.byId = new Map(state.apps.map(function (a) { return [a.id, a]; }));
    if (reg.developers && typeof reg.developers === 'object') {
      state.developers = Object.assign({}, state.developers, reg.developers);
    }
  }

  async function pullPortalRegistry() {
    if (!signedIn()) return;
    try {
      var row = await sbRest(SYNC_TABLE + '?select=value,updated_at&key=eq.' + encodeURIComponent(PORTAL_ROW_KEY));
      var first = Array.isArray(row) ? row[0] : row;
      state.portal.value = first && first.value && typeof first.value === 'object' ? first.value : null;
      state.portal.at = (first && first.updated_at) || '';
    } catch (e) { /* the catalogue alone is still a working store */ }
    state.portal.loaded = true;
    applyPortalRegistry();
  }

  /* ------------------------------------------------------------------ */
  /* the shared row                                                      */
  /* ------------------------------------------------------------------ */

  function myDeviceEntry() {
    var info = state.device || {};
    var apps = state.apps.filter(function (a) {
      return a.type !== 'web' && state.installed[a.packageName];
    }).map(function (a) {
      var inst = state.installed[a.packageName];
      return {
        appId: a.id,
        packageName: a.packageName,
        name: a.name,
        versionName: inst.versionName || '',
        versionCode: Number(inst.versionCode) || 0
      };
    });
    return {
      deviceId: deviceId(),
      name: deviceName(),
      model: String(info.model || ''),
      manufacturer: String(info.manufacturer || ''),
      os: String(info.android || ''),
      sdk: Number(info.sdk) || 0,
      storeVersion: state.storeVersion,
      storeVersionCode: Number(state.storeVersionCode) || 0,
      apps: apps,
      updatedAt: new Date().toISOString()
    };
  }

  function normaliseRow(raw) {
    var value = raw && typeof raw === 'object' ? raw : {};
    var devices = Array.isArray(value.devices) ? value.devices.filter(function (d) { return d && d.deviceId; }) : [];
    var requests = Array.isArray(value.installRequests) ? value.installRequests.filter(function (r) { return r && r.id; }) : [];
    return { value: value, devices: devices, installRequests: requests };
  }

  function otherDevices() {
    var mine = deviceId();
    return state.sync.devices.filter(function (d) { return d.deviceId !== mine; });
  }

  function pendingRequests() {
    var mine = deviceId();
    return state.sync.installRequests.filter(function (r) {
      return r && r.targetDeviceId === mine && r.status === 'pending';
    });
  }

  function requestsSentByMe() {
    var mine = deviceId();
    return state.sync.installRequests.filter(function (r) { return r && r.fromDeviceId === mine; });
  }

  function applySyncRow(row) {
    var parsed = normaliseRow(row && row.value ? row.value : null);
    state.sync.devices = parsed.devices;
    state.sync.installRequests = parsed.installRequests;
    state.sync.updatedAt = (row && row.updated_at) || '';
    state.sync.loaded = true;
    if (!state.auth.pulledAt) state.auth.pulledAt = Date.now();
  }

  /** Read the row, put this device's entry in it, keep every other device and request. */
  async function syncDevices(options) {
    var opts = options || {};
    if (!signedIn()) return { ok: false, reason: 'signed-out' };
    if (state.auth.syncing && !opts.force) return { ok: false, reason: 'busy' };
    state.auth.syncing = true;
    state.auth.error = '';
    paintAccount();
    try {
      var row = await sbGetRow();
      applySyncRow(Array.isArray(row) ? row[0] : row);
      var devices = state.sync.devices.slice();
      var mine = myDeviceEntry();
      /* A browser tab is not a device: only the app puts itself in the list. */
      var idx = -1;
      if (state.native) {
        for (var i = 0; i < devices.length; i++) if (devices[i].deviceId === mine.deviceId) idx = i;
        if (idx >= 0) devices[idx] = Object.assign({}, devices[idx], mine);
        else devices.push(mine);
      }

      var now = Date.now();
      var requests = state.sync.installRequests.filter(function (r) {
        if (r.status !== 'pending' && r.status !== 'sent') {
          var at = Date.parse(r.completedAt || r.createdAt || '') || 0;
          if (at && now - at > 7 * 86400000) return false;
        }
        return true;
      }).slice(-40);

      var next = {
        v: 1,
        service: 'velostore',
        updatedAt: new Date().toISOString(),
        devices: devices,
        installRequests: requests
      };
      if (opts.push !== false) await sbPutRow(next);
      state.sync.devices = devices;
      state.sync.installRequests = requests;
      state.sync.value = next;
      state.auth.lastSyncAt = Date.now();
      state.auth.syncing = false;
      paintAccount();
      return { ok: true };
    } catch (e) {
      state.auth.syncing = false;
      state.auth.error = e && e.message === 'login-expired'
        ? '로그인이 만료되었습니다. 다시 로그인해 주세요.'
        : (e && e.message === 'login-required' ? '' : '동기화하지 못했어요. 잠시 뒤 다시 시도합니다.');
      paintAccount();
      return { ok: false, error: state.auth.error };
    }
  }

  /** Applies a changed row from the server (a request the other phone sent). */
  async function pullSync() {
    if (!signedIn()) return;
    try {
      var row = await sbGetRow();
      applySyncRow(Array.isArray(row) ? row[0] : row);
      paintAccount();
      if (state.tab !== 'dev') renderTab(false);
    } catch (e) { /* stays with what it has */ }
  }

  function timeAgo(iso) {
    var t = Date.parse(iso || '');
    if (!t) return '';
    var diff = Date.now() - t;
    if (diff < 60000) return '방금';
    if (diff < 3600000) return Math.round(diff / 60000) + '분 전';
    if (diff < 86400000) return Math.round(diff / 3600000) + '시간 전';
    if (diff < 7 * 86400000) return Math.round(diff / 86400000) + '일 전';
    var d = new Date(t);
    return (d.getMonth() + 1) + '. ' + d.getDate() + '.';
  }

  function storeCodeFromName(name) {
    /* 1.0.0 → 1, 1.0.1 → 2, 1.0.2 → 3: the fallback for an older shell that does
       not report its own versionCode in getDeviceInfo(). */
    var p = String(name || '').split('.').map(Number);
    if (p.length >= 3 && !isNaN(p[2])) return p[2] + 1;
    return 1;
  }

  function loadDevice(keepStoreInstall) {
    if (!keepStoreInstall) state.storeInstall = null;
    if (state.native) {
      try {
        var info = JSON.parse(window.VeloStore.getDeviceInfo() || '{}');
        state.device = info;
        state.storeVersion = info.versionName || state.storeVersion;
        state.storeVersionCode = Number(info.versionCode) || storeCodeFromName(state.storeVersion);
      } catch (e) { state.device = null; }
    } else if (state.demo) {
      state.device = { model: 'Galaxy S26', android: 'Android 16', sdk: 36, versionName: state.storeVersion, versionCode: state.storeVersionCode };
    } else {
      state.device = null;
    }
  }

  function storeUpdateAvailable() {
    var rel = state.storeRelease;
    if (!rel) return false;
    var rc = Number(rel.versionCode) || 0;
    if (rc && rc > (Number(state.storeVersionCode) || 0)) return true;
    return cmpVersion(rel.versionName, state.storeVersion) > 0;
  }

  function cmpVersion(a, b) {
    var pa = String(a || '').split('.').map(Number);
    var pb = String(b || '').split('.').map(Number);
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
      var x = pa[i] || 0, y = pb[i] || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }

  function appStatus(app) {
    if (app.type === 'web') return 'open';
    var inst = state.installed[app.packageName];
    if (!inst) return 'install';
    var aCode = Number(app.versionCode) || 0;
    var iCode = Number(inst.versionCode) || 0;
    if (aCode > iCode) return 'update';
    if (aCode === iCode && cmpVersion(app.versionName, inst.versionName) > 0) return 'update';
    return 'open';
  }

  function updatableApps() {
    return state.apps.filter(function (a) { return appStatus(a) === 'update'; });
  }

  function installedStoreApps() {
    return state.apps.filter(function (a) {
      return a.type === 'apk' && state.installed[a.packageName] && appStatus(a) !== 'update';
    });
  }

  function featuredApps() {
    var f = state.apps.filter(function (a) { return a.featured; });
    return f.length ? f : state.apps.slice(0, 3);
  }

  /* ------------------------------------------------------------------ */
  /* shell                                                               */
  /* ------------------------------------------------------------------ */

  appEl.innerHTML =
    '<header id="topbar" class="topbar">' +
      '<div class="tb-brand"><h1 class="tb-title">Velo Store</h1>' +
        '<span class="tb-count" id="tbCount"></span></div>' +
      '<div class="tb-actions">' +
        '<button class="icon-btn" id="bellBtn" data-action="bell" aria-label="새 소식">' + ic('bell') +
          '<span class="dot-badge hidden" id="bellBadge">0</span></button>' +
        '<button class="icon-btn" id="profileBtn" data-action="profile" aria-label="LK 계정">' + ic('person') + '</button>' +
      '</div>' +
    '</header>' +
    '<div id="main"></div>' +
    '<nav id="nav" class="dock" aria-label="하단 메뉴">' +
      '<div class="dock-capsule" id="dockCapsule">' +
        '<span class="dock-pill" id="dockPill" aria-hidden="true"></span>' +
        '<button class="dock-tab" data-tab="home" aria-label="홈"><span class="dock-ico">' + ic('home') + '</span><span class="dock-lbl">홈</span></button>' +
        '<button class="dock-tab" data-tab="explore" aria-label="탐색"><span class="dock-ico">' + ic('compass') + '</span><span class="dock-lbl">탐색</span></button>' +
        '<button class="dock-tab" data-tab="games" aria-label="게임"><span class="dock-ico">' + ic('gamepad') + '</span><span class="dock-lbl">게임</span></button>' +
        '<button class="dock-tab" data-tab="me" aria-label="보관함"><span class="dock-ico">' + ic('archive') + '</span><span class="dock-lbl">보관함</span></button>' +
      '</div>' +
      '<button class="dock-search" id="dockSearch" data-action="dockSearch" aria-label="앱 검색">' + ic('search') + '</button>' +
    '</nav>' +
    '<section id="detail" class="detail" aria-hidden="true"></section>' +
    '<div id="sheetHost" class="sheet-host"></div>';

  var mainEl = document.getElementById('main');
  var navEl = document.getElementById('nav');
  var detailEl = document.getElementById('detail');
  var topbarEl = document.getElementById('topbar');
  var tbCountEl = document.getElementById('tbCount');
  var dockPillEl = document.getElementById('dockPill');
  var dockSearchEl = document.getElementById('dockSearch');

  /* The active tab marker: a short Velo purple bar resting on the capsule's top edge. */
  function placeDockPill(activeBtn, animate) {
    if (!dockPillEl) return;
    if (!activeBtn || state.detailOpen) { dockPillEl.style.opacity = '0'; return; }
    var w = Math.min(38, Math.max(26, activeBtn.offsetWidth * 0.44));
    var cx = activeBtn.offsetLeft + activeBtn.offsetWidth / 2;
    if (animate) {
      dockPillEl.classList.remove('is-moving');
      void dockPillEl.offsetWidth;
      dockPillEl.classList.add('is-moving');
    }
    dockPillEl.style.width = w + 'px';
    dockPillEl.style.transform = 'translateX(' + (cx - w / 2).toFixed(2) + 'px)';
    dockPillEl.style.opacity = '1';
  }

  function updateNav() {
    navEl.classList.toggle('hidden', !!state.detailOpen);
    topbarEl.classList.toggle('hidden', !!state.detailOpen);
    if (tbCountEl) tbCountEl.textContent = state.apps.length ? state.apps.length + '개 앱' : '';
    var searching = state.tab === 'search';
    if (dockSearchEl) {
      dockSearchEl.classList.toggle('on', searching);
      dockSearchEl.setAttribute('aria-label', searching ? '검색 닫기' : '앱 검색');
      var want = searching ? 'close' : 'search';
      if (dockSearchEl.getAttribute('data-ico') !== want) {
        dockSearchEl.setAttribute('data-ico', want);
        dockSearchEl.innerHTML = ic(want);
      }
    }
    var tabChanged = state.lastTab !== state.tab;
    var activeBtn = null;
    Array.prototype.forEach.call(navEl.querySelectorAll('.dock-tab'), function (btn) {
      var on = btn.getAttribute('data-tab') === state.tab;
      btn.classList.toggle('on', on);
      if (on) activeBtn = btn;
      if (on && tabChanged && state.lastTab) {
        btn.classList.remove('tab-bump');
        void btn.offsetWidth;
        btn.classList.add('tab-bump');
        setTimeout(function () { btn.classList.remove('tab-bump'); }, 380);
      }
    });
    placeDockPill(activeBtn, tabChanged && !!state.lastTab);
    state.lastTab = state.tab;
    updateBell();
  }

  function applyStatusBar() {
    /* Light page → dark status/nav icons; dark page → light icons and dark bars. */
    if (!state.native || !window.VeloStore.setStatusBarStyle) return;
    try { window.VeloStore.setStatusBarStyle(state.theme !== 'dark'); } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ */
  /* theme (Velo Flow light / dark / system)                            */
  /* ------------------------------------------------------------------ */

  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function systemDark() {
    if (state.native && typeof state.nativeDark === 'boolean') return state.nativeDark;
    if (state.native && window.VeloStore && window.VeloStore.getDeviceInfo) {
      try {
        var info = JSON.parse(window.VeloStore.getDeviceInfo() || '{}');
        if (info && typeof info.dark === 'boolean') return info.dark;
      } catch (e) { /* fall back to the media query */ }
    }
    return !!(darkQuery && darkQuery.matches);
  }

  function resolvedTheme() {
    if (state.prefs.theme === 'dark' || state.prefs.theme === 'light') return state.prefs.theme;
    return systemDark() ? 'dark' : 'light';
  }

  function themeLabel(mode) {
    if (mode === 'dark') return '항상 다크 모드로 표시해요';
    if (mode === 'light') return '항상 라이트 모드로 표시해요';
    return '기기의 다크 모드 설정을 따라가요';
  }

  function applyTheme() {
    var theme = resolvedTheme();
    state.theme = theme;
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0b0f' : '#ffffff');
    applyStatusBar();
  }

  function moveThemeInd(seg) {
    if (!seg) return;
    var ind = seg.querySelector('.theme-ind');
    var active = seg.querySelector('.is-active');
    if (!ind || !active) return;
    ind.style.left = active.offsetLeft + 'px';
    ind.style.width = active.offsetWidth + 'px';
  }

  function setThemePref(mode) {
    if (mode !== 'light' && mode !== 'dark' && mode !== 'system') return;
    state.prefs.theme = mode;
    savePrefs();
    applyTheme();
    var seg = document.getElementById('themeSeg');
    if (seg) {
      Array.prototype.forEach.call(seg.querySelectorAll('[data-theme-opt]'), function (b) {
        var on = b.getAttribute('data-theme-opt') === mode;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      moveThemeInd(seg);
    }
    var sub = document.getElementById('themeSub');
    if (sub) sub.textContent = themeLabel(mode);
    showToast((mode === 'dark' ? '다크 모드' : mode === 'light' ? '라이트 모드' : '시스템 테마') + '로 바꿨어요');
  }

  /** Android가 시스템 테마 변경을 알려 오면 시스템 모드일 때만 따라간다. */
  window.__veloSystemTheme = function (dark) {
    state.nativeDark = !!dark;
    if (state.prefs.theme === 'system') applyTheme();
  };
  window.__veloThemeResync = function () { applyTheme(); };



  /* Who makes the apps in this catalogue, straight from the catalogue itself. */
  function developerLine() {
    var devs = [];
    state.apps.forEach(function (a) {
      if (a.developer && devs.indexOf(a.developer) === -1) devs.push(a.developer);
    });
    if (!devs.length) return '우리';
    if (devs.length === 1) return devs[0] + '의';
    var last = devs[devs.length - 1];
    var head = devs.slice(0, -1).join(', ');
    var code = last.charCodeAt(last.length - 1);
    var hasJong = code >= 0xAC00 && code <= 0xD7A3 && (code - 0xAC00) % 28 !== 0;
    return head + (hasJong ? '과 ' : '와 ') + last + '의';
  }

  /* ------------------------------------------------------------------ */
  /* chips                                                               */
  /* ------------------------------------------------------------------ */

  function chipsHTML(context) {
    var updates = updatableApps().length;
    var active = state.category;
    return '<div class="chips" role="tablist" aria-label="카테고리">' +
      CATS.map(function (c) {
        var isActive = c.id === active;
        var count = (c.id === 'updates' && updates > 0)
          ? '<span class="chip-count">' + (updates > 9 ? '9+' : updates) + '</span>' : '';
        return '<button class="chip' + (isActive ? ' on' : '') + '" data-chip="' + c.id +
          '" data-chip-context="' + context + '">' + ic(c.icon) + '<span>' + c.label + '</span>' + count + '</button>';
      }).join('') +
    '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* hero spotlight                                                      */
  /* ------------------------------------------------------------------ */

  function heroCta(app) {
    var ins = state.installs[app.id];
    var status = appStatus(app);
    if (ins && ins.state === 'downloading') {
      return '<button id="heroCta" class="hero-cta brand" data-action="noop">' + ins.percent + '%</button>';
    }
    if (ins && (ins.state === 'installing' || ins.state === 'done')) {
      return '<button id="heroCta" class="hero-cta brand" data-action="noop"><span class="spin-ic">' + ic('refresh') + '</span>설치 중</button>';
    }
    if (ins && ins.state === 'permission') {
      return '<button id="heroCta" class="hero-cta brand" data-action="permAllow">' + ic('shield') + '권한 허용</button>';
    }
    if (status === 'update') {
      return '<button id="heroCta" class="hero-cta brand" data-action="install" data-app="' + esc(app.id) + '">' +
        ic('download') + '업데이트</button>';
    }
    if (status === 'open') {
      return '<button id="heroCta" class="hero-cta" data-action="open" data-app="' + esc(app.id) + '">' +
        ic('launch') + '열기</button>';
    }
    return '<button id="heroCta" class="hero-cta brand" data-action="install" data-app="' + esc(app.id) + '">' +
      ic('download') + '설치</button>';
  }

  function heroAccent(app) {
    if (appStatus(app) === 'update') return '업데이트 가능';
    if (app.new) return '새로 나왔어요';
    return '대표 앱';
  }

  /* The right half of the spotlight: the app's own art (wide hero art / first real
     screenshot / its own icon), blended into the card with a soft mask. */
  function heroVisualHTML(app) {
    var art = app._art || { kind: 'icon', src: app._icon };
    if (art.kind === 'shot') {
      return '<div class="hero-visual is-shot"><img class="hero-shot" src="' + esc(art.src) + '" alt="" draggable="false"></div>';
    }
    if (art.kind === 'wide') {
      return '<div class="hero-visual is-wide"><img class="hero-art" src="' + esc(art.src) + '" alt="" draggable="false"></div>';
    }
    return '<div class="hero-visual is-icon"><span class="hero-tile"><img class="hero-tile-ic" src="' + esc(art.src) + '" alt="" draggable="false"></span></div>';
  }

  function heroCardHTML(app, total) {
    return '<div class="hero-inner" id="heroInner">' +
      '<div class="hero-copy">' +
        '<span class="hero-kicker">추천 앱 <span class="hero-count">' + (state.spot + 1) + ' / ' + total + '</span></span>' +
        '<h2 class="hero-title">' + esc(app.name) + '</h2>' +
        '<p class="hero-meta">' + esc(versionLabel(app)) + ' · ' + esc(catLabel(app.category)) + '</p>' +
        '<p class="hero-accent">' + esc(heroAccent(app)) + '</p>' +
        '<p class="hero-line">' + esc(app.tagline || app.description || '') + '</p>' +
        '<div class="hero-foot">' + heroCta(app) + '</div>' +
      '</div>' +
      heroVisualHTML(app) +
    '</div>' +
    '<div class="dots" id="heroDots">' + Array.from({ length: total }).map(function (_, i) {
      return '<button class="dot' + (i === state.spot ? ' on' : '') + '" data-action="spot" data-idx="' + i +
        '" aria-label="' + (i + 1) + '번째 앱"></button>';
    }).join('') + '</div>';
  }

  function heroHTML() {
    var feats = featuredApps();
    if (!feats.length) return '';
    if (state.spot >= feats.length) state.spot = 0;
    var app = feats[state.spot];
    return '<section class="hero" data-app="' + esc(app.id) + '" aria-label="추천 앱">' +
      heroCardHTML(app, feats.length) +
    '</section>';
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* Direction-aware spotlight slide (water flow: soft start, long settle). */
  function slideSpot(idx, dir) {
    var feats = featuredApps();
    var n = feats.length;
    if (!n) return;
    idx = ((idx % n) + n) % n;
    if (state.sliding) return;
    var hero = document.querySelector('.hero');
    var inner = document.getElementById('heroInner');
    if (!hero || !inner) { renderTab(false); return; }
    if (dir === undefined || dir === null || dir === 0) {
      if (idx === state.spot) return;
      dir = (idx > state.spot) ? 1 : -1;
    }
    if (reducedMotion()) {
      state.spot = idx;
      hero.setAttribute('data-app', feats[idx].id);
      hero.innerHTML = heroCardHTML(feats[idx], n);
      return;
    }
    state.sliding = true;
    inner.__slideAnim = false;
    var width = hero.clientWidth || 340;
    inner.style.transition = 'transform 140ms cubic-bezier(0.4, 0, 0.2, 1), opacity 120ms ease';
    inner.style.transform = 'translate3d(' + (-dir * width * 0.45) + 'px,0,0)';
    inner.style.opacity = '0';
    setTimeout(function () {
      state.spot = idx;
      hero.setAttribute('data-app', feats[idx].id);
      hero.innerHTML = heroCardHTML(feats[idx], n);
      var fresh = document.getElementById('heroInner');
      if (!fresh) { state.sliding = false; return; }
      fresh.style.transition = 'none';
      fresh.style.transform = 'translate3d(' + (dir * width * 0.45) + 'px,0,0)';
      fresh.style.opacity = '0';
      void fresh.offsetWidth;
      fresh.__slideAnim = true;
      fresh.style.transition = 'transform 340ms cubic-bezier(0.208, 0, 0.043, 0.997), opacity 220ms cubic-bezier(0.208, 0, 0.043, 0.997)';
      fresh.style.transform = 'translate3d(0,0,0)';
      fresh.style.opacity = '1';
      state.sliding = false;
      setTimeout(function () {
        var f = document.getElementById('heroInner');
        if (f && f.__slideAnim) {
          f.__slideAnim = false;
          f.style.transition = '';
          f.style.transform = '';
          f.style.opacity = '';
        }
      }, 360);
    }, 110);
  }

  function swapSpot(idx) {
    slideSpot(idx);
  }

  /* Flick/swipe the spotlight card left or right (touch, pen and mouse drag). */
  function bindHeroSwipe() {
    var hero = mainEl.querySelector('.hero');
    if (!hero || hero.__swipeBound) return;
    hero.__swipeBound = true;
    var drag = null;

    function inner() { return document.getElementById('heroInner'); }

    function springBack() {
      var el = inner();
      if (!el) return;
      el.__slideAnim = true;
      el.style.transition = 'transform 320ms cubic-bezier(0.208, 0, 0.043, 0.997), opacity 200ms cubic-bezier(0.208, 0, 0.043, 0.997)';
      el.style.transform = 'translate3d(0,0,0)';
      el.style.opacity = '1';
      setTimeout(function () {
        var f = inner();
        if (f && f.__slideAnim) {
          f.__slideAnim = false;
          f.style.transition = '';
          f.style.transform = '';
          f.style.opacity = '';
        }
      }, 340);
    }

    hero.addEventListener('pointerdown', function (e) {
      if (state.sliding) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (featuredApps().length < 2) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, active: false, t0: performance.now(), width: hero.clientWidth || 340 };
      try { hero.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });

    hero.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.05) { drag = null; return; }
        drag.active = true;
        hero.classList.add('dragging');
        var el0 = inner();
        if (el0) { el0.__slideAnim = false; el0.style.transition = 'none'; }
      }
      drag.dx = dx;
      var el = inner();
      if (el) {
        var damp = dx * (1 - Math.min(0.22, Math.abs(dx) / (drag.width * 5)));
        el.style.transform = 'translate3d(' + damp.toFixed(2) + 'px,0,0)';
        el.style.opacity = String(Math.max(0.52, 1 - Math.abs(dx) / (drag.width * 1.7)));
      }
    });

    function finish(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      try { hero.releasePointerCapture(d.id); } catch (err) { /* ignore */ }
      if (!d.active) return;
      hero.classList.remove('dragging');
      var dt = Math.max(1, performance.now() - d.t0);
      var v = d.dx / dt;
      var threshold = Math.min(66, d.width * 0.16);
      var dir = 0;
      if (d.dx < -threshold || (v < -0.45 && d.dx < -12)) dir = 1;
      else if (d.dx > threshold || (v > 0.45 && d.dx > 12)) dir = -1;
      if (dir !== 0) {
        hero.__suppressClick = true;
        setTimeout(function () { hero.__suppressClick = false; }, 320);
        slideSpot(state.spot + dir, dir);
      } else {
        springBack();
      }
    }

    hero.addEventListener('pointerup', finish);
    hero.addEventListener('pointercancel', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      if (d.active) { hero.classList.remove('dragging'); springBack(); }
    });

    hero.addEventListener('click', function (e) {
      if (hero.__suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    hero.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ------------------------------------------------------------------ */
  /* home                                                                */
  /* ------------------------------------------------------------------ */

  function cardHTML(app) {
    var act = rowActionInfo(app);
    return '<div class="card" role="button" tabindex="0" data-app="' + esc(app.id) + '">' +
      '<div class="card-top"><span class="card-icon-wrap"><img class="card-icon" src="' + esc(app._icon) + '" alt="" loading="lazy"></span></div>' +
      '<div class="card-name">' + esc(app.name) + '</div>' +
      '<div class="card-line">' + esc(app.tagline || '') + '</div>' +
      '<div class="card-foot">' +
        '<button class="card-act ' + act.cls + '" data-action="rowPrimary" data-app="' + esc(app.id) + '" ' +
          'data-row-action="' + esc(app.id) + '">' + pillLabel(act) + '</button>' +
        '<span class="card-ver">' + esc(versionLabel(app)) + '</span>' +
      '</div>' +
    '</div>';
  }

  function rowActionInfo(app) {
    if (app.type === 'web') return { label: '열기', cls: 'soft', icon: 'launch' };
    var ins = state.installs[app.id];
    if (ins && ins.state === 'downloading') return { label: ins.percent + '%', cls: 'busy', icon: 'download' };
    if (ins && (ins.state === 'installing' || ins.state === 'done')) return { label: '설치 중', cls: 'busy', icon: 'refresh' };
    if (ins && ins.state === 'permission') return { label: '권한 필요', cls: 'busy', icon: 'shield' };
    var st = appStatus(app);
    if (st === 'update') return { label: '업데이트', cls: 'brand', icon: 'update' };
    if (st === 'open') return { label: '열기', cls: 'brand', icon: 'launch' };
    return { label: '설치', cls: 'brand', icon: 'download' };
  }

  function rowHTML(app) {
    var st = appStatus(app);
    var inst = state.installed[app.packageName];
    var sub;
    if (app.type === 'web') {
      sub = metaPiece('globe', esc(app.developer)) + '<span class="rdot">·</span>' + metaPiece('grid', '웹 앱');
    } else if (st === 'update') {
      sub = metaPiece('update', 'v' + esc(inst.versionName) + ' <span class="accent">→ v' + esc(app.versionName) + '</span>');
    } else if (st === 'open') {
      sub = metaPiece('tag', 'v' + esc(app.versionName)) + '<span class="rdot">·</span>' + metaPiece('check', '설치됨') +
        (app.sizeBytes ? '<span class="rdot">·</span>' + metaPiece('box', fmtSize(app.sizeBytes)) : '');
    } else {
      sub = (app.sizeBytes ? metaPiece('box', fmtSize(app.sizeBytes)) + '<span class="rdot">·</span>' : '') +
        metaPiece(catIcon(app.category), esc(catLabel(app.category))) + '<span class="rdot">·</span>' + metaPiece('code', esc(app.developer));
    }
    var act = rowActionInfo(app);
    return '<div class="row" role="button" tabindex="0" data-app="' + esc(app.id) + '">' +
      '<img class="row-icon" src="' + esc(app._icon) + '" alt="" loading="lazy">' +
      '<div class="row-main"><div class="row-name">' + esc(app.name) + '</div><div class="row-sub">' + sub + '</div></div>' +
      '<button class="pill ' + act.cls + '" data-action="rowPrimary" data-app="' + esc(app.id) + '" ' +
        'data-row-action="' + esc(app.id) + '">' + pillLabel(act) + '</button>' +
    '</div>';
  }

  function sectionHTML(id, title, body, more, moreAction, iconName) {
    var moreHTML = '';
    if (more) {
      moreHTML = moreAction
        ? '<button class="sec-more accent" data-action="' + moreAction + '">' + more + '</button>'
        : '<span class="sec-more">' + more + '</span>';
    }
    var headIcon = iconName ? '<span class="sec-ic" data-anim>' + ic(iconName) + '</span>' : '';
    return '<section class="sec" id="sec-' + id + '">' +
      '<div class="sec-head"><div class="sec-heading">' + headIcon + '<h2 class="sec-title">' + title + '</h2></div>' + moreHTML + '</div>' +
      body + '</section>';
  }

  function updateBannerHTML() {
    var ups = updatableApps();
    if (!ups.length) return '';
    var head = ups.slice(0, 2).map(function (a) {
      var inst = state.installed[a.packageName];
      return a.name + (inst && inst.versionName ? ' v' + inst.versionName + ' →' : '') + ' v' + a.versionName;
    }).join(' · ') + (ups.length > 2 ? ' 외 ' + (ups.length - 2) + '개' : '');
    return '<div class="update-banner">' +
      '<span class="ub-ic">' + ic('update') + '</span>' +
      '<div class="ub-main"><div class="ub-title">업데이트 ' + ups.length + '개 준비됨</div>' +
        '<div class="ub-sub">' + esc(head) + '</div></div>' +
      '<button class="pill brand sm" data-action="updateAll">' + ic('download') + '<span class="pill-label">모두 업데이트</span></button>' +
    '</div>';
  }

  /* Home feed: apps with a pending update first, then the rest of the real catalogue. */
  function feedApps() {
    var ups = updatableApps();
    var rest = state.apps.filter(function (a) { return ups.indexOf(a) === -1; });
    return ups.concat(rest);
  }

  function homeBodyHTML() {
    return (updatableApps().length ? updateBannerHTML() : '') +
      '<div class="sec-head home-sec-head">' +
        '<h2 class="sec-title home-title">업데이트 및 추천</h2>' +
        '<button class="sec-link" data-action="goExplore">전체보기</button>' +
      '</div>' +
      '<div class="grid appgrid" id="homeGrid">' + feedApps().map(cardHTML).join('') + '</div>' +
      '<p class="me-note">Velo Store v' + esc(state.storeVersion) + ' (빌드 ' + esc(state.storeVersionCode) + ') · LK Group</p>';
  }

  function catalogMetaLine() {
    var counts = {};
    state.apps.forEach(function (a) {
      var key = a.developer || '기타';
      counts[key] = (counts[key] || 0) + 1;
    });
    var devText = Object.keys(counts).map(function (name) { return name + ' ' + counts[name] + '개'; }).join(' · ');
    var date = fmtDate(state.updatedAt);
    return (devText ? devText + ' · ' : '') + (date || '카탈로그');
  }

  function renderHome() {
    return '<div class="page home-page">' +
      '<div id="homeRequests">' + requestsSectionHTML(true) + '</div>' +
      heroHTML() +
      '<div id="homeBody">' + homeBodyHTML() + '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* explore · games                                                     */
  /* ------------------------------------------------------------------ */

  function exploreList() {
    if (state.category === 'updates') return updatableApps();
    if (state.category !== 'all') return state.apps.filter(function (a) { return a.category === state.category; });
    return feedApps();
  }

  function exploreBodyHTML() {
    var cat = state.category;
    var list = exploreList();
    if (!list.length) {
      return '<div class="empty"><div class="empty-art">' + ic(cat === 'updates' ? 'update' : catIcon(cat)) + '</div>' +
        '<h3>' + (cat === 'updates' ? '업데이트할 앱이 없어요' : '앱이 없어요') + '</h3>' +
        '<p>' + (cat === 'updates' ? '설치된 앱이 모두 최신 버전이에요.' : '이 카테고리의 앱은 준비되면 여기에 표시돼요.') + '</p></div>';
    }
    var head = cat === 'all'
      ? '모든 앱 · ' + list.length + '개'
      : cat === 'updates'
        ? '업데이트 가능한 앱 · ' + list.length + '개'
        : esc(catLabel(cat)) + ' · ' + list.length + '개';
    var reset = cat !== 'all'
      ? '<button class="result-reset" data-action="clearFilter">' + ic('close') + '필터 해제</button>' : '';
    return '<div class="result-head"><span class="result-ico">' + ic(cat === 'all' ? 'grid' : catIcon(cat)) + '</span>' +
      '<span class="result-text">' + head + '</span>' + reset + '</div>' +
      '<div class="grid appgrid" id="exploreGrid">' + list.map(cardHTML).join('') + '</div>';
  }

  function renderExplore() {
    return '<div class="page explore-page">' +
      '<header class="page-head"><h2 class="page-title">탐색</h2><p class="page-sub">카테고리로 앱을 찾아보세요.</p></header>' +
      chipsHTML('explore') +
      '<div id="exploreBody">' + exploreBodyHTML() + '</div>' +
    '</div>';
  }

  function renderGames() {
    var list = state.apps.filter(function (a) { return a.category === 'games'; });
    var devs = [];
    list.forEach(function (a) { if (a.developer && devs.indexOf(a.developer) === -1) devs.push(a.developer); });
    var sub = list.length ? list.length + '개' + (devs.length ? ' · ' + devs.join(' · ') : '') : '아직 게임 앱이 없어요';
    return '<div class="page games-page">' +
      '<header class="page-head"><h2 class="page-title">게임</h2><p class="page-sub">' + esc(sub) + '</p></header>' +
      (list.length
        ? '<div class="grid appgrid" id="gamesGrid">' + list.map(cardHTML).join('') + '</div>'
        : '<div class="empty"><div class="empty-art">' + ic('gamepad') + '</div><h3>아직 게임 앱이 없어요</h3><p>새 게임이 등록되면 여기에 표시돼요.</p></div>') +
    '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* search                                                              */
  /* ------------------------------------------------------------------ */

  function searchResultsHTML() {
    var q = state.query.trim().toLowerCase();
    var list = state.apps.filter(function (a) {
      if (state.category === 'updates') {
        if (appStatus(a) !== 'update') return false;
      } else if (state.category !== 'all') {
        if (a.category !== state.category) return false;
      }
      if (!q) return true;
      var hay = [a.name, a.developer, catLabel(a.category), a.tagline || '', a.description || ''].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var head, headIcon = 'grid', filtered = false;
    if (q) { head = '‘' + esc(state.query.trim()) + '’ 검색 결과 ' + list.length + '개'; headIcon = 'search'; filtered = true; }
    else if (state.category === 'updates') { head = '업데이트 가능한 앱 · ' + list.length + '개'; headIcon = 'update'; filtered = true; }
    else if (state.category !== 'all') { head = esc(catLabel(state.category)) + ' · ' + list.length + '개'; headIcon = catIcon(state.category); filtered = true; }
    else head = '전체 앱 · ' + list.length + '개';
    if (!list.length) {
      return '<div class="empty"><div class="empty-art">' + ic(q ? 'search' : catIcon(state.category)) + '</div>' +
        '<h3>' + (q ? '검색 결과가 없어요' : '앱이 없어요') + '</h3>' +
        '<p>' + (q ? '다른 이름이나 카테고리로 찾아보세요.' : '이 카테고리의 앱은 아직 없어요.') + '</p></div>';
    }
    var reset = filtered
      ? '<button class="result-reset" data-action="clearFilter">' + ic('close') + '필터 해제</button>'
      : '';
    return '<div class="result-head"><span class="result-ico">' + ic(headIcon) + '</span><span class="result-text">' + head + '</span>' + reset + '</div>' +
      '<div class="rows">' + list.map(rowHTML).join('') + '</div>';
  }

  function searchSuggestions() {
    var out = [];
    state.apps.slice(0, 3).forEach(function (a) { if (a.name && out.indexOf(a.name) === -1) out.push(a.name); });
    ['게임', '미디어', '문서'].forEach(function (c) {
      if (out.indexOf(c) === -1 && state.apps.some(function (a) { return catLabel(a.category) === c; })) out.push(c);
    });
    return out.slice(0, 5);
  }

  function renderSearch() {
    var sugs = searchSuggestions();
    return '<div class="page search-page">' +
      '<header class="page-head slim"><p class="page-sub">앱 이름, 개발자, 카테고리로 찾아요.</p></header>' +
      '<div class="search-wrap" id="searchWrap">' +
        '<div class="search-field" id="searchField">' + ic('search') +
          '<input id="searchInput" type="search" placeholder="앱 이름이나 개발자 검색" autocomplete="off" ' +
            'enterkeyhint="search" aria-label="앱 검색" value="' + esc(state.query) + '">' +
          '<button class="search-clear' + (state.query ? '' : ' hidden') + '" id="searchClear" aria-label="검색어 지우기">' +
            ic('close') + '</button>' +
        '</div>' +
        '<div class="search-suggest" id="searchSuggest" aria-label="추천 검색어">' +
          '<span class="suggest-k">추천</span>' +
          sugs.map(function (s, i) {
            return '<button class="sug-chip" data-suggest="' + esc(s) + '" style="--i:' + i + '">' + esc(s) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      chipsHTML('search') +
      '<div id="searchResults">' + searchResultsHTML() + '</div>' +
    '</div>';
  }

  function bindSearch() {
    var input = document.getElementById('searchInput');
    var clear = document.getElementById('searchClear');
    var wrap = document.getElementById('searchWrap');
    if (!input) return;
    input.addEventListener('focus', function () {
      if (wrap) wrap.classList.add('is-focus');
      playIconsIn(document.getElementById('searchField'));
    });
    input.addEventListener('blur', function () {
      setTimeout(function () {
        if (wrap && !wrap.contains(document.activeElement)) wrap.classList.remove('is-focus');
      }, 160);
    });
    input.addEventListener('input', function () {
      state.query = input.value;
      if (clear) clear.classList.toggle('hidden', !state.query);
      var box = document.getElementById('searchResults');
      if (box) box.innerHTML = searchResultsHTML();
    });
    if (clear) clear.addEventListener('click', function () {
      state.query = '';
      input.value = '';
      clear.classList.add('hidden');
      var box = document.getElementById('searchResults');
      if (box) box.innerHTML = searchResultsHTML();
      input.focus();
    });
  }

  /* ------------------------------------------------------------------ */
  /* me                                                                  */
  /* ------------------------------------------------------------------ */

  function settingRow(iconName, title, value, valueClass, actionHTML) {
    return '<div class="panel-row">' +
      '<span class="panel-ic">' + ic(iconName) + '</span>' +
      '<div class="panel-main"><div class="panel-title">' + title + '</div>' +
        '<div class="panel-sub ' + (valueClass || '') + '">' + value + '</div></div>' +
      (actionHTML || '') +
    '</div>';
  }

  /* Velo UI 스위치 — 설정 패널 안에서 인라인으로 켜고 끈다. */
  function settingSwitchRow(iconName, title, sub, key, checked) {
    return '<div class="panel-row" id="prefRow-' + esc(key) + '">' +
      '<span class="panel-ic">' + ic(iconName) + '</span>' +
      '<div class="panel-main"><div class="panel-title">' + title + '</div>' +
        '<div class="panel-sub" id="prefSub-' + esc(key) + '">' + sub + '</div></div>' +
      '<button type="button" class="cmp-switch" role="switch" aria-checked="' + (checked ? 'true' : 'false') + '" ' +
        'data-switch="' + esc(key) + '" aria-label="' + title + '"><span class="track"><span class="knob"></span></span></button>' +
    '</div>';
  }

  function loadPrefs() {
    var saved = readStore(K_PREFS);
    if (saved && typeof saved === 'object') {
      if (typeof saved.notify === 'boolean') state.prefs.notify = saved.notify;
      if (saved.theme === 'light' || saved.theme === 'dark' || saved.theme === 'system') state.prefs.theme = saved.theme;
    }
  }

  /* 나 탭 → 설정: 라이트·다크·시스템을 Velo UI Sliding Tabs로 고른다. */
  function themeRowHTML() {
    var cur = state.prefs.theme || 'system';
    var opts = [['light', '라이트'], ['dark', '다크'], ['system', '시스템']];
    return '<div class="panel-row theme-row" id="themeRow">' +
      '<span class="panel-ic theme-ic" data-anim>' +
        '<span class="ic-sun">' + ic('sun') + '</span><span class="ic-moon">' + ic('moon') + '</span>' +
      '</span>' +
      '<div class="panel-main">' +
        '<div class="panel-title">화면 테마</div>' +
        '<div class="panel-sub" id="themeSub">' + themeLabel(cur) + '</div>' +
        '<div class="theme-seg" id="themeSeg" role="tablist" aria-label="화면 테마">' +
          '<span class="theme-ind" aria-hidden="true"></span>' +
          opts.map(function (o) {
            var on = o[0] === cur;
            return '<button type="button" role="tab" class="' + (on ? 'is-active' : '') + '" data-theme-opt="' + o[0] + '" aria-selected="' + (on ? 'true' : 'false') + '">' + o[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function savePrefs() { writeStore(K_PREFS, state.prefs); }

  function notifySubText() {
    if (!state.prefs.notify) return '알림이 꺼져 있어요';
    if (state.native && state.device && state.device.notifyPermission === false) return '알림 권한을 허용해 주세요';
    return '새 버전과 설치 요청 알림을 받아요';
  }

  function togglePref(el) {
    var key = el.getAttribute('data-switch');
    if (key !== 'notify') return;
    var on = el.getAttribute('aria-checked') !== 'true';
    el.setAttribute('aria-checked', on ? 'true' : 'false');
    state.prefs.notify = on;
    savePrefs();
    if (state.native && window.VeloStore) {
      try { if (window.VeloStore.setUpdateNotifications) window.VeloStore.setUpdateNotifications(on); } catch (e) { /* ignore */ }
      if (on) {
        try { if (window.VeloStore.requestNotifications) window.VeloStore.requestNotifications(); } catch (e) { /* ignore */ }
        try { if (window.VeloStore.checkUpdatesNow) window.VeloStore.checkUpdatesNow(); } catch (e) { /* ignore */ }
      }
    }
    var sub = document.getElementById('prefSub-notify');
    if (sub) sub.textContent = notifySubText();
    showToast(on ? '업데이트 알림을 켰어요' : '업데이트 알림을 껐어요');
  }

  /* Which face of the store card is on screen (download ticks are handled apart). */
  function storeCardSignature() {
    var ins = state.storeInstall;
    if (ins) return ins.state === 'error' ? 'error:' + (ins.error || '') : ins.state;
    return storeUpdateAvailable() ? 'update' : 'idle';
  }

  function storeCardPartsHTML() {
    var rel = state.storeRelease;
    var ins = state.storeInstall;
    var hasUpdate = storeUpdateAvailable();
    var curLabel = 'v' + state.storeVersion + (state.storeVersionCode ? ' (' + state.storeVersionCode + ')' : '');
    var actionHTML = '';
    var statusHTML = '';
    if (ins && ins.state === 'downloading') {
      var pct = Math.max(0, Math.min(100, Math.round(Number(ins.percent) || 0)));
      actionHTML = '<button class="pill brand sm busy" id="storeActionBtn" data-action="noop">' + ic('download') +
        '<span class="pill-label" id="storeActionLabel">' + pct + '%</span></button>';
      statusHTML = '<div class="store-progress"><span class="store-progress-fill" id="storeProgressFill" style="width:' + pct + '%"></span></div>' +
        '<div class="store-status" id="storeStatus">v' + esc(rel ? rel.versionName : '') + ' 내려받는 중 ' + pct + '%</div>';
    } else if (ins && (ins.state === 'installing' || ins.state === 'done')) {
      actionHTML = '<button class="pill brand sm busy" id="storeActionBtn" data-action="noop"><span class="spin-ic">' + ic('refresh') +
        '</span><span class="pill-label" id="storeActionLabel">설치 중</span></button>';
      statusHTML = '<div class="store-status accent" id="storeStatus">' + ic('phone') + '설치 화면 여는 중…</div>';
    } else if (ins && ins.state === 'permission') {
      actionHTML = '<button class="pill brand sm" id="storeActionBtn" data-action="permAllow">' + ic('shield') +
        '<span class="pill-label" id="storeActionLabel">권한 허용</span></button>';
      statusHTML = '<div class="store-status warn" id="storeStatus">알 수 없는 앱 설치를 허용해 주세요</div>';
    } else if (ins && ins.state === 'error') {
      actionHTML = '<button class="pill brand sm" id="storeActionBtn" data-action="storeUpdate">' + ic('download') +
        '<span class="pill-label" id="storeActionLabel">다시 시도</span></button>';
      statusHTML = '<div class="store-status error" id="storeStatus">' + esc(ins.error || '업데이트에 실패했어요.') + '</div>';
    } else if (hasUpdate && rel) {
      actionHTML = '<button class="pill brand sm store-update-btn" id="storeActionBtn" data-action="storeUpdate">' + ic('update') +
        '<span class="pill-label" id="storeActionLabel">v' + esc(rel.versionName) + ' 업데이트</span></button>';
      statusHTML = '<div class="store-status warn" id="storeStatus">' + ic('spark') + '새 버전 v' + esc(rel.versionName) + ' 준비됨' + (rel.sizeBytes ? ' · ' + fmtSize(rel.sizeBytes) : '') + '</div>';
    } else if (rel) {
      actionHTML = '<button class="pill plain sm" id="storeActionBtn" data-action="checkUpdate">' + ic('refresh') +
        '<span class="pill-label" id="storeActionLabel">업데이트 확인</span></button>';
      statusHTML = '<div class="store-status ok" id="storeStatus"><span class="store-ok">' + ic('shield') + '</span><span>최신 버전 (v' + esc(rel.versionName) + ')</span></div>';
    } else {
      actionHTML = '<button class="pill plain sm" id="storeActionBtn" data-action="checkUpdate">' + ic('refresh') +
        '<span class="pill-label" id="storeActionLabel">업데이트 확인</span></button>';
    }
    return { actionHTML: actionHTML, statusHTML: statusHTML, hasUpdate: hasUpdate, curLabel: curLabel };
  }

  function storeCardHTML() {
    var rel = state.storeRelease;
    var parts = storeCardPartsHTML();
    return sectionHTML('store', '스토어 정보',
      '<div id="storeCardBody" data-state="' + esc(storeCardSignature()) + '">' +
        '<div class="store-card' + (parts.hasUpdate ? ' has-update' : '') + '" id="storeCardShell">' +
          '<img class="store-icon" src="icons/velo-store.png" alt="" draggable="false">' +
          '<div class="store-main"><div class="store-name">Velo Store</div>' +
            '<div class="store-sub" data-action="storeSecret">현재 ' + esc(parts.curLabel) + '</div></div>' +
          parts.actionHTML +
        '</div>' +
        '<div id="storeStatusSlot">' + parts.statusHTML + '</div>' +
      '</div>' +
      (parts.hasUpdate && rel && rel.releaseNotes ? '<p class="store-notes">' + esc(rel.releaseNotes) + '</p>' : ''),
      null, null, 'box');
  }

  /** Repaints just the button and the status area of the store card; the card, icon and tab stay. */
  function applyStoreCardParts(body) {
    var parts = storeCardPartsHTML();
    var oldBtn = document.getElementById('storeActionBtn');
    var statusSlot = document.getElementById('storeStatusSlot');
    var shell = document.getElementById('storeCardShell');
    if (!oldBtn || !statusSlot || !shell) return false;
    oldBtn.outerHTML = parts.actionHTML;
    statusSlot.innerHTML = parts.statusHTML;
    shell.classList.toggle('has-update', parts.hasUpdate);
    body.setAttribute('data-state', storeCardSignature());
    return true;
  }

  /** Writes a download tick straight into the store card, never repainting the `나` tab. */
  function syncStoreUpdateUi() {
    if (state.tab !== 'me') return;
    var body = document.getElementById('storeCardBody');
    if (!body) return;
    var ins = state.storeInstall;
    var rel = state.storeRelease;
    if (ins && ins.state === 'downloading') {
      var pct = Math.max(0, Math.min(100, Math.round(Number(ins.percent) || 0)));
      var fill = document.getElementById('storeProgressFill');
      var btn = document.getElementById('storeActionBtn');
      var lbl = document.getElementById('storeActionLabel');
      var status = document.getElementById('storeStatus');
      if (body.getAttribute('data-state') === 'downloading' && fill && btn && status) {
        fill.style.width = pct + '%';
        if (lbl) lbl.textContent = pct + '%'; else btn.textContent = pct + '%';
        status.textContent = 'v' + (rel ? rel.versionName : '') + ' 내려받는 중 ' + pct + '%';
        return;
      }
      if (applyStoreCardParts(body)) body.setAttribute('data-state', 'downloading');
      return;
    }
    var sig = storeCardSignature();
    if (body.getAttribute('data-state') === sig) return;
    applyStoreCardParts(body);
  }

  /* ------------------------------------------------------------------ */
  /* account card · other devices · install requests                     */
  /* ------------------------------------------------------------------ */

  function signInUrl() {
    return LK_PAGE + '?next=' + encodeURIComponent(LK_BRIDGE);
  }

  function login() {
    if (state.native && window.VeloStore && window.VeloStore.openAuthPage) {
      try {
        window.VeloStore.openAuthPage(signInUrl());
        showToast('브라우저에서 LK 로그인을 마치면 앱으로 돌아옵니다');
      } catch (e) {
        showToast('로그인 화면을 열지 못했어요');
      }
      return;
    }
    /* Web: the LK pages and this store share an origin, so the session they save is
       the one this page reads as soon as it comes back into focus. */
    try {
      window.open(LK_PAGE, '_blank', 'noopener');
      showToast('로그인을 마치고 이 화면으로 돌아오면 자동으로 연결돼요');
    } catch (e) {
      window.location.href = LK_PAGE;
    }
  }

  function logout() {
    var s = state.auth.session;
    if (s && s.access_token) {
      fetch(SB_URL + '/auth/v1/logout', {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }
      }).catch(function () { /* the device stops using it either way */ });
      if (!state.native) {
        try { localStorage.removeItem(K_LEMON); } catch (e) { /* ignore */ }
      }
    }
    saveSession(null);
    state.devAuth.status = 'idle';
    state.sync = { devices: [], installRequests: [], updatedAt: '', loaded: false };
    state.auth.lastSyncAt = null;
    state.auth.pulledAt = null;
    showToast('로그아웃했어요');
    renderTab(false);
  }

  /** Adopts the tokens the browser handed back through `velostore://auth`. */
  async function adoptSession(payload) {
    if (!payload || !payload.access_token) {
      showToast('로그인 응답에 세션이 없어요. 다시 시도해 주세요.');
      return;
    }
    var user = payload.user || null;
    if (!user) {
      try {
        var res = await fetch(SB_URL + '/auth/v1/user', {
          headers: { apikey: SB_KEY, Authorization: 'Bearer ' + payload.access_token, Accept: 'application/json' }
        });
        if (res.ok) user = await res.json();
      } catch (e) { /* the account name falls back to the address */ }
    }
    saveSession({
      access_token: payload.access_token,
      refresh_token: payload.refresh_token || '',
      expires_at: Number(payload.expires_at) || (Date.now() + 3600 * 1000),
      user: user
    });
    state.tab = 'me';
    renderTab();
    var out = await syncDevices({ push: true });
    if (out.ok) {
      showToast(accountName() + ' 계정으로 로그인했어요');
      renderTab(false);
    }
  }

  function accountCardHTML() {
    if (!signedIn()) {
      return '<div class="lk-card out" id="accountCard">' +
        '<div class="lk-card-top">' +
          '<span class="lk-avatar ghost">' + ic('person') + '</span>' +
          '<div class="lk-who"><div class="lk-name">LK 계정으로 로그인</div>' +
            '<div class="lk-mail">다른 기기 설치 요청과 앱 버전을 한 계정으로 맞춰요</div></div>' +
        '</div>' +
        '<button class="lk-login" data-action="login">' + ic('person') + '<span>LK 계정으로 로그인</span></button>' +
      '</div>';
    }
    var devices = otherDevices().length;
    var status = state.auth.syncing
      ? '이 기기를 동기화하는 중…'
      : state.auth.error
        ? state.auth.error
        : '이 기기 동기화됨' + (state.auth.lastSyncAt || state.auth.pulledAt ? ' · ' + timeAgo(new Date(state.auth.lastSyncAt || state.auth.pulledAt).toISOString()) : '');
    return '<div class="lk-card' + (state.auth.error ? ' has-error' : '') + '" id="accountCard">' +
      '<div class="lk-card-top">' +
        '<span class="lk-avatar">' + esc(accountInitial()) + '</span>' +
        '<div class="lk-who"><div class="lk-name">' + esc(accountName()) + '</div>' +
          '<div class="lk-mail">' + esc(accountEmail()) + '</div></div>' +
        '<button class="pill plain sm" data-action="logout">' + ic('logout') + '<span class="pill-label">로그아웃</span></button>' +
      '</div>' +
      '<div class="lk-foot">' +
        '<span class="lk-state' + (state.auth.error ? ' warn' : ' ok') + '">' +
          (state.auth.syncing ? '<span class="lk-spin"></span>' : ic('shield')) + '<span>' + esc(status) + '</span></span>' +
        '<span class="lk-devices">' +
          '<span class="lk-chip">' + ic('phone') + '이 기기 ' + esc(deviceName()) + '</span>' +
          '<span class="lk-chip accent">' + ic('devices') + '다른 기기 ' + devices + '대</span>' +
        '</span>' +
      '</div>' +
    '</div>';
  }

  function deviceAppRow(dev, entry) {
    var app = state.byId.get(entry.appId) || null;
    var known = app ? appStatus(app) : 'install';
    var label, cls, icon;
    if (!app) { label = '없는 앱'; cls = 'plain'; icon = ''; }
    else if (known === 'open') { label = '최신'; cls = 'plain'; icon = 'check'; }
    else if (known === 'update') { label = '업데이트'; cls = 'soft'; icon = 'update'; }
    else { label = '설치'; cls = 'brand'; icon = 'download'; }
    var appIcon = app ? app._icon : 'icons/velo-store.png';
    var name = app ? app.name : (entry.name || entry.packageName);
    var ver = entry.versionName ? 'v' + entry.versionName : '';
    return '<div class="devapp' + (app ? '' : ' muted') + '" role="button" tabindex="0" ' +
      (app ? 'data-app="' + esc(app.id) + '"' : '') + '>' +
      '<img class="devapp-ic" src="' + esc(appIcon) + '" alt="" loading="lazy">' +
      '<span class="devapp-main"><span class="devapp-name">' + esc(name) + '</span>' +
        '<span class="devapp-ver">' + ic('tag') + esc(ver) + '</span></span>' +
      (app ? '<button class="pill ' + cls + ' sm" data-action="devAppGo" data-app="' + esc(app.id) + '">' +
        (icon ? ic(icon) : '') + '<span class="pill-label">' + label + '</span></button>' : '') +
    '</div>';
  }

  function deviceCardHTML(dev) {
    var apps = Array.isArray(dev.apps) ? dev.apps : [];
    var stamp = timeAgo(dev.updatedAt);
    return '<div class="devcard">' +
      '<div class="devcard-head">' +
        '<span class="devcard-ic">' + ic('phone') + '</span>' +
        '<div class="devcard-main"><div class="devcard-name">' + esc(dev.name || '기기') + '</div>' +
          '<div class="devcard-sub">' + esc(dev.os || '') + (stamp ? ' · 마지막 동기화 ' + esc(stamp) : '') + '</div></div>' +
        '<span class="devcard-count">' + apps.length + '개</span>' +
      '</div>' +
      (apps.length
        ? '<div class="devcard-apps">' + apps.map(function (e) { return deviceAppRow(dev, e); }).join('') + '</div>'
        : '<p class="devcard-empty">이 기기에는 아직 Velo 앱이 설치되어 있지 않아요.</p>') +
    '</div>';
  }

  function devicesSectionHTML() {
    var headIcon = '<span class="sec-ic">' + ic('devices') + '</span>';
    if (!signedIn()) {
      return '<section class="sec" id="sec-devices">' +
        '<div class="sec-head"><div class="sec-heading">' + headIcon + '<h2 class="sec-title">다른 기기의 앱</h2></div></div>' +
        '<div class="dev-empty"><span class="dev-empty-art">' + ic('phone') + '</span>' +
          '<h3>로그인하면 기기가 표시돼요</h3>' +
          '<p>같은 LK 계정으로 로그인한 기기의 앱과 버전이 여기에 모입니다.</p></div>' +
      '</section>';
    }
    var others = otherDevices();
    var body;
    if (!others.length) {
      body = '<div class="dev-empty"><span class="dev-empty-art">' + ic('phone') + '</span>' +
        '<h3>다른 기기에서 Velo Store에 로그인하면 여기에 표시됩니다</h3>' +
        '<p>이 기기 동기화 ' + esc(timeAgo(new Date(state.auth.lastSyncAt || state.auth.pulledAt || Date.now()).toISOString())) + ' · 연결된 다른 기기 0대</p></div>';
    } else {
      body = '<div class="devcards">' + others.map(deviceCardHTML).join('') + '</div>';
    }
    return '<section class="sec" id="sec-devices">' +
      '<div class="sec-head"><div class="sec-heading">' + headIcon + '<h2 class="sec-title">다른 기기의 앱</h2></div>' +
        '<button class="sec-more' + (state.auth.syncing ? '' : ' accent') + '" data-action="syncNow">' +
          ic('refresh') + (state.auth.syncing ? '동기화 중' : '동기화') + '</button></div>' +
      body +
    '</section>';
  }

  function requestCardHTML(req) {
    var app = state.byId.get(req.appId) || null;
    var icon = app ? app._icon : 'icons/velo-store.png';
    var name = app ? app.name : (req.appName || '앱');
    return '<div class="reqcard" data-req="' + esc(req.id) + '">' +
      '<img class="reqcard-ic" src="' + esc(icon) + '" alt="">' +
      '<div class="reqcard-main">' +
        '<div class="reqcard-title">' + esc(req.fromDeviceName || '다른 기기') + '에서 보낸 설치 요청</div>' +
        '<div class="reqcard-sub">' + esc(name) + (req.versionName ? ' ' + esc(req.versionName) : '') + ' · ' + esc(timeAgo(req.createdAt)) + '</div>' +
      '</div>' +
      '<button class="pill brand sm" data-action="doRequest" data-req="' + esc(req.id) + '">' + ic('download') + '<span class="pill-label">설치</span></button>' +
      '<button class="reqcard-x" data-action="dropRequest" data-req="' + esc(req.id) + '" aria-label="요청 닫기">' + ic('close') + '</button>' +
    '</div>';
  }

  function requestsSectionHTML(compact) {
    var list = pendingRequests();
    if (!list.length) return '';
    return '<section class="sec reqsec' + (compact ? ' compact' : '') + '" id="sec-requests">' +
      '<div class="sec-head"><div class="sec-heading"><span class="sec-ic">' + ic('bell') + '</span><h2 class="sec-title">설치 요청<span class="count">' + list.length + '</span></h2></div></div>' +
      '<div class="reqlist">' + list.map(requestCardHTML).join('') + '</div>' +
    '</section>';
  }

  /** Repaints the live account bits in place, without throwing the tab away. */
  function paintAccount() {
    var btn = document.getElementById('profileBtn');
    if (btn) {
      btn.innerHTML = signedIn()
        ? '<span class="avatar">' + esc(accountInitial()) + '</span>'
        : ic('person');
      btn.classList.toggle('signed', signedIn());
      btn.setAttribute('aria-label', signedIn() ? accountName() + ' 계정' : '내 앱');
    }
    var card = document.getElementById('accountCard');
    if (card) card.outerHTML = accountCardHTML();
    var box = document.getElementById('devicesBox');
    if (box) box.innerHTML = devicesSectionHTML();
    var req = document.getElementById('requestsBox');
    if (req) req.innerHTML = requestsSectionHTML(false);
    var hreq = document.getElementById('homeRequests');
    if (hreq) hreq.innerHTML = requestsSectionHTML(true);
    updateBell();
  }

  function updateBell() {
    var bell = document.getElementById('bellBadge');
    if (!bell) return;
    var n = updatableApps().length + pendingRequests().length;
    bell.textContent = n > 9 ? '9+' : String(n);
    bell.classList.toggle('hidden', !n);
  }

  /* ---- installing from another device ------------------------------- */

  function openSheet(appId) {
    var app = state.byId.get(appId);
    if (!app) return;
    if (!signedIn()) {
      showToast('먼저 LK 계정으로 로그인해 주세요');
      state.tab = 'me';
      renderTab();
      return;
    }
    if (!otherDevices().length) {
      showToast('다른 기기에서 Velo Store에 로그인하면 보낼 수 있어요');
      return;
    }
    state.sheet.open = true;
    state.sheet.appId = appId;
    state.sheet.sendingTo = '';
    renderSheet();
  }

  function closeSheet() {
    state.sheet.open = false;
    state.sheet.appId = null;
    state.sheet.sendingTo = '';
    renderSheet();
  }

  function renderSheet() {
    var host = document.getElementById('sheetHost');
    if (!host) return;
    if (!state.sheet.open) {
      host.classList.remove('open');
      host.innerHTML = '';
      return;
    }
    var app = state.byId.get(state.sheet.appId);
    if (!app) { host.innerHTML = ''; return; }
    var devices = otherDevices();
    host.innerHTML =
      '<div class="sheet-scrim" data-action="sheetClose"></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-label="다른 기기에 설치">' +
        '<span class="sheet-grab"></span>' +
        '<h3 class="sheet-title"><span class="sec-ic sm">' + ic('phone') + '</span>다른 기기에 설치</h3>' +
        '<p class="sheet-sub">' + esc(app.name) + ' ' + esc(versionLabel(app)) +
          (app.sizeBytes ? ' (' + fmtSize(app.sizeBytes) + ')' : '') + ' 설치 요청을 어느 기기에 보낼까요?</p>' +
        '<div class="sheet-list">' + devices.map(function (d) {
          var busy = state.sheet.sendingTo === d.deviceId;
          return '<button class="sheet-row" data-action="pickDevice" data-dev="' + esc(d.deviceId) + '"' + (busy ? ' disabled' : '') + '>' +
            '<span class="sheet-ic">' + ic('phone') + '</span>' +
            '<span class="sheet-main"><span class="sheet-name">' + esc(d.name || '기기') + '</span>' +
              '<span class="sheet-sub">' + esc(d.os || '') + ' · ' + esc(timeAgo(d.updatedAt) || '동기화 전') + '</span></span>' +
            '<span class="sheet-go">' + (busy ? '보내는 중' : '보내기') + arrowSlot('sm') + '</span></button>';
        }).join('') + '</div>' +
        '<button class="sheet-cancel" data-action="sheetClose">' + ic('close') + '<span>취소</span></button>' +
      '</div>';
    host.classList.add('open');
  }

  async function sendInstallRequest(targetDeviceId) {
    var app = state.byId.get(state.sheet.appId);
    if (!app) return;
    var target = null;
    otherDevices().forEach(function (d) { if (d.deviceId === targetDeviceId) target = d; });
    if (!target) return;
    state.sheet.sendingTo = targetDeviceId;
    renderSheet();
    var req = {
      id: 'req-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      targetDeviceId: target.deviceId,
      targetDeviceName: target.name || '기기',
      fromDeviceId: deviceId(),
      fromDeviceName: deviceName(),
      appId: app.id,
      appName: app.name,
      versionName: app.versionName,
      versionCode: Number(app.versionCode) || 0,
      packageName: app.packageName,
      apkUrl: app.apkUrl || '',
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    try {
      var row = await sbGetRow();
      applySyncRow(Array.isArray(row) ? row[0] : row);
      var value = state.sync.value || {};
      var requests = (state.sync.installRequests || []).slice(-39);
      requests.push(req);
      var devices = state.sync.devices.slice();
      var mine = myDeviceEntry();
      if (state.native) {
        var found = false;
        devices = devices.map(function (d) {
          if (d.deviceId === mine.deviceId) { found = true; return Object.assign({}, d, mine); }
          return d;
        });
        if (!found) devices.push(mine);
      }
      var next = { v: 1, service: 'velostore', updatedAt: new Date().toISOString(), devices: devices, installRequests: requests };
      await sbPutRow(next);
      state.sync.devices = devices;
      state.sync.installRequests = requests;
      state.sync.value = next;
      state.sheet.sendingTo = '';
      closeSheet();
      showToast(target.name + '에 설치 요청을 보냈어요');
      if (state.detailOpen) renderDetail();
    } catch (e) {
      state.sheet.sendingTo = '';
      renderSheet();
      showToast(e && e.message === 'login-expired' ? '로그인이 만료되었습니다' : '설치 요청을 보내지 못했어요');
    }
  }

  /** Starts the download for a request that named this device. */
  async function runRequest(reqId) {
    var req = null;
    state.sync.installRequests.forEach(function (r) { if (r.id === reqId) req = r; });
    if (!req) return;
    var app = state.byId.get(req.appId);
    if (app) {
      closeAllDetail();
      startInstall(app);
    } else if (state.native && req.apkUrl) {
      try { window.VeloStore.downloadAndInstall(req.appId || 'remote', req.apkUrl); } catch (e) { /* ignore */ }
    }
    await markRequest(reqId, 'completed');
  }

  async function markRequest(reqId, status) {
    var requests = state.sync.installRequests.map(function (r) {
      if (r.id !== reqId) return r;
      return Object.assign({}, r, { status: status, completedAt: new Date().toISOString() });
    });
    state.sync.installRequests = requests;
    paintAccount();
    if (state.tab === 'home' || state.tab === 'me') renderTab(false);
    if (!signedIn()) return;
    try {
      var value = Object.assign({}, state.sync.value || {}, {
        v: 1, service: 'velostore', updatedAt: new Date().toISOString(),
        devices: state.sync.devices, installRequests: requests
      });
      await sbPutRow(value);
      state.sync.value = value;
    } catch (e) { /* the local state already reflects it */ }
  }

  /* ---- developers --------------------------------------------------- */

  function developerMeta(name) {
    var meta = (state.developers && state.developers[name]) || {};
    var apps = state.apps.filter(function (a) { return (a.developer || '') === name; });
    var fallback = {
      name: name,
      tagline: meta.tagline || (apps.length ? 'Velo 패밀리 앱 ' + apps.length + '종' : ''),
      about: meta.about || '',
      since: meta.since || '',
      accent: meta.accent || '',
      tone: meta.tone || 'violet'
    };
    Object.keys(meta).forEach(function (k) { fallback[k] = meta[k]; });
    fallback.apps = apps;
    return fallback;
  }

  function openDeveloper(name) {
    if (!name) return;
    state.viewStack.push({ kind: 'developer', name: name });
    state.detailOpen = true;
    detailEl.classList.add('view-flow');
    renderDetail();
    setTimeout(function () { detailEl.classList.remove('view-flow'); }, 380);
    detailEl.classList.add('show');
    detailEl.setAttribute('aria-hidden', 'false');
    updateNav();
    applyStatusBar();
    var sc = document.getElementById('detailScroll');
    if (sc) sc.scrollTop = 0;
    try { history.pushState({ velo: 'developer', name: name }, ''); } catch (e) { /* ignore */ }
  }

  function developerViewHTML(meta) {
    var apps = meta.apps;
    var spot = apps[0] || null;
    var initials = String(meta.name || '?').trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    return '<div class="detail-bar"><button class="icon-btn" data-action="back" aria-label="뒤로">' + ic('back') + '</button>' +
        '<span class="detail-bar-title">개발자</span></div>' +
      '<div class="detail-scroll" id="detailScroll">' +
        '<header class="dev-banner tone-' + esc(meta.tone || 'violet') + '">' +
          '<span class="dev-mark-lg">' + esc(initials) + '</span>' +
          '<div class="dev-banner-text"><h1>' + esc(meta.name) + '</h1>' +
            '<p>' + esc(meta.tagline || '') + '</p>' +
            '<div class="dev-badges"><span class="dev-badge">' + ic('layers') + '앱 ' + apps.length + '개</span>' +
              (meta.since ? '<span class="dev-badge ghost">' + ic('calendar') + esc(meta.since) + '</span>' : '') + '</div></div>' +
        '</header>' +
        (meta.about ? '<p class="dev-about">' + esc(meta.about) + '</p>' : '') +
        (spot ? '<section class="d-sec dev-spot-sec"><h2 class="d-sec-title"><span class="sec-ic sm">' + ic('star') + '</span>대표 앱</h2></section>' + devSpotHTML(spot) : '') +
        '<section class="d-sec"><h2 class="d-sec-title"><span class="sec-ic sm">' + ic('grid') + '</span>' + esc(meta.name) + '의 앱<span class="count">' + apps.length + '</span></h2>' +
          '<div class="grid dev-grid">' + apps.map(cardHTML).join('') + '</div></section>' +
      '</div>';
  }

  function devSpotHTML(app) {
    var st = appStatus(app);
    var action = st === 'update'
      ? '<button class="pill brand" data-action="install" data-app="' + esc(app.id) + '">' + ic('update') + '<span class="pill-label">업데이트</span></button>'
      : st === 'open'
        ? '<button class="pill plain" data-action="open" data-app="' + esc(app.id) + '">' + ic('launch') + '<span class="pill-label">열기</span></button>'
        : '<button class="pill brand" data-action="install" data-app="' + esc(app.id) + '">' + ic('download') + '<span class="pill-label">설치</span></button>';
    return '<div class="dev-spot" data-app="' + esc(app.id) + '">' +
      '<img class="dev-spot-ic" src="' + esc(app._icon) + '" alt="">' +
      '<div class="dev-spot-main"><div class="dev-spot-name">' + esc(app.name) + '</div>' +
        '<div class="dev-spot-line">' + esc(app.tagline || app.description || '') + '</div>' +
        '<div class="dev-spot-tags"><span class="tag">' + ic('tag') + esc(versionLabel(app)) + '</span>' +
          (app.sizeBytes ? '<span class="tag">' + ic('box') + fmtSize(app.sizeBytes) + '</span>' : '') + '</div></div>' +
      action +
    '</div>';
  }

  function portalCardHTML() {
    return '<button class="portal-card wf-btn" data-action="goDev">' +
      '<span class="portal-ic">' + ic('code') + '</span>' +
      '<span class="portal-main"><span class="portal-title">개발자 포털</span>' +
        '<span class="portal-sub">앱별 조회·설치 통계와 Velo Developer Portal</span></span>' +
      '<span class="portal-go">' + arrowSlot() + '</span></button>';
  }

  function renderMe() {
    var updates = updatableApps();
    var installed = installedStoreApps();
    var deviceLabel;
    if (state.device && state.device.model) {
      deviceLabel = esc(state.device.model) + (state.device.android ? ' · ' + esc(state.device.android) : '');
    } else if (state.native) {
      deviceLabel = '이 기기';
    } else {
      deviceLabel = '웹 미리보기';
    }

    var updatesHTML = updates.length
      ? sectionHTML('updates', '업데이트 가능<span class="count">' + updates.length + '</span>',
          '<div class="rows">' + updates.map(rowHTML).join('') + '</div>', ic('download') + '모두 업데이트', 'updateAll', 'update')
      : sectionHTML('updates', '업데이트 가능',
          '<p class="me-note">설치된 앱이 모두 최신 버전이에요.</p>', null, null, 'update');

    var installedHTML = sectionHTML('installed', '설치된 앱' + (installed.length ? '<span class="count">' + installed.length + '</span>' : ''),
      installed.length
        ? '<div class="rows">' + installed.map(rowHTML).join('') + '</div>'
        : '<p class="me-note">아직 Velo Store에서 설치한 앱이 없어요. 홈에서 앱을 찾아 설치해 보세요.</p>', null, null, 'check');

    var lastCheckedText;
    var checkedClass = '';
    if (state.lastChecked) {
      var t = state.lastChecked.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
      if (updates.length) {
        lastCheckedText = t + ' 확인 · 업데이트 ' + updates.length + '개 발견';
        checkedClass = 'warn';
      } else if (storeUpdateAvailable()) {
        lastCheckedText = t + ' 확인 · 새 스토어 버전 발견';
        checkedClass = 'warn';
      } else {
        lastCheckedText = t + ' 확인 · 최신 상태';
        checkedClass = 'ok';
      }
    } else {
      lastCheckedText = updates.length ? '업데이트 ' + updates.length + '개를 찾았어요' : '최신 버전인지 확인해 보세요';
      if (updates.length) checkedClass = 'warn';
    }

    var permValue, permClass, permAction = '';
    if (state.native) {
      permValue = state.canInstall ? '허용됨' : '앱 설치 권한이 필요해요';
      permClass = state.canInstall ? 'ok' : 'warn';
      if (!state.canInstall) {
        permAction = '<button class="pill brand sm" data-action="permAllow">' + ic('shield') + '<span class="pill-label">허용</span></button>';
      }
    } else {
      permValue = '이 기기에서는 앱 설치 화면이 열려요';
      permClass = '';
    }

    var settingsHTML = sectionHTML('settings', '설정',
      '<div class="panel">' +
        themeRowHTML() +
        settingRow('shield', '앱 설치 권한', permValue, permClass, permAction) +
        settingRow('refresh', '업데이트 확인', esc(lastCheckedText), checkedClass,
          '<button class="pill plain sm wf-btn" data-action="checkUpdate">' + ic('refresh') + '<span class="pill-label">확인</span></button>') +
        settingSwitchRow('bell', '업데이트 알림', notifySubText(), 'notify', !!state.prefs.notify) +
        settingRow('phone', '이 기기', deviceLabel, '') +
      '</div>', null, null, 'settings');

    var deviceShort = state.device && state.device.model
      ? state.device.model
      : (state.native ? '이 기기' : '웹 미리보기');
    return '<div class="page">' +
      '<header class="mast"><p>이 기기 ' + esc(deviceShort) + ' · 설치 ' + installed.length + '개 · 업데이트 ' + updates.length + '개</p></header>' +
      accountCardHTML() +
      '<div id="requestsBox">' + requestsSectionHTML(false) + '</div>' +
      '<div id="devicesBox">' + devicesSectionHTML() + '</div>' +
      updatesHTML + installedHTML + storeCardHTML() + portalCardHTML() + settingsHTML +
      '<p class="me-note">Velo Store v' + esc(state.storeVersion) + ' (빌드 ' + esc(state.storeVersionCode) + ') · LK Group</p>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* developer portal                                                    */
  /* ------------------------------------------------------------------ */

  function statTile(iconName, label, value, sub) {
    return '<div class="stat-tile">' +
      '<div class="stat-top"><div class="stat-num">' + value + '</div>' +
        '<span class="stat-ic">' + ic(iconName) + '</span></div>' +
      '<div class="stat-label">' + label + '</div>' +
      (sub ? '<div class="stat-sub">' + sub + '</div>' : '') +
    '</div>';
  }

  function devAppsHTML(sum) {
    var rows = state.apps.map(function (app) {
      var s = sum.apps[app.id] || { views: 0, installs: 0, downloads: 0 };
      var inst = state.installed[app.packageName];
      var bits = [];
      bits.push(metaPiece('eye', s.views ? '조회 ' + fmtCount(s.views) : '조회 0'));
      bits.push(metaPiece('download', s.installs ? '설치 ' + fmtCount(s.installs) : '설치 0'));
      if (inst) bits.push(metaPiece('phone', '내 기기 v' + esc(inst.versionName || '')));
      return '<div class="row dev-row" role="button" tabindex="0" data-app="' + esc(app.id) + '">' +
        '<img class="row-icon" src="' + esc(app._icon || '') + '" alt="" loading="lazy">' +
        '<div class="row-main"><div class="row-name">' + esc(app.name) + '</div>' +
          '<div class="row-sub">' + bits.join('') + '</div></div>' +
        '<span class="dev-ver">v' + esc(app.versionName || '') + '</span>' +
      '</div>';
    }).join('');
    return rows || '<div class="dev-empty-note">공개된 앱이 없어요.</div>';
  }

  function devChartHTML(sum) {
    var max = 1;
    sum.days.forEach(function (d) { max = Math.max(max, d.views, d.installs); });
    var cols = sum.days.map(function (d) {
      var vh = d.views ? Math.max(8, Math.round(d.views / max * 100)) : 3;
      var ih = d.installs ? Math.max(8, Math.round(d.installs / max * 100)) : 3;
      return '<div class="chart-col" data-day="' + d.key + '">' +
        '<div class="chart-bars">' +
          '<span class="chart-bar view' + (d.views ? '' : ' zero') + '" style="height:' + vh + '%"></span>' +
          '<span class="chart-bar install' + (d.installs ? '' : ' zero') + '" style="height:' + ih + '%"></span>' +
        '</div><span class="chart-day">' + d.label + '</span></div>';
    }).join('');
    return '<div class="stat-chart">' + cols + '</div>' +
      '<div class="chart-legend"><span class="lg view"></span>조회' +
        '<span class="lg install"></span>설치 시작</div>';
  }

  /* The developer console is private: without a confirmed LK session the tab shows
     only a login gate. Nothing from the console is rendered or fetched for guests. */
  function renderDevGate(title, body, retry) {
    return '<div class="page dev-gate">' +
      '<div class="dev-gate-card">' +
        '<span class="dev-gate-ic">' + ic('shield') + '</span>' +
        '<h2>' + esc(title || 'LK 계정으로 로그인') + '</h2>' +
        '<p>' + body + '</p>' +
        '<div class="dev-gate-acts">' +
          '<button class="pill brand" data-action="login">' + ic('person') + '<span class="pill-label">LK 계정으로 로그인</span></button>' +
          (retry ? '<button class="pill ghost" data-action="devRetry">' + ic('refresh') + '<span class="pill-label">다시 확인</span></button>' : '') +
          '<button class="pill ghost" data-action="devStore">' + ic('home') + '<span class="pill-label">스토어로</span></button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderDevChecking() {
    return '<div class="page dev-gate">' +
      '<div class="dev-gate-card checking">' +
        '<span class="dev-gate-ic">' + ic('shield') + '</span>' +
        '<h2>계정을 확인하고 있어요</h2>' +
        '<p>LK 계정으로 로그인했는지 확인한 뒤 개발자 포털을 열어요.</p>' +
      '</div>' +
    '</div>';
  }

  /** Checks the stored session against the LK account server; an expired or invalid
      token is dropped so the tab cannot open on a stale session. */
  async function verifyDevAccess() {
    if (!signedIn()) return false;
    try {
      var token = await accessToken();
      var res = await fetch(SB_URL + '/auth/v1/user', {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + token, Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) saveSession(null);
        return false;
      }
      var user = await res.json();
      if (!user || !user.id) return false;
      if (state.auth.session && state.auth.session.user !== user) {
        state.auth.session.user = user;
        saveSession(state.auth.session);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function renderDevTab() {
    var loginBody = 'Velo Developer Portal은 Velo Store와 같은 LK 계정으로 씁니다.<br>로그인하면 앱별 조회·설치 통계와 웹 포털을 바로 쓸 수 있어요.';
    if (!signedIn()) {
      state.devAuth.status = 'idle';
      mainEl.innerHTML = renderDevGate('LK 계정으로 로그인', loginBody, false);
      return;
    }
    var st = state.devAuth.status;
    if (st === 'idle' || st === 'checking') {
      state.devAuth.status = 'checking';
      mainEl.innerHTML = renderDevChecking();
      verifyDevAccess().then(function (ok) {
        state.devAuth.status = ok ? 'ok' : 'denied';
        if (state.tab === 'dev' && !state.detailOpen) renderTab(false);
      });
      return;
    }
    if (st === 'denied') {
      mainEl.innerHTML = renderDevGate('로그인을 확인하지 못했어요',
        'LK 계정 세션이 만료되었거나 확인되지 않았어요.<br>다시 로그인한 뒤 개발자 포털을 열어 주세요.', true);
      return;
    }
    mainEl.innerHTML = renderDev();
    if (!state.stats.loaded && !state.stats.loading) {
      fetchStats().then(function () { if (state.tab === 'dev' && !state.detailOpen && state.devAuth.status === 'ok') renderTab(false); });
    }
  }

  function renderDev() {
    var sum = statsSummary();
    var total = sum.views + sum.installs + sum.downloads + sum.opens;
    var chart = '<div class="sec"><div class="sec-head"><div class="sec-heading"><span class="sec-ic">' + ic('calendar') + '</span><h2 class="sec-title">최근 7일</h2></div>' +
      '<span class="dev-stamp">' + (state.stats.loading ? '불러오는 중' : (state.stats.error || '지금')) + '</span></div>' +
      devChartHTML(sum) + '</div>';

    var stats = '<div class="stat-tiles">' +
      statTile('eye', '조회', fmtCount(sum.views), sum.todayViews ? '오늘 ' + fmtCount(sum.todayViews) : '') +
      statTile('download', '설치 시작', fmtCount(sum.installs), sum.todayInstalls ? '오늘 ' + fmtCount(sum.todayInstalls) : '') +
      statTile('box', '다운로드 완료', fmtCount(sum.downloads), '') +
      statTile('launch', '열기', fmtCount(sum.opens), '') +
    '</div>';

    var emptyNote = total ? '' :
      '<p class="dev-note">아직 기록이 없어요. 앱 상세를 열면 조회가, 설치를 누르면 설치 시작이 쌓입니다.</p>';

    var account = signedIn()
      ? '<div class="panel"><div class="panel-row"><span class="panel-ic">' + ic('person') + '</span>' +
          '<div class="panel-main"><div class="panel-title">' + esc(accountName() || 'LK 계정') + '</div>' +
            '<div class="panel-sub">' + esc(accountEmail()) + '</div></div></div></div>'
      : '<div class="panel"><div class="panel-row"><span class="panel-ic">' + ic('shield') + '</span>' +
          '<div class="panel-main"><div class="panel-title">로그인하면 포털의 수정 내용도 함께 보여요</div>' +
            '<div class="panel-sub">웹 포털에서 올린 앱·개발자 페이지가 이 기기에도 반영됩니다</div></div>' +
          '<button class="pill brand sm" data-action="login">' + ic('person') + '<span class="pill-label">로그인</span></button></div></div>';

    return '<div class="page">' +
      '<header class="mast"><p>앱 ' + state.apps.length + '개 · 최근 7일 조회 ' + fmtCount(sum.views) + ' · 설치 시작 ' + fmtCount(sum.installs) + '</p></header>' +
      stats + emptyNote + chart +
      sectionHTML('dev-apps', '앱별 현황', '<div class="rows">' + devAppsHTML(sum) + '</div>', null, null, 'grid') +
      sectionHTML('dev-portal', '웹 포털',
        '<div class="panel"><div class="panel-row"><span class="panel-ic purple">' + ic('globe') + '</span>' +
          '<div class="panel-main"><div class="panel-title">Velo Developer Portal</div>' +
            '<div class="panel-sub">앱 등록·편집, 개발자 페이지, 웹→APK 변환, 전체 통계</div></div>' +
          '<button class="pill brand sm" data-action="portal">' + ic('launch') + '<span class="pill-label">열기</span></button></div></div>',
        null, null, 'globe') +
      account +
      '<p class="me-note">Velo Store ' + esc(state.storeVersion) + ' · LK Group</p>' +
    '</div>';
  }

  function fmtCount(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    if (n < 100000) return (n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\.0$/, '') + '천';
    return (n / 10000).toFixed(1).replace(/\.0$/, '') + '만';
  }

  var secretTaps = [];
  function tapSecret() {
    var now = Date.now();
    secretTaps = secretTaps.filter(function (t) { return now - t < 2600; });
    secretTaps.push(now);
    if (secretTaps.length < 5) return;
    secretTaps = [];
    try {
      if (state.native && window.VeloStore.openExternalUrl) { window.VeloStore.openExternalUrl(ADMIN_URL); return; }
    } catch (e) { /* fall through */ }
    window.open(ADMIN_URL, '_blank', 'noopener');
  }

  function openPortal() {
    try {
      if (state.native && window.VeloStore.openExternalUrl) { window.VeloStore.openExternalUrl(PORTAL_URL); return; }
    } catch (e) { /* fall through to a new tab */ }
    window.open(PORTAL_URL, '_blank', 'noopener');
  }

  /* ------------------------------------------------------------------ */
  /* tabs                                                                */
  /* ------------------------------------------------------------------ */

  function renderTab(scrollTop) {
    if (scrollTop !== false) window.scrollTo(0, 0);
    var pageDir = state.tabDir || 0;
    state.tabDir = 0;
    mainEl.style.setProperty('--page-dir', String(pageDir));
    mainEl.style.setProperty('--page-delay', '0ms');
    if (state.tab === 'home') { mainEl.innerHTML = renderHome(); bindHeroSwipe(); }
    else if (state.tab === 'explore') mainEl.innerHTML = renderExplore();
    else if (state.tab === 'games') mainEl.innerHTML = renderGames();
    else if (state.tab === 'search') {
      mainEl.innerHTML = renderSearch();
      bindSearch();
      if (state.focusSearch) {
        state.focusSearch = false;
        setTimeout(function () {
          var inp = document.getElementById('searchInput');
          if (inp && state.tab === 'search') inp.focus({ preventScroll: true });
        }, 70);
      }
    }
    else if (state.tab === 'me') {
      mainEl.innerHTML = renderMe();
      requestAnimationFrame(function () { moveThemeInd(document.getElementById('themeSeg')); });
    }
    else if (state.tab === 'dev') renderDevTab();
    updateNav();
    applyStatusBar();
  }

  /** Water Flow tab switch: the old page drifts out while the new one settles in from its direction. */
  function animateLeavingPage(oldPage, dir) {
    if (!oldPage || reducedMotion() || !oldPage.animate) return;
    var rect = oldPage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var ghost = oldPage.cloneNode(true);
    Array.prototype.forEach.call(ghost.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
    ghost.classList.add('page-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = 'position:fixed;left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width +
      'px;height:' + rect.height + 'px;margin:0;overflow:hidden;pointer-events:none;z-index:5;animation:none;';
    document.body.appendChild(ghost);
    var anim = ghost.animate([
      { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' },
      { opacity: 0, transform: 'translate3d(' + (-dir * 8) + 'px,-4px,0) scale(0.998)' }
    ], { duration: 140, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'both' });
    var done = function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); };
    anim.onfinish = done;
    anim.oncancel = done;
    setTimeout(done, 175);
  }

  function switchTab(tab, opts) {
    if (state.detailOpen) closeAllDetail();
    if (tab === 'search' && state.tab !== 'search') {
      state.searchReturn = (state.tab === 'dev' || state.tab === 'search') ? 'home' : state.tab;
      state.focusSearch = !(opts && opts.noFocus);
    }
    if (tab === 'dev' && state.tab !== 'dev') {
      state.devOrigin = (state.tab === 'search' || state.tab === 'dev') ? 'home' : state.tab;
    }
    var order = { home: 0, explore: 1, games: 2, me: 3 };
    var prev = order[state.tab];
    var next = order[tab];
    state.tabDir = (prev === undefined || next === undefined || prev === next) ? 0 : (next > prev ? 1 : -1);
    var oldPage = mainEl.querySelector('.page');
    if (oldPage) animateLeavingPage(oldPage, state.tabDir);
    state.tab = tab;
    renderTab();
  }

  function closeAllDetail() {
    if (state.detailCloseAnim) { state.detailCloseAnim.onfinish = null; state.detailCloseAnim.oncancel = null; try { state.detailCloseAnim.cancel(); } catch (e) { /* ignore */ } state.detailCloseAnim = null; }
    if (detailEl.__introAnim) { detailEl.__introAnim.onfinish = null; detailEl.__introAnim.oncancel = null; try { detailEl.__introAnim.cancel(); } catch (e) { /* ignore */ } detailEl.__introAnim = null; }
    detailEl.style.pointerEvents = '';
    detailEl.style.clipPath = '';
    detailEl.style.transition = '';
    detailEl.style.transform = '';
    state.detailOrigin = null;
    if (!state.detailOpen) return;
    state.viewStack = [];
    state.detailOpen = false;
    state.detailId = null;
    detailEl.style.transition = 'none';
    detailEl.classList.remove('show');
    void detailEl.offsetWidth;
    detailEl.style.transition = '';
    detailEl.setAttribute('aria-hidden', 'true');
    updateNav();
    applyStatusBar();
  }

  function pulseChip(id) {
    var chip = mainEl.querySelector('.chip[data-chip="' + id + '"]');
    if (!chip) return;
    chip.classList.remove('is-picked');
    void chip.offsetWidth;
    chip.classList.add('is-picked');
    playIconsIn(chip);
    setTimeout(function () { chip.classList.remove('is-picked'); }, 380);
  }

  function handleChip(id, context) {
    if (context === 'explore') {
      state.category = id;
      renderTab(false);
      pulseChip(id);
      return;
    }
    if (context === 'home') {
      state.category = id;
      renderTab(false);
      pulseChip(id);
      return;
    }
    state.category = id;
    var chips = mainEl.querySelector('.chips');
    if (chips) chips.outerHTML = chipsHTML('search');
    var box = document.getElementById('searchResults');
    if (box) box.innerHTML = searchResultsHTML();
    pulseChip(id);
  }

  /* ------------------------------------------------------------------ */
  /* detail                                                              */
  /* ------------------------------------------------------------------ */

  function ctaHTML(app) {
    var status = appStatus(app);
    var ins = state.installs[app.id] || { state: 'idle', percent: 0, error: '' };
    if (app.type === 'web') {
      return '<button class="cta primary" data-action="open" data-app="' + esc(app.id) + '">' +
        '<span class="cta-label">' + ic('launch') + '열기</span></button>' +
        '<div class="cta-hint">브라우저에서 바로 열려요</div>';
    }
    if (ins.state === 'downloading') {
      return '<button class="cta busy" data-action="noop" aria-label="다운로드 중">' +
        '<span class="cta-fill" id="ctaFill" style="width:' + ins.percent + '%"></span>' +
        '<span class="cta-label"><span class="spin-ic">' + ic('refresh') + '</span><span id="ctaLabel">다운로드 중 ' + ins.percent + '%</span></span></button>' +
        '<div class="cta-hint">내려받는 동안 앱을 나가도 계속돼요</div>';
    }
    if (ins.state === 'installing' || ins.state === 'done') {
      return '<button class="cta busy" data-action="noop"><span class="cta-label"><span class="spin-ic">' + ic('refresh') + '</span><span>설치 화면 여는 중…</span></span></button>' +
        '<div class="cta-hint">안드로이드 설치 화면에서 설치를 눌러 주세요</div>';
    }
    if (ins.state === 'permission') {
      return '<button class="cta primary" data-action="permAllow" data-app="' + esc(app.id) + '">' +
        '<span class="cta-label">' + ic('shield') + '설치 권한 허용하기</span></button>' +
        '<div class="cta-hint accent">알 수 없는 앱 설치를 허용하면 설치가 이어져요</div>';
    }
    if (ins.state === 'error') {
      return '<button class="cta primary" data-action="install" data-app="' + esc(app.id) + '">' +
        '<span class="cta-label">' + ic('download') + '다시 시도</span></button>' +
        '<div class="cta-hint error">' + esc(ins.error || '다운로드에 실패했어요.') + '</div>';
    }
    if (status === 'update') {
      var inst = state.installed[app.packageName];
      return '<button class="cta primary" data-action="install" data-app="' + esc(app.id) + '">' +
        '<span class="cta-label">' + ic('download') + '업데이트</span></button>' +
        '<div class="cta-hint">v' + esc(inst.versionName) + ' → v' + esc(app.versionName) + '</div>';
    }
    if (status === 'open') {
      return '<button class="cta open" data-action="open" data-app="' + esc(app.id) + '">' +
        '<span class="cta-label">' + ic('launch') + '열기</span></button>' +
        '<div class="cta-hint">v' + esc(app.versionName) + ' 설치됨</div>';
    }
    return '<button class="cta primary" data-action="install" data-app="' + esc(app.id) + '">' +
      '<span class="cta-label">' + ic('download') + '설치</span></button>';
  }

  function stripHTML(app) {
    if (app.type === 'web') {
      return '<div class="d-strip">' +
        '<div class="cell"><div class="val">웹 앱</div><div class="lbl">' + ic('globe') + '<span>종류</span></div></div>' +
        '<div class="cell"><div class="val">' + esc(catLabel(app.category)) + '</div><div class="lbl">' + ic('grid') + '<span>카테고리</span></div></div>' +
        '<div class="cell"><div class="val">' + esc(fmtDate(app.updatedAt)) + '</div><div class="lbl">' + ic('calendar') + '<span>업데이트</span></div></div>' +
      '</div>';
    }
    return '<div class="d-strip">' +
      '<div class="cell"><div class="val">' + esc(app.versionName) + '</div><div class="lbl">' + ic('tag') + '<span>버전</span></div></div>' +
      '<div class="cell"><div class="val">' + esc(fmtSize(app.sizeBytes) || '-') + '</div><div class="lbl">' + ic('box') + '<span>용량</span></div></div>' +
      '<div class="cell"><div class="val">' + esc(fmtDate(app.updatedAt).replace(/\.$/, '')) + '</div><div class="lbl">' + ic('calendar') + '<span>업데이트</span></div></div>' +
    '</div>';
  }

  function infoRowsHTML(app) {
    var rows = [];
    rows.push(['person', '개발자', esc(app.developer)]);
    if (app.type === 'web') rows.push(['globe', '웹 주소', esc(app.webUrl || '')]);
    else rows.push(['code', '패키지명', '<span class="mono">' + esc(app.packageName) + '</span>']);
    rows.push(['tag', '버전', esc(app.versionName) + (app.versionCode ? ' (' + app.versionCode + ')' : '')]);
    if (app.type === 'apk') rows.push(['box', '용량', esc(fmtSize(app.sizeBytes) || '-')]);
    rows.push([catIcon(app.category), '카테고리', esc(catLabel(app.category))]);
    rows.push(['calendar', '업데이트', esc(fmtDate(app.updatedAt))]);
    return rows.map(function (r) {
      return '<div class="d-info-row"><span class="k">' + ic(r[0]) + '<span>' + r[1] + '</span></span><span class="v">' + r[2] + '</span></div>';
    }).join('');
  }

  function currentView() {
    return state.viewStack.length ? state.viewStack[state.viewStack.length - 1] : null;
  }

  /* ---- share · copy link (Velo UI icons) ----------------------------- */

  function appShareUrl(app) {
    if (!app) return '';
    if (app.type === 'web' && app.webUrl) return app.webUrl;
    if (app.apkUrl) return app.apkUrl;
    return STORE_WEB_PAGE;
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function shareApp(app) {
    var url = appShareUrl(app);
    if (navigator.share) {
      try {
        navigator.share({ title: app.name, text: (app.tagline || app.name) + ' · Velo Store', url: url }).catch(function () { /* 닫힘 */ });
        return;
      } catch (e) { /* fall through to copy */ }
    }
    copyText(url).then(function (ok) { showToast(ok ? '링크를 복사했어요' : '링크를 복사하지 못했어요'); });
  }

  function copyAppLink(app) {
    copyText(appShareUrl(app)).then(function (ok) { showToast(ok ? '링크를 복사했어요' : '링크를 복사하지 못했어요'); });
  }

  function detailActionsHTML(app) {
    return '<div class="d-actions" id="detailActions">' +
      '<button class="d-act wf-btn" data-action="share" data-app="' + esc(app.id) + '">' + ic('share') + '<span>공유</span></button>' +
      '<button class="d-act wf-btn" data-action="copyLink" data-app="' + esc(app.id) + '">' + ic('copy') + '<span>링크 복사</span></button>' +
    '</div>';
  }

  function remoteInstallHTML(app) {
    if (app.type === 'web') return '';
    if (!signedIn()) {
      return '<button class="remote-link" data-action="login">' + ic('phone') +
        '<span>다른 기기에 설치<span class="remote-sub">LK 계정으로 로그인하고 다른 기기를 선택해 보내요</span></span>' + arrowSlot('sm') + '</button>';
    }
    var others = otherDevices();
    var hint = others.length
      ? others.map(function (d) { return d.name || '기기'; }).slice(0, 2).join(', ') + (others.length > 2 ? ' 외 ' + (others.length - 2) + '대' : '') + '에 설치 요청을 보내요'
      : '다른 기기에서 로그인하면 여기로 보낼 수 있어요';
    var sent = requestsSentByMe().filter(function (r) {
      return r.appId === app.id && Date.now() - (Date.parse(r.createdAt) || 0) < 5 * 60000;
    });
    return '<button class="remote-link' + (others.length ? '' : ' off') + '" data-action="remoteInstall" data-app="' + esc(app.id) + '">' +
      ic('phone') + '<span>다른 기기에 설치<span class="remote-sub">' +
        (sent.length ? sent[0].targetDeviceName + '에 보냈어요 · ' + esc(timeAgo(sent[0].createdAt)) : esc(hint)) +
      '</span></span>' + arrowSlot('sm') + '</button>';
  }

  /* ---- magazine story (Today / editorial) ---------------------------- */
  /* Opened from the home spotlight banner. Everything in it comes from the real
     catalogue entry: description, version notes, facts, screenshots and sibling apps. */

  function splitSentences(text) {
    var out = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      cur += ch;
      if ((ch === '.' || ch === '!' || ch === '?') && (i + 1 >= text.length || /\s/.test(text.charAt(i + 1)))) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function storyParagraphs(text) {
    var raw = String(text || '').trim();
    if (!raw) return [];
    var lines = raw.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (lines.length > 1) return lines;
    var sents = splitSentences(raw);
    var out = [], buf = '';
    sents.forEach(function (s, i) {
      buf += s + ' ';
      if ((i + 1) % 2 === 0) { out.push(buf.trim()); buf = ''; }
    });
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  function storyRelated(app) {
    var opts = [];
    state.apps.forEach(function (a) {
      if (a.id === app.id) return;
      var score = 0;
      if (a.developer && a.developer === app.developer) score += 4;
      if (a.category === app.category) score += 2;
      if (a.featured) score += 1;
      if (score > 0) opts.push({ app: a, score: score });
    });
    opts.sort(function (x, y) { return y.score - x.score; });
    return opts.slice(0, 3).map(function (o) { return o.app; });
  }

  function storyAppCard(app, primary) {
    var act = rowActionInfo(app);
    return '<div class="story-app' + (primary ? ' is-primary' : '') + '" role="button" tabindex="0" data-app="' + esc(app.id) + '">' +
      '<img class="story-app-ic" src="' + esc(app._icon) + '" alt="" loading="lazy">' +
      '<div class="story-app-main">' +
        '<div class="story-app-name">' + esc(app.name) + '</div>' +
        '<div class="story-app-meta">' + esc(versionLabel(app)) +
          (app.sizeBytes ? ' · ' + fmtSize(app.sizeBytes) : '') +
          (app.developer ? ' · ' + esc(app.developer) : '') + '</div>' +
        (primary && app.tagline ? '<div class="story-app-line">' + esc(app.tagline) + '</div>' : '') +
        '<div class="story-app-acts">' +
          '<button class="card-act ' + act.cls + '" data-action="rowPrimary" data-app="' + esc(app.id) + '" ' +
            'data-row-action="' + esc(app.id) + '">' + pillLabel(act) + '</button>' +
          '<button class="story-more" data-action="storyDetail" data-app="' + esc(app.id) + '">자세히 보기</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function storyHTML(app) {
    var art = app._art || { kind: 'icon', src: app._icon };
    var artHTML;
    if (art.kind === 'wide') artHTML = '<img class="story-art is-wide" src="' + esc(art.src) + '" alt="">';
    else if (art.kind === 'shot') artHTML = '<div class="story-shot-frame"><img class="story-art is-shot" src="' + esc(art.src) + '" alt=""></div>';
    else artHTML = '<span class="story-tile"><img class="story-art is-icon" src="' + esc(art.src) + '" alt=""></span>';
    var kind = appStatus(app) === 'update' ? 'UPDATE STORY' : (app.new ? 'FEATURED' : 'STORY');
    var news = String(app.whatsNew || '').split('\n').map(function (l) { return l.replace(/^\s*•\s*/, '').trim(); }).filter(Boolean);
    var lead = news.length ? news[0] : '';
    var points = news.slice(1);
    var paras = storyParagraphs(app.description || app.tagline || '');
    var related = storyRelated(app);
    return '<div class="story">' +
      '<div class="story-scroll" id="detailScroll">' +
        '<header class="story-hero">' +
          '<div class="story-wash" aria-hidden="true"></div>' +
          '<div class="story-visual">' + artHTML + '</div>' +
          '<div class="story-head">' +
            '<span class="story-kicker">' + kind + '</span>' +
            '<h1 class="story-title">' + esc(app.name) + '</h1>' +
            (app.tagline ? '<p class="story-deck">' + esc(app.tagline) + '</p>' : '') +
          '</div>' +
        '</header>' +
        '<article class="story-body">' +
          '<div class="story-meta">' +
            '<span class="story-chip">' + ic('tag') + esc(versionLabel(app)) + '</span>' +
            (app.sizeBytes ? '<span class="story-chip">' + ic('box') + fmtSize(app.sizeBytes) + '</span>' : '') +
            (app.developer ? '<span class="story-chip">' + ic('code') + esc(app.developer) + '</span>' : '') +
            (app.updatedAt ? '<span class="story-chip">' + ic('calendar') + esc(fmtDate(app.updatedAt)) + '</span>' : '') +
          '</div>' +
          (paras.length
            ? '<section class="story-sec"><h2 class="story-h2">' + (paras.length > 1 ? '앱 이야기' : '앱 소개') + '</h2>' +
                paras.map(function (p) { return '<p class="story-p">' + esc(p) + '</p>'; }).join('') + '</section>'
            : '') +
          ((lead || points.length)
            ? '<section class="story-sec"><h2 class="story-h2">이번 버전에서 바뀐 것</h2>' +
                (lead ? '<p class="story-lead">' + esc(lead) + '</p>' : '') +
                (points.length ? '<ul class="story-points">' + points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
              '</section>'
            : '') +
          ((app._shots && app._shots.length)
            ? '<section class="story-sec"><h2 class="story-h2">스크린샷</h2><div class="story-shots">' +
                app._shots.map(function (s) { return '<img src="' + esc(s) + '" alt="' + esc(app.name) + ' 스크린샷" loading="lazy">'; }).join('') +
              '</div></section>'
            : '') +
          '<section class="story-sec"><h2 class="story-h2">이 스토리의 앱</h2>' + storyAppCard(app, true) + '</section>' +
          (related.length
            ? '<section class="story-sec"><h2 class="story-h2">함께 보기</h2><div class="story-related">' +
                related.map(function (r) { return storyAppCard(r, false); }).join('') + '</div></section>'
            : '') +
          '<p class="me-note story-foot">Velo Store · LK Group</p>' +
        '</article>' +
      '</div>' +
      '<button class="story-close" data-action="back" aria-label="스토리 닫기">' + ic('close') + '</button>' +
    '</div>';
  }

  /** Water Flow: the spotlight card opens into the full-screen magazine story. */
  function openStory(id, heroEl) {
    var app = state.byId.get(id);
    if (!app) return;
    var fromMain = !state.detailOpen;
    var origin = null;
    if (fromMain && heroEl) {
      var cardRect = rectSnap(heroEl.querySelector('.hero-inner') || heroEl);
      var visualRect = rectSnap(heroEl.querySelector('.hero-visual'));
      var iconRect = visualRect || cardRect;
      if (cardRect && iconRect) origin = { card: cardRect, icon: iconRect };
    }
    if (state.detailCloseAnim) {
      var ca = state.detailCloseAnim;
      ca.onfinish = null; ca.oncancel = null; state.detailCloseAnim = null;
      try { ca.cancel(); } catch (e) { /* ignore */ }
    }
    if (detailEl.__introAnim) {
      var ia = detailEl.__introAnim;
      ia.onfinish = null; ia.oncancel = null;
      detailEl.__introAnim = null;
      try { ia.cancel(); } catch (e) { /* ignore */ }
    }
    detailEl.style.pointerEvents = '';
    detailEl.style.transform = '';
    detailEl.style.clipPath = '';
    if (detailEl.getAnimations) {
      detailEl.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } });
    }
    if (!state.detailOpen) state.viewStack = [];
    statsHit(id, 'view');
    state.viewStack.push({ kind: 'story', id: id });
    state.detailId = null;
    state.detailOpen = true;
    state.detailOrigin = origin;
    renderDetail();
    detailEl.classList.add('show');
    detailEl.setAttribute('aria-hidden', 'false');
    updateNav();
    applyStatusBar();
    var scm = document.getElementById('detailScroll');
    if (scm) scm.scrollTop = 0;
    var canMorph = !!(origin && fromMain && !reducedMotion() && detailEl.animate);
    if (canMorph) {
      detailEl.style.transition = 'none';
      detailEl.style.transform = 'none';
      void detailEl.offsetWidth;
      animateDetailIn(origin);
    }
    try { history.pushState({ velo: 'story', id: id }, ''); } catch (e) { /* ignore */ }
  }

  function renderDetail() {
    var view = currentView();
    if (!view) { detailEl.innerHTML = ''; return; }
    if (view.kind === 'story') {
      var storyApp = state.byId.get(view.id);
      if (!storyApp) { detailEl.innerHTML = ''; return; }
      state.detailId = null;
      detailEl.innerHTML = storyHTML(storyApp);
      var sc0 = document.getElementById('detailScroll');
      if (sc0) sc0.scrollTop = 0;
      return;
    }
    if (view.kind === 'developer') {
      state.detailId = null;
      detailEl.innerHTML = developerViewHTML(developerMeta(view.name));
      var top = document.getElementById('detailScroll');
      if (top) top.scrollTop = 0;
      return;
    }
    var app = state.byId.get(view.id);
    if (!app) { detailEl.innerHTML = ''; return; }
    state.detailId = app.id;
    var devName = app.developer || '';
    detailEl.innerHTML =
      '<div class="detail-bar"><button class="icon-btn" data-action="back" aria-label="뒤로">' + ic('back') + '</button>' +
        '<span class="detail-bar-title">' + esc(app.name) + '</span></div>' +
      '<div class="detail-scroll" id="detailScroll">' +
        '<header class="d-head">' +
          '<img class="d-icon" src="' + esc(app._icon) + '" alt="">' +
          '<div class="d-titles"><h1>' + esc(app.name) + '</h1>' +
            (app.tagline ? '<p class="d-tagline">' + esc(app.tagline) + '</p>' : '') +
            (devName
              ? '<button class="d-dev-link" data-action="developer" data-dev="' + esc(devName) + '">' + ic('code') + esc(devName) +
                  '<svg class="ic chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>'
              : '<div class="d-dev"></div>') +
          '</div>' +
        '</header>' +
        '<div class="d-cta-wrap" id="detailCta">' + ctaHTML(app) + '</div>' +
        detailActionsHTML(app) +
        '<div class="d-remote" id="detailRemote">' + remoteInstallHTML(app) + '</div>' +
        stripHTML(app) +
        (app._shots && app._shots.length
          ? '<div class="d-shots">' + app._shots.map(function (s) {
              return '<img src="' + esc(s) + '" alt="' + esc(app.name) + ' 스크린샷" loading="lazy">';
            }).join('') + '</div>'
          : '') +
        '<section class="d-sec"><h2 class="d-sec-title"><span class="sec-ic sm">' + ic('document') + '</span>새로운 기능</h2>' +
          '<div class="d-sub">' + esc(versionLabel(app)) + ' · ' + esc(fmtDate(app.updatedAt)) + '</div>' +
          '<p class="d-body">' + esc(app.whatsNew || '') + '</p></section>' +
        '<section class="d-sec"><h2 class="d-sec-title"><span class="sec-ic sm">' + ic('info') + '</span>앱 정보</h2><div class="d-info">' + infoRowsHTML(app) + '</div></section>' +
      '</div>';
  }

  function rectSnap(el) {
    if (!el || !el.getBoundingClientRect) return null;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  }

  function insetClip(rect, radius) {
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var top = Math.max(0, rect.top), right = Math.max(0, vw - rect.right);
    var bottom = Math.max(0, vh - rect.bottom), left = Math.max(0, rect.left);
    return 'inset(' + top.toFixed(2) + 'px ' + right.toFixed(2) + 'px ' + bottom.toFixed(2) + 'px ' + left.toFixed(2) + 'px round ' + radius + 'px)';
  }

  /** Water Flow: the tapped card's bounds open into the detail sheet while its icon glides into the header. */
  function animateDetailIn(origin) {
    var wf = 'cubic-bezier(0.208, 0, 0.043, 0.997)';
    var head = detailEl.querySelector('.d-head');
    if (head) head.style.animation = 'none';
    var bar = detailEl.querySelector('.detail-bar');
    if (bar) {
      bar.style.animation = 'none';
      if (bar.animate) {
        bar.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 200, delay: 100, easing: wf, fill: 'backwards' });
      }
    }
    var titles = detailEl.querySelector('.d-titles');
    if (titles && titles.animate) {
      titles.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 300, delay: 60, easing: wf, fill: 'backwards' });
    }
    var icon = detailEl.querySelector('.d-icon');
    if (icon && origin.icon && icon.animate) {
      var dest = rectSnap(icon);
      if (dest) {
        var sx = origin.icon.width / dest.width;
        var sy = origin.icon.height / dest.height;
        var dx = origin.icon.left - dest.left;
        var dy = origin.icon.top - dest.top;
        icon.animate([
          { transform: 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')', borderRadius: origin.icon.width < 70 ? '14px' : '18px' },
          { transform: 'translate(0,0) scale(1,1)' }
        ], { duration: 380, easing: wf, transformOrigin: 'top left' });
      }
    }
    var anim = detailEl.animate([
      { clipPath: insetClip(origin.card, 18), opacity: 0.96 },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }
    ], { duration: 380, easing: wf });
    detailEl.__introAnim = anim;
    var cleanup = function () {
      if (detailEl.__introAnim !== anim) return;
      detailEl.__introAnim = null;
      anim.onfinish = null;
      anim.oncancel = null;
      try { anim.cancel(); } catch (e) { /* ignore */ }
      if (!state.detailOpen || state.detailCloseAnim) return;
      detailEl.style.transform = '';
      detailEl.style.clipPath = '';
      void detailEl.offsetWidth;
      detailEl.style.transition = '';
    };
    anim.onfinish = cleanup;
    anim.oncancel = function () { if (detailEl.__introAnim === anim) detailEl.__introAnim = null; };
    setTimeout(cleanup, 460);
  }

  function openDetail(id, sourceEl) {
    if (!state.byId.has(id)) return;
    var fromMain = !state.detailOpen;
    var origin = null;
    if (fromMain && sourceEl && !detailEl.contains(sourceEl)) {
      var cardRect = rectSnap(sourceEl);
      var iconNode = sourceEl.querySelector ? sourceEl.querySelector('.hero-icon, .card-icon, .row-icon, .devapp-ic, .dev-spot-ic, .story-app-ic') : null;
      var iconRect = rectSnap(iconNode || (sourceEl.matches && sourceEl.matches('img') ? sourceEl : null));
      if (cardRect && iconRect) origin = { card: cardRect, icon: iconRect };
      else if (cardRect) {
        iconRect = { left: cardRect.left + 12, top: cardRect.top + 12, right: cardRect.left + 54, bottom: cardRect.top + 54, width: 42, height: 42 };
        origin = { card: cardRect, icon: iconRect };
      }
    }
    if (state.detailCloseAnim) {
      var ca = state.detailCloseAnim;
      ca.onfinish = null; ca.oncancel = null;
      state.detailCloseAnim = null;
      try { ca.cancel(); } catch (e) { /* ignore */ }
    }
    if (detailEl.__introAnim) {
      var ia = detailEl.__introAnim;
      ia.onfinish = null; ia.oncancel = null;
      detailEl.__introAnim = null;
      try { ia.cancel(); } catch (e) { /* ignore */ }
    }
    detailEl.style.pointerEvents = '';
    detailEl.style.transform = '';
    detailEl.style.clipPath = '';
    void detailEl.offsetWidth;
    detailEl.style.transition = '';
    if (detailEl.getAnimations) {
      detailEl.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } });
    }
    if (!state.detailOpen) state.viewStack = [];
    statsHit(id, 'view');
    state.viewStack.push({ kind: 'app', id: id });
    state.detailId = id;
    state.detailOpen = true;
    state.detailOrigin = origin;
    renderDetail();
    var canMorph = !!(origin && fromMain && !reducedMotion() && detailEl.animate);
    if (canMorph) {
      detailEl.style.transition = 'none';
      detailEl.style.transform = 'none';
      detailEl.classList.add('show');
      detailEl.setAttribute('aria-hidden', 'false');
      updateNav();
      applyStatusBar();
      var scm = document.getElementById('detailScroll');
      if (scm) scm.scrollTop = 0;
      void detailEl.offsetWidth;
      animateDetailIn(origin);
    } else {
      detailEl.classList.add('show');
      detailEl.setAttribute('aria-hidden', 'false');
      updateNav();
      applyStatusBar();
      var sc = document.getElementById('detailScroll');
      if (sc) sc.scrollTop = 0;
    }
    try { history.pushState({ velo: 'detail', id: id }, ''); } catch (e) { /* ignore */ }
  }

  function closeDetail(fromPop) {
    if (!state.detailOpen) return;
    if (state.viewStack.length > 1) {
      state.viewStack.pop();
      var next = currentView();
      state.detailId = next && next.kind === 'app' ? next.id : null;
      detailEl.classList.add('view-flow');
      renderDetail();
      setTimeout(function () { detailEl.classList.remove('view-flow'); }, 380);
      if (!fromPop) {
        if (history.state && history.state.velo) { state.ignorePop = true; history.back(); }
      }
      return;
    }
    var origin = state.detailOrigin;
    state.detailOrigin = null;
    state.viewStack = [];
    state.detailOpen = false;
    state.detailId = null;
    if (detailEl.__introAnim) {
      var ia = detailEl.__introAnim;
      ia.onfinish = null; ia.oncancel = null;
      detailEl.__introAnim = null;
      try { ia.cancel(); } catch (e) { /* ignore */ }
    }
    detailEl.style.transition = 'none';
    detailEl.style.transform = '';
    detailEl.style.clipPath = '';
    updateNav();
    applyStatusBar();
    if (!fromPop) {
      if (history.state && history.state.velo) { state.ignorePop = true; history.back(); }
    }
    var finishHide = function () {
      if (state.detailOpen) return;
      detailEl.style.transition = 'none';
      detailEl.classList.remove('show');
      void detailEl.offsetWidth;
      detailEl.style.transition = '';
      detailEl.setAttribute('aria-hidden', 'true');
      detailEl.style.pointerEvents = '';
      detailEl.style.clipPath = '';
    };
    if (origin && !reducedMotion() && detailEl.animate) {
      detailEl.style.pointerEvents = 'none';
      var anim = detailEl.animate([
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 },
        { clipPath: insetClip(origin.card, 18), opacity: 0 }
      ], { duration: 280, easing: 'cubic-bezier(0.208, 0, 0.043, 0.997)', fill: 'both' });
      state.detailCloseAnim = anim;
      var done = function () {
        if (state.detailCloseAnim === anim) state.detailCloseAnim = null;
        if (!detailEl.__reopening) finishHide();
        anim.onfinish = null;
        anim.oncancel = null;
        try { anim.cancel(); } catch (e) { /* ignore */ }
      };
      anim.onfinish = done;
      anim.oncancel = done;
      setTimeout(done, 320);
    } else {
      finishHide();
    }
  }

  /* ------------------------------------------------------------------ */
  /* installing                                                          */
  /* ------------------------------------------------------------------ */

  function syncInstallUi(app) {
    var ins = state.installs[app.id];
    if (state.detailOpen && state.detailId === app.id) {
      var fill = document.getElementById('ctaFill');
      var lbl = document.getElementById('ctaLabel');
      if (ins && ins.state === 'downloading' && fill && lbl) {
        fill.style.width = ins.percent + '%';
        lbl.textContent = '다운로드 중 ' + ins.percent + '%';
      } else {
        var wrap = document.getElementById('detailCta');
        if (wrap) wrap.innerHTML = ctaHTML(app);
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-row-action="' + app.id + '"]'), function (btn) {
      var act = rowActionInfo(app);
      var isCardAct = btn.classList.contains('card-act');
      var isSm = btn.classList.contains('sm');
      btn.innerHTML = pillLabel(act);
      btn.className = (isCardAct ? 'card-act ' : 'pill ') + act.cls + (isSm ? ' sm' : '');
    });
    var hero = document.querySelector('.hero');
    if (hero && hero.getAttribute('data-app') === app.id) {
      /* Only the CTA button changes while the APK downloads — the hero card stays put. */
      var hcta = document.getElementById('heroCta');
      if (hcta) {
        if (ins && ins.state === 'downloading') {
          hcta.innerHTML = ic('download') + ins.percent + '%';
          hcta.className = 'hero-cta brand';
          hcta.setAttribute('data-action', 'noop');
          hcta.removeAttribute('data-app');
        } else if (ins && ins.state === 'permission') {
          hcta.innerHTML = ic('shield') + '권한 허용';
          hcta.className = 'hero-cta brand';
          hcta.setAttribute('data-action', 'permAllow');
          hcta.removeAttribute('data-app');
        } else if (ins && (ins.state === 'installing' || ins.state === 'done')) {
          hcta.innerHTML = '<span class="spin-ic">' + ic('refresh') + '</span>설치 중';
          hcta.className = 'hero-cta brand';
          hcta.setAttribute('data-action', 'noop');
          hcta.removeAttribute('data-app');
        } else {
          hcta.outerHTML = heroCta(app);
        }
      } else {
        var inner = document.getElementById('heroInner');
        if (inner) inner.outerHTML = heroCardHTML(app, featuredApps().length);
      }
    }
    var bell = document.getElementById('bellBadge');
    if (bell) {
      var n = updatableApps().length;
      bell.textContent = n > 9 ? '9+' : String(n);
      bell.classList.toggle('hidden', !n);
    }
  }

  function simulateDownload(app) {
    state.installs[app.id] = { state: 'downloading', percent: 0, error: '' };
    syncInstallUi(app);
    clearInterval(state.simTimers[app.id]);
    state.simTimers[app.id] = setInterval(function () {
      var ins = state.installs[app.id];
      if (!ins || ins.state !== 'downloading') { clearInterval(state.simTimers[app.id]); return; }
      ins.percent = Math.min(100, ins.percent + 9 + Math.round(Math.random() * 8));
      if (ins.percent >= 100) {
        clearInterval(state.simTimers[app.id]);
        ins.state = 'installing';
        syncInstallUi(app);
        setTimeout(function () {
          if (!state.demoInstalled) state.demoInstalled = JSON.parse(JSON.stringify(DEMO_INSTALLED));
          var row = state.demoInstalled.filter(function (p) { return p.packageName === app.packageName; })[0];
          if (row) { row.versionName = app.versionName; row.versionCode = app.versionCode; }
          else state.demoInstalled.push({ packageName: app.packageName, versionName: app.versionName, versionCode: app.versionCode, label: app.name });
          delete state.installs[app.id];
          refreshInstalled();
          if (state.detailOpen && state.detailId === app.id) {
            var wrap = document.getElementById('detailCta');
            if (wrap) wrap.innerHTML = ctaHTML(app);
          }
          refreshStoryActs();
          if (state.tab === 'me' || state.tab === 'home') renderTab(false);
          showToast(app.name + ' 설치 완료 (미리보기)');
        }, 1100);
        return;
      }
      syncInstallUi(app);
    }, 140);
  }

  function startInstall(app) {
    if (app.type === 'web') { openWeb(app); return; }
    var cur = state.installs[app.id];
    if (cur && (cur.state === 'downloading' || cur.state === 'installing' || cur.state === 'done')) return;
    statsHit(app.id, 'install');
    if (state.native) {
      state.installs[app.id] = { state: 'downloading', percent: 0, error: '' };
      syncInstallUi(app);
      try {
        window.VeloStore.downloadAndInstall(app.id, app.apkUrl);
      } catch (e) {
        state.installs[app.id] = { state: 'error', error: '다운로드를 시작하지 못했어요.' };
        syncInstallUi(app);
      }
    } else if (state.demo) {
      simulateDownload(app);
    } else {
      showToast('APK 설치는 안드로이드 Velo Store 앱에서 동작해요');
    }
  }

  function openApp(app) {
    statsHit(app.id, 'open');
    if (state.native) {
      var ok = false;
      try { ok = window.VeloStore.openApp(app.packageName); } catch (e) { ok = false; }
      if (!ok) showToast(app.name + '을(를) 열지 못했어요');
    } else {
      showToast(app.name + '을(를) 열었어요 (미리보기)');
    }
  }

  function openWeb(app) {
    var url = app.webUrl;
    if (!url) return;
    if (state.native) {
      try { window.VeloStore.openExternalUrl(url); } catch (e) { /* ignore */ }
    } else {
      showToast('웹 앱을 브라우저에서 열었어요 (미리보기)');
      try { window.open(url, '_blank', 'noopener'); } catch (e2) { /* ignore */ }
    }
  }

  function openInstallPermissionSettings() {
    if (state.native && window.VeloStore.openInstallPermissionSettings) {
      try { window.VeloStore.openInstallPermissionSettings(); } catch (e) { /* ignore */ }
    } else {
      showToast('이 기기에서는 이미 앱을 설치할 수 있어요');
    }
  }

  function updateAll() {
    var updates = updatableApps();
    if (!updates.length) { showToast('업데이트할 앱이 없어요'); return; }
    updates.forEach(function (app) { startInstall(app); });
    showToast('업데이트 ' + updates.length + '개를 시작했어요');
  }

  function startStoreUpdate() {
    var rel = state.storeRelease;
    if (!rel || !rel.apkUrl) { showToast('스토어 배포 정보가 없어요'); return; }
    var cur = state.storeInstall;
    if (cur && (cur.state === 'downloading' || cur.state === 'installing' || cur.state === 'done')) return;
    if (state.native && window.VeloStore && window.VeloStore.downloadAndInstall) {
      state.storeInstall = { state: 'downloading', percent: 0, error: '' };
      syncStoreUpdateUi();
      try {
        window.VeloStore.downloadAndInstall('velo-store', rel.apkUrl);
      } catch (e) {
        state.storeInstall = { state: 'error', error: '업데이트를 시작하지 못했어요.' };
        syncStoreUpdateUi();
      }
    } else if (state.demo) {
      state.storeInstall = { state: 'downloading', percent: 0, error: '' };
      syncStoreUpdateUi();
      clearInterval(state.simTimers.store);
      state.simTimers.store = setInterval(function () {
        var ins = state.storeInstall;
        if (!ins || ins.state !== 'downloading') { clearInterval(state.simTimers.store); return; }
        ins.percent = Math.min(100, ins.percent + 11 + Math.round(Math.random() * 8));
        if (ins.percent >= 100) {
          clearInterval(state.simTimers.store);
          ins.state = 'installing';
          syncStoreUpdateUi();
          setTimeout(function () {
            state.storeInstall = null;
            showToast('Velo Store ' + rel.versionName + ' 설치 화면을 열었어요 (미리보기)');
            syncStoreUpdateUi();
          }, 1000);
          return;
        }
        syncStoreUpdateUi();
      }, 160);
    } else {
      showToast('스토어 업데이트는 안드로이드 Velo Store 앱에서 설치돼요');
    }
  }

  async function checkForUpdates() {
    showToast('최신 버전을 확인하고 있어요');
    var source = await loadCatalog(true);
    refreshInstalled();
    state.lastChecked = new Date();
    if (state.detailOpen) renderDetail();
    else { renderTab(false); replayIcon('[data-action="checkUpdate"]'); }
    var n = updatableApps().length;
    var storeUpd = storeUpdateAvailable();
    var msg;
    if (n && storeUpd) msg = '업데이트 ' + n + '개와 새 스토어 버전을 찾았어요';
    else if (n) msg = '업데이트 ' + n + '개를 찾았어요';
    else if (storeUpd) msg = 'Velo Store 새 버전 v' + state.storeRelease.versionName + '을 찾았어요';
    else msg = (source === 'remote' ? '최신 상태예요' : '저장된 목록 기준으로 확인했어요');
    showToast(msg);
  }

  /** Repaints the install/update/open buttons on the story cards without touching scroll. */
  function refreshStoryActs() {
    if (!state.detailOpen) return;
    Array.prototype.forEach.call(detailEl.querySelectorAll('.story-app'), function (card) {
      var id = card.getAttribute('data-app');
      var app = state.byId.get(id);
      var acts = card.querySelector('.story-app-acts');
      if (!app || !acts) return;
      var act = rowActionInfo(app);
      acts.innerHTML = '<button class="card-act ' + act.cls + '" data-action="rowPrimary" data-app="' + esc(id) + '" ' +
          'data-row-action="' + esc(id) + '">' + pillLabel(act) + '</button>' +
        '<button class="story-more" data-action="storyDetail" data-app="' + esc(id) + '">자세히 보기</button>';
    });
  }

  function refreshInstalledUi() {
    refreshInstalled();
    Object.keys(state.installs).forEach(function (id) {
      var app = state.byId.get(id);
      if (app && appStatus(app) === 'open' && state.installs[id].state !== 'downloading') delete state.installs[id];
    });
    if (state.detailOpen) {
      var app = state.byId.get(state.detailId);
      if (app) {
        var wrap = document.getElementById('detailCta');
        if (wrap) wrap.innerHTML = ctaHTML(app);
      }
      refreshStoryActs();
    }
    if (state.tab !== 'dev') renderTab(false);
  }

  window.__veloStoreProgress = function (payload) {
    if (!payload || !payload.appId) return;
    if (payload.appId === 'velo-store' || payload.appId === 'store') {
      var sst = payload.state;
      if (sst === 'downloading') {
        state.storeInstall = { state: 'downloading', percent: Math.max(0, Math.min(100, Math.round(payload.percent || 0))), error: '' };
      } else if (sst === 'permission') {
        state.storeInstall = { state: 'permission', percent: 100, error: '' };
        showToast('설치 권한을 허용해 주세요');
      } else if (sst === 'installing' || sst === 'done') {
        state.storeInstall = { state: 'installing', percent: 100, error: '' };
      } else if (sst === 'error') {
        state.storeInstall = { state: 'error', percent: 0, error: payload.error || '업데이트에 실패했어요.' };
        showToast(payload.error || '업데이트에 실패했어요');
      }
      if (state.tab === 'me') syncStoreUpdateUi();
      return;
    }
    var app = state.byId.get(payload.appId);
    if (!app) return;
    var st = payload.state;
    if (st === 'downloading') {
      state.installs[app.id] = { state: 'downloading', percent: Math.max(0, Math.min(100, Math.round(payload.percent || 0))), error: '' };
    } else if (st === 'permission') {
      state.installs[app.id] = { state: 'permission', percent: 100, error: '' };
      showToast('설치 권한을 허용해 주세요');
    } else if (st === 'installing') {
      state.installs[app.id] = { state: 'installing', percent: 100, error: '' };
      state.stats.downloaded = state.stats.downloaded || {};
      if (!state.stats.downloaded[app.id]) { state.stats.downloaded[app.id] = 1; statsHit(app.id, 'download'); }
    } else if (st === 'error') {
      state.installs[app.id] = { state: 'error', percent: 0, error: payload.error || '다운로드에 실패했어요.' };
      showToast(payload.error || '다운로드에 실패했어요');
    }
    syncInstallUi(app);
  };

  window.__veloStoreResume = function () {
    if (state.native) loadDevice(true);
    refreshInstalledUi();
    if (signedIn()) pullSync();
  };

  /* ---- native hand-offs -------------------------------------------- */

  /** The browser came back with the LK session (`velostore://auth#…`). */
  window.__veloAuthCallback = function (payload) {
    var data = payload;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { data = null; }
    }
    if (!data || !data.access_token) {
      showToast('로그인 응답을 읽지 못했어요');
      return;
    }
    adoptSession(data);
  };

  window.__veloAuthError = function (message) {
    showToast(message || '로그인을 마치지 못했어요');
  };

  /** Opens the search tab filtered to the apps that have a pending update. */
  function showUpdatesTab() {
    state.category = 'updates';
    state.query = '';
    if (state.tab !== 'search' || state.detailOpen) switchTab('search', { noFocus: true });
    else renderTab(false);
  }

  /** A new-version notification was tapped: one app → its detail, several → the updates list. */
  function applyUpdateTap(data) {
    if (!data) return;
    if (data.target === 'app') {
      var app = data.appId ? state.byId.get(data.appId) : null;
      if (!app && data.packageName) {
        state.apps.some(function (a) {
          if (a.packageName === data.packageName) { app = a; return true; }
          return false;
        });
      }
      if (app) { openDetail(app.id); return; }
      if (data.appId === 'velo-store' || data.packageName === 'com.lkgroup.velostore') { switchTab('me'); return; }
    }
    showUpdatesTab();
  }

  window.__veloUpdateTap = function (payload) {
    var data = payload;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { data = null; }
    }
    if (!data) return;
    if (!state.booted) { state.pendingUpdateTap = data; return; }
    applyUpdateTap(data);
  };

  /** A notification for a request this device received was tapped. */
  window.__veloRemoteInstall = function (payload) {
    var data = payload;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { data = null; }
    }
    if (!data) return;
    state.remoteLaunch = data;
    var start = function () {
      var req = null;
      (state.sync.installRequests || []).forEach(function (r) { if (r.id === data.requestId) req = r; });
      if (req) { runRequest(req.id); return; }
      var app = state.byId.get(data.appId);
      if (app) { startInstall(app); return; }
      if (state.native && data.apkUrl && window.VeloStore && window.VeloStore.downloadAndInstall) {
        try { window.VeloStore.downloadAndInstall(data.appId || 'remote', data.apkUrl); } catch (e) { /* ignore */ }
      }
    };
    if (signedIn()) pullSync().then(start, start); else start();
  };

  window.__veloHandleBack = function () {
    if (state.sheet.open) { closeSheet(); return true; }
    if (state.detailOpen) { closeDetail(); return true; }
    if (state.tab === 'search') { switchTab(state.searchReturn || 'home'); return true; }
    if (state.tab === 'dev') { switchTab(state.devOrigin || 'me'); return true; }
    if (state.tab !== 'home') { switchTab('home'); return true; }
    return false;
  };

  /* The activity hands these over in CSS pixels (dp), so they can be used as-is. */
  window.__setNativeInsets = function (top, bottom) {
    var root = document.documentElement;
    root.classList.add('native-shell');
    root.style.setProperty('--native-top', (Number(top) || 0) + 'px');
    root.style.setProperty('--native-bottom', (Number(bottom) || 0) + 'px');
  };

  /* ------------------------------------------------------------------ */
  /* events                                                              */
  /* ------------------------------------------------------------------ */

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var actionEl = t.closest ? t.closest('[data-action]') : null;
    var chipEl = t.closest ? t.closest('[data-chip]') : null;
    var tabEl = t.closest ? t.closest('[data-tab]') : null;
    var cardEl = t.closest ? t.closest('[data-app]') : null;
    var sugEl = t.closest ? t.closest('[data-suggest]') : null;
    var swEl = t.closest ? t.closest('[data-switch]') : null;
    var themeOptEl = t.closest ? t.closest('[data-theme-opt]') : null;

    /* Velo UI: 아이콘은 탭한 요소 안에서만 1회 재생, 주 버튼은 Water Flow 광택. */
    var playRoot = t.closest ? t.closest('button, [role="button"], [data-anim]') : null;
    if (playRoot) {
      playIconsIn(playRoot);
      if (playRoot.matches && playRoot.matches('.pill.brand, .pill.soft, .pill.busy, .cta, .hero-cta, .lk-login, .portal-card, .remote-link, .sheet-row, .d-act, .card-act.brand, .card-act.busy, .story-more')) {
        waterFlowPlay(playRoot);
      }
    }

    if (themeOptEl) { setThemePref(themeOptEl.getAttribute('data-theme-opt')); return; }
    if (swEl) { togglePref(swEl); return; }
    if (sugEl) {
      var sug = sugEl.getAttribute('data-suggest') || '';
      var inp = document.getElementById('searchInput');
      state.query = sug;
      if (inp) { inp.value = sug; inp.focus({ preventScroll: true }); }
      var sClear = document.getElementById('searchClear');
      if (sClear) sClear.classList.remove('hidden');
      var sBox = document.getElementById('searchResults');
      if (sBox) sBox.innerHTML = searchResultsHTML();
      return;
    }
    if (tabEl) {
      var tab = tabEl.getAttribute('data-tab');
      if (state.tab !== tab || state.detailOpen) switchTab(tab);
      return;
    }
    if (chipEl) {
      handleChip(chipEl.getAttribute('data-chip'), chipEl.getAttribute('data-chip-context') || 'home');
      return;
    }
    if (actionEl) {
      var action = actionEl.getAttribute('data-action');
      var appId = actionEl.getAttribute('data-app');
      var app = appId ? state.byId.get(appId) : null;
      if (action === 'bell' || action === 'profile') { switchTab('me'); return; }
      if (action === 'search') { state.focusSearch = true; switchTab('search'); return; }
      if (action === 'dockSearch') {
        if (state.tab === 'search') switchTab(state.searchReturn || 'home');
        else switchTab('search');
        return;
      }
      if (action === 'goExplore') { switchTab('explore'); return; }
      if (action === 'storyDetail' && app) { openDetail(app.id, actionEl.closest('.story-app')); return; }
      if (action === 'goDev') { switchTab('dev'); return; }
      if (action === 'devStore') { switchTab('home'); return; }
      if (action === 'share' && app) { shareApp(app); return; }
      if (action === 'copyLink' && app) { copyAppLink(app); return; }
      if (action === 'devRetry') {
        state.devAuth.status = 'idle';
        if (state.tab === 'dev') renderTab(false);
        return;
      }
      if (action === 'clearFilter') {
        state.category = 'all'; state.query = '';
        renderTab(false);
        return;
      }
      if (action === 'login') { login(); return; }
      if (action === 'logout') { logout(); return; }
      if (action === 'syncNow') { syncDevices({ force: true }).then(function (r) { if (r.ok) { showToast('동기화했어요'); renderTab(false); replayIcon('[data-action="syncNow"]'); } else if (r.error) showToast(r.error); }); return; }
      if (action === 'developer') { openDeveloper(actionEl.getAttribute('data-dev')); return; }
      if (action === 'remoteInstall') { openSheet(actionEl.getAttribute('data-app')); return; }
      if (action === 'sheetClose') { closeSheet(); return; }
      if (action === 'pickDevice') { sendInstallRequest(actionEl.getAttribute('data-dev')); return; }
      if (action === 'doRequest') { runRequest(actionEl.getAttribute('data-req')); return; }
      if (action === 'dropRequest') { markRequest(actionEl.getAttribute('data-req'), 'dismissed'); return; }
      if (action === 'devAppGo' && app) {
        var dst = appStatus(app);
        if (dst === 'open') openApp(app); else startInstall(app);
        return;
      }
      if (action === 'goMe') { switchTab('me'); return; }
      if (action === 'portal') { openPortal(); return; }
      if (action === 'storeSecret') { tapSecret(); return; }
      if (action === 'spot') { swapSpot(Number(actionEl.getAttribute('data-idx'))); return; }
      if (action === 'back') { closeDetail(); return; }
      if (action === 'install' && app) { startInstall(app); return; }
      if (action === 'open' && app) {
        if (app.type === 'web') openWeb(app); else openApp(app);
        return;
      }
      if (action === 'rowPrimary' && app) {
        var act = rowActionInfo(app);
        if (act.cls === 'busy' || act.label === 'noop') return;
        var st = appStatus(app);
        if (app.type === 'web' || st === 'open') {
          if (app.type === 'web') openWeb(app); else openApp(app);
        } else startInstall(app);
        return;
      }
      if (action === 'permAllow' || action === 'permSettings') { openInstallPermissionSettings(); return; }
      if (action === 'updateAll') { updateAll(); return; }
      if (action === 'storeUpdate') { startStoreUpdate(); return; }
      if (action === 'checkUpdate') { checkForUpdates(); return; }
      return;
    }
    if (cardEl) {
      if (cardEl.classList.contains('hero')) { openStory(cardEl.getAttribute('data-app'), cardEl); return; }
      openDetail(cardEl.getAttribute('data-app'), cardEl);
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      var el = ev.target;
      if (el && el.getAttribute && el.getAttribute('role') === 'button' && el.getAttribute('data-app')) {
        ev.preventDefault();
        if (el.classList.contains('hero')) openStory(el.getAttribute('data-app'), el);
        else openDetail(el.getAttribute('data-app'), el);
      }
    }
  });

  window.addEventListener('popstate', function () {
    /* closeDetail() walks history back itself; that pop is already accounted for. */
    if (state.ignorePop) { state.ignorePop = false; return; }
    if (state.detailOpen) closeDetail(true);
  });

  var scrollScheduled = false;
  window.addEventListener('resize', function () {
    if (state.tab === 'me') moveThemeInd(document.getElementById('themeSeg'));
    placeDockPill(navEl.querySelector('.dock-tab.on'), false);
  });

  window.addEventListener('scroll', function () {
    if (scrollScheduled) return;
    scrollScheduled = true;
    requestAnimationFrame(function () {
      scrollScheduled = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      topbarEl.classList.toggle('scrolled', y > 8);
    });
  }, { passive: true });

  /* Back from the LK login tab: pick up a session saved there and recheck the gate. */
  function onReturn() {
    applyTheme();
    var had = signedIn();
    loadSession();
    var has = signedIn();
    if (had !== has || !tokenIsFresh()) state.devAuth.status = 'idle';
    if (state.tab === 'dev' && !state.detailOpen && !(has && state.devAuth.status === 'ok')) {
      state.devAuth.status = 'idle';
      renderTab(false);
    }
    if (has) pullSync();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (state.native) refreshInstalledUi();
    onReturn();
  });
  window.addEventListener('focus', function () {
    if (state.native) refreshInstalledUi();
    onReturn();
  });

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */

  async function init() {
    state.native = typeof window.VeloStore !== 'undefined' && !!window.VeloStore;
    if (state.native) document.documentElement.classList.add('native-shell');
    loadPrefs();
    /* Keep the native background update check in step with the settings toggle. */
    if (state.native && window.VeloStore.setUpdateNotifications) {
      try { window.VeloStore.setUpdateNotifications(!!state.prefs.notify); } catch (e) { /* ignore */ }
    }
    applyTheme();
    if (darkQuery) {
      if (darkQuery.addEventListener) darkQuery.addEventListener('change', function () { if (state.prefs.theme === 'system') applyTheme(); });
      else if (darkQuery.addListener) darkQuery.addListener(function () { if (state.prefs.theme === 'system') applyTheme(); });
    }
    if (state.demo && !state.demoInstalled) state.demoInstalled = JSON.parse(JSON.stringify(DEMO_INSTALLED));
    mainEl.innerHTML = '<div class="page"><div class="loading">불러오는 중…</div></div>';
    updateNav();
    loadSession();
    try {
      await loadCatalog();
    } catch (e) {
      mainEl.innerHTML = '<div class="page"><div class="loading">앱 목록을 불러오지 못했어요.</div></div>';
      return;
    }
    loadDevice();
    applyTheme();
    refreshInstalled();
    deviceId();
    if (signedIn()) {
      state.auth.busy = true;
      await syncDevices({ push: true });
      await pullPortalRegistry();
      state.auth.busy = false;
    }
    renderTab();
    applyStatusBar();
    state.booted = true;
    if (state.pendingUpdateTap) {
      var updateTap = state.pendingUpdateTap;
      state.pendingUpdateTap = null;
      applyUpdateTap(updateTap);
    }
    if (signedIn()) {
      clearInterval(state.syncTimer);
      state.syncTimer = setInterval(function () {
        if (!document.hidden && signedIn()) pullSync();
      }, 60000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
