/* Rainbow Class Books — My Grammar Level 3 리더 */
(function () {
  'use strict';

  var UNITS = window.RCB_UNITS || [];
  var APPENDIX = window.RCB_APPENDIX || [];
  var OPT = ['①', '②', '③', '④', '⑤', '⑥'];
  var STORE_KEY = 'rcb.mygrammar.level3.v1';

  var ICON = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
    single: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    bookOpen: '<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11v16H5.5A2.5 2.5 0 0 0 3 21.5z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H13v16h5.5a2.5 2.5 0 0 1 2.5 2.5z"/>',
    note: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>'
  };
  function ico(name, size) {
    var s = size || 18;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || '') + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function strip(html) { return String(html == null ? '' : html).replace(/<[^>]+>/g, ''); }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\s.,'"’`~!?()\-·:;]/g, ''); }

  /* ============ 저장소 ============ */
  var answers = {};
  var revealed = {};
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (saved && typeof saved === 'object') answers = saved;
  } catch (e) { answers = {}; }
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(answers)); } catch (e) {}
  }

  /* ============ 상태 ============ */
  var state = {
    view: 'shelf',      // shelf | reader
    book: 'main',       // main | ans
    mode: (typeof window !== 'undefined' && window.innerWidth < 760) ? 'single' : 'spread',
    idx: 0,
    pages: [],
    views: [],
    toc: window.innerWidth >= 760,
    zoom: false,
    returnPage: 0,
    mainKinds: null
  };
  var QMAP = {};
  var els = {};

  /* ============================================================
   * 문항 HTML
   * ============================================================ */
  function qHTML(q, qid, num, compact) {
    if (q.t === 'b') {
      return '<div class="blank-q q" data-qid="' + qid + '" data-type="b">' +
        '<div class="bq-head"><span class="q-no">' + num + '</span><span class="q-prompt">' + q.prompt + '</span></div>' +
        '<textarea class="blank-input" rows="2" data-qid="' + qid + '" placeholder="여기에 써 보세요" aria-label="' + esc(strip(q.prompt)) + ' 답 쓰기"></textarea>' +
        '<div class="q-fb"><span class="fb-head">모범 답안</span><span class="fb-ans">' + esc(q.ans) + '</span> — ' + q.ex + '</div>' +
        '</div>';
    }
    var opts = q.opts || [];
    var longOpts = opts.some(function (o) { return strip(o).length > 22; });
    var optsCls = 'q-opts';
    if (q.passage) optsCls += ' row5';
    else if (longOpts) optsCls += ' stack';
    var optBtns = '';
    if (q.t === 'c') {
      optBtns = '<div class="' + optsCls + '">' + opts.map(function (o, i) {
        return '<button type="button" class="opt" data-opt="' + i + '"><span class="opt-no">' + OPT[i] + '</span><span class="opt-t">' + o + '</span></button>';
      }).join('') + '</div>';
    } else {
      optBtns = '<div class="q-input-row"><input class="q-input' + (strip(q.prompt).length > 34 ? ' wide' : '') + '" type="text" data-qid="' + qid + '" autocomplete="off" placeholder="답 입력" aria-label="답 입력"></div>';
    }
    var ansText = q.t === 'c' ? esc(strip(opts[q.ans])) : esc(q.ans);
    var ansLabel = q.t === 'c' ? ('정답 ' + OPT[q.ans]) : '정답';
    return '<div class="q' + (compact ? ' compact' : '') + '" data-qid="' + qid + '" data-type="' + q.t + '">' +
      '<div class="q-top"><span class="q-no">' + num + '</span><div class="q-body">' +
      '<div class="q-prompt">' + q.prompt + '</div>' +
      (q.passage ? '<div class="q-passage">' + q.passage + '</div>' : '') +
      optBtns +
      '<div class="q-fb"><span class="fb-head">' + ansLabel + '</span><span class="fb-ans">' + ansText + '</span> — ' + q.ex + '</div>' +
      '</div></div></div>';
  }

  function qList(arr, prefix, uid, compact) {
    return '<div class="q-list">' + arr.map(function (q, i) {
      var qid = uid + '-' + prefix + '-' + (i + 1);
      QMAP[qid] = { q: q, num: i + 1, numLabel: OPT[i] };
      return qHTML(q, qid, i + 1, compact);
    }).join('') + '</div>';
  }

  function checkbar(pageId, blank) {
    return '<div class="checkbar"><button type="button" class="checkbar-btn" data-check="' + pageId + '">' + ico('check', 14) + '<span class="cb-t">' + (blank ? '모범 답안 확인' : '이 페이지 답 확인') + '</span></button><span class="checkbar-res" data-res="' + pageId + '"></span><span class="checkbar-hint">팝업 없이 이 자리에서 바로 채점</span></div>';
  }

  function stageRow(badge, desc, round) {
    return '<div class="stage-row"><span class="stage-chip' + (round ? ' round' : '') + '">' + badge + '</span>' + (desc ? '<span class="stage-desc">' + desc + '</span>' : '') + '<span class="stage-line"></span></div>';
  }

  function pHead(badge, right, ghost) {
    return '<div class="p-head"><span class="unit-badge' + (ghost ? ' ghost' : '') + '">' + badge + '</span><span class="p-head-r">' + right + '</span></div>';
  }

  function frameBlocks(blocks) {
    return blocks.map(function (b) {
      if (b.t === 'p') return '<p class="frame-p">' + b.html + '</p>';
      if (b.t === 'formula') return '<div class="formula">' + b.html + '</div>';
      if (b.t === 'list') return '<ul class="frame-list">' + b.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>';
      return '';
    }).join('');
  }

  function cmpTable(tb) {
    return '<table class="cmp-table"><thead><tr>' + tb.head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      tb.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  function summaryGrid(items) {
    return '<div class="sum-grid">' + items.map(function (it) {
      return '<div class="sum-item"><b>' + it[0] + '</b><span>' + it[1] + '</span></div>';
    }).join('') + '</div>';
  }

  /* ============================================================
   * 본문 페이지 빌더
   * ============================================================ */
  function buildMainPages() {
    var pages = [];
    var total = 52;
    function add(p) { p.book = 'main'; p.num = pages.length + 1; pages.push(p); return p; }

    // 1 표지
    add({ id: 'cover', kind: 'cover', cls: 'is-cover', label: '표지', html: coverHTML(), footL: '', footR: '' });
    // 2 속표지
    add({ id: 'inside', kind: 'inside', label: '속표지', html: insideHTML(), zoom: 1.05 });
    // 3 교재 활용 안내
    add({ id: 'howto', kind: 'howto', label: '교재 활용 안내', html: howtoHTML(), zoom: 1.3 });
    // 4-5 목차
    add({ id: 'toc1', kind: 'toc', label: '목차 1', html: toc1HTML(), zoom: 1.25 });
    add({ id: 'toc2', kind: 'toc', label: '목차 2', html: toc2HTML(), zoom: 1.25 });

    // 6-47 UNIT 01~07 (단원당 6쪽)
    UNITS.forEach(function (u, i) {
      var start = 6 + i * 6;
      u._pageStart = start;
      var trainZoom = { u1: 1.0, u2: 1.0, u3: 1.12, u4: 0.9, u5: 1.12, u6: 0.9, u7: 1.0 }[u.id] || 1.0;
      // FRAME 1
      add({ id: u.id + '-frame1', kind: 'frame1', unit: u, label: u.no + ' FRAME 개념 1', html: frame1HTML(u, start), zoom: 1.28 });
      // FRAME 2
      add({ id: u.id + '-frame2', kind: 'frame2', unit: u, label: u.no + ' FRAME 개념 2', html: frame2HTML(u, start + 1), zoom: 1.08 });
      // CHECK
      add({ id: u.id + '-check', kind: 'check', unit: u, label: u.no + ' CHECK 기본 문제', html: checkHTML(u, start + 2), zoom: 1.3 });
      // TRAIN
      add({ id: u.id + '-train', kind: 'train', unit: u, label: u.no + ' TRAIN 내신 실전 응용', html: trainHTML(u, start + 3), zoom: trainZoom });
      // REBUILD 1
      add({ id: u.id + '-rebuild1', kind: 'rebuild1', unit: u, label: u.no + ' REBUILD 실전 점검', html: rebuild1HTML(u, start + 4), zoom: 1.04 });
      // REBUILD 2
      add({ id: u.id + '-rebuild2', kind: 'rebuild2', unit: u, label: u.no + ' REBUILD 백질 복습', html: rebuild2HTML(u, start + 5), zoom: 1.28 });
    });

    // 48-51 부록 A~D
    APPENDIX.forEach(function (a, i) {
      add({ id: a.id, kind: 'appendix', label: a.label + ' ' + a.title, html: appendixHTML(a), zoom: 1.15 });
    });
    // 52 뒷표지
    add({ id: 'back', kind: 'back', cls: 'is-back', label: '뒷표지', html: backCoverHTML(), footL: '', footR: '' });

    total = pages.length; // 52
    return pages;
  }

  function coverHTML() {
    return '<div class="cover-art" role="img" aria-label="My Grammar Level 3 심화 표지">' +
      '<div class="cv-inner">' +
      '<div class="cv-top"><span>RAINBOW CLASS</span><span class="cv-series-ko">SERIES 03</span></div>' +
      '<div class="cv-title-wrap">' +
      '<div class="cv-kicker">RAINBOW CLASS SELF TEXTBOOK</div>' +
      '<div class="cv-title">My Grammar</div>' +
      '<div class="cv-badge-row"><span class="cv-badge">Level 3 · 심화</span><span class="cv-badge light">예비고1</span></div>' +
      '<div class="cv-sub">중학 문법 총완성<br>고1 모의고사 29번 어법 대비</div>' +
      '</div>' +
      '<div class="cv-bottom">' +
      '<div class="cv-loop">FRAME · CHECK · TRAIN · REBUILD</div>' +
      '<div class="cv-foot"><span class="cv-curriculum">2022 개정 교육과정 · 중3~예비고1</span><span class="cv-answer-tag">정답 및 해설 별지 포함</span></div>' +
      '</div>' +
      '</div></div>';
  }

  function insideHTML() {
    return '<div class="inside-title">' +
      '<div class="it-top"><span>RAINBOW CLASS BOOKS</span><span>SELF-PUBLISHED TEXTBOOK</span></div>' +
      '<div class="it-icon">' + ico('bookOpen', 42) + '</div>' +
      '<div class="it-title">My Grammar</div>' +
      '<div class="it-level"><span class="level-badge">Level 3 · 심화</span><span class="p-sub" style="margin:0">예비고1 · 중학 문법 총완성</span></div>' +
      '<div class="it-sub">중학 핵심 문법 심화부터 고1 모의고사 29번 어법까지<br>한 권으로 완성하는 영문법</div>' +
      '<div class="it-rule"></div>' +
      '<div class="it-series"><div class="it-series-t">MY GRAMMAR 난이도 체계</div>' +
      '<div class="it-level-row"><span class="lv-k">LEVEL 1 · 기초</span><span class="lv-v">중1~중2 기본 문법</span><span class="lv-s">확장 예정</span></div>' +
      '<div class="it-level-row"><span class="lv-k">LEVEL 2 · 핵심</span><span class="lv-v">중2~중3 핵심 문법</span><span class="lv-s">확장 예정</span></div>' +
      '<div class="it-level-row cur"><span class="lv-k">LEVEL 3 · 심화</span><span class="lv-v">중3~예비고1 문법 총완성 · 29번 어법</span><span class="lv-s">현재 교재</span></div>' +
      '</div>' +
      '<div class="it-meta">' +
      '<div><b>구성</b> &nbsp;7개 단원 · 4단계 학습 루프 · 부록 A~D · 별지 답지 분리</div>' +
      '<div><b>학습 루프</b> &nbsp;FRAME → CHECK → TRAIN → REBUILD</div>' +
      '<div><b>교육과정</b> &nbsp;2022 개정 교육과정 · 중3~예비고1</div>' +
      '<div><b>발행</b> &nbsp;Rainbow Class Books</div>' +
      '</div>' +
      '</div>';
  }

  function howtoHTML() {
    var steps = [
      ['01', 'FRAME', '개념의 틀', 'A/B 섹션 핵심 개념 · 3열 비교표 · 주의 박스 · 개념 일러스트 · 페이지 하단 CHECK UP 즉석 확인 문제로 개념의 틀을 잡는다.'],
      ['02', 'CHECK', '기본 문제', '개념을 바로 적용하는 빈칸·선택형 8문항. 막히면 FRAME으로 돌아가 공식 한 줄만 다시 확인한다.'],
      ['03', 'TRAIN', '내신 실전 응용', 'PART 1 · PART 2로 나뉜 학교 시험형 8문항. 틀린 문항은 하단 오답 메모 줄에 번호와 개념을 적어 둔다.'],
      ['04', 'REBUILD', '다시 쓰기 & 상위 맛보기', 'MINI TEST 5문항으로 실전 점검, BLANK TEST로 책 없이 공식·용법을 직접 쓰기, 마지막으로 29번 맛보기(고1 모의고사 어법)에 도전한다.']
    ];
    return pHead('HOW TO USE', 'RAINBOW CLASS · MY GRAMMAR LEVEL 3') +
      '<h2 class="p-title" style="margin-top:.6cqw">교재 활용 안내</h2>' +
      '<p class="p-sub">한 단원 이름 그대로, 네 단계를 한 바퀴 돌면 개념이 문제가 됩니다.</p>' +
      '<div class="howto-hero"><div><h3>고정 학습 루프</h3><p>모든 단원이 같은 순서로 반복됩니다. 방금 배운 개념을 바로 문제로 확인하고, 마지막에 백지에 다시 씁니다.</p></div><div class="ht-loop"><span>FRAME → CHECK</span><span>TRAIN → REBUILD</span></div></div>' +
      '<div class="loop-grid">' + steps.map(function (s) {
        return '<div class="loop-card"><div class="loop-step"><span class="step-n">' + s[0] + '</span><span>' + s[1] + '</span></div><div class="loop-body"><h4>' + s[2] + '<small>' + s[1] + '</small></h4><p>' + s[3] + '</p></div></div>';
      }).join('') + '</div>' +
      '<div class="howto-tip"><div><b>직접 풀어 보기</b> — 문제의 선택지를 누르거나 빈칸에 답을 쓰면 이 기기에 자동 저장됩니다. 페이지 아래 <b>이 페이지 답 확인</b>을 누르면 그 자리에서 채점과 해설이 열립니다.</div><div><b>별지 답지</b> — 정답과 해설은 본문과 완전히 분리된 별지 답지에 있습니다. 상단 <b>별지 답지</b> 버튼으로 언제든 오갈 수 있습니다.</div></div>';
  }

  function toc1HTML() {
    var rows = UNITS.map(function (u, i) {
      var pg = 6 + i * 6;
      return '<button type="button" class="toc-row" data-goto="' + pg + '"><span class="tr-no"><small>UNIT</small>' + u.no + '</span><span><span class="tr-tt">' + u.title + '</span><span class="tr-sub">' + u.sub + '</span></span><span class="tr-pg">' + pg + '</span></button>';
    }).join('');
    return '<div class="toc-page">' + pHead('CONTENTS', 'MY GRAMMAR · LEVEL 3 · 심화') +
      '<h2 class="p-title" style="margin-top:.4cqw">목차</h2>' +
      '<p class="p-sub">단원을 누르면 바로 그 쪽으로 이동합니다.</p>' +
      '<div class="toc-big">' + rows + '</div>' +
      '<div class="toc-loop-mini"><em>FRAME</em><i>→</i><em>CHECK</em><i>→</i><em>TRAIN</em><i>→</i><em>REBUILD</em><span style="margin-left:.4cqw">7개 단원 공통</span></div>' +
      '</div>';
  }

  function toc2HTML() {
    var rows = APPENDIX.map(function (a, i) {
      return '<button type="button" class="toc-row" data-goto="' + (48 + i) + '"><span class="tr-no"><small>APPENDIX</small>' + a.label.replace('부록 ', '') + '</span><span><span class="tr-tt">' + a.title + '</span><span class="tr-sub">' + a.intro + '</span></span><span class="tr-pg">' + (48 + i) + '</span></button>';
    }).join('');
    return '<div class="toc-page">' + pHead('CONTENTS', 'APPENDIX & ANSWER BOOKLET') +
      '<h2 class="p-title" style="margin-top:.4cqw">부록 & 별지 답지</h2>' +
      '<p class="p-sub">시험 직전 한눈에 보는 암기 표와, 본문과 분리된 정답 및 해설.</p>' +
      '<div class="toc-big">' + rows +
      '<button type="button" class="toc-row ans-row" data-ans-goto="1"><span class="tr-no"><small>ANSWER</small>별지</span><span><span class="tr-tt">정답 및 해설 (별지 답지)</span><span class="tr-sub">모든 문항 정답 · 오답 이유 해설 · 모범 답안 · 빠른 정답</span></span><span class="tr-pg">A1</span></button>' +
      '</div>' +
      '<div class="toc-note"><b>이 책의 구성</b> — 본문 52쪽(표지·속표지·활용 안내·목차 2쪽·7개 단원 42쪽·부록 4쪽·뒷표지)과 별지 답지 19쪽. 각 단원은 FRAME 2쪽 → CHECK 1쪽 → TRAIN 1쪽 → REBUILD 2쪽으로 되어 있습니다.</div>' +
      '</div>';
  }

  function frame1HTML(u, pg) {
    var f = u.frame;
    return pHead('UNIT ' + u.no, 'MY GRAMMAR · LEVEL 3') +
      '<div style="display:flex;align-items:center;gap:1cqw;margin-top:.2cqw"><span class="stage-chip">FRAME 01 · 개념의 틀</span></div>' +
      '<h2 class="p-title" style="margin-top:1.1cqw">' + u.title + '</h2>' +
      '<p class="p-sub">' + u.sub + '</p>' +
      '<h3 class="sec-h"><span class="sec-bar"></span>' + f.a.heading + '</h3>' +
      frameBlocks(f.a.blocks) +
      '<h3 class="sec-h"><span class="sec-bar"></span>' + f.b.heading + '</h3>' +
      frameBlocks(f.b.blocks) +
      cmpTable(f.table) +
      '<div class="caution"><div class="caution-t">' + ico('note', 13) + f.caution.title + '</div>' + f.caution.html + '</div>';
  }

  function frame2HTML(u, pg) {
    var f = u.frame;
    var visual;
    if (u.image) {
      visual = '<div class="illus"><img src="' + u.image + '" alt="' + esc(u.title) + ' 개념 일러스트" loading="lazy"></div>' +
        '<div class="illus-cap">' + u.imageCaption + '</div>';
    } else if (u.diagram) {
      visual = '<div class="diagram-box"><div class="diagram-t">' + ico('list', 14) + u.diagram.title + '</div>' +
        u.diagram.rows.map(function (r) { return '<div class="diagram-row"><span class="d-k">' + r[0] + '</span><span class="d-v">' + r[1] + '</span></div>'; }).join('') + '</div>';
    } else { visual = ''; }
    var pid = u.id + '-frame2';
    return pHead('UNIT ' + u.no, 'MY GRAMMAR · LEVEL 3') +
      '<div style="display:flex;align-items:center;gap:1cqw;margin-top:.2cqw"><span class="stage-chip">FRAME 02 · 개념 다지기</span></div>' +
      '<h2 class="p-title" style="margin-top:1.1cqw">' + u.title + '</h2>' +
      '<p class="p-sub">' + u.sub + '</p>' +
      visual +
      summaryGrid(f.summary) +
      stageRow('CHECK UP', '개념을 바로 확인하는 즉석 문제', true) +
      qList(u.checkup, 'cu', u.id) +
      checkbar(pid);
  }

  function checkHTML(u, pg) {
    var pid = u.id + '-check';
    return pHead('UNIT ' + u.no, 'MY GRAMMAR · LEVEL 3') +
      '<div style="display:flex;align-items:center;gap:1cqw;margin-top:.2cqw"><span class="stage-chip">CHECK · 기본 문제</span></div>' +
      '<h2 class="p-title" style="margin-top:1.1cqw">기본 문제</h2>' +
      '<p class="p-sub">' + u.title + ' — 개념을 바로 적용하는 8문항</p>' +
      stageRow('CHECK 01 – 08', '빈칸·선택형', true) +
      qList(u.check, 'ch', u.id) +
      checkbar(pid);
  }

  function trainHTML(u, pg) {
    var pid = u.id + '-train';
    return pHead('UNIT ' + u.no, 'MY GRAMMAR · LEVEL 3') +
      '<div style="display:flex;align-items:center;gap:1cqw;margin-top:.2cqw"><span class="stage-chip">TRAIN · 내신 실전 응용</span></div>' +
      '<h2 class="p-title" style="margin-top:1.1cqw">내신 실전 응용</h2>' +
      '<p class="p-sub">' + u.title + ' — 실제 학교 시험형 8문항</p>' +
      '<div class="train-sec">' + stageRow('PART 1', '기본 실전 — 4문항', true) + qList(u.train1, 't1', u.id, true) + '</div>' +
      '<div class="train-sec">' + stageRow('PART 2', '응용 실전 — 4문항', true) + qList(u.train2, 't2', u.id, true) + '</div>' +
      '<div class="memo"><div class="memo-t">' + ico('note', 13) + '오답 메모 <small>틀린 번호와 다시 볼 개념을 한 줄로 적어 두세요.</small></div>' +
      '<div class="memo-line"><span>틀린 번호</span></div><div class="memo-line"><span>다시 볼 개념</span></div></div>' +
      checkbar(pid);
  }

  function rebuild1HTML(u, pg) {
    var pid = u.id + '-rebuild1';
    return pHead('UNIT ' + u.no, 'MY GRAMMAR · LEVEL 3') +
      '<div style="display:flex;align-items:center;gap:1cqw;margin-top:.2cqw"><span class="stage-chip">REBUILD 01 · 다시 쓰기 & 상위 시험 맛보기</span></div>' +
      '<h2 class="p-title" style="margin-top:1.1cqw">실전 점검</h2>' +
      '<p class="p-sub">' + u.title + ' — 실전처럼 시간을 정해 풀어 보세요.</p>' +
      stageRow('MINI TEST', '실전 점검 — 5문항', true) + qList(u.mini, 'mt', u.id, true) +
      stageRow('29번 맛보기', '고1 모의고사 어법 스타일 — 밑줄 5개 중 틀린 것', true) + qList(u.exam29, 'e29', u.id, true) +
      checkbar(pid);
  }

  function rebuild2HTML(u, pg) {
    var pid = u.id + '-rebuild2';
    return pHead('UNIT ' + u.no, 'MY GRAMMAR · LEVEL 3') +
      '<div style="display:flex;align-items:center;gap:1cqw;margin-top:.2cqw"><span class="stage-chip">REBUILD 02 · 백지 복습</span></div>' +
      '<h2 class="p-title" style="margin-top:1.1cqw">BLANK TEST 백지 복습</h2>' +
      '<div class="rebuild-note"><b>책 없이</b> 핵심 공식과 용법을 직접 써 보세요. 쓰기 전에 FRAME 1쪽을 덮고 떠올리는 것이 좋습니다. 답을 쓴 뒤 <b>모범 답안 확인</b>을 누르면 이 자리에서 모범 답안과 설명이 열립니다.</div>' +
      '<div class="blank-grid">' + u.blank.map(function (q, i) {
        var qid = u.id + '-bt-' + (i + 1);
        QMAP[qid] = { q: q, num: i + 1 };
        return qHTML(q, qid, i + 1, false);
      }).join('') + '</div>' +
      checkbar(pid, true);
  }

  function appendixHTML(a) {
    var body = '<div class="p-head"><span class="unit-badge">' + a.label + '</span><span class="p-head-r">MY GRAMMAR · 시험 직전 암기 표</span></div>' +
      '<h2 class="p-title" style="margin-top:.5cqw;font-size:2.62cqw">' + a.title + '</h2>' +
      '<p class="app-intro">' + a.intro + '</p>';
    var cols = {
      'tbl-a': ['16%', '30%', '54%'],
      'tbl-b': ['14%', '42%', '44%'],
      'tbl-emotion': ['34%', '34%', '32%'],
      'tbl-verb': ['34%', '33%', '33%'],
      'tbl-trap': ['21%', '41%', '38%']
    };
    function tableHTML(tb, rows) {
      var cg = (cols[tb.cls] || ['33%', '33%', '34%']).map(function (w) { return '<col style="width:' + w + '">'; }).join('');
      return '<table class="app-table ' + tb.cls + '"><colgroup>' + cg + '</colgroup><thead><tr>' + tb.head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    }
    a.tables.forEach(function (tb) {
      body += '<div class="app-caption">' + tb.caption + '</div>';
      if (tb.split) {
        var half = Math.ceil(tb.rows.length / tb.split);
        var parts = [];
        for (var k = 0; k < tb.split; k++) parts.push(tb.rows.slice(k * half, (k + 1) * half));
        body += '<div class="split-tables">' + parts.map(function (rows) { return tableHTML(tb, rows); }).join('') + '</div>';
      } else {
        body += tableHTML(tb, tb.rows);
      }
    });
    if (a.tips && a.tips.length) {
      body += '<ul class="app-tips">' + a.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
    }
    return body;
  }

  function backCoverHTML() {
    return '<div class="back-cover">' +
      '<div class="bc-brand">' + ico('bookOpen', 22) + 'RAINBOW CLASS BOOKS</div>' +
      '<div class="bc-rule"></div>' +
      '<div class="bc-title">My Grammar<br>Level 3 · 심화</div>' +
      '<span class="bc-badge">예비고1 · 중학 문법 총완성</span>' +
      '<ul class="bc-series">' +
      '<li><b>LEVEL 3</b><span>문장의 형식 심화 · 완료시제 & 수동태 · to부정사 & 동명사 · 분사 & 분사구문 · 관계사 & 접속사 · 가정법 · 실전 총정리</span></li>' +
      '<li><b>부록 A~D</b><span>수동태 시제별 총정리 · 사역·지각동사 목적격보어 · 감정분사 & 불규칙 동사 · 29번 함정 10선</span></li>' +
      '<li><b>별지 답지</b><span>본문과 분리된 정답 및 해설 책자 — 모든 문항 정답, 오답 이유, 모범 답안</span></li>' +
      '</ul>' +
      '<div class="bc-loop"><div>FRAME<small>개념의 틀</small></div><div>CHECK<small>기본 문제</small></div><div>TRAIN<small>내신 실전</small></div><div>REBUILD<small>다시 쓰기</small></div></div>' +
      '<div class="bc-actions"><button type="button" class="bc-btn solid" data-bc-open="main">' + ico('bookOpen', 15) + '표지부터 다시 보기</button><button type="button" class="bc-btn" data-bc-toc="1">' + ico('list', 15) + '목차로 가기</button><button type="button" class="bc-btn" data-bc-open="ans">' + ico('file', 15) + '별지 답지 보기</button></div>' +
      '<div class="bc-foot">2022 개정 교육과정 · 중3~예비고1 &nbsp;|&nbsp; Rainbow Class Books · My Grammar Series</div>' +
      '</div>';
  }

  /* ============================================================
   * 별지 답지 페이지 빌더
   * ============================================================ */
  function ansAnswerKey(q) {
    if (q.t === 'c') return '<span class="ans-opt">' + OPT[q.ans] + '</span>' + strip(q.opts[q.ans]);
    return esc(q.ans);
  }
  function ansItem(q, n, blank) {
    return '<div class="ans-item"><span class="ai-no">' + n + '</span><div><div class="ai-key">' + (blank ? '<span class="ans-opt">답</span>' : '') + ansAnswerKey(q) + '</div><div class="ai-ex">' + q.ex + '</div></div></div>';
  }
  function ansSection(title, arr, prefix, start, note, twoCol) {
    var items = '';
    if (twoCol) {
      var half = Math.ceil(arr.length / 2);
      var cols = [arr.slice(0, half), arr.slice(half)];
      items = '<div class="ans-two">' + cols.map(function (col, ci) {
        return '<div class="ans-list">' + col.map(function (q, i) { return ansItem(q, ci * half + i + 1); }).join('') + '</div>';
      }).join('') + '</div>';
    } else {
      items = '<div class="ans-list">' + arr.map(function (q, i) { return ansItem(q, i + 1); }).join('') + '</div>';
    }
    return '<div class="ans-sec"><div class="ans-sec-h"><span class="as-badge">' + title + '</span>' + (note ? '<span class="as-note">' + note + '</span>' : '') + '</div>' + items + '</div>';
  }

  function buildAnsPages() {
    var pages = [];
    function add(p) { p.book = 'ans'; p.num = pages.length + 1; pages.push(p); return p; }
    // 1 표지
    add({ id: 'ans-cover', kind: 'anscover', cls: 'is-anscover', label: '별지 답지 표지', html: ansCoverHTML() });
    // 2-3 활용 안내 (펼침 2쪽)
    add({ id: 'ans-guide', kind: 'ansguide', label: '별지 답지 활용 안내', html: ansGuide1HTML(), zoom: 1.25 });
    add({ id: 'ans-guide2', kind: 'ansguide2', label: '문항 코드와 단원별 구성', html: ansGuide2HTML(), zoom: 1.2 });
    // 4-17 단원별 2쪽 (펼침: A|B)
    UNITS.forEach(function (u, i) {
      u._ansPageA = 4 + i * 2;
      add({ id: u.id + '-ansA', kind: 'ansA', unit: u, label: u.no + ' 정답 및 해설 1', html: ansPageAHTML(u), zoom: 1.3 });
      add({ id: u.id + '-ansB', kind: 'ansB', unit: u, label: u.no + ' 정답 및 해설 2', html: ansPageBHTML(u), zoom: 1.18 });
    });
    // 18 빠른 정답
    add({ id: 'ans-quick', kind: 'ansquick', label: '빠른 정답', html: ansQuickHTML(), zoom: 1.22 });
    // 19 뒷표지
    add({ id: 'ans-back', kind: 'ansback', cls: 'is-back', label: '별지 답지 뒷면', html: ansBackHTML() });
    return pages;
  }

  function ansCoverHTML() {
    return '<div class="ans-cover">' +
      '<div class="ac-top"><span>RAINBOW CLASS</span><span class="ac-tag">별지 답지 · 분리 책자</span></div>' +
      '<div class="ac-mid"><div class="ac-kicker">MY GRAMMAR · LEVEL 3 · 심화</div>' +
      '<div class="ac-title">정답 및<br>해설</div>' +
      '<div class="ac-sub">Answer &amp; Explanation</div>' +
      '<div class="ac-desc">모든 문항의 정답, 오답 이유 해설,<br>BLANK TEST 모범 답안, 빠른 정답 수록</div>' +
      '<span class="ac-level">' + ico('file', 15) + 'Level 3 · 심화 — 예비고1</span></div>' +
      '<div class="ac-bottom"><div><b>RAINBOW CLASS BOOKS</b>My Grammar Series · 2022 개정 교육과정</div><div>본문과 분리된<br>별지 답지 19쪽</div></div>' +
      '</div>';
  }

  function ansGuide1HTML() {
    return pHead('ANSWER GUIDE', 'MY GRAMMAR · 정답 및 해설') +
      '<h2 class="p-title" style="margin-top:.6cqw">별지 답지 활용 안내</h2>' +
      '<p class="p-sub">본문에서 바로 채점하고, 틀린 문항은 해설의 「이유」까지 읽습니다.</p>' +
      '<div class="ans-guide">' +
      '<div class="ans-guide-card"><b>채점 기준</b> — 선택형은 본문에서 고른 번호가 정답 번호와 같은지, 서술형(빈칸)은 핵심 단어의 철자까지 같은지 확인합니다. BLANK TEST는 모범 답안과 비교해 스스로 점검합니다.</div>' +
      '<div class="ans-guide-card"><b>오답 정리</b> — 틀린 문항은 본문 TRAIN 하단 <b>오답 메모</b>에 번호와 다시 볼 개념을 한 줄로 적고, 해당 단원 FRAME 1쪽의 비교표를 다시 읽습니다.</div>' +
      '<div class="ans-guide-card"><b>해설 읽는 법</b> — 정답 바로 아래 한 줄 설명이 「왜 그런지」입니다. 틀린 문항은 ① 내가 고른 오답이 왜 틀렸는지, ② 정답의 근거가 된 규칙을 차례로 확인합니다.</div>' +
      '</div>' +
      '<div class="toc-note" style="margin-top:1.8cqw"><b>본문과 분리된 별지 답지</b> — 이 책자는 본문과 따로 엮인 정답 및 해설입니다. 상단 <b>본문으로 돌아가기</b> 버튼으로 언제든 본문으로 돌아가고, 다시 보고 싶을 때 <b>별지 답지</b> 버튼으로 이 책자를 엽니다.</div>' +
      '<div class="toc-note" style="margin-top:1.1cqw"><b>수록 내용</b> — UNIT 01~07의 CHECK UP · CHECK · TRAIN PART 1·2 · MINI TEST · 29번 맛보기 · BLANK TEST 전체 문항의 정답과 해설, 그리고 p. 18의 빠른 정답.</div>';
  }

  function ansGuide2HTML() {
    var codes = [
      ['CU', 'CHECK UP — 개념 즉석 확인 4문항'],
      ['CH', 'CHECK — 기본 문제 8문항'],
      ['T1 · T2', 'TRAIN PART 1 · PART 2 — 내신 실전 8문항'],
      ['MT', 'MINI TEST — 실전 점검 5문항'],
      ['29', '29번 맛보기 — 고1 모의고사 어법 2문항'],
      ['BT', 'BLANK TEST — 백지 복습 6문항 (모범 답안)']
    ];
    return pHead('ANSWER GUIDE', 'MY GRAMMAR · 정답 및 해설') +
      '<h2 class="p-title" style="margin-top:.6cqw">문항 코드와 단원별 구성</h2>' +
      '<p class="p-sub">답지에서 문항을 찾을 때 아래 코드와 쪽수를 참고하세요.</p>' +
      '<div class="app-caption" style="margin-top:1.8cqw">문항 코드 안내</div>' +
      '<div class="code-legend">' + codes.map(function (c) { return '<div class="code-cell"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('') + '</div>' +
      '<div class="app-caption" style="margin-top:1.8cqw">단원별 문항 수 · 해설 쪽</div>' +
      '<table class="ans-rule-table"><thead><tr><th>단원</th><th>제목</th><th>문항 수</th><th>해설 쪽</th></tr></thead><tbody>' +
      UNITS.map(function (u, i) {
        return '<tr><td><b>UNIT ' + u.no + '</b></td><td>' + u.title + '</td><td>27문항 + 백지 6문항</td><td>p. ' + (4 + i * 2) + '–' + (5 + i * 2) + '</td></tr>';
      }).join('') +
      '<tr><td><b>합계</b></td><td>7개 단원</td><td>189문항 + 백지 42문항</td><td>p. 4–17</td></tr>' +
      '</tbody></table>' +
      '<div class="toc-note" style="margin-top:1.6cqw"><b>빠른 정답</b>은 이 책자 p. 18에 모아 두었습니다. 채점 후에는 꼭 해설을 함께 읽어 오답 이유를 확인하세요.</div>';
  }

  function ansPageAHTML(u) {
    return pHead('UNIT ' + u.no + ' · ANSWER', 'MY GRAMMAR · 정답 및 해설') +
      '<div class="ans-page-head" style="margin-top:.4cqw"><div class="ah-l"><span class="ah-no">' + u.no + '</span><div><div class="ah-t">' + u.title + '</div><div class="ah-s">' + u.sub + '</div></div></div><span class="ah-r">정답 및 해설 01</span></div>' +
      ansSection('CHECK UP', u.checkup, 'cu', 1, '개념 즉석 확인 4문항') +
      ansSection('CHECK', u.check, 'ch', 1, '기본 문제 8문항');
  }

  function ansPageBHTML(u) {
    var btHTML = '<div class="ans-sec"><div class="ans-sec-h"><span class="as-badge">BLANK TEST</span><span class="as-note">백지 복습 6문항 — 모범 답안</span></div>' +
      '<div class="ans-list">' + u.blank.map(function (q, i) { return ansItem(q, i + 1, true); }).join('') + '</div></div>';
    return pHead('UNIT ' + u.no + ' · ANSWER', 'MY GRAMMAR · 정답 및 해설') +
      '<div class="ans-page-head" style="margin-top:.4cqw"><div class="ah-l"><span class="ah-no">' + u.no + '</span><div><div class="ah-t">' + u.title + '</div><div class="ah-s">' + u.sub + '</div></div></div><span class="ah-r">정답 및 해설 02</span></div>' +
      ansSection('TRAIN PART 1', u.train1, 't1', 1, '내신 실전 — 4문항', true) +
      ansSection('TRAIN PART 2', u.train2, 't2', 1, '응용 실전 — 4문항', true) +
      ansSection('MINI TEST', u.mini, 'mt', 1, '실전 점검 — 5문항', true) +
      ansSection('29번 맛보기', u.exam29, 'e29', 1, '고1 모의고사 어법 — 2문항') +
      btHTML;
  }

  function quickKey(q) {
    if (q.t === 'c') return OPT[q.ans];
    var s = q.ans.split('→').pop().trim().replace(/\(.*\)/g, '').trim();
    return s;
  }
  function ansQuickHTML() {
    var rows = UNITS.map(function (u) {
      var cell = function (arr) { return '<div class="quick-test"><div class="qt-n">' + arr[0] + '</div><div class="qt-v">' + arr[1] + '</div></div>'; };
      return '<div class="quick-row"><div class="qr-u"><b>' + u.no + '</b><span>' + u.title + '</span></div><div class="quick-tests">' +
        cell(['CHECK UP 1–4', u.checkup.map(quickKey).join(' ')]) +
        cell(['CHECK 1–8', u.check.map(quickKey).join(' ')]) +
        cell(['TRAIN 1–8', u.train1.concat(u.train2).map(quickKey).join(' ')]) +
        cell(['MINI 1–5', u.mini.map(quickKey).join(' ')]) +
        cell(['29번 1–2', u.exam29.map(quickKey).join(' ')]) +
        '</div></div>';
    }).join('');
    return pHead('QUICK ANSWERS', 'MY GRAMMAR · 정답 및 해설') +
      /* p.18 */
      '<h2 class="p-title" style="margin-top:.4cqw">빠른 정답 한눈에</h2>' +
      '<p class="p-sub">선택형은 번호, 빈칸형은 핵심 단어. 해설은 각 단원 정답 및 해설 쪽을 보세요.</p>' +
      '<div class="quick-grid">' + rows + '</div>' +
      '<div class="toc-note" style="margin-top:1.2cqw"><b>BLANK TEST</b> 모범 답안은 각 단원 정답 및 해설 02쪽에 있습니다. 채점 후 틀린 문항은 본문 FRAME 1쪽 비교표로 돌아가 확인하세요.</div>';
  }

  function ansBackHTML() {
    return '<div class="back-cover">' +
      '<div class="bc-brand">' + ico('bookOpen', 22) + 'RAINBOW CLASS BOOKS</div>' +
      '<div class="bc-rule"></div>' +
      '<div class="bc-title">My Grammar<br>정답 및 해설</div>' +
      '<span class="bc-badge">Level 3 · 심화 · 별지 답지</span>' +
      '<ul class="bc-series">' +
      '<li><b>본문과 분리</b><span>정답과 해설은 본문과 완전히 분리된 별지 책자입니다. 상단 <b>본문으로 돌아가기</b> 버튼으로 언제든 본문으로 돌아갑니다.</span></li>' +
      '<li><b>수록 내용</b><span>UNIT 01~07 CHECK UP · CHECK · TRAIN · MINI TEST · 29번 맛보기 정답과 오답 이유 해설, BLANK TEST 모범 답안, 빠른 정답</span></li>' +
      '</ul>' +
      '<div class="bc-actions"><button type="button" class="bc-btn solid" data-bc-open="main">' + ico('bookOpen', 15) + '본문으로 돌아가기</button><button type="button" class="bc-btn" data-ans-goto="1">' + ico('file', 15) + '답지 표지로</button></div>' +
      '<div class="bc-foot">Rainbow Class Books · My Grammar Series · 2022 개정 교육과정</div>' +
      '</div>';
  }

  /* ============================================================
   * 페이지 렌더링
   * ============================================================ */
  function footFor(p) {
    if (p.kind === 'cover' || p.kind === 'back' || p.kind === 'anscover' || p.kind === 'ansback') return '';
    var l = p.book === 'ans' ? 'MY GRAMMAR · 정답 및 해설' : 'MY GRAMMAR · LEVEL 3 · 심화';
    var r = (p.book === 'ans' ? '정답 p. ' : 'p. ') + p.num;
    return '<div class="page-num-footer"><span>' + l + '</span><span>' + r + '</span></div>';
  }

  function renderPage(p, posClass) {
    var z = p.zoom && p.zoom !== 1 ? (' style="zoom:' + p.zoom + '"') : '';
    return '<div class="page-slot ' + (posClass || 'center') + '">' +
      '<article class="page ' + (p.cls || '') + '" data-page-id="' + p.id + '" data-page-num="' + p.num + '" aria-label="' + esc(p.label) + '">' +
      '<div class="page-inner"' + z + '>' + p.html + '</div>' + footFor(p) +
      '</article></div>';
  }

  function buildSpreads(pages) {
    var vs = [], i = 0;
    while (i < pages.length) {
      if (pages[i].cls && pages[i].cls.indexOf('is-') === 0) { vs.push({ pages: [i] }); i++; continue; }
      if (i + 1 < pages.length && !(pages[i + 1].cls && pages[i + 1].cls.indexOf('is-') === 0)) {
        vs.push({ pages: [i, i + 1] }); i += 2;
      } else { vs.push({ pages: [i] }); i++; }
    }
    return vs;
  }

  function rebuildViews(keepPage) {
    state.views = state.mode === 'spread' ? buildSpreads(state.pages) : state.pages.map(function (p, i) { return { pages: [i] }; });
    if (keepPage != null) {
      state.idx = viewIndexForPage(keepPage);
    }
    state.idx = Math.max(0, Math.min(state.views.length - 1, state.idx));
  }
  function viewIndexForPage(pageIndex) {
    for (var i = 0; i < state.views.length; i++) {
      if (state.views[i].pages.indexOf(pageIndex) !== -1) return i;
    }
    return 0;
  }
  function currentPageIndex() {
    var v = state.views[state.idx];
    return v ? v.pages[0] : 0;
  }

  function fitPage(count) {
    var stage = els.stage, bv = els.bookView;
    if (!stage || !bv) return;
    var mobile = window.innerWidth < 760;
    var pad = mobile ? 8 : 14;
    var aw = Math.max(120, stage.clientWidth - pad * 2);
    var ah = Math.max(160, stage.clientHeight - pad * 2);
    var pw;
    if (mobile && state.zoom && count === 1) {
      pw = Math.max(680, Math.round(aw * 1.85));
      stage.classList.add('is-zoom');
    } else {
      stage.classList.remove('is-zoom');
      if (count === 2) pw = Math.min(ah * 0.75, aw / 2);
      else pw = Math.min(ah * 0.75, aw);
    }
    var ph = pw / 0.75;
    bv.style.setProperty('--pw', Math.floor(pw) + 'px');
    bv.style.setProperty('--ph', Math.floor(ph) + 'px');
    if (mobile && state.zoom) {
      els.zoomBtn.classList.add('active');
      els.zoomBtn.querySelector('.tb-label-full').textContent = '맞춤';
      els.zoomBtn.querySelector('.tb-label-short').textContent = '맞춤';
    }
  }

  function toggleZoom() {
    state.zoom = !state.zoom;
    if (!state.zoom) {
      els.zoomBtn.classList.remove('active');
      els.zoomBtn.querySelector('.tb-label-full').textContent = '확대';
      els.zoomBtn.querySelector('.tb-label-short').textContent = '확대';
    }
    fitPage(state.views[state.idx].pages.length);
    els.stage.scrollTo(0, 0);
  }

  function renderView(anim) {
    var v = state.views[state.idx];
    if (!v) return;
    var count = v.pages.length;
    var html = v.pages.map(function (pi, k) {
      var pos = count === 2 ? (k === 0 ? 'left' : 'right') : 'center';
      return renderPage(state.pages[pi], pos);
    }).join('');
    els.bookView.className = 'book-view' + (count === 2 ? ' is-spread' : '');
    els.bookView.innerHTML = html;
    fitPage(count);
    restorePageState();
    if (anim) {
      els.bookView.classList.remove('anim-next', 'anim-prev');
      void els.bookView.offsetWidth;
      els.bookView.classList.add(anim === 'prev' ? 'anim-prev' : 'anim-next');
      setTimeout(function () { if (els.bookView) els.bookView.classList.remove('anim-next', 'anim-prev'); }, 420);
    }
    updateBars();
    updateTocActive();
    updateToolbarForBook();
    if (state.zoom && window.innerWidth < 760) els.stage.scrollTo(0, 0);
  }

  function restorePageState() {
    var cards = els.bookView.querySelectorAll('.q[data-qid]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var qid = card.getAttribute('data-qid');
      var info = QMAP[qid];
      if (!info) continue;
      var q = info.q;
      var val = answers[qid];
      if (q.t === 'c') {
        if (val && typeof val.sel === 'number') {
          var btn = card.querySelector('.opt[data-opt="' + val.sel + '"]');
          if (btn) btn.classList.add('selected');
        }
      } else {
        var field = card.querySelector('textarea, input');
        if (field && val && typeof val.text === 'string') field.value = val.text;
      }
    }
    // 공개 상태 복원
    var pageEl = els.bookView.querySelector('.page');
    if (pageEl) {
      var pid = pageEl.getAttribute('data-page-id');
      if (revealed[pid]) applyGrade(pageEl, pid, true);
    }
  }

  function updateBars() {
    var v = state.views[state.idx];
    if (!v) return;
    var nums = v.pages.map(function (pi) { return state.pages[pi].num; });
    var total = state.pages.length;
    var label;
    if (nums.length === 2) label = 'p. ' + nums[0] + '–' + nums[1] + ' / ' + total;
    else label = 'p. ' + nums[0] + ' / ' + total;
    if (state.book === 'ans') label = '답지 ' + label;
    els.bbPage.innerHTML = '<b>' + (nums.length === 2 ? 'p. ' + nums[0] + '–' + nums[1] : 'p. ' + nums[0]) + '</b> / ' + total;
    var pct = ((nums[nums.length - 1]) / total) * 100;
    els.bbFill.style.width = Math.max(2, Math.min(100, pct)) + '%';
    els.prevBtn.disabled = state.idx <= 0;
    els.nextBtn.disabled = state.idx >= state.views.length - 1;
    els.jumpInput.max = String(total);
    els.jumpInput.value = String(nums[0]);
  }

  function updateToolbarForBook() {
    var isAns = state.book === 'ans';
    els.reader.classList.toggle('is-ans', isAns);
    els.tbTitle.textContent = isAns ? 'My Grammar — 정답 및 해설' : 'My Grammar — Level 3 · 심화';
    els.tbSub.textContent = isAns ? '별지 답지 · ' + state.pages.length + '쪽' : '본문 · ' + state.pages.length + '쪽';
    els.ansBtn.innerHTML = ico(isAns ? 'book' : 'file', 15) + '<span class="tb-label-full">' + (isAns ? '본문으로 돌아가기' : '별지 답지') + '</span><span class="tb-label-short">' + (isAns ? '본문' : '답지') + '</span>';
    els.ansBtn.classList.toggle('is-back', isAns);
    els.modeBtn.innerHTML = ico(state.mode === 'spread' ? 'single' : 'columns', 15) + '<span class="tb-label-full">' + (state.mode === 'spread' ? '1면 보기' : '2면 보기') + '</span><span class="tb-label-short">' + (state.mode === 'spread' ? '1면' : '2면') + '</span>';
    els.reader.classList.toggle('show-toc', !!state.toc);
    els.tocBtn.classList.toggle('active', !!state.toc);
  }

  /* ============================================================
   * 채점
   * ============================================================ */
  function applyGrade(pageEl, pid, show) {
    var cards = pageEl.querySelectorAll('.q[data-qid]');
    var total = 0, correct = 0, isBlankPage = false;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var qid = card.getAttribute('data-qid');
      var info = QMAP[qid];
      if (!info) continue;
      var q = info.q;
      card.classList.add('graded');
      if (q.t === 'b') {
        isBlankPage = true;
        card.classList.remove('is-right', 'is-wrong');
        card.classList.add('is-blank');
        continue;
      }
      total++;
      var val = answers[qid];
      if (q.t === 'c') {
        var btns = card.querySelectorAll('.opt');
        for (var j = 0; j < btns.length; j++) btns[j].classList.remove('correct', 'wrong');
        var ansBtn = card.querySelector('.opt[data-opt="' + q.ans + '"]');
        if (ansBtn) ansBtn.classList.add('correct');
        var sel = val && typeof val.sel === 'number' ? val.sel : -1;
        if (sel >= 0 && sel !== q.ans) {
          var wrongBtn = card.querySelector('.opt[data-opt="' + sel + '"]');
          if (wrongBtn) wrongBtn.classList.add('wrong');
        }
        if (sel === q.ans) { correct++; card.classList.add('is-right'); card.classList.remove('is-wrong'); }
        else { card.classList.add('is-wrong'); card.classList.remove('is-right'); }
      } else {
        var field = card.querySelector('.q-input');
        var v = val && typeof val.text === 'string' ? val.text : '';
        var ok = false;
        for (var k = 0; k < q.accept.length; k++) { if (norm(v) === norm(q.accept[k])) { ok = true; break; } }
        if (field) { field.classList.toggle('ok', ok); field.classList.toggle('bad', v.trim() !== '' && !ok); }
        if (ok) { correct++; card.classList.add('is-right'); card.classList.remove('is-wrong'); }
        else { card.classList.add('is-wrong'); card.classList.remove('is-right'); }
      }
    }
    var res = els.bookView.querySelector('.checkbar-res[data-res="' + pid + '"]');
    var btn = els.bookView.querySelector('.checkbar-btn[data-check="' + pid + '"] .cb-t');
    if (res) {
      if (isBlankPage && total === 0) {
        res.innerHTML = show ? '<span class="ok">모범 답안을 열었습니다</span> — 스스로 비교해 보세요' : '';
      } else {
        res.innerHTML = '<span class="' + (correct === total ? 'ok' : 'bad') + '">' + correct + ' / ' + total + '</span> 정답';
      }
    }
    if (btn) btn.textContent = isBlankPage ? (show ? '모범 답안 숨기기' : '모범 답안 확인') : (show ? '답 숨기기' : '이 페이지 답 확인');
  }

  function ungrade(pageEl, pid) {
    var cards = pageEl.querySelectorAll('.q[data-qid]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      card.classList.remove('graded', 'is-right', 'is-wrong', 'is-blank');
      var btns = card.querySelectorAll('.opt');
      for (var j = 0; j < btns.length; j++) btns[j].classList.remove('correct', 'wrong');
      var field = card.querySelector('.q-input');
      if (field) field.classList.remove('ok', 'bad');
    }
    var res = els.bookView.querySelector('.checkbar-res[data-res="' + pid + '"]');
    if (res) res.innerHTML = '';
    var btn = els.bookView.querySelector('.checkbar-btn[data-check="' + pid + '"]');
    if (btn) {
      var info = btn.closest('.page-inner');
      var isBlank = btn.getAttribute('data-blank') === '1';
      btn.querySelector('.cb-t').textContent = '이 페이지 답 확인';
    }
  }

  /* ============================================================
   * 목차 패널
   * ============================================================ */
  function renderTocPanel() {
    var h = '';
    if (state.book === 'main') {
      h += '<div class="toc-sec">본문 · UNIT</div><div class="toc-list">';
      h += '<button type="button" class="toc-item" data-goto="1"><span class="toc-no">표지</span><span class="toc-tt">표지</span><span class="toc-pg">p.1</span></button>';
      h += '<button type="button" class="toc-item" data-goto="3"><span class="toc-no">안내</span><span class="toc-tt">교재 활용 안내</span><span class="toc-pg">p.3</span></button>';
      h += '<button type="button" class="toc-item" data-goto="4"><span class="toc-no">목차</span><span class="toc-tt">목차</span><span class="toc-pg">p.4</span></button>';
      UNITS.forEach(function (u, i) {
        var pg = 6 + i * 6;
        h += '<button type="button" class="toc-item" data-goto="' + pg + '"><span class="toc-no">UNIT ' + u.no + '</span><span class="toc-tt">' + u.title + '<small>' + u.sub + '</small></span><span class="toc-pg">p.' + pg + '</span></button>';
      });
      h += '</div><div class="toc-sec">부록</div><div class="toc-list">';
      APPENDIX.forEach(function (a, i) {
        h += '<button type="button" class="toc-item" data-goto="' + (48 + i) + '"><span class="toc-no">' + a.label + '</span><span class="toc-tt">' + a.title + '</span><span class="toc-pg">p.' + (48 + i) + '</span></button>';
      });
      h += '</div><div class="toc-sec">별지 답지</div><div class="toc-list">';
      h += '<button type="button" class="toc-item toc-ans-btn" data-ans-goto="1"><span class="toc-no">답지</span><span class="toc-tt">정답 및 해설 (분리 책자)<small>상단 별지 답지 버튼으로도 이동</small></span><span class="toc-pg">A1</span></button>';
      h += '</div>';
    } else {
      h += '<div class="toc-sec">별지 답지 · 정답 및 해설</div><div class="toc-list">';
      h += '<button type="button" class="toc-item" data-ans-goto="1"><span class="toc-no">표지</span><span class="toc-tt">정답 및 해설 표지</span><span class="toc-pg">A1</span></button>';
      h += '<button type="button" class="toc-item" data-ans-goto="2"><span class="toc-no">안내</span><span class="toc-tt">활용 안내</span><span class="toc-pg">A2</span></button>';
      h += '<button type="button" class="toc-item" data-ans-goto="3"><span class="toc-no">안내</span><span class="toc-tt">문항 코드와 단원별 구성</span><span class="toc-pg">A3</span></button>';
      UNITS.forEach(function (u, i) {
        var pg = 4 + i * 2;
        h += '<button type="button" class="toc-item" data-ans-goto="' + pg + '"><span class="toc-no">UNIT ' + u.no + '</span><span class="toc-tt">' + u.title + '<small>정답 및 해설</small></span><span class="toc-pg">A' + pg + '</span></button>';
      });
      h += '<button type="button" class="toc-item" data-ans-goto="18"><span class="toc-no">빠른</span><span class="toc-tt">빠른 정답 한눈에</span><span class="toc-pg">A18</span></button>';
      h += '</div><div class="toc-sec">본문</div><div class="toc-list">';
      h += '<button type="button" class="toc-item" data-goto="1"><span class="toc-no">본문</span><span class="toc-tt">My Grammar 본문으로 돌아가기</span><span class="toc-pg">p.1</span></button>';
      h += '</div>';
    }
    els.tocBody.innerHTML = h;
  }

  function updateTocActive() {
    var cur = currentPageIndex();
    var page = state.pages[cur];
    var items = els.tocBody.querySelectorAll('.toc-item');
    for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (state.book === 'main') {
        var g = parseInt(it.getAttribute('data-goto') || '0', 10);
        if (!g) continue;
        if (it.classList.contains('toc-ans-btn')) continue;
        if (g === 1 && cur === 0) { it.classList.add('active'); break; }
        if (g === 3 && page && page.kind === 'howto') { it.classList.add('active'); break; }
        if (g === 4 && page && page.kind === 'toc') { it.classList.add('active'); break; }
        if (page && page.unit && page.unit._pageStart === g) { it.classList.add('active'); break; }
        if (page && page.kind === 'appendix') {
          var ai = APPENDIX.findIndex(function (a) { return a.id === page.id; });
          if (ai !== -1 && 48 + ai === g) { it.classList.add('active'); break; }
        }
      } else {
        var ag = parseInt(it.getAttribute('data-ans-goto') || '0', 10);
        if (!ag) continue;
        var pgNum = page ? page.num : 1;
        if (ag === 1 && pgNum === 1) { it.classList.add('active'); break; }
        if (ag === 2 && pgNum === 2) { it.classList.add('active'); break; }
        if (ag === 3 && pgNum === 3) { it.classList.add('active'); break; }
        if (ag === 18 && page && page.kind === 'ansquick') { it.classList.add('active'); break; }
        if (page && page.unit && ag === page.unit._ansPageA) { it.classList.add('active'); break; }
        if (page && page.unit && ag === page.unit._ansPageA + 1) { it.classList.add('active'); break; }
      }
    }
  }

  /* ============================================================
   * 책 전환 · 내비게이션
   * ============================================================ */
  function loadBook(bookName, keepPage) {
    state.book = bookName;
    state.pages = bookName === 'main' ? buildMainPages() : buildAnsPages();
    state.idx = 0;
    rebuildViews(keepPage);
    renderTocPanel();
    renderPrint(bookName);
    renderView(false);
  }

  function showShelf() {
    state.view = 'shelf';
    els.reader.classList.add('hidden');
    els.shelf.classList.remove('hidden');
    window.scrollTo(0, 0);
    document.title = 'Rainbow Class Books — My Grammar Level 3 · 심화';
  }

  function showReader(bookName, pageIdx) {
    state.view = 'reader';
    els.shelf.classList.add('hidden');
    els.reader.classList.remove('hidden');
    if (!state.pages.length) {
      loadBook(bookName, pageIdx != null ? pageIdx : 0);
    } else if (bookName === 'main' && state.book === 'ans' && pageIdx == null) {
      loadBook('main', state.returnPage);
    } else if (bookName === 'ans' && state.book === 'main') {
      state.returnPage = currentPageIndex();
      loadBook('ans', pageIdx != null ? pageIdx : 0);
    } else if (state.book !== bookName) {
      loadBook(bookName, pageIdx != null ? pageIdx : 0);
    } else if (pageIdx != null) {
      gotoGlobalPage(pageIdx + 1);
    } else {
      renderView(false);
    }
    if (window.innerWidth < 760) { state.toc = false; els.reader.classList.remove('show-toc'); els.tocBtn.classList.remove('active'); fitPage(state.views[state.idx].pages.length); }
  }

  function gotoGlobalPage(n1) {
    var idx = Math.max(0, Math.min(state.pages.length - 1, n1 - 1));
    state.idx = viewIndexForPage(idx);
    renderView(true);
    if (window.innerWidth < 760 && state.toc) {
      state.toc = false; els.reader.classList.remove('show-toc'); els.tocBtn.classList.remove('active');
      fitPage(state.views[state.idx].pages.length);
      els.stage.scrollTo(0, 0);
    }
  }

  function next() {
    if (state.idx < state.views.length - 1) { state.idx++; renderView('next'); }
  }
  function prev() {
    if (state.idx > 0) { state.idx--; renderView('prev'); }
  }

  function toggleMode() {
    var curPage = currentPageIndex();
    state.mode = state.mode === 'spread' ? 'single' : 'spread';
    rebuildViews(curPage);
    renderView(true);
  }

  function toggleToc(force) {
    state.toc = force != null ? force : !state.toc;
    els.reader.classList.toggle('show-toc', state.toc);
    els.tocBtn.classList.toggle('active', state.toc);
    setTimeout(function () { fitPage(state.views[state.idx].pages.length); }, 300);
  }

  /* ============================================================
   * 인쇄용 전체 페이지
   * ============================================================ */
  function renderPrint(bookName) {
    var pages = state.pages;
    els.printBook.innerHTML = pages.map(function (p) { return renderPage(p, 'center'); }).join('').replace(/ loading="lazy"/g, '');
  }

  /* ============================================================
   * 초기화 · 이벤트
   * ============================================================ */
  function bind() {
    // 책장
    document.getElementById('openBook').addEventListener('click', function () { showReader('main', 0); });
    document.getElementById('openAns').addEventListener('click', function () { showReader('ans', 0); });
    var sc = document.getElementById('shelfCover');
    if (sc) sc.addEventListener('click', function () { showReader('main', 0); });

    // 툴바
    els.homeBtn.addEventListener('click', showShelf);
    els.tocBtn.addEventListener('click', function () { toggleToc(); });
    els.modeBtn.addEventListener('click', toggleMode);
    els.ansBtn.addEventListener('click', function () {
      if (state.book === 'ans') showReader('main'); else showReader('ans', 0);
    });
    els.zoomBtn.addEventListener('click', toggleZoom);
    els.printBtn.addEventListener('click', function () { renderPrint(state.book); window.print(); });

    // 하단 바
    els.prevBtn.addEventListener('click', prev);
    els.nextBtn.addEventListener('click', next);
    els.jumpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = parseInt(els.jumpInput.value, 10);
      if (!isNaN(n)) gotoGlobalPage(n);
    });

    // 목차 패널
    els.tocBody.addEventListener('click', function (e) {
      var item = e.target.closest('.toc-item, [data-goto], [data-ans-goto]');
      if (!item) return;
      if (item.hasAttribute('data-ans-goto')) {
        var ap = parseInt(item.getAttribute('data-ans-goto'), 10);
        if (state.book === 'ans') gotoGlobalPage(ap); else showReader('ans', ap - 1);
        return;
      }
      var g = parseInt(item.getAttribute('data-goto'), 10);
      if (!g) return;
      if (state.book !== 'main') { showReader('main', g - 1); return; }
      gotoGlobalPage(g);
    });
    els.tocClose.addEventListener('click', function () { toggleToc(false); });

    // 책 영역 클릭 (선택지 · 답 확인 · 페이지 내 링크)
    els.stage.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt');
      if (opt) {
        var card = opt.closest('.q');
        var qid = card.getAttribute('data-qid');
        var info = QMAP[qid];
        if (!info || info.q.t !== 'c') return;
        var sel = parseInt(opt.getAttribute('data-opt'), 10);
        answers[qid] = { sel: sel };
        persist();
        var sibs = card.querySelectorAll('.opt');
        for (var i = 0; i < sibs.length; i++) sibs[i].classList.remove('selected');
        opt.classList.add('selected');
        var pageEl = opt.closest('.page');
        var pid = pageEl.getAttribute('data-page-id');
        if (revealed[pid]) applyGrade(pageEl, pid, true);
        return;
      }
      var cb = e.target.closest('.checkbar-btn');
      if (cb) {
        var pageEl2 = cb.closest('.page');
        var pid2 = pageEl2.getAttribute('data-page-id');
        var show = !revealed[pid2];
        if (show) { revealed[pid2] = true; applyGrade(pageEl2, pid2, true); }
        else {
          delete revealed[pid2];
          ungrade(pageEl2, pid2);
          var blankBtn = cb.closest('.checkbar').querySelector('.checkbar-btn .cb-t');
          var isBlank = pageEl2.getAttribute('data-page-id').indexOf('rebuild2') !== -1;
          if (blankBtn) blankBtn.textContent = isBlank ? '모범 답안 확인' : '이 페이지 답 확인';
        }
        return;
      }
      var gotoEl = e.target.closest('[data-goto]');
      if (gotoEl) { gotoGlobalPage(parseInt(gotoEl.getAttribute('data-goto'), 10)); return; }
      var ansEl = e.target.closest('[data-ans-goto]');
      if (ansEl) { var ap2 = parseInt(ansEl.getAttribute('data-ans-goto'), 10); if (state.book === 'ans') gotoGlobalPage(ap2); else showReader('ans', ap2 - 1); return; }
      var bcOpen = e.target.closest('[data-bc-open]');
      if (bcOpen) { var tgt = bcOpen.getAttribute('data-bc-open'); if (tgt === 'main') { showReader('main', 0); } else { showReader('ans', 0); } return; }
      var bcToc = e.target.closest('[data-bc-toc]');
      if (bcToc) { toggleToc(true); return; }
      var tocRow = e.target.closest('.toc-row');
      if (tocRow) {
        if (tocRow.hasAttribute('data-ans-goto')) { var p1 = parseInt(tocRow.getAttribute('data-ans-goto'), 10); showReader('ans', p1 - 1); return; }
        var p = parseInt(tocRow.getAttribute('data-goto'), 10);
        if (p) gotoGlobalPage(p);
      }
    });

    // 입력 저장
    els.stage.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('.q-input, .blank-input')) {
        var qid = t.getAttribute('data-qid');
        if (!qid) return;
        answers[qid] = { text: t.value };
        persist();
      }
    });

    // 키보드
    document.addEventListener('keydown', function (e) {
      if (state.view !== 'reader') return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === 'Home') { e.preventDefault(); gotoGlobalPage(1); }
      else if (e.key === 'End') { e.preventDefault(); gotoGlobalPage(state.pages.length); }
      else if (e.key === 'Escape' && state.toc) { toggleToc(false); }
    });

    // 스와이프
    var tx = 0, ty = 0, tracking = false;
    els.stage.addEventListener('touchstart', function (e) {
      if (state.zoom || e.touches.length !== 1) return;
      var t = e.target;
      if (t.closest('input, textarea')) return;
      tracking = true; tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    els.stage.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - tx, dy = t.clientY - ty;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) next(); else prev();
      }
    }, { passive: true });

    // 리사이즈
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (state.view !== 'reader') return;
        fitPage(state.views[state.idx].pages.length);
      }, 120);
    });
    window.addEventListener('beforeprint', function () { renderPrint(state.book); });
  }

  function init() {
    els.shelf = document.getElementById('shelf');
    els.reader = document.getElementById('reader');
    els.stage = document.getElementById('stage');
    els.bookView = document.getElementById('bookView');
    els.tocBody = document.getElementById('tocBody');
    els.tocClose = document.getElementById('tocClose');
    els.tocBtn = document.getElementById('tocBtn');
    els.modeBtn = document.getElementById('modeBtn');
    els.ansBtn = document.getElementById('ansBtn');
    els.printBtn = document.getElementById('printBtn');
    els.homeBtn = document.getElementById('homeBtn');
    els.prevBtn = document.getElementById('prevBtn');
    els.nextBtn = document.getElementById('nextBtn');
    els.bbPage = document.getElementById('bbPage');
    els.bbFill = document.getElementById('bbFill');
    els.jumpForm = document.getElementById('jumpForm');
    els.jumpInput = document.getElementById('jumpInput');
    els.printBook = document.getElementById('printBook');
    els.tbTitle = document.getElementById('tbTitle');
    els.tbSub = document.getElementById('tbSub');
    els.zoomBtn = document.getElementById('zoomBtn');

    // 책장 표지
    var sc = document.getElementById('shelfCover');
    if (sc) {
      sc.innerHTML = '<div class="cover-art" role="img" aria-label="My Grammar Level 3 심화 표지">' +
        '<div class="cv-inner">' +
        '<div class="cv-top"><span>RAINBOW CLASS</span><span class="cv-series-ko">SERIES 03</span></div>' +
        '<div class="cv-title-wrap"><div class="cv-kicker">RAINBOW CLASS SELF TEXTBOOK</div><div class="cv-title">My Grammar</div>' +
        '<div class="cv-badge-row"><span class="cv-badge">Level 3 · 심화</span><span class="cv-badge light">예비고1</span></div>' +
        '<div class="cv-sub">중학 문법 총완성<br>고1 모의고사 29번 어법 대비</div></div>' +
        '<div class="cv-bottom"><div class="cv-loop">FRAME · CHECK · TRAIN · REBUILD</div>' +
        '<div class="cv-foot"><span class="cv-curriculum">2022 개정 교육과정 · 중3~예비고1</span><span class="cv-answer-tag">정답 및 해설 별지 포함</span></div></div>' +
        '</div></div>';
    }

    bind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
