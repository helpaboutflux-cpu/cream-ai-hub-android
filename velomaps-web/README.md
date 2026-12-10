# Velo Maps (web)

VeloMusic과 한 세트인 무료 웹 지도. 설치·로그인 없이 브라우저에서 바로 쓰고, 데이터는 기본적으로 이 기기에 저장됩니다.

라이브: https://helpaboutflux-cpu.github.io/cream-ai-hub-android/velomaps-web/

## 기능

- **지도**: OpenFreeMap 벡터 스타일(라이트 `bright` / 다크 / 위성 / 지형), 이동·확대·회전·피치, 현위치 추적
- **검색**: Photon · Nominatim 장소/주소 검색, 카테고리 칩 9종(카페·음식점·편의점·지하철역·주차장·병원/약국·은행/ATM·주유/충전·공원/산책)
- **내 장소**: 집·회사/학교·맛집·가볼 곳·기타, 메모, 수정·삭제, 원탭 집으로/회사로, JSON 내보내기
- **길찾기**: 자동차·도보 실제 경로(OSRM/FOSSGIS), 대중교통은 주변 역·정류장 + 카카오/네이버 연동
- **내비게이션**: 실시간 GPS 추적, 이동 방향 회전 + 52° 3D 시점, 플로팅 HUD, 한국어 음성 안내(`ko-KR`), 시뮬레이션 주행
- **도구**: 거리 재기, 지도 날씨 배지(Open-Meteo), 최근 검색·최근 길찾기 기록, 지도 탭 역지오코딩
- **사진**: Foursquare(키) → Mapillary(토큰) → OSM 미니 지도 프리뷰
- **카카오맵 전환**: 설정에 JavaScript 키를 넣으면 카카오 지도·장소 검색·역지오코딩으로 전환
- **LK 계정**: VeloMusic과 같은 Soft Hub Supabase 계정으로 장소·최근 검색·경로를 기기 간 동기화(선택)

## 구조

```
index.html            화면 셸 + SEO/PWA 메타
css/app.css           디자인 토큰·레이아웃·모션
js/util.js            공용 헬퍼
js/icons.js           인라인 SVG 아이콘
js/store.js           localStorage 상태(장소·최근·경로·설정)
js/sync.js            LK 계정(Soft Hub Supabase) 동기화
js/geo.js             검색·주변·경로·날씨 (키 없이 동작)
js/photo.js           Foursquare / Mapillary / 미니 지도
js/map-osm.js         MapLibre GL 엔진 (기본)
js/engine-kakao.js    카카오맵 어댑터 (선택)
js/app.js             뷰·상호작용·내비게이션
vendor/maplibre-gl.*  MapLibre GL JS 4.7.1
assets/               로고·앱 아이콘·OG 이미지
```

## 참고

- 지도 데이터 © OpenStreetMap contributors, 스타일 © OpenFreeMap/OpenMapTiles.
- 검색 Photon/Nominatim, 경로 FOSSGIS OSRM, 날씨 Open-Meteo — 모두 키가 필요 없습니다.
- API 키(카카오·Foursquare·Mapillary)는 이 기기(localStorage)에만 저장되고 LK 계정으로 업로드되지 않습니다.
