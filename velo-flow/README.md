# Velo Flow — Velo Soft 공식 소개 · 디자인 언어 (v1.0)

`https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-flow/`

Velo Soft 공식 소개 페이지이자 디자인 언어 **Velo Flow**의 허브. VeloMusic · Velo Store · Velo Maps · Velo Developer Portal · Folio 제품군 소개와 업데이트 소식(`#news`)을 담는다. 이 페이지 자체가 Velo Flow 규칙의 교과서로 제작되었다.

## 파일

- `index.html` — 페이지 마크업 (섹션: 히어로 → 01 Water Flow 데모 → 02 Foundations → 03 9원칙 → 04 제품군 → 05 소식)
- `styles.css` — 모든 스타일. 디자인 토큰은 `:root`에 있음
- `app.js` — 히어로 시퀀스, 스크롤 리빌, 라운드 모핑, 복사 피드백, 스크롤 진행률·패럴랙스·스크롤스파이, Water Flow 데모 (공유 요소 FLIP 비행 + 패널 팽창)
- `fonts/` — Pretendard 400/500/600/700 woff2 4종 (외부 CDN 없음)
- `assets/` — 파비콘 SVG, Velo 제품 아이콘 4종

## 토큰

| 종류 | 값 |
| --- | --- |
| 글꼴 | Pretendard 400 · 500 · 600 · 700 |
| 큰 제목·핵심 카피·주 버튼 | 700 Bold, 제목 `letter-spacing: -0.02em` |
| 카드 제목·탭·칩·라벨·강조 문구 | 600 SemiBold |
| 일반 본문 기본 | 500 Medium |
| 보조 메타·수치 | 400 Regular (`tabular-nums`) 또는 500 |
| 포인트 컬러 | `#7C3AED` (Velo Purple) 단색 1종 |
| 컬러 블러 | 히어로 상단·모션 스테이지·배너에만 |
| 라운드 | Chip 6px → Button/Icon 10px → Card 18px → Banner 24px |
| 면 | Background `#FFFFFF` → Card `#F5F5F7` → Chip `#EEEEF2` + 1px 테두리 |
| Water Flow 곡선 | `cubic-bezier(0.208, 0, 0.043, 0.997)` · 400ms (360~420ms 이내 경쾌한 전환) |

## 페이지 모션

- **히어로 시퀀스**: 배지 → 제목 → 부제 → 설명 → 주 버튼 → 팩트 4개가 Water Flow 곡선으로 40ms 간격 순차 등장.
- **컬러 블러 유영**: 히어로 상단·스테이지·배너 블러 오브가 은은하게 숨 쉬듯 유영.
- **스크롤 리빌**: `IntersectionObserver`로 모든 섹션 헤더·타이포 행·스펙 카드·원칙 카드·생태계 카드·배너가 36ms 간격(stagger)으로 순차 진입.
- **라운드 모핑**: 라운드 토큰에 호버·포커스·클릭하면 미리보기 도형의 모서리와 크기가 400ms Water Flow 곡선으로 변형. 클릭하면 선택이 고정된다.
- **타이포·컬러 카드**: 행/칩 호버 시 하이라이트·스와치 모션, 클릭하면 규격·HEX를 클립보드에 복사하고 인라인 `복사됨` 피드백 표시(팝업 없음).
- **원칙·생태계 카드**: 호버/포커스 시 −6px 부상, 선 아이콘 모션, 링크 화살표 이동. 탭/키보드 포커스도 동일.
- **스크롤 연동**: 상단 2px 진행률 바, 히어로 블러 패럴랙스·내용 페이드, 내비 스크롤스파이.
- **`prefers-reduced-motion: reduce`**: 모든 모션을 끄고 즉시 전환하며 콘텐츠는 바로 보임.

## Water Flow 데모 동작

1. 앨범 카드(또는 미니 플레이어)를 누르면 커버가 타깃 자리로 FLIP 이동(위치·크기·모서리 보간), 패널 박스가 미니 바 높이에서 스테이지 전체로 팽창하고 배경 컬러 블러가 켜진다.
2. 펼친 상태에서 다른 앨범 카드를 누르면 새 커버가 같은 방식으로 날아와 교체된다.
3. 큰 커버·접기 버튼·`Esc`를 누르면 미니 플레이어로 접힌다.
4. `prefers-reduced-motion: reduce`에서는 이동을 생략하고 즉시 전환한다.

모든 전환은 400ms 기준(빠른 출발 + 깔끔한 감속의 Water Flow 곡선)이며, 앨범 교체는 360ms로 더 짧게 끝난다.

## 소식 (`#news`) 운영

- `#news` 섹션의 `ol.news-list` 맨 위에 새 `li.news-item`을 추가한다(최신이 위). 첫 항목에만 `is-latest` 클래스와 `span.news-tag` “최신”을 붙인다.
- 각 항목은 `time.news-date`(실제 배포 날짜, `YYYY.MM.DD`), `p.news-kicker`(제품 · 버전), `h3` 제목, 본문, `p.news-facts`(버전·용량·개수 등 실제 수치), 관련 링크 순으로 적는다.
- 오늘(2026.12.18) 초기 항목: VeloMusic v2.15.3, Velo Store v1.0.6, Velo Flow v1.0.
