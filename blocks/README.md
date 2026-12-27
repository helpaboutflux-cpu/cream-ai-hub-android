# Blocks 공식 브랜드 홈 (2026.12.27 신설)

`https://helpaboutflux-cpu.github.io/cream-ai-hub-android/blocks/`

Velo Soft가 2026-12-25에 시도했던 리브랜딩(Klein Blue `#0000F6` · Golden Yellow `#FECB02` · SB어그로체 Bold)을 2026-12-27 새 브랜드 **Blocks**로 그대로 옮겨 만든 공식 브랜드 페이지입니다. Velo Soft는 원래의 Velo Purple `#7C3AED` · Pretendard · Water Flow 400ms 기조로 복원했습니다(`../velo-flow/`).

## 브랜드 요약

| 항목 | 값 |
| --- | --- |
| 이름 | **Blocks** (워드마크 `BLOCKS`) |
| 포인트 컬러 | Klein Blue `#0000F6` · Golden Yellow `#FECB02` |
| 보조 컬러 | Blue Glow `#4D4DFF` · Blue Soft `#E9E9FF` · Yellow Soft `#FFF3C4` |
| 배경 / 잉크 | Background `#FFFFFF` → Surface `#F4F5F8` → Inset `#EAECF2` / Ink `#0F172A` |
| 표시 서체 | **SB어그로체 Bold** (`font-family: "SB Aggro"`) — 제목·디스플레이·워드마크 |
| 본문 서체 | Pretendard 400 · 500 · 600 · 700 (보조: 엘리스 DX널리체) |
| 로고 | `assets/blocks-logo-wordmark.png` (1152×864) · `assets/blocks-logo-square-1024.png` (1024×1024) |
| 워드마크 규칙 | `#0000F6` 바탕 · BLO `#FECB02` · CKS `#FFFFFF` · 하단 골든 옐로우 바 · 2행 3열 블록 타입 |
| 아이콘 공식 | 순백 `#FFFFFF` 배경 + `#0000F6`/`#FECB02` 2×2 블록 심볼 + 컬러 글로우 그림자 (`assets/blocks-icon-glow.png`) |
| 모션 | Water Flow `cubic-bezier(0.208, 0, 0.043, 0.997)` · 400ms |
| 라운드 | Chip 6px → Button/Icon 10px → Card 18px → Banner 24px |

## 페이지 구성 (단일 페이지 · 해시 앵커)

| 섹션 | 앵커 | 내용 |
| --- | --- | --- |
| 히어로 | `#home` | Klein Blue 포스터 · `BLO`/`CKS` 2행 락업 + 워드마크 카드 · 팩트 4개 |
| 브랜드 | `#brand` | About 3카드 — Velo Soft 리브랜딩 이관 · BLOCKS 블록 워드마크 · 흰 배경 컬러 글로우 아이콘 |
| 파운데이션 | `#specs` (`#color`, `#type`) | 컬러 토큰 8종(클릭 복사) · 타이포 4행 · 라운드 4단계(모프 미리보기) · 면 구분 |
| 로고 | `#logo` | 워드마크·정사각 로고 PNG 2종 미리보기 + 다운로드 + 사용 규칙 |
| 아이콘 | `#icon` | 컬러 글로우 아이콘 미리보기 + `drop-shadow` CSS 스니펫(복사) |
| 규칙 | `#rules` | Blocks 9가지 규칙 — 블록 격자 · 두 색만 · SB어그로체 · 단색 포인트 · 면 구분 · 라운드 · 선 아이콘 · Water Flow · 글로우 절제 |
| 브랜드 트랙 | `#tracks` | Velo Soft(`../velo-flow/`) · Blocks(현재) · 화이트 랩스(1호작 Haze, `../velo-store/`) · Flow Soft 폐지 |

## 파일

- `index.html` — 단일 페이지 마크업. 상단 `header.topnav`(정사각 로고 + `BLOCKS` + 섹션 6), 히어로, 섹션 6개, 블루 푸터
- `styles.css` — 12-25 Velo Soft 리브랜딩 레이어(Klein Blue · Golden Yellow · SB어그로체)를 바탕으로, 맨 끝 `Blocks brand layer (2026.12.27)` 블록에 블록 워드마크 히어로(`.h-top`/`.h-bottom`) · 로고 카드 · 아이콘 스테이지 · CSS 스니펫 스타일 추가
- `app.js` — 히어로 시퀀스, 스크롤 리빌, 타이포·토큰·스니펫 복사, 라운드 모프 미리보기, 스크롤 진행률·패럴랙스·내비 스크롤 스파이
- `fonts/` — `SBAggro-Bold.woff2` + `SB_Aggro_Font_license.pdf`(샌드박스 어그로체 라이선스 — 웹사이트 임베딩 허용, 무료 배포·판매 금지) + Pretendard 400/500/600/700 woff2 4종. 외부 CDN 없음
- `assets/` — `favicon.svg`(블루·옐로우 2×2 블록), `blocks-logo-wordmark.png`, `blocks-logo-square-1024.png`, `blocks-icon-glow.png`

## 생성 원본

- 로고 2종과 아이콘은 `downloads/blocks-logo-wordmark.png` · `downloads/blocks-logo-square-1024.png` · `downloads/blocks-icon-glow-512.png`에도 보관합니다.
- 글꼴: `SB_Aggro_B.ttf`(샌드박스 어그로체 Bold). 로고 PNG는 Pillow로 `#0000F6` 바탕에 `BLO` `#FECB02` · `CKS` `#FFFFFF` 2행, 하단 바 `#FECB02`로 렌더링했습니다.

## 접근성 · 반응형

- UI 이모지 0건, 모든 아이콘은 `stroke="currentColor"` · `stroke-width="1.75"` · 24px viewBox 선형 SVG.
- 640px 이하에서 내비 아이콘을 숨기고, 840px 이하에서 로고·아이콘·규칙 그리드를 1열로 접습니다.
- `prefers-reduced-motion: reduce`에서는 모든 모션을 끄고 콘텐츠를 즉시 표시합니다.
