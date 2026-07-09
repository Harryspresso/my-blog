# 온라인 스토어 — Review 결과

## 1. 요약

`spec.md`에 정의된 온라인 스토어 4개 화면(목록/상세/장바구니/결제) 및 공용 리소스(`products.js`/`cart.js`/`toast.js`/`store.css`), `build.js`/`templates/layout.js` 통합이 모두 구현되어 있고, `node build.js` 빌드와 Claude Preview 브라우저 실측 테스트를 거쳐 **critical 이슈 없음**을 확인했다. 배포 가능한 상태로 판단한다.

메인 세션이 이번 Review 착수 전 브라우저 테스트 중 발견해 이미 수정한 critical 버그 3건이 있으며(아래 2절), 그 수정 코드에 부작용이 없는지도 이번 Review에서 코드 레벨로 재검토했다.

## 2. 발견 및 수정된 이슈 (메인 세션이 사전에 수정 완료 — 참고 기록)

이번 Review 세션이 새로 발견한 것이 아니라, Review 착수 시점에 이미 완료되어 있던 수정 내역이다. 아래는 그 내용을 review.md에 반영하기 위한 기록이다.

### 2-1. [critical, 수정 완료] `store/index.html` 상대 경로가 clean-url 리다이렉트로 깨짐
- **증상**: `serve` 정적 서버가 `/store/index.html` 요청을 `/store`(트레일링 슬래시 없음)로 리다이렉트하면서, `store.css`/`products.js`/`cart.js`/`toast.js`/`../css/styles.css`/`../js/theme.js` 등 상대 경로 리소스와 `index.html`/`cart.html` 등 내비게이션 링크가 전부 엉뚱한 위치로 resolve됨.
- **수정**: `store/index.html`의 모든 리소스 링크·헤더 내비게이션·상품 카드 링크를 루트 상대 경로(`/css/styles.css`, `/store/store.css`, `/store/index.html`, `/store/cart.html`, `/store/product.html?id=...`)로 전환. `product.html`/`cart.html`/`checkout.html`은 파일명이 `index.html`이 아니므로 이 리다이렉트 대상이 아니라 상대 경로 그대로 유지(정상 동작 확인).
- **파일**: `store/index.html:15-16,20,22-23,88`

### 2-2. [critical, 수정 완료] `serve`의 clean-url 리다이렉트가 쿼리 스트링을 삭제
- **증상**: `/store/product.html?id=p01` 같은 URL을 `serve`가 clean-url로 리다이렉트할 때 `Location` 헤더에서 `?id=p01` 쿼리가 통째로 사라져(curl로 실측 확인) 상품 상세 페이지가 항상 "상품을 찾을 수 없습니다"로 깨짐.
- **수정**: 프로젝트 루트에 `serve.json`(`{"cleanUrls": false}`)을 신규 생성하고, `build.js`가 이를 `dist/serve.json`으로 복사하도록 수정(`build.js:14,79-81`).
- **재검증(이번 세션)**: `curl -sI "http://localhost:5173/store/product.html?id=p01"` → `HTTP/1.1 200 OK` (리다이렉트 없이 즉시 서빙, 쿼리 보존) 확인.

### 2-3. [critical, 수정 완료] `store.css`의 `[hidden]` 속성이 `display: flex` author 스타일에 밀려 무시됨
- **증상**: `.store-empty-state`, `.store-cart-list`, `.store-checkout-layout` 등이 `display: flex`를 명시 지정하는데, author 스타일이 UA 스타일시트의 `[hidden] { display: none }`보다 우선순위가 높아 JS가 `element.hidden = true`를 설정해도 실제로는 계속 보임. 장바구니에 상품이 있는데도 "장바구니가 비어있습니다" 문구가 동시에 표시되는 버그로 실측.
- **수정**: `store/store.css:77-79`에 `[hidden] { display: none !important; }` 규칙 추가.
- **부작용 재검토(이번 세션)**: `hidden` 속성이 붙은 모든 요소(`store-cart-count`, `product-detail`, `product-not-found`, `cart-empty`, `checkout-empty`, `checkout-form-wrap`, `checkout-complete`, `store-toast`)를 전수 검색한 결과, `hidden`이면서 동시에 다른 `display` 값을 유지하고 싶은 요소는 코드베이스에 없음. `!important`로 인한 부작용 없음 확인.

## 3. spec 대비 구현 충족 여부 체크리스트

| 항목 | 상태 | 비고 |
|---|---|---|
| 상품 목록 — 카테고리 필터 5개(전체/전자기기/액세서리/의류/기타) | 충족 | 실측: 전자기기 클릭 시 정확히 4개로 필터링 |
| 상품 목록 — 가격순 정렬(기본/낮은/높은) | 충족 | 실측: 낮은순 `179,000→259,000→329,000→1,590,000`, 높은순 역순 정확 |
| 상품 목록 — 그리드 반응형(4→2→1열) | 충족 | `store.css:476-554`, 모바일 뷰 실측 완료(사전 검증) |
| 상품 상세 — id 쿼리파싱, 없거나 미존재 시 안내 | 충족 | 실측: `?id=doesnotexist` → "상품을 찾을 수 없습니다"만 표시, detail 영역 `display:none` |
| 상품 상세 — 수량 스테퍼 최소 1 클램프 | 충족 | 실측: qty=1에서 `-` 2회 클릭해도 계속 1 |
| 상품 상세 — 담기 + toast, 현재 페이지 유지 | 충족 | 실측: 클릭 즉시 toast 표시(스크린샷 확인), 페이지 이동 없음, 헤더 배지 갱신 |
| 장바구니 — 수량 변경/개별 삭제/합계 재계산 | 충족 | 실측: 2품목(987,000+89,000=1,076,000원) 상태에서 1건 삭제 → 987,000원으로 정확히 재계산 |
| 장바구니 — 빈 상태 UI | 충족 | 실측: 마지막 항목 삭제 시 목록 대신 "장바구니가 비어있습니다" 단독 표시로 전환 |
| 결제 — 폼 6필드 + required 최소검증 | 충족 | `checkout.html:39-63`, 이름/주소/전화/카드번호/만료일/CVC 전부 `required` |
| 결제 — 주문 요약 표시 | 충족 | 사전 검증(주문 완료 흐름 전체 테스트 완료) |
| 결제 — 제출 시 완료 상태 전환(같은 페이지) | 충족 | 사전 검증 완료 |
| 결제 — 빈 장바구니 직접 진입 시 안내만 표시 | 충족 | 실측(이번 세션): `checkout.html` 직접 진입 시 `checkout-empty`만 `display:flex`, `checkout-form-wrap`은 `display:none` |
| localStorage 지속성(새로고침) | 충족 | 실측: `Cart.addToCart('p01',2)` 후 `location.reload()` → `store_cart` 유지, 배지 "2" 정상 |
| 다크모드 토글, 글로우 절제 | 충족 | 사전 검증(헤더 글로우 없이 색상만 전환) |
| 상품 10개, 카테고리 4개, Unsplash 이미지 | 충족 | `products.js` 10개 전부 스키마 일치, 목록 화면 스크린샷에서 10개 이미지 정상 로드 확인 |
| build.js — `copyDirFlat` 일반화, games/store 공용 적용 | 충족 | `build.js:19-26,79-81` |
| build.js — `serve.json` → `dist/` 복사 | 충족 | `node build.js` 후 `dist/serve.json` 존재, 내용 `{"cleanUrls":false}` 일치 |
| templates/layout.js — 인덱스 스토어 카드 링크 | 충족 | `templates/layout.js:85`, `post-card`/`post-card-title` 클래스 재사용, 문구 "온라인 스토어 둘러보기 →" 일치 |
| 검색기능/회원가입/실결제/쿠폰 등 명시적 제외 기능 | 충족 | 코드 전체에서 해당 기능 없음 확인 |

## 4. 이번 세션이 직접 수행한 테스트 (지침의 "네가 할 일" 항목)

모두 Claude Preview(`npx serve dist`, `blog` 서버, `http://localhost:5173`)로 실제 브라우저 조작/DOM 상태 확인을 통해 검증했다.

1. **카테고리 필터 클릭**: "전자기기" 클릭 → `#store-grid .store-card` 개수 4개로 정확히 필터링됨.
2. **가격순 정렬**: `<select>` 값 변경(`change` 이벤트) → 낮은가격순/높은가격순 모두 정확히 정렬된 순서로 렌더링됨.
3. **수량 스테퍼 클램프**: 상품 상세(p03, 스마트워치)에서 qty=1 상태로 `-` 버튼 2회 클릭 → `#qty-value` 계속 "1" 유지, 0 이하로 내려가지 않음.
4. **toast 표시/소멸**: "장바구니 담기" 클릭 → 스크린샷으로 화면 하단 중앙에 "장바구니에 담았습니다" 텍스트 노출 확인 → 3초 대기 후 `#store-toast`가 `hidden=true`, `display:none`으로 자동 복귀 확인(스펙 요구 2초 자동 소멸에 부합).
5. **장바구니 개별 삭제 + 재계산**: p03(qty=3, 987,000원) + p05(qty=1, 89,000원) = 합계 1,076,000원 상태에서 p05만 삭제 → 해당 행만 제거되고 합계가 987,000원으로 정확히 재계산됨.
6. **마지막 항목 삭제 시 빈 상태 전환**: p03을 스테퍼로 3→2→1→0(자동 제거)까지 감소 → 장바구니가 완전히 비워지자 목록 대신 "장바구니가 비어있습니다" 안내가 단독으로 표시되고 헤더 배지도 사라짐(2-3번 수정이 정상 작동함을 재확인).
7. **빈 장바구니로 checkout 직접 진입**: `location.href = '/store/checkout.html'` (장바구니 빈 상태) → `#checkout-empty`는 `display:flex`로 표시, `#checkout-form-wrap`은 `display:none`으로 완전히 숨겨짐. "장바구니가 비어있어 결제할 수 없습니다" 안내와 이동 링크만 노출됨.
8. **존재하지 않는 상품 id**: `/store/product.html?id=doesnotexist` 접근 → `#product-detail`은 `display:none`, `#product-not-found`는 `display:flex`로 "상품을 찾을 수 없습니다." 단독 표시.
9. **새로고침 후 localStorage 지속성**: `Cart.addToCart('p01', 2)` 실행 후 `location.reload()` → 리로드 후에도 `localStorage.getItem('store_cart')`가 `[{"id":"p01","qty":2}]`로 유지, 헤더 배지도 "2"로 정상 렌더링.

## 5. 정적 분석 결과

- **스크립트 로드 순서**: `index.html`/`product.html`/`checkout.html`은 `theme.js`(defer) → `products.js` → `cart.js` → (필요 시)`toast.js` → 인라인 스크립트 순서로 일관됨. `cart.html`만 `theme.js`에 `defer` 속성이 빠져 있음(아래 6-1 참고, 실질 동작에는 영향 없어 nit로 분류).
- **CSS 선택자 충돌**: `store.css` 전체 클래스 선택자(`.store-grid`/`.store-detail-*`/`.store-cart-*`/`.store-checkout-*` 등)를 전수 검사한 결과 중복 정의나 화면 간 충돌 없음. 접두사 네이밍 컨벤션이 spec 15번 항목의 병렬 작업 지침대로 잘 지켜짐.
- **CLAUDE.md 원칙 준수**: 프레임워크/번들러 없이 vanilla JS + 정적 HTML로만 구현됨. `store/products.js`가 정적 배열, `store/cart.js`가 localStorage 직접 조작, 빌드 스크립트 없이 `copyDirFlat`로 flat 복사만 수행 — YAGNI 원칙에 부합. 검색/위시리스트/쿠폰/회원가입 등 spec에서 명시적으로 제외한 기능은 실제로 어디에도 구현되어 있지 않음.
- **product/cart/checkout.html의 상대 경로 안전성**: 이 3개 파일을 가리키는 링크를 코드베이스 전체에서 검색한 결과, 외부(다른 디렉토리)에서 이들을 절대경로로 참조하는 곳은 없음(`templates/layout.js`는 `store/index.html`만 참조). 3개 파일 간 상호 링크(`product.html`→`cart.html`, `cart.html`→`checkout.html` 등)도 전부 같은 디렉토리 내 상대경로이며, 파일명이 `index.html`이 아니므로 clean-url 리다이렉트 대상이 되지 않는다. `curl -I`로 `product.html?id=p01` 직접 접근 시 리다이렉트 없이 200 즉시 응답하는 것도 확인함. 직접 북마크 진입 시나리오도 문제없다.

## 6. 새로 발견된 이슈

### 6-1. [nit] `store/cart.html`의 `theme.js` 스크립트 태그에 `defer` 속성 누락
- **위치**: `store/cart.html:49` — `<script src="../js/theme.js"></script>` (다른 3개 파일은 `<script src=".../theme.js" defer></script>`).
- **영향**: `theme.js`는 내부적으로 `DOMContentLoaded` 리스너만 등록하고 스크립트 태그가 `<body>` 최하단에 위치하므로, `defer` 유무가 실제 동작에 차이를 주지 않는다(이미 body 파싱이 거의 끝난 시점에 실행됨). 기능 결함은 아니며 단순 일관성 문제.
- **권장**: 다음에 이 파일을 손댈 때 `defer` 추가해 4개 파일 스타일을 통일. 이번 Review에서는 수정하지 않음(사소한 이슈는 기록만 하라는 지침에 따름).

### 6-2. [nit] `store/cart.html`의 수량 `-` 버튼이 1에서 클릭 시 클램프 없이 바로 삭제됨
- **위치**: `store/cart.html:109-114` — `decreaseBtn`의 클릭 핸들러가 `item.qty - 1`을 그대로 `Cart.updateQty()`에 넘기고, `cart.js:56-60`의 `updateQty`는 `qty <= 0`이면 항목을 제거한다.
- **영향**: 상품 상세 페이지의 스테퍼(`product.html`)는 "최소 1로 클램프"가 명시 요구사항이지만, 장바구니 화면의 스테퍼는 spec 8번 항목상 명시적 클램프 요구가 없고 "0 이하면 제거"가 spec 5번 항목(`updateQty` 함수 계약)에 정의된 의도된 동작이다. 실측 결과 1에서 `-`를 누르면 확인 없이 즉시 해당 행이 삭제되는데, 이는 스펙 위반은 아니지만 오조작(실수로 삭제) 가능성이 있는 UX 디테일이다.
- **권장**: 향후 UX 개선 시 "삭제 확인" 또는 "1에서는 `-` 버튼 비활성화" 같은 보완을 고려할 수 있으나, spec에 명시된 범위를 벗어나므로(YAGNI) 이번 Review에서는 수정하지 않고 기록만 한다.

### 6-3. [minor] `store/cart.html`의 수량 입력 필드(`<input type="number">`)에 `max` 제한 없음
- **위치**: `store/cart.html:98` — `min="1"`만 지정되어 있고 상한선이 없다.
- **영향**: 사용자가 임의로 큰 숫자(예: 999999)를 입력해도 그대로 반영된다. spec 8번 항목에도 상한선 요구가 없으므로 스펙 위반은 아니다.
- **권장**: 실제 재고 관리가 없는 시뮬레이션 스토어이므로 현재 동작이 spec 범위 내에서 문제없음. 수정하지 않음.

## 7. 종합 결론

- **critical 이슈**: 신규 발견 없음. 메인 세션이 사전에 발견/수정한 3건(2절)은 전부 재검증 완료, 부작용 없음.
- **minor/nit 이슈**: 3건(6-1, 6-2, 6-3) — 전부 기능 결함이 아닌 일관성/UX 디테일 수준이며 spec 범위를 벗어나지 않는다. 수정하지 않고 기록만 함(지침 준수).
- **빌드 검증**: `node build.js` 정상 실행, `dist/store/`에 8개 파일(cart.html, cart.js, checkout.html, index.html, product.html, products.js, store.css, toast.js) + `dist/serve.json` 전부 생성 확인.
- **배포 가능 여부**: **배포 가능.** spec에 정의된 모든 기능이 구현되어 있고, 목록→상세→장바구니→결제 전체 흐름, 엣지 케이스(빈 장바구니, 존재하지 않는 상품 id, 새로고침 지속성)까지 실제 브라우저에서 정상 동작을 확인했다. 반드시 고쳐야 할 항목은 없다.
