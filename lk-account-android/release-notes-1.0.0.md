# LK 계정 v1.0.0 (versionCode 1)

2026-12-30. LK Group 통합 계정 `LK 계정`의 첫 안드로이드 릴리스입니다.
옵시디언 블랙 `#111827` + GOLD SHIELD `#C9972C` 디자인으로, 웹 `lk-account.html`·`auth.html` 과 같은 LK 계정 서버(`soft-hub`)에 연결됩니다.

## 핵심 기능

- **로그인**: 이메일 6자리 코드(OTP) 로그인, 코드 다시 보내기(60초 카운트다운), 비밀번호 로그인·회원가입(6자리 코드 확인), 비밀번호 재설정 메일. Google 로그인은 웹 안내.
- **세션 자동 갱신**: 만료 60초 전 `refresh_token` 회전, REST 401 시 1회 강제 갱신. 토큰은 EncryptedSharedPreferences(Android Keystore)에만 저장하고 클라우드 백업을 끕니다.
- **계정 홈**: 프로필 카드(이메일 인증 상태), GOLD SHIELD 보안 점수 링·권장 조치, QR/기기/서비스 바로가기, 최근 업데이트.
- **연결된 서비스**: VeloMusic · Creamy Browser · Velo Store · Haze · Kite · Rainbow Class · 스톤 아레나 · Velo Maps · LK 계정 9종의 `user_sync_data` 최근 기록으로 동기화 상태(완료·지연·기록 없음·오류)를 표시하고 [열기]로 서비스 웹 화면을 엽니다.
- **보안 센터 (GOLD SHIELD)**: 웹과 같은 100점 배분(이메일 20 · 로그인 15 · 6자리 코드 15 · TOTP 10 · 패스키 20 · 기기 세션 10 · 외부 앱 권한 10). `user_sessions` 기기 목록, 원격 로그아웃, 다른 기기 모두 로그아웃(`logout?scope=others`), 복구 안내, 이 기기 로그아웃.
- **QR 기기 페어링 / 로그인 승인**: CameraX + ML Kit 번들 스캐너로 QR 스캔, 클립보드 붙여넣기, 직접 입력. `creamy-pair:#access_token=…&refresh_token=…&expires_in=…&email=…`(Creamy Browser PC·모바일 v2.5.0 공통 형식)을 계정 서버에서 검증한 뒤 인라인 승인으로 이 기기 로그인.
- **안내**: 3단계 이용 안내, 핵심 기능 5가지, 2026-12-30/12-29/12-19/11-21 업데이트 소식, 인라인 아코디언 FAQ 6문항, 개인정보 처리방침·이용약관 링크.
- **디자인 원칙**: 이모지 0건, 팝업/AlertDialog 0건(인라인 확인 UI), 담백한 `LK 계정` 텍스트 워드마크.

## 정직하게 안내하는 서버 미활성 기능

- **패스키(WebAuthn)**: 계정 서버 `passkeys_enabled=false` — "추가 설정 필요" 배지로 표시하고 점수에 넣지 않습니다.
- **인증 앱(TOTP) 2단계 인증**: 계정 서버 MFA 설정 후 등록 가능 — `GET /auth/v1/factors` 결과/오류를 그대로 표시합니다.
- **웹 QR(`lkid://login?approve=…`) 타기기 승인**: 서버 승인 채널이 아직 없어 8자리 코드 형식 검증까지만 하고 승인할 수 없음을 안내합니다.

## 알려진 한계

- Google OAuth 로그인은 앱 안에서 완료되지 않고 웹 `auth.html` 안내로 대체합니다(앱 세션으로 이어 받으려면 Creamy Browser PC의 QR 페어링 또는 이메일 코드/비밀번호 로그인 사용).
- 연결된 서비스의 [열기]는 각 서비스의 웹 화면을 기본 브라우저로 엽니다.
- 실기기 확인은 Galaxy S26(Android 16)에서 진행할 체크리스트를 README·릴리스에 남겼습니다.
