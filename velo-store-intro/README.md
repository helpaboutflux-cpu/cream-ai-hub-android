# Velo Store — 공식 소개 페이지 (v1.0.7)

`https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-store-intro/`

Velo Store(v1.0.7)의 공식 소개 페이지. **Velo Flow** 디자인 언어(Pretendard 500 · 600 · 700, Velo Purple `#7C3AED` 단색 포인트, 컬러 블러, 1px 면 구분, SVG 선 아이콘, 이모지 0, Water Flow 400ms)로 제작했고, Soft Hub(루트 `index.html`)의 `LK 제품` 그룹과 Velo Flow 허브(`../velo-flow/`)에서 연결된다.

## 파일

- `index.html` — 섹션: 히어로 → 01 핵심 기능 → 02 카탈로그 APK 6종 → 03 실제 화면 → 04 내려받기 · 릴리스 노트 · Velo Flow/Soft Hub 연결 → 푸터
- `styles.css` — Velo Flow 토큰(`:root`) 기반 스타일
- `app.js` — 히어로 Water Flow 진입 시퀀스, 스크롤 리빌(IntersectionObserver), 스크롤 진행률·히어로 패럴랙스·내비 스크롤스파이
- `fonts/` — Pretendard Medium(500) · SemiBold(600) · Bold(700) woff2 3종 (외부 CDN 없음)
- `assets/` — 파비콘 SVG, Velo Store·카탈로그 6종 아이콘, 앱 화면 스크린샷 6장(390px @2x)

## 주요 링크

| 위치 | 대상 |
| --- | --- |
| 히어로 주 버튼 · 내려받기 배너 | `../velo-store/apk/VeloStore-v1.0.7.apk` (5,842,007 bytes · versionCode 8) |
| 히어로 보조 버튼 · 내려받기 배너 | `../velo-store/` (Velo Store 웹 스토어) |
| 카탈로그 6종 | 각 앱 APK 직링크 (`../velo-store/apk/...`, Creamy Browser는 GitHub Releases) |
| 핵심 기능 04 | `../velo-portal.html` (Velo Developer Portal) |
| 하단 배너 · 푸터 | `../velo-flow/` (Velo Flow 허브), `../` (Soft Hub) |

## 카탈로그 값 (2026.12.18 라이브 `velo-store/apps.json` 기준)

| 앱 | 카테고리 | 버전 | 크기 | 개발자 |
| --- | --- | --- | --- | --- |
| Stone Arena | 게임 | 1.0.0 | 2.4MB | Tomorrow Games |
| VeloMusic | 미디어 | 2.15.3 | 5.2MB | LK Group |
| Folio | 문서 | 1.0.2 | 3.8MB | LK Group |
| PureAudio | 미디어 | 1.0.0 | 62.1MB | LK Group |
| Cream ai Hub | 유틸리티 | 1.0.0 | 6.4MB | LK Group |
| Creamy Browser | 인터넷 | 2.4.2 | 7.3MB | LK Group |

## 소식 올리기

Velo Store 새 버전이 나오면 이 페이지의 `04 · DOWNLOAD` 릴리스 노트와 히어로 facts(버전·크기), `VeloStore-v1.0.7.apk` 링크·파일명, 카탈로그 카드의 버전/크기를 함께 갱신한다. Velo Flow 허브 `velo-flow/index.html`의 `#news` 목록 맨 위에도 같은 날짜로 소식을 추가한다.
