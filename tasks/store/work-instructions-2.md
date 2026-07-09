# 지침: 상품 상세 화면 구현 (Work 단계 — 서브에이전트 2)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 온라인 스토어가 설계되어 있다. 공용 리소스(`store/products.js`, `store/cart.js`, `store/toast.js`, `store/store.css` 골격)는 이미 다른 서브에이전트(0)가 완성했다. 너는 **상품 상세 화면 하나만** 구현한다.

## 네가 만들 파일 (이것만 생성)
- `/Users/harry/Desktop/my-blog/store/product.html`

## 네가 수정할 파일 (append 전용)
- `/Users/harry/Desktop/my-blog/store/store.css` — 파일 맨 아래 구획 이후에 `.store-detail-*` 접두사 클래스만 추가한다. 다른 서브에이전트가 추가한 블록이나 0단계의 공용 상단부는 절대 수정하지 마라.

## 절대 건드리지 말 것
- `store/products.js`, `store/cart.js`, `store/toast.js` (0단계 산출물 — 함수만 호출, 수정 금지)
- `store/index.html`, `store/cart.html`, `store/checkout.html` (다른 서브에이전트들이 동시에 작업 중)
- `build.js`, `templates/layout.js`, `css/styles.css`, `js/theme.js`

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/store/spec.md` 전체, 특히 4번(상품 데이터 스키마), 7번(상품 상세 화면), 10번(toast), 12번(반응형) 항목.
2. `/Users/harry/Desktop/my-blog/store/products.js`, `/Users/harry/Desktop/my-blog/store/cart.js`, `/Users/harry/Desktop/my-blog/store/toast.js`, `/Users/harry/Desktop/my-blog/store/store.css` — 0단계가 실제로 노출한 함수 시그니처와 공용 CSS 클래스를 확인한다.
3. `/Users/harry/Desktop/my-blog/games/2048.html` — 헤더/푸터 마크업 뼈대 참고.

## 구현 요구사항

### store/product.html 구조
- `<!DOCTYPE html><html lang="ko">`, FOUC 방지 테마 초기화 인라인 스크립트, `<link rel="stylesheet" href="../css/styles.css">` → `<link rel="stylesheet" href="store.css">`.
- 헤더는 `work-instructions-1.md`에 명시된 것과 **완전히 동일한 마크업**을 복사해 사용해라(사이트 전체 일관성 유지):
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
- `<main class="store-main">` 안에 `<a class="store-back-link" href="index.html">&larr; 상품 목록으로</a>`.
- 상품 정보를 담을 컨테이너는 처음에 비어있거나 스켈레톤 상태로 두고(예: `<div id="product-detail"></div>`), JS가 로드 후 채운다. "상품을 찾을 수 없습니다" 상태를 위한 별도 컨테이너(`<div id="product-not-found" hidden>`)도 정적으로 마크업해둔다.
- 상세 레이아웃(JS가 채울 구조, HTML에 틀만 준비하거나 JS로 완전히 생성해도 무방 — 아래 예시 구조를 참고): 큰 이미지 + 상품명(`<h1>`) + 가격 + 설명 + 수량 스테퍼(`-` 버튼/숫자/`+` 버튼) + "장바구니 담기" 버튼(`.store-btn` 클래스 재사용).
- `<footer class="site-footer"><p>&copy; 2026</p></footer>`.
- 스크립트 순서: `../js/theme.js` → `products.js` → `cart.js` → `toast.js` → `</body>` 직전 인라인 `<script>`.

### 화면 전용 인라인 스크립트 로직
- `new URLSearchParams(location.search).get('id')`로 상품 id를 읽는다.
- `Products.getById(id)`로 상품을 조회. 없으면(`undefined`) `#product-detail`을 숨기고 `#product-not-found`를 보여준다(안내 문구 + `index.html`로 돌아가는 링크).
- 있으면 상품 정보를 DOM에 채운다(이미지 `src`/`alt`, 이름, 가격 `toLocaleString('ko-KR')`, 설명).
- 수량 스테퍼: 내부 상태 `qty = 1`. `-` 버튼 클릭 시 `qty = Math.max(1, qty - 1)`, `+` 버튼 클릭 시 `qty += 1`. 화면의 숫자 표시를 갱신.
- "장바구니 담기" 버튼 클릭 시 `Cart.addToCart(id, qty)` 호출 → `Cart.updateBadge()` 호출(헤더 배지 즉시 갱신) → `showToast('장바구니에 담았습니다')` 호출. **페이지 이동은 하지 않는다** (spec 7번 항목 — 현재 페이지에 머무름).
- 페이지 로드 시에도 `Cart.updateBadge()`를 한 번 호출해 헤더 배지를 최신 상태로 표시.

### store/store.css에 append할 스타일
- `.store-detail-layout`: `display: flex; flex-wrap: wrap; gap: ...` — 데스크톱 좌(이미지)/우(정보) 2단, `@media (max-width: 600px)`에서 세로 스택(spec 7번/12번 항목).
- `.store-detail-image`: `max-width: 32rem` 이상, `aspect-ratio: 1/1; object-fit: cover; border-radius: ...`.
- `.store-detail-title`(`2.5rem` 내외), `.store-detail-price`(`1.25rem` bold), `.store-detail-description`.
- `.store-qty-stepper`: `-`/`+` 버튼 + 숫자 표시, flex 정렬, 최소 44px 터치 영역(spec 12번 항목).
- `.store-not-found`: 중앙 정렬 안내 문구 스타일(0단계의 `.store-empty-state`를 재사용해도 되고, 별도로 `.store-detail-not-found`를 만들어도 된다 — 재사용 가능하면 재사용을 우선하되 이름은 겹치지 않게 확인).
- `@media (max-width: 600px)` 반응형 처리.

## 완료 조건
- `store/product.html`이 작성되어 있고, `store/store.css`에 `.store-detail-*` 클래스가 append되어 있다.
- 상품이 존재하는 경우/존재하지 않는 경우 두 상태 모두 코드상 분기 처리되어 있는지 스스로 검토해라.
- 완료 후 구현 요약을 간단히 보고해라.
