# VeloMusic Web 1.6.0 — 프로필, 앨범, 추천 안 함

2026-12-17. 한 브라우저에서 여러 사람(또는 한 사람의 여러 취향)이 각자의 기록·추천·재생목록을
가지고 듣고, 플레이어에서 앨범을 열고 보관함에 저장하며, 홈에서 다시 보고 싶지 않은 곡을
길게 눌러 가릴 수 있습니다. 계정 행은 안드로이드 `v2.15.0`과 같은 모양입니다.

## 1. 프로필 — 라이브러리 하나가 사람 하나

- 각 프로필은 자기 슬롯에 통째로 저장합니다: 좋아요 · 숨긴 좋아요 · 최근 기록 · 재생 기록 ·
  재생목록 · 저장한 앨범 · 팔로우 아티스트 · 팔로우 시각 · 가린 아티스트 · 추천 안 함 ·
  좋아요 시각 · 취향(계산값) · 가사 싱크 보정 · 대기열.
  이 브라우저의 키는 `velomusic.library.<profileId>.v1`, 대기열은 `velomusic.queue.<profileId>.v1`.
- 전환하면 `Store`가 그 슬롯을 다시 읽고, 플레이어의 곡·대기열도 그 프로필의 것으로 바뀝니다
  (남의 곡이 남아 있지 않도록 재생을 멈추고 그 프로필의 저장된 대기열을 폅니다).
- 1.5.0의 단일 라이브러리(`velomusic.library.v1`)·세션·대기열은 **첫 프로필(`default`)로 복사**
  되고 원래 키는 백업으로 남습니다. 이름은 그 세션의 이름(없으면 `내 프로필`)을 씁니다.
- `Profiles` 모듈(`js/profiles.js`)이 프로필 목록·활성 프로필·아바타/컬러·시작 옵션·계정 연결·
  계정 행 페이로드·병합을 맡습니다.

## 2. 계정 — 프로필마다 다른 LK 계정, 같은 계정에 여러 프로필

- 세션은 프로필마다 `velomusic.lk_session.<profileId>`에 따로 저장합니다. 로그인·로그아웃·
  동기화·Velo Connect는 **활성 프로필의 세션**을 씁니다.
- `user_sync_data`의 `velomusic:v1` 행(앱과 같은 행)에 이렇게 씁니다.

```js
{ v: 2, savedAt, device: 'Web',
  profiles: [{ id, name, color, avatarDataUrl, createdAt, updatedAt }],
  profileData: { [profileId]: { favorites, hiddenLikes, followedArtists, followedAt,
    hiddenHistoryArtists, likedTimes, playlists, events, taste, blocks, albums,
    queue, queueTitle, queueAt, savedAt } },
  favorites, hiddenLikes, followedArtists, likedTimes, playlists, events, taste }
```

- `profiles`·`profileData`에는 **그 계정에 연결된 프로필만** 들어갑니다(다른 계정의 프로필은
  그 계정 행에만). 같은 계정의 두 프로필은 각자 자기 `profileData[id]`만 병합합니다.
- 병합은 기존 `SyncMerge` 규칙 그대로 프로필 단위로 돌고, 화면에 있는 프로필만 다시 그립니다.
  다른 프로필은 슬롯에서 조용히 합쳐 두었다가 전환할 때 보입니다.
- **마이그레이션 두 방향**: 루트 필드만 있는 옛 행은 `profileData.default`로 접혀 들어오고,
  이 웹이 쓴 행은 루트 필드도 함께 담아 2.15 이전 앱이 그대로 읽습니다. 루트 필드는 `default`
  프로필(없으면 이 계정의 첫 프로필)의 사본입니다.
- 휴대폰에서 만든 프로필이 행에만 있으면 이 브라우저에도 프로필로 생기고, 같은 계정이므로
  그 프로필도 여기서 동기화됩니다.

## 3. 설정 맨 위 · 시작 시 프로필 선택

- **설정 맨 위**에 프로필 카드: 사진(없으면 이니셜), 이름, 연결된 LK 계정, 샘플 컬러(왼쪽 띠·
  점), 그리고 `전환 · 편집 · 추가`.
- 그 아래 **시작 시 프로필 선택** 토글. 켜면 앱을 열 때(탭마다 한 번) `누구의 음악인가요?`
  화면이 먼저 뜨고, 끄면 마지막 프로필로 바로 들어갑니다. 프로필 카드를 눌러도 같은 화면이
  열립니다(`#/profiles`는 목록 화면).
- `나` 화면 제목 아래에도 지금 프로필(사진·이름·계정)이 한 줄로 붙어 전환으로 이어집니다.

## 4. 프로필 사진과 샘플 컬러

- 사진은 파일 선택 → 가운데를 정사각형으로 잘라 256px JPEG(0.82) dataURL로 저장합니다(계정
  행에도 그대로 올라갑니다).
- 샘플 컬러 여덟 가지: 퍼플 `#7C3AED` · 코발트 `#2563EB` · 에메랄드 `#059669` · 코럴 `#E11D48` ·
  엠버 `#D97706` · 틸 `#0D9488` · 로즈 `#DB2777` · 슬레이트 `#475569`. 새 프로필은 아직 쓰지 않은
  색을 자동으로 받습니다(2.15 앱과 같은 목록).
- 고른 색은 `<html>`의 `--accent`가 되어 활성 탭 · 스위치 · 미니 플레이어 진행선 · 통계 막대 ·
  아바타 · 프로필 카드 · 배지에 반영됩니다. 나머지 화면은 그대로 흑백 종이입니다.

## 5. 플레이어 정보 탭 → 앨범 보기 → 보관함에 저장

- 플레이어 탭에 **정보**를 더했습니다(가사 · 대기열 · 관련 음악 · 정보). 앨범 커버·이름·아티스트·
  수록곡 수, 곡 정보(길이·종류·좋아요), 그리고 `앨범 보기` · `보관함에 저장` · `아티스트 보기`.
- 곡이 실린 앨범을 찾는 순서: 행의 `collectionId` → 트랙 id 조회 → `앨범명 + 아티스트` 검색.
  셋 다 없으면 그 곡 하나로 앨범 화면을 엽니다. 검색·앨범에서 온 행은 `trackJson`에
  `collectionId`를 함께 저장해 다음부터 바로 열립니다.
- 앨범 화면(`#/album/<id>`)은 커버·앨범명·아티스트·수록곡·`전체 재생`·`보관함에 저장`(저장되면
  `저장됨`)·`재생목록에 추가`입니다. 저장한 앨범은 **그 프로필의 보관함**에만 들어가고,
  보관함의 `저장한 앨범` 선반과 `#/albums`에서 다시 열립니다. 계정 행의
  `profileData[profileId].albums`로도 오갑니다.
- `iTunes lookup`에 `country=KR`을 붙이면 앨범 행만 오고 수록곡이 빠지는 것을 확인해, lookup은
  파라미터 없이 먼저 묻고 한국 스토어는 폴백으로만 씁니다(수록곡 6곡 확인).

## 6. 홈에서 길게 눌러 '추천 안 함'

- 홈의 곡 카드·행을 **0.5초 길게 누르면**(터치) 또는 **오른쪽 클릭**(데스크톱) 메뉴가 열립니다:
  `이 노래 추천 안 함` · `이 아티스트 추천 안 함`(이미 가려져 있으면 `해제`) · `앨범 보기`.
- 선택은 그 프로필의 `blocks`에 곧바로 저장되고 홈이 다시 그려지면서 그 곡이 사라집니다.
  홈의 TOP 100·최근 재생·좋아요 선반·오늘의 믹스·비슷한 추천이 모두 `blocks`를 거릅니다.
- `blocks`는 앱의 `Blocklist`와 같은 JSON입니다 — `{ tracks: [{ id, label: "제목|아티스트" }],
  artists: [정규화된 이름] }`. 계정 행으로 오가고, 프로필마다 따로입니다.
  설정 → 데이터 관리 → `추천 안 함`에서 개수를 보고 한 번에 해제합니다.
- 길게 누른 뒤 따라오는 클릭은 한 번 삼켜서 곡이 재생되지 않게 했고, 행에는
  `user-select:none`·`-webkit-touch-callout:none`을 걸었습니다.

## 7. 함께 손댄 곳

- `index.html` — `js/profiles.js`(util 다음) · `js/views-profile.js`(views-me 다음) 추가,
  모든 자산 `?v=160`.
- `sw.js` — 셸에 두 파일 추가, `CACHE` `velomusic-v26` → `velomusic-v27`.
- `js/store.js` — 슬롯 키(`setKey`) · `libraryFrom/To` · `profilePayload` · `albums` · `blocks` ·
  `mergeToStorage`/`mergePayloads` · `taste(from)`.
- `js/sync.js` — 프로필별 세션, `buildPayload`/`absorbRemote` 호출, 프로필 전환 시 재동기화.
- `js/player.js` — 대기열 키가 프로필을 따라감, `resetForProfile`.
- `js/api.js` — `albums()`, `albumOf()`, `lookup`/`albums`의 `country` 폴백, 차트 행 `collectionId`.
  `country=KR`이 `entity=album` 검색과 `lookup`에서 결과를 비우는 것을 확인해 두 경로 모두
  storefront 없이 먼저 묻습니다(한국 앨범도 한국어 이름 그대로 옵니다).
- `js/views-search.js` — 검색의 `앨범` 선반이 비어 있던 원인(곡 전용 매퍼로 앨범 행을 버림)을
  고쳐 `API.itunes.albums`를 쓰고, 카드를 누르면 새 앨범 화면(`#/album/<id>`)이 열립니다.
- `js/app.js` — `#/profile/<id>`·`#/albums` 라우트, `profile-*`·`album-current`·`clear-blocks`
  액션, 길게 누르기/오른쪽 클릭 처리, 시작 시 프로필 선택.
- `css/app.css` — `--accent` 계열 토큰, 프로필 카드·선택 화면·편집 화면·정보 탭·추천 안 함.

## 검증 — `qa.py` · `qa2.py` · `qa_sync.py` (로컬 정적 서버, 앱 코드는 실제)

- **프로필**: A(민중, 퍼플, 사진) / B(운동, 에메랄드, 사진) 생성 → B에서 만든 `B 전용`
  재생목록·좋아요·재생 1건·취향(`B 아티스트`)이 A로 넘어가지 않고(A는 재생목록 0·좋아요 0·기록 0),
  A에서 만든 `A 전용`도 B로 넘어가지 않음. B로 돌아오면 B의 것이 그대로.
- **시작 시 프로필 선택**: 토글 ON → 새로고침 → `누구의 음악인가요?`가 최상단(`elementFromPoint`
  가 picker 내부), 카드 `민중 · 운동`, B를 고르면 그 프로필로 진입하고 홈·활성 탭 색이
  `#059669`.
- **계정 행**: `v:2`, 프로필 2개, 두 블록의 키가 요구 목록과 일치, 루트 필드는 `default` 사본.
  루트만 있는 옛 행 → `default`에 병합(좋아요 유지), 휴대폰이 만든 `phone-only` 프로필 → 이
  브라우저에 생기고 그 데이터만 자기 슬롯에, B는 `from-phone`을 받고 기존 재생목록 유지.
- **앨범**: 플레이어 정보 탭이 `Love Poem - EP · IU · 6곡`을 채우고, `앨범 보기`로 6행 앨범 화면,
  `보관함에 저장` → 버튼 `저장됨`, `profileData[active].albums`에 1개, 보관함 `저장한 앨범`에 1장.
  다른 프로필로 바꾸면 앨범 0개.
- **추천 안 함**: 홈 선반 첫 카드를 0.75초 눌러 메뉴 → `이 노래 추천 안 함` → `blocks.tracks`에
  그 곡, 홈에서 사라짐. 둘째 카드를 오른쪽 클릭 → `이 아티스트 추천 안 함` → `blocks.artists`.
  다른 프로필은 `blocks`가 비어 있음.
- 데스크톱·모바일 뷰포트에서 **콘솔 오류 0 · 페이지 오류 0**.

## 검증 — 라이브 (2026-12-17 19:5x KST, `https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomusic-web/`)

배포 커밋 `e2e7419`(gh-pages) 뒤 라이브에서 같은 세 스크립트를 다시 돌렸습니다.

- `index.html` `?v=160`, `js/profiles.js` 200, `sw.js` `velomusic-v27`, Pages `built`.
- **`qa.py`** — 프로필 A(민중·퍼플·사진)/B(운동·에메랄드·사진) 생성, B의 재생목록·좋아요·기록·
  취향이 A로 새지 않고 A의 것도 B로 새지 않음, 설정 카드 → 전환 → picker(카드 `민중·운동`),
  `시작 시 프로필 선택` ON → 새로고침에 `누구의 음악인가요?`가 최상단, B 선택 시 홈이 B의 것
  (`B의 곡`, `B 아티스트`)과 `--accent: #059669`. **콘솔 오류 0.**
- **`qa2.py`** — 홈 첫 카드를 0.75초 길게 눌러 `이 노래 추천 안 함` → `blocks.tracks`에 그 곡,
  홈 선반에서 사라짐. 둘째 카드를 오른쪽 클릭 → `이 아티스트 추천 안 함` → `blocks.artists`.
  플레이어 `정보` 탭이 `Love Poem - EP · IU · 6곡`을 채우고 `앨범 보기` → 6행, `보관함에 저장` →
  `저장됨` · `profileData[active].albums` 1개 · 보관함 `저장한 앨범` 1장. 다른 프로필은 앨범 0개·
  `blocks` 빈 값. **콘솔 오류 0.**
- **`qa_sync.py`** — 라이브에서 `v:2` · `profiles` 2개(여섯 필드) · 두 블록이 요구 키 + `albums`를
  가짐, 루트 필드는 `default` 사본. 루트만 있는 옛 행 → `default` 병합(좋아요 유지), 휴대폰이
  만든 `phone-only` 프로필 → 이 브라우저에 생성되고 자기 데이터만, B는 `from-phone` 수신에
  기존 재생목록 유지. **오류 0.**

스크린샷: `downloads/velomusic-web-160/` — `profiles-picker.png`, `settings-profiles.png`,
`home-profile-b.png`(요청 3장) + `player-info.png`, `album-view.png`, `album-saved.png`,
`library-albums.png`, `home-longpress.png`, `qa-report.json`.

## 남은 것

- 앱(`v2.15.0`)이 `profileData[profileId]`에 `albums`를 함께 쓰고 읽으면 앨범도 폰↔웹으로
  그대로 오갑니다. 앱이 쓰지 않으면 웹의 앨범은 웹 슬롯에 남고(병합은 로컬을 지우지 않음)
  폰에는 보이지 않습니다. `blocks`는 앱의 `Blocklist.toJson()`과 같은 모양이라 그대로 오갑니다.
- Velo Connect는 활성 프로필의 계정으로 동작하지만, 프로필을 바꿀 때 기기 행
  (`velomusic:now:web-…`)은 다음 발행(≤12초)에서 새 프로필의 상태로 덮어씁니다.
