# 지침: 상품 목록 화면 구현 (Work 단계 — 서브에이전트 1)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 온라인 스토어가 설계되어 있다. 공용 리소스(`store/products.js`, `store/cart.js`, `store/toast.js`, `store/store.css` 골격)는 이미 다른 서브에이전트(0)가 완성했다. 너는 **상품 목록 화면 하나만** 구현한다.

## 네가 만들 파일 (이것만 생성)
- `/Users/harry/Desktop/my-blog/store/index.html`

## 네가 수정할 파일 (append 전용)
- `/Users/harry/Desktop/my-blog/store/store.css` — 파일 맨 아래 `/* ==== 화면별 스타일 ... ==== */` 구획 이후에 **네 화면 전용 클래스만 추가**한다. 클래스명은 반드시 `.store-grid`, `.store-filter`, `.store-sort`, `.store-card` 등 이 화면에서만 쓰는 이름으로 짓고, 파일 상단(0단계가 만든 공용 부분)은 절대 수정하지 마라.

## 절대 건드리지 말 것
- `store/products.js`, `store/cart.js`, `store/toast.js` (0단계 산출물 — 함수만 호출, 수정 금지)
- `store/product.html`, `store/cart.html`, `store/checkout.html` (다른 서브에이전트들이 동시에 작업 중)
- `build.js`, `templates/layout.js`, `css/styles.css`, `js/theme.js`

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/store/spec.md` 전체, 특히 3번(파일 구조), 4번(상품 데이터 스키마), 6번(상품 목록 화면), 12번(반응형) 항목.
2. `/Users/harry/Desktop/my-blog/store/products.js`, `/Users/harry/Desktop/my-blog/store/cart.js`, `/Users/harry/Desktop/my-blog/store/store.css` — 0단계가 실제로 노출한 함수 시그니처와 공용 CSS 클래스를 확인한다 (spec에 적힌 것과 실제 구현이 다를 수 있으니 반드시 실제 파일을 읽어라).
3. `/Users/harry/Desktop/my-blog/games/2048.html` — 헤더/푸터 마크업 뼈대 참고.

## 구현 요구사항

### store/index.html 구조
- `<!DOCTYPE html><html lang="ko">`, FOUC 방지 테마 초기화 인라인 스크립트(2048.html과 동일하게 복사), `<link rel="stylesheet" href="../css/styles.css">` → `<link rel="stylesheet" href="store.css">`.
- 헤더는 아래 마크업을 **그대로** 사용(다른 화면들과 동일해야 하므로 임의 변경 금지):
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
- `<main class="store-main">` 안에 `<h1>온라인 스토어</h1>` 또는 유사 타이틀.
- 카테고리 필터: "전체 / 전자기기 / 액세서리 / 의류 / 기타" 버튼 5개(`.store-filter` 컨테이너 안에 `<button class="store-filter-btn" data-category="all|electronics|accessories|apparel|home">`).
- 정렬: `<select id="store-sort">` — "기본순"(value `default`) / "낮은 가격순"(`price-asc`) / "높은 가격순"(`price-desc`) 3개 옵션.
- 상품 그리드 컨테이너: `<div class="store-grid" id="store-grid"></div>` — 비워두고 JS로 렌더링.
- `<footer class="site-footer"><p>&copy; 2026</p></footer>`.
- 스크립트 로드 순서: `<script src="../js/theme.js" defer></script>` → `<script src="products.js" defer></script>` → `<script src="cart.js" defer></script>` → `<script src="toast.js" defer></script>` → 화면 전용 로직은 별도 파일을 만들지 말고 `</body>` 직전 인라인 `<script>` 블록에 작성(spec.md의 파일 구조 표에 화면별 JS 파일이 없으므로 인라인으로 처리).

### 화면 전용 인라인 스크립트 로직
- `DOMContentLoaded`에서 `Products.getAll()`로 전체 상품을 가져와 상태(`currentCategory = 'all'`, `currentSort = 'default'`)에 따라 필터링/정렬 후 `#store-grid`에 렌더링하는 `render()` 함수를 만든다.
- 각 상품 카드(`.store-card`)는 이미지(`<img src="{product.image}" alt="{product.name}">`), 상품명, 가격(천 단위 콤마 포맷 — `toLocaleString('ko-KR')` 활용)을 표시하고, 카드 전체 또는 이미지를 `<a href="product.html?id={id}">`로 감싸 상세 페이지로 이동하게 한다.
- 필터 버튼 클릭 시 `currentCategory` 갱신, `.is-active` 클래스로 현재 선택된 필터 표시, `render()` 재호출.
- 정렬 셀렉트 `change` 이벤트 시 `currentSort` 갱신 후 `render()` 재호출. 가격순 정렬은 필터링된 배열을 `.slice().sort(...)`로 처리(원본 배열 변형 금지).
- `Cart.updateBadge()`를 `DOMContentLoaded` 시점에 호출해 헤더 장바구니 배지를 갱신한다(이 페이지에서는 장바구니를 변경하지 않지만, 다른 화면에서 담고 돌아왔을 때 배지가 최신 상태로 보여야 하므로 페이지 로드 시 항상 호출).

### store/store.css에 append할 스타일
- `.store-grid`: `display: grid; grid-template-columns: repeat(auto-fill, minmax(...))` 또는 명시적 `repeat(4, 1fr)` + 미디어쿼리 단계 축소(spec 6번/12번 항목 — 데스크톱 3~4열 → 900px 2열 → 600px 1열), `gap`은 넉넉하게(spec 2번 여백 원칙).
- `.store-card`: 이미지 `aspect-ratio: 1/1; object-fit: cover;`, `border-radius`, `--color-bg-elevated` 배경, `--color-border` 1px 보더, hover 시 서브틀한 `transform: translateY(-2px)`만(글로우 금지).
- `.store-filter`, `.store-filter-btn`, `.store-filter-btn.is-active`: pill 형태 버튼, 활성 상태는 `--color-accent` 배경 + `--color-bg` 텍스트(글로우 없이 단색).
- `.store-sort`: 기본 select 스타일에 `--color-*` 변수 적용.
- `@media (max-width: 600px)`로 필터/정렬 줄바꿈, 그리드 1열 처리.

## 완료 조건
- `store/index.html`이 작성되어 있고, `store/store.css`에 이 화면 전용 클래스가 append되어 있다(0단계가 만든 상단부는 그대로 유지).
- `node --check`는 해당 없음(HTML/인라인 스크립트이므로), 대신 파일을 열어 스크립트 태그 순서와 함수 호출이 실제 `products.js`/`cart.js`에 정의된 이름과 일치하는지 다시 한번 확인해라.
- 완료 후 구현 요약을 간단히 보고해라.
