# Velo Flow — Velo Soft Design Language (v1.0)

`https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-flow/`

Velo Soft 공식 디자인 언어 **Velo Flow** 소개 페이지. 이 페이지 자체가 Velo Flow 규칙의 교과서로 제작되었다.

## 파일

- `index.html` — 페이지 마크업 (섹션: 히어로 → 01 Water Flow 데모 → 02 Foundations → 03 9원칙 → 04 생태계)
- `styles.css` — 모든 스타일. 디자인 토큰은 `:root`에 있음
- `app.js` — Water Flow 인터랙티브 데모 (공유 요소 FLIP 비행 + 패널 팽창)
- `fonts/` — Pretendard 400/500/600/700 woff2 4종 (외부 CDN 없음)
- `assets/` — 파비콘 SVG, Velo 제품 아이콘 4종

## 토큰

| 종류 | 값 |
| --- | --- |
| 글꼴 | Pretendard 400 · 500 · 600 · 700 |
| 큰 제목 | 700 Bold, `letter-spacing: -0.02em` |
| 섹션·카드 제목 | 600 SemiBold |
| 버튼·칩·탭 라벨 | 500 Medium |
| 본문·메타·수치 | 400 Regular + `font-variant-numeric: tabular-nums` |
| 포인트 컬러 | `#7C3AED` (Velo Purple) 단색 1종 |
| 컬러 블러 | 히어로 상단·모션 스테이지·배너에만 |
| 라운드 | Chip 6px → Button/Icon 10px → Card 18px → Banner 24px |
| 면 | Background `#FFFFFF` → Card `#F5F5F7` → Chip `#EEEEF2` + 1px 테두리 |
| Water Flow 곡선 | `cubic-bezier(0.208, 0, 0.043, 0.997)` · 640ms |

## Water Flow 데모 동작

1. 앨범 카드(또는 미니 플레이어)를 누르면 커버가 타깃 자리로 FLIP 이동(위치·크기·모서리 보간), 패널 박스가 미니 바 높이에서 스테이지 전체로 팽창하고 배경 컬러 블러가 켜진다.
2. 펼친 상태에서 다른 앨범 카드를 누르면 새 커버가 같은 방식으로 날아와 교체된다.
3. 큰 커버·접기 버튼·`Esc`를 누르면 미니 플레이어로 접힌다.
4. `prefers-reduced-motion: reduce`에서는 이동을 생략하고 즉시 전환한다.
