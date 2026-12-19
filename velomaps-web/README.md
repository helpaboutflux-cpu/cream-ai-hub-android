# Velo Maps (web)

VeloMusic과 한 세트인 무료 지도·내비게이션. 설치·로그인 없이 브라우저에서 바로 쓰고, 데이터는 기본적으로 이 기기에 저장됩니다. 같은 웹 빌드를 안드로이드 앱(`VeloMaps-v1.0.0.apk`)의 WebView가 그대로 불러옵니다.

라이브: https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomaps-web/

## 기능

- **지도**: 카카오맵(기본) · OpenFreeMap 벡터(라이트/다크/위성/지형), 이동·확대·회전·피치, 현위치 추적, Velo 보라 선택 핀
- **Velo UI**: 탭할 때만 1회 움직이는 선형 SVG 애니메이션 아이콘, 모핑 검색창, Water Flow / Arrow Slide 모션 버튼, Velo 스위치, Sliding Tabs, Pretendard 400·500·600·700 볼드 중심
- **검색**: Photon · Nominatim · 카카오 장소 검색, 최근 검색·추천 검색어·카테고리 제안 박스, 로딩 인디케이터, 카테고리 칩 9종
- **검색 결과**: 정렬(관련도·가까운 순·이름순) Sliding Tabs, 카테고리 필터, 썸네일(스켈레톤 → Mapillary 사진), 카테고리 칩·거리·영업 표시, 빠른 길찾기/저장 — 지도 핀과 양방향 선택 연동
- **내 장소**: 집·회사/학교·맛집·가볼 곳·기타, 메모, 수정·삭제, 원탭 집으로/회사로, JSON 내보내기
- **길찾기**: 자동차·도보 실제 경로(OSRM/FOSSGIS), **대중교통 경로 계산**(주변 역·정류장 + 도보 거리 + 환승 추정, 시간·환승 횟수·구간 타임라인), TAGO 실시간 버스 도착 훅(앱에서는 네이티브 프록시로 키 없이 CORS 없이 호출)
- **내비게이션**: 실시간 GPS 추적, 이동 방향 회전 + 52° 3D 시점, 플로팅 HUD, 한국어 음성 안내(`ko-KR`, 앱에서는 Android TTS 브리지 우선), 시뮬레이션 주행, **대중교통 단계별 안내**
- **나우바 · 라이브 활동 브리지**: `window.VeloMapsNav.update()`, `stop()`, `pinBus()`, `stopBusPin()`, `speak()`, `updateWidget()`, `fetchTago(endpoint, params)` — Android 앱의 `VeloMapsNative`로 전달되고, 웹 단독에서는 조용히 무시
- **버스 나우바 고정**: 정류장/버스 상세에서 노선을 고정하면 20초마다 도착 정보를 밀어 나우바(또는 상단 배너)에 표시. TAGO 키가 없으면 모의 미리보기
- **사진**: Mapillary 다중 사진 가로 스와이프 갤러리(카운터·도트·스켈레톤), 없을 때 OSM 미니 지도 폴백
- **도구**: 거리 재기, 지도 날씨 배지(Open-Meteo), 최근 검색·최근 길찾기 기록, 지도 탭 역지오코딩
- **다크모드**: 시스템 연동 + 라이트·다크·시스템 슬라이딩 탭, 다크 지도 타일/카카오 필터, 상태바·나우바·위젯 다크 대응
- **LK 계정**: VeloMusic과 같은 Soft Hub Supabase 계정으로 장소·최근 검색·경로를 기기 간 동기화(선택)

## 구조

```
index.html            화면 셸 + SEO/PWA 메타
css/app.css           디자인 토큰·레이아웃·Velo UI 레이어·모션
js/util.js            공용 헬퍼
js/icons.js           인라인 SVG 아이콘 + 탭 1회 모션 프리셋
js/velo-ui.js         Velo UI 컴포넌트 + Android 브리지(window.VeloMapsNav)
js/store.js           localStorage 상태(장소·최근·경로·설정)
js/sync.js            LK 계정(Soft Hub Supabase) 동기화
js/geo.js             검색·주변·경로·대중교통 경로·날씨·TAGO 훅
js/photo.js           Mapillary 다중 사진 / 미니 지도
js/map-osm.js         MapLibre GL 엔진 (기본)
js/engine-kakao.js    카카오맵 어댑터 (기본 엔진)
js/app.js             뷰·상호작용·내비게이션·대중교통·나우바 브리지
sw.js                 앱 셸 캐시 (velomaps-v13)
```

## 안드로이드 앱

- 프로젝트: `/workspace/work/velomaps-android` (`com.lkgroup.velomaps`, `1.0.0` / `versionCode 1`)
- APK: `/workspace/downloads/VeloMaps-v1.0.0.apk` (Velo Store `velo-store/apk/VeloMaps-v1.0.0.apk`)
- 위치 권한·WebView 지오로케이션 자동 허용, 한국어 TTS, 뒤로가기·인셋·외부 링크/전화/공유, 다크모드 상태바
- 삼성 나우바(One UI Live Updates): 길안내(`Notification.ProgressStyle`·promoted ongoing·shortCriticalText 반영)와 버스 도착 고정
- 홈 화면 위젯: Velo Maps 브랜드 · 집/회사/현위치 · 실시간 요약 · 새로고침 (라이트/다크)
- TAGO 키는 빌드 환경변수 `DATA_GO_KR_KEY`에서 BuildConfig로만 주입되며 저장소에 커밋되지 않습니다.

## 참고

- 지도 데이터 © OpenStreetMap contributors, 스타일 © OpenFreeMap/OpenMapTiles.
- 검색 Photon/Nominatim, 경로 FOSSGIS OSRM, 날씨 Open-Meteo — 모두 키가 필요 없습니다.
- API 키(카카오·Foursquare·Mapillary)는 이 기기(localStorage)에만 저장되고 LK 계정으로 업로드되지 않습니다.
