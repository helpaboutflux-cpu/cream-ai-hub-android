/* Rainbow Class — 핵심 데이터 카탈로그
 * 과목, 교재 카드 유형, 기본 교재 목록. 단원 콘텐츠는 units-*.js에서 RC.UNITS에 등록한다.
 */
(function () {
  'use strict';
  var RC = (window.RC = window.RC || {});
  RC.UNITS = RC.UNITS || {};

  /* 단원 등록 헬퍼: compact 정의를 정규화하여 RC.UNITS에 넣는다. */
  RC.registerUnit = function (id, subject, title, def) {
    var unit = {
      id: id, subject: subject, title: title, short: def.short || title.replace(/^\d+\s*/, ''),
      overview: def.overview || '',
      concepts: (def.concepts || []).map(function (c) { return { tag: c[0], name: c[1], desc: c[2] }; }),
      lecture: def.lecture || { lead: '', sections: [], points: [], tip: '' },
      blanks: (def.blanks || []).map(function (b, i) {
        return { id: id + '-b' + (i + 1), before: b[0], after: b[1], answers: b[2], hint: b[3] || '' };
      }),
      facts: (def.facts || []).map(function (f, i) {
        var wrong = typeof f[4] === 'string' ? f[4].split(',').map(function (s) { return s.trim(); }) : (f[4] || []);
        var accept = f[5] ? (typeof f[5] === 'string' ? f[5].split(',').map(function (s) { return s.trim(); }) : f[5]) : [f[3]];
        return { id: id + '-f' + (i + 1), tag: f[0], def: f[1], text: f[2], key: f[3], wrong: wrong, accept: accept };
      }),
      questions: (def.questions || []).map(function (q, i) {
        return {
          id: id + '-q' + (i + 1), type: q.t, difficulty: q.d || 'core', tag: q.g || '',
          prompt: q.q, box: q.box || null, choices: q.choices || null, answerIndex: typeof q.a === 'number' ? q.a : null,
          accept: q.accept || null, cond: q.cond || null, keywords: q.k || null, model: q.model || '',
          hint: q.h || '', explanation: q.e || '', source: 'authored'
        };
      })
    };
    RC.UNITS[id] = unit;
    return unit;
  };

  RC.SUBJECTS = [
    { id: 'english', name: '영어', en: 'English', tagline: '문법·독해·어휘·영작·시험대비' },
    { id: 'math', name: '수학', en: 'Math', tagline: '개념·유형·완성·연산' },
    { id: 'history', name: '역사', en: 'History', tagline: '근현대사 흐름과 연표' },
    { id: 'social', name: '사회', en: 'Social', tagline: '정치·경제·국제 사회' },
    { id: 'science', name: '과학', en: 'Science', tagline: '운동·에너지·화학·날씨' }
  ];

  RC.subjectById = function (id) {
    for (var i = 0; i < RC.SUBJECTS.length; i++) if (RC.SUBJECTS[i].id === id) return RC.SUBJECTS[i];
    return RC.SUBJECTS[0];
  };

  /* 교재 만들기 화면에서 고르는 교재 유형(표지 템플릿) */
  RC.CARD_TYPES = {
    english: [
      { id: 'grammar', title: 'My Grammar', badge: 'Starter', badgeKind: 'pill', cover: 'curve-right', desc: '문법 체계를 단원별로 쌓는 기본 문법 교재' },
      { id: 'reading', title: 'My Reading', badge: 'Starter', badgeKind: 'pill', cover: 'curve-swoop', desc: '주제·요지·추론 독해 교재' },
      { id: 'voca', title: 'My VOCA', badge: 'Master', badgeKind: 'pill', cover: 'voca', desc: '혼동 어휘와 어원으로 어휘력을 넓히는 교재' },
      { id: 'writing', title: 'My Writing', badge: 'Starter', badgeKind: 'pill', cover: 'curve-arc', desc: '문장 교정과 영작으로 쓰기를 완성하는 교재' },
      { id: 'exam', title: 'My Exam', badge: '중3 2학기', badgeKind: 'grade', cover: 'curve-step', desc: '학기 범위를 실전처럼 정리하는 시험 교재' },
      { id: 'school', title: 'My School', badge: '중3 2학기', badgeKind: 'grade', cover: 'school-curve', subtitle: '- 학교 시험대비', mode: 'exam', desc: '학교 시험 범위를 묶어 모의평가·오답 분석까지 하는 시험대비 전용 교재' }
    ],
    math: [
      { id: 'concept', title: '개념 100', badgeKind: 'circle', cover: 'circle-arc', desc: '핵심 개념을 100% 정리하는 개념 교재' },
      { id: 'type', title: '유형 100', badgeKind: 'circle', cover: 'circle-grid', desc: '유형별 풀이 전략을 익히는 교재' },
      { id: 'complete', title: '완성 100', badgeKind: 'circle', cover: 'circle-graph', desc: '실전 난도로 마무리하는 완성 교재' },
      { id: 'calc', title: '연산 100', badgeKind: 'circle', cover: 'circle-rings', desc: '계산 정확도와 속도를 올리는 연산 교재' },
      { id: 'school', title: 'My school', badgeKind: 'circle', cover: 'school-circle', subtitle: '- 학교 시험대비', mode: 'exam', desc: '학교 시험 범위를 묶어 모의평가·오답 분석까지 하는 시험대비 전용 교재' }
    ]
  };
  RC.CARD_TYPES.history = RC.CARD_TYPES.math.map(function (c) { return c; });
  RC.CARD_TYPES.social = RC.CARD_TYPES.math;
  RC.CARD_TYPES.science = RC.CARD_TYPES.math;

  /* 2022 개정 고등학교 과목명 */
  RC.HS_SUBJECTS = { english: '공통영어1', math: '공통수학2', history: '한국사1', social: '통합사회1', science: '통합과학1' };
  RC.CURRICULA = [
    { id: 'all', name: '전체' },
    { id: 'hs', name: '고등학교 · 2022 개정' },
    { id: 'ms', name: '중학교' }
  ];
  RC.bookCurriculum = function (book) { return book && book.curriculum === 'hs' ? 'hs' : 'ms'; };

  RC.defaultBadge = function (subjectId, cardTypeId) {
    if (subjectId === 'english') {
      var t = RC.CARD_TYPES.english.filter(function (c) { return c.id === cardTypeId; })[0];
      return t ? t.badge || '' : '';
    }
    if (subjectId === 'math') return cardTypeId === 'school' ? '공통수학1' : '고1 공통수학';
    if (subjectId === 'history') return '중3 역사';
    if (subjectId === 'social') return '중3 사회';
    return '중3 과학';
  };

  /* ---------- 기본 교재(시드) ---------- */
  var T = function (o) { return o; };

  RC.TEXTBOOKS = [
    /* ---------------- 영어 ---------------- */
    T({ id: 'en-my-grammar', subject: 'english', title: 'My Grammar', badge: 'Starter', badgeKind: 'pill', cover: 'curve-right',
      level: '중2 · 중3', mode: 'regular', units: ['en-g1', 'en-g2'],
      desc: '관계대명사에서 관계부사까지, 두 문장을 하나로 잇는 영어 문장의 뼈대를 세우는 문법 기본 교재' }),
    T({ id: 'en-my-reading', subject: 'english', title: 'My Reading', badge: 'Starter', badgeKind: 'pill', cover: 'curve-swoop',
      level: '중2 · 중3', mode: 'regular', units: ['en-r1'],
      desc: '주제문과 요지를 빠르게 찾아내는 독해 기본 교재' }),
    T({ id: 'en-my-voca', subject: 'english', title: 'My VOCA', badge: 'Master', badgeKind: 'pill', cover: 'voca',
      level: '중3', mode: 'regular', units: ['en-v1'],
      desc: '시험에 자주 나오는 혼동 어휘를 뜻과 예문으로 구분하는 어휘 교재' }),
    T({ id: 'en-my-writing', subject: 'english', title: 'My Writing', badge: 'Starter', badgeKind: 'pill', cover: 'curve-arc',
      level: '중3', mode: 'regular', units: ['en-w1'],
      desc: '어색한 문장을 고치고 주제문을 완성하는 영작 교재' }),
    T({ id: 'en-my-exam', subject: 'english', title: 'My Exam', badge: '중3 2학기', badgeKind: 'grade', cover: 'curve-step',
      level: '중3 2학기', mode: 'regular', units: ['en-e1'],
      desc: '중3 2학기 기말 범위를 실전 흐름으로 정리하는 시험 교재' }),
    T({ id: 'en-my-school', subject: 'english', title: 'My School', badge: '중3 2학기', badgeKind: 'grade', cover: 'school-curve',
      subtitle: '- 학교 시험대비', level: '중3 2학기', mode: 'exam', units: ['en-g1', 'en-e1'],
      examName: '중3 2학기 영어 기말고사', desc: '학교 시험 범위 단원을 묶어 실전 모의평가와 서술형·오답 분석까지 준비하는 시험대비 교재' }),

    /* ---------------- 수학 ---------------- */
    T({ id: 'math-concept-100', subject: 'math', title: '개념 100', badge: '고1 공통수학', badgeKind: 'circle', cover: 'circle-arc',
      level: '고1 공통수학', mode: 'regular', units: ['ma-c1', 'ma-c2'],
      desc: '다항식의 연산과 나머지정리를 개념부터 차근차근 정리하는 개념 교재' }),
    T({ id: 'math-type-100', subject: 'math', title: '유형 100', badge: '고1 공통수학', badgeKind: 'circle', cover: 'circle-grid',
      level: '고1 공통수학', mode: 'regular', units: ['ma-t1'],
      desc: '이차방정식의 풀이 유형을 판별식과 근과 계수의 관계로 익히는 유형 교재' }),
    T({ id: 'math-complete-100', subject: 'math', title: '완성 100', badge: '고1 공통수학', badgeKind: 'circle', cover: 'circle-graph',
      level: '고1 공통수학', mode: 'regular', units: ['ma-f1'],
      desc: '직선의 방정식을 실전 난도로 마무리하는 완성 교재' }),
    T({ id: 'math-calc-100', subject: 'math', title: '연산 100', badge: '고1 공통수학', badgeKind: 'circle', cover: 'circle-rings',
      level: '고1 공통수학', mode: 'regular', units: ['ma-a1'],
      desc: '지수법칙 계산을 빠르고 정확하게 만드는 연산 교재' }),
    T({ id: 'math-school', subject: 'math', title: 'My school', badge: '공통수학1', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '고1 공통수학1', mode: 'exam', units: ['ma-c1', 'ma-c2', 'ma-t1'],
      examName: '고1 공통수학1 2학기 기말고사', desc: '공통수학1 시험 범위를 묶어 모의평가와 서술형·오답 분석으로 대비하는 시험대비 교재' }),

    /* ---------------- 역사 ---------------- */
    T({ id: 'history-concept-100', subject: 'history', title: '개념 100', badge: '중3 역사', badgeKind: 'circle', cover: 'circle-arc',
      level: '중3 역사', mode: 'regular', units: ['hi-c1'],
      desc: '근대 국가 수립 운동의 흐름을 개념 중심으로 정리하는 역사 교재' }),
    T({ id: 'history-type-100', subject: 'history', title: '유형 100', badge: '중3 역사', badgeKind: 'circle', cover: 'circle-grid',
      level: '중3 역사', mode: 'regular', units: ['hi-t1'],
      desc: '일제 강점기의 저항과 사회 변화를 자료 유형으로 익히는 교재' }),
    T({ id: 'history-complete-100', subject: 'history', title: '완성 100', badge: '중3 역사', badgeKind: 'circle', cover: 'circle-graph',
      level: '중3 역사', mode: 'regular', units: ['hi-f1'],
      desc: '광복과 대한민국 정부 수립을 실전 문제로 마무리하는 교재' }),
    T({ id: 'history-calc-100', subject: 'history', title: '연산 100', badge: '중3 역사', badgeKind: 'circle', cover: 'circle-rings',
      level: '중3 역사', mode: 'regular', units: ['hi-a1'],
      desc: '연표와 핵심 연도를 계산하며 시대 순서를 굳히는 연표 교재' }),
    T({ id: 'history-school', subject: 'history', title: 'My school', badge: '중3 역사', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '중3 역사', mode: 'exam', units: ['hi-c1', 'hi-t1'],
      examName: '중3 역사 2학기 기말고사', desc: '근대 국가 수립 운동부터 일제 강점기까지 학교 시험 범위로 묶은 시험대비 교재' }),

    /* ---------------- 사회 ---------------- */
    T({ id: 'social-concept-100', subject: 'social', title: '개념 100', badge: '중3 사회', badgeKind: 'circle', cover: 'circle-arc',
      level: '중3 사회', mode: 'regular', units: ['so-c1'],
      desc: '헌법의 기본 원리와 기본권을 개념 중심으로 정리하는 사회 교재' }),
    T({ id: 'social-type-100', subject: 'social', title: '유형 100', badge: '중3 사회', badgeKind: 'circle', cover: 'circle-grid',
      level: '중3 사회', mode: 'regular', units: ['so-t1'],
      desc: '경제 생활과 시장의 원리를 사례 유형으로 익히는 교재' }),
    T({ id: 'social-complete-100', subject: 'social', title: '완성 100', badge: '중3 사회', badgeKind: 'circle', cover: 'circle-graph',
      level: '중3 사회', mode: 'regular', units: ['so-f1'],
      desc: '국제 사회와 평화 문제를 실전 문제로 마무리하는 교재' }),
    T({ id: 'social-calc-100', subject: 'social', title: '연산 100', badge: '중3 사회', badgeKind: 'circle', cover: 'circle-rings',
      level: '중3 사회', mode: 'regular', units: ['so-a1'],
      desc: '물가·실업률·환율 같은 경제 지표를 계산하며 익히는 교재' }),
    T({ id: 'social-school', subject: 'social', title: 'My school', badge: '중3 사회', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '중3 사회', mode: 'exam', units: ['so-c1', 'so-t1'],
      examName: '중3 사회 2학기 기말고사', desc: '헌법과 기본권, 경제 생활과 시장을 학교 시험 범위로 묶은 시험대비 교재' }),

    /* ---------------- 과학 ---------------- */
    T({ id: 'science-concept-100', subject: 'science', title: '개념 100', badge: '중3 과학', badgeKind: 'circle', cover: 'circle-arc',
      level: '중3 과학', mode: 'regular', units: ['sc-c1'],
      desc: '운동과 에너지의 핵심 개념을 정리하는 과학 교재' }),
    T({ id: 'science-type-100', subject: 'science', title: '유형 100', badge: '중3 과학', badgeKind: 'circle', cover: 'circle-grid',
      level: '중3 과학', mode: 'regular', units: ['sc-t1'],
      desc: '화학 반응의 규칙성을 문제 유형으로 익히는 교재' }),
    T({ id: 'science-complete-100', subject: 'science', title: '완성 100', badge: '중3 과학', badgeKind: 'circle', cover: 'circle-graph',
      level: '중3 과학', mode: 'regular', units: ['sc-f1'],
      desc: '기권과 날씨 단원을 실전 문제로 마무리하는 교재' }),
    T({ id: 'science-calc-100', subject: 'science', title: '연산 100', badge: '중3 과학', badgeKind: 'circle', cover: 'circle-rings',
      level: '중3 과학', mode: 'regular', units: ['sc-a1'],
      desc: '속력·일·농도 같은 과학 계산을 반복하는 연산 교재' }),
    T({ id: 'science-school', subject: 'science', title: 'My school', badge: '중3 과학', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '중3 과학', mode: 'exam', units: ['sc-c1', 'sc-t1'],
      examName: '중3 과학 2학기 기말고사', desc: '운동과 에너지, 화학 반응의 규칙성을 학교 시험 범위로 묶은 시험대비 교재' })
  ];

  /* ---------- 고등학교 · 2022 개정 교육과정 교재 (위 26권은 그대로 유지) ---------- */
  RC.HS_TEXTBOOKS = [
    /* ---------------- 영어 — 공통영어1 · 공통영어2 ---------------- */
    T({ id: 'hs-en-my-grammar', curriculum: 'hs', subject: 'english', title: 'My Grammar', badge: '고1 · 공통영어1', badgeKind: 'pill', cover: 'curve-right',
      level: '고1 · 공통영어1', mode: 'regular', units: ['en-h1', 'en-h2'],
      desc: '분사구문과 도치·가정법까지, 고등 영어 문장 구조를 체계적으로 세우는 2022 개정 공통영어 문법 교재' }),
    T({ id: 'hs-en-my-reading', curriculum: 'hs', subject: 'english', title: 'My Reading', badge: '고1 · 공통영어1', badgeKind: 'pill', cover: 'curve-swoop',
      level: '고1 · 공통영어1', mode: 'regular', units: ['en-h3'],
      desc: '설명문·논설문의 중심 내용과 추론을 훈련하는 고등 비문학 독해 교재' }),
    T({ id: 'hs-en-my-voca', curriculum: 'hs', subject: 'english', title: 'My VOCA', badge: '고1 · 공통영어2', badgeKind: 'pill', cover: 'voca',
      level: '고1 · 공통영어2', mode: 'regular', units: ['en-h4'],
      desc: '혼동 어휘와 접두·접미 파생어로 고등 필수 어휘를 넓히는 어휘 교재' }),
    T({ id: 'hs-en-my-writing', curriculum: 'hs', subject: 'english', title: 'My Writing', badge: '고1 · 공통영어2', badgeKind: 'pill', cover: 'curve-arc',
      level: '고1 · 공통영어2', mode: 'regular', units: ['en-h5'],
      desc: '수능·내신 서술형 영작의 문장 전환과 조건 영작을 익히는 고등 영작 교재' }),
    T({ id: 'hs-en-my-exam', curriculum: 'hs', subject: 'english', title: 'My Exam', badge: '고1 · 공통영어2', badgeKind: 'grade', cover: 'curve-step',
      level: '고1 · 공통영어2', mode: 'regular', units: ['en-h1', 'en-h2'],
      desc: '고1 공통영어 범위를 실전 흐름으로 정리하는 고등 내신·수능 대비 교재' }),
    T({ id: 'hs-en-my-school', curriculum: 'hs', subject: 'english', title: 'My School', badge: '고1 · 공통영어2', badgeKind: 'grade', cover: 'school-curve',
      subtitle: '- 학교 시험대비', level: '고1 · 공통영어2', mode: 'exam', units: ['en-h1', 'en-h2'],
      examName: '고1 2학기 공통영어2 기말고사', desc: '공통영어 시험 범위를 묶어 모의평가와 서술형·오답 분석까지 준비하는 고등 시험대비 교재' }),

    /* ---------------- 수학 — 공통수학2 · 대수 ---------------- */
    T({ id: 'hs-math-concept-100', curriculum: 'hs', subject: 'math', title: '개념 100', badge: '고1 · 공통수학2', badgeKind: 'circle', cover: 'circle-arc',
      level: '고1 · 공통수학2', mode: 'regular', units: ['ma-h1'],
      desc: '도형의 방정식을 개념부터 차근차근 정리하는 2022 개정 공통수학2 개념 교재' }),
    T({ id: 'hs-math-type-100', curriculum: 'hs', subject: 'math', title: '유형 100', badge: '고1 · 공통수학2', badgeKind: 'circle', cover: 'circle-grid',
      level: '고1 · 공통수학2', mode: 'regular', units: ['ma-h2'],
      desc: '집합과 명제의 대표 유형을 풀이 전략으로 익히는 2022 개정 공통수학2 유형 교재' }),
    T({ id: 'hs-math-complete-100', curriculum: 'hs', subject: 'math', title: '완성 100', badge: '고1 · 대수', badgeKind: 'circle', cover: 'circle-graph',
      level: '고1 · 대수', mode: 'regular', units: ['ma-h3', 'ma-h5'],
      desc: '함수와 삼각함수를 실전 난도로 마무리하는 2022 개정 대수 완성 교재' }),
    T({ id: 'hs-math-calc-100', curriculum: 'hs', subject: 'math', title: '연산 100', badge: '고1 · 대수', badgeKind: 'circle', cover: 'circle-rings',
      level: '고1 · 대수', mode: 'regular', units: ['ma-h4'],
      desc: '지수함수와 로그함수의 계산을 빠르고 정확하게 만드는 2022 개정 대수 연산 교재' }),
    T({ id: 'hs-math-school', curriculum: 'hs', subject: 'math', title: 'My school', badge: '고1 · 공통수학2', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '고1 · 공통수학2', mode: 'exam', units: ['ma-h1', 'ma-h2'],
      examName: '고1 공통수학2 2학기 기말고사', desc: '도형의 방정식과 집합·명제를 학교 시험 범위로 묶은 고등 시험대비 교재' }),

    /* ---------------- 역사 — 한국사1 · 한국사2 ---------------- */
    T({ id: 'hs-history-concept-100', curriculum: 'hs', subject: 'history', title: '개념 100', badge: '고1 · 한국사1', badgeKind: 'circle', cover: 'circle-arc',
      level: '고1 · 한국사1', mode: 'regular', units: ['hi-h1'],
      desc: '근대 국민 국가 수립 운동의 흐름을 개념 중심으로 정리하는 2022 개정 한국사1 교재' }),
    T({ id: 'hs-history-type-100', curriculum: 'hs', subject: 'history', title: '유형 100', badge: '고1 · 한국사1', badgeKind: 'circle', cover: 'circle-grid',
      level: '고1 · 한국사1', mode: 'regular', units: ['hi-h2'],
      desc: '일제 강점기와 독립 운동을 자료 유형으로 익히는 2022 개정 한국사1 교재' }),
    T({ id: 'hs-history-complete-100', curriculum: 'hs', subject: 'history', title: '완성 100', badge: '고1 · 한국사2', badgeKind: 'circle', cover: 'circle-graph',
      level: '고1 · 한국사2', mode: 'regular', units: ['hi-h3'],
      desc: '대한민국 정부 수립과 현대 사회의 변동을 실전 문제로 마무리하는 2022 개정 한국사2 교재' }),
    T({ id: 'hs-history-calc-100', curriculum: 'hs', subject: 'history', title: '연산 100', badge: '고1 · 한국사1', badgeKind: 'circle', cover: 'circle-rings',
      level: '고1 · 한국사1', mode: 'regular', units: ['hi-h4'],
      desc: '연표와 역사 자료를 분석하며 사건의 순서와 시대 구분을 굳히는 한국사 연표 교재' }),
    T({ id: 'hs-history-school', curriculum: 'hs', subject: 'history', title: 'My school', badge: '고1 · 한국사1', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '고1 · 한국사1', mode: 'exam', units: ['hi-h1', 'hi-h2'],
      examName: '고1 한국사1 2학기 기말고사', desc: '근대 국민 국가 수립부터 일제 강점기·독립 운동까지 학교 시험 범위로 묶은 시험대비 교재' }),

    /* ---------------- 사회 — 통합사회1 · 통합사회2 ---------------- */
    T({ id: 'hs-social-concept-100', curriculum: 'hs', subject: 'social', title: '개념 100', badge: '고1 · 통합사회1', badgeKind: 'circle', cover: 'circle-arc',
      level: '고1 · 통합사회1', mode: 'regular', units: ['so-h1'],
      desc: '인권과 헌법의 핵심 개념을 정리하는 2022 개정 통합사회1 교재' }),
    T({ id: 'hs-social-type-100', curriculum: 'hs', subject: 'social', title: '유형 100', badge: '고1 · 통합사회1', badgeKind: 'circle', cover: 'circle-grid',
      level: '고1 · 통합사회1', mode: 'regular', units: ['so-h2'],
      desc: '시장 경제와 금융의 원리를 사례 유형으로 익히는 2022 개정 통합사회1 교재' }),
    T({ id: 'hs-social-complete-100', curriculum: 'hs', subject: 'social', title: '완성 100', badge: '고1 · 통합사회2', badgeKind: 'circle', cover: 'circle-graph',
      level: '고1 · 통합사회2', mode: 'regular', units: ['so-h3', 'so-h4'],
      desc: '사회 정의와 지속 가능한 삶을 실전 문제로 마무리하는 2022 개정 통합사회2 교재' }),
    T({ id: 'hs-social-calc-100', curriculum: 'hs', subject: 'social', title: '연산 100', badge: '고1 · 통합사회1', badgeKind: 'circle', cover: 'circle-rings',
      level: '고1 · 통합사회1', mode: 'regular', units: ['so-h2'],
      desc: '환율·물가지수·실업률 등 경제 지표 계산을 반복하는 통합사회 자료 분석 교재' }),
    T({ id: 'hs-social-school', curriculum: 'hs', subject: 'social', title: 'My school', badge: '고1 · 통합사회1', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '고1 · 통합사회1', mode: 'exam', units: ['so-h1', 'so-h2'],
      examName: '고1 통합사회1 2학기 기말고사', desc: '인권과 헌법, 시장 경제와 금융을 학교 시험 범위로 묶은 시험대비 교재' }),

    /* ---------------- 과학 — 통합과학1 · 통합과학2 ---------------- */
    T({ id: 'hs-science-concept-100', curriculum: 'hs', subject: 'science', title: '개념 100', badge: '고1 · 통합과학1', badgeKind: 'circle', cover: 'circle-arc',
      level: '고1 · 통합과학1', mode: 'regular', units: ['sc-h1'],
      desc: '물질의 규칙성과 결합을 개념 중심으로 정리하는 2022 개정 통합과학1 교재' }),
    T({ id: 'hs-science-type-100', curriculum: 'hs', subject: 'science', title: '유형 100', badge: '고1 · 통합과학1', badgeKind: 'circle', cover: 'circle-grid',
      level: '고1 · 통합과학1', mode: 'regular', units: ['sc-h2'],
      desc: '역학적 시스템과 에너지를 문제 유형으로 익히는 2022 개정 통합과학1 교재' }),
    T({ id: 'hs-science-complete-100', curriculum: 'hs', subject: 'science', title: '완성 100', badge: '고1 · 통합과학2', badgeKind: 'circle', cover: 'circle-graph',
      level: '고1 · 통합과학2', mode: 'regular', units: ['sc-h3', 'sc-h4'],
      desc: '생명 시스템과 환경·에너지를 실전 문제로 마무리하는 2022 개정 통합과학2 교재' }),
    T({ id: 'hs-science-calc-100', curriculum: 'hs', subject: 'science', title: '연산 100', badge: '고1 · 통합과학1', badgeKind: 'circle', cover: 'circle-rings',
      level: '고1 · 통합과학1', mode: 'regular', units: ['sc-h2'],
      desc: '속력·가속도·일과 에너지 계산을 반복하는 통합과학 연산 교재' }),
    T({ id: 'hs-science-school', curriculum: 'hs', subject: 'science', title: 'My school', badge: '고1 · 통합과학1', badgeKind: 'circle', cover: 'school-circle',
      subtitle: '- 학교 시험대비', level: '고1 · 통합과학1', mode: 'exam', units: ['sc-h1', 'sc-h2'],
      examName: '고1 통합과학1 2학기 기말고사', desc: '물질의 규칙성과 역학적 시스템을 학교 시험 범위로 묶은 시험대비 교재' })
  ];
  RC.TEXTBOOKS = RC.TEXTBOOKS.concat(RC.HS_TEXTBOOKS);
})();
