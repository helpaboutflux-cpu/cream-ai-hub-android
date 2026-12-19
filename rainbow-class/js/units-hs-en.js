/* Rainbow Class — 고등학교 · 2022 개정 영어(공통영어1·2) 단원 콘텐츠 */
(function () {
  'use strict';
  var R = window.RC.registerUnit;

  /* ============ en-h1 · 01 분사구문 ============ */
  R('en-h1', 'english', '01 분사구문', {
    short: '분사구문',
    overview: '접속사와 주어를 줄여 문장을 간결하게 만드는 분사구문의 형태·시제·부정·독립분사구문을 정리합니다.',
    concepts: [
      ['participle', '분사구문의 형태', '접속사와 주어를 없애고 동사를 현재분사(-ing)로 바꿔 부사절을 줄여요.'],
      ['tense', '분사구문의 시제', '동시·원인은 현재분사, 주절보다 앞선 일은 Having + p.p.로 써요.'],
      ['passive', '수동 분사구문', '주어가 동작을 당하면 Being p.p. 또는 p.p.로 시작해요.'],
      ['negation', '분사구문의 부정', '부정은 분사 바로 앞에 not을 두어 Not knowing ~으로 써요.'],
      ['absolute', '독립분사구문과 with 구문', '주어가 주절과 다르면 분사 앞에 주어를 두거나 with + 목적어 + 분사로 써요.']
    ],
    lecture: {
      lead: '분사구문은 “접속사 + 주어 + 동사”인 부사절을 “분사” 하나로 압축한 고등 영문법의 핵심이에요. 의미(시간·이유·조건·양보·결과)는 문맥으로 판단하고, 형태는 시제와 태(능동·수동)에 따라 고르면 돼요.',
      sections: [
        { kind: 'concept', title: '분사구문 만드는 법', html: '<p>부사절의 <b>접속사</b>를 없애고, 주절과 주어가 같으면 <b>주어</b>도 지운 뒤 동사를 <b>현재분사(V-ing)</b>로 바꿔요.</p><p class="eg">Because <mark>she</mark> was tired, she went to bed early.<br>→ <mark>Tired</mark>, she went to bed early.</p><p>be동사는 being을 쓰지 않고 생략해 형용사·과거분사만 남겨요.</p>' },
        { kind: 'table', title: '형태와 의미 한눈에 보기', head: ['상황', '형태', '예'], rows: [['동시·원인', 'V-ing', 'Seeing the sign, he stopped.'], ['주절보다 앞선 일', 'Having + p.p.', 'Having finished the work, she left.'], ['수동', 'Being + p.p. / p.p.', 'Built in 1990, the bridge is old.'], ['부정', 'Not + V-ing', 'Not knowing the answer, he asked.'], ['주어가 다름', '독립분사구문 / with 구문', 'The weather being fine, we went out.']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: '<mark>Hearing</mark> the news, she burst into tears.', ko: '그 소식을 듣고 그녀는 울음을 터뜨렸다.' },
          { en: '<mark>Having lost</mark> his wallet, he reported it to the police.', ko: '지갑을 잃어버린 뒤 그는 경찰에 신고했다.' },
          { en: '<mark>Written</mark> in easy English, the book is good for beginners.', ko: '쉬운 영어로 쓰여 있어 그 책은 초보자에게 좋다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>부대상황</b>은 주절의 동작과 거의 동시에 일어나거나 한 동작에 딸린 상황이에요. with + 목적어 + 분사(V-ing / p.p.)로 자주 나타내요.<br><span class="eg">He walked along the river <b>with his dog following him</b>.</span>' },
        { kind: 'caution', title: '주의', html: '<b>분사구문의 주어는 주절의 주어와 같아야 해요.</b> 다르면 분사 앞에 주어를 두거나 with 구문을 써요.<br><span class="eg">The weather being fine, we went hiking. (× Being fine, the weather went hiking.)</span><br>부정은 분사 앞에 <b>not</b>을 두어요. (× Not having been knowing)</span>' }
      ],
      points: [
        '접속사·주어 생략 → 동사를 현재분사(V-ing)로',
        '주절보다 앞선 일은 Having + p.p. / 수동은 Being + p.p. 또는 p.p.',
        '부정은 분사 앞에 not, 주어가 다르면 독립분사구문·with 구문',
        '의미는 시간·이유·조건·양보·결과 중 문맥에 맞게 해석'
      ],
      tip: '원래 두 문장의 접속사가 무엇이었는지 떠올리면 분사구문의 의미가 자연스럽게 잡혀요.'
    },
    blanks: [
      ['Because he was ill, he stayed home. → ', ', he stayed home.', ['Ill'], 'be동사는 being을 남기지 않고 형용사만 남겨요.'],
      ['분사구문을 부정할 때는 분사 앞에 ', '을/를 둔다.', ['not'], 'Not knowing the answer ~처럼 분사 바로 앞에 둬요.'],
      ['After she had finished the report, she went home. → ', ' the report, she went home.', ['Having finished'], '주절보다 앞선 일이므로 Having + p.p.를 써요.'],
      ['주어가 주절과 다를 때 분사 앞에 ', '를 두어 독립분사구문으로 만든다.', ['주어'], 'The weather being fine ~처럼 주어를 남겨요.']
    ],
    facts: [
      ['participle', '접속사와 주어를 생략하고 동사를 현재분사로 바꾼 구문', '부사절을 간결하게 줄인 구문을 ___이라고 한다.', '분사구문', '부정사구,관계사구,가정법구'],
      ['participle', '분사구문에서 동시에 일어나는 동작을 나타내는 형태', '주절의 동작과 동시에 일어나는 일은 ___로 나타낸다.', '현재분사', '과거분사,부정사,동명사'],
      ['tense', '주절보다 먼저 일어난 일을 나타내는 완료분사 형태', '주절보다 앞선 동작은 ___로 쓴다.', 'Having p.p.', 'Being p.p.,To have p.p.,Have p.p.'],
      ['passive', '분사구문의 주어가 동작을 당할 때 쓰는 형태', '주어가 수동태이면 ___ 형태로 쓴다.', 'Being p.p.', 'Having p.p.,To be p.p.,Be p.p.'],
      ['negation', '분사구문을 부정할 때 분사 앞에 두는 말', '분사구문의 부정은 분사 앞에 ___을 둔다.', 'not', 'no,without,non'],
      ['absolute', '분사구문의 주어가 주절의 주어와 다를 때 분사 앞에 두는 것', '주어가 다르면 분사 앞에 ___를 둔 독립분사구문을 쓴다.', '주어', '접속사,조동사,전치사'],
      ['absolute', 'with + 목적어 + 분사로 나타내는 부대상황 구문', 'with + 목적어 + ___ 형태는 부대상황을 나타낸다.', '분사', '동명사,부정사,접속사'],
      ['meaning', '분사구문의 의미: 시간·이유·조건·양보·결과 등', '분사구문은 문맥에 따라 시간·이유·조건·___·결과 등의 의미로 해석한다.', '양보', '목적,명령,추측'],
      ['idiom', '분사구문이 굳어진 관용 표현 (Generally speaking)', '___ speaking은 “일반적으로 말하면”이라는 관용 표현이다.', 'Generally', 'General,Generating,Generation'],
      ['absolute', '한 동작에 딸린 상황을 나타내는 표현', '주절의 동작에 딸린 부대상황은 ___로 나타낼 수 있다.', '분사구문', '가정법,도치구문,강조구문']
    ],
    questions: [
      { t: 'choice', d: 'core', g: 'participle', q: '다음 두 문장을 분사구문으로 바르게 바꾼 것은?', box: { kind: 'sentence', lines: ['Because she felt sick, she left the party early.'] }, choices: ['Feeling sick, she left the party early.', 'Felt sick, she left the party early.', 'Being felt sick, she left the party early.', 'To feel sick, she left the party early.', 'Having felt sick, she left the party early, and she left it.'], a: 0, h: 'be동사인 felt는 being을 쓰지 않고 형용사 sick만 남겨요.', e: 'Because she felt sick에서 접속사와 주어를 없애고 felt를 feeling으로 바꾸면 Feeling sick, she left the party early가 돼요.' },
      { t: 'blank', d: 'core', g: 'negation', q: '다음 문장의 빈칸에 알맞은 말을 쓰시오.', box: { kind: 'sentence', lines: ['___ knowing the answer, he kept silent.'] }, accept: ['Not'], h: '분사구문의 부정은 분사 앞에 not을 둬요.', e: '부정은 분사 바로 앞에 not을 두어 Not knowing ~으로 써요.' },
      { t: 'choice', d: 'hard', g: 'tense', q: '다음 문장에서 괄호 안에 들어갈 말로 옳은 것은?', box: { kind: 'sentence', lines: ['(________) all his homework, he went out to play.'] }, choices: ['Having finished', 'Finishing', 'Finished', 'To finish', 'Being finished'], a: 0, h: '숙제를 끝낸 것이 나간 것보다 먼저 일어난 일이에요.', e: '주절보다 앞선 동작은 Having + p.p.로 써서 Having finished all his homework, he went out to play가 돼요.' },
      { t: 'blank', d: 'hard', g: 'absolute', q: '다음 독립분사구문의 빈칸에 알맞은 말을 쓰시오.', box: { kind: 'sentence', lines: ['The weather ___ fine, we went on a picnic.'] }, accept: ['being'], h: '독립분사구문에서는 주어 뒤에 be동사의 현재분사가 와요.', e: 'The weather being fine에서 being은 주어 The weather와 be동사의 관계를 나타내는 현재분사예요.' },
      { t: 'choice', d: 'hard', g: 'passive', q: '다음 문장을 수동 분사구문으로 바르게 바꾼 것은?', box: { kind: 'sentence', lines: ['As the bridge was built in 1990, it needs repairs now.'] }, choices: ['Built in 1990, the bridge needs repairs now.', 'Building in 1990, the bridge needs repairs now.', 'Being built in 1990, the bridge needs repairs now.', 'Having built in 1990, the bridge needs repairs now.', 'To build in 1990, the bridge needs repairs now.'], a: 0, h: '다리가 “지어졌다”는 수동 관계이므로 과거분사 Built로 시작해요.', e: '수동 분사구문은 Being p.p. 또는 p.p.로 쓰는데, 여기서는 Being built보다 Built가 자연스러워요.' },
      { t: 'essay', d: 'essay', g: 'tense', q: '다음 두 문장을 완료분사(Having + p.p.)를 사용한 분사구문으로 바꾸고, 그렇게 써야 하는 이유를 조건에 맞게 서술하시오.', box: { kind: 'sentence', lines: ['After he had lost his passport, he went to the embassy.'] }, cond: ['완료분사 Having + p.p.를 사용할 것', '주절보다 앞선 일이라는 점을 설명할 것', '바꾼 문장을 완성할 것'], k: [['Having lost', 'having lost'], ['embassy', '대사관'], ['먼저', '앞선', '이전']], model: 'He had lost his passport가 went to the embassy보다 먼저 일어난 일이므로 Having lost his passport, he went to the embassy로 쓴다.', h: '여권을 잃어버린 일이 대사관에 간 일보다 앞서 일어났어요.', e: '주절보다 앞선 동작은 Having + p.p.로 나타내므로 Having lost his passport, he went to the embassy가 돼요.' },
      { t: 'essay', d: 'essay', g: 'absolute', q: '독립분사구문이 필요한 이유와 with 구문의 형태를 조건에 맞게 서술하시오.', cond: ['독립분사구문의 정의를 포함할 것', 'with 구문의 형태를 쓸 것', '예를 하나 들 것'], k: [['주어'], ['분사', 'V-ing', 'p.p.'], ['with']], model: '분사구문의 주어가 주절의 주어와 다르면 분사 앞에 주어를 둔 독립분사구문을 쓴다. 부대상황은 with + 목적어 + 분사(V-ing/p.p.) 형태로 나타낸다. 예: The weather being fine, we went out.', h: '분사구문의 주어가 주절의 주어와 같아야 한다는 규칙을 떠올려 보세요.', e: '주어가 다르면 The weather being fine처럼 주어를 남기고, with his dog following him처럼 with 구문을 쓰기도 해요.' }
    ]
  });

  /* ============ en-h2 · 02 도치와 가정법 ============ */
  R('en-h2', 'english', '02 도치와 가정법', {
    short: '도치와 가정법',
    overview: '부정어 도치·강조 도치의 어순과, 과거·과거완료·혼합 가정법 및 I wish 구문을 정리합니다.',
    concepts: [
      ['inversion', '부정어 도치', '부정의 뜻을 가진 부사구가 문장 앞에 오면 조동사를 주어 앞으로 보내요.'],
      ['aux', '도치 문장의 어순', '부정어 + 조동사 + 주어 + 동사원형 순서로 써요.'],
      ['subjunctive', '가정법 과거·과거완료', '가정법 과거는 did, 가정법 과거완료는 had p.p.로 현재·과거 사실의 반대를 나타내요.'],
      ['wish', 'I wish 가정법', 'I wish + 주어 + 과거동사(현재 반대), had p.p.(과거 반대)로 소망을 표현해요.'],
      ['asif', 'as if 가정법', 'as if 뒤에도 가정법 시제를 써서 사실과 다른 상황을 가정해요.']
    ],
    lecture: {
      lead: '도치는 “강조하려는 말이 앞으로 나오면 주어와 동사의 자리가 바뀐다”는 원리 하나로 정리돼요. 가정법은 현재 사실의 반대(과거형)와 과거 사실의 반대(had p.p.)를 시제로 구분하는 것이 핵심이에요.',
      sections: [
        { kind: 'concept', title: '부정어 도치', html: '<p><b>Never, Seldom, Hardly, Not until, No sooner</b> 같은 부정어(구)가 문장 앞에 오면 조동사가 주어 앞으로 이동해요.</p><p class="eg">I have <mark>never</mark> seen such a view.<br>→ <mark>Never have I</mark> seen such a view.</p>' },
        { kind: 'table', title: '가정법 시제 한눈에 보기', head: ['종류', 'If절', '주절', '의미'], rows: [['가정법 과거', '동사 과거형 (were)', 'would/could + 동사원형', '현재 사실의 반대'], ['가정법 과거완료', 'had + p.p.', 'would have + p.p.', '과거 사실의 반대'], ['혼합 가정법', 'If + S + had p.p.', 'would + 동사원형', '과거의 일이 현재에 영향'], ['I wish', '과거형 / had p.p.', '—', '현재·과거에 대한 소망']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: '<mark>Not until</mark> he lost his health did he realize its value.', ko: '건강을 잃고 나서야 그는 건강의 가치를 깨달았다.' },
          { en: 'If I <mark>were</mark> you, I would accept the offer.', ko: '내가 너라면 그 제안을 수락할 것이다.' },
          { en: 'If she <mark>had studied</mark> harder, she would have passed the exam.', ko: '그녀가 더 열심히 공부했더라면 시험에 합격했을 것이다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>No sooner A than B</b>, <b>Hardly A when B</b>는 “A하자마자 B했다”의 뜻이에요. 앞 절만 도치해서 <b>No sooner had he arrived than it began to rain.</b>처럼 써요.' },
        { kind: 'caution', title: '주의', html: '<b>가정법 구문에서는 be동사를 주어와 관계없이 were로 쓰는 것이 원칙이에요.</b> (If I were you / If he were here)<br>I wish 뒤에는 현재 반대면 과거형, 과거 반대면 had p.p.를 써요.' }
      ],
      points: [
        '부정어가 문장 앞에 오면 조동사 + 주어 순서로 도치',
        '가정법 과거: 과거형 · would + 동사원형 (현재 반대)',
        '가정법 과거완료: had p.p. · would have + p.p. (과거 반대)',
        'I wish + 과거형 / had p.p. · as if 가정법'
      ],
      tip: '가정법 문장에서는 if절의 시제가 주절 시제보다 한 단계 과거라는 점을 기억하면 쉬워요.'
    },
    blanks: [
      ['I have never seen such a beautiful sunset. → ', ' have I seen such a beautiful sunset.', ['Never'], '부정어 Never가 문장 앞에 오면 조동사 have가 주어 앞으로 가요.'],
      ['If I ', ' you, I would not give up.', ['were'], '가정법 과거에서 be동사는 주어와 관계없이 were를 써요.'],
      ['If he had left earlier, he ', ' have caught the train.', ['would have'], '가정법 과거완료의 주절은 would have + p.p.예요.'],
      ['No sooner ', ' he arrived than the phone rang.', ['had'], 'No sooner 뒤에는 had + 주어 + p.p. 어순으로 도치해요.']
    ],
    facts: [
      ['inversion', '부정어가 문장 앞에 올 때 일어나는 어순 변화', 'Never have I seen it처럼 부정어가 앞에 오면 ___가 일어난다.', '도치', '생략,강조,부정'],
      ['aux', '부정어 도치 문장에서 주어 앞에 오는 것', '부정어가 앞에 오면 ___가 주어 앞으로 이동한다.', '조동사', '전치사,접속사,형용사'],
      ['subjunctive', '현재 사실의 반대를 나타내는 가정법', '현재 사실의 반대는 가정법 ___로 표현한다.', '과거', '과거완료,현재,미래'],
      ['subjunctive', '과거 사실의 반대를 나타내는 가정법의 If절 형태', '과거 사실의 반대는 If절에 ___를 쓴다.', 'had p.p.', '동사 과거형,have p.p.,would p.p.'],
      ['subjunctive', '가정법 과거에서 주어와 관계없이 쓰는 be동사', '가정법 과거에서는 be동사로 ___를 쓴다.', 'were', 'was,be,been'],
      ['wish', 'I wish 뒤에서 현재 사실의 반대를 나타내는 시제', 'I wish 뒤에 현재 사실의 반대는 ___로 나타낸다.', '과거형', '현재형,미래형,원형'],
      ['wish', 'I wish 뒤에서 과거 사실의 반대를 나타내는 형태', 'I wish 뒤에 과거 사실의 반대는 ___로 나타낸다.', 'had p.p.', '과거형,would p.p.,have p.p.'],
      ['inversion', 'No sooner A than B 구문에서 A 절의 형태', 'No sooner ___ than it began to rain.', 'had he arrived', 'he had arrived,did he arrived,he arrived'],
      ['asif', 'as if 뒤에서 사실과 다른 상황을 나타내는 법', 'as if 뒤에는 ___ 시제를 써서 사실과 다른 상황을 가정한다.', '가정법', '명령법,직설법,부정법'],
      ['inversion', 'Not until 구문의 의미', 'Not until he lost his health ___ he realize its value.', 'did', 'does,was,has']
    ],
    questions: [
      { t: 'choice', d: 'core', g: 'inversion', q: '다음 문장을 바르게 도치한 것은?', box: { kind: 'sentence', lines: ['I had never seen such a large crowd.'] }, choices: ['Never had I seen such a large crowd.', 'Never I had seen such a large crowd.', 'Never did I had seen such a large crowd.', 'Never have I seen such a large crowd.', 'Never I saw such a large crowd.'], a: 0, h: '과거완료 had seen이므로 조동사 had만 주어 앞으로 옮겨요.', e: '부정어 Never를 앞에 두면 had가 주어 I 앞으로 와서 Never had I seen ~이 돼요.' },
      { t: 'blank', d: 'core', g: 'subjunctive', q: '다음 빈칸에 알맞은 말을 쓰시오.', box: { kind: 'sentence', lines: ['If I ___ a bird, I would fly to you.'] }, accept: ['were'], h: '가정법 과거에서 be동사는 주어와 관계없이 were를 써요.', e: 'If I were a bird, I would fly to you.' },
      { t: 'choice', d: 'hard', g: 'subjunctive', q: '다음 문장의 괄호 안에 들어갈 말로 옳은 것은?', box: { kind: 'sentence', lines: ['If she had taken the subway, she (________) late.'] }, choices: ['would not have been', 'would not be', 'will not be', 'were not', 'had not been'], a: 0, h: '과거 사실의 반대(가정법 과거완료)이므로 would have + p.p.를 써요.', e: 'If절이 had taken이므로 주절은 would have + p.p.인 would not have been이 돼요.' },
      { t: 'blank', d: 'hard', g: 'wish', q: '다음 빈칸에 알맞은 말을 쓰시오.', box: { kind: 'sentence', lines: ['I wish I ___ taller.'] }, accept: ['were'], h: '현재 사실의 반대 소망은 I wish + 과거형이에요.', e: 'I wish I were taller는 “키가 더 컸으면 좋겠다”는 현재 반대 소망이에요.' },
      { t: 'choice', d: 'hard', g: 'inversion', q: '다음 문장에서 어법상 바른 것을 고르시오.', box: { kind: 'sentence', lines: ['________ had the game started than it began to snow.'] }, choices: ['No sooner', 'Hardly', 'Not until', 'Seldom', 'Only'], a: 0, h: '뒤에 than이 오는 도치 구문은 No sooner ~ than이에요.', e: 'No sooner had the game started than it began to snow. Hardly ~ when, No sooner ~ than 짝을 기억하세요.' },
      { t: 'essay', d: 'essay', g: 'subjunctive', q: '다음 현실을 가정법 과거완료로 바꾸고, If절과 주절의 형태를 조건에 맞게 서술하시오.', box: { kind: 'sentence', lines: ['He did not study hard, so he failed the test.'] }, cond: ['가정법 과거완료를 사용할 것', 'If절과 주절의 시제를 각각 밝힐 것', '바꾼 문장을 완성할 것'], k: [['had studied', 'had studied'], ['would have passed', 'would have passed'], ['If']], model: 'If he had studied hard, he would have passed the test. If절은 had p.p., 주절은 would have p.p.를 쓴다.', h: '공부하지 않은 것과 떨어진 것은 모두 과거 사실이에요.', e: '과거 사실의 반대는 If + 주어 + had p.p., 주어 + would have + p.p.로 써요.' },
      { t: 'essay', d: 'essay', g: 'asif', q: 'as if 가정법과 I wish 구문의 시제를 조건에 맞게 설명하시오.', cond: ['as if 뒤 현재 반대와 과거 반대의 시제를 쓸 것', 'I wish 뒤 시제를 쓸 것', '예를 하나 들 것'], k: [['as if'], ['I wish'], ['had p.p.', '과거형']], model: 'as if 뒤에는 현재 사실의 반대이면 과거형, 과거 사실의 반대이면 had p.p.를 쓴다. I wish 뒤에도 현재 반대는 과거형, 과거 반대는 had p.p.를 쓴다. 예: He talks as if he knew everything.', h: 'as if와 I wish 모두 “사실과 다르다”는 뜻이므로 시제를 한 단계 뒤로 물려요.', e: 'as if와 I wish 뒤에는 현재 반대면 과거형, 과거 반대면 had p.p.를 써요.' }
    ]
  });

  /* ============ en-h3 · 01 비문학 독해 — 중심 내용과 추론 ============ */
  R('en-h3', 'english', '01 비문학 독해 — 중심 내용과 추론', {
    short: '비문학 독해',
    overview: '설명문·논설문의 중심 문장과 주제를 찾고, 글쓴이의 의도·태도와 빈칸 추론을 훈련합니다.',
    concepts: [
      ['main-idea', '중심 화제와 주제', '글 전체에서 반복되는 핵심 개념이 화제, 그것에 대한 글쓴이의 주장이 주제예요.'],
      ['topic-sentence', '중심 문장 찾기', '첫 문장·마지막 문장·역접어 뒤의 문장에서 중심 문장을 찾아요.'],
      ['inference', '추론', '글에 직접 나오지 않아도 근거를 바탕으로 논리적으로 이끌어 낸 내용이 추론이에요.'],
      ['attitude', '글쓴이의 태도', '어휘·표현의 긍정적·부정적 어조와 접속사로 글쓴이의 태도를 파악해요.'],
      ['structure', '글의 구조', '대조·인과·예시·문제-해결 구조를 파악하면 빈칸 추론이 쉬워져요.']
    ],
    lecture: {
      lead: '고등 비문학 독해는 “무엇을 반복하는가(화제), 무엇을 주장하는가(주제), 그 근거가 어떻게 연결되는가(구조)”를 잡는 독서예요. 문장을 다 해석하기 전에 연결어와 반복 어휘부터 표시하세요.',
      sections: [
        { kind: 'concept', title: '화제와 주제 구분하기', html: '<p><b>화제</b>는 글에서 반복되는 중심 대상, <b>주제</b>는 그 대상에 대한 글쓴이의 생각이나 주장이에요.</p><p class="eg">“현대 사회에서 주목받는 미세 플라스틱 → 미세 플라스틱 오염을 줄이려면 규제와 소비 변화가 함께 필요하다”</p>' },
        { kind: 'table', title: '연결어가 알려 주는 구조', head: ['연결어', '구조', '독해 전략'], rows: [['however, but, yet', '대조', '뒤에 중심 내용이 온다'], ['for example, such as', '예시', '앞의 일반 설명을 구체화'], ['because, therefore', '인과', '원인과 결과를 짝지어 표시'], ['first, another, finally', '나열', '각 항목의 공통점을 묶기']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: 'Plastic is cheap and useful. <mark>However</mark>, it takes hundreds of years to decompose.', ko: '플라스틱은 싸고 유용하다. 그러나 분해되는 데 수백 년이 걸린다.' },
          { en: 'Many students read faster than they can think. <mark>As a result</mark>, they miss the writer\'s main point.', ko: '많은 학생이 생각하는 것보다 더 빠르게 읽는다. 그 결과 글쓴이의 요점을 놓친다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>빈칸 추론은 빈칸이 있는 문장의 앞뒤 연결어와 반복 어휘를 먼저 표시해요.</b> 빈칸이 글의 결론부에 있으면 앞에서 다룬 내용을 요약하는 방향으로 추론해요.' },
        { kind: 'caution', title: '주의', html: '<b>지문에 없는 내용을 상식만으로 고르면 안 돼요.</b> 추론은 반드시 글의 근거 문장을 떠올릴 수 있어야 해요.' }
      ],
      points: [
        '화제 = 반복되는 핵심 대상, 주제 = 그 대상에 대한 주장',
        '중심 문장은 첫 문장·마지막 문장·역접어 뒤에서 찾기',
        '연결어로 대조·인과·예시·나열 구조 표시하기',
        '추론은 지문 근거로만, 상식·배경지식으로 단정하지 않기'
      ],
      tip: '문단마다 “이 문단이 말하는 것”을 한 문장으로 메모하면 중심 내용이 보여요.'
    },
    blanks: [
      ['글 전체에서 반복되는 핵심 대상을 ', '이라고 한다.', ['화제', '주제'], '글쓴이의 주장은 주제, 반복되는 대상은 화제예요.'],
      ['그러나, 하지만 같은 연결어는 ', ' 구조를 나타낸다.', ['대조'], '역접어 뒤에 글쓴이의 중요한 주장이 올 수 있어요.'],
      ['지문의 근거를 바탕으로 논리적으로 이끌어 내는 내용은 ', '이다.', ['추론'], '직접 나오지 않은 내용을 근거로 판단하는 것이 추론이에요.'],
      ['for example, such as는 ', ' 구조를 나타낸다.', ['예시'], '예시는 앞의 일반적 설명을 구체적으로 보여 줘요.']
    ],
    facts: [
      ['main-idea', '글쓴이가 글에서 말하고자 하는 핵심 주장', '글쓴이의 핵심 생각이나 주장을 그 글의 ___이라고 한다.', '주제', '화제,소재,제목'],
      ['main-idea', '글에서 반복적으로 다루는 중심 대상', '글 전체에서 일관되게 다루는 중심 대상을 ___이라고 한다.', '화제', '주제,요지,논지'],
      ['topic-sentence', '역접 연결어 뒤에서 찾는 것', 'however 뒤에는 글쓴이의 ___이/가 자주 온다.', '중심 내용', '예시,원인,날짜'],
      ['inference', '지문의 근거로 논리적으로 이끌어 내는 것', '글의 근거 문장을 바탕으로 판단하는 것을 ___이라고 한다.', '추론', '암기,단순 요약,번역'],
      ['attitude', '글쓴이의 긍정·부정 어조를 파악하는 요소', '글쓴이의 ___을/를 파악할 때 어휘와 접속사를 본다.', '태도', '사는 곳,나이,필기'],
      ['structure', '대조를 나타내는 대표 연결어', 'but, however, yet은 ___ 구조를 나타낸다.', '대조', '인과,나열,예시'],
      ['structure', '원인과 결과를 나타내는 연결어', 'because, therefore는 ___ 구조를 나타낸다.', '인과', '대조,나열,예시'],
      ['structure', '예시를 나타내는 표현', 'for example, such as는 ___ 표현이다.', '예시', '대조,결과,조건'],
      ['inference', '빈칸 추론에서 먼저 표시할 것', '빈칸 추론에서는 빈칸의 앞뒤 ___와/과 반복 어휘를 표시한다.', '연결어', '숫자,날짜,글자 수'],
      ['attitude', '글 전체의 요점을 한 문장으로 압축한 것', '글의 전체 내용을 한 문장으로 요약한 것을 ___이라고 한다.', '요지', '소제목,부제,서론']
    ],
    questions: [
      { t: 'choice', d: 'core', g: 'main-idea', q: '다음 글의 중심 내용으로 가장 적절한 것은?', box: { kind: 'passage', label: '지문', lines: ['Reading is not just moving your eyes quickly. Good readers pause to ask what the writer wants to say and how each paragraph supports it.'] }, choices: ['Reading well requires thinking about the writer\'s point and the structure of the text.', 'Reading fast is always the most important skill for students.', 'Writers should avoid using too many paragraphs.', 'Eyes move faster than thought when people read.', 'Reading is only about learning difficult words.'], a: 0, h: '“not just moving your eyes quickly”와 “pause to ask what the writer wants to say”에 주목하세요.', e: '글쓴이는 빠르게 읽는 것보다 글쓴이의 의도와 문단 구조를 생각하며 읽는 것이 좋은 독해라고 말해요.' },
      { t: 'blank', d: 'core', g: 'topic-sentence', q: '다음 글의 빈칸에 들어갈 말을 쓰시오.', box: { kind: 'passage', label: '지문', lines: ['Many people think mistakes are a sign of failure. ___, mistakes are often the first step to real learning.'] }, accept: ['However', 'But'], h: '앞 문장과 뒤 문장이 반대 내용이에요.', e: '대조를 나타내는 However나 But이 들어가야 자연스러워요.' },
      { t: 'choice', d: 'hard', g: 'inference', q: '다음 글에서 추론할 수 있는 내용으로 가장 적절한 것은?', box: { kind: 'passage', label: '지문', lines: ['The city planted flowers along the subway entrance. At first people rushed past them. A year later, many stopped to take photos, and nearby shop owners said sales had risen slightly.'] }, choices: ['Flowers could make the subway area more pleasant and lively.', 'The city removed all the flowers after one year.', 'Shop owners asked the city to remove the flowers.', 'People never noticed the flowers at the subway entrance.', 'Sales in nearby shops fell because of the flowers.'], a: 0, h: '사람들이 사진을 찍고 상점 매출이 조금 올랐다는 결과를 생각해 보세요.', e: '꽃이 예뻐 사람들이 머물게 되고 주변 상점에도 도움이 되었을 수 있다고 추론할 수 있어요.' },
      { t: 'blank', d: 'hard', g: 'attitude', q: '다음 글에서 글쓴이의 태도를 나타내는 빈칸에 알맞은 말을 쓰시오.', box: { kind: 'passage', label: '지문', lines: ['We should not dismiss new ideas simply because they are unfamiliar. Innovation needs an open mind.'] }, accept: ['open', '긍정적', 'positive'], h: '“should not dismiss”, “needs an open mind”에서 태도를 보세요.', e: '글쓴이는 새로운 생각에 열린 태도(open mind)를 긍정하고 있어요.' },
      { t: 'choice', d: 'hard', g: 'structure', q: '다음 글의 전개 방식으로 가장 적절한 것은?', box: { kind: 'passage', label: '지문', lines: ['Plastic wraps keep food fresh. However, they pollute the ocean. Therefore, several companies are developing cheaper plant-based wraps.'] }, choices: ['문제 제기와 해결 노력의 제시', '시간 순서에 따른 사건 나열', '두 대상의 공통점만 나열', '개인의 경험을 이야기 형식으로 서술', '원인만 제시하고 결론은 없음'], a: 0, h: 'However로 문제를 제시하고 Therefore로 해결 노력을 이어요.', e: '플라스틱 포장의 장점과 문제를 제시한 뒤 식물 기반 포장 개발이라는 해결 노력을 보여 줘요.' },
      { t: 'essay', d: 'essay', g: 'topic-sentence', q: '다음 글의 주제를 찾고, 그렇게 판단한 근거를 조건에 맞게 서술하시오.', box: { kind: 'passage', label: '지문', lines: ['Sleep is not wasted time. During sleep, the brain organizes what we learned and removes waste. Students who sleep enough often remember lessons better.'] }, cond: ['주제를 한 문장으로 쓸 것', '중심 문장을 근거로 들 것', '두 가지 이상의 근거를 포함할 것'], k: [['수면', '잠'], ['기억', '학습'], ['뇌', '정리']], model: '주제는 “충분한 수면은 기억과 학습에 도움이 된다”이다. 근거로 수면 중 뇌가 배운 내용을 정리하고 노폐물을 제거하며, 충분히 잔 학생이 수업 내용을 더 잘 기억한다는 점을 들 수 있다.', h: '첫 문장 “Sleep is not wasted time”이 중심 문장이에요.', e: '수면이 뇌의 정리와 기억에 도움이 된다는 것이 주제이고, 뇌의 정리 작용과 학생의 기억 사례가 근거예요.' },
      { t: 'essay', d: 'essay', g: 'structure', q: '글의 대조 구조와 예시 구조를 구분하는 방법을 조건에 맞게 서술하시오.', cond: ['대표 연결어를 각각 쓸 것', '독해할 때의 전략을 포함할 것'], k: [['대조', 'however', 'but'], ['예시', 'for example', 'such as'], ['연결어']], model: '대조는 however, but 뒤에 글쓴이의 중심 내용이 오므로 그 뒤를 주의해서 읽는다. 예시는 for example, such as로 앞의 일반 설명을 구체화하므로 예시의 공통점을 찾아 앞 문장과 연결한다.', h: '연결어의 종류와 그 뒤에 오는 내용의 역할을 떠올려 보세요.', e: 'however/but은 대조, for example/such as는 예시를 나타내며 연결어 뒤의 내용을 중심 내용과 연결해 읽어요.' }
    ]
  });

  /* ============ en-h4 · 01 고등 필수 어휘 — 혼동 어휘와 접사 ============ */
  R('en-h4', 'english', '01 고등 필수 어휘 — 혼동 어휘와 접사', {
    short: '고등 필수 어휘',
    overview: '시험에 자주 나오는 혼동 어휘(affect/effect, adapt/adopt 등)와 접두·접미 파생어로 고등 어휘력을 넓힙니다.',
    concepts: [
      ['confuse', '혼동 어휘', '철자와 발음이 비슷하지만 뜻이 다른 어휘를 문법적 쓰임까지 함께 익혀요.'],
      ['prefix', '접두사', 'un-, in-, dis-, re-, pre- 등 접두사가 붙어 뜻이 바뀌어요.'],
      ['suffix', '접미사', '명사·형용사·부사·동사를 만드는 접미사로 품사를 구분해요.'],
      ['context', '문맥 추론', '문장의 반의·동의 관계와 문법 구조로 낯선 어휘의 뜻을 추론해요.'],
      ['collocation', '어울림 표현', 'make/do/take/give와 명사의 자연스러운 짝을 통째로 익혀요.']
    ],
    lecture: {
      lead: '고등 어휘는 “단어 뜻 하나 외우기”보다 (1) 비슷한 단어의 차이, (2) 접두·접미로 품사와 뜻을 예측하기, (3) 문맥 속 어울림으로 익히기가 효과적이에요.',
      sections: [
        { kind: 'table', title: '시험 빈출 혼동 어휘', head: ['단어', '뜻', '구별 포인트'], rows: [['affect / effect', '영향을 주다(동) / 영향(명)', 'affect + 목적어, have an effect on'], ['adapt / adopt', '적응하다, 각색하다 / 채택하다, 입양하다', 'adapt to, adopt a policy'], ['principal / principle', '주요한, 교장 / 원칙', 'a man of principle'], ['succeed / proceed', '성공하다, 뒤를 잇다 / 진행하다', 'succeed in, proceed with'], ['economical / economic', '절약하는 / 경제의', 'an economical car']] },
        { kind: 'concept', title: '접두사와 접미사', html: '<p><b>un-, in-, im-, dis-</b>는 반대의 뜻, <b>re-</b>는 “다시”, <b>pre-</b>는 “미리”, <b>over-</b>는 “지나치게”의 뜻을 더해요.</p><p>접미사 <b>-tion, -ment, -ness</b>는 명사, <b>-ful, -less, -able, -ive</b>는 형용사, <b>-ly</b>는 부사, <b>-ize, -en</b>은 동사를 만들어요.</p>' },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: 'The new policy will <mark>affect</mark> many small stores.', ko: '그 새 정책은 많은 작은 상점에 영향을 줄 것이다.' },
          { en: 'We had to <mark>adapt</mark> to the new schedule quickly.', ko: '우리는 새 일정에 빨리 적응해야 했다.' },
          { en: 'The team <mark>adopted</mark> a simpler method to save time.', ko: '그 팀은 시간을 아끼려 더 단순한 방법을 채택했다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>어울림(collocation)으로 묶어 외우세요.</b> make a decision, take responsibility, pay attention to, have an effect on처럼 동사와 명사를 한 덩어리로 기억하면 문법 실수도 줄어요.' },
        { kind: 'caution', title: '주의', html: '<b>economic(경제의)과 economical(절약하는)</b>은 모양이 비슷하지만 뜻이 달라요. <b>historical(역사상의) · historic(역사적인)</b>도 구분해요.' }
      ],
      points: [
        'affect(동사) / effect(명사, have an effect on)',
        'adapt to(적응) / adopt(채택·입양)',
        'principal(주요한·교장) / principle(원칙)',
        '접두사는 뜻을, 접미사는 품사를 바꾼다'
      ],
      tip: '단어를 외울 때 반대어·파생어·어울림을 함께 소리 내어 문장으로 만들어 보세요.'
    },
    blanks: [
      ['The weather can ', ' our mood.', ['affect'], '동사 자리이므로 affect를 써요.'],
      ['We must ', ' a new rule for safety.', ['adopt'], '새 규칙을 “채택하다”는 adopt예요.'],
      ['honest(정직한)의 반대말은 ', '이다.', ['dishonest'], 'dis-는 반대의 뜻을 더해요.'],
      ['He is a man of ', '.', ['principle'], '“원칙”은 principle이에요.']
    ],
    facts: [
      ['confuse', '“영향을 주다”라는 뜻의 동사', 'Weather can ___ our mood.', 'affect', 'effect,effort,afford'],
      ['confuse', '“영향”이라는 뜻의 명사 (have an ___ on)', 'The law had a big ___ on the economy.', 'effect', 'affect,effort,affective'],
      ['confuse', '“적응하다”라는 뜻의 동사 (adapt to)', 'Students must ___ to a new school.', 'adapt', 'adopt,admire,admit'],
      ['confuse', '“채택하다”라는 뜻의 동사', 'The group decided to ___ a new plan.', 'adopt', 'adapt,admire,admit'],
      ['confuse', '“원칙”이라는 뜻의 명사', 'She never breaks her ___.', 'principle', 'principal,principals,print'],
      ['prefix', 'un-, in-, dis-가 더하는 뜻', 'un-, in-, dis-는 ___의 뜻을 더한다.', '반대', '반복,시간,장소'],
      ['prefix', 're-가 더하는 뜻', 're-는 ___의 뜻을 더한다.', '다시', '미리,반대,지나치게'],
      ['suffix', '-tion, -ment, -ness가 만드는 품사', '-tion, -ment, -ness는 ___를 만든다.', '명사', '형용사,부사,동사'],
      ['suffix', '-ful, -less, -able이 만드는 품사', '-ful, -less, -able은 ___를 만든다.', '형용사', '명사,부사,동사'],
      ['collocation', 'make a decision처럼 동사와 명사의 자연스러운 짝', 'make a decision, take responsibility처럼 자연스러운 어울림을 ___이라고 한다.', 'collocation', 'collision,conjugation,comparison']
    ],
    questions: [
      { t: 'choice', d: 'core', g: 'confuse', q: '다음 빈칸에 들어갈 말로 가장 적절한 것은?', box: { kind: 'sentence', lines: ['The new tax will ________ small businesses in the area.'] }, choices: ['affect', 'effect', 'effort', 'afford', 'affair'], a: 0, h: '빈칸 뒤에 목적어 small businesses가 와요. 동사가 필요해요.', e: '“영향을 주다”는 동사 affect를 써야 해요. effect는 명사예요.' },
      { t: 'blank', d: 'core', g: 'prefix', q: '다음 단어의 빈칸에 알맞은 접두사를 쓰시오.', box: { kind: 'sentence', lines: ['___ honest (정직하지 않은)'] }, accept: ['dis', 'dis-'], h: 'honest 앞에 반대의 뜻을 더하는 접두사를 붙여요.', e: 'dis-를 붙여 dishonest “정직하지 않은”이 돼요.' },
      { t: 'choice', d: 'hard', g: 'confuse', q: '다음 문장에서 어법상 옳은 것은?', choices: ['We should adapt to the changing environment.', 'We should adopt to the changing environment.', 'We should adapt the changing environment to.', 'We should effect to the changing environment.', 'We should principal to the changing environment.'], a: 0, h: '“~에 적응하다”는 adapt to ~예요.', e: 'adapt to ~가 “~에 적응하다”라는 뜻이에요. adopt는 “채택하다”로 to와 쓰지 않아요.' },
      { t: 'blank', d: 'hard', g: 'suffix', q: '다음 괄호 안 단어를 알맞은 품사로 바꿔 빈칸에 쓰시오.', box: { kind: 'sentence', lines: ['The results were very (success) ___.'] }, accept: ['successful'], h: 'be동사 뒤에서 “성공적인”이라는 형용사가 필요해요.', e: 'success에 형용사 접미사 -ful을 붙여 successful이 돼요.' },
      { t: 'choice', d: 'hard', g: 'confuse', q: '다음 문장의 빈칸에 들어갈 말로 옳은 것은?', box: { kind: 'sentence', lines: ['She is a woman of ________; she never tells a lie.'] }, choices: ['principle', 'principal', 'principles', 'principally', 'principals'], a: 0, h: '“원칙”이라는 명사가 필요해요.', e: 'a woman of principle은 “원칙이 굳은 여성”이라는 뜻이에요.' },
      { t: 'essay', d: 'essay', g: 'confuse', q: 'affect와 effect의 차이를 밝히고, 각각을 사용한 문장을 조건에 맞게 서술하시오.', cond: ['품사를 각각 밝힐 것', '각각의 문장을 쓸 것', 'have an effect on을 포함할 것'], k: [['affect'], ['effect'], ['동사', '명사']], model: 'affect는 “영향을 주다”라는 동사이고, effect는 “영향”이라는 명사이다. 예: The news affected his decision. / The news had an effect on his decision.', h: 'affect는 동사 자리, effect는 명사 자리에 와요.', e: 'affect는 동사, effect는 명사이며 have an effect on 표현으로도 자주 써요.' },
      { t: 'essay', d: 'essay', g: 'collocation', q: '어울림(collocation)으로 어휘를 외워야 하는 이유를 조건에 맞게 서술하시오.', cond: ['collocation의 뜻을 쓸 것', '예를 하나 포함할 것', '문법·작문에 도움이 되는 점을 쓸 것'], k: [['어울림', 'collocation'], ['예', 'make', 'take'], ['문법', '작문', '자연스러운']], model: 'collocation은 동사와 명사의 자연스러운 어울림이다. make a decision, take responsibility처럼 한 덩어리로 익히면 문법 실수와 어색한 작문을 줄일 수 있다.', h: '동사+명사를 통째로 익히면 어떤 이점이 있는지 생각해 보세요.', e: '어울림을 통째로 익히면 자연스러운 문장을 빠르게 만들고 문법 실수를 줄일 수 있어요.' }
    ]
  });

  /* ============ en-h5 · 01 수능·내신 서술형 영작 ============ */
  R('en-h5', 'english', '01 수능·내신 서술형 영작', {
    short: '서술형 영작',
    overview: '문장 오류를 고치고, 조건에 맞게 문장을 바꾸어 쓰며, 연결어로 글을 자연스럽게 잇는 고등 서술형 영작을 훈련합니다.',
    concepts: [
      ['sentence-fix', '문장 오류 고치기', '주어·동사의 수, 시제, 태, 병렬 구조를 점검해 문장을 고쳐요.'],
      ['rewrite', '문장 전환', 'too ~ to, so ~ that, 분사구문, 관계사로 같은 뜻을 다른 구조로 바꿔요.'],
      ['connective', '연결어 쓰기', 'however, therefore, in addition 같은 연결어로 문장 사이의 논리를 밝혀요.'],
      ['keyword-essay', '조건 영작', '주어진 조건과 키워드를 모두 사용해 의미가 통하는 문장을 만들어요.'],
      ['paraphrase', '바꿔 쓰기', '같은 뜻을 다른 어휘와 구조로 다시 써서 표현력을 넓혀요.']
    ],
    lecture: {
      lead: '고등 서술형 영작은 “문법 한 조각 + 조건 반영 + 의미 전달”의 조합이에요. 조건에 제시된 어구와 단어 수를 먼저 표시하고, 주어·동사·시제를 확정한 뒤 문장을 이어 붙이세요.',
      sections: [
        { kind: 'concept', title: '문장 오류 체크리스트', html: '<p>① 주어와 동사의 <b>수 일치</b> ② 문장 전체의 <b>시제</b> ③ 능동·수동 <b>태</b> ④ and · but · or 뒤의 <b>병렬 구조</b> ⑤ 수식어의 <b>위치</b>를 차례로 확인해요.</p><p class="eg">She <mark>go</mark> to school → She <mark>goes</mark> to school</p>' },
        { kind: 'table', title: '같은 뜻 문장 전환', head: ['원래 표현', '바꿔 쓰기', '예'], rows: [['too + 형용사 + to', 'so + 형용사 + that ~ cannot', 'He is too young to drive.'], ['because + 주어 + 동사', '부사구 · 분사구문', 'Because it rained, the game stopped.'], ['명사 + which/that', '현재분사 수식', 'The man who lives next door'], ['Although ~', 'Despite + 명사', 'Although he was tired, he kept working.']] },
        { kind: 'example', title: '예문으로 익히기', items: [
          { en: 'The box is <mark>too heavy for me to carry</mark>.', ko: '그 상자는 내가 들기에 너무 무겁다.' },
          { en: '<mark>After he finished his homework</mark>, he watched a movie.', ko: '숙제를 끝낸 후 그는 영화를 봤다.' },
          { en: 'The girl <mark>wearing a red coat</mark> is my cousin.', ko: '빨간 코트를 입은 그 소녀는 내 사촌이다.' }
        ] },
        { kind: 'point', title: 'Point', html: '<b>조건 영작은 조건을 하나씩 체크리스트로 바꿔 놓고 써요.</b> 조건에 “주어진 단어를 모두 사용할 것”이 있으면 빠뜨린 단어가 없는지 다시 확인해요.' },
        { kind: 'caution', title: '주의', html: '<b>Although와 but은 한 문장에서 함께 쓰지 않아요.</b> Although he was tired, he kept working. (× Although he was tired, but he kept working.)' }
      ],
      points: [
        '주어·동사 수 일치, 시제, 태, 병렬, 수식어 위치 확인',
        'too ~ to ↔ so ~ that ~ cannot으로 전환',
        'Although ↔ but 중 하나만 사용',
        '조건 영작은 조건·키워드를 하나씩 체크하며 쓰기'
      ],
      tip: '쓰고 나서는 조건 목록과 대조해 빠진 조건이 없는지 반드시 다시 읽어 보세요.'
    },
    blanks: [
      ['He is too young to drive. → He is so young that he ', ' drive.', ['cannot', "can't"], 'too ~ to는 so ~ that ~ cannot으로 바꿔 써요.'],
      ['Although he was tired, he kept working. → He was tired, ', ' he kept working.', ['but'], 'although 대신 but을 쓸 수 있어요. (둘을 함께 쓰면 안 돼요.)'],
      ['The man who lives next door is a doctor. → The man ', ' next door is a doctor.', ['living'], '관계대명사 주격 문장은 현재분사로 줄일 수 있어요.'],
      ['문장 오류 점검: She go to school every day. → She ', ' to school every day.', ['goes'], '주어 She는 3인칭 단수이므로 동사에 -es를 붙여요.']
    ],
    facts: [
      ['sentence-fix', '주어가 3인칭 단수이고 현재 시제일 때 동사에 붙는 것', 'She ___ to school every day. (go)', 'goes', 'go,going,went'],
      ['sentence-fix', 'and 뒤에서 앞과 같은 형태로 맞춰 주는 것', 'I like reading, writing, and ___ to music. (listen)', 'listening', 'listen,to listen,listened'],
      ['rewrite', 'too + 형용사 + to 구문의 다른 표현', 'He is too young to drive. = He is so young that he ___ drive.', 'cannot', 'can,does,is'],
      ['rewrite', 'Although 대신 명사 앞에 쓰는 전치사', 'Although he was sick, he went out. = ___ his sickness, he went out.', 'Despite', 'Because,Since,So'],
      ['rewrite', '관계대명사 who lives를 줄인 분사', 'The man ___ next door is my uncle. (live)', 'living', 'lived,lives,live'],
      ['connective', '원인과 결과를 잇는 연결어', 'It was raining. ___, the match was canceled.', 'Therefore', 'However,For example,Although'],
      ['connective', '앞뒤 내용이 반대일 때 쓰는 연결어', 'The plan was simple. ___, it had a small error.', 'However', 'Therefore,Besides,So'],
      ['keyword-essay', '조건 영작에서 빠졌는지 확인해야 하는 것', '조건 영작에서는 조건과 ___를/을 모두 사용했는지 확인한다.', '키워드', '글자 수,발음,악센트'],
      ['paraphrase', '같은 뜻을 다른 어휘·구조로 다시 쓰는 것', '같은 뜻을 다른 어휘와 구조로 다시 쓰는 것을 ___라고 한다.', '바꿔 쓰기', '암기,복사,번역'],
      ['sentence-fix', '한 문장에서 Although와 함께 쓰면 안 되는 말', 'Although와 ___은/는 한 문장에서 함께 쓸 수 없다.', 'but', 'yet,still,though']
    ],
    questions: [
      { t: 'choice', d: 'core', g: 'rewrite', q: '다음 문장을 바르게 바꾼 것은?', box: { kind: 'sentence', lines: ['The box is too heavy for me to carry.'] }, choices: ['The box is so heavy that I cannot carry it.', 'The box is so heavy that I can carry it.', 'The box is heavy enough for me to carry it.', 'The box is too heavy that I cannot carry it.', 'The box is so heavy for me to carry it.'], a: 0, h: 'too ~ to는 “너무 ~해서 …할 수 없다”는 뜻이에요.', e: 'too heavy to carry = so heavy that I cannot carry it.' },
      { t: 'blank', d: 'core', g: 'sentence-fix', q: '다음 문장에서 틀린 부분을 고쳐 빈칸에 쓰시오.', box: { kind: 'sentence', lines: ['She go to school by bus every day. → She ___ to school by bus every day.'] }, accept: ['goes'], h: '주어 She는 3인칭 단수예요.', e: '3인칭 단수 현재형은 goes를 써요.' },
      { t: 'choice', d: 'hard', g: 'connective', q: '다음 두 문장을 자연스럽게 잇는 연결어로 가장 적절한 것은?', box: { kind: 'sentence', lines: ['The plan looked simple. ________, it had a serious problem.'] }, choices: ['However', 'Therefore', 'For example', 'In addition', 'Because'], a: 0, h: '단순해 보인다는 것과 심각한 문제가 있다는 것은 반대 내용이에요.', e: '반대 내용을 이을 때는 However를 써요.' },
      { t: 'blank', d: 'hard', g: 'rewrite', q: '다음 문장을 Although를 이용해 바꿔 빈칸에 쓰시오.', box: { kind: 'sentence', lines: ['He was tired, but he kept working. → ___ he was tired, he kept working.'] }, accept: ['Although'], h: '양보를 나타내는 접속사로 바꿔요.', e: 'Although he was tired, he kept working. Although와 but은 함께 쓰지 않아요.' },
      { t: 'choice', d: 'hard', g: 'sentence-fix', q: '다음 문장 중 어법상 옳은 것은?', choices: ['Although it was cold, we went hiking.', 'Although it was cold, but we went hiking.', 'Although it was cold, so we went hiking.', 'Despite it was cold, we went hiking.', 'Because it was cold, but we went hiking.'], a: 0, h: 'Although 뒤에는 절이 오고 but을 쓰지 않아요.', e: 'Although + 절, 주절 구조로 but을 쓰지 않아요. (× Although it was cold, but ~)' },
      { t: 'essay', d: 'essay', g: 'keyword-essay', q: '다음 조건에 맞게 영작하시오.', box: { kind: 'box', label: '조건', lines: ['주어진 단어를 모두 사용할 것: because, tired, stayed', '“그는 피곤했기 때문에 집에 stayed”라는 뜻으로 쓸 것'] }, cond: ['세 단어를 모두 사용할 것', 'because로 이유를 나타낼 것', '시제를 과거로 쓸 것'], k: [['because'], ['tired'], ['stayed']], model: 'He stayed home because he was tired.', h: '이유를 나타내는 because 절을 뒤에 두면 쉬워요.', e: 'He stayed home because he was tired. 세 단어를 모두 사용하고 because로 이유를 나타내요.' },
      { t: 'essay', d: 'essay', g: 'rewrite', q: '다음 문장을 두 가지 이상의 다른 구조로 바꿔 쓰고, 사용한 문법을 조건에 맞게 서술하시오.', box: { kind: 'sentence', lines: ['Because she was late, she could not enter the hall.'] }, cond: ['분사구문으로 바꿀 것', 'so ~ that 또는 too ~ to로 바꿀 것', '사용한 문법을 밝힐 것'], k: [['Being', 'Having been'], ['too', 'so'], ['분사구문', 'too ~ to', 'so ~ that']], model: '분사구문: Being late, she could not enter the hall. / too ~ to: She was too late to enter the hall. 사용한 문법은 분사구문과 too ~ to 구문이다.', h: 'was late를 Being late로 줄이고, too late to enter로 바꿀 수 있어요.', e: 'Being late, she could not enter the hall. / She was too late to enter the hall.' }
    ]
  });
})();
