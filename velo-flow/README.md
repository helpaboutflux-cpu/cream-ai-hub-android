# Velo Soft 공식 홈 — Velo Soft · Velo Flow (v2.0 복원 + 3트랙 개편)

`https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velo-flow/`

Velo Soft 공식 홈페이지. 첫 화면은 **Velo Soft** 브랜드 홈이고, **Velo Flow** 디자인 언어는 상단 탭의 전용 페이지로 분리되어 있다. URL(`velo-flow/`)은 기존 링크 호환을 위해 그대로 유지한다.

2026-12-27 3트랙 브랜드 개편: 12-25 리브랜딩(Klein Blue `#0000F6` · Golden Yellow `#FECB02` · SB어그로체)을 **취소**하고 원래의 **Velo Purple `#7C3AED` · Pretendard · Water Flow 400ms** 기조로 복원했다. 새 아이덴티티는 신설 브랜드 **Blocks**(`../blocks/`)로 이관했다. 브랜드 트랙은 **Velo Soft · Blocks · 화이트 랩스 (White Labs)** 3개이며, 별도 트랙이던 **Flow Soft는 폐지**했다.

## 페이지(뷰)와 해시 라우팅

| 탭 | 해시 | 뷰 | 내용 |
| --- | --- | --- | --- |
| 홈 | `#home` (기본) | `#view-home` | Velo Soft 히어로 · 비전(About) · 제품군 · Velo Flow 배너 · 브랜드 트랙 3종 · 최신 소식 하이라이트 |
| 제품 | `#products` | `#view-products` | 제품 6종 상세(VeloMusic · Velo Store · Velo Maps · Folio · Velo Developer Portal · Velo UI) + Soft Hub 배너 |
| Velo Flow | `#velo-flow` | `#view-velo-flow` | Water Flow 데모 · 4가지 기초 규격(타이포·컬러·라운드·면) · 9가지 UI 원칙 |
| 소식 | `#news` | `#view-news` | Velo Soft 업데이트 소식 10건(최신이 맨 위) |

- `app.js`의 라우터가 `hashchange`로 뷰를 전환한다. 나가는 뷰 `view-leaving` 180ms → 들어오는 뷰 `view-entering` → 400ms Water Flow 곡선으로 자리 잡는다. (`prefers-reduced-motion`에서는 즉시 전환)
- **하위 호환 해시**: `#ecosystem` → 제품, `#water-flow` · `#demo` → Velo Flow의 Water Flow 섹션, `#specs` · `#principles` → Velo Flow의 해당 섹션, `#top` → 홈. 딥링크로 들어오면 해당 뷰를 연 뒤 섹션 위치로 스크롤하고, 웹 폰트 교체 뒤 위치가 밀리면 `document.fonts.ready`에서 한 번 더 맞춘다.
- 뷰를 열 때 `prepareView`가 그리드 열에 맞춰 stagger를 다시 계산하고, 화면 안에 들어온 `[data-reveal]`을 바로 드러낸다(`offsetTop` 기준이라 전환 중 transform에 흔들리지 않음).

## 파일

- `index.html` — 페이지 마크업. `main` 안에 뷰 4개(`div.view`), 상단 `header.topnav`(홈 · 제품 · Velo Flow · 소식 · Velo UI), 푸터
- `styles.css` — 모든 스타일. 디자인 토큰은 `:root`, 뷰/페이지 헤드/제품/아이콘 레이어는 파일 끝 `Velo Soft official home` 블록, 맨 끝 `Brand tracks (2026.12.27)` 블록이 3트랙 카드 레이어
- `app.js` — 라우터(뷰 전환 · 해시 호환), 히어로 시퀀스, 스크롤 리빌, 라운드 모핑, 복사 피드백, 스크롤 진행률 · 히어로 패럴랙스, Water Flow 데모(FLIP 비행 + 패널 팽창)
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

## 아이콘 레이어

- UI 이모지는 쓰지 않는다(0건). 모든 아이콘은 `stroke="currentColor"`, `stroke-width="1.75"`, 24px viewBox의 **선형 SVG**(네비게이션·버튼 16~18px, 라벨·칩 14px, 아이콘 타일 20~24px).
- 배치 위치: 상단 탭 4개, 히어로 eyebrow·보조 버튼·팩트 4개, 홈 섹션 eyebrow 3개, About 카드 타일 3개, 브랜드 트랙 카드 3개, 제품 카드 칩·기능 배지(`.eco-feats`, 제품별 2~3개), Velo Flow 배너 eyebrow·화살표, 소식 카테고리 타일(`.news-icon`)·최신 태그, 제품 페이지 기능 배지 24개·칩 5개·포털 타일, Velo Flow 페이지 eyebrow 4개·데모 스펙 5줄·안내 문구·타이포 4행·스펙 카드 4개·원칙 카드 9개, 푸터 내부 링크.
- 아이콘 색은 기본 `--purple`/`--purple-deep`(보라 1색 규칙), 비활성 상태의 네비게이션 아이콘만 `opacity: .78`. 모바일 640px 이하에서는 네비게이션 아이콘을 숨겨 4개 탭이 390px에 들어간다.

## 브랜드 트랙 (2026.12.27)

- **Velo Soft** — 이 페이지. Velo Purple `#7C3AED` · Pretendard · Water Flow 400ms. 이름에 Velo가 붙은 서비스.
- **Blocks** — 신설 브랜드. Klein Blue `#0000F6` · Golden Yellow `#FECB02` · SB어그로체 Bold · 흰 배경 컬러 글로우 아이콘. 공식 홈: `../blocks/`.
- **화이트 랩스 (White Labs)** — 고정 브랜드 컬러·기조 없음. 1호작 `Haze`(Velo Store에서 보기).
- **Flow Soft** — 폐지. 페이지·브랜드 안내 어디에도 남기지 않는다.

## 페이지 모션

- **뷰 전환**: 나가는 뷰가 위로 12px · 180ms 페이드 아웃 → 새 뷰가 아래에서 26px · 400ms Water Flow 곡선으로 들어온다. 전환이 끝난 뒤 `prepareView`를 한 번 더 돌려 완전히 멈춘 위치에서 화면 안의 요소를 드러낸다.
- **히어로 시퀀스**: 배지 → 제목 → 부제 → 설명 → 주 버튼 → 팩트 4개가 Water Flow 곡선으로 40ms 간격 순차 등장.
- **컬러 블러 유영**: 히어로 상단·스테이지·배너 블러 오브가 은은하게 숨 쉬듯 유영.
- **스크롤 리빌**: `IntersectionObserver`로 모든 `[data-reveal]` 섹션 헤더·카드·배지가 36ms 간격(stagger)으로 순차 진입.
- **라운드 모핑**: 라운드 토큰에 호버·포커스·클릭하면 미리보기 도형의 모서리와 크기가 400ms Water Flow 곡선으로 변형.
- **타이포·컬러 카드**: 호버 시 하이라이트, 클릭하면 규격·HEX를 클립보드에 복사하고 인라인 `복사됨` 표시(팝업 없음).
- **스크롤 연동**: 상단 2px 진행률 바, 히어로 블러 패럴랙스·내용 페이드(홈 뷰에서만).
- **`prefers-reduced-motion: reduce`**: 모든 모션을 끄고 즉시 전환하며 콘텐츠는 바로 보임.

## Water Flow 데모 동작

1. 앨범 카드(또는 미니 플레이어)를 누르면 커버가 타깃 자리로 FLIP 이동(위치·크기·모서리 보간), 패널 박스가 미니 바 높이에서 스테이지 전체로 팽창하고 배경 컬러 블러가 켜진다.
2. 펼친 상태에서 다른 앨범 카드를 누르면 새 커버가 같은 방식으로 날아와 교체된다.
3. 큰 커버·접기 버튼·`Esc`를 누르면 미니 플레이어로 접힌다.
4. `prefers-reduced-motion: reduce`에서는 이동을 생략하고 즉시 전환한다.

## 소식 운영

- 소식은 홈의 하이라이트(`#home-news`, 최신 2건)와 소식 뷰(`#view-news`, 전체)에 둔다. 새 소식을 올릴 때는 두 `ol.news-list` 맨 위에 같은 내용의 `li.news-item`을 추가한다(최신이 위). 첫 항목에만 `is-latest` 클래스와 `span.news-tag` “최신”을 붙인다.
- 각 항목은 `div.news-meta`(카테고리 아이콘 타일 `span.news-icon` → `time.news-date` → `span.news-tag`), `p.news-kicker`(제품 · 버전), `h3` 제목, 본문, `p.news-facts`(실제 수치), 관련 링크 순으로 적는다.
- 현재(2026.12.27) 항목: **브랜드 3트랙 개편**(Velo Soft 복원 · Blocks 신설 · 화이트 랩스 · Flow Soft 폐지), Velo Maps v1.0.0(첫 안드로이드 앱 출시 · TAGO 실시간 버스 · 삼성 나우바 길안내), VeloMusic v2.15.4, Velo Store v1.0.10, Velo UI v1.0, Velo Store v1.0.7, VeloMusic v2.15.3, Velo Soft 홈 개편, Velo Store v1.0.6, Velo Flow v1.0.
