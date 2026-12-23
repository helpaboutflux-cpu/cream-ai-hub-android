/* Rainbow Class Books — My Grammar Level 3 (심화) 교재 데이터
 * 모든 문항·정답·해설은 자체 저작. window.RCB_DATA 로 노출. */
(function () {
  'use strict';

  var UNITS = [];

  /* ============================================================
   * UNIT 01 — 문장의 형식 심화
   * ============================================================ */
  UNITS.push({
    no: '01', id: 'u1',
    title: '문장의 형식 심화',
    sub: '지각·사역동사 · 5형식 보어',
    image: 'assets/illus-unit01.webp',
    imageCaption: '「5형식의 다리」 — 동사가 만든 틀이 목적어와 목적격보어를 연결한다. 다리 위의 블록들은 동사원형·to부정사·분사처럼 목적격보어가 될 수 있는 형태를 상징한다.',
    frame: {
      a: {
        heading: 'A. 5형식 문장의 뼈대 — 목적어를 설명하는 목적격보어',
        blocks: [
          { t: 'p', html: '5형식 문장은 <b>S + V + O + O.C</b> 구조로, 목적격보어(O.C)가 목적어(O)의 <b>신분(명사)</b>이나 <b>상태(형용사)</b>를 설명한다.' },
          { t: 'formula', html: 'S + V + O + <b>O.C</b> &nbsp;(명사 · 형용사 · 준동사)' },
          { t: 'p', html: 'O와 O.C 사이에는 <b>「O = O.C」</b> 또는 <b>「O is O.C」</b>의 관계가 성립한다. <i>They elected him president.</i> (him = president) / <i>The news made everyone happy.</i> (everyone is happy)' }
        ]
      },
      b: {
        heading: 'B. 목적격보어로 오는 준동사 — 동사원형 · to부정사 · 분사',
        blocks: [
          { t: 'list', items: [
            '<b>사역동사</b> make · let · have + O + <b>동사원형</b> &nbsp;<i>My mom made me clean my room.</i>',
            '<b>준사역동사</b> help + O + <b>(to) 동사원형</b> &nbsp;<i>She helped me (to) carry the box.</i>',
            '<b>get</b> + O + <b>to부정사</b> — get은 사역동사가 아니다! &nbsp;<i>I got my brother to fix my bike.</i>',
            '<b>지각동사</b> see · hear · watch · feel + O + <b>동사원형(전체) / V-ing(진행 중) / p.p.(수동)</b>',
            '<b>have · get</b> + O + <b>p.p.</b> (남에게 시킴) &nbsp;<i>I had my hair cut yesterday.</i>',
            'ask · tell · allow · advise · force + O + <b>to부정사</b> &nbsp;<i>She asked me to open the window.</i>'
          ]}
        ]
      },
      table: {
        head: ['구분', '쓰임', '예문'],
        rows: [
          ['사역동사', 'make / let / have + O + 동사원형', 'My mom made me clean my room.'],
          ['준사역동사', 'help + O + (to) 동사원형', 'She helped me (to) carry the box.'],
          ['get', 'get + O + to부정사 / p.p.', 'I got my brother to fix my bike.'],
          ['지각동사', 'see / hear + O + 동사원형 · V-ing · p.p.', 'I saw him cross the street.'],
          ['시킴 수동', 'have / get + O + p.p.', 'I had my hair cut yesterday.']
        ]
      },
      caution: { title: '주의', html: '사역동사·지각동사의 목적격보어에는 <b>to부정사</b>를 쓰지 않는다. <i>He made me to wait.</i> (X) → <i>He made me wait.</i> 단, 문장을 <b>수동태</b>로 바꾸면 to가 되살아난다. <i>He was made <b>to</b> wait.</i> / <i>He was seen <b>to</b> enter the room.</i>' },
      summary: [
        ['사역동사', 'make · let · have + O + V (원형)'],
        ['준사역동사', 'help + O + (to) V'],
        ['get', 'get + O + to V / get + O + p.p.'],
        ['지각동사', 'see · hear · watch · feel + O + V / V-ing / p.p.'],
        ['수동태 보상', 'be made · seen · heard + to V']
      ]
    },
    checkup: [
      { t: 'c', prompt: 'My mom made me ___ my room.', opts: ['clean', 'to clean'], ans: 0, ex: '사역동사 make는 목적격보어로 동사원형(clean)을 취한다.' },
      { t: 'c', prompt: 'I heard someone ___ on the door.', opts: ['knock', 'to knock'], ans: 0, ex: '지각동사 heard는 목적격보어로 동사원형(knock)을 취한다.' },
      { t: 'c', prompt: 'The news made everyone ___.', opts: ['excited', 'exciting'], ans: 0, ex: '사람(everyone)이 느끼는 감정이므로 -ed 형태 excited.' },
      { t: 't', prompt: 'She got her brother ___ (fix) her bike. 빈칸에 알맞은 말을 쓰시오.', accept: ['tofix'], ans: 'to fix', ex: 'get은 사역동사가 아니라 「get + O + to부정사」이므로 to fix.' }
    ],
    check: [
      { t: 'c', prompt: 'The teacher let us ___ early.', opts: ['leave', 'to leave'], ans: 0, ex: 'let + O + 동사원형: us가 일찍 떠나도록 허락했다.' },
      { t: 'c', prompt: 'I saw a boy ___ the street and run into a shop.', opts: ['cross', 'to cross'], ans: 0, ex: '지각동사 saw + O + 동사원형: 지나가는 전체 동작을 보았다.' },
      { t: 'c', prompt: 'Have you ever had your hair ___ at that shop?', opts: ['cut', 'cutting'], ans: 0, ex: 'have + O + p.p.: 머리가 잘리게 시켰다 → had your hair cut.' },
      { t: 'c', prompt: 'Her sudden question made everyone ___.', opts: ['confusing', 'confused'], ans: 1, ex: '사람이 혼란스러움을 느끼면 confused. confusing은 사물·상황이 혼란을 일으키는 느낌이다.' },
      { t: 'c', prompt: 'My father got my brother ___ the computer.', opts: ['fix', 'to fix'], ans: 1, ex: 'get + O + to부정사: get은 to부정사를 목적격보어로 취한다.' },
      { t: 'c', prompt: 'I felt the house ___ when the train passed.', opts: ['shake', 'to shake'], ans: 0, ex: '지각동사 felt + O + 동사원형: 기차가 지나갈 때 집이 흔들리는 것을 느꼈다.' },
      { t: 'c', prompt: 'The movie was so ___ that I fell asleep.', opts: ['boring', 'bored'], ans: 0, ex: '영화가 지루함을 일으키는 주체이므로 -ing 형태 boring.' },
      { t: 'c', prompt: 'Mom had the package ___ to her office.', opts: ['send', 'sent'], ans: 1, ex: 'have + O + p.p.: 소포가 보내지게 했다 → had the package sent.' }
    ],
    train1: [
      { t: 'c', prompt: 'The coach made the players ___ hard.', opts: ['run', 'to run', 'running', 'ran', 'runs'], ans: 0, ex: '사역동사 make + O + 동사원형 → run.' },
      { t: 'c', prompt: 'I saw her ___ the piano when I passed the room.', opts: ['play', 'to play', 'playing', 'played', 'plays'], ans: 2, ex: 'when I passed라는 그 순간 진행 중이던 동작이므로 현재분사 playing.' },
      { t: 'c', prompt: '다음 중 어법상 어색한 문장은?', opts: ['I had my wallet stolen.', 'She let him use her phone.', 'We heard the bell ring.', 'He made me to wait for an hour.', 'They saw the man enter the building.'], ans: 3, ex: 'made me to wait → made me wait. 사역동사 make의 목적격보어는 동사원형이다.' },
      { t: 'c', prompt: 'I got my teeth ___ yesterday.', opts: ['check', 'checking', 'to check', 'checked', 'checks'], ans: 3, ex: 'get + O + p.p.: 이가 검진받게 했다 → got my teeth checked.' }
    ],
    train2: [
      { t: 'c', prompt: 'It is difficult to make myself ___ in English.', opts: ['understand', 'understood', 'understanding', 'to understand', 'understands'], ans: 1, ex: 'myself가 이해되는 수동 관계이므로 과거분사 understood. 「make oneself understood」= 남에게 뜻을 이해시키다.' },
      { t: 't', prompt: '다음 문장의 어법상 틀린 부분을 고쳐 쓰시오: I saw him to enter the room.', accept: ['enter', 'sawhimenter', 'himenter'], ans: 'to enter → enter (saw him enter)', ex: '지각동사 saw 뒤 목적격보어에는 to부정사가 아닌 동사원형을 쓴다.' },
      { t: 'c', prompt: '다음 중 「get + O + to부정사」 구조로 바르게 쓰인 문장은?', opts: ['I got my hair to cut.', 'He got his friend to help him.', 'She got the door to locked.', 'They got the letter to send.', 'I got him to going.'], ans: 1, ex: 'get + O + to부정사: He got his friend to help him. 나머지는 p.p. 또는 형태가 잘못되었다.' },
      { t: 'c', prompt: 'We had the lights ___ during the Earth Hour.', opts: ['turn off', 'turned off', 'to turn off', 'turning off', 'turns off'], ans: 1, ex: 'have + O + p.p.: 불이 꺼지게 했다 → had the lights turned off.' }
    ],
    mini: [
      { t: 'c', prompt: 'The comedian made the audience ___ a lot.', opts: ['laugh', 'to laugh', 'laughing', 'laughed', 'laughs'], ans: 0, ex: '사역동사 made + O + 동사원형 → laugh.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['I heard my name called.', 'She let me borrow her book.', 'We saw the sun rise.', 'He made me to go home.', 'They had their car washed.'], ans: 3, ex: 'made me to go → made me go. 사역동사 make 뒤에는 동사원형.' },
      { t: 'c', prompt: 'I felt my heart ___ fast when I heard the news.', opts: ['beat', 'to beat', 'beating', 'beaten', 'beats'], ans: 2, ex: '그 순간 심장이 두근거리는 진행 중 상태 → felt my heart beating.' },
      { t: 'c', prompt: 'The teacher had the students ___ their essays at home.', opts: ['write', 'to write', 'writing', 'written', 'writes'], ans: 0, ex: 'have + O + 동사원형(시키다): 학생들에게 에세이를 쓰게 했다. p.p.를 쓰면 「에세이가 쓰이게 했다」라는 수동 의미가 된다.' },
      { t: 'c', prompt: '다음 문장의 목적격보어가 바르게 쓰인 것은?', opts: ['I got him fix my bike.', 'My dad made me cleaned the room.', 'She had her dress to make.', 'The news made us surprised.', 'Let me to introduce myself.'], ans: 3, ex: 'The news made us surprised.: 감정을 느끼는 us에 -ed 형태 surprised. 나머지는 fix→to fix, cleaned→clean, to make→made, to introduce→introduce로 고쳐야 한다.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'Last week, my class went on a field trip to a farm. The farmer ①<u>let us pick</u> fresh strawberries. He also ②<u>made us to wash</u> our hands before eating. We ③<u>saw many bees flying</u> around the flowers. In the afternoon, we ④<u>had our lunch cooked</u> by the farmer\'s wife. Everyone said the trip ⑤<u>made them happy</u>.', opts: ['① let us pick', '② made us to wash', '③ saw many bees flying', '④ had our lunch cooked', '⑤ made them happy'], ans: 1, ex: '② 사역동사 made 뒤 목적격보어에는 to를 쓰지 않는다: made us wash. 나머지는 지각동사·have + p.p.·감정분사로 모두 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'I had a strange experience yesterday. I ①<u>heard someone call</u> my name at the station. When I turned around, I ②<u>saw a bag lying</u> on the bench. I ③<u>had it taken</u> to the lost and found. Later, the owner ④<u>got me wait</u> for a few minutes, and ⑤<u>gave me a small gift</u> to thank me.', opts: ['① heard someone call', '② saw a bag lying', '③ had it taken', '④ got me wait', '⑤ gave me a small gift'], ans: 3, ex: '④ get + O + to부정사이므로 got me to wait가 옳다. 나머지는 지각동사 + 원형/V-ing, have + p.p.로 모두 옳다.' }
    ],
    blank: [
      { t: 'b', prompt: '5형식 문장의 기본 공식: S + V + O + (        )', ans: 'O.C (목적격보어)', ex: '목적격보어가 목적어의 신분·상태를 설명한다.' },
      { t: 'b', prompt: '사역동사 make · let · have의 목적격보어 형태: (          )', ans: '동사원형', ex: 'to부정사를 쓰지 않는다.' },
      { t: 'b', prompt: 'get + O + (          ) — get은 사역동사가 아니다.', ans: 'to부정사', ex: 'get + O + to V / get + O + p.p.' },
      { t: 'b', prompt: '지각동사 see · hear · watch · feel + O + 동사원형 / (        ) / p.p.', ans: '현재분사(V-ing)', ex: '동사원형은 전체 동작, V-ing는 진행 중인 동작.' },
      { t: 'b', prompt: 'have + O + (      ) : 남에게 시킴 (예: have my hair cut)', ans: '과거분사(p.p.)', ex: '목적어와 수동 관계.' },
      { t: 'b', prompt: 'He was made (    ) wait for an hour. (수동태에서 되살아나는 말)', ans: 'to', ex: 'be made to V · be seen to V.' }
    ]
  });

  /* ============================================================
   * UNIT 02 — 완료시제 & 수동태 심화
   * ============================================================ */
  UNITS.push({
    no: '02', id: 'u2',
    title: '완료시제 & 수동태 심화',
    sub: '시제별 수동태 · 수동태 불가 동사',
    image: 'assets/illus-unit02.webp',
    imageCaption: '「시간의 선로」 — 지나간 칸과 지금 칸, 다음 칸을 잇는 기차와 시계들이 완료시제와 시제별 수동태의 시간 관계를 보여 준다.',
    frame: {
      a: {
        heading: 'A. 완료시제 — 기준 시점보다 앞선 일을 표현한다',
        blocks: [
          { t: 'p', html: '완료시제는 <b>have + p.p.</b>의 형태로, 어떤 기준 시점까지의 <b>완료·경험·계속</b>을 나타낸다.' },
          { t: 'formula', html: 'have/has + p.p. (현재완료) &nbsp;·&nbsp; had + p.p. (과거완료) &nbsp;·&nbsp; will have + p.p. (미래완료)' },
          { t: 'p', html: '<b>현재완료</b>: already, yet, just, ever, never, for, since &nbsp;/&nbsp; <b>과거완료</b>: by the time + 과거, before, after (과거보다 더 이전) &nbsp;/&nbsp; <b>미래완료</b>: by + 미래 시점' }
        ]
      },
      b: {
        heading: 'B. 시제별 수동태 — be동사의 시제를 바꾼다',
        blocks: [
          { t: 'list', items: [
            '수동태 기본 공식: <b>be동사 + p.p.</b> (+ by 행위자)',
            '시제는 <b>be동사</b>가 담당한다: is → was → is being → has been → had been → will be',
            '현재진행 수동: is/are <b>being</b> p.p. &nbsp;/&nbsp; 과거진행 수동: was/were <b>being</b> p.p.',
            '현재완료 수동: has/have <b>been</b> p.p. &nbsp;/&nbsp; 과거완료 수동: had <b>been</b> p.p.',
            '조동사 수동: can/must/should + <b>be</b> p.p. &nbsp;/&nbsp; will + <b>be</b> p.p.'
          ]}
        ]
      },
      table: {
        head: ['시제', '수동태 구조', '예문'],
        rows: [
          ['현재', 'is / are + p.p.', 'English is spoken around the world.'],
          ['과거', 'was / were + p.p.', 'The bridge was built in 1990.'],
          ['현재진행', 'is / are being + p.p.', 'The road is being repaired now.'],
          ['현재완료', 'has / have been + p.p.', 'The room has been cleaned.'],
          ['과거완료', 'had been + p.p.', 'The tickets had been sold out.'],
          ['미래', 'will be + p.p.', 'The work will be finished soon.']
        ]
      },
      caution: { title: '주의', html: '<b>수동태로 쓸 수 없는 동사</b>는 능동형으로만 쓴다. <i>happen, occur, take place, break out, arise, come about</i>(일어나다)와 <i>belong to, resemble, consist of, lack, suit, fit, have(소유)</i>(상태)는 수동태가 없다. <i>The accident was happened.</i> (X) → <i>The accident happened.</i> / <i>This house is belonged to him.</i> (X) → <i>belongs to him.</i>' },
      summary: [
        ['완료 공식', 'have/has + p.p. · had + p.p.'],
        ['수동 공식', 'be + p.p. (시제는 be가 담당)'],
        ['진행 수동', 'is/was being + p.p.'],
        ['완료 수동', 'has/had been + p.p.'],
        ['불가 동사', 'happen · occur · break out · belong to · resemble']
      ]
    },
    checkup: [
      { t: 'c', prompt: 'The letter ___ (send) yesterday.', opts: ['was sent', 'sent'], ans: 0, ex: 'yesterday(과거) + 편지는 보내지는 대상 → was sent.' },
      { t: 'c', prompt: 'The accident ___ (happen) at midnight.', opts: ['was happened', 'happened'], ans: 1, ex: 'happen은 수동태로 쓸 수 없는 동사이므로 happened.' },
      { t: 'c', prompt: 'This building ___ (belong) to my uncle.', opts: ['is belonged', 'belongs'], ans: 1, ex: 'belong to는 수동태 불가 상태동사 → belongs.' },
      { t: 'c', prompt: 'By next month, the bridge ___ (complete) by the city.', opts: ['will be completed', 'will complete'], ans: 0, ex: '미래 시점 + 다리는 완성되는 대상 → will be completed.' }
    ],
    check: [
      { t: 'c', prompt: 'This song ___ everywhere these days.', opts: ['hears', 'is heard', 'was heard', 'is hearing', 'hear'], ans: 1, ex: '노래가 들리는 대상 + these days(현재) → 현재 수동태 is heard.' },
      { t: 'c', prompt: 'The problem ___ at the meeting right now.', opts: ['discusses', 'is discussing', 'is being discussed', 'was discussed', 'has discussed'], ans: 2, ex: 'right now(지금 진행 중) + 수동 → 현재진행 수동 is being discussed.' },
      { t: 't', prompt: 'The new library ___ (open) by the mayor last week. 빈칸에 알맞은 말을 쓰시오.', accept: ['wasopened'], ans: 'was opened', ex: 'last week(과거) + 수동 → was opened.' },
      { t: 't', prompt: 'The castle ___ (build) in the 15th century.', accept: ['wasbuilt'], ans: 'was built', ex: '과거 + 수동 → was built.' },
      { t: 'c', prompt: 'Nothing ___ since we arrived.', opts: ['happened', 'was happened', 'has happened', 'is happened', 'was happening'], ans: 2, ex: 'since(현재완료) + happen은 수동태 불가 → has happened.' },
      { t: 't', prompt: 'The report must ___ (submit) by Friday.', accept: ['besubmitted'], ans: 'be submitted', ex: '조동사 must + be p.p. → be submitted.' },
      { t: 'c', prompt: 'The meeting ___ because of the heavy snow yesterday.', opts: ['was canceled', 'is canceled', 'has canceled', 'cancels', 'was canceling'], ans: 0, ex: 'yesterday(과거) + 회의는 취소된 대상 → was canceled.' },
      { t: 'c', prompt: 'A big fire ___ in the market last night.', opts: ['was broken out', 'broke out', 'was breaking out', 'has broken out', 'is broken out'], ans: 1, ex: 'break out은 수동태 불가 + last night(과거) → broke out.' }
    ],
    train1: [
      { t: 'c', prompt: 'The road ___ because of the flooding.', opts: ['is repairing', 'is being repaired', 'being repaired', 'has repaired', 'repairs'], ans: 1, ex: '도로는 보수되는 대상 + 진행 중 → 현재진행 수동 is being repaired.' },
      { t: 'c', prompt: 'The old bridge ___ by the end of next year.', opts: ['will complete', 'will be completed', 'completes', 'has completed', 'is completing'], ans: 1, ex: 'by the end of next year(미래 완료 시점) + 수동 → will be completed.' },
      { t: 'c', prompt: 'The package ___ to the wrong address.', opts: ['delivered', 'was delivered', 'was deliver', 'is delivering', 'delivering'], ans: 1, ex: '소포는 배달된 대상이므로 과거 수동태 was delivered.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['The bridge was built in 1990.', 'The problem is being discussed.', 'A terrible accident was happened last night.', 'English is spoken all over the world.', 'The room has been cleaned.'], ans: 2, ex: 'happen은 수동태 불가 동사이므로 A terrible accident happened last night.' }
    ],
    train2: [
      { t: 't', prompt: 'Someone has broken the window. → The window ___ ___ broken. (빈칸에 알맞은 말 2단어)', accept: ['hasbeen'], ans: 'has been', ex: '현재완료 수동: has been broken.' },
      { t: 'c', prompt: 'Everything ___ before the guests arrived.', opts: ['prepared', 'was prepared', 'has been prepared', 'had been prepared', 'is prepared'], ans: 3, ex: '손님들이 도착한 때(과거)보다 더 먼저 준비된 일 → 과거완료 수동 had been prepared.' },
      { t: 'c', prompt: '다음 중 수동태로 바꿀 수 없는 문장은?', opts: ['They built the tower.', 'She wrote the letter.', 'The accident occurred at night.', 'We must finish the work.', 'Someone stole my bike.'], ans: 2, ex: 'occur는 수동태 불가 동사이므로 수동태로 바꿀 수 없다.' },
      { t: 'c', prompt: 'She ___ in Seoul for ten years.', opts: ['has lived', 'has been lived', 'lived by', 'was lived', 'is living by'], ans: 0, ex: 'live는 자동사(수동태 불가) + for ten years(계속) → 현재완료 has lived.' }
    ],
    mini: [
      { t: 'c', prompt: 'The new road ___ right now.', opts: ['builds', 'is built', 'is being built', 'has built', 'was building'], ans: 2, ex: 'right now + 수동 → is being built.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 것은?', opts: ['He was given a second chance.', 'The book was written by her.', 'The meeting was held yesterday.', 'The sun was rose at six.', 'The song is loved by many.'], ans: 3, ex: 'rise는 자동사이므로 수동태가 아니다: The sun rose at six.' },
      { t: 'c', prompt: 'By the time we arrived, the tickets ___ already ___.', opts: ['had / sold', 'had / been sold', 'have / been sold', 'was / sold', 'are / sold'], ans: 1, ex: '우리가 도착한 과거 시점보다 먼저 매진 → 과거완료 수동 had been sold.' },
      { t: 'c', prompt: '다음 중 수동태로 바꿀 수 없는 문장은?', opts: ['Somebody opened the door.', 'They will hold the festival.', 'The baby resembles his father.', 'Someone has taken my umbrella.', 'We can solve the problem.'], ans: 2, ex: 'resemble은 수동태 불가 상태동사이다.' },
      { t: 'c', prompt: 'This palace ___ in 1395.', opts: ['is built', 'was built', 'has built', 'is building', 'builds'], ans: 1, ex: '1395년(과거) + 궁은 지어진 대상 → was built.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'Last night, a huge fire ①<u>broke out</u> at the market, and several shops ②<u>were destroyed</u>. The cause ③<u>are being investigated</u> now, and the local government ④<u>has promised</u> to help the owners. Fortunately, no one ⑤<u>was hurt</u> in the fire.', opts: ['① broke out', '② were destroyed', '③ are being investigated', '④ has promised', '⑤ was hurt'], ans: 2, ex: '③ The cause는 단수이므로 are → is being investigated. break out은 수동태 불가 동사이므로 ①은 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'The city\'s new library ①<u>was opened</u> to the public last week. It ②<u>has been built</u> for three years, and more than 10,000 books ③<u>were donated</u> by local people. The library ④<u>is located</u> near the station, so it ⑤<u>easily visits</u> by many students.', opts: ['① was opened', '② has been built', '③ were donated', '④ is located', '⑤ easily visits'], ans: 4, ex: '⑤ 도서관은 「방문되는」 대상이므로 수동태로 써야 한다: easily visits → is easily visited.' }
    ],
    blank: [
      { t: 'b', prompt: '현재완료 공식: has/have + (        )', ans: '과거분사(p.p.)', ex: 'have + p.p. — 완료·경험·계속.' },
      { t: 'b', prompt: '과거완료 수동태 공식: had + (      ) + p.p.', ans: 'been', ex: 'had been + p.p.' },
      { t: 'b', prompt: '현재진행 수동태 공식: is/are + (      ) + p.p.', ans: 'being', ex: 'is being + p.p.' },
      { t: 'b', prompt: '미래 수동태 공식: will + (      ) + p.p.', ans: 'be', ex: 'will be + p.p.' },
      { t: 'b', prompt: '수동태로 쓸 수 없는 동사 3개: happen, occur, (          )', ans: 'break out (예: take place, belong to, resemble)', ex: '자동사·상태동사는 수동태가 없다.' },
      { t: 'b', prompt: '4형식 수동태: He was (        ) a second chance. (give)', ans: 'given', ex: '사람 주어 수동태: He was given a second chance. / A second chance was given to him.' }
    ]
  });

  /* ============================================================
   * UNIT 03 — to부정사 & 동명사 심화
   * ============================================================ */
  UNITS.push({
    no: '03', id: 'u3',
    title: 'to부정사 & 동명사 심화',
    sub: '완료부정사 · 의미상 주어 · 동명사와의 구별',
    diagram: {
      title: '한눈에 보는 선택 지도',
      rows: [
        ['to부정사만', 'decide · hope · plan · promise · refuse · agree · expect · learn · want · wish'],
        ['동명사만', 'enjoy · finish · mind · avoid · deny · admit · give up · look forward to · insist on · succeed in · be good at · can\'t help'],
        ['의미가 갈리는 동사', 'remember / forget / stop / try / regret']
      ]
    },
    frame: {
      a: {
        heading: 'A. to부정사의 시제 · 태 · 의미상 주어',
        blocks: [
          { t: 'p', html: 'to부정사는 시제를 <b>완료부정사</b>로 표현한다. 술어동사보다 <b>앞선 일</b>이면 <b>to have + p.p.</b>를 쓴다.' },
          { t: 'formula', html: '완료부정사 to have + p.p. &nbsp;/&nbsp; 수동부정사 to be + p.p. &nbsp;/&nbsp; 완료수동 to have been + p.p.' },
          { t: 'p', html: '<b>의미상 주어</b>: <b>for + 목적격</b>(일반 형용사) / <b>of + 목적격</b>(kind, nice, wise, careless, foolish처럼 <b>사람의 성질</b>을 나타내는 형용사)' },
          { t: 'p', html: '「It is + 형용사 + <b>for / of</b> + O + to V」 &nbsp;<i>It is important for students to read every day.</i> / <i>It was kind of you to help me.</i>' }
        ]
      },
      b: {
        heading: 'B. 동명사의 시제 · 의미상 주어와 to부정사/동명사 구별',
        blocks: [
          { t: 'list', items: [
            '동명사 의미상 주어: <b>소유격(my) / 목적격(me)</b> + V-ing &nbsp;<i>I don\'t mind your opening the window.</i>',
            '완료동명사: <b>having + p.p.</b> — 술어동사보다 앞선 일 &nbsp;<i>He denied having met her.</i>',
            '<b>to부정사만</b>: decide, hope, plan, promise, refuse, agree, expect, learn, want, wish',
            '<b>동명사만</b>: enjoy, finish, mind, avoid, deny, admit, give up, look forward to, insist on, succeed in, be good at, can\'t help',
            '<b>의미가 갈리는 동사</b>: remember / forget (to V: 할 일 · V-ing: 한 일), stop (to V: 하러 멈춤 · V-ing: 멈춤), try (to V: 시도 · V-ing: 견본으로 해 봄)'
          ]}
        ]
      },
      table: {
        head: ['구분', '쓰임', '예문'],
        rows: [
          ['to부정사', '목적어로 to부정사만: decide · hope · promise', 'She decided to study abroad.'],
          ['동명사', '목적어로 동명사만: enjoy · avoid · give up', 'He avoided answering the question.'],
          ['의미 차이', 'remember / forget + to V: 할 일', 'Remember to lock the door.'],
          ['의미 차이', 'remember / forget + V-ing: 한 일', 'I remember meeting her at the party.'],
          ['의미상 주어', '사람의 성질이면 of, 일반이면 for', 'It is kind of you to help me.']
        ]
      },
      caution: { title: '주의', html: '전치사 뒤에는 항상 <b>동명사</b>가 온다: <i>look forward to <b>seeing</b> you / insist on <b>paying</b> / be good at <b>making</b> / succeed in <b>achieving</b>.</i> 여기서 to는 <b>전치사</b>이므로 to V가 아니다. 또한 <i>It is careless of me to lose the ticket.</i>처럼 <b>careless</b>는 사람의 성질 형용사이므로 <b>of</b>를 쓴다.' },
      summary: [
        ['완료부정사', 'to have + p.p. (앞선 일)'],
        ['의미상 주어', 'for + 목적격 / of + 목적격(사람의 성질)'],
        ['완료동명사', 'having + p.p.'],
        ['동명사만', 'enjoy · mind · avoid · deny · give up'],
        ['to부정사만', 'decide · hope · promise · refuse']
      ]
    },
    checkup: [
      { t: 'c', prompt: 'I forgot ___ the door, so I went back.', opts: ['locking', 'to lock'], ans: 1, ex: '문을 잠그지 않은 채 나와서 되돌아갔다 → forget + to V(할 일을 잊다).' },
      { t: 'c', prompt: 'She enjoys ___ to jazz.', opts: ['listen', 'listening'], ans: 1, ex: 'enjoy는 동명사만 목적어로 취한다.' },
      { t: 'c', prompt: 'He is said ___ a great writer in his days.', opts: ['to be', 'to have been'], ans: 1, ex: 'his days(과거) 시절의 일이므로 완료부정사 to have been.' },
      { t: 'c', prompt: 'It was kind ___ you to help me.', opts: ['for', 'of'], ans: 1, ex: 'kind는 사람의 성질 형용사이므로 of.' }
    ],
    check: [
      { t: 'c', prompt: 'I remember ___ her at the party last year.', opts: ['meeting', 'to meet'], ans: 0, ex: 'last year의 과거 일을 기억 → remember + V-ing.' },
      { t: 'c', prompt: 'You must remember ___ him at the station at 5.', opts: ['meeting', 'to meet'], ans: 1, ex: '앞으로 만나야 할 일(미래) → remember + to V.' },
      { t: 'c', prompt: 'He stopped ___ for his health.', opts: ['smoking', 'to smoke'], ans: 0, ex: '건강을 위해 담배를 끊었다 → stop + V-ing(멈추다).' },
      { t: 'c', prompt: 'He stopped ___ during the trip.', opts: ['smoking', 'to smoke'], ans: 1, ex: '여행 중 담배를 피우러 멈췄다 → stop + to V(하러 멈추다).' },
      { t: 't', prompt: 'Thank you for ___ (help) me.', accept: ['helping'], ans: 'helping', ex: '전치사 for 뒤에는 동명사 helping.' },
      { t: 'c', prompt: 'I don\'t mind ___ for a few minutes.', opts: ['waiting', 'to wait'], ans: 0, ex: 'mind는 동명사만 취한다: mind waiting.' },
      { t: 't', prompt: 'The boy denied ___ (break) the window.', accept: ['breaking'], ans: 'breaking', ex: 'deny는 동명사만 취한다: denied breaking.' },
      { t: 'c', prompt: 'She promised ___ me tonight.', opts: ['calling', 'to call'], ans: 1, ex: 'promise는 to부정사를 목적어로 취한다.' }
    ],
    train1: [
      { t: 'c', prompt: '다음 중 목적어로 동명사만을 취하는 동사는?', opts: ['decide', 'hope', 'refuse', 'avoid', 'promise'], ans: 3, ex: 'avoid는 동명사만 목적어로 취한다. decide·hope·refuse·promise는 to부정사를 취한다.' },
      { t: 'c', prompt: 'He seems ___ ill for a long time.', opts: ['to be', 'to have been', 'being', 'been', 'be'], ans: 1, ex: 'for a long time 동안 아팠던 과거의 사실 → 완료부정사 to have been.' },
      { t: 'c', prompt: 'It was careless ___ me to lose the ticket.', opts: ['for', 'to', 'of', 'by', 'with'], ans: 2, ex: 'careless는 사람의 성질 형용사이므로 of.' },
      { t: 'c', prompt: 'I\'m looking forward to ___ you again.', opts: ['see', 'seeing', 'saw', 'be seen', 'to see'], ans: 1, ex: 'look forward to의 to는 전치사이므로 동명사 seeing.' }
    ],
    train2: [
      { t: 't', prompt: 'It seems that he lost his passport. = He seems ___ ___ ___ his passport. (3단어)', accept: ['tohavelost'], ans: 'to have lost', ex: 'seems that절을 완료부정사 구문으로: seems to have lost.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['She decided to study abroad.', 'I enjoyed to read the novel.', 'He denied taking the money.', 'Remember to bring your book.', 'I don\'t mind helping you.'], ans: 1, ex: 'enjoy는 동명사만 취하므로 I enjoyed reading the novel.' },
      { t: 'c', prompt: 'It is important ___ students to read every day.', opts: ['for', 'of', 'to', 'that', 'with'], ans: 0, ex: 'important는 사람의 성질 형용사가 아니므로 for + 목적격.' },
      { t: 'c', prompt: 'My sister insisted on ___ the bill herself.', opts: ['pay', 'paying', 'to pay', 'paid', 'pays'], ans: 1, ex: '전치사 on 뒤에는 동명사 paying.' }
    ],
    mini: [
      { t: 'c', prompt: 'I can\'t help ___ when I watch that movie.', opts: ['to laugh', 'laughing', 'laugh', 'laughed', 'laughs'], ans: 1, ex: 'can\'t help + V-ing = ~하지 않을 수 없다.' },
      { t: 'c', prompt: 'He is known ___ many novels in the past.', opts: ['to write', 'to have written', 'writing', 'wrote', 'writes'], ans: 1, ex: 'in the past(과거)의 일 → 완료부정사 to have written.' },
      { t: 'c', prompt: 'It was foolish ___ him to give up so easily.', opts: ['for', 'of', 'to', 'in', 'on'], ans: 1, ex: 'foolish는 사람의 성질 형용사이므로 of.' },
      { t: 'c', prompt: 'Don\'t forget ___ the light before you leave.', opts: ['turning off', 'to turn off', 'turn off', 'turned off', 'turns off'], ans: 1, ex: '앞으로 해야 할 일 → forget + to V.' },
      { t: 'c', prompt: 'She succeeded in ___ her goal.', opts: ['achieve', 'achieving', 'to achieve', 'achieved', 'achieves'], ans: 1, ex: 'succeed in + 동명사.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'Many students find it difficult ①<u>to manage</u> their time well. Some spend hours ②<u>playing</u> games and forget ③<u>finishing</u> their homework on time. If you want to improve your grades, it is important ④<u>for you to make</u> a study plan. Also, it is wise ⑤<u>of you to check</u> your progress every week.', opts: ['① to manage', '② playing', '③ finishing', '④ for you to make', '⑤ of you to check'], ans: 2, ex: '③ forget 뒤에는 「앞으로 해야 할 일」이므로 to부정사 to finish가 와야 한다. spend hours V-ing(②), It is important for O to V(④), It is wise of O to V(⑤)는 모두 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'My father stopped ①<u>smoking</u> two years ago for his health. Since then, he has tried ②<u>to exercise</u> every morning. My mother enjoys ③<u>to cook</u> healthy meals for us. She is also good at ④<u>making</u> desserts with less sugar. We are all proud ⑤<u>of him</u> for his effort.', opts: ['① smoking', '② to exercise', '③ to cook', '④ making', '⑤ of him'], ans: 2, ex: '③ enjoy는 동명사만 목적어로 취하므로 enjoys cooking. stop smoking(끊다), try to exercise(시도), be good at V-ing는 옳다.' }
    ],
    blank: [
      { t: 'b', prompt: '완료부정사 공식: to have + (      )', ans: 'p.p. (과거분사)', ex: '술어동사보다 앞선 일.' },
      { t: 'b', prompt: '수동부정사 공식: to be + (      )', ans: 'p.p.', ex: 'to be + p.p.' },
      { t: 'b', prompt: '동명사의 의미상 주어: (        ) + 동명사 (예: your opening)', ans: '소유격 (또는 목적격)', ex: '문어체는 소유격, 구어체는 목적격.' },
      { t: 'b', prompt: '완료동명사 공식: (        ) + p.p.', ans: 'having', ex: 'having + p.p.' },
      { t: 'b', prompt: 'It is kind (    ) you to help me. (사람의 성질 형용사)', ans: 'of', ex: 'for + 목적격(일반) / of + 목적격(사람의 성질).' },
      { t: 'b', prompt: 'stop + (        ) = ~하던 것을 멈추다 / stop + to V = ~하러 멈추다', ans: 'V-ing (동명사)', ex: 'He stopped smoking. / He stopped to smoke.' }
    ]
  });

  /* ============================================================
   * UNIT 04 — 분사 & 분사구문
   * ============================================================ */
  UNITS.push({
    no: '04', id: 'u4',
    title: '분사 & 분사구문',
    sub: '감정분사 · 능동/수동 분사구문',
    image: 'assets/illus-unit04.webp',
    imageCaption: '「흥미와 감정의 무대」 — 왼쪽 인물은 빛나는 구체에 호기심을 느끼며(원인을 만드는 쪽), 오른쪽 인물은 편안한 의자에서 그 영향을 받아 쉬고 있다. -ing(일으키는)와 -ed(느끼는)의 차이를 담았다.',
    frame: {
      a: {
        heading: 'A. 감정분사 — 원인을 만드는 -ing, 감정을 느끼는 -ed',
        blocks: [
          { t: 'p', html: '<b>-ing</b>: ~하게 하는 (감정을 <b>일으키는 대상·원인</b>) &nbsp;/&nbsp; <b>-ed</b>: ~하게 느끼는 (<b>감정을 느끼는 사람</b>)' },
          { t: 'formula', html: 'interesting (사물·상황) / interested (사람) &nbsp;·&nbsp; exciting / excited &nbsp;·&nbsp; boring / bored' },
          { t: 'p', html: '<b>사람의 감정</b>: surprised, tired, confused, disappointed, embarrassed, frightened, moved, satisfied, annoyed, shocked, relaxed' },
          { t: 'p', html: '<b>사물·상황의 성격</b>: surprising, tiring, confusing, disappointing, embarrassing, frightening, moving, satisfying, annoying, shocking, relaxing' }
        ]
      },
      b: {
        heading: 'B. 분사구문 — 접속사와 주어를 생략하고 분사로 이끈다',
        blocks: [
          { t: 'list', items: [
            '동시 상황 · <b>능동</b> → <b>V-ing</b> ~ &nbsp;<i>Walking along the street, I met him.</i> (I가 걷는다)',
            '동시 상황 · <b>수동</b> → <b>p.p.</b> ~ &nbsp;<i>Seen from the sky, the city looks like a map.</i> (도시가 보인다)',
            '<b>앞선 일</b>(완료) · 능동 → <b>having p.p.</b> ~ / 수동 → <b>having been p.p.</b> ~',
            '수동 진행 → <b>being p.p.</b> ~ &nbsp;<i>Being repaired, the road was closed.</i>',
            '부정 → <b>Not</b> + V-ing / p.p. &nbsp;<i>Not knowing what to say, he kept silent.</i>'
          ]}
        ]
      },
      table: {
        head: ['구분', '의미', '예문'],
        rows: [
          ['V-ing ~', '주어가 직접 하는 능동·동시 상황', 'Hearing the news, she cried.'],
          ['p.p. ~', '주어가 당하는 수동', 'Written in easy English, the book is popular.'],
          ['having p.p. ~', '주절보다 먼저 끝난 능동', 'Having finished his homework, he went out.'],
          ['being p.p. ~', '진행 중인 수동', 'Being repaired, the road is closed to cars.'],
          ['Not ~', '부정의 분사구문', 'Not knowing what to say, he kept silent.']
        ]
      },
      caution: { title: '주의', html: '분사구문의 <b>주어는 주절의 주어와 같아야</b> 한다. <i>Reading every day, your vocabulary will improve.</i> (X) → <i>Reading every day, <b>you</b> will improve your vocabulary.</i> 또한 감정분사는 <b>사람이 느끼면 -ed</b>, <b>대상이 일으키면 -ing</b>다. <i>I am interesting in science.</i> (X) → <i>I am interested in science.</i>' },
      summary: [
        ['감정분사', '대상·원인 -ing / 사람 -ed'],
        ['능동 분사구문', 'V-ing ~'],
        ['수동 분사구문', 'p.p. ~'],
        ['완료 분사구문', 'having (been) p.p. ~'],
        ['부정', 'Not + V-ing / p.p.']
      ]
    },
    checkup: [
      { t: 'c', prompt: 'The game was so ___.', opts: ['exciting', 'excited'], ans: 0, ex: '경기가 흥분을 일으키는 대상이므로 exciting.' },
      { t: 'c', prompt: 'I was ___ to hear the news.', opts: ['surprising', 'surprised'], ans: 1, ex: '내가 놀람을 느꼈으므로 surprised.' },
      { t: 'c', prompt: '___ along the street, I met him.', opts: ['Walking', 'Walked'], ans: 0, ex: 'I가 걷는 능동이므로 Walking.' },
      { t: 'c', prompt: '___ more time, I could do it.', opts: ['Given', 'Giving'], ans: 0, ex: '시간이 나에게 주어지는 수동이므로 Given.' }
    ],
    check: [
      { t: 'c', prompt: 'The book was ___, so I stopped reading.', opts: ['boring', 'bored'], ans: 0, ex: '책이 지루함을 일으키는 대상이므로 boring.' },
      { t: 'c', prompt: 'She felt ___ after the long trip.', opts: ['tiring', 'tired'], ans: 1, ex: '사람이 피곤을 느꼈으므로 tired.' },
      { t: 'c', prompt: 'Look at the ___ leaves on the ground.', opts: ['falling', 'fallen'], ans: 1, ex: '이미 땅에 떨어진 잎 → fallen(완료·수동의 의미).' },
      { t: 'c', prompt: 'The man ___ by the door is my uncle.', opts: ['standing', 'stood'], ans: 0, ex: '문 옆에 서 있는 사람은 능동이므로 standing.' },
      { t: 'c', prompt: '___ the news, she cried.', opts: ['Hearing', 'Heard'], ans: 0, ex: 'she가 뉴스를 듣는 능동이므로 Hearing.' },
      { t: 'c', prompt: 'The book, ___ in easy English, is popular.', opts: ['writing', 'written'], ans: 1, ex: '책이 쉬운 영어로 쓰인 수동이므로 written.' },
      { t: 'c', prompt: '___ what to say, he kept silent.', opts: ['Not knowing', 'Not known'], ans: 0, ex: '그가 무엇을 말할지 모르는 능동 + 부정 → Not knowing.' },
      { t: 'c', prompt: 'The letter ___ yesterday will arrive tomorrow.', opts: ['sent', 'sending'], ans: 0, ex: '어제 보내진 편지 → 수동 과거분사 sent.' }
    ],
    train1: [
      { t: 'c', prompt: '다음 중 감정분사가 바르게 쓰인 문장은?', opts: ['I am interesting in science.', 'The news was surprised.', 'We were excited about the trip.', 'The movie was bored.', 'He looks tiring today.'], ans: 2, ex: 'We were excited about the trip.: 사람이 신남을 느꼈다. 나머지는 interesting→interested, surprised→surprising, bored→boring, tiring→tired.' },
      { t: 'c', prompt: '___ his homework, he went out to play.', opts: ['Having finished', 'Finishing'], ans: 0, ex: '숙제를 끝낸 것이 나가서 놀기보다 먼저이므로 완료 분사구문 Having finished.' },
      { t: 'c', prompt: 'The boy ___ in the accident was taken to the hospital.', opts: ['injuring', 'injured'], ans: 1, ex: '사고에서 다친(부상당한) 소년 → 수동 injured.' },
      { t: 'c', prompt: '___ from the mountain, the village looks beautiful.', opts: ['Seeing', 'Seen', 'To see', 'See', 'Sees'], ans: 1, ex: '마을이 산에서 보이는 수동이므로 Seen.' }
    ],
    train2: [
      { t: 't', prompt: 'Because she was tired, she went to bed early. = ___ tired, she went to bed early. (첫 단어)', accept: ['being'], ans: 'Being', ex: 'be동사 was를 능동 분사구문 Being으로 바꾼다.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['Arriving at the station, I called him.', 'Surprised by the news, she couldn\'t speak.', 'Knowing the answer, he raised his hand.', 'Was born in Seoul, he moved to Busan.', 'The man wearing a hat is my father.'], ans: 3, ex: 'be born은 수동이므로 Being born in Seoul, he moved to Busan.이 옳다.' },
      { t: 'c', prompt: 'The teacher came into the classroom, ___ by the students.', opts: ['followed', 'following'], ans: 0, ex: '선생님은 학생들에게 뒤따름을 당하여(둘러싸여) 들어왔다 → 수동 followed.' },
      { t: 'c', prompt: '다음 중 어법상 옳은 문장은?', opts: ['The film was so bored.', 'I\'m very exciting about the concert.', 'She was disappointing at the result.', 'The result was disappointing.', 'He is interesting in history.'], ans: 3, ex: 'The result was disappointing.: 결과가 실망을 일으키는 대상이므로 -ing. 나머지는 모두 -ing/-ed가 뒤바뀌었다.' }
    ],
    mini: [
      { t: 'c', prompt: '___ in the warm sunlight, the cat fell asleep.', opts: ['Bathed', 'Bathing'], ans: 1, ex: '고양이가 햇볕을 쬐는 능동(스스로 몸을 따뜻하게 함)이므로 Bathing.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 것은?', opts: ['Not having enough money, I couldn\'t buy it.', 'Seen from the sky, the city looks like a map.', 'Having eaten lunch, we went for a walk.', 'Surprising at the news, he jumped.', 'The broken window was repaired.'], ans: 3, ex: '사람이 놀람을 느끼면 Surprised at the news.' },
      { t: 'c', prompt: 'There are many ___ leaves on the street in autumn.', opts: ['falling', 'fallen'], ans: 1, ex: '이미 떨어진 낙엽이므로 fallen.' },
      { t: 'c', prompt: '___ carefully, the driver avoided the accident.', opts: ['Driving', 'Driven', 'To drive', 'Drove', 'Drives'], ans: 0, ex: '운전자가 조심스럽게 운전하는 능동 → Driving.' },
      { t: 'c', prompt: 'The concert was so ___ that everyone clapped.', opts: ['moved', 'moving', 'move', 'movingly', 'moves'], ans: 1, ex: '콘서트가 감동을 일으키는 대상이므로 moving.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'Last weekend I went to a concert with my friends. The music was so ①<u>exciting</u> that we all stood up. ②<u>Surprising</u> by the wonderful stage, my friend couldn\'t say anything. ③<u>Looking</u> around the hall, I saw many people singing along. ④<u>Written</u> by a famous composer, the song was familiar to everyone. ⑤<u>Having enjoyed</u> the show, we decided to go again next month.', opts: ['① exciting', '② Surprising', '③ Looking', '④ Written', '⑤ Having enjoyed'], ans: 1, ex: '② 사람이 놀람을 느끼므로 Surprised. 나머지는 능동 분사구문(Looking, Having enjoyed), 수동 분사(Written), 감정분사(exciting)로 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: '①<u>Walking</u> to school, I found a wallet on the street. ②<u>Opened</u> it, I saw an ID card inside. I thought the owner must be ③<u>worried</u> about it. ④<u>Not knowing</u> what to do, I took it to the police station. The officer said, "It was kind of you." I felt ⑤<u>proud</u> of myself.', opts: ['① Walking', '② Opened', '③ worried', '④ Not knowing', '⑤ proud'], ans: 1, ex: '② 지갑을 연 것은 내가 한 능동 행동이므로 Opening it. 주어 I와의 관계가 능동이다.' }
    ],
    blank: [
      { t: 'b', prompt: '감정분사: -ing는 (①        )이/가 감정을 일으키는 느낌, -ed는 (②        )이/가 감정을 느끼는 형태', ans: '① 사물·상황 ② 사람', ex: 'interesting(사물) / interested(사람).' },
      { t: 'b', prompt: '능동 분사구문: (          ) ~ (동사원형 + ing)', ans: 'V-ing (현재분사)', ex: 'Walking along the street, I met him.' },
      { t: 'b', prompt: '수동 분사구문: (          ) ~', ans: 'p.p. (과거분사)', ex: 'Seen from the sky, ...' },
      { t: 'b', prompt: '완료 분사구문(능동): (        ) + p.p.', ans: 'having', ex: 'Having finished his homework, ...' },
      { t: 'b', prompt: '수동 완료 분사구문: having been + (        )', ans: 'p.p.', ex: 'Having been built in 1990, the bridge is still strong.' },
      { t: 'b', prompt: '부정 분사구문: (      ) + V-ing / p.p. (예: Not knowing...)', ans: 'Not', ex: '분사 앞에 Not을 쓴다.' }
    ]
  });

  /* ============================================================
   * UNIT 05 — 관계사 & 접속사 심화
   * ============================================================ */
  UNITS.push({
    no: '05', id: 'u5',
    title: '관계사 & 접속사 심화',
    sub: '명사절 that vs 관계대명사 what/that',
    diagram: {
      title: '관계사 선택 3단계',
      rows: [
        ['1단계 — 선행사가 있는가?', '없다 → what (the thing which) / that (명사절 접속사)'],
        ['2단계 — 관계사절에서 빠진 성분은?', '주어·목적어 → who · which · that / 소유격 → whose / 장소·때·이유 → where · when · why'],
        ['3단계 — comma로 이어지는 부가 설명인가?', ', who · , which · , whose — that은 쓸 수 없다']
      ]
    },
    frame: {
      a: {
        heading: 'A. 명사절 that vs 관계대명사 that / what',
        blocks: [
          { t: 'p', html: '<b>명사절 접속사 that</b>: 「~라는 것」, 문장 안에서 주어·목적어·보어 역할. <i>I know that she is honest.</i>' },
          { t: 'p', html: '<b>관계대명사 that</b>: 앞에 <b>선행사</b>가 있고, 선행사를 수식하는 절을 이끈다. <i>the book that I bought</i>' },
          { t: 'p', html: '<b>관계대명사 what</b> = the thing(s) which: 선행사를 <b>포함</b>한다(「~하는 것」). 앞에 선행사가 있으면 what을 쓸 수 없다. <i>What he said surprised me.</i>' },
          { t: 'p', html: '<b>whether vs if</b>: 「~인지」. 전치사 뒤, 주어 자리, or not 앞에는 <b>whether</b>만 쓴다. <i>whether he will come or not</i>' }
        ]
      },
      b: {
        heading: 'B. 관계대명사와 관계부사 — 한정적 vs 계속적',
        blocks: [
          { t: 'list', items: [
            '관계대명사 <b>who</b>(사람) · <b>which</b>(사물) · <b>that</b>(사람·사물) · <b>whose</b>(소유격) · <b>whom</b>(목적격)',
            '관계부사 <b>where</b>(곳) · <b>when</b>(때) · <b>why</b>(이유) · <b>how</b>(방법) = 「전치사 + which」 &nbsp;<i>the house where I live</i>',
            '<b>계속적 용법</b>: <b>, who / , which / , whose</b> — <b>that 불가</b>, comma 뒤에서 사물은 which, 사람은 who. <i>He has two sons, both of whom are doctors.</i>',
            '전치사 + 관계대명사: <i>the person to whom I spoke / the city in which I live</i>',
            '목적격 관계대명사는 생략 가능: <i>the book (that/which) I bought</i>'
          ]}
        ]
      },
      table: {
        head: ['구분', '쓰임', '예문'],
        rows: [
          ['명사절 that', '「~라는 것」, 선행사 없음', 'I know that he is honest.'],
          ['관계대명사 that', '앞에 선행사, 선행사 수식', 'The book that you lent me is interesting.'],
          ['관계대명사 what', '선행사를 포함 = the thing which', 'What he said surprised everyone.'],
          ['계속적 관계대명사', ', who / , which (that 불가)', 'My sister, who lives in Busan, is a nurse.'],
          ['관계부사', 'where · when · why = 전치사 + which', 'This is the house where I was born.']
        ]
      },
      caution: { title: '주의', html: '<b>what은 선행사가 있으면 쓸 수 없다</b>: <i>Everything what he said.</i> (X) → <i>Everything that he said.</i> <b>계속적 용법</b>에는 that을 쓰지 않고 comma 뒤에 which/who를 쓴다: <i>She has a brother, that works at a bank.</i> (X) → <i>, who works at a bank.</i> 그리고 <b>「~인지 아닌지」</b>는 or not과 함께 쓰일 때 whether를 쓴다: <i>I don\'t know if she is coming or not.</i> (X) → <i>whether she is coming or not.</i>' },
      summary: [
        ['명사절 that', '~라는 것 (선행사 X)'],
        ['what', 'the thing which (~하는 것)'],
        ['계속적', ', who / , which (that X)'],
        ['관계부사', 'where · when · why'],
        ['whether', '전치사 뒤 · 주어 자리 · or not']
      ]
    },
    checkup: [
      { t: 'c', prompt: 'The book ___ you lent me is interesting.', opts: ['that', 'what'], ans: 0, ex: '앞에 선행사 The book이 있으므로 what이 아니라 that.' },
      { t: 'c', prompt: '___ he said surprised everyone.', opts: ['That', 'What'], ans: 1, ex: '선행사 없이 「~하는 것」을 나타내므로 What.' },
      { t: 'c', prompt: 'I don\'t know ___ he will come.', opts: ['that', 'whether'], ans: 1, ex: '「~인지」의 의미이므로 whether.' },
      { t: 'c', prompt: 'This is the house ___ I was born.', opts: ['which', 'where'], ans: 1, ex: '장소를 나타내는 관계부사 where.' }
    ],
    check: [
      { t: 'c', prompt: 'This is the man ___ car was stolen.', opts: ['who', 'whose'], ans: 1, ex: 'car의 소유격 관계대명사 whose.' },
      { t: 'c', prompt: 'I know ___ she is honest.', opts: ['that', 'what'], ans: 0, ex: 'know의 목적어로 명사절 접속사 that.' },
      { t: 'c', prompt: '___ she told me was a lie.', opts: ['That', 'What'], ans: 1, ex: '선행사를 포함한 what(그녀가 내게 말한 것).' },
      { t: 'c', prompt: 'The city ___ I live is very quiet.', opts: ['where', 'which'], ans: 0, ex: '장소의 관계부사 where. (in which도 가능)' },
      { t: 'c', prompt: 'I have a friend ___ lives in Canada.', opts: ['who', 'which'], ans: 0, ex: '사람 선행사 + 주격 관계대명사 who.' },
      { t: 'c', prompt: 'He has two sons, both of ___ are doctors.', opts: ['them', 'whom'], ans: 1, ex: '전치사 of 뒤이므로 목적격 관계대명사 whom. (both of whom)' },
      { t: 'c', prompt: 'Tell me the reason ___ you were late.', opts: ['why', 'which'], ans: 0, ex: '이유의 관계부사 why.' },
      { t: 'c', prompt: 'The question is ___ we should accept the offer.', opts: ['if', 'whether'], ans: 1, ex: '보어 자리(주어 자리와 같은 역할)의 「~인지」절에는 whether.' }
    ],
    train1: [
      { t: 'c', prompt: '___ makes me happy is spending time with my family.', opts: ['That', 'What', 'Which', 'Who', 'Whether'], ans: 1, ex: '선행사 없이 「~하는 것」이 주어 역할 → What.' },
      { t: 'c', prompt: 'This is the restaurant ___ we had lunch yesterday.', opts: ['which', 'that', 'where', 'what', 'when'], ans: 2, ex: '장소의 관계부사 where. (at which)' },
      { t: 'c', prompt: 'I\'m not sure ___ the movie will be good or not.', opts: ['that', 'what', 'if', 'whether', 'which'], ans: 3, ex: 'or not 앞에는 whether만 쓴다.' },
      { t: 'c', prompt: 'The girl ___ is standing over there is my cousin.', opts: ['who', 'whom', 'which', 'whose', 'what'], ans: 0, ex: '사람 선행사 + 주격 관계대명사 who.' }
    ],
    train2: [
      { t: 't', prompt: 'Everything ___ he said was true. (빈칸에 알맞은 말 한 단어)', accept: ['that'], ans: 'that', ex: '선행사 Everything이 있으므로 what은 쓸 수 없고 관계대명사 that을 쓴다.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['The man whose hair is gray is my teacher.', 'What you need is a good rest.', 'I wonder that she likes the gift.', 'This is the place where we first met.', 'I have a dog which is very smart.'], ans: 2, ex: 'wonder 뒤에는 「~인지」의 의미로 whether/if를 써야 한다: I wonder whether she likes the gift.' },
      { t: 'c', prompt: 'She has a brother, ___ works at a bank.', opts: ['that', 'who', 'which', 'whom', 'whose'], ans: 1, ex: 'comma 뒤 계속적 용법에서는 that을 쓸 수 없고 사람이므로 who.' },
      { t: 't', prompt: 'I met a man. His son won the prize. = I met a man ___ son won the prize.', accept: ['whose'], ans: 'whose', ex: 'son의 소유격 관계대명사 whose.' }
    ],
    mini: [
      { t: 'c', prompt: '___ he said at the meeting made everyone angry.', opts: ['That', 'What', 'Which', 'Whether', 'Whose'], ans: 1, ex: '선행사 없이 「~하는 것」 → What.' },
      { t: 'c', prompt: 'This is the museum ___ we visited last summer.', opts: ['where', 'when', 'which', 'what', 'why'], ans: 2, ex: 'visited의 목적어가 빠진 관계대명사 which. (where는 목적어가 없는 완전한 절을 이끈다)' },
      { t: 'c', prompt: '다음 중 어법상 틀린 것은?', opts: ['Tell me what happened.', 'The bag which I bought is expensive.', 'I don\'t know if she is coming or not.', 'The reason why he left is unknown.', 'That he is afraid is true.'], ans: 2, ex: 'or not과 함께 쓰였으므로 if가 아니라 whether.' },
      { t: 'c', prompt: 'My sister, ___ lives in Busan, is a nurse.', opts: ['that', 'who', 'which', 'whom', 'whose'], ans: 1, ex: '계속적 용법 + 사람 → who.' },
      { t: 'c', prompt: 'He asked me ___ I had seen the movie before.', opts: ['that', 'whether', 'what', 'which', 'whose'], ans: 1, ex: '「~인지」를 묻는 간접의문문이므로 whether.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: '①<u>What</u> we eat has a great influence on our health. Some people believe ②<u>that</u> certain foods can make them happy. However, ③<u>if</u> we should eat more vegetables is still a question. Experts say the reason ④<u>why</u> some people gain weight is not only what they eat ⑤<u>but also</u> how they eat.', opts: ['① What', '② that', '③ if', '④ why', '⑤ but also'], ans: 2, ex: '③ 주어 자리(… is still a question)의 「~인지」절에는 whether만 쓴다: whether we should eat more vegetables. 「What we eat」(①)은 선행사를 포함한 관계대명사, believe that(②)은 명사절 접속사로 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'I met a woman ①<u>whose</u> bag was found on the train. She told me she had left it on the seat ②<u>where</u> she sat. The bag contained a book ③<u>which</u> was very old, and a letter ④<u>what</u> her grandmother had written. Everything ⑤<u>that</u> she owned was in that bag.', opts: ['① whose', '② where', '③ which', '④ what', '⑤ that'], ans: 3, ex: '④ a letter라는 선행사가 있으므로 what이 아니라 which(또는 that)를 써야 한다. Everything that(⑤)은 선행사가 있어 that이 옳다.' }
    ],
    blank: [
      { t: 'b', prompt: '명사절 접속사 that은 「~라는 것」, 관계대명사 that은 앞에 (      )가 있다.', ans: '선행사', ex: '선행사가 있으면 what을 쓸 수 없다.' },
      { t: 'b', prompt: '관계대명사 what = the thing (      )', ans: 'which', ex: 'what = the thing(s) which.' },
      { t: 'b', prompt: '「~인지 아닌지」: 전치사 뒤 · 주어 자리 · or not 앞에는 (        )를 쓴다.', ans: 'whether', ex: 'if는 위 세 자리에 쓸 수 없다.' },
      { t: 'b', prompt: '계속적 관계대명사(comma + 관계사)에는 (      )를 쓸 수 없다.', ans: 'that', ex: ', who / , which / , whose.' },
      { t: 'b', prompt: 'who / which의 소유격 관계대명사: (      )', ans: 'whose', ex: 'the man whose car was stolen.' },
      { t: 'b', prompt: '관계부사 where · when · why = 전치사 + (      )', ans: 'which', ex: 'the house in which I live = the house where I live.' }
    ]
  });

  /* ============================================================
   * UNIT 06 — 가정법 핵심
   * ============================================================ */
  UNITS.push({
    no: '06', id: 'u6',
    title: '가정법 핵심',
    sub: '가정법 과거·과거완료 · I wish · as if',
    image: 'assets/illus-unit06.webp',
    imageCaption: '「두 갈래 계단」 — 현실과 평행한 두 계단(가정법 과거·과거완료) 사이에서 선택을 고민하는 인물과 모래시계가 가정법의 시간 관계를 상징한다.',
    frame: {
      a: {
        heading: 'A. 가정법 과거 · 과거완료 — 사실과 반대되는 가정',
        blocks: [
          { t: 'formula', html: '<b>가정법 과거</b>: If + 주어 + 과거형, 주어 + would/could/might + <b>동사원형</b>' },
          { t: 'formula', html: '<b>가정법 과거완료</b>: If + 주어 + had p.p., 주어 + would/could/might + <b>have p.p.</b>' },
          { t: 'p', html: '<b>가정법 과거</b>는 현재 사실의 반대, <b>가정법 과거완료</b>는 과거 사실의 반대다. be동사는 인칭에 관계없이 <b>were</b>를 쓴다. <i>If I were a bird, I could fly.</i>' },
          { t: 'p', html: '<b>if 생략 도치</b>: <b>Were I</b> you ~ / <b>Had I</b> known ~ / <b>Should</b> it rain ~ &nbsp;·&nbsp; <b>가정법 미래</b>: If + 주어 + were to V / should V, 주어 + would V' }
        ]
      },
      b: {
        heading: 'B. I wish · as if · 가정법 구문',
        blocks: [
          { t: 'list', items: [
            '<b>I wish + 주어 + 과거형</b>: 현재 사실과 반대되는 소원 &nbsp;<i>I wish I could speak English.</i>',
            '<b>I wish + 주어 + had p.p.</b>: 과거에 대한 후회 &nbsp;<i>I wish I had listened to you.</i>',
            '<b>as if / as though + 주어 + 과거형 (had p.p.)</b>: 「마치 ~인 것처럼」 &nbsp;<i>He talks as if he knew everything.</i>',
            '<b>It is (high) time + 주어 + 과거형</b>: 「이제 ~할 때다」 &nbsp;<i>It is time you went to bed.</i>',
            '<b>but for / without = if it were not for / if it had not been for</b>: 「~이 없다면」'
          ]}
        ]
      },
      table: {
        head: ['구분', 'if절', '주절'],
        rows: [
          ['가정법 과거 (현재 반대)', 'If + 주어 + 과거형 (were)', 'would / could / might + V'],
          ['가정법 과거완료 (과거 반대)', 'If + 주어 + had p.p.', 'would / could / might + have p.p.'],
          ['혼합 가정법', 'If + 주어 + had p.p. (과거)', 'would + V (현재)'],
          ['I wish (현재 소원)', 'I wish + 주어 + 과거형', '—'],
          ['I wish (과거 후회)', 'I wish + 주어 + had p.p.', '—']
        ]
      },
      caution: { title: '주의', html: '<b>if절에는 will을 쓰지 않는다</b>: <i>If it will rain tomorrow, we would cancel the trip.</i> (X) → <i>If it <b>rained</b> tomorrow, we would cancel the trip.</i> 사실일 가능성이 높은 단순 조건은 현재형으로 쓴다: <i>If it rains tomorrow, we will cancel the trip.</i> 또 가정법 과거완료 주절은 <b>would have p.p.</b>다: <i>If I had known, I would tell you.</i> (X) → <i>would have told you.</i>' },
      summary: [
        ['가정법 과거', 'If + 과거형, would + V'],
        ['가정법 과거완료', 'If + had p.p., would have p.p.'],
        ['I wish', '현재: 과거형 / 과거: had p.p.'],
        ['as if', '과거형 / had p.p.'],
        ['if 생략', 'Were I / Had I / Should it']
      ]
    },
    checkup: [
      { t: 'c', prompt: 'If I ___ a bird, I could fly.', opts: ['am', 'were'], ans: 1, ex: '가정법 과거에서 be동사는 were.' },
      { t: 'c', prompt: 'If I had known the answer, I ___ .', opts: ['would answer', 'would have answered'], ans: 1, ex: '가정법 과거완료 주절: would have p.p.' },
      { t: 'c', prompt: 'I wish I ___ speak English fluently.', opts: ['can', 'could'], ans: 1, ex: 'I wish + 과거형: 현재 소원이므로 could.' },
      { t: 'c', prompt: 'He talks as if he ___ everything.', opts: ['knows', 'knew'], ans: 1, ex: 'as if 가정법 과거: knew.' }
    ],
    check: [
      { t: 'c', prompt: 'If it ___ tomorrow, we would stay home.', opts: ['rains', 'rained'], ans: 1, ex: '주절이 would → 가정법 과거이므로 if절도 과거형 rained.' },
      { t: 'c', prompt: 'If you had come earlier, you ___ him.', opts: ['met', 'would have met'], ans: 1, ex: '가정법 과거완료 주절: would have met.' },
      { t: 'c', prompt: 'I wish I ___ more time.', opts: ['have', 'had'], ans: 1, ex: '현재 사실과 반대되는 소원 → 과거형 had.' },
      { t: 'c', prompt: 'She acts as if she ___ a baby.', opts: ['is', 'were'], ans: 1, ex: 'as if 가정법 과거: were.' },
      { t: 'c', prompt: '___ I rich, I would travel the world.', opts: ['Were', 'Was'], ans: 0, ex: 'if 생략 도치: Were I rich.' },
      { t: 'c', prompt: 'If I were you, I ___ not go there.', opts: ['will', 'would'], ans: 1, ex: '가정법 과거 주절: would not go.' },
      { t: 'c', prompt: 'I wish I ___ that yesterday.', opts: ['didn\'t say', 'hadn\'t said'], ans: 1, ex: 'yesterday(과거)에 대한 후회 → had p.p.' },
      { t: 'c', prompt: 'It is time you ___ to bed.', opts: ['go', 'went'], ans: 1, ex: 'It is time + 주어 + 과거형(가정법).' }
    ],
    train1: [
      { t: 'c', prompt: '다음 중 어법상 옳은 문장은?', opts: ['If I was a bird, I could fly.', 'If he has time, he would visit you.', 'If I had seen her, I would have said hello.', 'I wish I can fly.', 'He talks as if he is a doctor.'], ans: 2, ex: 'If I had seen her, I would have said hello.: 가정법 과거완료로 옳다. 나머지는 was→were, has→had, can→could, is→were.' },
      { t: 'c', prompt: 'If she ___ harder, she would have passed the exam.', opts: ['studies', 'studied', 'had studied', 'has studied', 'study'], ans: 2, ex: '주절이 would have passed → 가정법 과거완료 if절 had studied.' },
      { t: 'c', prompt: 'I wish I ___ the film last night.', opts: ['saw', 'have seen', 'had seen', 'see', 'would see'], ans: 2, ex: 'last night(과거)에 대한 후회 → had seen.' },
      { t: 'c', prompt: '___ I you, I would accept the offer.', opts: ['If', 'Was', 'Were', 'Am', 'Had'], ans: 2, ex: 'if 생략 도치: Were I you.' }
    ],
    train2: [
      { t: 't', prompt: 'Because I didn\'t know his number, I couldn\'t call him. = If I ___ ___ his number, I could have called him. (2단어)', accept: ['hadknown'], ans: 'had known', ex: '가정법 과거완료 if절: had known.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['If I were tall, I would play basketball.', 'I wish I had more friends.', 'If you had left earlier, you wouldn\'t be late.', 'He speaks as if he had visited Paris.', 'If she will come, I\'ll tell her.'], ans: 4, ex: 'if절에서 미래의 뜻은 현재형으로 쓴다: If she comes, I\'ll tell her.' },
      { t: 'c', prompt: '다음 중 「가정법 과거」를 바르게 사용한 것은?', opts: ['If I have money, I will buy it.', 'I wish it were summer.', 'If he studied, he will pass.', 'She talked as if she sees me.', 'If I had a car, I will drive.'], ans: 1, ex: 'I wish it were summer.: 현재와 반대되는 소원으로 가정법 과거.' },
      { t: 'c', prompt: 'Without your help, I ___ finished the work on time.', opts: ['couldn\'t have', 'can\'t have', 'don\'t', 'didn\'t', 'mustn\'t'], ans: 0, ex: 'Without = If it had not been for → 과거 사실 반대이므로 couldn\'t have finished.' }
    ],
    mini: [
      { t: 'c', prompt: 'If I ___ him, I would apologize first.', opts: ['am', 'was', 'were', 'have been', 'will be'], ans: 2, ex: '가정법 과거에서 be동사는 were.' },
      { t: 'c', prompt: '다음 중 어법상 틀린 것은?', opts: ['I wish I could speak Spanish.', 'If it weren\'t for the rain, we would go out.', 'Had I known the truth, I would have told you.', 'She looks as if she saw a ghost.', 'If it will rain tomorrow, we would cancel the trip.'], ans: 4, ex: 'if절에는 will을 쓰지 않는다: If it rained tomorrow, we would cancel the trip.' },
      { t: 'c', prompt: 'It is time we ___ something about the problem.', opts: ['do', 'did', 'have done', 'will do', 'to do'], ans: 1, ex: 'It is time + 주어 + 과거형: did.' },
      { t: 'c', prompt: 'If he had studied harder, he ___ the test.', opts: ['passes', 'passed', 'would pass', 'would have passed', 'will pass'], ans: 3, ex: '가정법 과거완료 주절: would have passed.' },
      { t: 'c', prompt: 'I wish I ___ taller.', opts: ['am', 'are', 'was', 'were', 'be'], ans: 3, ex: 'I wish + 가정법 과거: were.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'If I ①<u>were</u> a doctor, I would work in a small village. ②<u>Had I known</u> that you were sick, I ③<u>would have visited</u> you yesterday. But I didn\'t, so I feel sorry. I wish I ④<u>had called</u> you earlier. Next time, if you are not feeling well, I will make sure that I ⑤<u>will visit</u> you.', opts: ['① were', '② Had I known', '③ would have visited', '④ had called', '⑤ will visit'], ans: 4, ex: '⑤ make sure that절에는 미래의 뜻이라도 현재형을 쓴다: … I will make sure that I visit you. ② Had I known은 if 생략 도치, ③은 가정법 과거완료 주절로 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'My brother often talks ①<u>as if</u> he ②<u>were</u> a superhero. Last night, he helped an old man ③<u>who</u> had fallen on the ice. If he ④<u>hadn\'t helped</u> him, the man could have been badly hurt. I think it is time he ⑤<u>grows</u> up and stops pretending to be a superhero.', opts: ['① as if', '② were', '③ who', '④ hadn\'t helped', '⑤ grows'], ans: 4, ex: '⑤ It is time + 주어 + 과거형이므로 it is time he grew up. as if 가정법(② were), 관계대명사 who(③), 가정법 과거완료(④)는 옳다.' }
    ],
    blank: [
      { t: 'b', prompt: '가정법 과거 공식: If + 주어 + (        ), 주어 + would/could/might + V', ans: '과거형', ex: '현재 사실의 반대.' },
      { t: 'b', prompt: '가정법 과거완료 공식: If + 주어 + (        ), 주어 + would have p.p.', ans: 'had p.p.', ex: '과거 사실의 반대.' },
      { t: 'b', prompt: 'I wish + 주어 + (      ): 현재 사실과 반대되는 소원', ans: '과거형', ex: 'I wish I had more time.' },
      { t: 'b', prompt: 'I wish + 주어 + (        ): 과거에 대한 후회', ans: 'had p.p.', ex: 'I wish I had listened to you.' },
      { t: 'b', prompt: 'if 생략 도치: Were I you / (     ) I known ~', ans: 'Had', ex: 'Had I known = If I had known.' },
      { t: 'b', prompt: 'It is time + 주어 + (      )형 (가정법)', ans: '과거', ex: 'It is time you went to bed.' }
    ]
  });

  /* ============================================================
   * UNIT 07 — 실전 총정리 & 고1 모의고사 어법 대비
   * ============================================================ */
  UNITS.push({
    no: '07', id: 'u7',
    title: '실전 총정리 & 고1 모의고사 어법 대비',
    sub: '29번 어법 유형 · 통합 총정리',
    diagram: {
      title: '29번 5단계 점검 순서',
      rows: [
        ['1. 동사', '주어와 수 일치 · 시제 · 태(수동태 불가 동사 포함)'],
        ['2. 준동사', 'to부정사 / 동명사 / 분사 (사역·지각동사 뒤 동사원형 포함)'],
        ['3. 관계사·접속사', 'what · that · whether · whose · 계속적 용법'],
        ['4. 가정법', 'if절 시제 · 주절 조동사 · I wish · It is time'],
        ['5. 남은 밑줄', '1~4에서 걸리지 않았다면 남은 밑줄을 의심']
      ]
    },
    frame: {
      a: {
        heading: 'A. 고1 모의고사 29번 어법 유형 — 틀린 밑줄 하나를 찾아라',
        blocks: [
          { t: 'p', html: '29번은 <b>밑줄 친 5개</b> 중 어법상 틀린 하나를 고르는 유형이다. 단원별 개념을 <b>동사·준동사·관계사·시제·가정법</b> 순으로 점검한다.' },
          { t: 'list', items: [
            '<b>동사의 수·태</b>: 주어와 단수·복수 일치 · 수동태 수 일치 · 수동태 불가 동사(happen · occur · belong to · resemble)는 능동형',
            '<b>준동사</b>: 사역·지각동사 뒤 동사원형 / 전치사 뒤 V-ing / 분사구문의 주어 일치 / 감정분사 -ing·-ed',
            '<b>관계사</b>: 선행사가 있으면 what 불가 · 계속적 용법에 that 불가 · or not 앞 whether',
            '<b>시제·가정법</b>: if절 현재형 · had p.p. ↔ would have p.p. · It is time + 과거형'
          ]}
        ]
      },
      b: {
        heading: 'B. 통합 빈출 함정 — 시험 직전 마지막 점검',
        blocks: [
          { t: 'p', html: '함정은 눈에 띄게 이상한 곳보다 <b>문법적으로 그럴듯하지만 틀린 곳</b>에 숨어 있다. 밑줄마다 「왜 옳은지」를 한 줄씩 확인하는 습관이 정답률을 바꾼다.' }
        ]
      },
      table: {
        head: ['함정', '잘못된 예', '바른 표현'],
        rows: [
          ['수동태 불가 동사', 'The accident was happened.', 'The accident happened.'],
          ['사역동사 목적격보어', 'He made me to go.', 'He made me go.'],
          ['감정분사', 'I am interesting in science.', 'I am interested in science.'],
          ['to / V-ing', 'enjoy to read', 'enjoy reading'],
          ['선행사 + what', 'Everything what he said', 'Everything that he said'],
          ['가정법 과거완료', 'I would tell you (yesterday).', 'I would have told you.']
        ]
      },
      caution: { title: '주의', html: '29번 함정은 <b>동사의 수</b>(<i>are being investigated</i>), <b>감정분사</b>(<i>Surprising by</i>), <b>접속사</b>(<i>if … or not</i>), <b>분사구문의 주어 일치</b>(<i>Reading every day, your vocabulary will improve</i>)에서 자주 나온다. 시간이 남으면 밑줄마다 옳은 이유를 한 줄씩 적어 확인한다.' },
      summary: [
        ['동사 수·태', '주어와 일치 · 수동태 불가 동사'],
        ['준동사', '사역·지각 V / 전치사 V-ing / 분사 일치'],
        ['관계사', 'what · that · whose · whether'],
        ['가정법', 'If + 과거형 / had p.p. ↔ would have p.p.'],
        ['29번 전략', '밑줄마다 옳은 이유 한 줄 적기']
      ]
    },
    checkup: [
      { t: 'c', prompt: '___ the report, she went home.', opts: ['Having finished', 'Finishing'], ans: 0, ex: '보고서를 끝낸 것이 집에 가기보다 먼저이므로 완료 분사구문 Having finished.' },
      { t: 'c', prompt: 'The box ___ I bought is heavy.', opts: ['which', 'what'], ans: 0, ex: '선행사 The box가 있으므로 which.' },
      { t: 'c', prompt: 'If I ___ a million won, I would buy the book.', opts: ['had', 'have'], ans: 0, ex: '가정법 과거: If + 과거형 had.' },
      { t: 'c', prompt: 'He made me ___ home.', opts: ['go', 'to go'], ans: 0, ex: '사역동사 made + O + 동사원형.' }
    ],
    check: [
      { t: 'c', prompt: 'The accident ___ yesterday.', opts: ['was happened', 'happened'], ans: 1, ex: 'happen은 수동태 불가 동사.' },
      { t: 'c', prompt: 'I enjoyed ___ to the music.', opts: ['to listen', 'listening'], ans: 1, ex: 'enjoy + 동명사.' },
      { t: 'c', prompt: 'The news was ___.', opts: ['exciting', 'excited'], ans: 0, ex: '뉴스가 흥분을 일으키는 대상이므로 exciting.' },
      { t: 'c', prompt: 'I wish I ___ fly.', opts: ['can', 'could'], ans: 1, ex: 'I wish + 과거형 could.' },
      { t: 'c', prompt: 'This is the house ___ he lives.', opts: ['where', 'which'], ans: 0, ex: '장소의 관계부사 where.' },
      { t: 'c', prompt: 'I saw him ___ the room.', opts: ['enter', 'to enter'], ans: 0, ex: '지각동사 saw + O + 동사원형.' },
      { t: 'c', prompt: 'The letter ___ by her.', opts: ['was written', 'wrote'], ans: 0, ex: '편지는 쓰인 대상이므로 과거 수동태 was written.' },
      { t: 'c', prompt: 'It was kind ___ you to help me.', opts: ['for', 'of'], ans: 1, ex: 'kind는 사람의 성질 형용사이므로 of.' }
    ],
    train1: [
      { t: 'c', prompt: 'The girl ___ in the accident was taken to the hospital.', opts: ['injuring', 'injured', 'to injure', 'injure', 'injures'], ans: 1, ex: '사고에서 다친 소녀 → 수동 injured.' },
      { t: 'c', prompt: '___ written in simple English, the book is easy to read.', opts: ['It was', 'Written', 'Writing', 'To write', 'Writes'], ans: 1, ex: '책이 쉬운 영어로 쓰인 수동 분사구문 → Written.' },
      { t: 'c', prompt: 'I don\'t know ___ he will come or not.', opts: ['that', 'if', 'whether', 'what', 'which'], ans: 2, ex: 'or not 앞에는 whether.' },
      { t: 'c', prompt: 'He suggested ___ the meeting until next week.', opts: ['to postpone', 'postponing', 'postpone', 'postponed', 'postpones'], ans: 1, ex: 'suggest는 동명사만 목적어로 취한다.' }
    ],
    train2: [
      { t: 'c', prompt: '다음 중 어법상 틀린 문장은?', opts: ['I had my bike repaired.', 'She is known to have written many books.', 'The reason why he left is still unknown.', 'If I had known, I would tell you.', 'The film was so moving that I cried.'], ans: 3, ex: 'If I had known, I would have told you. 가정법 과거완료 주절은 would have p.p.' },
      { t: 't', prompt: 'People believe that he lives in Paris. = It ___ ___ that he lives in Paris. (2단어)', accept: ['isbelieved'], ans: 'is believed', ex: 'It is believed that ~: 「~라고 믿어진다」 비인칭 주어 수동태.' },
      { t: 'c', prompt: '다음 중 어법상 옳은 문장은?', opts: ['He made me to go.', 'I wish I had more time.', 'The accident was occurred.', 'I\'m interested in read books.', 'She doesn\'t mind to wait.'], ans: 1, ex: 'I wish I had more time.: 가정법 과거로 옳다. 나머지는 고쳐야 한다: made me go / occurred / in reading / mind waiting.' },
      { t: 'c', prompt: 'Having ___ the news, she called her mother.', opts: ['hear', 'heard', 'hearing', 'to hear', 'hears'], ans: 1, ex: '완료 분사구문 having + p.p. → Having heard.' }
    ],
    mini: [
      { t: 'c', prompt: '다음 중 어법상 틀린 것은?', opts: ['The window was broken by the storm.', 'We saw him entering the building.', 'I\'m looking forward to meet you.', 'This is the place where I grew up.', 'If I were you, I wouldn\'t do that.'], ans: 2, ex: 'look forward to의 to는 전치사이므로 to meeting you.' },
      { t: 'c', prompt: 'The concert, ___ was held outdoors, was a big success.', opts: ['that', 'which', 'what', 'where', 'whose'], ans: 1, ex: 'comma 뒤 계속적 용법 + 사물 → which.' },
      { t: 'c', prompt: 'It is natural ___ everyone to make mistakes.', opts: ['for', 'of', 'to', 'in', 'with'], ans: 0, ex: 'natural은 사람의 성질 형용사가 아니므로 for.' },
      { t: 'c', prompt: 'By the time we got there, the show ___ already ___.', opts: ['has / begun', 'had / begun', 'was / beginning', 'is / begun', 'have / begun'], ans: 1, ex: '과거 시점보다 먼저 시작된 일 → 과거완료 had begun.' },
      { t: 'c', prompt: 'I can\'t help ___ the cute puppy.', opts: ['to love', 'loving', 'love', 'loved', 'loves'], ans: 1, ex: 'can\'t help + V-ing.' }
    ],
    exam29: [
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'Reading books is one of the best ways ①<u>to learn</u> about the world. However, many students find it hard ②<u>to find</u> time to read. Some people think ③<u>that</u> reading is only for studying, but it is also a great way to relax. If you ④<u>read</u> just 20 minutes a day, you will soon feel the benefit. ⑤<u>Reading</u> every day, your vocabulary will improve without doubt.', opts: ['① to learn', '② to find', '③ that', '④ read', '⑤ Reading'], ans: 4, ex: '⑤ 분사구문 Reading의 주어는 주절의 주어 your vocabulary가 아니라 사람이어야 한다: Reading every day, you will improve your vocabulary. 나머지는 to부정사(①②), 명사절 that(③), if절 현재형(④)으로 옳다.' },
      { t: 'c', prompt: '다음 글의 밑줄 친 부분 중 어법상 틀린 것은?', passage: 'Last week, a new cafe ①<u>opened</u> near my school. It ②<u>was built</u> in only two months and now ③<u>is loving</u> by many students. The owner, ④<u>who</u> used to be a teacher, says ⑤<u>that</u> he wants to make a place where students can study comfortably.', opts: ['① opened', '② was built', '③ is loving', '④ who', '⑤ that'], ans: 2, ex: '③ 카페는 사랑받는 대상이므로 수동태 is loved. 나머지는 자동사 opened(①), 수동 was built(②), 계속적 who(④), 명사절 that(⑤)으로 옳다.' }
    ],
    blank: [
      { t: 'b', prompt: '감정분사: 사물이 감정을 일으키면 (      ) / 사람이 감정을 느끼면 (      )', ans: '-ing / -ed', ex: 'exciting / excited.' },
      { t: 'b', prompt: '사역동사 make + O + (      )', ans: '동사원형', ex: 'make me go.' },
      { t: 'b', prompt: '수동태로 쓸 수 없는 동사 2개: (      ), (      )', ans: 'happen, occur (예: break out, belong to, resemble)', ex: '자동사·상태동사.' },
      { t: 'b', prompt: '관계대명사 what = the thing (      )', ans: 'which', ex: 'the thing which.' },
      { t: 'b', prompt: '가정법 과거완료 주절: would have + (      )', ans: 'p.p. (과거분사)', ex: 'would have told you.' },
      { t: 'b', prompt: '완료부정사: to have + (      )', ans: 'p.p. (과거분사)', ex: 'to have been / to have lost.' }
    ]
  });

  /* ============================================================
   * 부록 A ~ D
   * ============================================================ */
  var APPENDIX = [
    {
      id: 'appA', label: '부록 A',
      title: '영어 수동태 시제별 총정리 & 수동태 불가 동사 표',
      intro: '시험 직전 한눈에 보는 수동태 공식. 시제는 be동사가 담당하고, 뒤의 p.p.는 변하지 않는다.',
      tables: [
        { caption: '1. 시제별 수동태 총정리', head: ['시제', '수동태 구조', '예문'], cls: 'tbl-a', rows: [
          ['현재', 'is / are + p.p.', 'English is spoken around the world.'],
          ['과거', 'was / were + p.p.', 'The bridge was built in 1990.'],
          ['현재진행', 'is / are being + p.p.', 'The road is being repaired now.'],
          ['과거진행', 'was / were being + p.p.', 'The song was being played when we arrived.'],
          ['현재완료', 'has / have been + p.p.', 'The room has been cleaned.'],
          ['과거완료', 'had been + p.p.', 'The tickets had been sold out.'],
          ['미래', 'will be + p.p.', 'The work will be finished soon.'],
          ['미래완료', 'will have been + p.p.', 'By next year, the bridge will have been completed.'],
          ['조동사', 'can / must / should + be + p.p.', 'The problem must be solved.'],
          ['4형식', '사람 주어: was given / 사물 주어: was given to', 'He was given a book. / A book was given to him.']
        ]},
        { caption: '2. 수동태로 쓸 수 없는 동사 (능동형으로만 사용)', head: ['구분', '동사', '예문 (능동)'], cls: 'tbl-b', rows: [
          ['일어나다', 'happen · occur · take place · break out · arise · come about', 'An accident happened last night. / A fire broke out.'],
          ['상태·성질', 'belong to · resemble · consist of · lack · suit · fit', 'This house belongs to my uncle. / She resembles her mother.'],
          ['소유·가격·무게', 'have(소유) · cost · weigh · equal', 'He has two sons. / The book costs 10,000 won.'],
          ['기타', 'become · remain · seem · appear', 'He became a doctor.'],
          ['주의', 'rise(해가 뜨다) · live · die', 'The sun rose at six. / She has lived here for ten years.']
        ]}
      ],
      tips: [
        '<b>5형식 수동태</b>: 사역·지각동사는 수동태에서 to가 되살아난다. <i>He was made to wait. / He was seen to enter. / She was heard to sing.</i>',
        '<b>진행·완료 수동</b>에서 being / been을 빠뜨리지 말 것: <i>is being repaired / has been repaired</i>',
        '<b>by 행위자</b>가 분명하지 않거나 중요하지 않으면 생략한다: <i>English is spoken (by many people).</i>'
      ]
    },
    {
      id: 'appB', label: '부록 B',
      title: '사역동사 · 준사역동사 · 지각동사 목적격보어 정리표',
      intro: '5형식 문장에서 목적격보어 자리에 무엇을 써야 하는지 동사별로 정리했다.',
      tables: [
        { caption: '1. 동사별 목적격보어', head: ['동사', '목적격보어 형태', '예문'], cls: 'tbl-a', rows: [
          ['make · let · have', '동사원형', 'My mom made me clean my room. / Let him go.'],
          ['help (준사역)', '(to) 동사원형', 'She helped me (to) carry the box.'],
          ['get', 'to부정사 / p.p.', 'I got my brother to fix my bike. / I got my hair cut.'],
          ['ask · tell · allow · advise · force', 'to부정사', 'She asked me to open the window.'],
          ['see · hear · watch · feel · notice', '동사원형 (전체 동작)', 'I saw him cross the street.'],
          ['see · hear · watch · feel · notice', '현재분사 V-ing (진행 중)', 'I saw her playing the piano.'],
          ['see · hear · watch · feel · notice', 'p.p. (수동)', 'I heard my name called.'],
          ['have · get', 'p.p. (남에게 시킴)', 'I had my hair cut. / He got his car repaired.'],
          ['have · keep + O', 'V-ing (계속 ~하게 두다)', 'Don\'t keep me waiting.']
        ]},
        { caption: '2. 수동태로 바꿀 때 꼭 기억할 것', head: ['구분', '규칙', '예문'], cls: 'tbl-b', rows: [
          ['사역·지각동사 수동', 'be made / seen / heard + to V', 'He was made to go. / He was seen to enter.'],
          ['지각동사 + be', 'be동사이면 V-ing', 'I saw him being scolded. / I felt my heart beating.'],
          ['help', 'help + O + (to) V', 'She helped me (to) carry the box.'],
          ['get', 'get + O + to V / p.p.', 'I got him to clean the room. / I got the room cleaned.']
        ]}
      ],
      tips: [
        '<b>사역동사가 아닌 것</b>: get(→ to부정사), want / ask / tell / allow / advise(→ to부정사)',
        '<b>감정분사</b>: 목적어가 사람이 느끼면 -ed, 사물·상황이 일으키면 -ing. <i>The news made everyone excited.</i>'
      ]
    },
    {
      id: 'appC', label: '부록 C',
      title: '자주 틀리는 감정분사(-ing vs -ed) & 불규칙 동사 3단 변화 핵심 표',
      intro: '감정분사는 「원인 -ing · 감정 -ed」, 불규칙 동사는 소리 내어 세 번씩 읽으며 익힌다.',
      tables: [
        { caption: '1. 감정분사 — 원인을 만드는 -ing / 감정을 느끼는 -ed', head: ['-ing (사물·상황)', '-ed (사람)', '뜻'], cls: 'tbl-emotion', rows: [
          ['interesting', 'interested', '흥미로운 / 흥미를 느끼는'],
          ['exciting', 'excited', '신나는 / 신이 난'],
          ['boring', 'bored', '지루한 / 지루해하는'],
          ['surprising', 'surprised', '놀라운 / 놀란'],
          ['tiring', 'tired', '피곤하게 하는 / 피곤한'],
          ['confusing', 'confused', '혼란스러운 / 혼란스러워하는'],
          ['embarrassing', 'embarrassed', '당황스러운 / 당황한'],
          ['disappointing', 'disappointed', '실망스러운 / 실망한'],
          ['satisfying', 'satisfied', '만족스러운 / 만족한'],
          ['frightening', 'frightened', '무서운 / 무서워하는'],
          ['moving', 'moved', '감동적인 / 감동한'],
          ['annoying', 'annoyed', '짜증나는 / 짜증난'],
          ['shocking', 'shocked', '충격적인 / 충격받은'],
          ['relaxing', 'relaxed', '편안하게 하는 / 편안한']
        ]},
        { caption: '2. 불규칙 동사 3단 변화 (원형 · 과거형 · 과거분사)', head: ['원형', '과거형', '과거분사'], cls: 'tbl-verb', split: 2, rows: [
          ['go', 'went', 'gone'], ['come', 'came', 'come'], ['become', 'became', 'become'], ['begin', 'began', 'begun'], ['break', 'broke', 'broken'], ['bring', 'brought', 'brought'], ['build', 'built', 'built'], ['buy', 'bought', 'bought'], ['catch', 'caught', 'caught'], ['choose', 'chose', 'chosen'], ['do', 'did', 'done'], ['drink', 'drank', 'drunk'], ['drive', 'drove', 'driven'], ['eat', 'ate', 'eaten'],
          ['fall', 'fell', 'fallen'], ['find', 'found', 'found'], ['forget', 'forgot', 'forgotten'], ['get', 'got', 'gotten'], ['give', 'gave', 'given'], ['know', 'knew', 'known'], ['lose', 'lost', 'lost'], ['make', 'made', 'made'], ['ride', 'rode', 'ridden'], ['ring', 'rang', 'rung'], ['rise', 'rose', 'risen'], ['see', 'saw', 'seen'], ['speak', 'spoke', 'spoken'], ['take', 'took', 'taken'], ['write', 'wrote', 'written']
        ]}
      ],
      tips: [
        '<b>헷갈리는 과거분사</b>: bear–bore–borne, beat–beat–beaten, bite–bit–bitten, hide–hid–hidden, lie(눕다)–lay–lain, lay(놓다)–laid–laid',
        '<b>rise / raise</b>: rise(자동사, rose–risen) / raise(타동사, raised–raised)'
      ]
    },
    {
      id: 'appD', label: '부록 D',
      title: '고1 29번 어법 빈출 함정 10선',
      intro: '시험 직전 5분, 밑줄 유형에서 가장 자주 나오는 함정 10가지만 다시 확인한다.',
      tables: [
        { caption: '29번 함정 10선 — 잘못된 예를 바른 표현으로', head: ['함정', '잘못된 예', '바른 표현'], cls: 'tbl-trap', rows: [
          ['수동태 불가 동사', 'The accident was happened.', 'The accident happened.'],
          ['수동태 수 일치', 'The cause are being investigated.', 'The cause is being investigated.'],
          ['사역동사 목적격보어', 'He made me to wait.', 'He made me wait.'],
          ['감정분사', 'Surprising by the news, he jumped.', 'Surprised by the news, he jumped.'],
          ['전치사 뒤 동명사', 'I\'m looking forward to meet you.', 'I\'m looking forward to meeting you.'],
          ['enjoy + V-ing', 'She enjoys to cook healthy meals.', 'She enjoys cooking healthy meals.'],
          ['선행사 + what', 'a letter what she had written', 'a letter which/that she had written'],
          ['or not 접속사', 'I don\'t know if she is coming or not.', 'I don\'t know whether she is coming or not.'],
          ['계속적 관계대명사', 'She has a brother, that works at a bank.', 'She has a brother, who works at a bank.'],
          ['가정법 과거완료', 'If I had known, I would tell you.', 'If I had known, I would have told you.']
        ]}
      ],
      tips: [
        '<b>분사구문 주어 일치</b>: <i>Reading every day, your vocabulary will improve.</i> (X) → <i>Reading every day, you will improve your vocabulary.</i>',
        '<b>if절 미래</b>: <i>If she will come, I\'ll tell her.</i> (X) → <i>If she comes, I\'ll tell her.</i>',
        '<b>It is time</b>: <i>It is time he grows up.</i> (X) → <i>It is time he grew up.</i>'
      ]
    }
  ];

  window.RCB_UNITS = UNITS;
  window.RCB_APPENDIX = APPENDIX;
})();
