# 지침: 결제 화면 구현 (Work 단계 — 서브에이전트 4)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 온라인 스토어가 설계되어 있다. 공용 리소스(`store/products.js`, `store/cart.js`, `store/toast.js`, `store/store.css` 골격)는 이미 다른 서브에이전트(0)가 완성했다. 너는 **결제(시뮬레이션) 화면 하나만** 구현한다.

## 네가 만들 파일 (이것만 생성)
- `/Users/harry/Desktop/my-blog/store/checkout.html`

## 네가 수정할 파일 (append 전용)
- `/Users/harry/Desktop/my-blog/store/store.css` — 파일 맨 아래 구획 이후에 `.store-checkout-*` 접두사 클래스만 추가한다. 다른 서브에이전트가 추가한 블록이나 0단계의 공용 상단부는 절대 수정하지 마라.

## 절대 건드리지 말 것
- `store/products.js`, `store/cart.js`, `store/toast.js` (0단계 산출물 — 함수만 호출, 수정 금지)
- `store/index.html`, `store/product.html`, `store/cart.html` (다른 서브에이전트들이 동시에 작업 중)
- `build.js`, `templates/layout.js`, `css/styles.css`, `js/theme.js`

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/store/spec.md` 전체, 특히 5번(장바구니 API), 9번(결제 화면), 12번(반응형) 항목.
2. `/Users/harry/Desktop/my-blog/store/products.js`, `/Users/harry/Desktop/my-blog/store/cart.js`, `/Users/harry/Desktop/my-blog/store/store.css` — 0단계가 실제로 노출한 함수 시그니처와 공용 CSS 클래스를 확인한다.
3. `/Users/harry/Desktop/my-blog/games/2048.html` — 헤더/푸터 마크업 뼈대 참고.

## 구현 요구사항

### store/checkout.html 구조
- `<!DOCTYPE html><html lang="ko">`, FOUC 방지 테마 초기화 인라인 스크립트, `<link rel="stylesheet" href="../css/styles.css">` → `<link rel="stylesheet" href="store.css">`.
- 헤더는 `work-instructions-1.md`에 명시된 것과 **완전히 동일한 마크업**을 복사해 사용해라:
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
- `<main class="store-main">` 안에 `<a class="store-back-link" href="cart.html">&larr; 장바구니로</a>`, `<h1>결제</h1>`.
- **세 가지 상태를 코드로 분기 처리해야 한다** (spec 9번 항목):
  1. **장바구니가 비어있는 상태로 진입**: `<div id="checkout-empty" class="store-empty-state" hidden>`에 "장바구니가 비어있어 결제할 수 없습니다" 안내 + `cart.html`/`index.html`로 이동하는 링크. 이때 폼/요약은 숨긴다.
  2. **정상 결제 폼 상태**: `<div id="checkout-form-wrap">` 안에 배송/결제 폼(`<form id="checkout-form">`)과 주문 요약(`<div id="checkout-summary">`)을 좌우 2단(모바일은 세로 스택)으로 배치.
  3. **주문 완료 상태**: `<div id="checkout-complete" class="store-empty-state" hidden>`에 "주문이 완료되었습니다" 메시지 + 목록(`index.html`)으로 돌아가는 링크. 폼 제출 시 이 상태로 전환.
- **폼 필드** (`checkout-form` 내부, 전부 `required`): 이름(`text`), 주소(`text`), 전화번호(`tel`), 카드번호(`text`), 만료일(`text`, placeholder `MM/YY`), CVC(`text`). 각 `<label>` + `<input>` 쌍으로 구성.
- **주문 요약**: 장바구니 내역(상품명 × 수량)과 합계 금액을 읽기 전용으로 표시(`#checkout-summary-items`, `#checkout-summary-total`).
- 폼 제출 버튼: `<button type="submit" class="store-btn">주문하기</button>`.
- `<footer class="site-footer"><p>&copy; 2026</p></footer>`.
- 스크립트 순서: `../js/theme.js` → `products.js` → `cart.js` → `</body>` 직전 인라인 `<script>` (이 화면은 toast를 쓰지 않으므로 `toast.js`는 로드하지 않아도 된다 — YAGNI).

### 화면 전용 인라인 스크립트 로직
- `DOMContentLoaded`에서 `Cart.getCart()`로 장바구니를 읽는다.
  - 비어있으면 `#checkout-empty`만 보이고 `#checkout-form-wrap`은 숨김.
  - 비어있지 않으면 `#checkout-form-wrap`을 보이고, `Products.getById`로 각 항목을 조회해 주문 요약(`#checkout-summary-items`)을 렌더링하고 `Cart.getCartTotal()`로 합계(`#checkout-summary-total`)를 표시.
- `checkout-form`의 `submit` 이벤트에서 `event.preventDefault()`. HTML5 `required` 검증은 브라우저가 자동으로 처리하므로(폼이 유효하지 않으면 `submit` 이벤트 자체가 발생하지 않음) 별도의 커스텀 검증 로직은 작성하지 않는다.
- 제출 처리: `Cart.clearCart()` 호출 → `Cart.updateBadge()` 호출 → `#checkout-form-wrap`을 숨기고 `#checkout-complete`를 표시.
- 페이지 로드 시에도 `Cart.updateBadge()` 호출.

### store/store.css에 append할 스타일
- `.store-checkout-layout`: 데스크톱 좌(폼)/우(요약) 2단, `@media (max-width: 600px)`에서 세로 스택(요약을 폼 아래에 배치 — spec 12번 항목 권장사항).
- `.store-checkout-form`: `<label>`/`<input>` 세로 정렬, 넉넉한 `gap`, input은 `--color-bg-elevated` 배경 + `--color-border` 보더.
- `.store-checkout-summary`: 요약 박스 스타일(`--color-bg-elevated` 배경, 패딩).
- `@media (max-width: 600px)` 반응형 처리.

## 완료 조건
- `store/checkout.html`이 작성되어 있고, 세 가지 상태(빈 장바구니/폼/완료) 분기가 모두 코드로 구현되어 있다.
- `store/store.css`에 `.store-checkout-*` 클래스가 append되어 있다.
- 완료 후 구현 요약을 간단히 보고해라.
