# Relay v1.0.0 — Android (Kotlin + Jetpack Compose)

**기기 사이를 잇는 유리 파동.** 같은 **LK 계정**으로 로그인한 기기끼리
텍스트 · 링크 · 클립보드 · 사진/파일 · 현재 화면 정보를 실시간으로 건네는 독립 브랜드 **Relay**의
네이티브 안드로이드 앱입니다 (`io.lk.relay`). 브랜드명은 **Relay**이며 Velo 브랜드를 쓰지 않습니다.

- 패키지 `io.lk.relay` · `versionName 1.0.0` · `versionCode 1` · minSdk 26 / targetSdk 35 / compileSdk 35
- 순수 Kotlin + Jetpack Compose (Material3는 색·타이포 토큰만 사용, 자체 글래스 UI)
- 서버: LK 계정이 쓰는 `soft-hub` Supabase 프로젝트의 **공개 URL + publishable(anon) 키**만 사용
  (`https://dgqagaiaykmrmmyxqtol.supabase.co`). **service_role/시크릿 키는 앱 어디에도 없습니다.**
- 이모지 0개 · 시스템 AlertDialog/팝업 0개 (확인은 전부 인라인 UI) · 개발자 실명/가짜 통계/장식 배지 없음

## 두 개의 문, 하나의 런처 아이콘

| 문 | 컴포넌트 | 런처 아이콘 | 설명 |
| --- | --- | --- | --- |
| 1 | `ui.MainActivity` (exported, `MAIN`/`LAUNCHER`) | **Relay** (유일한 아이콘) | 기기 허브 대시보드 — 온라인 기기, 보내기, 최근 Relay, 빠른 전송 설정, LK 계정 |
| 2 | `ui.QuickSendActivity` (`Theme.Relay.Translucent`, label **Relay 빠른 전송**, exported, `io.lk.relay.action.QUICK_SEND`) | 없음 | 반투명 빠른 전송 — 실제 배경 블러 + 유리 파동 + 페이로드 미리보기 + 온라인 기기 그리드 |
| 3 | `ui.QuickSendActivity` (`ACTION_SEND` `text/*`·`image/*`·`*/*`, `ACTION_SEND_MULTIPLE`, `ACTION_PROCESS_TEXT`) | 없음 | Chrome·갤러리·삼성 노트·내 파일의 **공유 → Relay** 로 바로 진입 |
| 수신 | `ui.ReceiveActivity` (exported=false, translucent) | 없음 | 받는 즉시 자동 열기(오버레이 권한) 또는 알림 탭으로 열리는 유리 수신 카드 |

`QuickSendActivity`는 `MAIN`/`LAUNCHER` 필터가 **없어서** 홈 화면 아이콘이 두 개 생기지 않고,
별도의 exported 액티비티(`Relay 빠른 전송`)와 다이내믹 바로가기(`relay_quick_send`)로
Good Lock RegiStar / One Hand Operation+ 에서 고를 수 있습니다.

## 디자인

- **무거운 반투명 글래스모피즘**: 깊고 차분한 미드나이트 메시 그라데이션(`#070B14` → `#0A1424`) 위에
  `GlassCard`가 카드 뒤 배경을 `RenderEffect` **`BlurEffect`**(API 31+, `RenderEffect.createBlurEffect`)로
  다시 그려 진짜 프로스티드 블러를 만들고, API 30 이하에서는 같은 모양의 반투명 그라데이션 + 흰색 헤어라인으로 대체합니다.
  `QuickSendActivity`/`ReceiveActivity`는 `windowBackgroundBlurRadius`(48dp)로 뒤 창을 직접 블러합니다.
- **커스텀 SVG 벡터 아이콘 26종** (`ui/Icons.kt`, `ImageVector` 경로) — 이모지·아이콘 폰트 없음.
- **감성 모션**: `CubicBezierEasing(0.22, 1, 0.36, 1)` 계열의 긴 감속을 `WaveSpec`이 수식으로 정의
  (`1 - (1-t)^3.2`), 스프링 같은 시작과 긴 감속.
- **시그니처 Relay Wave**: 보낼 때 탭 지점에서 유리 파동이 피어나 가속하며 **위쪽 화면 밖으로** 흩어지고
  (햅틱 `CONFIRM`), 받을 때는 같은 파동이 **아래로 부드럽게** 쓸어 내리며 카드가 내려앉습니다.
  파동은 3겹의 물결 링 + 소프트 글로우 + 블룸 코어로 그려집니다.

## 기능

### 기기 허브 (`MainActivity`)
- **온라인 기기**: 같은 LK 계정의 Supabase Realtime Presence(`realtime:relay:v1:<userId>`)로
  실시간 표시. 기기 id 중복(`_ref`) 제거, 자기 자신 제외, 75초 무소식 기기 제외, 이름순 정렬.
- **이 기기 이름**: 기본은 `Build.MODEL`에서 친근한 이름(`SM-S942N` → **Galaxy S26**, `SM-X930` → **Tab S11 Ultra**),
  인라인 편집으로 변경(저장 시 presence 재트래킹).
- **보내기**: 텍스트/링크 입력(링크 자동 인식), **클립보드** 버튼(포그라운드 탭에서만 읽음), **파일 선택**(SAF `OpenDocument`),
  대상 기기 칩(기기별 또는 `모든 기기`), 보내기 버튼 → 파동 + 햅틱.
- **최근 Relay**: 앱 전용 `filesDir/relay_history_v1.json`에 최대 100개. 항목별 **열기/복사/다시 보내기**, 전체 지우기.
- **설정 카드**: 뒷면 툭툭(RegiStar) 안내, 하단 모서리 손잡이, 받는 즉시 자동 열기, LK 계정.

### 빠른 전송 (`QuickSendActivity`)
- `io.lk.relay.action.QUICK_SEND`(RegiStar·OHO·바로가기·앱 내 미리보기) 또는 공유 시트에서 열립니다.
- 공유 페이로드가 없으면 창이 포커스를 얻는 순간 클립보드를 한 번 읽어 미리보기로 보여 주고,
  [클립보드에서 가져오기] 버튼으로 언제든 다시 읽을 수 있습니다.
- 온라인 기기 카드(2열 그리드)를 누르면 **보내는 파동 + 햅틱** 후 약 0.64초 뒤 원래 앱으로 조용히 돌아갑니다.
- 연결/로그인 상태를 정직하게 표시하며, 실패 사유는 카드 안 인라인 문구로 보여 줍니다.

### 받기
- 받는 즉시 자동 열기 **켜짐 + 오버레이 권한 있음** → 현재 화면 위에 `ReceiveActivity`가 유리 파동과 함께 뜹니다.
- 그 외에는 **헤드업 알림**(`relay_incoming`, HIGH)으로 도착하고 탭하면 같은 카드가 열립니다.
- 동작: 링크 열기 · 복사 · 같은 Wi-Fi 파일 받기(진행/성공/실패 문구 인라인).

### 하단 모서리 쓸어올리기 (Edge Handle)
- `EdgeHandleService` (포그라운드 서비스, `specialUse`)가 `TYPE_APPLICATION_OVERLAY`로
  **왼쪽 / 오른쪽 / 양쪽** 아래 모서리에 반투명 유리 손잡이를 띄웁니다.
- 위치 계산은 `EdgeHandleGeometry`(순수 함수): 화면 안, 내비게이션 바 위, **아래 가운데 40% Circle to Search 영역과 겹치지 않음**.
- 길이 64–200dp, 불투명도 15–75% 슬라이더.
- 손잡이를 위로 22dp 이상 쓸어올리면 햅틱과 함께 `QuickSendActivity`가 열립니다.
- 부팅/앱 업데이트 후 `BootReceiver`가 켜져 있던 손잡이를 복원합니다.

### LK 계정
- 비밀번호 로그인(`POST /auth/v1/token?grant_type=password`), **이메일 8자리 코드**(`POST /auth/v1/otp` → `/auth/v1/verify`),
  가입(`POST /auth/v1/signup`, 8자 이상 비밀번호), 토큰 갱신(`grant_type=refresh_token`), 로그아웃(`POST /auth/v1/logout`).
- 토큰은 **EncryptedSharedPreferences**(Android Keystore AES-256)에만 저장, `allowBackup=false`.
- 만료 60초 전 자동 갱신, 연결이 끊기면 5초 뒤 새 토큰으로 재연결.

## Relay 프로토콜 v1

Realtime broadcast 이벤트 `relay` 로 아래 JSON 한 개가 오갑니다.

```json
{ "v": 1, "id": "…", "fromDeviceId": "…", "fromName": "Galaxy S26",
  "toDeviceId": "…", "kind": "text|url|file_meta|context",
  "title": "…", "body": "…", "url": "…", "app": "chrome", "ts": 1767000000000 }
```

| kind | 의미 | 규칙 |
| --- | --- | --- |
| `text` | 일반 텍스트 | `body` 필수 (최대 10,000자) |
| `context` | 현재 화면 정보 | `body` 필수 |
| `url` | 링크 | `url` 필수(http/https), `body`에는 원문 텍스트 |
| `file_meta` | 파일 안내 | `url`=같은 Wi-Fi 1회용 다운로드 주소, `title`=파일 이름 필수 |

- 채널: `realtime:relay:v1:<userId>` (LK 계정 사용자 id별 1개), presence key = 기기 id, 메타 `{name, platform, ts}`.
- 프로토콜 프레임(join/broadcast/heartbeat/presence)은 `core/RealtimeFrames.kt`의 순수 함수가 만들고
  `RealtimeClient`가 OkHttp WebSocket으로 전송합니다. heartbeat 25초, OkHttp ping 20초.

### 파일 전송 — 정직한 범위
- **텍스트·링크·화면 정보**: Realtime broadcast로 즉시 전송(최대 10,000자, 제한 초과는 검증에서 거부).
- **사진·파일**: 클라우드에 올리지 않습니다. 보내는 기기가 임시 HTTP 서버(`ServerSocket`, 랜덤 포트)를 열어
  파일 1개를 스트리밍하고, `file_meta` 브로드캐스트에 `http://<LAN IP>:<port>/relay/<id>?t=<token>`를 실어 보냅니다.
  - 토큰: 24자 base32(≈120비트), **상수 시간 비교**, **1회용**, **10분 만료**.
  - 받는 기기는 **같은 Wi-Fi(LAN 사설 IP)** 일 때만 받을 수 있고, 받은 파일은 앱 전용 외부 저장소 `Android/data/io.lk.relay/files/Relay/`에 저장됩니다.
  - 최대 **512 MB**, 한 번에 파일 1개(SEND_MULTIPLE은 첫 항목만 보내고 그 사실을 알림).
  - 보내기 전에 공유 URI 내용을 앱 캐시로 복사해 두어 빠른 전송 화면이 닫힌 뒤에도 서버가 읽을 수 있습니다.
  - Wi-Fi가 아니거나 다른 네트워크면 실패를 숨기지 않고 "같은 Wi-Fi에서만 받을 수 있다"고 안내합니다.
  - **제한**: 같은 Wi-Fi가 아니면 파일은 전송되지 않습니다. 인터넷 경유 릴레이/클라우드 저장소는 이 버전에 없습니다.

## Good Lock RegiStar 설정 (뒷면 툭툭)

1. Galaxy Store에서 **Good Lock** 설치 → Good Lock 안에서 **RegiStar** 모듈 다운로드.
2. RegiStar → **뒷면 두드리기** → `뒷면 두드리기 사용` 켜기.
3. `두 번 두드리기`(또는 원하는 동작) → **앱 실행** → 목록에서 **Relay 빠른 전송** 선택.
4. 폰 뒷면을 두 번 톡톡 치면 `QuickSendActivity`(반투명 빠른 전송)가 바로 열립니다.

앱 안 **[빠른 전송 미리보기]** 버튼으로 같은 화면을 언제든 즉시 띄워 동작을 확인할 수 있습니다.

> 참고(정직 고지): RegiStar·One Hand Operation+의 **앱 실행 목록**은 원칙적으로 런처 아이콘이 있는 앱을 보여 줍니다.
> Relay는 홈 아이콘을 1개만 두기 위해 `QuickSendActivity`에 `LAUNCHER` 카테고리를 넣지 않았습니다.
> - 목록에 `Relay 빠른 전송`이 별도 대상으로 보이면 그대로 선택하면 됩니다(exported 액티비티 + `io.lk.relay.action.QUICK_SEND` 필터).
> - 앱 이름만 보이거나 목록에 없으면, RegiStar/One Hand Operation+의 **바로가기(핀 바로가기)** 선택에서
>   앱이 게시하는 `Relay 빠른 전송` 다이내믹 바로가기를 고르거나, 동작을 **Relay(앱 실행)** 으로 두고
>   앱 안에서 [빠른 전송 미리보기]·하단 모서리 손잡이를 쓰면 됩니다.
> - 실기기에서 RegiStar 목록 노출 여부는 아직 검증하지 못했습니다(아래 실기기 체크리스트).

## 권한

| 권한 | 이유 |
| --- | --- |
| `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE` | Supabase Realtime/LK 인증, 같은 Wi-Fi 파일 전송 |
| `POST_NOTIFICATIONS` (API 33+, 런타임) | 받은 Relay 헤드업 알림, 손잡이 서비스 안내 |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE` | 하단 모서리 손잡이 오버레이 유지 |
| `SYSTEM_ALERT_WINDOW` (특수) | 손잡이 오버레이 · 받는 즉시 자동 열기 |
| `RECEIVE_BOOT_COMPLETED` | 재부팅 후 손잡이 복원 |
| 없음 | 카메라·연락처·위치·저장소 전체 접근 등은 요청하지 않음. 클립보드는 포그라운드에서 버튼/포커스 시에만 읽음 |

## 빌드 · 테스트

로컬(오프라인 SDK/JDK 캐시가 있을 때):

```bash
export JAVA_HOME=/workspace/.tooling/android-build/jdk-17.0.21.1+2
export ANDROID_HOME=/workspace/.tooling/android-build/sdk
export GRADLE_USER_HOME=/workspace/.tooling/gradle-home
gradle_bin=/workspace/.tooling/android-build/gradle-8.9/bin/gradle

$gradle_bin --offline --no-daemon :app:testDebugUnitTest   # JVM 단위 테스트
$gradle_bin --offline --no-daemon :app:assembleRelease     # 서명된 release APK
```

서명: 저장소에 커밋하지 않은 `signing.properties`(`storeFile=keys/relay-release.jks`, `storePassword`, `keyAlias=relay`, `keyPassword`) 또는
환경변수 `KEYSTORE_PATH` / `KEYSTORE_PASSWORD` / `KEY_ALIAS` / `KEY_PASSWORD`.
키스토어 파일(`*.jks`)과 `signing.properties`는 `.gitignore`에 있어 git에 들어가지 않습니다.
GitHub Actions에서는 선택적 시크릿 `RELAY_KEYSTORE_BASE64` + `RELAY_KEYSTORE_PASSWORD`가 있으면 같은 키로 서명하고,
없으면 디버그 키로 서명한 **CI 검증용** APK를 만듭니다.

### 단위 테스트 (84개, 순수 JVM)

| 파일 | 검증 |
| --- | --- |
| `RelayProtocolTest` | 스키마 키 11개, 종류별 검증 규칙, 크기 제한, 잘못된 버전/필드/JSON 거부, URL 규칙, 클램프 |
| `PayloadClassifierTest` | 링크/텍스트 분류, `www.`·도메인 정규화, 본문 속 첫 링크 추출, 제목 생성, 페이로드 조립 |
| `ShareExtractorTest` | `ACTION_SEND` 텍스트/URL/이미지/파일, `SEND_MULTIPLE`, `PROCESS_TEXT`, `VIEW`, 빈 공유, URI 파일명, MIME·크기 문구 |
| `DevicePresenceTest` | presence_state/diff 파싱, 합류·이탈, 중복 기기(`_ref`) 병합·최신 우선, 자기 제외, 75초 TTL, 정렬, 이름/플랫폼 매핑 |
| `EdgeHandleGeometryTest` | 좌/우/양쪽 배치, 화면 안, 내비게이션 바·간격, 높이/불투명도 클램프, 좁은 화면에서도 아래 가운데 영역 미겹침, 스와이프 판정 |
| `HistoryCodecTest` | 왕복 인코딩, 최신순, 100개 상한, 중복 대체, 손상 JSON 부분 복구 |
| `LanTransferTest` | 토큰 길이/문자셋, 상수 시간 비교, URL·요청 대상 파싱, LAN 호스트 판별, 1회용/만료/오타 토큰 |
| `RealtimeFramesTest` | WebSocket URL, join(프레즌스 키·broadcast 설정), heartbeat/leave, broadcast 래핑·복호, reply/presence 프레임, 다른 이벤트 무시 |
| `WaveSpecTest` | 이징 단조성·긴 감속, 보내는 파동의 상승·소멸, 받는 파동의 하강, 진행률 클램프 |
| `LkAuthRulesTest` | 이메일·8자리 코드·8자 비밀번호 규칙, Supabase 오류 한국어 매핑 |

## 검증한 것 / 아직 못 한 것 (정직 고지)

**검증됨 (헤드리스 서버)**
- JVM 단위 테스트 84개 전부 통과 (Gradle 오프라인 실행).
- `assembleRelease` 성공, `apksigner verify` **v2 서명 검증 통과**, 인증서 `CN=Relay, OU=LK Group, O=LK Group, L=Seoul, C=KR` (RSA 4096, 10,000일).
- `aapt2 dump badging/xmltree`: `package='io.lk.relay' versionCode='1' versionName='1.0.0'`, label `Relay`,
  `launchable-activity io.lk.relay.ui.MainActivity`(exported=true)만 1개,
  `QuickSendActivity` exported=true · label `Relay 빠른 전송` · theme translucent · `QUICK_SEND`/`SEND`/`SEND_MULTIPLE`/`PROCESS_TEXT` 필터,
  `ReceiveActivity` exported=false, `EdgeHandleService` specialUse, `BootReceiver`, `FileProvider`.
- 소스 정적 확인: 이모지 없음, `AlertDialog`/`Toast` 없음, 서비스롤/시크릿 키 없음.

**검증 못 함 (실기기 필요)**
- 실제 갤럭시 S26 / Tab S11 Ultra에서의 설치·실행, Compose 렌더링과 `RenderEffect` 블러·유리 파동의 실제 화면 모습(헤드리스 환경에 에뮬레이터/실기기 없음, 스크린샷 없음).
- 두 LK 계정 기기 간 Realtime presence/브로드캐스트 실동작(서버 채널 정책: 공개 채널 anon 사용).
- RegiStar/One Hand Operation+ 목록에 `Relay 빠른 전송`이 실제로 어떻게 노출되는지.
- 하단 모서리 손잡이 오버레이 터치·스와이프, 화면 회전, 서클 투 서치 비충돌의 실측.
- 같은 Wi-Fi 실제 파일 다운로드(Android 9+ cleartext HTTP 정책은 `usesCleartextTraffic=true`로 허용).
- LK 계정 로그인/OTP/가입의 서버 실제 응답(엔드포인트는 LK 계정 앱 v1.0.2와 동일).

### 실기기 체크리스트
1. `adb install -r Relay-v1.0.0.apk` → 홈에 아이콘 **1개**(Relay)만 생기는지.
2. 앱 실행 → LK 계정 로그인(비밀번호 또는 이메일 8자리 코드) → 상태가 `온라인`으로 바뀌는지.
3. 두 번째 기기(태블릿)에서 같은 계정 로그인 → 서로의 기기 이름이 `온라인 기기`에 뜨는지(보통 수초).
4. 텍스트/링크 보내기 → 탭 지점에서 유리 파동이 위로 퍼지고 햅틱, 상대 기기에 알림 또는 수신 카드.
5. 공유 시트(Chrome 링크, 갤러리 사진, 삼성 노트 글) → **Relay** → 미리보기 → 기기 탭 → 파동 후 원래 앱으로 복귀.
6. 같은 Wi-Fi에서 사진 보내기 → 받는 기기에서 [받기] → 파일 저장 → [열기] 뷰어.
7. 다른 Wi-Fi/모바일 데이터에서 사진 받기 → "같은 Wi-Fi에서만…" 오류가 정직하게 표시되는지.
8. 설정에서 [오버레이 권한 허용] → 손잡이 켜기 → 왼쪽/오른쪽/양쪽 · 길이 · 불투명도 변경 → 쓸어올리기로 빠른 전송.
9. 받는 즉시 자동 열기 켜기 → 상대 기기에서 보내기 → 보던 화면 위에 수신 카드가 파동과 함께 뜨는지.
10. 재부팅 후 손잡이 서비스 복원, 알림 권한 거부 시 동작(알림 없이 기록만) 확인.
11. Good Lock RegiStar → 뒷면 두드리기 목록에서 `Relay 빠른 전송` 노출 여부 확인(없으면 바로가기 선택).

## 구조

```
app/src/main/java/io/lk/relay/
  core/     순수 Kotlin(Android 호출 없음, JVM 테스트 대상)
            RelayProtocol · PayloadClassifier · ShareExtractor · DevicePresence · DeviceNames
            EdgeHandleGeometry · HistoryCodec · LanTransfer · RealtimeFrames · WaveSpec · LkAuthRules
  data/     RelayConfig · RelayPrefs · SessionStore · LkAccountApi · RealtimeClient
            HistoryRepository · LanFileServer · RelayController
  service/  EdgeHandleService(+EdgePillView) · BootReceiver · RelayNotifications
  ui/       Theme · Icons · Glass · RelayWave · UiHelpers · RelayIntents
            MainActivity · SetupSection · QuickSendActivity · ReceiveActivity
```

## 배포 정보 (v1.0.0, 2027-01-02)

- **로컬 소스**: `/workspace/work/relay` (git `ea4e0e7`, `keys/`·`signing.properties`·`local.properties`는 커밋 제외)
- **GitHub 소스**: `helpaboutflux-cpu/cream-ai-hub-android` `main` → `relay-android/` (commit `c2e436e`).
  - `gh repo create helpaboutflux-cpu/relay`는 GitHub App 권한 거부(`createRepository`)로 실패하여, LK 계정 앱과 같은 방식으로 기존 `cream-ai-hub-android` 저장소의 `relay-android/` 폴더에 두었습니다.
  - 루트 `.github/workflows/relay-android.yml` 추가는 GitHub App에 `workflows` 권한이 없어 거부되었습니다. CI 워크플로 파일은 `relay-android/.github/workflows/build-apk.yml`에 들어 있으며, 저장소 루트 `.github/workflows/`로 옮겨 커밋하면 그대로 동작합니다(단위 테스트 → assembleRelease → apkigner/aapt2 검증 → 아티팩트 업로드).
- **GitHub Release**: `relay-v1.0.0` — `https://github.com/helpaboutflux-cpu/cream-ai-hub-android/releases/download/relay-v1.0.0/Relay-v1.0.0.apk`
- **다운로드 사본**: `/workspace/downloads/Relay-v1.0.0.apk` (12,012,589 B, SHA-256 `05b0c4808972297f581e32577b47415cbd9f83f1ecc753bf884451a201b923bd`)
- **서명 인증서**: `CN=Relay, OU=LK Group, O=LK Group, L=Seoul, C=KR`, RSA 4096, SHA-256 `82a1127753dffe35bc7e3beadbceb1bb7ef32167709634068de406a1c3796f91`
- **Velo Store**: `gh-pages` commit `7cd9d09` — `velo-store/apps.json` · `velo-store/data/apps.json`(바이트 동일)에 `relay` 항목 추가, `velo-store/icons/relay.png` 추가. 라이브 카탈로그 13종 확인.
