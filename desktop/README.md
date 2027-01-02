# Creamy Browser for Windows

Cream ai Hub의 윈도우 PC용 독립 데스크탑 브라우저. Electron 기반으로 GitHub Actions 클라우드에서 빌드됩니다.

## 빌드 (로컬)

```
cd desktop
npm install
npm start
npm run build
```

빌드 결과물은 `desktop/dist/`에 생성됩니다.

- `Cream-ai-Hub-Windows-Setup.exe`: NSIS 인스톨러
- `Cream-ai-Hub-Windows-Portable.exe`: 포터블 실행 파일

## 빌드 (클라우드)

main 브랜치에 `desktop/` 변경을 푸시하면 `.github/workflows/build-windows.yml`이
windows-latest에서 NSIS와 포터블 타깃을 빌드하고 아티팩트로 업로드합니다.
수동 실행은 Actions 탭의 Build Windows Desktop에서 workflow_dispatch로 가능합니다.

## 구성

- `main.js`: 메인 프로세스. 프레임리스 창, 세션(광고 차단, 다운로드), IPC, 미디어 추출(yt-dlp), RSS/환율/증시/날씨 프록시, PDF 저장, 브라우저 잠금(scrypt 해시 저장·검증)
- `sync.js`: LK 계정 · 클라우드 동기화 엔진. lkSession 토큰 자동 갱신(만료 5분 전·401 single-flight), LK(soft-hub Supabase `user_sync_data`) `creamy:*` 기본 동기화(북마크·방문기록·Bag·열린 탭·설정·Send to Device·Lemon Pass 금고 암호문), 127.0.0.1 1회성 인증 브리지(랜덤 포트·1회성 state·5분 제한), Google Drive REST v3(drive.file) 선택 백업, 상태 파일 `userData/creamy-sync.json`(0600)
- `sync-merge.js`: 북마크·방문기록·Bag·설정·Lemon Pass 금고 병합 규칙(네트워크 없는 순수 함수)
- `relay.js`: Relay(relay:v1) 클라이언트. 같은 LK 계정의 Supabase Realtime 계정 토픽 `realtime:relay:v1:<사용자 id>` 에 Presence·Broadcast 로 붙어 온라인 기기를 찾고, 현재 탭 주소·제목을 보내고 받는다(Relay 앱과 같은 토픽·프레임, 거부 시 같은 토픽을 private + access_token 으로 한 번 더 시도, 외부 라이브러리 없이 내장 WebSocket만 사용).
- `tests/`: `node --test tests/*.test.js` (가짜 Supabase·Drive 서버로 sync.js·main.js 검증, FakeWebSocket 으로 relay.js 검증, 실제 내장 WebSocket ↔ 미니 Phoenix 서버로 relay.js·main.js 왕복 검증), `tests/renderer/run_renderer_v132.py` · `run_renderer_v140.py` (headless Chromium 렌더러 QA)
- `adblock.js`: 광고/트래커 도메인 차단 목록과 onBeforeRequest 필터
- `translate.js`: 구글 gtx 번역 엔진 클라이언트(동시 8건, 캐시 포함)
- `preload.js`: 컨텍스트 브리지. 셸 페이지와 시작 페이지(file://)에만 노출 (잠금 API는 셸 페이지에서만)
- `renderer/`: 탭 스트립, 옴니박스, 사이드바, 4대 테마, 설정 패널, Lemon Pass 패널
- `renderer/pass-vault.js`: pass.html 과 같은 금고 암호화(PBKDF2-SHA256 250,000회 · AES-256-GCM)
- `assets/start_page.html`: 시작 페이지 대시보드(시계, 날씨, 뉴스, 환율, 증시, 바로가기, 커스텀 배경)
- `build/icon.ico`: 행성 로고 아이콘

## v1.4.0 변경 내역

- **Liquid Glass 리디자인**: Relay 와 같은 `backdrop-filter: blur(22px) saturate(150%)` 반투명 유리 표면을 제목표시줄·탭 스트립·툴바·레일·사이드바·설정 카드·메뉴·토스트에 적용했습니다. 깊고 고요한 소프트 메시 백드롭(다크·라이트·핑크 4대 테마), 1px 빛나는 헤어라인과 안쪽 하이라이트, 둥근 유리 알약 탭, `cubic-bezier(0.22, 1, 0.36, 1)` 모션으로 다듬었습니다.
- **새 탭 홈 재디자인**: `assets/start_page.html` 에 메시 백드롭 · 유리 검색창 · 유리 카드 4장 · 유리 바로가기 타일 · 유리 도시 변경 시트를 적용하고, 커스텀 포인트 컬러(`accent` 파라미터)를 홈에도 반영합니다.
- **Relay (relay:v1) 내장**: 주소창 Relay 아이콘 또는 **Ctrl+Shift+R** 로 온라인 기기 팝오버를 열어 현재 탭을 보내면 나가는 유리 물결이 퍼집니다. 받은 URL 은 새 탭으로 열리고 들어오는 물결이 내려오며, 받은 텍스트는 클립보드에 복사되고 글래스 토스트로 알립니다. 규약은 Relay 앱과 같은 `{ v:1, id, fromDeviceId, fromName, toDeviceId, kind, title, body, url, app:"creamy-pc", ts }` 이고 채널은 `relay:v1:<LK user uuid>`(Relay 앱과 같이 계정 토픽에 public join, 거부 시 같은 토픽을 private + access_token 으로 폴백)입니다.
- 자세한 내역은 `release-notes/v1.4.0.md`.

## v1.3.3 변경 내역

- **자동 업데이트가 새 버전을 못 찾던 문제 수정**: GitHub Releases `releases/latest` 는 같은 저장소에 올라온 다른 앱 릴리즈(`lk-account-v1.0.2` 등)를 돌려줄 수 있어 `creamy-v1.3.2` 가 있어도 "최신 버전"으로 잘못 표시됐습니다. 이제 `releases?per_page=30` 목록에서 초안·사전 릴리즈를 빼고 `creamy-vX.Y.Z` 태그만 골라 가장 높은 버전을 비교합니다. `creamy-mobile-*` · `lk-account-*` · `velostore-*` · `test-*` 는 후보에서 제외되고, PC 릴리즈가 하나도 없으면 다른 앱을 새 버전으로 오인하지 않고 현재 버전으로 표시합니다. 에셋 선택(`creamy-browser-setup.exe`/`creamy-browser-portable.exe`)과 SHA-256 검증, 폴백, 오류 처리는 그대로입니다.
- 자세한 내역은 `release-notes/v1.3.3.md`.

## v1.3.2 변경 내역

- **로그인 끊김 근본 수정**: `lkSession` 토큰을 만료 5분 전과 HTTP 401 때 single-flight 로 자동 갱신하고 회전된 `refresh_token` 까지 저장합니다.
- **LK 클라우드 기본 동기화**: 모바일 v2.5.0 과 같은 `user_sync_data` `creamy:*` 키(`creamy:sync`·`creamy:bag`·`creamy:tabs`·`creamy:settings`·`creamy:inbox`·`creamy:pass`)로 양방향 동기화. Google Drive 는 선택 백업으로 유지(만료·미연결이어도 동기화 성공).
- **잠기는 버튼 제거**: Drive 만료·미연결과 무관하게 `지금 동기화(LK)` · `Drive 재연결`/`Drive 백업` · 프로필 동기화 버튼이 항상 눌립니다.
- **QR 페어링 · Send to Device**: 설정 > LK 계정에 모바일 v2.5.0 [QR 스캔]이 읽는 `creamy-pair:#access_token=…` QR/연결 문구, 연결된 기기 목록, 받은 항목 인라인 배너(15초 확인).
- 자세한 내역은 `release-notes/v1.3.2.md`.

## v1.3.0 변경 내역

- Electron 33.2.0 → **45.7.0**(최신 안정판), electron-builder 25.1.8 → 26.18.0.
  Electron 45에서 바뀐 API에 맞춰 PDF 저장 옵션(`scaleFactor` → `scale`), 웹뷰 프리로드 경로
  (`file:` URL), 권한 이름(`mediaKeySystem` 등), 기기 권한 핸들러를 정리했습니다.
- 탭 잘림 수정: 오른쪽 끝에서 제목과 `+` 버튼이 잘리던 문제를 고쳤습니다. 탭은 220px에서
  최소 92px까지 함께 줄어들고 제목은 말줄임으로 표시되며, 최소 폭까지 줄어도 넘치면 탭 목록이
  가로로 스크롤됩니다(마우스 휠 → 가로 스크롤, 활성 탭 자동 노출, 재렌더링 시 스크롤 위치 유지).
  `+` 버튼과 창 제어 버튼은 항상 온전히 보입니다.
- 자동완성 드롭다운 잔류 수정: 검색 후 페이지 위에 남던 원인(180ms 디바운스 타이머와 늦게 도착한
  `net:suggest` 응답이 다시 목록을 띄우던 문제)을 고쳤습니다. 입력 세대 번호(seq)로 늦은 응답을
  버리고, 검색·항목 클릭·페이지 이동·새로고침·Esc·포커스 이동·탭 전환·바깥 클릭에서 즉시 닫습니다.
- 사이트 권한 동의 UI: `setPermissionRequestHandler`/`setPermissionCheckHandler`로 카메라·마이크·
  위치·알림·클립보드·화면 공유를 앱 안 배너에서 허용/차단(선택 시 origin 단위로 기억)하고,
  설정 > 사이트 권한에서 목록 확인·해제가 가능합니다. 30초 무응답은 자동 차단합니다.
- 팝업: `setWindowOpenHandler` 정책을 그대로 유지하면서 팝업 창 메뉴바 숨김과 닫힘 처리를 보강했습니다.

## v1.2.2 변경 내역

- 웹사이트 팝업 창 지원: 지금까지는 `window.open` 요청이 모두 새 탭으로 넘겨져
  `window.opener`·`postMessage`로 결과를 돌려받는 로그인 · Google Drive 연동 · 결제 팝업이
  열리지 않았습니다. 이제 크기(`width`/`height`)를 지정한 팝업, `new-window` 요청, `about:blank`로
  시작하는 스크립트 팝업, 로그인 호스트(accounts.google.com, kauth.kakao.com, nid.naver.com,
  login.microsoftonline.com 등)는 진짜 팝업 창으로 열립니다(기본 520×680, 320×240~1600×1200 범위).
  팝업 창도 부모 앱 창 위에 뜨고, 메뉴 바는 숨기며, `contextIsolation` · `sandbox`를 켜고
  Node.js 접근은 끕니다.
- 일반 새 탭 링크(`foreground-tab`, `background-tab`)는 그대로 앱의 새 탭으로 열립니다.
- 팝업 창에서 다시 열리는 창과, 팝업 안의 컨텍스트 메뉴·링크도 같은 정책을 씁니다.
- 팝업 창에도 Electron 토큰이 빠진 Chrome UA를 적용해 로그인 페이지가 "지원하지 않는 브라우저"로
  막히지 않습니다.

## v1.2.1 변경 내역

- 다운로드 목록 오류 수정: 존재하지 않는 `session.getAllDownloads()`·`getUniqueId()` 호출을 걷어내고
  앱이 직접 다운로드 기록(`dl_...` id)을 들고 있도록 바꿨습니다. 다운로드 도중·완료·취소·중단
  상태가 모두 표시되고, 진행 중 항목은 `중지`, 완료 항목은 `열기`·`폴더`를 쓸 수 있습니다.
- 자동 업데이트: GitHub Releases 목록에서 초안·사전 릴리즈를 뺀 `creamy-vX.Y.Z` 태그 중 가장 높은 버전을 골라 앱 버전과 비교합니다(v1.3.3부터).
  설정 > 업데이트에서 `자동 업데이트 확인`(기본 켜짐), `지금 확인`, 진행률, `지금 업데이트 설치`를 제공하고,
  새 버전이 있으면 화면 오른쪽 위에 인라인 배너를 띄웁니다. 설치판은 `creamy-browser-setup.exe`,
  무설치판(`PORTABLE_EXECUTABLE_FILE`)은 `creamy-browser-portable.exe`를 받아 SHA-256을 릴리즈 digest와
  대조한 뒤 실행하고 앱을 닫습니다.
- 툴바 오른쪽 LK 계정 프로필: 미로그인은 `로그인` 버튼(누르면 바로 인증 탭), 로그인 상태는 이니셜 원형
  배지와 인라인 드롭다운(이름·이메일, Drive 상태, 마지막 동기화, 지금 동기화, LK 계정 열기, 로그아웃).
- 설정의 사용자 이름 예시를 `예: 크리미 사용자`로 바꿨습니다.

## 주요 기능

- 크롬 PC형 탭 스트립: 파비콘, 제목 말줄임, 새 탭, 6색 탭 그룹(접기/펼치기, 이름·색상 변경),
  탭 가변 폭(220→92px)과 가로 스크롤
- 옴니박스: 검색 제안(기록, 북마크, 구글 자동완성), SSL 표시, 페이지 번역 칩, 미디어 저장 칩
- 프레임리스 타이틀바: 최소화, 최대화/복원, 닫기, 창 드래그
- 사이드바: Creamy AI 질답, My Bag 보관함, 북마크 관리자, 다운로드 관리자, 전체 메뉴, 설정
- 4대 테마(기본 다크/라이트, 핑크 다크/라이트) + 커스텀 포인트 컬러
- 시작 페이지: 시계, 시간대 인사말, Open-Meteo 날씨, 구글 뉴스 RSS, 환율, 증시 지수, 커스텀 배경
- 페이지 번역: 본문 최대 2,000 노드 수집 후 일괄 번역, 원문 복원 지원
- 클린 광고 차단: 세션 webRequest 필터링
- 유튜브: 백그라운드 오디오(visibility 락 주입), PIP, MP4/M4A 추출(yt-dlp 자동 다운로드)
- PDF 저장: printToPDF 기반 고화질 저장
- 컨텍스트 메뉴: 링크 새 탭 열기, 이미지/동영상/음원 저장, 페이지 번역, PDF 저장, My Bag 보관
- 브라우저 잠금: 앱을 열면 잠금 화면이 먼저 표시되고 비밀번호를 넣어야 브라우저가 열립니다. 테마(다크/라이트/핑크/커스텀 포인트)가 잠금 화면에도 그대로 적용됩니다.

## 브라우저 잠금
- 설정 > 브라우저 잠금에서 비밀번호를 설정하면 다음 실행부터 잠금 화면이 먼저 뜹니다.
- 비밀번호는 `userData/creamy-lock.json`에 `scrypt`(랜덤 16바이트 salt, 64바이트 키) 해시로만 저장되며 평문은 어디에도 남지 않습니다. 해시·salt는 렌더러로 전달되지 않습니다.
- 잠금 해제 전에는 탭·주소창·웹뷰·북마크가 만들어지지 않고 잠금 화면만 표시됩니다. 잠금 중에도 창 이동·최소화·닫기는 그대로 동작합니다.
- 설정에서 잠금 끄기·비밀번호 변경은 현재 비밀번호 확인이 필요하고, '지금 바로 잠그기'로 즉시 잠글 수 있습니다.
- 비밀번호를 잊으면 `creamy-lock.json`을 삭제해 잠금 설정을 초기화할 수 있습니다(비밀번호·잠금 상태만 초기화되고 다른 설정은 유지).

## LK 계정 · Google Drive 동기화 (v1.2.0, v1.2.1에서 인앱 탭으로 변경)

- 설정 > LK 계정 · 동기화에서 `계정 연결`을 누르거나 툴바 오른쪽의 `로그인` 버튼을 누르면,
  크리미 브라우저 안의 새 탭에서 `desktop-auth.html`(Soft Hub)이 열립니다. 그 페이지에서
  LK 계정 로그인과 Google Drive 연결을 마치면, 앱이 연 1회성 로컬 서버(`127.0.0.1`, 랜덤 포트,
  1회성 state, 5분 제한)로 세션과 Drive 토큰을 받아 저장하고 인증 탭을 스스로 닫아 원래 탭으로 돌아갑니다.
  인증 탭을 직접 닫으면 대기 중인 연결도 함께 취소됩니다.
- Google Cloud Console 의 Redirect URI 는 그대로입니다 — Google 로그인 창은 기존
  GitHub Pages 출처에서 열리고 결과만 로컬 루프백으로 POST 합니다. webview용 UA는 Electron 토큰을
  뺀 Chrome UA입니다. 인증 화면이 열리지 않을 때만 쓰는 시스템 브라우저 보조 링크가 프로필 메뉴에 있습니다.
- `지금 동기화`(또는 앱을 열 때 자동 1회)는 내 드라이브의 `Soft Hub Backup` 폴더에
  `creamy-browser-sync.json`(북마크·방문기록 병합본)을 쓰고, 병합 결과를 이 PC에 반영합니다.
  같은 URL 은 더 최근 항목을 남기고, 방문기록은 최대 500개까지 최신 순으로 유지합니다.
- `soft-hub-snapshot.json`(Soft Hub 웹 백업)은 건드리지 않습니다. 단, 아래 금고 동기화를
  켜면 그 안의 `lemon_pass_vault` 키 하나만 갱신하고 나머지 키·메타는 그대로 보존합니다.
- 토큰은 약 1시간 뒤 만료되며, 설정에 `Drive 만료`가 표시되면 `계정 연결`을 다시 누르면
  동의 화면 없이 갱신됩니다.

## Lemon Pass (비밀번호 금고)

- 사이드바의 열쇠 버튼으로 엽니다. 마스터 비밀번호로 금고를 만들거나 열고, 항목을
  추가·삭제하고 아이디/비밀번호를 복사하거나 현재 탭의 로그인 칸에 자동 입력합니다.
- 금고 형식은 `pass.html` 과 100% 같습니다(PBKDF2-SHA256 250,000회, salt 16바이트,
  AES-256-GCM, iv 12바이트). 그래서 웹에서 만든 금고를 PC에서, PC에서 만든 금고를
  웹에서 그대로 열 수 있습니다. 마스터 비밀번호와 평문은 어디에도 저장되지 않습니다.
- `Lemon Pass 비밀번호 동기화`는 기본 꺼짐입니다. 켜면 금고 암호문(ct) 그대로 Drive
  백업에 포함하고, 더 최근에 저장된 쪽(meta.updated)을 기준으로 양쪽을 맞춥니다.
  끄면 다음 백업부터 금고가 빠지고 이 PC에만 남습니다.
