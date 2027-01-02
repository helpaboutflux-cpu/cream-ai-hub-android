# LK 계정 Android v1.0.3

**LK 계정 웹 QR 로그인(`lkid://login?approve=…`) 서버 승인 채널 연결**

- 앱: `com.lkgroup.lkaccount` · `versionName 1.0.3` · `versionCode 4`
- APK: `LKAccount-v1.0.3.apk` (11,821,531 bytes)
- 서명: v2 서명 · 인증서 SHA-256 `8831eb53…b108` (v1.0.0 · v1.0.1 · v1.0.2와 같은 인증서 · 그대로 업데이트 설치 가능)

## 배경

LK 계정 웹(`auth.html`)의 로그인 화면에는 예전부터 `lkid://login?approve=XXXXXXXX` QR 코드가 있었지만, 앱에서는 "서버 승인 채널 없음"으로 안내만 하고 실제 승인은 되지 않았습니다. 이번 버전은 `soft-hub` Supabase에 **QR 로그인 승인 채널**(`lk_qr_logins` 표 + `lk_qr_create` · `lk_qr_peek` · `lk_qr_approve` · `lk_qr_consume` · `lk_qr_cancel` RPC)을 만들고 앱·웹을 연결해, 휴대폰에서 승인하면 PC 브라우저가 실제로 로그인되도록 했습니다.

## 사용 방법

1. PC에서 `auth.html#login` → **QR 코드로 모바일에서 승인** 을 누르면 계정 서버가 8자리 코드와 QR(`lkid://login?approve=…`)을 만듭니다. (3분 만료)
2. 휴대폰 **LK 계정** 앱 → 홈/로그인 화면의 **QR 기기 페어링** → **카메라로 QR 스캔** 또는 코드 붙여넣기.
3. 앱에 승인 카드가 뜹니다: 승인 코드 · 요청 기기(예: `Chrome · Windows`) · 남은 시간 · 승인할 LK 계정.
4. 본인이 요청한 PC가 맞으면 **이 PC 로그인 승인**을 누릅니다. PC 브라우저가 2.5초 안에 승인 결과를 받아 로그인됩니다.

## 보안

- **코드만 알아서는 로그인할 수 없습니다.** PC 브라우저만 가진 48자 hex 비밀 열쇠(`poll_secret`)가 있어야 `lk_qr_consume`이 결과를 돌려주며, DB에는 그 SHA-256 해시만 저장합니다.
- **승인은 로그인된 사용자의 JWT로만 됩니다.** `lk_qr_approve`는 `authenticated` 역할에만 열려 있고 `auth.uid()`가 없으면 거부합니다. 앱은 이 기기에 저장된 access token으로만 호출합니다.
- 승인 결과는 **1회만** 발급됩니다: 소비하는 트랜잭션에서 승인된 사용자의 독립된 새 세션(`auth.sessions` + `auth.refresh_tokens`)을 만들어 `refresh_token`을 한 번만 돌려주고 코드 행을 즉시 `consumed`로 잠급니다. 재소비·재승인은 거부됩니다.
- **이 기기의 세션은 그대로 유지됩니다.** 휴대폰의 토큰은 서버로 보내지 않고, PC용 새 세션만 따로 만들어집니다(refresh 토큰 회전 충돌 없음).
- 잘못된 비밀 열쇠 8회 시 코드 폐기, 생성 속도 제한(IP당 10분 30회 · 전체 400회), 승인 속도 제한(사용자당 5분 20회), 3분 만료.
- `public.lk_qr_logins`는 RLS 켜기 + 정책 0 + anon/authenticated 테이블 권한 회수. 모든 함수는 `SECURITY DEFINER` + `search_path = public, extensions` 고정.

## 변경 사항

- `data/LkQr.kt` 신규: `lk_qr_peek`·`lk_qr_approve` 응답 상태(`QrReqState`), 오류 한국어 안내, 남은 시간 계산 (순수 Kotlin).
- `data/LkApi.kt`: `qrPeek(code)` · `qrApprove(accessToken, code)` RPC 추가.
- `AccountViewModel.kt`: `lkid://` 파싱 뒤 `lk_qr_peek`로 상태 확인 → `approveLkid()`가 `authed { api.qrApprove(...) }`로 승인. 결과에 따라 승인 카드 / 승인 완료 / 오류 상태 전환.
- `ui/PairScreen.kt`: `lkid://` 승인 카드(코드·요청 기기·남은 시간·계정·경고) · 승인 완료 카드 · 로그인 필요 안내 · 만료/사용됨/없음/오류 안내.
- `data/PairParser.kt`: `lkid://login?approve=abcd-2345`처럼 소문자·하이픈이 섞여도 8자리 코드로 정규화.
- `ui/InfoScreen.kt`: 웹 QR 승인 채널 상태를 "연결됨 · soft-hub 서버 승인(lk_qr_approve)"로 갱신, FAQ·업데이트 소식(v1.0.3) 추가.
- `creamy-pair:#…` (Creamy Browser PC 페어링)는 변경 없습니다.

## 단위 테스트

- 기존 34개 + `LkQrTest` 7개 + `PairParserTest` 1개 = **42개 전부 통과**
  - 코드 정규화, 서버 상태 → 화면 상태 매핑, 승인 성공 판정, 오류 문구 9종, 실패 상태 분류, 남은 시간·문구.

## 실기기 미측정 항목

- 실제 안드로이드 기기에서 카메라로 PC 화면의 QR을 스캔해 승인하는 왕복은 아직 실행하지 않았습니다. 이번 검증은 단위 테스트 42개, APK 빌드·서명·메타데이터·DEX 문자열 확인, 라이브 서버 RPC 보안 매트릭스(24+5건), 라이브 웹 페이지에서의 QR 생성 → 승인 → 자동 로그인까지입니다.
