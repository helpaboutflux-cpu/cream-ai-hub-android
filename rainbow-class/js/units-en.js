/* Rainbow Class — 영어 단원 콘텐츠 (시중 참고서 판형) */
(function () {
  'use strict';
  var R = window.RC.registerUnit;

  /* ============================================================
   * en-g1 · 01 관계대명사  (My Grammar · 대표 단원)
   * ============================================================ */
  R('en-g1', 'english', '01 관계대명사', {
    short: '관계대명사',
    overview: '두 문장에서 같은 대상을 가리키는 명사를 하나로 이어 주는 관계대명사의 역할과 격(주격·목적격·소유격)을 선행사의 종류에 따라 정리합니다.',
    concepts: [
      ['that', 'that — 사람·사물 모두 가능한 만능 관계대명사', '선행사가 사람이든 사물이든 주격·목적격으로 쓸 수 있어요. 소유격으로는 쓸 수 없고, 전치사 바로 뒤에도 쓸 수 없어요.'],
      ['which', 'which — 사물 선행사만 받는 관계대명사', '사물 선행사를 주격·목적격으로 받아요. 쉼표 뒤에서 앞 문장 전체를 받으면 “그런데 그것은”으로 해석해요.'],
      ['who', 'who — 사람 선행사 주격 관계대명사', '사람 선행사 뒤에서 주어 역할을 해요. 구어체에서는 목적격 자리에도 쓰여요.'],
      ['whom', 'whom — 사람 선행사 목적격 관계대명사', '사람 선행사 뒤에서 목적어 역할을 해요. 전치사 바로 뒤에는 whom만 쓸 수 있어요.'],
      ['whose', 'whose — 소유격 관계대명사', '뒤에 명사가 바로 와서 소유 관계를 나타내요. 사람·사물 선행사 모두에 쓸 수 있어요.'],
      ['prep', '전치사 + 관계대명사', '전치사 뒤에는 that을 쓸 수 없고, 사물은 which, 사람은 whom을 써요.']
    ],
    lecture: {
      lead: '두 문장에서 같은 대상을 가리키는 명사를 하나로 이어 주는 말이 관계대명사예요. 선행사(앞에서 꾸며 주는 명사)의 종류와 뒤 문장에서의 역할(격)을 먼저 판단하면 어떤 관계대명사를 써야 할지 정확히 보여요.',
      sections: [
        { kind: 'concept', title: '관계대명사의 역할', html: '<p>형용사절을 이끌며 앞의 명사(선행사)를 꾸며 줘요. 관계대명사 뒤에는 <b>불완전한 문장</b>(주어·목적어·소유격 중 하나가 빠진 문장)이 와요.</p><p class="eg">I know the boy. <mark>He</mark> lives next door.<br>→ I know the boy <mark>who</mark> lives next door.</p>' },
        { kind: 'table', title: '관계대명사 한눈에 보기', head: ['선행사', '주격', '목적격', '소유격'], rows: [['사람', 'who', 'whom (또는 who)', 'whose'], ['사물', 'which', 'which', 'whose'], ['사람·사물', 'that', 'that', '— 쓸 수 없음']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: 'The girl <mark>who</mark> sits next to me is my best friend.', ko: '내 옆에 앉는 소녀는 나의 가장 친한 친구이다.' },
          { en: 'This is the camera <mark>which</mark> I bought last week.', ko: '이것은 내가 지난주에 산 카메라이다.' },
          { en: 'I met the artist <mark>whose</mark> paintings are famous.', ko: '나는 그림이 유명한 그 화가를 만났다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>목적격 관계대명사는 생략할 수 있어요.</b> 뒤에 「주어 + 동사」가 이어지면 (whom, which, that)을 생략할 수 있어요.<br><span class="eg">The book (which) I bought yesterday was very interesting.</span>' },
        { kind: 'caution', title: '주의', html: '<b>전치사 바로 뒤에는 that을 쓸 수 없어요.</b> 사물은 which, 사람은 whom만 써요.<br><span class="eg">This is the house <b>in which</b> he lives. (× in that)</span>' },
        { kind: 'concept', title: '계속적 용법과 소유격 whose', html: '<p>쉼표(,) 뒤의 which는 앞 문장 전체를 받아 <b>“그런데 그것은”</b>으로 해석해요.</p><p class="eg">He passed the exam, <mark>which</mark> made his parents happy.</p><p>whose는 뒤에 <b>명사</b>가 바로 와서 소유 관계를 나타내요.</p>' }
      ],
      points: [
        '사람 선행사 → who(주격) · whom(목적격) · whose(소유격)',
        '사물 선행사 → which(주격·목적격) · whose(소유격)',
        'that은 사람·사물 모두 주격·목적격. 소유격과 전치사 뒤는 불가!',
        '목적격 관계대명사(whom·which·that)는 생략할 수 있어요.'
      ],
      tip: '선행사가 사람인지 사물인지 → 뒤 문장에서 빠진 자리(주어·목적어·소유격) 순서로 판단하세요.'
    },
    blanks: [
      ['I know the boy ', ' is wearing a cap.', ['who', 'that'], '선행사 the boy가 사람이고 뒤에 동사 is가 바로 이어지므로 주격 관계대명사가 필요해요.'],
      ['This is the book ', ' I bought yesterday.', ['which', 'that'], '선행사 the book(사물) 뒤에 주어 I와 동사 bought가 있으니 목적격 관계대명사가 들어가요.'],
      ['The girl ', ' bag is blue is my sister.', ['whose'], '뒤에 명사 bag이 바로 오므로 소유격 관계대명사가 필요해요.'],
      ['The teacher ', ' I met is very kind.', ['whom', 'who', 'that'], '사람 선행사이고 뒤 문장에서 목적어 자리가 비어 있으므로 목적격 whom이 알맞아요.']
    ],
    facts: [
      ['that', '사람과 사물 모두를 가리키며 주격·목적격으로 쓰이는 관계대명사', 'This is the book ___ I bought yesterday.', 'that', 'who,whose,whom', 'that,which'],
      ['which', '사물 선행사만을 받는 관계대명사', 'The movie ___ we watched last night was exciting.', 'which', 'who,whom,whose', 'which,that'],
      ['who', '사람 선행사를 주격으로 받는 관계대명사', 'The man ___ lives next door is a doctor.', 'who', 'which,whose,whom', 'who,that'],
      ['whom', '사람 선행사를 목적격으로 받는 관계대명사', 'The student ___ the teacher praised is my friend.', 'whom', 'which,whose,what', 'whom,who,that'],
      ['whose', '뒤에 명사가 오는 소유격 관계대명사', 'The artist ___ paintings are famous lives in Paris.', 'whose', 'who,whom,which', 'whose'],
      ['which', '전치사 바로 뒤에서 사물 선행사를 받는 관계대명사', 'This is the house in ___ he lived for ten years.', 'which', 'that,who,whose', 'which'],
      ['whom', '전치사 바로 뒤에서 사람 선행사를 받는 관계대명사', 'She is the friend to ___ I gave the book.', 'whom', 'who,which,whose', 'whom'],
      ['which', '계속적 용법으로 앞 문장 전체를 받아 “그런데 그것은”으로 해석되는 관계대명사', 'He passed the exam, ___ made his parents happy.', 'which', 'that,who,whom', 'which']
    ],
    questions: [
      {
        t: 'choice', d: 'core', g: 'whose',
        q: '다음 중 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'sentence', lines: ['I met a girl ___ mother is a nurse.'] },
        choices: ['who', 'whose', 'whom', 'which', 'what'], a: 1,
        h: '선행사 a girl(사람)과 뒤의 명사 mother가 “소유” 관계예요. 빈칸 뒤에 명사가 바로 온다는 점을 확인해 보세요.',
        e: '빈칸 뒤에 명사 mother가 오고 girl과 소유 관계이므로 소유격 관계대명사 whose가 알맞아요. ① who·③ whom은 사람 선행사 뒤에 주격/목적격으로만 쓰고, ④ which는 사물 선행사에 쓰며, ⑤ what은 선행사를 포함해 쓰이므로 알맞지 않아요.'
      },
      {
        t: 'choice', d: 'core', g: 'which',
        q: '다음 중 어법상 옳지 않은 하나를 고르시오.',
        choices: ['This is the pen which writes well.', 'I know the boy who won the prize.', 'She is the woman which lives next door.', 'The bag that I bought is red.', 'This is the house in which he lives.'], a: 2,
        h: '선행사가 사람일 때 쓸 수 있는 관계대명사를 확인해 보세요.',
        e: '③의 선행사 the woman은 사람이므로 which가 아니라 who(또는 that)를 써야 해요. which는 사물 선행사에만 쓰여요. ①·④의 which/that은 사물 선행사에, ⑤는 전치사 in 뒤에 which를 쓴 옳은 문장이에요.'
      },
      {
        t: 'blank', d: 'core', g: 'whom',
        q: '다음 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'sentence', lines: ['The person ___ I called yesterday was out.'] },
        accept: ['whom', 'who', 'that'],
        h: '선행사가 the person으로 사람이고, 뒤 문장에는 주어 I와 동사 called만 있으므로 목적어 자리가 비어 있어요.',
        e: '사람 선행사를 목적격으로 받으므로 whom이 알맞아요. 구어체에서는 who나 that도 목적격으로 쓸 수 있어요.'
      },
      {
        t: 'choice', d: 'hard', g: 'whose',
        q: '다음 중 밑줄 친 부분의 쓰임이 나머지 넷과 다른 하나를 고르시오.',
        choices: ['The man <u>who</u> called you is my uncle.', 'This is the bike <u>which</u> I ride to school.', 'The girl <u>whose</u> hair is long is my cousin.', 'The book <u>that</u> lies on the desk is mine.', 'I have a friend <u>who</u> lives in Busan.'], a: 2,
        h: '각 관계대명사가 주격·목적격·소유격 중 어느 격으로 쓰였는지 따져 보세요.',
        e: '③ whose는 소유격 관계대명사로 뒤의 명사 hair를 꾸며요. ①·⑤ who는 주격, ② which는 목적격, ④ that은 주격으로 쓰였어요.'
      },
      {
        t: 'blank', d: 'hard', g: 'prep',
        q: '다음 두 문장을 관계대명사를 이용하여 한 문장으로 바꿀 때, 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'box', label: '보기', lines: ['This is the library. I often study in it.', '→ This is the library in ___ I often study.'] },
        accept: ['which'],
        h: '앞 문장의 the library(사물)를 받으면서 전치사 in 바로 뒤에 놓여야 해요. 전치사 뒤에는 that을 쓸 수 없어요.',
        e: '사물 선행사 the library를 전치사 in 뒤에서 받으므로 which를 써야 해요. “This is the library in which I often study.”가 정답 문장이에요.'
      },
      {
        t: 'choice', d: 'hard', g: 'that',
        q: '다음 대화의 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'dialogue', lines: ['A: Have you seen the movie ___ is popular these days?', 'B: Yes, I saw it with the friend ___ you introduced to me.'] },
        choices: ['that / whom', 'who / which', 'which / whose', 'whose / that', 'what / who'], a: 0,
        h: '첫 번째 빈칸은 사물 선행사 the movie 뒤의 주격, 두 번째 빈칸은 사람 선행사 the friend 뒤의 목적격이에요.',
        e: 'the movie는 사물 선행사이고 뒤에 동사 is가 오므로 주격 that/which가 필요해요. the friend는 사람 선행사이고 you introduced의 목적어가 빠져 있으므로 목적격 whom/who/that이 알맞아요. 따라서 ① that / whom이 정답이에요.'
      },
      {
        t: 'essay', d: 'essay', g: 'that',
        q: '다음 두 문장을 관계대명사를 이용하여 한 문장으로 바꾸고, that과 which의 차이를 조건에 맞게 서술하시오.',
        box: { kind: 'box', label: '보기', lines: ['The boy is my brother. He plays the guitar well.'] },
        cond: ['두 문장을 하나의 문장으로 바꿀 것', '선행사의 종류를 고려하여 관계대명사를 선택할 것', 'that과 which의 공통점과 차이점을 한 문장으로 서술할 것'],
        k: [['who', 'that'], ['사물', 'which'], ['사람']],
        model: 'The boy who(that) plays the guitar well is my brother. that은 사람과 사물 모두를 선행사로 취할 수 있지만, which는 사물만을 선행사로 취한다.',
        h: 'the boy는 사람 선행사이고 뒤 문장에서 주어 역할을 하므로 주격 who/that을 쓰세요. that과 which가 받을 수 있는 선행사의 범위를 떠올려 보세요.',
        e: '선행사가 사람이고 주격이므로 who(또는 that)로 두 문장을 이어 “The boy who plays the guitar well is my brother.”로 써야 해요. that은 사람·사물 모두 가능하지만 which는 사물만 가능하다는 점을 조건에 맞게 서술해야 해요.'
      },
      {
        t: 'essay', d: 'essay', g: 'whose',
        q: '다음 문장에서 어법상 틀린 부분을 찾아 바르게 고치고, 그 이유를 조건에 맞게 서술하시오.',
        box: { kind: 'box', label: '보기', lines: ['The woman which bag was stolen reported it to the police.'] },
        cond: ['틀린 부분을 찾아 바르게 고친 문장을 쓸 것', 'whose의 쓰임(뒤에 오는 품사)을 포함하여 서술할 것'],
        k: [['whose'], ['명사']],
        model: 'The woman whose bag was stolen reported it to the police. 선행사 the woman과 bag이 소유 관계이므로 뒤에 명사가 오는 소유격 관계대명사 whose를 써야 한다.',
        h: '선행사 the woman(사람)과 뒤의 명사 bag의 관계를 확인해 보세요. 소유 관계를 나타내는 관계대명사가 필요해요.',
        e: 'bag은 woman의 가방이므로 소유 관계예요. 소유격 관계대명사 whose는 뒤에 명사가 바로 와요. 따라서 which를 whose로 고쳐 “The woman whose bag was stolen reported it to the police.”가 옳아요.'
      }
    ]
  });

  /* ============================================================
   * en-g2 · 02 관계부사
   * ============================================================ */
  R('en-g2', 'english', '02 관계부사', {
    short: '관계부사',
    overview: '장소·시간·이유·방법을 나타내는 관계부사의 뜻과 쓰임, 「전치사 + which」로 바꿔 쓰는 방법, 뒤에 완전한 문장이 온다는 특징을 정리합니다.',
    concepts: [
      ['where', 'where — 장소의 관계부사', '장소를 나타내는 선행사 뒤에서 「~하는 곳」의 뜻을 이끌어요. in/at which로 바꿔 쓸 수 있어요.'],
      ['when', 'when — 시간의 관계부사', '시간을 나타내는 선행사 뒤에서 「~하는 때」의 뜻을 이끌어요. on/in which로 바꿔 쓸 수 있어요.'],
      ['why', 'why — 이유의 관계부사', 'the reason 뒤에서 「~하는 이유」의 뜻을 이끌어요. for which로 바꿔 쓸 수 있어요.'],
      ['how', 'how — 방법의 관계부사', '방법을 나타내며 뒤에 완전한 문장이 와요. the way와 how는 함께 쓰지 않아요.']
    ],
    lecture: {
      lead: '관계부사는 두 문장을 이어 주면서 뒤에 완전한 문장이 오는 점이 관계대명사와 달라요. 「장소=where, 시간=when, 이유=why, 방법=how」로 기억하면 쉬워요.',
      sections: [
        { kind: 'concept', title: '관계부사의 역할', html: '<p>앞의 명사(선행사)를 꾸미면서 뒤에는 주어·동사가 모두 있는 <b>완전한 문장</b>이 와요. 관계부사는 <b>「전치사 + which」</b>로 바꿔 쓸 수 있어요.</p>' },
        { kind: 'table', title: '관계부사 한눈에 보기', head: ['관계부사', '뜻', '선행사', '바꿔 쓰기'], rows: [['where', '~하는 곳', '장소 (the place 등)', 'in / at which'], ['when', '~하는 때', '시간 (the time, day 등)', 'on / in which'], ['why', '~하는 이유', 'the reason', 'for which'], ['how', '~하는 방법', 'the way', 'the way how (×)']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: 'This is the house <mark>where</mark> I was born.', ko: '이곳은 내가 태어난 집이다.' },
          { en: 'I remember the day <mark>when</mark> we first met.', ko: '나는 우리가 처음 만난 날을 기억한다.' },
          { en: 'Tell me the reason <mark>why</mark> you are late.', ko: '네가 늦은 이유를 말해 줘.' },
          { en: 'This is <mark>how</mark> I solved the problem.', ko: '이것이 내가 문제를 푼 방법이다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>관계부사 = 전치사 + which</b><br><span class="eg">This is the house where I live. = This is the house in which I live.</span>' },
        { kind: 'caution', title: '주의', html: '<b>the way와 how는 함께 쓰지 않아요.</b><br><span class="eg">This is the way how he did it. (×) → This is the way he did it. / the way in which he did it.</span>' },
        { kind: 'concept', title: '선행사의 생략', html: '<p>the time, the place, the reason은 흔히 생략하고 <b>when, where, why</b>만 남길 수 있어요.</p>' }
      ],
      points: [
        '장소 where · 시간 when · 이유 why · 방법 how',
        '관계부사 뒤에는 완전한 문장이 와요!',
        'where = in/at which, when = on/in which, why = for which',
        'the way how는 어법에 맞지 않아요.'
      ],
      tip: '뒤 문장이 완전하면 관계부사, 불완전하면 관계대명사!'
    },
    blanks: [
      ['This is the house ', ' I lived for five years.', ['where', 'in which'], '장소 선행사 the house 뒤에 완전한 문장이 오므로 장소의 관계부사 where가 필요해요.'],
      ['I remember the day ', ' we first met.', ['when', 'on which'], '시간 선행사 the day 뒤에 완전한 문장이 오므로 when을 써요.'],
      ['Tell me the reason ', ' you were late.', ['why', 'for which'], '이유의 선행사 the reason 뒤에는 why를 써요.'],
      ['This is the town ', ' my grandparents live.', ['where', 'in which'], '장소 선행사 the town 뒤에 완전한 문장이 오므로 where가 알맞아요.']
    ],
    facts: [
      ['where', '장소를 나타내는 선행사 뒤에서 「~하는 곳」의 뜻을 이끄는 관계부사', 'This is the house ___ I was born.', 'where', 'when,why,which,who', 'where,in which'],
      ['when', '시간을 나타내는 선행사 뒤에서 「~하는 때」의 뜻을 이끄는 관계부사', 'I will never forget the day ___ we first met.', 'when', 'where,why,which,who', 'when,on which'],
      ['why', 'the reason 뒤에서 「~하는 이유」의 뜻을 이끄는 관계부사', 'Can you tell me the reason ___ you were late?', 'why', 'when,where,how,which', 'why,for which'],
      ['how', '방법을 나타내며 뒤에 완전한 문장이 오는 관계부사', 'This is ___ I solved the difficult problem.', 'how', 'what,which,why,when', 'how'],
      ['where', '「in which」로 바꿔 쓸 수 있는 장소의 관계부사', 'The village ___ he grew up is very quiet.', 'where', 'when,why,that,who', 'where,in which'],
      ['when', '「on which」로 바꿔 쓸 수 있는 시간의 관계부사', 'I remember the morning ___ the news arrived.', 'when', 'where,why,which,how', 'when,on which'],
      ['where', '장소의 관계부사 where를 전치사 in 뒤에서 바꿔 쓸 때 쓰는 관계대명사', 'This is the house in ___ he lives.', 'which', 'that,who,whose,when', 'which'],
      ['why', 'the reason이 생략되어도 쓰이는 이유의 관계부사', 'That is ___ I like this book so much.', 'why', 'when,where,how,which', 'why']
    ],
    questions: [
      {
        t: 'choice', d: 'core', g: 'where',
        q: '다음 중 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'sentence', lines: ['This is the village ___ my grandfather was born.'] },
        choices: ['where', 'when', 'which', 'why', 'who'], a: 0,
        h: '선행사가 the village(장소)이고 뒤에 「주어 + 동사」가 완전하게 이어져요.',
        e: '장소 선행사 the village 뒤에 완전한 문장이 오므로 관계부사 where가 알맞아요. which를 쓰려면 in which처럼 전치사가 함께 있어야 해요.'
      },
      {
        t: 'choice', d: 'core', g: 'how',
        q: '다음 중 어법상 옳지 않은 하나를 고르시오.',
        choices: ['I remember the day when we moved here.', 'This is the school where my mother works.', 'Tell me the reason why you left early.', 'This is the way how I met her.', 'The town where I grew up is small.'], a: 3,
        h: 'the way와 how를 함께 쓰면 어떻게 되는지 생각해 보세요.',
        e: '④ the way와 how는 모두 “방법”을 나타내므로 함께 쓸 수 없어요. “This is the way I met her.” 또는 “This is how I met her.”로 고쳐야 해요.'
      },
      {
        t: 'blank', d: 'core', g: 'when',
        q: '다음 두 문장을 관계부사를 이용하여 한 문장으로 바꿀 때, 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'box', label: '보기', lines: ['I know a good restaurant. We can have lunch there.', '→ I know a good restaurant ___ we can have lunch.'] },
        accept: ['where'],
        h: '장소 the restaurant을 there 대신 관계부사로 받아요. 뒤에 「we can have lunch」라는 완전한 문장이 와요.',
        e: '장소 선행사 a good restaurant 뒤에 완전한 문장이 오므로 where를 써요. “I know a good restaurant where we can have lunch.”'
      },
      {
        t: 'choice', d: 'hard', g: 'why',
        q: '다음 대화의 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'dialogue', lines: ['A: Do you know the reason ___ she was upset?', 'B: Yes, she lost her favorite watch.'] },
        choices: ['what', 'which', 'why', 'where', 'when'], a: 2,
        h: 'the reason 뒤에 「주어(she) + 동사(was)」가 완전하게 이어져요.',
        e: '이유의 선행사 the reason 뒤에 완전한 문장이 오므로 관계부사 why가 알맞아요. which를 쓰려면 for which가 되어야 해요.'
      },
      {
        t: 'blank', d: 'hard', g: 'when',
        q: '다음 빈칸에 알맞은 말을 쓰시오. (두 가지로 쓸 수 있으면 하나만 쓰시오.)',
        box: { kind: 'sentence', lines: ['I will never forget the day ___ I received the letter.'] },
        accept: ['when', 'on which'],
        h: '시간 선행사 the day 뒤에 완전한 문장이 와요. 「전치사 + which」로 바꾸면 on which가 돼요.',
        e: '시간 선행사 the day 뒤에 완전한 문장이 오므로 when이 알맞아요. on which로 바꿔 쓸 수도 있어요.'
      },
      {
        t: 'choice', d: 'hard', g: 'where',
        q: '다음 중 밑줄 친 부분의 쓰임이 나머지 넷과 다른 하나를 고르시오.',
        choices: ['This is the house <u>where</u> he lived.', 'I remember the day <u>when</u> we first met.', 'That is the reason <u>why</u> I called you.', 'This is the town <u>where</u> I was born.', 'This is the house in <u>which</u> he lived.'], a: 4,
        h: '관계부사인지, 관계대명사인지 구분해 보세요. 전치사 뒤에 오고 뒤 문장에 빠진 부분이 있는지 확인하세요.',
        e: '⑤ in which의 which는 전치사 뒤에서 쓰인 관계대명사예요. 나머지 ①~④는 모두 관계부사(where, when, why)예요. ⑤는 「in which = where」이지만 품사는 관계대명사예요.'
      },
      {
        t: 'essay', d: 'essay', g: 'where',
        q: '관계부사 where와 when의 공통점과 차이점을 조건에 맞게 서술하시오.',
        cond: ['두 관계부사 뒤에 오는 문장의 완성 여부를 포함할 것', '각각의 선행사(장소/시간)를 예를 들어 서술할 것'],
        k: [['완전'], ['장소'], ['시간']],
        model: 'where와 when은 모두 뒤에 완전한 문장이 오는 관계부사이다. where는 장소를 나타내는 선행사 뒤에 쓰고, when은 시간을 나타내는 선행사 뒤에 쓰인다.',
        h: '뒤에 오는 절이 완전한지 불완전한지, 그리고 선행사의 의미(장소/시간)를 비교해 보세요.',
        e: '관계부사는 뒤에 완전한 문장이 온다는 공통점이 있어요. where는 the house, the town 같은 장소 선행사 뒤에, when은 the day, the time 같은 시간 선행사 뒤에 쓰여요.'
      },
      {
        t: 'essay', d: 'essay', g: 'how',
        q: '다음 문장에서 어법상 틀린 부분을 찾아 바르게 고치고, 그 이유를 조건에 맞게 서술하시오.',
        box: { kind: 'box', label: '보기', lines: ['This is the way how my father cooks pasta.'] },
        cond: ['틀린 부분을 찾아 바르게 고친 문장을 쓸 것', 'the way와 how를 함께 쓸 수 없는 이유를 서술할 것'],
        k: [['the way'], ['how']],
        model: 'This is the way my father cooks pasta. (또는 This is how my father cooks pasta.) the way와 how는 모두 “방법”의 뜻을 나타내므로 함께 쓰면 중복되어 어법에 맞지 않는다.',
        h: 'the way 뒤에 how가 오면 “방법”이라는 뜻이 두 번 반복돼요.',
        e: 'the way와 how는 모두 “방법”을 뜻하므로 함께 쓸 수 없어요. how를 빼거나 “This is how my father cooks pasta.”로 고쳐요.'
      }
    ]
  });

  /* ============================================================
   * en-r1 · 01 주제·요지 파악
   * ============================================================ */
  R('en-r1', 'english', '01 주제·요지 파악', {
    short: '주제·요지',
    overview: '글의 중심 내용인 주제와 요지를 찾고, 제목·핵심어·주제문을 통해 글쓴이의 의도를 파악하는 독해 전략을 학습합니다.',
    concepts: [
      ['topic', '주제 — 글 전체의 중심 내용', '글 전체에서 필자가 말하려는 가장 중심이 되는 내용이에요. 보통 명사형으로 나타내요.'],
      ['main', '요지 — 필자의 주장', '주제를 바탕으로 필자가 구체적으로 주장하거나 강조하는 바예요. “~하자, ~해야 한다”처럼 문장으로 나타내요.'],
      ['title', '제목 — 글의 얼굴', '글의 내용을 짧고 인상적으로 나타낸 말이에요.'],
      ['keyword', '핵심어 — 반복·강조되는 말', '글에서 자주 반복되거나 강조되어 중심 생각을 이끄는 말이에요.'],
      ['structure', '글의 구조', '처음·가운데·끝의 짜임이에요. 처음에는 화제, 가운데에는 뒷받침, 끝에는 요지가 오는 경우가 많아요.']
    ],
    lecture: {
      lead: '글의 주제와 요지는 결국 “필자가 가장 강조하는 한 가지”예요. 반복되는 말, 접속사(However, So), 처음과 끝 문장을 단서로 찾아내는 연습을 해요.',
      sections: [
        { kind: 'concept', title: '주제와 요지 구별하기', html: '<p><b>주제</b>는 글 전체의 중심 화제를, <b>요지</b>는 그에 대한 필자의 주장을 말해요.</p><p class="eg">주제: 효과적인 독해 방법<br>요지: 제목과 그림을 먼저 보고 중심 내용을 예측하며 읽어야 한다.</p>' },
        { kind: 'table', title: '중심 내용 찾기 전략', head: ['단서', '확인할 점'], rows: [['첫 문장 · 끝 문장', '글쓴이의 핵심 주장이 먼저 나오거나 정리되어 있는 경우가 많아요.'], ['반복되는 단어', '주제어·핵심어가 반복되므로 중심 생각을 알려 줘요.'], ['However · But', '그 뒤에 필자의 핵심 주장이 오는 경우가 많아요.'], ['For example · For instance', '앞의 중심 내용을 쉽게 설명하는 예시예요.']] },
        { kind: 'example', title: '주제문과 예시', items: [
          { en: 'Many students try to read every word. <mark>However</mark>, good readers first look at the title and pictures.', ko: '많은 학생이 모든 단어를 읽으려 한다. 그러나 잘 읽는 사람은 먼저 제목과 그림을 본다.' },
          { en: '<mark>For example</mark>, they skip unknown words and keep reading.', ko: '예를 들어, 그들은 모르는 단어를 건너뛰고 계속 읽는다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>However 뒤에 요지가 온다!</b> 역접 접속사 뒤에는 필자의 주장·중심 내용이 오는 경우가 많아요.' },
        { kind: 'caution', title: '주의', html: '<b>예시는 요지가 아니에요.</b> For example 뒤의 내용은 중심 생각을 돕는 구체적 사례일 뿐이에요.' }
      ],
      points: [
        '주제 = 글 전체의 중심 내용(명사형)',
        '요지 = 주제에 대한 필자의 주장(문장)',
        '반복되는 핵심어 + However/So 뒤 문장을 눈여겨보세요.',
        'For example 뒤 내용은 요지가 아니라 예시예요.'
      ],
      tip: '선택지를 고를 때는 “너무 넓거나 너무 좁은 것”을 빼고, 글 전체를 아우르는 것을 고르세요.'
    },
    blanks: [
      ['글의 중심 내용을 한 단어나 구로 나타낸 것을 ', '이라고 한다.', ['주제'], '글 전체에서 말하려는 중심 내용이에요.'],
      ['주제를 바탕으로 필자가 주장하는 바를 ', '이라고 한다.', ['요지'], '필자의 주장이 담긴 문장이에요.'],
      ['글에서 반복되거나 강조되어 중심 생각을 이끄는 말을 ', '이라고 한다.', ['핵심어'], '반복되는 단어에 주목해요.'],
      ['중심 생각을 쉽게 이해시키려고 드는 구체적인 사례를 ', '이라고 한다.', ['예시'], 'For example 뒤에 오는 내용이에요.']
    ],
    facts: [
      ['topic', '글 전체에서 필자가 말하려는 중심 내용', '글의 ___은 글 전체에서 필자가 가장 말하고 싶어 하는 중심 내용이다.', '주제', '제목,요지,소재', '주제'],
      ['main', '주제를 바탕으로 필자가 구체적으로 주장하는 바', '글의 ___은 주제를 바탕으로 필자가 구체적으로 주장하거나 강조하는 내용이다.', '요지', '소재,제목,구조', '요지'],
      ['title', '글의 내용을 한눈에 알 수 있게 짧고 인상적으로 나타낸 말', '글의 내용을 짧고 인상적으로 나타낸 말을 ___이라고 한다.', '제목', '요지,소재,주제', '제목'],
      ['keyword', '글에서 반복되거나 강조되어 중심 생각을 이끄는 말', '글에서 자주 반복되거나 강조되어 중심 생각을 이끄는 말을 ___이라 한다.', '핵심어', '접속사,예시,인용', '핵심어'],
      ['structure', '글의 처음·가운데·끝이 짜인 방식', '글의 처음·가운데·끝의 짜임을 ___이라 한다.', '글의 구조', '글의 제재,요지', '글의 구조,구조'],
      ['structure', '문단의 중심 생각을 담고 있는 문장', '문단에서 중심 내용을 담고 있는 문장을 ___이라 한다.', '주제문', '예시문,인용문', '주제문'],
      ['topic', '중심 생각을 쉽게 이해하도록 돕기 위해 글에 드는 구체적인 사례', '중심 생각을 쉽게 이해하도록 돕기 위해 글에 드는 구체적인 사례를 ___이라고 한다.', '예시', '근거,인용,요지', '예시'],
      ['main', '글의 중심 내용을 짧게 줄여 정리한 것', '글의 중심 내용을 짧게 줄여 정리한 것을 ___이라고 한다.', '요약', '인용,추론,묘사', '요약']
    ],
    questions: [
      {
        t: 'choice', d: 'core', g: 'topic',
        q: '다음 글의 주제로 가장 알맞은 것은?',
        box: { kind: 'passage', lines: ['Many students think they must read every word to understand a text. However, good readers first look at the title, pictures, and first sentences to guess the main idea. They also skip words they do not know and keep reading. This helps them understand the whole text faster and better.'] },
        choices: ['효과적인 독해를 위한 미리보기와 핵심 파악 방법', '모르는 단어를 모두 외워야 하는 이유', '영어 시험에서 시간을 줄이는 마법의 공식', '제목과 그림이 글 이해를 방해하는 이유', '읽기 속도보다 정확성이 더 중요하다는 주장'], a: 0,
        h: '첫 문장 뒤의 However에 주목해 보세요. 글쓴이는 “good readers”가 하는 일을 설명하고 있어요.',
        e: '글은 잘 읽는 사람이 제목·그림·첫 문장을 미리 보고 중심 내용을 예측하며 모르는 단어를 건너뛴다고 설명해요. 따라서 “효과적인 독해를 위한 미리보기와 핵심 파악 방법”이 주제로 가장 알맞아요.'
      },
      {
        t: 'choice', d: 'core', g: 'main',
        q: '다음 글의 요지로 가장 알맞은 것을 고르시오.',
        box: { kind: 'passage', lines: ['We often throw away things that can still be used. Before buying something new, ask yourself whether you really need it. Repairing a broken toy or sharing books with friends can save money and protect the environment.'] },
        choices: ['필요한지 먼저 생각하고 재사용·수리로 자원을 아끼자.', '새 물건을 자주 사야 경제가 발전한다.', '장난감은 고치지 말고 바로 버리는 것이 좋다.', '친구와 책을 나누면 돈을 벌 수 있다.', '환경을 지키려면 물건을 전혀 사지 말아야 한다.'], a: 0,
        h: '첫 문장의 문제점(“throw away”) 뒤에 글쓴이가 제안하는 행동에 주목하세요.',
        e: '글쓴이는 새것을 사기 전에 정말 필요한지 묻고, 고치거나 나누어 쓰자고 제안해요. ⑤처럼 지나치게 단정한 선택지는 요지로 알맞지 않아요.'
      },
      {
        t: 'blank', d: 'core', g: 'keyword',
        q: '다음 글에서 필자가 강조하는 핵심어를 영어 단어 하나로 쓰시오.',
        box: { kind: 'passage', lines: ['Sleep is not wasted time. While we sleep, our brain organizes what we learned during the day. So students who sleep well remember better.'] },
        accept: ['sleep', '수면', '잠'],
        h: '첫 문장과 마지막 문장에서 반복되는 단어를 찾아보세요.',
        e: 'sleep(수면)이 첫 문장과 “sleep well”에서 반복되며, 잠이 학습 내용을 정리해 기억을 돕는다는 중심 내용을 이끌어요.'
      },
      {
        t: 'choice', d: 'hard', g: 'title',
        q: '다음 글의 제목으로 가장 알맞은 것은?',
        box: { kind: 'passage', lines: ['Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still safe to eat. Its low water content and natural acidity stop bacteria from growing.'] },
        choices: ['The Secret of Honey That Never Spoils', 'How to Keep Bees in Egypt', 'Why Archaeologists Study Tombs', 'The History of Sugar', 'How to Make Honey at Home'], a: 0,
        h: '첫 문장 “Honey never spoils.”가 글 전체의 중심 내용이에요.',
        e: '글은 꿀이 상하지 않는 이유(낮은 수분 함량과 산성)를 설명해요. 따라서 ① “The Secret of Honey That Never Spoils”가 제목으로 가장 알맞아요.'
      },
      {
        t: 'choice', d: 'hard', g: 'structure',
        q: '다음 글을 통해 추론할 수 있는 내용으로 가장 알맞은 것은?',
        box: { kind: 'passage', lines: ['Tom got up late. He skipped breakfast and ran to the bus stop. But the bus had already left. He looked at his watch and sighed.'] },
        choices: ['Tom은 지각할 것 같아 걱정하고 있다.', 'Tom은 아침을 넉넉히 먹고 나왔다.', 'Tom은 버스를 기다리며 웃고 있다.', 'Tom은 학교에 가지 않기로 마음먹었다.', 'Tom은 친구와 약속이 있어 나왔다.'], a: 0,
        h: '“늦잠 → 뛰어감 → 버스 놓침 → 한숨”의 흐름과 그의 행동을 이어 보세요.',
        e: 'Tom은 늦게 일어나 뛰어갔지만 버스를 놓쳤고 시계를 보며 한숨을 쉬었어요. 이 흐름으로 보아 지각할 것 같아 걱정하는 상황임을 추론할 수 있어요.'
      },
      {
        t: 'blank', d: 'hard', g: 'structure',
        q: '다음 글의 빈칸에 들어갈 접속사로 알맞은 말을 쓰시오.',
        box: { kind: 'passage', lines: ['Some people think carrots help you see in the dark. ___, this is not true. Carrots are healthy, but they cannot give you special night vision.'] },
        accept: ['however', 'but'],
        h: '앞 내용(당근이 어둠 속 시력을 돕는다)과 뒤 내용(사실이 아니다)의 관계를 보세요. 역접을 나타내는 접속사가 필요해요.',
        e: '앞의 생각과 반대되는 내용이 이어지므로 역접의 접속사 However(또는 But)가 알맞아요.'
      },
      {
        t: 'essay', d: 'essay', g: 'main',
        q: '다음 글의 요지를 조건에 맞게 우리말로 서술하시오.',
        box: { kind: 'passage', lines: ['Many people keep checking their phones every few minutes. This makes it hard to focus on homework or conversations. Try putting your phone in another room while you study or talk with friends.'] },
        cond: ['글쓴이의 주장을 우리말 한 문장으로 쓸 것', '공부하거나 대화할 때 어떻게 해야 하는지 포함할 것'],
        k: [['휴대폰', '스마트폰', '핸드폰'], ['다른 방', '치워', '멀리', '보관']],
        model: '공부하거나 친구와 대화할 때 집중을 방해하는 휴대폰을 다른 방에 두는 것이 좋다.',
        h: '마지막 문장 “Try putting your phone in another room…”이 글쓴이의 제안이에요.',
        e: '글쓴이는 휴대폰을 자주 확인하면 집중하기 어렵다며, 공부하거나 대화할 때 휴대폰을 다른 방에 두라고 제안해요.'
      },
      {
        t: 'essay', d: 'essay', g: 'keyword',
        q: '다음 글을 읽고 글의 핵심어를 영어 단어로 쓰고, 그렇게 생각한 이유를 조건에 맞게 서술하시오.',
        box: { kind: 'passage', lines: ['Walking is one of the easiest ways to stay healthy. It needs no special tools, and you can do it anywhere. Just thirty minutes of walking a day can make your heart stronger.'] },
        cond: ['핵심어를 영어 단어 하나로 쓸 것', '글이 핵심어를 중심으로 어떻게 전개되는지 포함할 것'],
        k: [['walk', 'walking', '걷기'], ['건강', 'healthy', 'heart', '심장']],
        model: 'walking — 글은 걷기가 특별한 도구 없이 어디서나 할 수 있는 가장 쉬운 건강 유지 방법이며, 하루 30분 걷기가 심장을 건강하게 만든다고 설명하므로 핵심어는 walking이다.',
        h: '첫 문장에서 이미 핵심어가 나와 있어요. 그 단어가 마지막 문장에서 다시 강조돼요.',
        e: 'walking이 첫 문장과 마지막 문장에서 반복되며 걷기의 장점과 효과를 중심으로 글이 전개돼요.'
      }
    ]
  });

  /* ============================================================
   * en-v1 · 01 혼동 어휘
   * ============================================================ */
  R('en-v1', 'english', '01 혼동 어휘', {
    short: '혼동 어휘',
    overview: '철자와 발음이 비슷해 헷갈리기 쉬운 어휘를 뜻과 예문으로 구분하고, 문맥에 맞는 어휘를 고르는 힘을 기릅니다.',
    concepts: [
      ['affect', 'affect / effect', 'affect는 동사(영향을 주다), effect는 명사(영향, 결과)예요.'],
      ['adapt', 'adapt / adopt', 'adapt는 적응하다, adopt는 채택하다·입양하다예요.'],
      ['quiet', 'quiet / quite', 'quiet는 조용한(형용사), quite는 꽤(부사)예요.'],
      ['lose', 'lose / loose', 'lose는 잃다(동사), loose는 느슨한(형용사)이에요.'],
      ['principal', 'principal / principle', 'principal은 주요한·교장, principle은 원칙이에요.']
    ],
    lecture: {
      lead: '시험에는 철자가 비슷하거나 발음이 비슷한 어휘를 문맥에 맞게 고르는 문제가 자주 나와요. 품사와 뜻을 짝지어 기억하면 헷갈리지 않아요.',
      sections: [
        { kind: 'table', title: '꼭 구분해야 할 혼동 어휘', head: ['어휘', '뜻 · 품사', '예문'], rows: [['affect / effect', '영향을 주다(동) / 영향(명)', 'Noise affects my sleep. / It had a bad effect on me.'], ['adapt / adopt', '적응하다 / 채택하다', 'She adapted to the new school. / They adopted a new rule.'], ['quiet / quite', '조용한(형) / 꽤(부)', 'Please be quiet. / It is quite easy.'], ['lose / loose', '잃다(동) / 느슨한(형)', 'Don’t lose your ticket. / The shoes are loose.'], ['principal / principle', '주요한·교장 / 원칙', 'the principal reason / a basic principle']] },
        { kind: 'example', title: '문맥으로 구분하기', items: [
          { en: 'Lack of sleep can <mark>affect</mark> your grades.', ko: '수면 부족은 성적에 영향을 줄 수 있다.' },
          { en: 'We should <mark>adopt</mark> a new habit to save water.', ko: '우리는 물을 아끼기 위해 새로운 습관을 도입해야 한다.' }
        ] },
        { kind: 'point', title: 'Point', html: '빈칸 앞뒤로 <b>품사</b>를 먼저 확인하세요. 동사 자리인지, 명사 자리인지, 형용사 자리인지 알면 답이 보여요.' },
        { kind: 'caution', title: '주의', html: '소유격 뒤나 관사 뒤에는 <b>명사</b>(effect, principle)가 와요. to 뒤에는 동사(adapt, adopt)가 와요.' }
      ],
      points: [
        'affect(동, 영향을 주다) · effect(명, 영향)',
        'adapt(적응하다) · adopt(채택하다, 입양하다)',
        'quiet(조용한) · quite(꽤)',
        'lose(잃다) · loose(느슨한)',
        'principal(주요한·교장) · principle(원칙)'
      ],
      tip: '빈칸의 품사(명사·동사·형용사·부사)를 먼저 정하고 선택지를 지워 보세요.'
    },
    blanks: [
      ['Lack of sleep can ', ' your health.', ['affect'], '조동사 can 뒤에는 동사원형이 와요. “영향을 주다”는 affect예요.'],
      ['She quickly ', ' to the new school.', ['adapted'], '“적응하다”는 adapt, 과거형 adapted가 들어가요.'],
      ['Please be ', ' in the library.', ['quiet'], 'be동사 뒤에 오는 “조용한”은 형용사 quiet이에요.'],
      ['It is ', ' cold outside today.', ['quite'], '형용사 cold를 꾸미는 “꽤”는 부사 quite예요.']
    ],
    facts: [
      ['affect', '“영향을 주다”라는 뜻의 동사', 'Lack of sleep can ___ your health.', 'affect', 'effect,affects,effective', 'affect'],
      ['effect', '“영향, 결과”라는 뜻의 명사', 'The new rule had a good ___ on students.', 'effect', 'affect,effective,affects', 'effect'],
      ['adapt', '“적응하다”라는 뜻의 동사', 'It takes time to ___ to a new environment.', 'adapt', 'adopt,adept,adjust', 'adapt'],
      ['adopt', '“채택하다, 입양하다”라는 뜻의 동사', 'The school decided to ___ a new teaching method.', 'adopt', 'adapt,adept,affect', 'adopt'],
      ['quiet', '“조용한”이라는 뜻의 형용사', 'Please keep ___ while others are studying.', 'quiet', 'quite,quit,quietly', 'quiet'],
      ['quite', '“꽤, 상당히”라는 뜻의 부사', 'The test was ___ difficult for the students.', 'quite', 'quiet,quit,quietly', 'quite'],
      ['lose', '“잃다, 잃어버리다”라는 뜻의 동사', 'Be careful not to ___ your student ID card.', 'lose', 'loose,loss,lost', 'lose'],
      ['principle', '“원칙”이라는 뜻의 명사', 'Honesty is an important ___ in our class.', 'principle', 'principal,principally,principals', 'principle']
    ],
    questions: [
      {
        t: 'choice', d: 'core', g: 'affect',
        q: '다음 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'sentence', lines: ['Too much screen time can ___ your eyes.'] },
        choices: ['affect', 'effect', 'effective', 'affects', 'effectively'], a: 0,
        h: '조동사 can 뒤에는 동사원형이 와요. “영향을 주다”라는 뜻의 동사를 골라 보세요.',
        e: 'can 뒤에는 동사원형이 오고 “영향을 주다”는 affect예요. effect는 명사(영향), effective는 형용사(효과적인)예요.'
      },
      {
        t: 'choice', d: 'core', g: 'adapt',
        q: '다음 중 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'sentence', lines: ['The students tried to ___ to the new school rules.'] },
        choices: ['adopt', 'adapt', 'adept', 'affect', 'accept'], a: 1,
        h: '뒤에 “to”가 있어요. “~에 적응하다”는 adapt to예요.',
        e: '“~에 적응하다”는 adapt to이고, adopt는 “채택하다”예요. adept는 “능숙한”이라는 형용사예요.'
      },
      {
        t: 'blank', d: 'core', g: 'quiet',
        q: '다음 빈칸에 들어갈 말을 쓰시오.',
        box: { kind: 'sentence', lines: ['It is ___ cold outside today.'] },
        accept: ['quite'],
        h: '형용사 cold를 꾸며 주는 “꽤”라는 부사가 필요해요. quiet(조용한)와 철자가 비슷해요.',
        e: '“꽤, 상당히”는 부사 quite예요. quiet는 “조용한”이라는 형용사로 쓰임이 달라요.'
      },
      {
        t: 'choice', d: 'hard', g: 'principal',
        q: '다음 중 어법상 옳은 것은?',
        choices: ['My teacher gave me quite a good advice.', 'The principle reason for his failure was laziness.', 'Please don’t loose your umbrella.', 'Our school adopted a new uniform rule.', 'I adapted a puppy from the animal shelter.'], a: 3,
        h: '각 문장에서 쓰인 단어에 알맞은 뜻과 품사를 대입해 보세요.',
        e: '④ “새 교복 규정을 채택하다”는 adopt이므로 “adopted a new uniform rule”은 옳아요. ②는 principal(주요한), ③은 lose(잃다), ⑤는 adopt(입양하다), ①은 advice가 불가산명사라 “such good advice” 등으로 고쳐야 해요.'
      },
      {
        t: 'choice', d: 'hard', g: 'affect',
        q: '다음 대화의 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'dialogue', lines: ['A: Do you think music has a good ___ on your mood?', 'B: Yes, it really helps me relax.'] },
        choices: ['affect', 'effect', 'affects', 'affecting', 'effective'], a: 1,
        h: '관사 a와 전치사 on 사이에는 어떤 품사가 와야 할까요?',
        e: 'a와 on 사이에는 명사가 와야 해요. “영향”이라는 명사 effect가 알맞아요. “have an effect on ~”은 “~에 영향을 미치다”라는 구예요.'
      },
      {
        t: 'blank', d: 'hard', g: 'lose',
        q: '다음 문장에서 어법상 틀린 단어를 바르게 고쳐 쓰시오.',
        box: { kind: 'sentence', lines: ['I hope I don’t loose my new watch again.'] },
        accept: ['lose'],
        h: '“잃어버리다”는 동사 lose예요. loose는 “느슨한”이라는 형용사예요.',
        e: 'don’t 뒤에는 동사원형이 와야 해요. “잃다”라는 뜻의 lose를 써야 하므로 loose를 lose로 고쳐요.'
      },
      {
        t: 'essay', d: 'essay', g: 'adapt',
        q: '다음 문장에서 어법상 틀린 부분을 찾아 바르게 고치고, 그 이유를 조건에 맞게 서술하시오.',
        box: { kind: 'box', label: '보기', lines: ['She decided to adopt to her new neighborhood quickly.'] },
        cond: ['틀린 부분을 찾아 바르게 고친 문장을 쓸 것', 'adapt와 adopt의 뜻 차이를 포함하여 서술할 것'],
        k: [['adapt'], ['적응'], ['adopt']],
        model: 'She decided to adapt to her new neighborhood quickly. “~에 적응하다”는 adapt to이고, adopt는 “채택하다·입양하다”라는 뜻이라 문맥에 맞지 않는다.',
        h: '“새 동네에 적응하다”를 영어로 하면 adapt to예요. adopt와 헷갈리지 않도록 하세요.',
        e: 'adopt to는 어법에 맞지 않아요. “~에 적응하다”는 adapt to이므로 adopt를 adapt로 고쳐야 해요.'
      },
      {
        t: 'essay', d: 'essay', g: 'principal',
        q: '다음 두 단어의 뜻과 품사를 조건에 맞게 서술하시오.',
        box: { kind: 'box', label: '보기', lines: ['principal / principle'] },
        cond: ['두 단어의 뜻과 품사를 모두 쓸 것', '각 단어를 사용한 예문을 하나씩 포함할 것'],
        k: [['principal'], ['principle'], ['원칙']],
        model: 'principal은 “주요한, 교장”이라는 뜻의 형용사·명사이고, principle은 “원칙”이라는 뜻의 명사이다. 예: The principal reason is cost. / It is a matter of principle.',
        h: 'principal에는 “주요한·교장”, principle에는 “원칙”이라는 뜻이 있어요.',
        e: 'principal은 형용사로 “주요한”, 명사로 “교장”, principle은 명사로 “원칙”이라는 뜻이에요.'
      }
    ]
  });

  /* ============================================================
   * en-w1 · 01 문장 바로잡기와 영작
   * ============================================================ */
  R('en-w1', 'english', '01 문장 바로잡기와 영작', {
    short: '문장과 영작',
    overview: '영어 문장에서 자주 틀리는 부분(수일치·시제·품사·어순)을 바로잡고, 주어진 조건에 맞게 주제문을 완성하는 쓰기 학습입니다.',
    concepts: [
      ['agreement', '주어와 동사의 수 일치', '주어가 3인칭 단수이면 현재 동사에 -s(-es)를 붙여요.'],
      ['tense', '시제 일치', '한 문장 안의 시제와 시간 표현(ago, yesterday 등)이 맞아야 해요.'],
      ['wordorder', '어순', '영어는 「주어 + 동사 + 목적어」 순서를 지켜요. 의문문은 「의문사 + 조동사 + 주어 + 동사」예요.'],
      ['part', '품사 구분', '형용사는 명사를 꾸미고, 부사는 동사·형용사를 꾸며요.'],
      ['write', '주제문 쓰기', '주제문은 중심 생각을 담은 한 문장으로 쓰고, 이유나 예시로 뒷받침해요.']
    ],
    lecture: {
      lead: '영작은 어려운 단어를 쓰는 것이 아니라, 틀리지 않는 문장을 쓰는 것이 먼저예요. 주어와 동사, 시제, 어순, 품사 네 가지를 점검하면 대부분의 오류를 잡을 수 있어요.',
      sections: [
        { kind: 'table', title: '자주 틀리는 문장 바로잡기', head: ['오류 유형', '잘못된 문장', '바른 문장'], rows: [['수 일치', 'She like apples.', 'She likes apples.'], ['시제', 'I go to Busan yesterday.', 'I went to Busan yesterday.'], ['품사', 'He runs very quick.', 'He runs very quickly.'], ['어순', 'I very like this song.', 'I like this song very much.']] },
        { kind: 'example', title: '주제문으로 문단 완성하기', items: [
          { en: '<mark>I believe every student should do at least one sport.</mark> First, sports keep us healthy. Second, we learn how to work with others.', ko: '나는 모든 학생이 적어도 한 가지 운동을 해야 한다고 생각한다. 첫째, 운동은 우리를 건강하게 유지해 준다. 둘째, 우리는 다른 사람들과 함께 일하는 법을 배운다.' }
        ] },
        { kind: 'point', title: 'Point', html: '문장을 다 쓰고 나면 <b>① 주어-동사 수 일치 ② 시제 ③ 어순 ④ 단수·복수</b> 순서로 스스로 검토하세요.' },
        { kind: 'caution', title: '주의', html: '“very much”는 <b>동사 뒤 목적어 뒤</b>에 와요. “I very like it.”은 어순이 틀린 문장이에요.' }
      ],
      points: [
        '현재 시제 3인칭 단수 동사에 -s(-es)',
        'yesterday, ago → 과거 시제',
        '형용사 vs 부사: runs quickly, a quick runner',
        'very like (×) → like ~ very much'
      ],
      tip: '주제문 작성은 “내 주장 한 문장 + 이유/예시 2문장” 구조로 쓰면 빈칸 없이 설득력 있어요.'
    },
    blanks: [
      ['She ', ' apples after dinner.', ['likes'], '주어 She는 3인칭 단수이므로 like에 -s를 붙여요.'],
      ['I ', ' to Busan yesterday.', ['went', 'traveled', 'travelled'], 'yesterday가 있으므로 과거 시제 went가 필요해요.'],
      ['He runs very ', '.', ['quickly', 'fast'], '동사 runs를 꾸미는 부사가 와야 해요.'],
      ['I like this song very ', '.', ['much'], '“매우 좋아하다”는 like ~ very much 어순이에요.']
    ],
    facts: [
      ['agreement', '주어가 3인칭 단수일 때 현재 동사에 붙이는 어미', 'She ___ apples after dinner. (like)', 'likes', 'like,liking,liked', 'likes'],
      ['tense', 'yesterday처럼 과거를 나타내는 말과 함께 쓰는 시제', 'I ___ to Busan yesterday. (go)', 'went', 'go,goes,going', 'went'],
      ['wordorder', '동사를 꾸밀 때 동사 뒤에 쓰는 “매우”의 올바른 어순', 'I like this song very ___.', 'much', 'many,more,most', 'much'],
      ['part', '동사 runs를 꾸며 주기 위해 쓰는 품사', 'He runs very ___. (quick)', 'quickly', 'quick,quicker,quickness', 'quickly'],
      ['agreement', '복수 주어와 함께 쓰는 현재형 be동사', 'The books ___ on the desk. (be)', 'are', 'is,am,was', 'are'],
      ['tense', '“~한 지 3년이 되었다”를 현재완료로 쓸 때 쓰는 표현', 'I ___ lived here for three years.', 'have', 'has,had,having', 'have'],
      ['wordorder', '의문문에서 조동사 바로 뒤에 오는 요소', 'Where ___ you go last Sunday?', 'did', 'do,does,was', 'did'],
      ['part', '명사 runner를 꾸미는 품사', 'He is a ___ runner. (quick)', 'quick', 'quickly,quicker,quickness', 'quick']
    ],
    questions: [
      {
        t: 'choice', d: 'core', g: 'agreement',
        q: '다음 중 어법상 옳은 문장을 고르시오.',
        choices: ['She like apples very much.', 'They goes to school by bus.', 'My brother play the guitar well.', 'He has two sisters.', 'The students is in the classroom.'], a: 3,
        h: '주어가 3인칭 단수인지 복수인지 확인하고 동사의 형태를 맞춰 보세요.',
        e: '④ He는 3인칭 단수이므로 has가 옳아요. ① She likes, ② They go, ③ My brother plays, ⑤ The students are로 고쳐야 해요.'
      },
      {
        t: 'choice', d: 'core', g: 'tense',
        q: '다음 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'sentence', lines: ['I ___ my homework an hour ago.'] },
        choices: ['finish', 'finishes', 'finished', 'will finish', 'finishing'], a: 2,
        h: 'an hour ago는 “한 시간 전”이라는 과거 시간 표현이에요.',
        e: 'an hour ago가 있으므로 과거 시제 finished가 알맞아요.'
      },
      {
        t: 'blank', d: 'core', g: 'part',
        q: '다음 문장에서 어법상 틀린 부분을 바르게 고쳐 쓰시오.',
        box: { kind: 'sentence', lines: ['He runs very quick.'] },
        accept: ['quickly'],
        h: '동사 runs를 꾸며 주는 말은 부사가 되어야 해요.',
        e: '동사 runs를 꾸미므로 형용사 quick이 아니라 부사 quickly로 고쳐야 해요.'
      },
      {
        t: 'choice', d: 'hard', g: 'wordorder',
        q: '다음 문장의 어색하거나 틀린 부분을 바르게 고친 것은?',
        box: { kind: 'sentence', lines: ['I very like this song.'] },
        choices: ['I like very this song.', 'I like this song very much.', 'Very I like this song.', 'I very much this song like.', 'I am very like this song.'], a: 1,
        h: '“매우”에 해당하는 very much는 목적어 뒤에 와요.',
        e: '“I like this song very much.”가 올바른 어순이에요. very는 형용사·부사를 꾸미고, 동사를 강조할 때는 very much를 목적어 뒤에 써요.'
      },
      {
        t: 'choice', d: 'hard', g: 'tense',
        q: '다음 대화의 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'dialogue', lines: ['A: Where did you go last Sunday?', 'B: I ___ to the science museum with my family.'] },
        choices: ['go', 'goes', 'went', 'gone', 'will go'], a: 2,
        h: '질문이 did로 시작하는 과거 시제예요. 대답도 과거 시제로 맞춰요.',
        e: '질문이 “Where did you go ~?”로 과거 시제이므로 대답도 과거 시제 went를 써야 해요.'
      },
      {
        t: 'blank', d: 'hard', g: 'wordorder',
        q: '다음 문장을 의문문으로 바꿀 때 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'box', label: '보기', lines: ['She goes to school by bus.', '→ ___ she go to school by bus?'] },
        accept: ['does'],
        h: '주어가 3인칭 단수(She)이고 현재 시제이므로 조동사 does를 써요. 본동사는 원형 go가 돼요.',
        e: '3인칭 단수 현재 의문문은 “Does + 주어 + 동사원형 ~?” 구조예요. 따라서 Does가 알맞아요.'
      },
      {
        t: 'essay', d: 'essay', g: 'write',
        q: '다음 주제로 주제문을 포함한 짧은 문단을 조건에 맞게 영작하시오.',
        box: { kind: 'box', label: '주제', lines: ['Students should do some exercise every day.'] },
        cond: ['주제문(중심 생각)을 첫 문장으로 쓸 것', '이유를 나타내는 문장을 두 개 이상 쓸 것', 'First, Second 같은 연결어를 사용할 것'],
        k: [['exercise', '운동'], ['first'], ['second'], ['health', 'healthy', '건강', 'stress', '스트레스']],
        model: 'Students should do some exercise every day. First, exercise makes our body strong and healthy. Second, it helps us reduce stress from studying. So we should make time to move every day.',
        h: '첫 문장에 주제를 그대로 살리고, “First, … Second, …”로 이유를 이어 보세요.',
        e: '주제문을 첫 문장으로 쓰고, 이유 두 가지를 First/Second로 연결하면 조건에 맞는 문단이 돼요. 운동의 신체적·정신적 효과를 이유로 쓰면 좋아요.'
      },
      {
        t: 'essay', d: 'essay', g: 'agreement',
        q: '다음 우리말을 조건에 맞게 영작하시오.',
        box: { kind: 'box', label: '우리말', lines: ['내 여동생은 매일 저녁 피아노를 친다.'] },
        cond: ['주어와 동사의 수를 일치시킬 것', '시간을 나타내는 표현 every evening을 포함할 것'],
        k: [['sister'], ['plays', 'practices', 'practises'], ['piano'], ['every evening', 'every night']],
        model: 'My sister plays the piano every evening.',
        h: '주어가 3인칭 단수(My sister)이므로 동사에 -s를 붙여요. “피아노를 치다”는 play the piano예요.',
        e: '“My sister”는 3인칭 단수이므로 play가 아니라 plays를 써야 해요. “My sister plays the piano every evening.”이 정답이에요.'
      }
    ]
  });

  /* ============================================================
   * en-e1 · 01 중3 2학기 기말 — 관계대명사·가정법
   * ============================================================ */
  R('en-e1', 'english', '01 관계대명사·가정법', {
    short: '관계대명사·가정법',
    overview: '중3 2학기 기말 범위의 핵심인 관계대명사와 가정법(가정법 과거·과거완료)을 시험 포인트 중심으로 정리합니다.',
    concepts: [
      ['relative', '관계대명사', '선행사와 뒤 문장의 격을 보고 who, which, whom, whose, that을 고릅니다.'],
      ['if-past', '가정법 과거', 'If + 주어 + 과거동사, 주어 + would/could/should + 동사원형 — 현재 사실의 반대를 가정해요.'],
      ['if-pastperf', '가정법 과거완료', 'If + 주어 + had + 과거분사, 주어 + would/could/should + have + 과거분사 — 과거 사실의 반대를 가정해요.'],
      ['wish', 'I wish + 가정법', '이루기 어려운 소망은 I wish I were / I wish I could ~로 써요.']
    ],
    lecture: {
      lead: '중3 2학기 기말고사에서 관계대명사와 가정법은 매번 반드시 출제되는 단원이에요. 관계대명사는 “선행사 + 격”, 가정법은 “시제 한 단계 뒤로”로 정리해요.',
      sections: [
        { kind: 'table', title: '가정법 한눈에 보기', head: ['구분', 'If절', '주절', '의미'], rows: [['가정법 과거', 'If + 주어 + 과거동사 (were)', 'would/could/should + 동사원형', '현재 사실의 반대'], ['가정법 과거완료', 'If + 주어 + had + p.p.', 'would/could/should + have + p.p.', '과거 사실의 반대']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: '<mark>If I were</mark> a bird, I <mark>could fly</mark> to you.', ko: '내가 새라면 너에게 날아갈 수 있을 텐데.' },
          { en: '<mark>If it had not rained</mark> yesterday, we <mark>would have gone</mark> on a picnic.', ko: '어제 비가 오지 않았다면 우리는 소풍을 갔을 텐데.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>가정법 과거에서 be동사는 주어와 관계없이 were를 써요.</b><br><span class="eg">If I were you, I would take the bus.</span>' },
        { kind: 'caution', title: '주의', html: '<b>가정법 과거완료의 if절은 had + 과거분사</b>, 주절은 would have + 과거분사예요. 시제를 섞어 쓰지 않도록 주의하세요.<br><span class="eg">If I had known it, I would have told you.</span>' },
        { kind: 'concept', title: 'I wish + 가정법', html: '<p>현재 이루기 어려운 소망은 <b>I wish + 과거형</b>, 과거에 대한 후회는 <b>I wish + had + p.p.</b>로 써요.</p><p class="eg">I wish I <mark>were</mark> taller. / I wish I <mark>had studied</mark> harder.</p>' }
      ],
      points: [
        '관계대명사: 선행사 종류 + 뒤 문장의 빠진 자리(격) 확인',
        '가정법 과거: If + 과거동사, would + 동사원형 (현재 반대)',
        '가정법 과거완료: If + had p.p., would have p.p. (과거 반대)',
        'be동사는 were, I wishI were / I wish I had p.p.'
      ],
      tip: '가정법 문제는 조건절과 주절의 시제를 한 단계 뒤로 앞당겼는지 확인하면 정답이 보여요.'
    },
    blanks: [
      ['If I ', ' you, I would apologize first.', ['were'], '가정법 과거에서 be동사는 주어와 관계없이 were를 써요.'],
      ['If it hadn’t rained, we ', ' to the park.', ['would have gone', 'would have gone out'], '가정법 과거완료의 주절은 would have + 과거분사예요.'],
      ['This is the boy ', ' won the first prize.', ['who', 'that'], '사람 선행사 + 주격 관계대명사예요.'],
      ['I wish I ', ' more free time.', ['had'], '현재 사실의 반대 소망은 I wish + 과거형이에요.']
    ],
    facts: [
      ['if-past', '현재 사실의 반대를 가정하는 가정법 과거에서 주절에 쓰는 조동사 + 동사원형', 'If I were rich, I ___ travel around the world.', 'would', 'will,can,should have', 'would'],
      ['if-past', '가정법 과거의 if절에서 주어와 관계없이 쓰는 be동사', 'If I ___ you, I would try again.', 'were', 'was,am,is', 'were'],
      ['if-pastperf', '과거 사실의 반대를 가정하는 가정법 과거완료의 if절 형태', 'If she ___ known the news, she would have called you.', 'had', 'has,have,would', 'had'],
      ['if-pastperf', '가정법 과거완료의 주절에서 쓰는 would 뒤의 형태', 'If it had been sunny, we would ___ gone hiking.', 'have', 'has,had,be', 'have'],
      ['wish', '이루기 어려운 현재의 소망을 나타내는 I wish 뒤 동사 시제', 'I wish I ___ taller. (be)', 'were', 'was,am,is', 'were'],
      ['wish', '과거에 하지 못한 일을 후회할 때 I wish 뒤에 쓰는 형태', 'I wish I ___ studied harder for the test.', 'had', 'have,has,would', 'had'],
      ['if-past', '가정법 과거 if절에서 현재 사실을 반대로 가정할 때 쓰는 시제', 'If I ___ a car, I would drive you home. (have)', 'had', 'have,has,will have', 'had'],
      ['if-pastperf', '가정법 과거완료에서 조건절을 이끄는 접속사', '___ I had known it, I would have told you.', 'if', 'when,because,although', 'if']
    ],
    questions: [
      {
        t: 'choice', d: 'core', g: 'if-past',
        q: '다음 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'sentence', lines: ['If I ___ a bird, I would fly to you.'] },
        choices: ['am', 'was', 'were', 'have been', 'will be'], a: 2,
        h: '가정법 과거 문장이에요. if절의 be동사는 주어와 관계없이 어떤 형태를 쓸까요?',
        e: '가정법 과거에서 be동사는 주어와 관계없이 were를 써요. “If I were a bird, I would fly to you.”가 옳은 문장이에요.'
      },
      {
        t: 'choice', d: 'core', g: 'if-pastperf',
        q: '다음 중 어법상 옳은 것은?',
        choices: ['If I had known it, I would tell you.', 'If it had not rained, we would have gone out.', 'If she were sick, she would have stayed home.', 'I wish I am taller.', 'If I will be you, I would not go.'], a: 1,
        h: '가정법 과거완료는 if절이 had p.p., 주절이 would have p.p.예요.',
        e: '②는 과거 사실의 반대를 가정하는 가정법 과거완료로 옳아요. ①은 would have told, ③은 If she had been sick, ④는 I wish I were, ⑤는 If I were you로 고쳐야 해요.'
      },
      {
        t: 'blank', d: 'core', g: 'if-pastperf',
        q: '다음 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'sentence', lines: ['If it hadn’t rained yesterday, we ___ have gone on a picnic.'] },
        accept: ['would'],
        h: '가정법 과거완료의 주절은 “would/could/should + have + 과거분사” 형태예요.',
        e: '과거 사실의 반대를 가정하는 가정법 과거완료의 주절이므로 would가 들어가요. “would have gone”이 완성돼요.'
      },
      {
        t: 'choice', d: 'hard', g: 'wish',
        q: '다음 대화의 빈칸에 들어갈 말로 가장 알맞은 것은?',
        box: { kind: 'dialogue', lines: ['A: You look tired. What’s wrong?', 'B: I ___ I had studied harder for the exam.'] },
        choices: ['hope', 'wish', 'want', 'would like', 'expect'], a: 1,
        h: '이미 지나간 시험에 대해 “~했더라면 좋았을 텐데”라고 후회하고 있어요. 뒤에 had studied가 왔어요.',
        e: '과거에 하지 못한 일에 대한 후회는 “I wish I had + p.p.”로 나타내요. hope는 실현 가능한 바람, wish는 이루기 어려운 소망이나 후회에 써요.'
      },
      {
        t: 'choice', d: 'hard', g: 'relative',
        q: '다음 중 밑줄 친 부분의 쓰임이 나머지 넷과 다른 하나를 고르시오.',
        choices: ['This is the boy <u>who</u> won the prize.', 'I have a friend <u>who</u> lives in Canada.', 'The woman <u>who</u> I met yesterday is a teacher.', 'The man <u>who</u> called you is my uncle.', 'I know a girl <u>who</u> speaks three languages.'], a: 2,
        h: 'who 뒤 문장에서 빠진 자리가 주어인지 목적어인지 확인해 보세요.',
        e: '③은 who 뒤에 “I met”이 와서 목적어 자리가 빠져 있으므로 목적격 who(whom)예요. 나머지는 모두 who가 주격으로 쓰였어요.'
      },
      {
        t: 'blank', d: 'hard', g: 'if-past',
        q: '다음 두 문장이 같은 뜻이 되도록 빈칸에 알맞은 말을 쓰시오.',
        box: { kind: 'box', label: '보기', lines: ['I don’t have a bike, so I can’t ride to school.', '→ If I ___ a bike, I could ride to school.'] },
        accept: ['had'],
        h: '현재 사실(자전거가 없다)의 반대를 가정하는 가정법 과거예요. have의 과거형이 들어가요.',
        e: '현재 사실의 반대를 가정하는 가정법 과거이므로 if절에 had가 들어가요. “If I had a bike, I could ride to school.”'
      },
      {
        t: 'essay', d: 'essay', g: 'if-pastperf',
        q: '다음 우리말을 조건에 맞게 가정법 과거완료로 영작하시오.',
        box: { kind: 'box', label: '우리말', lines: ['내가 그녀의 전화번호를 알았더라면, 너에게 알려 주었을 텐데.'] },
        cond: ['가정법 과거완료(If + had p.p., would have p.p.)를 사용할 것', '“전화번호”와 “알려 주다”를 정확한 영어 표현으로 쓸 것'],
        k: [['if'], ['had known'], ['would have told', 'would have given'], ['phone number']],
        model: 'If I had known her phone number, I would have told you.',
        h: 'if절은 “If I had known”, 주절은 “I would have told you” 형태예요.',
        e: '과거 사실의 반대를 가정하므로 “If I had known her phone number, I would have told you.”가 정답이에요.'
      },
      {
        t: 'essay', d: 'essay', g: 'relative',
        q: '다음 두 문장을 관계대명사를 이용하여 한 문장으로 바꾸고, 조건에 맞게 서술하시오.',
        box: { kind: 'box', label: '보기', lines: ['The girl is my cousin. She lives next to our house.'] },
        cond: ['관계대명사를 이용하여 한 문장으로 바꿀 것', '선택한 관계대명사와 그 이유(선행사의 종류, 격)를 서술할 것'],
        k: [['who', 'that'], ['사람'], ['주격']],
        model: 'The girl who lives next to our house is my cousin. 선행사 The girl이 사람이고 뒤 문장에서 주어 역할을 하므로 주격 관계대명사 who(that)를 쓴다.',
        h: '선행사 the girl은 사람이고, 뒤 문장에서 she가 주어예요. 사람 + 주격에 맞는 관계대명사를 고르세요.',
        e: '선행사가 사람이고 주격이므로 who(또는 that)를 써요. “The girl who lives next to our house is my cousin.”이 정답이에요.'
      }
    ]
  });
})();
