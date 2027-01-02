# 꽃길런 (Petalpace) 웹판

걸은 길에 꽃이 피는 산책 정원이에요. 걷기와 슬로우 러닝용이에요. `index.html`을 열면 바로 돼요(HTTPS 주소에서만 위치를 쓸 수 있어요). 서버가 없고 기록은 기기 안에만 남아요.

- 화면 `js/app.js`, 산책 기록 `js/walk.js`, 저장 `js/store.js`, 지도 `js/map.js`, 순수 계산·그림·글 `js/core/`
- 시험: `node --test tools/test/rules.test.mjs`, `node tools/test/e2e.cjs /tmp/shots ko`
- 글 고치기: `tools/i18n/rows.js` → `python3 tools/i18n/build.py` · 약관: `tools/legal/` → `python3 tools/legal/build.py web .` · 스토어 글: `python3 tools/store.py`

가져다 쓴 것: [MapLibre GL JS](vendor/maplibre/LICENSE.txt)(BSD-3), [h3-js](vendor/h3/LICENSE.txt)(Apache-2.0), [고운돋움](fonts/GowunDodum-LICENSE.txt)(SIL OFL). 지도 © OpenFreeMap © OpenMapTiles, 데이터 © OpenStreetMap 기여자. 그림은 모두 이 판을 위해 코드로 그렸어요.
