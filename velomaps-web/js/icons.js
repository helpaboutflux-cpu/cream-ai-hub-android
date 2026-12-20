/* Velo Maps — inline stroke icon set (24x24) */
window.I = (function () {
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.6 16.6 21 21"/>',
    x: '<path d="M6 6 18 18M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    locate: '<circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 2.2v2.6M12 19.2v2.6M2.2 12h2.6M19.2 12h2.6"/>',
    layers: '<path d="M12 3 3.2 7.8 12 12.6l8.8-4.8L12 3z"/><path d="m3.2 12.4 8.8 4.8 8.8-4.8"/><path d="m3.2 16.8 8.8 4.8 8.8-4.8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4"/>',
    moon: '<path d="M20 13.6A8.4 8.4 0 0 1 10.4 4 8.5 8.5 0 1 0 20 13.6z"/>',
    satellite: '<rect x="3" y="4.5" width="18" height="15" rx="3.2"/><circle cx="8.6" cy="9.6" r="1.5"/><path d="m4 17 4.8-4.6 3.6 3.4 2.8-2.6L20 17.4"/>',
    terrain: '<path d="M2.6 19h18.8L15 6.6l-3.2 5.6-2.2-2.8L2.6 19z"/><path d="m12.8 12.2 2.4 2"/>',
    cafe: '<path d="M5 8.4h10.4v6.2A4.4 4.4 0 0 1 11 19H9.4A4.4 4.4 0 0 1 5 14.6V8.4z"/><path d="M15.4 9.6h1.6a2.6 2.6 0 0 1 0 5.2h-1.6"/><path d="M7.6 3.4c-.8.9-.8 1.7 0 2.6M11 3.4c-.8.9-.8 1.7 0 2.6"/>',
    food: '<path d="M7 3v7.2a2.2 2.2 0 0 0 4.4 0V3"/><path d="M9.2 10.4V21"/><path d="M17.2 3c-1.8 1.6-2.4 3.4-2.4 6 0 1.8.8 2.8 2.4 2.8V21"/>',
    store: '<path d="M4.4 9.2h15.2l-1.2 10.6a1.6 1.6 0 0 1-1.6 1.4H7.2a1.6 1.6 0 0 1-1.6-1.4L4.4 9.2z"/><path d="M8.4 9.2V7.4a3.6 3.6 0 0 1 7.2 0v1.8"/>',
    subway: '<rect x="6" y="2.8" width="12" height="13.4" rx="3.4"/><path d="M6 9.4h12"/><path d="M6 12.8h12"/><circle cx="9.4" cy="19.4" r="1.6"/><circle cx="14.6" cy="19.4" r="1.6"/><path d="m7.6 17.6-2 3.4M16.4 17.6l2 3.4"/>',
    parking: '<rect x="4.2" y="3" width="15.6" height="18" rx="3.2"/><path d="M9.6 16.6V7.8h3.6a2.7 2.7 0 0 1 0 5.4H9.6"/>',
    home: '<path d="M4 11.2 12 4l8 7.2V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7.8z"/><path d="M9.6 21v-6h4.8v6"/>',
    work: '<rect x="3" y="7.2" width="18" height="13" rx="3"/><path d="M9 7.2V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.2"/><path d="M3 12.4h18"/>',
    want: '<path d="m12 3.4 2.5 5.4 5.9.7-4.3 4 1.1 5.8L12 16.6l-5.2 2.7 1.1-5.8-4.3-4 5.9-.7z"/>',
    pin: '<path d="M12 21.2s6.8-6.2 6.8-11.2a6.8 6.8 0 1 0-13.6 0c0 5 6.8 11.2 6.8 11.2z"/><circle cx="12" cy="9.8" r="2.6"/>',
    bookmark: '<path d="M7 4.2h10v16.4L12 16.8l-5 3.8V4.2z"/>',
    bookmarkFill: '<path d="M7 4.2h10v16.4L12 16.8l-5 3.8V4.2z" fill="currentColor"/>',
    route: '<circle cx="6.4" cy="17.6" r="2.2"/><circle cx="17.6" cy="6.4" r="2.2"/><path d="M8.6 17.6h5.6a3.6 3.6 0 0 0 0-7.2h-4a3.6 3.6 0 0 1 0-7.2h5.2"/>',
    car: '<path d="M4 16.4h16"/><path d="m5.6 16.4 1.6-4.8h9.6l1.6 4.8"/><path d="M7.8 11.6 9.2 8.8h5.6l1.4 2.8"/><circle cx="7.6" cy="16.8" r="1.7"/><circle cx="16.4" cy="16.8" r="1.7"/>',
    walk: '<circle cx="13.2" cy="4" r="1.9"/><path d="m11.4 21 1.8-5.6-3-2.4 1.2-4.4 3 2 3 1.2"/><path d="m8.6 12.4.8-4 3.4-1.2"/><path d="m13.2 15.4 2.4 5.6"/>',
    transit: '<rect x="4.8" y="3" width="14.4" height="13.6" rx="3.2"/><path d="M4.8 10h14.4"/><circle cx="8.8" cy="19.6" r="1.5"/><circle cx="15.2" cy="19.6" r="1.5"/><path d="m6.4 17.6-1.8 3.4M17.6 17.6l1.8 3.4"/>',
    explore: '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
    settings: '<path d="M4 7.4h10M18 7.4h2M4 16.6h2M10 16.6h10"/><circle cx="16" cy="7.4" r="2.2"/><circle cx="8" cy="16.6" r="2.2"/>',
    share: '<path d="M12 15.6V4.4"/><path d="m8.2 8.2 3.8-3.8 3.8 3.8"/><path d="M5.4 14v4.4a2 2 0 0 0 2 2h9.2a2 2 0 0 0 2-2V14"/>',
    copy: '<rect x="9" y="9" width="11.4" height="11.4" rx="2.6"/><path d="M6 15.2H5.2A1.8 1.8 0 0 1 3.4 13.4V5.2A1.8 1.8 0 0 1 5.2 3.4h8.2a1.8 1.8 0 0 1 1.8 1.8V6"/>',
    trash: '<path d="M4.4 7.2h15.2"/><path d="M9.4 7.2V5h5.2v2.2"/><path d="m6.8 7.2.8 12.2a2 2 0 0 0 2 1.6h4.8a2 2 0 0 0 2-1.6l.8-12.2"/>',
    edit: '<path d="M4.4 19.6h4L19 9a2.1 2.1 0 0 0-3-3L5.4 16.6v3z"/><path d="m14.6 7.4 2 2"/>',
    check: '<path d="M4.6 12.4l4.8 4.8L19.4 7"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
    arrow: '<path d="M7.4 16.6 16.6 7.4"/><path d="M9.4 7.4h7.2v7.2"/>',
    flag: '<path d="M6.2 21V4.2"/><path d="M6.2 4.6h11.4l-2 4.6 2 4.6H6.2"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.2v4.6h-4.6"/>',
    user: '<circle cx="12" cy="8.4" r="3.6"/><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0"/>',
    cloud: '<path d="M7.2 18.2h9.6a4 4 0 0 0 .5-8A6 6 0 0 0 5.6 11.6a3.4 3.4 0 0 0 1.6 6.6z"/>',
    download: '<path d="M12 4v10.4"/><path d="m8.2 10.6 3.8 3.8 3.8-3.8"/><path d="M5 19.4h14"/>',
    info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.4M12 7.8v.1"/>',
    swap: '<path d="M6.8 8.6h11.2l-3.2-3.2"/><path d="M17.2 15.4H6l3.2 3.2"/>',
    target: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3v3.4M12 17.6V21M3 12h3.4M17.6 12H21"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    bus: '<rect x="4.6" y="3.4" width="14.8" height="12.8" rx="3"/><path d="M4.6 9.6h14.8"/><path d="M7.6 19.6h.1M16.4 19.6h.1"/><path d="M8 16.2v3.4M16 16.2v3.4"/>',
    train: '<rect x="5" y="3" width="14" height="13.6" rx="3.2"/><path d="M5 9.4h14"/><circle cx="9" cy="19.4" r="1.5"/><circle cx="15" cy="19.4" r="1.5"/><path d="m6.4 17.6-1.6 3.4M17.6 17.6l1.6 3.4"/>',
    sparkle: '<path d="m12 3.2 1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/><path d="m18.6 16.2.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    map: '<path d="m3.4 6.4 5.4-2.6 6.4 2.6 5.4-2.6v13.8l-5.4 2.6-6.4-2.6-5.4 2.6z"/><path d="M8.8 3.8v13.8M15.2 6.4v13.8"/>',
    volume: '<path d="M4 9.4h3l4.2-3.6v12.4L7 14.6H4a1.4 1.4 0 0 1-1.4-1.4v-2.4A1.4 1.4 0 0 1 4 9.4z"/><path d="M15.4 9a4.4 4.4 0 0 1 0 6"/><path d="M18 6.4a8 8 0 0 1 0 11.2"/>',
    volumeOff: '<path d="M4 9.4h3l4.2-3.6v12.4L7 14.6H4a1.4 1.4 0 0 1-1.4-1.4v-2.4A1.4 1.4 0 0 1 4 9.4z"/><path d="m15.4 9.6 5 4.8M20.4 9.6l-5 4.8"/>',
    play: '<path d="M7 4.6 19 12 7 19.4z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.4" y="4.6" width="3.6" height="14.8" rx="1.4" fill="currentColor" stroke="none"/><rect x="14" y="4.6" width="3.6" height="14.8" rx="1.4" fill="currentColor" stroke="none"/>',
    turnLeft: '<path d="M16.6 20.2V11.4a4.6 4.6 0 0 0-4.6-4.6H6.2"/><path d="m9.8 2.6-4 4.2 4 4.2"/>',
    turnRight: '<path d="M7.4 20.2V11.4a4.6 4.6 0 0 1 4.6-4.6h5.8"/><path d="m14.2 2.6 4 4.2-4 4.2"/>',
    straight: '<path d="M12 20.6V4.2"/><path d="m7.2 9 4.8-4.8L16.8 9"/>',
    arrive: '<path d="M6.4 21V4.2"/><path d="M6.4 4.6h11.2l-2 4.6 2 4.6H6.4"/>',
    roundabout: '<path d="M20 12a8 8 0 1 1-3.4-6.5"/><path d="M20 3.6v5h-5"/>',
    hospital: '<rect x="3.6" y="4.4" width="16.8" height="15.6" rx="3.4"/><path d="M12 8.6v6.8M8.6 12h6.8"/>',
    bank: '<path d="M3.4 9.6 12 4l8.6 5.6"/><path d="M5.6 9.6v8.2M9.8 9.6v8.2M14.2 9.6v8.2M18.4 9.6v8.2"/><path d="M3.4 19.8h17.2"/>',
    fuel: '<path d="M5 20V5.4a2 2 0 0 1 2-2h4.8a2 2 0 0 1 2 2V20"/><path d="M4.2 20h10.4"/><path d="M5 11h8.8"/><path d="M13.8 7.4h2.6l2.6 2.8V17a1.8 1.8 0 0 1-3.6 0v-3.4"/>',
    park: '<path d="M12 21v-4.4"/><path d="M12 16.6a5.2 5.2 0 0 1-5.2-5.2c0-2.9 2.3-5.2 5.2-5.2s5.2 2.3 5.2 5.2-2.3 5.2-5.2 5.2z"/><path d="M8.4 21h7.2"/>',
    ruler: '<path d="m15.6 3.4 5 5a1.6 1.6 0 0 1 0 2.3L8.1 20.6a1.6 1.6 0 0 1-2.3 0l-5-5a1.6 1.6 0 0 1 0-2.3L13.3 3.4a1.6 1.6 0 0 1 2.3 0z"/><path d="m6.4 9.4 2 2M9.8 6l2 2M13.2 2.6l2 2M3 12.8l2 2"/>',
    cloud: '<path d="M7.2 18.4h9.2a4.2 4.2 0 0 0 .5-8.4A6.2 6.2 0 0 0 5.4 11.6a3.4 3.4 0 0 0 1.8 6.8z"/>',
    cloudSun: '<path d="M7.6 18.6h8.6a3.8 3.8 0 0 0 .4-7.6A5.6 5.6 0 0 0 6 12.2a3.2 3.2 0 0 0 1.6 6.4z"/><path d="M4.2 6.2 3 5M8.2 3.2V1.8M12.2 5.2l1.2-1.2M13.6 9H15"/>',
    rain: '<path d="M7.2 15.4h9.2a4.2 4.2 0 0 0 .5-8.4A6.2 6.2 0 0 0 5.4 8.6a3.4 3.4 0 0 0 1.8 6.8z"/><path d="m8.4 18.4-1 2.6M13 18.4l-1 2.6M17 18.4l-1 2.6"/>',
    snow: '<path d="M7.2 14.8h9.2a4.2 4.2 0 0 0 .5-8.4A6.2 6.2 0 0 0 5.4 8a3.4 3.4 0 0 0 1.8 6.8z"/><path d="M8.6 18v2.4M7.4 19.2h2.4M15 18v2.4M13.8 19.2h2.4"/>',
    fog: '<path d="M7.2 13h9.2a4.2 4.2 0 0 0 .5-8.4A6.2 6.2 0 0 0 5.4 6.2 3.4 3.4 0 0 0 7.2 13z"/><path d="M5 16.6h14M6.6 20h10.8"/>',
    storm: '<path d="M7.2 14.6h9.2a4.2 4.2 0 0 0 .5-8.4A6.2 6.2 0 0 0 5.4 7.8a3.4 3.4 0 0 0 1.8 6.8z"/><path d="m12.4 16.4-2 3.4h3.2l-1.8 2.6"/>',
    camera: '<path d="M3.4 8.6h3.2l1.3-2.2h8.2l1.3 2.2h3.2a1.6 1.6 0 0 1 1.6 1.6v7.8a1.6 1.6 0 0 1-1.6 1.6H3.4a1.6 1.6 0 0 1-1.6-1.6v-7.8a1.6 1.6 0 0 1 1.6-1.6z"/><circle cx="12" cy="13.4" r="3.2"/>',
    pano: '<circle cx="12" cy="12" r="8.8"/><path d="M12 3.2c2.4 2.2 3.6 5.3 3.6 8.8s-1.2 6.6-3.6 8.8c-2.4-2.2-3.6-5.3-3.6-8.8S9.6 5.4 12 3.2z"/><path d="M3.4 12h17.2"/>',
    phone: '<path d="M6.6 3.4h2.8l1.4 4-2 1.3a10.8 10.8 0 0 0 6.5 6.5l1.3-2 4 1.4v2.8a1.8 1.8 0 0 1-2 1.8C11.2 20.4 3.6 12.8 4.8 5.4a1.8 1.8 0 0 1 1.8-2z"/>',
    exit: '<path d="M5.4 21V4.8a1.6 1.6 0 0 1 1.6-1.6h6.6a1.6 1.6 0 0 1 1.6 1.6V21"/><path d="M3.2 21h17.6"/><path d="M19 12h-5.4"/><path d="m15.8 9.4-2.6 2.6 2.6 2.6"/>',
    globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6"/><path d="M12 3.2c2.3 2.4 3.5 5.3 3.5 8.8s-1.2 6.4-3.5 8.8c-2.3-2.4-3.5-5.3-3.5-8.8S9.7 5.6 12 3.2z"/>',
    traffic: '<rect x="6.4" y="2.8" width="11.2" height="18.4" rx="3.2"/><circle cx="12" cy="7.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="16.6" r="1.5"/>',
    bump: '<path d="M2.8 17.8h18.4"/><path d="M6.2 17.8c0-4.2 2.4-6.8 5.8-6.8s5.8 2.6 5.8 6.8"/><path d="M4.4 20.6h15.2"/>',
    toll: '<path d="M3 20.6h18"/><path d="M6 20.6V9.4h12v11.2"/><path d="M6 13.2h12"/><path d="M9.4 16.8h5.2"/><path d="M6 9.4 12 5.6l6 3.8"/>',
    warn: '<path d="M12 4.2 21 19.4H3z"/><path d="M12 10v4.4M12 17v.1"/>',
    music: '<path d="M9.4 17.6V6.2l8-1.8v11.4"/><circle cx="7.4" cy="17.8" r="2.2"/><circle cx="15.4" cy="15.8" r="2.2"/>',
    skipPrev: '<path d="M18.4 5.4v13.2L8.2 12z" fill="currentColor" stroke="none"/><path d="M6 5.6v12.8"/>',
    skipNext: '<path d="M5.6 5.4v13.2L15.8 12z" fill="currentColor" stroke="none"/><path d="M18 5.6v12.8"/>',
    external: '<path d="M13.6 4.4h6v6"/><path d="M19.6 4.4 11 13"/><path d="M9 6.4H5.8a1.8 1.8 0 0 0-1.8 1.8v10a1.8 1.8 0 0 0 1.8 1.8h10a1.8 1.8 0 0 0 1.8-1.8V15"/>',
    star: '<path d="m12 3.4 2.5 5.4 5.9.7-4.3 4 1.1 5.8L12 16.6l-5.2 2.7 1.1-5.8-4.3-4 5.9-.7z"/>',
    starFill: '<path d="m12 3.4 2.5 5.4 5.9.7-4.3 4 1.1 5.8L12 16.6l-5.2 2.7 1.1-5.8-4.3-4 5.9-.7z" fill="currentColor"/>',
  };

  const CAT_ICON = {
    cafe: 'cafe', food: 'food', store: 'store', subway: 'subway', parking: 'parking',
    home: 'home', work: 'work', want: 'want', other: 'pin', point: 'pin',
    bus: 'bus', train: 'train',
  };

  // Velo UI — tap-once linear SVG motion presets (one shot per tap, never looping)
  const ANIM = {
    search: 'pop', back: 'slideL', chevron: 'slideR', locate: 'pulse', layers: 'drop', plus: 'pop', minus: 'pop',
    compass: 'spin', sun: 'spin', moon: 'arc', satellite: 'pop', terrain: 'pop', cafe: 'swing', food: 'bounceY',
    store: 'bounceX', subway: 'slideR', parking: 'pop', home: 'drop', work: 'pop', want: 'pop', pin: 'drop',
    bookmark: 'pop', bookmarkFill: 'pop', route: 'pulse', car: 'bounceX', walk: 'bounceY', transit: 'slideR',
    explore: 'spin', settings: 'spin', share: 'fly', copy: 'shift', trash: 'shift', edit: 'bounceX', check: 'pop',
    clock: 'arc', arrow: 'slideR', flag: 'swing', refresh: 'spin', user: 'pop', cloud: 'float', download: 'drop',
    info: 'pulse', swap: 'slideR', target: 'pulse', bus: 'bounceY', train: 'slideR', sparkle: 'spin', map: 'pop',
    volume: 'pulse', volumeOff: 'pulse', play: 'pp', pause: 'pp', turnLeft: 'slideL', turnRight: 'slideR',
    straight: 'drop', arrive: 'swing', roundabout: 'spin', hospital: 'pop', bank: 'pop', fuel: 'pop', park: 'swing',
    ruler: 'shift', cloudSun: 'float', rain: 'drop', snow: 'drop', fog: 'float', storm: 'pop', star: 'spin',
    starFill: 'spin', x: 'pop', camera: 'pop', pano: 'spin', phone: 'bounceX', exit: 'slideR', globe: 'spin', traffic: 'pop',
    bump: 'bounceY', toll: 'pop', warn: 'pop', music: 'float', skipPrev: 'slideL', skipNext: 'slideR', external: 'fly',
  };

  function svg(name, size) {
    const key = P[name] ? name : 'pin';
    const body = P[key];
    const anim = ANIM[key] || 'pop';
    return '<svg class="vi vu-i-' + key + ' vu-a-' + anim + '" data-vi="' + key + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' +
      (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + '>' + body + '</svg>';
  }
  function cat(name) { return svg(CAT_ICON[name] || 'pin'); }

  function tap(el) {
    if (!el || !el.querySelector) return false;
    const icons = el.querySelectorAll('svg.vi');
    Array.prototype.forEach.call(icons, (ic) => {
      ic.classList.remove('is-tap');
      void ic.getBoundingClientRect();
      ic.classList.add('is-tap');
      clearTimeout(ic._tapT);
      ic._tapT = setTimeout(() => ic.classList.remove('is-tap'), 900);
    });
    return icons.length > 0;
  }

  function mount(root) {
    const scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-icon]:not([data-icon-ready])'), (el) => {
      el.innerHTML = svg(el.getAttribute('data-icon'));
      el.setAttribute('data-icon-ready', '1');
    });
    return scope;
  }

  // every tap on a control plays its icon once (Velo UI rule: only on tap)
  document.addEventListener('click', (e) => {
    const host = e.target.closest && e.target.closest('button,a[data-act],.row,.chip,.dock-btn,.ctl,.lm,.seg button,.vu-tab,.res-card,.row-hit,.tr-row,.row-ico');
    if (host) tap(host);
  }, true);

  return { svg, cat, mount, tap, has: (n) => !!P[n], anim: (n) => ANIM[n] || 'pop' };
})();
