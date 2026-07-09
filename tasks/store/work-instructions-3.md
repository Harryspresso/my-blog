# 지침: 장바구니 화면 구현 (Work 단계 — 서브에이전트 3)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 온라인 스토어가 설계되어 있다. 공용 리소스(`store/products.js`, `store/cart.js`, `store/toast.js`, `store/store.css` 골격)는 이미 다른 서브에이전트(0)가 완성했다. 너는 **장바구니 화면 하나만** 구현한다.

## 네가 만들 파일 (이것만 생성)
- `/Users/harry/Desktop/my-blog/store/cart.html`

## 네가 수정할 파일 (append 전용)
- `/Users/harry/Desktop/my-blog/store/store.css` — 파일 맨 아래 구획 이후에 `.store-cart-*` 접두사 클래스만 추가한다. 다른 서브에이전트가 추가한 블록이나 0단계의 공용 상단부는 절대 수정하지 마라.

## 절대 건드리지 말 것
- `store/products.js`, `store/cart.js`, `store/toast.js` (0단계 산출물 — 함수만 호출, 수정 금지)
- `store/index.html`, `store/product.html`, `store/checkout.html` (다른 서브에이전트들이 동시에 작업 중)
- `build.js`, `templates/layout.js`, `css/styles.css`, `js/theme.js`

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/store/spec.md` 전체, 특히 5번(장바구니 상태 관리 API), 8번(장바구니 화면), 12번(반응형) 항목.
2. `/Users/harry/Desktop/my-blog/store/products.js`, `/Users/harry/Desktop/my-blog/store/cart.js`, `/Users/harry/Desktop/my-blog/store/store.css` — 0단계가 실제로 노출한 함수 시그니처와 공용 CSS 클래스를 확인한다.
3. `/Users/harry/Desktop/my-blog/games/2048.html` — 헤더/푸터 마크업 뼈대 참고.

## 구현 요구사항

### store/cart.html 구조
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
- `<main class="store-main">` 안에 `<a class="store-back-link" href="index.html">&larr; 쇼핑 계속하기</a>`, `<h1>장바구니</h1>`.
- 장바구니 목록 컨테이너(`<div id="cart-items"></div>`), 합계 표시 영역(`<div class="store-cart-summary"><span>합계</span><span id="cart-total">0원</span></div>`), "결제하기" 버튼(`<a class="store-btn" id="checkout-btn" href="checkout.html">결제하기</a>`).
- 빈 장바구니 상태 컨테이너(`<div id="cart-empty" class="store-empty-state" hidden><p>장바구니가 비어있습니다</p><a href="index.html">쇼핑 계속하기</a></div>`).
- `<footer class="site-footer"><p>&copy; 2026</p></footer>`.
- 스크립트 순서: `../js/theme.js` → `products.js` → `cart.js` → `toast.js`(사용 안 해도 로드는 통일성 위해 포함해도 되고, 이 화면에서 toast를 쓰지 않는다면 생략해도 무방 — 사용하지 않으면 생략을 권장, YAGNI) → `</body>` 직전 인라인 `<script>`.

### 화면 전용 인라인 스크립트 로직
- `DOMContentLoaded`에서 `Cart.getCart()`로 장바구니 항목을 읽는다. 비어있으면 `#cart-items`/합계/결제 버튼 영역을 숨기고 `#cart-empty`를 보여준다.
- 비어있지 않으면 각 항목에 대해 `Products.getById(item.id)`로 상품 정보를 조회해 행(이미지, 이름, 단가, 수량 스테퍼, 소계, 삭제 버튼)을 렌더링하는 `render()` 함수를 만든다.
- 수량 스테퍼(`-`/`+` 또는 숫자 입력) 조작 시 `Cart.updateQty(id, newQty)` 호출 → `render()` 재호출(합계 재계산, 만약 0이 되면 그 항목이 사라지고 전체가 비면 빈 상태로 전환) → `Cart.updateBadge()` 호출.
- 삭제 버튼 클릭 시 `Cart.removeFromCart(id)` 호출 → `render()` 재호출 → `Cart.updateBadge()` 호출.
- 합계는 `Cart.getCartTotal()`로 계산해 `#cart-total`에 `toLocaleString('ko-KR')` + '원' 형식으로 표시.
- 페이지 로드 시에도 `Cart.updateBadge()` 호출.

### store/store.css에 append할 스타일
- `.store-cart-list`, `.store-cart-row`: 데스크톱 가로 정렬(이미지-이름-수량-소계-삭제), `@media (max-width: 600px)`에서 세로 스택 또는 줄바꿈(spec 8번/12번 항목).
- `.store-cart-summary`: 합계 영역 강조 스타일(`--color-bg-elevated` 배경, 넉넉한 패딩).
- `.store-cart-qty`: 수량 스테퍼 스타일(2번 서브에이전트의 `.store-qty-stepper`와 겹치지 않는 이름 사용 — 예를 들어 그대로 재사용하고 싶다면 `store/store.css`를 열어 이미 그 클래스가 있는지 먼저 확인하고 있으면 재사용, 없으면 새로 만들어라. 실행 순서상 서브에이전트 2가 먼저 끝났을 수도, 나중에 끝날 수도 있으니 파일을 다시 읽어서 확인 후 판단해라).
- `.store-cart-remove-btn`: 삭제 버튼 스타일(절제된 텍스트 버튼 또는 아이콘 버튼).
- `@media (max-width: 600px)` 반응형 처리.

## 완료 조건
- `store/cart.html`이 작성되어 있고, `store/store.css`에 `.store-cart-*` 클래스가 append되어 있다.
- 빈 장바구니/비어있지 않은 장바구니 두 상태 모두 코드상 분기 처리되어 있는지 스스로 검토해라.
- 완료 후 구현 요약을 간단히 보고해라.
