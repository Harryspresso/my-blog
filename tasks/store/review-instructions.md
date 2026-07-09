# 지침: 온라인 스토어 리뷰 (Review 단계)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 정의된 온라인 스토어 기능이 구현되었다. 구현된 파일:
- `store/index.html`, `store/product.html`, `store/cart.html`, `store/checkout.html`
- `store/store.css`, `store/products.js`, `store/cart.js`, `store/toast.js`
- `build.js` 수정 (games/store 공용 복사 헬퍼 `copyDirFlat` 추가, `serve.json`을 `dist/`로 복사하는 로직 추가)
- `templates/layout.js` 수정 (인덱스에 스토어 카드 링크 추가)
- 신규 `/Users/harry/Desktop/my-blog/serve.json` (`{"cleanUrls": false}`)

## 이미 완료된 사전 검증 및 수정 (참고만 하고 중복 실행 불필요)
메인 세션에서 브라우저(Claude Preview, `npx serve dist`)로 실제 흐름을 테스트하며 아래 **3가지 실제 버그를 발견해 이미 수정 완료**했다:

1. **`store/index.html`의 상대 경로 문제**: `serve` 정적 서버가 `/store/index.html` 요청을 `/store`(트레일링 슬래시 없이)로 리다이렉트하는데, 이때 `store.css`/`products.js`/`cart.js`/`toast.js`/`../css/styles.css`/`../js/theme.js` 같은 상대 경로와 `index.html`/`cart.html` 같은 내비게이션 링크가 전부 깨졌다(엉뚱한 위치로 resolve). **수정**: `store/index.html`의 모든 리소스 링크와 헤더 내비게이션 링크, 상품 카드 링크를 전부 루트 상대 경로(`/css/styles.css`, `/store/store.css`, `/store/index.html`, `/store/cart.html`, `/store/product.html?id=...` 등)로 변경했다. (다른 3개 화면 `product.html`/`cart.html`/`checkout.html`은 파일명이 `index.html`이 아니므로 이 리다이렉트 대상이 아니라 상대 경로 그대로 두었다 — 정상 동작 확인함.)
2. **`serve`의 clean-urls 리다이렉트가 쿼리 스트링을 삭제하는 문제**: `serve`가 `/store/product.html?id=p01` 같은 URL을 clean-url로 리다이렉트할 때 `Location` 헤더에서 `?id=p01` 쿼리 전체가 사라져(`curl`로 실측 확인) 상품 상세 페이지가 "상품을 찾을 수 없습니다"로 항상 깨졌다. **수정**: 프로젝트 루트에 `serve.json`(`{"cleanUrls": false}`)을 새로 만들고, `build.js`가 이를 `dist/serve.json`으로 복사하도록 수정했다. 이제 `.html` URL이 리다이렉트 없이 그대로 서빙되어 쿼리 스트링이 보존된다.
3. **`store.css`의 `[hidden]` 속성이 무시되는 문제**: `.store-empty-state`, `.store-cart-list`, `.store-checkout-layout` 등 여러 클래스가 `display: flex`를 명시적으로 지정하는데, 이게 UA 스타일시트의 `[hidden] { display: none }` 규칙보다 우선순위가 높아서(author style이 UA style을 항상 이김) 자바스크립트가 `element.hidden = true`를 설정해도 실제로는 계속 보였다. 실측 결과 장바구니에 상품이 있는데도 "장바구니가 비어있습니다" 문구가 동시에 표시되는 버그가 있었다. **수정**: `store/store.css` 상단(공용 컨테이너 섹션 바로 앞)에 `[hidden] { display: none !important; }` 규칙을 추가해 모든 화면에서 일괄 해결했다.

아래 항목들은 이미 브라우저로 실제 확인 완료했다(review.md의 "테스트 결과 요약"에 반영해도 됨):
- 상품 목록: 전체 10개 상품 정상 표시, 카테고리 필터/가격순 정렬 UI 존재 확인(클릭 상호작용까지는 아래에서 네가 직접 재확인).
- 상품 상세 → 장바구니 담기 → 헤더 배지 "1"로 갱신 확인.
- 장바구니 → 수량 증가(1→2) → 소계/합계 정확히 재계산(329,000원 → 658,000원) 확인.
- 결제 폼 전체 필드 입력 → 제출 → "주문이 완료되었습니다" 전환, 헤더 배지 사라짐(장바구니 비워짐) 확인.
- 장바구니 재방문 시 빈 상태("장바구니가 비어있습니다")만 단독으로 정상 표시(위 버그 수정 후) 확인.
- 다크모드 토글 → 헤더 글로우 없이 색상만 전환(시안 액센트로 톤 변경) 확인.
- 모바일 뷰(375x812)에서 상품 목록이 1열 그리드로, 필터 버튼이 줄바꿈되어 정상 표시 확인.

## 네가 할 일
1. `spec.md`와 구현 파일들(HTML 4개, store.css, products.js, cart.js, toast.js, build.js, templates/layout.js, serve.json)을 모두 읽고 spec 대비 구현 충족 여부를 코드 리뷰한다.
2. `node build.js`를 실행해 에러 없이 빌드되는지, `dist/store/`에 8개 파일 + `dist/serve.json`이 존재하는지 확인한다.
3. 브라우저(Claude Preview, `blog` launch 설정으로 `npx serve dist` 구동 — 이미 실행 중일 수 있으니 `preview_list`로 확인 후 필요시 `preview_start`)로 아래 항목을 **직접** 테스트한다(위에서 이미 확인한 항목은 중복 실행 불필요, 아래는 아직 확인 안 된 항목 위주):
   - 카테고리 필터 버튼 클릭 시 실제로 해당 카테고리만 필터링되는지(예: "전자기기" 클릭 시 4개만 남는지).
   - 가격순 정렬(낮은 가격순/높은 가격순) 선택 시 실제로 정렬되는지.
   - 상품 상세에서 수량 스테퍼(`+`/`-`)가 최소 1로 클램프되는지(1에서 `-` 눌러도 0 이하로 안 내려가는지).
   - 상품 상세에서 담기 버튼 클릭 시 toast("장바구니에 담았습니다")가 실제로 화면에 나타났다가 약 2초 후 사라지는지(스크린샷 또는 DOM 상태로 확인).
   - 장바구니에서 개별 삭제 버튼 클릭 시 해당 행만 제거되고 합계가 재계산되는지, 마지막 항목 삭제 시 빈 상태로 전환되는지.
   - 장바구니가 빈 상태에서 `checkout.html`에 직접 진입(URL로 이동)했을 때 "장바구니가 비어있어 결제할 수 없습니다" 안내만 뜨고 폼은 안 보이는지 (이것도 위 3번 버그와 같은 클래스의 문제였으므로 수정 후 재확인 필요).
   - 존재하지 않는 상품 id로 `product.html?id=doesnotexist` 접근 시 "상품을 찾을 수 없습니다" 상태만 표시되는지.
   - 브라우저 새로고침 후에도 장바구니가 유지되는지(localStorage 지속성).
   - 위에서 고친 3개 버그의 수정 코드(`store/index.html`의 절대경로들, `serve.json`, `store.css`의 `[hidden]` 규칙)가 다른 부작용을 일으키지 않는지 코드 레벨로 재검토(예: `[hidden] { display: none !important; }`가 혹시 앞으로 의도적으로 `hidden`과 다른 `display`를 동시에 쓰고 싶은 요소가 있었는지 — 현재 코드베이스에는 없는 것으로 보이나 확인).
4. 정적 분석으로 다음을 확인한다:
   - `store/*.html` 4개 파일의 스크립트 로드 순서(`theme.js` → `products.js` → `cart.js` → 필요시 `toast.js` → 인라인 스크립트)가 일관되는지.
   - `store.css`에 화면별 클래스(`.store-grid`/`.store-detail-*`/`.store-cart-*`/`.store-checkout-*`)가 서로 겹치거나 충돌하는 선택자가 없는지.
   - CLAUDE.md 원칙(프레임워크 없음, 번들러 없음, YAGNI, 요청하지 않은 기능 없음) 준수 여부.
   - `product.html`, `cart.html`, `checkout.html`이 여전히 상대 경로(`../css/styles.css`, `products.js` 등)를 쓰는데, 이게 실제로 문제없이 동작하는 이유(파일명이 `index.html`이 아니라서 clean-url 리다이렉트 대상이 아님)를 코드 검토로 재확인 — 혹시 이 페이지들도 다른 경로(직접 북마크, 다른 화면에서의 절대경로 링크 등)로 진입할 가능성이 있는지 점검.
5. 발견한 이슈를 심각도(critical/minor/nit)로 분류한다.
6. `/Users/harry/Desktop/my-blog/tasks/store/review.md`를 작성한다. 포함할 내용:
   - 테스트/빌드 결과 요약(위에 명시된 사전 검증 내용 포함, 메인 세션이 발견/수정한 3개 버그도 "발견 및 수정된 이슈"로 기록)
   - spec 대비 구현 충족 여부 체크리스트
   - 새로 발견된 이슈 목록(심각도 포함, 파일:라인 명시)
   - 종합 결론 (배포해도 되는지, 반드시 고쳐야 할 게 있는지)

## 주의
- 이 단계에서는 **버그 수정 코드를 최소한으로만** 한다 — 발견한 이슈 중 사소한 것(nit)은 review.md에 기록만 하고 고치지 마라. 하지만 **critical 이슈(기능이 아예 동작하지 않는 수준)를 발견하면 직접 수정해도 된다** — 이미 메인 세션이 3개의 critical 버그를 수정한 선례가 있다. 수정한 경우 review.md에 "발견 후 직접 수정함"으로 명시하고, 수정 후 `node build.js`와 브라우저 재검증을 다시 거쳐라.
- review.md 작성 후, 발견한 critical 이슈(및 네가 수정했다면 그 내용)를 간단히 요약해서 보고하라.
