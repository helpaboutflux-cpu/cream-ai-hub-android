/* Rainbow Class — 학습 엔진
 * · 문제 세트 생성(진도 문제 / 더 풀기 / 저번 진도 복습 15 / 숙제 30 / 모의평가)
 * · 채점(객관식·빈칸·단답·서술형 키워드)
 * · 취약 개념 집계, AI 학습 도우미(Ask), TTS
 */
(function () {
  'use strict';
  var RC = (window.RC = window.RC || {});

  /* ---------- 유틸 ---------- */
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function stripHtml(s) {
    var d = document.createElement('div');
    d.innerHTML = String(s || '');
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  RC.util = { hashSeed: hashSeed, mulberry32: mulberry32, shuffle: shuffle, esc: esc, stripHtml: stripHtml };

  /* ---------- 정규화 & 채점 ---------- */
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    t = t.replace(/\^([0-9])/g, function (m, d) { return SUP[d] || d; });
    t = t.replace(/[\s.,!?'"“”‘’()\[\]{}·…~`]/g, '');
    return t;
  }
  RC.norm = norm;

  function isCorrect(q, value) {
    if (q.type === 'choice') {
      var sel = value && typeof value === 'object' ? value.selected : value;
      return Number(sel) === Number(q.answerIndex);
    }
    var raw = value && typeof value === 'object' ? value.value : value;
    var given = norm(raw);
    if (!given) return false;
    if (q.type === 'essay') {
      if (!q.keywords || !q.keywords.length) return given.length > 3;
      var full = norm(raw);
      for (var i = 0; i < q.keywords.length; i++) {
        var group = q.keywords[i];
        var hit = false;
        for (var j = 0; j < group.length; j++) {
          var alt = norm(group[j]);
          if (alt && full.indexOf(alt) !== -1) { hit = true; break; }
        }
        if (!hit) return false;
      }
      return true;
    }
    var accepts = q.accept || (q.answer != null ? [q.answer] : []);
    for (var k = 0; k < accepts.length; k++) {
      if (norm(accepts[k]) === given) return true;
    }
    return false;
  }
  RC.isCorrect = isCorrect;

  function essayMissing(q, raw) {
    var full = norm(raw);
    var miss = [];
    (q.keywords || []).forEach(function (group) {
      var hit = group.some(function (alt) { return norm(alt) && full.indexOf(norm(alt)) !== -1; });
      if (!hit) miss.push(group[0]);
    });
    return miss;
  }
  RC.essayMissing = essayMissing;

  /* ---------- 단원/교재 조회 ---------- */
  RC.getUnit = function (id) { return RC.UNITS[id] || null; };
  RC.getTextbook = function (id, custom) {
    var i;
    for (i = 0; i < custom.length; i++) if (custom[i].id === id) return custom[i];
    for (i = 0; i < RC.TEXTBOOKS.length; i++) if (RC.TEXTBOOKS[i].id === id) return RC.TEXTBOOKS[i];
    return null;
  };
  RC.bookUnits = function (book) {
    var out = [];
    (book.units || []).forEach(function (uid) {
      var u = RC.UNITS[uid];
      /* 다른 기기·새로고침에서도 자체 교재 단원이 이어지도록 저장된 단원 본문을 복원한다. */
      if (!u && book.customUnit && book.customUnit.id === uid) { RC.UNITS[uid] = book.customUnit; u = book.customUnit; }
      if (u) out.push(u);
    });
    return out;
  };

  /* ---------- fact 변형 문제 3종 ---------- */
  function factVariants(unit, fact) {
    var defText = fact.def || '';
    var solved = fact.text.replace(/___/g, fact.key);
    var base = {
      tag: fact.tag, source: 'fact', factId: fact.id, unitId: unit.id,
      hint: '정의를 떠올려 보세요 — ' + defText,
      explanation: '“' + solved + '” — ' + defText + '에 해당하는 말은 ‘' + fact.key + '’예요.'
    };
    var out = [];
    out.push(Object.assign({}, base, {
      id: fact.id + '-blank', type: 'blank', difficulty: 'core', variant: 'blank',
      prompt: '다음 빈칸에 알맞은 말을 쓰시오.',
      box: { kind: 'sentence', lines: [fact.text] },
      accept: fact.accept && fact.accept.length ? fact.accept : [fact.key], answerIndex: null,
      choices: null, keywords: null, cond: null
    }));
    var wrong = (fact.wrong || []).filter(function (w) { return norm(w) !== norm(fact.key); }).slice(0, 4);
    var choices = [fact.key].concat(wrong);
    out.push(Object.assign({}, base, {
      id: fact.id + '-choice', type: 'choice', difficulty: 'core', variant: 'choice',
      prompt: '다음 빈칸에 들어갈 말로 가장 알맞은 것은?',
      box: { kind: 'sentence', lines: [fact.text] },
      choices: choices, answerIndex: 0, /* 셔플은 buildSet에서 */
      accept: null, keywords: null, cond: null
    }));
    out.push(Object.assign({}, base, {
      id: fact.id + '-short', type: 'short', difficulty: 'core', variant: 'short',
      prompt: '다음 설명에 해당하는 말을 쓰시오.',
      box: { kind: 'box', label: '설명', lines: [defText] },
      accept: fact.accept && fact.accept.length ? fact.accept : [fact.key],
      answerIndex: null, choices: null, keywords: null, cond: null
    }));
    return out;
  }

  /* 풀(pool) 만들기: 원본 문항 + fact 변형(선지 셔플) */
  function buildPool(units, rng) {
    var pool = [];
    units.forEach(function (unit) {
      (unit.questions || []).forEach(function (q) {
        pool.push({ q: q, unitId: unit.id, factId: null, prio: 0 });
      });
      (unit.facts || []).forEach(function (f) {
        factVariants(unit, f).forEach(function (q) {
          if (q.type === 'choice' && q.choices && q.choices.length > 1) {
            var idx = q.choices.map(function (c, i) { return i; });
            idx = shuffle(idx, rng);
            var newChoices = idx.map(function (i) { return q.choices[i]; });
            var ans = idx.indexOf(q.answerIndex);
            q = Object.assign({}, q, { choices: newChoices, answerIndex: ans });
          }
          pool.push({ q: q, unitId: unit.id, factId: f.id, prio: 1 });
        });
      });
    });
    return pool;
  }

  function chooseItems(pool, n, pred, used, factCount, rng) {
    var cands = pool.filter(function (it) { return !used[it.q.id] && pred(it.q); });
    cands = shuffle(cands, rng);
    cands.sort(function (a, b) {
      var sa = a.factId ? (factCount[a.factId] || 0) : -1;
      var sb = b.factId ? (factCount[b.factId] || 0) : -1;
      if (sa !== sb) return sa - sb;
      return 0;
    });
    var out = [];
    for (var i = 0; i < cands.length && out.length < n; i++) {
      var it = cands[i];
      if (used[it.q.id]) continue;
      used[it.q.id] = true;
      if (it.factId) factCount[it.factId] = (factCount[it.factId] || 0) + 1;
      out.push(it.q);
    }
    return out;
  }

  /* ---------- 세트 생성 ---------- */
  RC.generateSet = function (kind, book, unitIdx, opts) {
    opts = opts || {};
    var units = RC.bookUnits(book);
    var unit = units[unitIdx] || units[0];
    var prevUnit = unitIdx > 0 ? units[unitIdx - 1] : null;
    var seed = opts.seed != null ? opts.seed : (hashSeed(book.id + '|' + unit.index) + (opts.round || 0) * 7919);
    var rng = mulberry32(seed >>> 0);
    var curPool = buildPool([unit], rng);
    var scopeUnits = opts.allUnits ? units : (prevUnit ? [prevUnit, unit] : [unit]);
    var scopePool = buildPool(scopeUnits, rng);
    var used = {};
    var factCount = {};
    var excludeIds = opts.excludeIds || {};
    Object.keys(excludeIds).forEach(function (k) { used[k] = true; });

    var groups = [];
    var weakTags = opts.weakTags && opts.weakTags.length ? opts.weakTags : unit.concepts.slice(0, 2).map(function (c) { return c.tag; });
    var weakPred = function (q) { return weakTags.indexOf(q.tag) !== -1; };
    var corePred = function (q) { return q.difficulty === 'core'; };
    var hardPred = function (q) { return q.difficulty === 'hard'; };
    var essayPred = function (q) { return q.difficulty === 'essay'; };

    function push(key, label, need, qs) {
      if (!qs.length) return;
      groups.push({ key: key, label: label, need: need, questions: qs });
    }

    if (kind === 'practice') {
      var p = chooseItems(curPool, 10, corePred, used, factCount, rng);
      if (p.length < 10) p = p.concat(chooseItems(scopePool, 10 - p.length, corePred, used, factCount, rng));
      push('practice', '교재 문제', 10, p);
    } else if (kind === 'more') {
      var w1 = chooseItems(scopePool, 8, function (q) { return corePred(q) && weakPred(q); }, used, factCount, rng);
      if (w1.length < 8) w1 = w1.concat(chooseItems(curPool, 8 - w1.length, corePred, used, factCount, rng));
      if (w1.length < 8) w1 = w1.concat(chooseItems(scopePool, 8 - w1.length, corePred, used, factCount, rng));
      push('more', '취약 개념 집중 문제', 8, w1);
    } else if (kind === 'review') {
      var hard = chooseItems(scopePool, 3, hardPred, used, factCount, rng);
      if (hard.length < 3) hard = hard.concat(chooseItems(scopePool, 3 - hard.length, corePred, used, factCount, rng));
      var prevSource = prevUnit ? buildPool([prevUnit], rng) : curPool;
      var prev5 = chooseItems(prevSource, 5, corePred, used, factCount, rng);
      if (prev5.length < 5) prev5 = prev5.concat(chooseItems(curPool, 5 - prev5.length, corePred, used, factCount, rng));
      var weak7 = chooseItems(scopePool, 7, function (q) { return corePred(q) && weakPred(q); }, used, factCount, rng);
      if (weak7.length < 7) weak7 = weak7.concat(chooseItems(curPool, 7 - weak7.length, corePred, used, factCount, rng));
      if (weak7.length < 7) weak7 = weak7.concat(chooseItems(scopePool, 7 - weak7.length, corePred, used, factCount, rng));
      push('prev', '저번 진도', 5, prev5);
      push('weak', '취약한 부분', 7, weak7);
      push('hard', '고난도', 3, hard);
    } else if (kind === 'homework') {
      var hEssay = chooseItems(scopePool, 2, essayPred, used, factCount, rng);
      var hHard = chooseItems(scopePool, 3, hardPred, used, factCount, rng);
      if (hHard.length < 3) hHard = hHard.concat(chooseItems(curPool, 3 - hHard.length, corePred, used, factCount, rng));
      var prog10 = chooseItems(curPool, 10, corePred, used, factCount, rng);
      if (prog10.length < 10) prog10 = prog10.concat(chooseItems(scopePool, 10 - prog10.length, corePred, used, factCount, rng));
      var weak15 = chooseItems(scopePool, 15, function (q) { return corePred(q) && weakPred(q); }, used, factCount, rng);
      if (weak15.length < 15) weak15 = weak15.concat(chooseItems(scopePool, 15 - weak15.length, corePred, used, factCount, rng));
      if (weak15.length < 15) weak15 = weak15.concat(chooseItems(scopePool, 15 - weak15.length, corePred, used, factCount, rng));
      push('progress', '진도 문제', 10, prog10);
      push('weak', '취약한 부분', 15, weak15);
      push('hard', '고난도', 3, hHard);
      push('essay', '서술형', 2, hEssay);
    } else if (kind === 'exam') {
      var eHard = chooseItems(scopePool, 4, hardPred, used, factCount, rng);
      if (eHard.length < 4) eHard = eHard.concat(chooseItems(scopePool, 4 - eHard.length, corePred, used, factCount, rng));
      var eEssay = chooseItems(scopePool, 2, essayPred, used, factCount, rng);
      var eShort = chooseItems(scopePool, 2, function (q) { return q.type === 'short'; }, used, factCount, rng);
      var eCore = chooseItems(scopePool, 12, corePred, used, factCount, rng);
      if (eCore.length < 12) eCore = eCore.concat(chooseItems(scopePool, 12 - eCore.length, function () { return true; }, used, factCount, rng));
      push('core', '객관식·빈칸', 12, eCore);
      push('short', '단답형', 2, eShort);
      push('hard', '고난도', 4, eHard);
      push('essay', '서술형', 2, eEssay);
    }

    var all = [];
    groups.forEach(function (g) {
      g.questions = g.questions.map(function (q) {
        var nq = Object.assign({}, q, { group: g.key, groupLabel: g.label });
        all.push(nq);
        return nq;
      });
    });
    return { kind: kind, seed: seed, unitId: unit.id, groups: groups, questions: all };
  };

  /* 빈 세트 재생성 시 제외할 id 목록 */
  RC.idsOf = function (set) {
    var m = {};
    (set && set.questions ? set.questions : []).forEach(function (q) { m[q.id] = true; });
    return m;
  };

  /* ---------- 취약 개념 ---------- */
  RC.weakList = function (prog) {
    var w = (prog && prog.weak) || {};
    return Object.keys(w).filter(function (k) { return w[k] > 0; })
      .sort(function (a, b) { return w[b] - w[a]; });
  };
  RC.weakTagsFor = function (book, unitIdx, prog) {
    var list = RC.weakList(prog);
    if (list.length) return list.slice(0, 4);
    var units = RC.bookUnits(book);
    var unit = units[unitIdx] || units[0];
    return unit.concepts.slice(0, 2).map(function (c) { return c.tag; });
  };
  RC.recordWeak = function (prog, tag, amount) {
    if (!tag) return;
    prog.weak = prog.weak || {};
    prog.weak[tag] = Math.max(0, (prog.weak[tag] || 0) + amount);
  };
  RC.tagLabel = function (unit, tag) {
    for (var i = 0; i < (unit.concepts || []).length; i++) if (unit.concepts[i].tag === tag) return unit.concepts[i].name;
    return tag;
  };

  /* ---------- 교재 만들기 (자체 교재 생성) ---------- */
  RC.buildCustomTextbook = function (form) {
    var now = Date.now();
    var bookId = 'custom-' + now.toString(36);
    var unitId = bookId + '-u1';
    var subject = RC.subjectById(form.subjectId);
    var type = (RC.CARD_TYPES[form.subjectId] || []).filter(function (c) { return c.id === form.cardType; })[0] || RC.CARD_TYPES.math[0];
    var keywords = (form.keywords || []).map(function (k) { return String(k).trim(); }).filter(Boolean);
    if (!keywords.length) keywords = [form.unitTitle || '핵심 개념'];
    var memo = String(form.memo || '').trim();
    var grade = form.grade || '';
    var unitTitle = /^\d/.test(form.unitTitle) ? form.unitTitle : '01 ' + (form.unitTitle || '새 단원');
    var shortTitle = unitTitle.replace(/^\d+\s*/, '');

    var concepts = keywords.map(function (k, i) { return [k, k, '“' + shortTitle + '” 단원에서 다루는 핵심 개념이에요. 교재 본문과 문제로 뜻을 확인해 보세요.']; });

    var definitionLines = [];
    memo.split(/\n+/).forEach(function (line) {
      var m = line.match(/^\s*([^:：\-]+)\s*[:：\-]\s*(.+)$/);
      if (m) definitionLines.push([m[1].trim(), m[2].trim()]);
    });
    var defByKw = {};
    definitionLines.forEach(function (d) { defByKw[d[0]] = d[1]; });

    var facts = [];
    var pad = ['개념', '정리', '요약', '핵심', '기타'];
    for (var fi = 0; fi < 12; fi++) {
      var kw = keywords[fi % keywords.length];
      var desc = defByKw[kw] || (shortTitle + ' 단원에서 정리한 핵심 개념');
      var wrongs = keywords.filter(function (x) { return x !== kw; }).slice(0, 4);
      var pi = 0;
      while (wrongs.length < 4) {
        var pw = pad[pi % pad.length] + (wrongs.length + 1);
        if (pw !== kw && wrongs.indexOf(pw) === -1) wrongs.push(pw);
        pi++;
      }
      var phrase = fi < keywords.length ? ('“' + shortTitle + '” — ' + desc + ' ( ___ )')
        : (fi < keywords.length * 2 ? (desc + ' 이 개념을 가리키는 말은 ___이다.')
          : (fi < keywords.length * 3 ? ('“' + shortTitle + '” 단원에서 “' + desc + '”를 뜻하는 말은 ___이다.')
            : ('복습 확인 — ' + desc + ' ( ___ )')));
      facts.push([kw, desc, phrase, kw, wrongs.join(',')]);
    }

    var lectureSections = [
      { kind: 'concept', title: '단원 안내', html: '<p>' + (memo ? esc(memo).replace(/\n/g, '<br>') : esc(subject.name + ' 「' + shortTitle + '」 단원을 스스로 정리한 교재예요. 핵심 개념 ' + keywords.join(', ') + '을(를) 중심으로 개념 → 문제 → 복습 순서로 학습해요.')) + '</p>' },
      { kind: 'table', title: '핵심 개념 목록', head: ['개념', '정리 포인트'], rows: keywords.slice(0, 6).map(function (k) { return [k, defByKw[k] || '교재 본문과 문제로 뜻을 확인해요']; }) },
      { kind: 'point', title: 'Point', html: '<b>' + esc(keywords[0]) + '</b>부터 차근차근 개념 확인 빈칸을 채우고, 2단계 문제 풀이로 넘어가세요.' },
      { kind: 'caution', title: '주의', html: '이 교재는 내가 만든 자체 교재예요. 내용이 부족하면 <b>교재 만들기</b>에서 핵심 정리 문장을 보태 다시 만들 수 있어요.' }
    ];

    var blanks = keywords.slice(0, 4).map(function (k) {
      return ['이 단원의 핵심 개념: ', ' — 교재에서 강조한 용어이다.', [k], '교재 본문의 핵심 개념 목록을 확인해 보세요.'];
    });

    var authored = [];
    if (keywords.length >= 2) {
      authored.push({
        t: 'choice', d: 'core', g: keywords[0],
        q: '다음 설명에 해당하는 핵심 개념으로 가장 알맞은 것은?',
        box: { kind: 'box', label: '설명', lines: [defByKw[keywords[0]] || ('“' + shortTitle + '” 단원의 핵심 개념')] },
        choices: keywords.slice(0, 5).concat(pad.filter(function (p) { return keywords.indexOf(p) === -1; })).slice(0, 4), a: 0,
        h: '교재 본문의 핵심 개념 목록에서 첫 번째 개념을 찾아보세요.',
        e: '이 설명에 해당하는 개념은 ‘' + keywords[0] + '’이에요.'
      });
      authored.push({
        t: 'blank', d: 'core', g: keywords[1],
        q: '다음 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'sentence', lines: ['“' + shortTitle + '” 단원의 핵심 개념 중 두 번째는 ___이다.'] },
        accept: [keywords[1]],
        h: '교재의 핵심 개념 목록 두 번째 항목을 떠올려 보세요.',
        e: '두 번째 핵심 개념은 ‘' + keywords[1] + '’이에요.'
      });
    }
    authored.push({
      t: 'essay', d: 'essay', g: keywords[0],
      q: '이 단원에서 배운 핵심 개념을 조건에 맞게 서술하시오.',
      cond: ['핵심 개념을 두 개 이상 포함할 것', '각 개념의 뜻을 한 문장으로 설명할 것'],
      k: keywords.slice(0, 3).map(function (k) { return [k]; }),
      model: keywords.slice(0, 3).map(function (k) { return k + ': ' + (defByKw[k] || shortTitle + ' 단원의 핵심 개념'); }).join(' / '),
      h: '교재 본문의 핵심 개념 목록에서 개념 이름과 정리 포인트를 떠올리세요.',
      e: '핵심 개념 ' + keywords.slice(0, 3).join(', ') + '의 뜻을 정리해 서술하면 돼요.'
    });
    authored.push({
      t: 'essay', d: 'essay', g: keywords[Math.min(1, keywords.length - 1)],
      q: '이 단원의 내용을 공부하며 가장 중요하다고 생각한 개념과 그 이유를 조건에 맞게 서술하시오.',
      cond: ['핵심 개념 하나를 골라 쓸 것', '그 개념이 중요한 이유를 쓸 것'],
      k: [keywords.slice(0, 3)],
      model: keywords[0] + '은(는) “' + shortTitle + '” 단원의 바탕이 되는 개념이므로 중요하다.',
      h: '교재의 첫 번째 핵심 개념을 골라 이유를 써 보세요.',
      e: '핵심 개념을 하나 고르고, 단원에서 그 개념이 차지하는 역할이나 이유를 쓰면 돼요.'
    });

    RC.UNITS[unitId] = {
      id: unitId, subject: form.subjectId, title: unitTitle, short: shortTitle,
      overview: memo || (shortTitle + ' 단원을 내가 직접 만든 교재로 학습해요.'),
      custom: true,
      concepts: concepts.map(function (c) { return { tag: c[0], name: c[1], desc: c[2] }; }),
      lecture: {
        lead: memo ? memo.split(/\n/)[0] : (shortTitle + ' 단원의 핵심 개념을 내 손으로 정리한 교재예요.'),
        sections: lectureSections,
        points: keywords.slice(0, 4).map(function (k) { return k + (defByKw[k] ? ' — ' + defByKw[k] : ' — 핵심 개념'); }),
        tip: '개념 확인 빈칸을 모두 채우면 2단계 문제 풀이로 넘어가요.'
      },
      blanks: blanks.map(function (b, i) { return { id: unitId + '-b' + (i + 1), before: b[0], after: b[1], answers: b[2], hint: b[3] }; }),
      facts: facts.map(function (f, i) { return { id: unitId + '-f' + (i + 1), tag: f[0], def: f[1], text: f[2], key: f[3], wrong: f[4].split(','), accept: [f[3]] }; }),
      questions: authored.map(function (q, i) {
        return {
          id: unitId + '-q' + (i + 1), type: q.t, difficulty: q.d || 'core', tag: q.g || '',
          prompt: q.q, box: q.box || null, choices: q.choices || null,
          answerIndex: typeof q.a === 'number' ? q.a : null, accept: q.accept || null, cond: q.cond || null,
          keywords: q.k || null, model: q.model || '', hint: q.h || '', explanation: q.e || '', source: 'authored'
        };
      })
    };

    var textbook = {
      id: bookId, custom: true, subject: form.subjectId, title: form.title || type.title,
      badge: form.badge || RC.defaultBadge(form.subjectId, form.cardType), badgeKind: type.badgeKind || 'pill',
      cover: type.cover, subtitle: type.subtitle || '', level: grade || '내 교재',
      mode: type.mode || 'regular', units: [unitId], curriculum: form.curriculum === 'hs' ? 'hs' : 'ms',
      examName: (grade || subject.name) + ' ' + (form.title || type.title) + ' 시험대비',
      desc: memo ? memo.split(/\n/)[0].slice(0, 80) : ('내가 만든 ' + subject.name + ' ' + shortTitle + ' 교재'),
      customUnit: RC.UNITS[unitId],
      createdAt: now
    };
    return textbook;
  };

  /* ---------- Ask (AI 학습 도우미) ---------- */
  function findLectureExcerpt(unit, q) {
    var secs = (unit.lecture && unit.lecture.sections) || [];
    for (var i = 0; i < secs.length; i++) {
      var txt = stripHtml(secs[i].html || '');
      if (!txt) continue;
      var words = stripHtml(q).replace(/[?!.,]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });
      for (var j = 0; j < words.length; j++) {
        if (txt.indexOf(words[j]) !== -1) return { title: secs[i].title, text: txt };
      }
    }
    return null;
  }

  RC.askSuggestions = function (unit, stage) {
    var c = unit.concepts || [];
    var out = [];
    function nm(x) { return String(x.name || '').split(' — ')[0].split(' - ')[0].trim(); }
    if (c[0]) out.push(nm(c[0]) + ' 쉽게 설명해줘');
    if (c[1]) out.push(nm(c[1]) + '이 뭐야?');
    out.push('핵심 내용 정리해줘');
    if (stage >= 2) out.push('힌트 주세요');
    return out.slice(0, 4);
  };

  RC.ask = function (question, ctx) {
    var q = String(question || '').trim();
    var unit = ctx.unit, book = ctx.book, set = ctx.set || { questions: [] };
    var low = q.toLowerCase();
    var concepts = unit.concepts || [];
    var conceptByTag = {};
    concepts.forEach(function (c) { conceptByTag[c.tag] = c; });

    if (!q) return { text: '궁금한 내용을 입력해 주세요. 이 단원의 개념이나 문제 풀이를 함께 살펴봐요.' };

    if (/^(안녕|하이|헬로|hello|hi)/i.test(q)) {
      return { text: '안녕하세요! ' + unit.title + ' 단원 학습 도우미예요. 개념이 궁금하거나 문제 힌트가 필요하면 물어보세요.' };
    }

    // 문제 번호 언급 (예: "3번", "3번 문제")
    var numMatch = q.match(/(\d{1,2})\s*번/);
    if (numMatch && set && set.questions && set.questions.length) {
      var idx = parseInt(numMatch[1], 10) - 1;
      var tq = set.questions[idx];
      if (tq) {
        if (/정답|답|해설/.test(q)) {
          return { text: (idx + 1) + '번 문제는 힌트부터 확인해 보세요. ' + (tq.hint || '개념을 다시 떠올려 보세요.') + ' 직접 풀어 본 뒤 [정답·해설 보기]로 확인할 수 있어요.' };
        }
        return { text: (idx + 1) + '번 문제 힌트예요. ' + (tq.hint || '선택지와 발문의 핵심 단어를 먼저 확인해 보세요.') };
      }
    }

    if (/힌트/.test(q)) {
      var wrongs = (set.questions || []).filter(function (x) { return true; });
      var first = wrongs[0];
      if (first) return { text: '문제를 풀 때는 발문의 조건부터 확인해 보세요. 예를 들어 1번 문제의 힌트는 “' + (first.hint || '') + '”예요.' };
      return { text: '발문에서 묻는 것(옳은 것/옳지 않은 것/빈칸)을 먼저 표시하고, 선행사·조건 같은 단서를 찾아보세요.' };
    }

    if (/정답|답 알려|답이 뭐|답 뭐/.test(q)) {
      return { text: '정답은 바로 알려 주기보다 힌트를 먼저 드려요. 왼쪽의 [다 풀었어요]를 누르면 한 번에 채점되고, 틀린 문제는 힌트를 보며 다시 풀 수 있어요. 해설은 [정답·해설 보기]에서 확인할 수 있어요.' };
    }

    if (/정리|요약|핵심|중요/.test(q)) {
      var pts = (unit.lecture && unit.lecture.points) || [];
      var lead = (unit.lecture && unit.lecture.lead) || unit.overview || '';
      return { text: '이 단원의 핵심은 이거예요. ' + lead + ' 핵심 포인트: ' + pts.slice(0, 4).join(' / ') };
    }

    // 개념 매칭
    for (var i = 0; i < concepts.length; i++) {
      var c = concepts[i];
      var nameMain = String(c.name).split(' — ')[0].trim();
      var aliases = [nameMain, c.tag].filter(function (a) { return a && a.length >= 2; });
      var hit = aliases.some(function (a) { return low.indexOf(String(a).toLowerCase()) !== -1; });
      // 영문 태그(that, which 등)는 단어 경계로 확인
      if (!hit && /^[a-z]+$/.test(c.tag)) {
        hit = new RegExp('\\b' + c.tag + '\\b', 'i').test(q);
      }
      if (hit) {
        var extra = '';
        var sec = findLectureExcerpt(unit, c.name);
        if (sec && sec.text && stripHtml(c.desc).indexOf(sec.text) === -1) extra = ' 교재 본문: ' + sec.text.slice(0, 110) + '…';
        return { text: c.name + ' — ' + c.desc + extra };
      }
    }

    // 강의 본문 검색
    var ex = findLectureExcerpt(unit, q);
    if (ex) return { text: '교재 「' + (ex.title || '본문') + '」에서 관련 내용을 찾았어요. ' + ex.text.slice(0, 220) };

    // 문항/힌트 검색
    var words = q.replace(/[?!.,]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });
    for (var w = 0; w < words.length; w++) {
      for (var k = 0; k < (unit.facts || []).length; k++) {
        var f = unit.facts[k];
        if ((f.text + f.def + f.key).toLowerCase().indexOf(words[w].toLowerCase()) !== -1) {
          return { text: '교재와 관련된 내용을 찾았어요. ' + f.def + ' (예: ' + f.text.replace(/___/g, '□') + ') — 정답은 직접 풀어 본 뒤 확인해 보세요.' };
        }
      }
    }

    var tops = concepts.slice(0, 3).map(function (c) { return String(c.name).split(' — ')[0].trim(); }).join(', ');
    return { text: '이 질문은 단원 본문에서 바로 찾지 못했어요. 이 단원에서는 ' + tops + ' 같은 개념을 배워요. “핵심 내용 정리해줘”라고 물어보거나 개념 이름을 넣어 다시 물어보세요.' };
  };

  /* ---------- TTS (SpeechSynthesis) ---------- */
  var TTS = {
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined',
    voices: [],
    lastText: '',
    speaking: false,
    listeners: [],
    init: function () {
      if (!TTS.supported) return;
      TTS.refresh();
      try {
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = function () { TTS.refresh(); };
        }
      } catch (e) { /* ignore */ }
    },
    refresh: function () {
      if (!TTS.supported) return;
      try { TTS.voices = window.speechSynthesis.getVoices() || []; } catch (e) { TTS.voices = []; }
      TTS.listeners.forEach(function (fn) { try { fn(TTS.voices); } catch (e) {} });
    },
    onChange: function (fn) { TTS.listeners.push(fn); },
    koVoices: function () { return TTS.voices.filter(function (v) { return /^ko([-_]|$)/i.test(v.lang || ''); }); },
    enVoices: function () { return TTS.voices.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); }); },
    qualityScore: function (v) {
      var n = (v.name || '').toLowerCase();
      var s = 0;
      if (n.indexOf('google') !== -1) s += 5;
      if (n.indexOf('natural') !== -1 || n.indexOf('neural') !== -1) s += 4;
      if (n.indexOf('premium') !== -1 || n.indexOf('enhanced') !== -1) s += 3;
      if (v.localService) s += 1;
      return s;
    },
    bestVoice: function (lang, preferName) {
      var list = lang === 'ko' ? TTS.koVoices() : TTS.enVoices();
      if (preferName) {
        for (var i = 0; i < list.length; i++) if (list[i].name === preferName) return list[i];
      }
      if (!list.length) return null;
      return list.slice().sort(function (a, b) { return TTS.qualityScore(b) - TTS.qualityScore(a); })[0];
    },
    detectLang: function (text) {
      var ko = (text.match(/[\uAC00-\uD7A3]/g) || []).length;
      var en = (text.match(/[A-Za-z]/g) || []).length;
      return ko >= en * 0.4 ? 'ko' : 'en';
    },
    clean: function (text) {
      return String(text || '').replace(/<[^>]+>/g, ' ').replace(/[\u2713\u25B6\u2022]/g, ' ').replace(/\s+/g, ' ').trim();
    },
    chunks: function (text) {
      var clean = TTS.clean(text);
      if (!clean) return [];
      var parts = clean.match(/[^.!?。\n]+[.!?。]?/g) || [clean];
      var out = [], buf = '';
      parts.forEach(function (p) {
        p = p.trim();
        if (!p) return;
        if ((buf + ' ' + p).trim().length > 140 && buf) { out.push(buf.trim()); buf = p; }
        else buf = (buf ? buf + ' ' : '') + p;
      });
      if (buf.trim()) out.push(buf.trim());
      return out;
    },
    speak: function (text, settings) {
      settings = settings || {};
      text = TTS.clean(text);
      TTS.lastText = text;
      if (!TTS.supported || !text) { TTS.emit(); return false; }
      try {
        window.speechSynthesis.cancel();
        var lang = TTS.detectLang(text);
        var voice = TTS.bestVoice(lang, lang === 'ko' ? settings.voiceKo : settings.voiceEn);
        var rate = Math.min(2, Math.max(0.5, Number(settings.rate) || 1));
        var list = TTS.chunks(text);
        TTS.speaking = true;
        list.forEach(function (chunk, i) {
          var u = new window.SpeechSynthesisUtterance(chunk);
          u.lang = lang === 'ko' ? 'ko-KR' : 'en-US';
          if (voice) u.voice = voice;
          u.rate = rate;
          u.pitch = 1;
          u.volume = 1;
          u.onerror = function () { /* 음성 미지원·중단은 오류로 처리하지 않음 */ };
          if (i === list.length - 1) {
            u.onend = function () { TTS.speaking = false; TTS.emit(); };
          }
          try { window.speechSynthesis.speak(u); } catch (e) { /* ignore */ }
        });
        TTS.emit();
        return true;
      } catch (e) { TTS.speaking = false; return false; }
    },
    stop: function () {
      if (!TTS.supported) return;
      try { window.speechSynthesis.cancel(); } catch (e) {}
      TTS.speaking = false;
      TTS.emit();
    },
    emit: function () { TTS.listeners.forEach(function (fn) { try { fn(TTS.voices); } catch (e) {} }); }
  };
  RC.TTS = TTS;
})();
