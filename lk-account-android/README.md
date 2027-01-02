# LK 계정 — Android (v1.0.3)

**하나의 LK 계정으로, 모든 서비스와 기기를 하나로.**

LK Group 통합 계정 `LK 계정`의 안드로이드 앱입니다. `soft-hub` Supabase 프로젝트의 기존 LK 계정 인증 구조
(`lk-account.html` · `auth.html` · `js/lk-account.js` · `lemon-cloud.js`)와 같은 엔드포인트를 네이티브 Kotlin / Jetpack Compose로 옮겼습니다.

- 패키지 `com.lkgroup.lkaccount` · `versionName 1.0.3` · `versionCode 4` · minSdk 26 / targetSdk 35
- 디자인: **옵시디언 블랙 `#111827`** + **GOLD SHIELD `#C9972C`** + 흰/밝은 표면(`#FFFFFF` / `#F5F7FA`)
- 워드마크: 담백한 `LK 계정` 텍스트. 이모지 0건, 팝업/AlertDialog 0건(확인은 인라인 UI, 상세는 전용 화면)
- 일러스트: 매트 3D 클레이 4종(`res/drawable/lk_clay_*.webp`, 원본 `downloads/lk-clay-*.png`) — 로그인 히어로 · 이메일 코드 · 보안 점수 · 안내 생태계

## v1.0.3 변경 사항 (2027-01-02)

- **LK 계정 웹 QR 로그인(`lkid://login?approve=XXXXXXXX`) 서버 승인 채널 연결**: `auth.html` 로그인 화면의 QR 코드를 [QR 기기 페어링]에서 카메라로 스캔하거나 붙여넣으면, 계정 서버(`soft-hub`)의 `lk_qr_peek`로 요청 기기 라벨·남은 시간을 확인하고 [이 PC 로그인 승인]으로 `lk_qr_approve`를 호출해 그 PC 브라우저 로그인을 실제로 승인합니다.
  - 승인은 **로그인된 이 기기의 사용자 JWT(Authorization: Bearer)** 로만 가능합니다. 로그인 전에는 코드 형식·상태만 확인하고 "로그인이 필요합니다"를 안내합니다.
  - 승인 후 PC 브라우저는 자기만의 비밀 열쇠(`poll_secret`)로 `lk_qr_consume`을 호출해 **1회용**으로 결과를 받아 새 Supabase 세션으로 교환합니다. 이 기기의 세션·토큰은 서버로 보내지 않고 그대로 유지됩니다.
  - 서버 오류를 한국어로 안내: 만료(`expired`) · 이미 승인/취소(`not_pending`) · 없는 코드(`not_found`) · 속도 제한(`rate_limited`) · 로그인 필요 · 네트워크 오류.
  - 단위 테스트 `LkQrTest` 7개 + `PairParserTest` 1개 추가 (총 42개 통과). `lkid://login?approve=abcd-2345` 처럼 소문자·하이픈이 섞여도 8자리 코드로 정규화합니다.
  - 안내 화면·FAQ·보안 고지에서 "웹 QR 서버 승인 채널 없음" 문구를 실제 연결 상태로 갱신했습니다. `creamy-pair:#…` 페어링은 그대로입니다.

## v1.0.2 변경 사항 (2027-01-02)

- **이메일 OTP 8자리**: 로그인·가입 확인·이메일 코드 테스트 화면의 안내·입력칸(8칸)·검증을 8자리로 통일했습니다. 인증 앱(TOTP) 6자리 코드는 그대로입니다.
- **신규 가입·변경 비밀번호 8자 이상**: 가입과 비밀번호 변경만 8자를 강제하고, 기존 6~7자 비밀번호 계정의 로그인은 막지 않습니다.
- **비밀번호 변경 시 현재 비밀번호 확인**: 로그인 보호 화면에 `현재 비밀번호` 입력칸을 추가하고 `PUT /auth/v1/user`에 `{ password, current_password }`를 함께 보냅니다. `reauthentication_needed`·`current_password_required`·`current_password_invalid`·`same_password`·`weak_password`를 한국어로 안내합니다.
- `AuthRules` 규칙 객체와 `AuthRulesTest` 4개 추가 (단위 테스트 34개 통과).

## v1.0.1 변경 사항

- **GOLD SHIELD 보안 점수 항목 → 설정 바로 연결**: 점수 카드의 7개 항목(이메일 인증 20 · 로그인 보호 15 · 이메일 8자리 코드 15 · 인증 앱 TOTP 10 · 패스키 20 · 기기 세션 관리 10 · 외부 앱 권한 10)을 누르면 각각의 설정 화면으로 이동합니다. 각 행에 ripple 과 우측 `chevron-right` 아이콘, 카드 안에 "항목 N개 합계 = 점수 / 100 · 항목을 누르면 설정으로 이동" 안내를 표시합니다.
  - `이메일 인증` → 이메일 인증 상태·인증 메일 다시 보내기(60초 카운트다운)
  - `로그인 보호` → 비밀번호 변경(`PUT /auth/v1/user`)·재설정 메일
  - `이메일 8자리 코드` → 테스트 코드 발송(`POST /auth/v1/otp`)·코드 확인·다시 보내기
  - `인증 앱 (TOTP) 2단계 인증` → 인증 앱 등록 시작(`POST /auth/v1/factors`)·비밀 키 수동 입력·challenge/verify·해제. 서버 MFA가 꺼져 있으면(403/404/422) "서버 MFA 활성화 필요" 안내 + 웹 보안 설정 열기
  - `패스키 (지문 · 얼굴)` → 서버 `passkeys_enabled`·이 기기 생체 인증 상태, 서버 WebAuthn(RP) 설정 전에는 정직 안내 + 웹 보안 설정 열기
  - `기기 세션 관리` → 연결된 기기 세션 목록·원격 로그아웃·다른 기기 모두 로그아웃
  - `외부 앱 권한` → `oauth_grants` 목록·권한 해제(`PATCH oauth_grants.revoked_at`)
- **인라인 계정 탈퇴(위험 구역)**: 보안 탭 하단 카드에서 본인 이메일을 정확히 입력 → `탈퇴 진행` → 빨간 `영구 삭제 확인` 의 2단계 인라인 확인(팝업 없음). `POST /functions/v1/delete-account { "confirmEmail": "<email>" }` 를 사용자 access token 으로만 호출하며, 200 일 때만 로컬 세션·토큰을 비우고 로그인 화면으로 돌아갑니다. 404/미배포/네트워크 오류면 아무것도 지우지 않고 "계정 삭제 서버 함수(delete-account)가 아직 배포되지 않았거나 연결되지 않았습니다" 로 안내합니다.
- **점수 합계 점검**: 항목 7개의 배점 합은 100이며 총점은 항상 항목 pts 합과 같습니다(단위 테스트로 모든 조합 검증). 스크린샷에서 보인 6개 항목 합 60 과 70/100 의 차이 10점은 화면 아래로 잘려 있던 7번째 항목 `외부 앱 권한 10/10` 입니다.

## 화면과 기능

| 영역 | 내용 |
| --- | --- |
| 로그인 | 이메일 8자리 코드(OTP) 로그인 · 코드 다시 보내기(60초 카운트다운) · 비밀번호 로그인/회원가입 · 비밀번호 재설정 메일 · Google 로그인은 웹 안내 · 패스키는 서버 상태를 정직하게 표시 |
| 홈 | 계정 카드 · GOLD SHIELD 보안 점수 링 · QR 기기 승인/연결된 기기/연결된 서비스 바로가기 · 홈 서비스 동기화 상태 · 최근 업데이트 |
| 서비스 | VeloMusic · Creamy Browser · Velo Store · Haze · Kite · Rainbow Class · 스톤 아레나 · Velo Maps · LK 계정 — `user_sync_data` 최근 기록으로 동기화 상태 표시, `열기`로 서비스 웹 화면 연결 |
| 보안 센터 | GOLD SHIELD 점수(항목 7개 = 100점, 누르면 설정 화면으로 이동) · 연결된 기기 세션(`user_sessions`) · 원격 로그아웃 / 다른 기기 모두 로그아웃(인라인 확인) · 패스키 상태 · TOTP 상태 · 복구 안내 · 로그아웃 · 위험 구역(인라인 계정 탈퇴) |
| 보안 설정 상세 | 이메일 인증 · 로그인 보호(비밀번호 변경) · 이메일 8자리 코드 · 인증 앱(TOTP) · 패스키 · 기기 세션 관리 · 외부 앱 권한 — 보안 탭 안의 서브 화면(뒤로 가기 = 보안 센터) |
| QR 기기 페어링 | 카메라 QR 스캔(CameraX + ML Kit 번들) 또는 붙여넣기. `creamy-pair:#access_token=…&refresh_token=…&expires_in=…&email=…` → 계정 서버에서 토큰 검증 → 인라인 승인 → 이 기기 로그인. `lkid://login?approve=…` (LK 계정 웹 QR 로그인) → `lk_qr_peek`로 상태·요청 기기 확인 → [이 PC 로그인 승인] `lk_qr_approve`(로그인된 JWT 필요) → PC 브라우저가 승인 결과를 받아 로그인 |
| 안내 | 3단계 이용 안내 · 핵심 기능 5가지 · 2026-12-30 v1.0.1/v1.0.0 · 12-29 · 12-19 · 11-21 업데이트 소식 · 인라인 아코디언 FAQ 6문항 · 서버에서 아직 켜지지 않은 기능 고지 · 앱 정보/약관 링크 |

## 세션과 보안

- access/refresh 토큰과 프로필은 **EncryptedSharedPreferences(Android Keystore AES-256-GCM/SIV)** 에만 저장합니다. 평문 저장·로그 출력·클라우드 백업(`allowBackup=false`) 없음.
- 만료 60초 전에 자동으로 `POST /auth/v1/token?grant_type=refresh_token` 로 회전된 토큰을 받아 저장하고, REST 401 시 한 번 강제 갱신 후 재시도합니다.
- 로그인하면 `user_sessions` 에 이 기기를 기록(`app_name = "LK 계정 앱"`)하고, 20초마다 `last_seen_at` 을 갱신하며 다른 기기에서 원격 로그아웃(`revoked_at`)되었는지 확인합니다. 해제되면 즉시 로컬 세션을 지웁니다.
- 공개 `anon(publishable)` 키만 사용합니다. 서비스롤/시크릿 키는 앱(APK) 어디에도 없습니다.

## 계정 탈퇴 Edge Function (`delete-account`)

앱의 인라인 계정 탈퇴는 계정 서버의 Supabase Edge Function 을 호출합니다.

- **소스**: `supabase/functions/delete-account/index.ts` (Deno · `@supabase/supabase-js@2`)
- **엔드포인트**: `POST https://dgqagaiaykmrmmyxqtol.supabase.co/functions/v1/delete-account`
- **요청 헤더**: `Authorization: Bearer <사용자 access_token>`, `apikey: <publishable key>`, `Content-Type: application/json`
- **요청 본문**: `{ "confirmEmail": "<본인 이메일>" }`
- **처리**:
  1. 요청의 `Authorization` JWT 로 `auth.getUser()` 검증
  2. `confirmEmail` 이 로그인한 사용자의 이메일과 대소문자 무시 일치하는지 확인 (다르면 `400 email_mismatch`)
  3. `SUPABASE_SERVICE_ROLE_KEY` 로 만든 service_role 클라이언트로 `public.user_sync_data` 의 본인 행 삭제 후 `auth.admin.deleteUser(user.id)` 실행 (함께 `user_sessions`·`oauth_grants`·`notifications`·`notification_prefs`·`oauth_codes` 도 정리)
  4. 성공 시 `200 { "ok": true, "deleted": true }`
- **환경변수**: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (Supabase Edge Functions 에 기본 주입됨). `service_role` 키는 이 서버 함수의 환경변수에만 있으며 APK에는 넣지 않습니다.
- **배포 방법** (아직 실행하지 않음):

  ```bash
  # Supabase CLI 로그인·프로젝트 링크 후
  npx supabase functions deploy delete-account --project-ref dgqagaiaykmrmmyxqtol
  ```

- **현재 상태 (2026-12-30)**: 소스만 작성·커밋했고 **실제 Supabase 배포는 하지 않았습니다.** 배포 전에는 앱에서 탈퇴를 시도하면 404 가 돌아오고, 앱은 "계정 삭제 서버 함수(delete-account)가 아직 배포되지 않았거나 연결되지 않았습니다" 를 표시하며 로컬 세션을 지우지 않습니다.
- Edge Function 은 기본적으로 JWT 검증(`verify_jwt`)이 켜진 채 배포되며, 함수 안에서도 `auth.getUser(token)` 으로 사용자를 다시 확인합니다.

## 서버에서 아직 켜지지 않은 기능 (정직 안내)

| 기능 | 실제 상태 | 앱에서의 표시 |
| --- | --- | --- |
| 패스키 (WebAuthn) | `passkeys_enabled = false` (2026-12-30 확인) | "추가 설정 필요 · 서버 꺼짐" 배지, 점수 0점 처리, 상세 화면에서 서버 설정 안내 + 웹 보안 설정 열기 |
| 인증 앱 (TOTP) 2단계 인증 | `GET /auth/v1/factors` 결과/오류를 그대로 표시, 등록은 서버 MFA 설정 후 가능 | 등록 시작 시 403/404/422면 "서버 MFA 활성화 필요" 안내 + 웹 보안 설정 열기 |
| 계정 탈퇴 서버 함수 (`delete-account`) | 소스만 작성, **미배포** | 404/네트워크 오류 시 미배포 안내, 로컬 데이터 유지 |

실제로 동작하는 것: 이메일 8자리 코드 로그인·가입 확인, 비밀번호 로그인/가입·변경, 비밀번호 재설정 메일, 토큰 자동 갱신,
`user_sessions` 기기 목록·원격 로그아웃·다른 기기 모두 로그아웃(`logout?scope=others` 포함), `user_sync_data` 동기화 상태,
`oauth_grants` 권한 목록·해제(보안 점수 반영), Creamy Browser PC QR(`creamy-pair:#…`) 기기 승인,
LK 계정 웹 QR(`lkid://login?approve=…`) 로그인 승인(`lk_qr_peek`·`lk_qr_approve`, 서버 SQL `lk_qr_*` RPC).

## 빌드

이 프로젝트는 `cream-ai-hub-android` 저장소의 `lk-account-android/` 폴더에 있습니다.

- GitHub Actions 워크플로 파일은 `lk-account-android/.github/workflows/build-apk.yml` 에 보관되어 있습니다.
  (2026-12-30 현재 Pickle GitHub 연결에 `workflows` 쓰기 권한이 없어 저장소 루트 `.github/workflows/` 로 옮기지 못했습니다.
  이 파일을 저장소 루트 `.github/workflows/build-lk-account.yml` 로 복사하면 push / workflow_dispatch 에서 바로 돕니다:
  단위 테스트 → `:app:assembleRelease` → `apksigner`/`aapt2` 검증 → `lk-account-release-apk` 아티팩트 업로드.)
- v1.0.3 릴리스 APK도 같은 툴체인(Gradle 8.9 · JDK 17 Temurin · AGP 8.7.2 · Kotlin 2.0.21 · compileSdk 35)으로
  로컬에서 위와 동일한 단계(`:app:testDebugUnitTest` → `:app:assembleRelease` → `apksigner verify` → `aapt2 dump badging`)를
  실행해 만들었고, `lk-account-v1.0.3` GitHub Release 에 올렸습니다.

```bash
cd lk-account-android
gradle :app:testDebugUnitTest
gradle :app:assembleRelease
```

서명: `KEYSTORE_PATH` / `KEYSTORE_PASSWORD` / `KEY_ALIAS` / `KEY_PASSWORD`(또는 루트 `signing.properties`)가 없으면 기존 LK 앱들과 같은 방식으로 debug 서명으로 릴리스 APK를 만듭니다.

## 구조

```
app/src/main/java/com/lkgroup/lkaccount/
  MainActivity.kt · LkApp (라우팅·상단/하단 바·보안 서브 라우트)
  AccountViewModel.kt            세션·토큰 갱신·동기화·페어링·보안 동작·계정 탈퇴 상태
  data/LkConfig.kt               Supabase URL·공개 anon key·링크
  data/LkApi.kt                  Auth/REST/Edge Function 엔드포인트 (OkHttp)
  data/SessionStore.kt           EncryptedSharedPreferences
  data/PairParser.kt             creamy-pair:#… / lkid:// 해석 (순수 Kotlin)
  data/LkQr.kt                   LK 웹 QR 승인 상태·오류 문구·남은 시간 (순수 Kotlin)
  data/GoldShield.kt             보안 점수 모델 + 항목→설정 화면 매핑 (순수 Kotlin)
  data/AccountDeletion.kt        인라인 계정 탈퇴 이메일 확인·실패 문구 (순수 Kotlin)
  data/ServiceCatalog.kt         서비스 목록과 동기화 상태 (순수 Kotlin)
  data/ErrorText.kt · TimeText.kt
  ui/ …                          Compose 화면과 컴포넌트 (SecurityScreen · SecurityDetailScreens)
app/src/main/res/drawable/lk_clay_*.webp   매트 3D 클레이 일러스트 4종
supabase/functions/delete-account/index.ts 계정 탈퇴 Edge Function 소스 (미배포)
supabase/lk_qr_logins.sql       LK 웹 QR 로그인 승인 채널 SQL (soft-hub 적용 완료 · 2027-01-02)
app/src/test/…                   JVM 단위 테스트
```
