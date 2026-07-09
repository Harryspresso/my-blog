# 지침: 스토어 공용 리소스 구현 (Work 단계 — 서브에이전트 0, 선행 작업)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 온라인 스토어 기능이 설계되어 있다. 이 기능은 4개 화면(목록/상세/장바구니/결제)으로 구성되며, 화면별 서브에이전트가 뒤이어 병렬로 작업할 예정이다. 너는 그 화면들이 공통으로 의존하는 **공용 리소스**를 먼저 만든다. 네 산출물이 이후 서브에이전트들의 계약(contract)이 되므로 정확하고 안정적으로 만들어야 한다.

## 네가 만들 파일 (이 파일들만 생성)
- `/Users/harry/Desktop/my-blog/store/products.js`
- `/Users/harry/Desktop/my-blog/store/cart.js`
- `/Users/harry/Desktop/my-blog/store/toast.js`
- `/Users/harry/Desktop/my-blog/store/store.css` (골격만 — 아래 "네가 만들 CSS 범위" 참고)

## 절대 건드리지 말 것
- `build.js`, `templates/layout.js` (다른 서브에이전트가 마지막 단계에서 담당)
- `css/styles.css`, `js/theme.js`
- `store/index.html`, `store/product.html`, `store/cart.html`, `store/checkout.html` (아직 존재하지 않음 — 뒤이어 다른 서브에이전트들이 각자 생성한다. 네가 먼저 만들지 마라)

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/store/spec.md` 전체, 특히 2번(디자인 방향), 4번(상품 데이터), 5번(장바구니 상태 관리), 10번(toast), 11번(다크모드 변수) 항목.
2. `/Users/harry/Desktop/my-blog/games/2048.html`, `/Users/harry/Desktop/my-blog/games/2048.css` — 헤더/푸터 마크업 패턴, CSS 변수 재사용 패턴 참고.
3. `/Users/harry/Desktop/my-blog/css/styles.css` — 재사용할 CSS 커스텀 프로퍼티 전체 확인.

## 구현 요구사항

### store/products.js
- `<script>` 태그로 로드되는 전역 스크립트(모듈 시스템 없음, IIFE 불필요 — 전역에 `PRODUCTS` 배열과 헬퍼 함수를 그대로 노출해도 된다. 단 변수명 충돌 방지를 위해 `window.Products = { all, getById }` 형태의 네임스페이스 객체로 노출할 것을 권장).
- spec.md 4번 항목의 상품 10개 데이터(id/name/price/category/image/description)를 그대로 배열로 옮긴다. `description`은 상품명에 맞춰 1~2문장으로 자연스럽게 작성한다(spec에서 문구까지 고정하지 않았으므로 네 재량).
- 제공 함수: `Products.getAll()` (전체 배열 반환), `Products.getById(id)` (해당 id 상품 객체 또는 `undefined`).

### store/cart.js
- spec.md 5번 항목의 API를 정확히 구현: `Cart.getCart()`, `Cart.saveCart(items)`, `Cart.addToCart(id, qty)`, `Cart.updateQty(id, qty)`, `Cart.removeFromCart(id)`, `Cart.getCartTotal()`, `Cart.clearCart()`. `window.Cart` 네임스페이스 객체로 노출.
- localStorage 키: `store_cart`. 저장 형식: `[{ id, qty }]`. `getCart()`는 파싱 실패/키 없음 시 빈 배열 반환(try/catch).
- `getCartTotal()`은 `Products.getById`로 각 항목의 가격을 조회해 `price * qty` 합산 (products.js가 먼저 로드되어 있어야 하므로, HTML에서 `products.js` → `cart.js` 순서로 로드된다는 전제하에 작성).
- **장바구니 배지 자동 갱신**: `cart.js`는 `DOMContentLoaded` 시점에 `document.getElementById('store-cart-count')`가 존재하면(헤더의 장바구니 카운트 배지), 현재 장바구니의 총 수량(모든 항목의 qty 합)을 계산해 텍스트로 표시하고, 0개면 `hidden` 속성을 부여해 숨긴다. 이 로직을 `cart.js` 자체에 내장해, 각 화면 서브에이전트가 배지 갱신 코드를 따로 작성하지 않아도 되게 한다. (단, `addToCart`/`updateQty`/`removeFromCart`처럼 장바구니를 변경하는 함수 호출 후에는 각 화면의 코드가 자체적으로 화면을 다시 그리면서 배지도 갱신해야 한다 — 이를 위해 `Cart.updateBadge()` 함수도 별도로 노출해서 각 화면이 상태 변경 후 호출할 수 있게 한다.)

### store/toast.js
- spec.md 10번 항목대로 구현. `DOMContentLoaded` 시 `document.body`에 `<div id="store-toast" class="store-toast" role="status" hidden></div>`를 동적 삽입.
- 전역에 `showToast(message)` 함수 하나 노출 (네임스페이스 없이 최상위 전역 함수로 — spec에 명시된 이름 그대로 사용).
- 2초(2000ms) 표시 후 자동으로 사라짐. 연속 호출 시 기존 타이머 초기화.
- 등장/사라짐 애니메이션은 CSS 트랜지션(`store.css`의 `.store-toast`/`.is-visible` 클래스)으로 처리하고, `toast.js`는 클래스 토글과 `hidden` 속성 제어만 담당.

### store/store.css — 이번 단계에서 만들 범위 (골격만, 화면별 클래스는 만들지 않는다)
아래 항목만 작성한다. 화면별 클래스(`.store-grid`, `.store-detail-*`, `.store-cart-*`, `.store-checkout-*` 등)는 이후 화면별 서브에이전트가 각자 이 파일 맨 아래에 **append**할 것이므로 너는 만들지 않는다. 파일 상단에 섹션 주석으로 구획을 나눠 이후 append가 깔끔하게 들어갈 수 있게 해라.

1. **헤더 오버라이드**: 기존 `.site-header`는 네온 보더(`border-bottom` + `box-shadow`가 `--color-accent`로 글로우)를 쓴다. `.store-header`(`.site-header.store-header`로 특정) 선택자로 오버라이드해 `border-bottom: 1px solid var(--color-border)`만 남기고 글로우(box-shadow, text-shadow)는 제거한다. spec 2번 항목의 절제 원칙 참고.
2. **스토어 내비게이션**: 헤더 안에 아래 마크업이 들어갈 것을 전제로 스타일을 짠다(마크업 자체는 각 화면 서브에이전트가 자기 HTML에 동일하게 복사해 넣는다 — 네가 HTML을 만들지는 않지만 아래 구조에 맞는 CSS 셀렉터를 준비해라):
   ```html
   <header class="site-header store-header">
   <a class="site-title" href="../index.html">// My Blog</a>
   <nav class="store-nav">
     <a class="store-nav-link" href="index.html">상품</a>
     <a class="store-nav-link store-cart-link" href="cart.html">장바구니<span id="store-cart-count" class="store-cart-count" hidden>0</span></a>
     <button id="theme-toggle" type="button" aria-label="다크 모드 전환">&#9680;</button>
   </nav>
   </header>
   ```
   `.store-nav`(flex, gap), `.store-nav-link`(글로우 없는 절제된 hover), `.store-cart-count`(작은 원형 배지, `--color-accent` 배경 + `--color-bg` 텍스트, `border-radius: 999px`)를 정의.
3. **공용 컨테이너**: `.store-main`(max-width, 중앙 정렬, 넉넉한 좌우 패딩 — spec 2번 항목의 여백 원칙), `.store-back-link`(기존 `.back-link`와 유사하되 스토어 톤).
4. **공용 버튼**: `.store-btn`(주요 액션 버튼 공통 스타일 — "장바구니 담기", "결제하기", "주문하기" 등에서 재사용. 배경 `--color-accent`, 텍스트 `--color-bg`, `border-radius`, 글로우 없는 서브틀 hover(`opacity`/`translateY`만)). 화면별 서브에이전트는 이 클래스를 그대로 갖다 쓰기만 하면 된다.
5. **빈 상태 안내**: `.store-empty-state`(장바구니 화면 등에서 재사용할 수 있는 중앙 정렬 안내 문구 + 링크 스타일).
6. **toast**: `.store-toast`, `.store-toast.is-visible` — spec 10번 항목의 디자인/애니메이션 그대로 구현 (하단 중앙 고정, 페이드+슬라이드 트랜지션 0.2s, `--color-bg-elevated` 배경 + `--color-border` 보더 + 은은한 그림자).
7. `@media (max-width: 600px)` 반응형은 위 공용 요소들(내비게이션 줄바꿈, 버튼 크기, toast 폭)에 대해서만 처리. 화면별 반응형은 각 서브에이전트가 append한다.
8. 파일 맨 아래에 다음과 같은 구획 주석을 남겨 이후 append 위치를 명확히 해라:
   ```css
   /* ==== 화면별 스타일: 아래에 각 화면 서브에이전트가 append ==== */
   ```

## 완료 조건
- 4개 파일이 모두 작성되어 있다.
- `node --check store/products.js`, `node --check store/cart.js`, `node --check store/toast.js`로 문법 오류가 없는지 확인한다(브라우저 전역 스크립트라도 Node 문법 체크로 기본적인 syntax error는 잡을 수 있다).
- 완료 후, 노출한 함수 시그니처 전체 목록(예: `Products.getAll()`, `Cart.addToCart(id, qty)` 등)과 `store.css`에 정의한 공용 클래스 이름 목록을 보고해라. 이후 화면별 서브에이전트들이 이 보고 내용을 계약으로 사용한다.
