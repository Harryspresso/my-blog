# 온라인 스토어 — spec

## 1. 목표/범위

`my-blog`에 Apple Store 느낌의 미니멀한 온라인 스토어를 새 최상위 디렉토리 `store/`(=`games/`와 동급)로 추가한다. 서버/DB가 없는 정적 사이트이므로 실제 결제는 불가능하며, 프론트엔드에서 장바구니 담기 → 결제 폼 제출 → "주문 완료" 화면까지의 흐름을 시뮬레이션하는 범위로 한정한다.

**포함 기능:**
- 상품 목록 화면 — 카테고리 필터, 가격순 정렬(오름/내림차순)
- 상품 상세 화면 — 큰 이미지, 상품 정보, 수량 선택, "장바구니 담기" + toast 알림
- 장바구니 화면 — 수량 변경, 개별 삭제, 소계/합계, 빈 장바구니 상태
- 결제 화면 — 배송/결제 정보 입력 폼(최소 검증), 주문 요약, 제출 시 주문 완료 상태로 전환(장바구니 비움)
- 샘플 상품 10개, 카테고리 3~4개, 실제 존재하는 Unsplash 이미지 URL
- 여러 정적 페이지 간 장바구니 상태 공유(`localStorage`)
- 다크모드, 모바일 반응형(기존 사이트와 동일 수준)

**포함 여부를 판단해 결정한 항목:**
- **검색 기능: 포함하지 않는다.** 근거 — 요청 원문에 없고, 상품이 10개뿐이라 카테고리 필터 + 정렬만으로 탐색에 충분하다(YAGNI). 상품 수가 늘어나면 재검토.
- **수량 선택(상세 화면): 포함한다.** 근거 — 실제 커머스 UX의 최소 기대치이고 구현 비용이 낮다(숫자 입력 또는 +/- 스테퍼 하나).
- **폼 검증: 필수 입력 여부만 최소 체크한다(HTML5 `required` 속성 수준).** 근거 — 실제 결제 연동이 없는 시뮬레이션이므로 카드번호 포맷/체크섬 검증 같은 정교한 로직은 실익이 없다.

**명시적으로 제외하는 기능:**
- 실제 결제 연동/PG(토스페이먼츠, 아임포트 등), 실제 카드 검증
- 회원가입/로그인/계정, 주문 내역 조회
- 서버/DB, 재고 관리(품절 처리 등)
- 다중 통화/환율
- 검색 기능(위 근거 참고)
- 위시리스트, 리뷰/평점
- 쿠폰/할인 코드

## 2. 디자인 방향 — "Apple Store 느낌의 미니멀 디자인"의 구체적 번역

기존 사이트(`css/styles.css`)는 딥바이올렛/블랙 배경에 네온 글로우 액센트(`--color-accent` #00fff2 시안, `--color-accent-2` #ff2ec4 마젠타, `--color-accent-3` #39ff14 라임, `text-shadow: var(--glow-text)`)를 쓰는 사이버펑크/터미널 톤이다. 이는 블로그 글/게임 페이지에는 어울리지만 "Apple Store 미니멀"과는 정반대 방향이므로, 스토어에서는 **네온 글로우 효과를 의도적으로 걷어내고 톤을 절제한다**.

**가져가는 것 (일관성 유지용):**
- `--color-bg`, `--color-bg-elevated`, `--color-text`, `--color-text-secondary`, `--color-border`, `--font-sans`, `--font-mono` — 그대로 재사용. 다크모드 전환 시 스토어도 함께 톤이 바뀌어야 사이트 전체 일관성이 유지된다.
- `.site-header`, `#theme-toggle`, `.site-footer` 구조/클래스 — 그대로 재사용(레이아웃 뼈대 통일).

**절제하는 것 (스토어 전용 오버라이드):**
- `text-shadow: var(--glow-text)` — 상품명/가격/버튼에 적용하지 않는다. 미니멀 무드에 글로우는 노이즈가 된다.
- 헤더의 네온 보더(`border-bottom: 1px solid var(--color-accent); box-shadow: 0 1px 12px 0 var(--color-accent);`) — 스토어 페이지 내에서는 `store.css`로 오버라이드해 옅은 `--color-border` 1px 라인 정도로 낮춘다.
- `--color-accent-2`/`--color-accent-3`를 텍스트 강조색으로 남발하지 않는다. 포인트 컬러(장바구니 담기 버튼, 가격 강조, 배지 등)에 **`--color-accent` 하나만 절제해서 사용**하고, 그마저 글로우 없이 단색 배경/보더로만 쓴다.

**스토어 고유 디자인 규칙 (신규 CSS 변수는 최소화하고 대부분 레이아웃 규칙으로 표현):**
- 넉넉한 여백: 섹션 간 `padding`/`margin`을 기존 블로그 본문보다 1.5~2배 크게(예: 상품 카드 내부 패딩 2rem, 섹션 간 4~6rem).
- 큰 타이포그래피: 상품명 `1.5rem` 이상, 상세 페이지 타이틀 `2.5rem`, 가격은 `1.25rem` bold.
- 큰 상품 이미지: 목록 카드 이미지는 정사각형(`aspect-ratio: 1/1`), 상세 페이지는 더 크게(`max-width: 32rem` 이상).
- 서브틀한 hover/transition: `transform`/`opacity`만 `0.2s ease`로 미세하게(글로우 박스섀도우 대신 `opacity: 0.85` 또는 `translateY(-2px)` 정도).
- 라운드 코너: 기존 `border-radius: 10px`(post-card와 동일 톤) 유지해 통일감.
- 배경은 카드에 `--color-bg-elevated`, 보더는 옅게 `--color-border` 1px만 — 그림자/글로우 없이 보더만으로 구분.

이 규칙은 신규 클래스(`.store-*` 접두사)로 `store/store.css`에 작성하고, 기존 `css/styles.css`는 수정하지 않는다(변수만 재사용, 규칙은 신규 파일에 격리).

## 3. 정보 구조/파일 구조

| 경로 | 상태 | 역할 |
|---|---|---|
| `store/index.html` | 신규 | 상품 목록 화면 — 카테고리 필터, 가격순 정렬, 그리드 |
| `store/product.html` | 신규 | 상품 상세 화면 — URL 쿼리 파라미터 `?id=`로 상품 식별, 수량 선택, 장바구니 담기 + toast |
| `store/cart.html` | 신규 | 장바구니 화면 — 목록, 수량 변경, 삭제, 합계, 결제하기 버튼 |
| `store/checkout.html` | 신규 | 결제(시뮬레이션) 화면 — 배송/결제 폼, 주문 요약, 제출 시 주문 완료 상태 표시 |
| `store/store.css` | 신규 | 스토어 전용 스타일. `css/styles.css`의 `--color-*`/`--font-*` 변수 재사용, 2번 항목의 미니멀 규칙 구현 |
| `store/products.js` | 신규 | 샘플 상품 10개 데이터(정적 JS 배열, 4번 항목 참고) + 상품 조회 헬퍼 함수(`getProductById`, `getAllProducts` 등) |
| `store/cart.js` | 신규 | 장바구니 상태 관리 모듈(localStorage 읽기/쓰기, 담기/수량변경/삭제/합계 계산 함수) — 5번 항목 참고 |
| `store/toast.js` | 신규 | 공용 toast 알림 컴포넌트(9번 항목 참고) |
| `build.js` | 수정 | `store/` 디렉토리를 `dist/store/`로 복사하는 로직 추가 — 10번 항목 참고 |
| `templates/layout.js` | 수정 | `indexPage()`에 스토어로 가는 링크 카드 추가 — 11번 항목 참고 |

각 HTML 페이지는 pixel-editor/2048과 동일하게 `baseLayout`(Node 빌드 타임 렌더링)을 쓰지 않고, `.site-header`/`.site-footer`/`themeInitScript` 구조를 정적 HTML에 직접 작성한 완결된 파일로 만든다(빌드 스크립트 없이 그대로 `dist/`로 static copy). 이유는 pixel-editor spec 12번 항목과 동일한 논리: 정적 콘텐츠에 빌드타임 렌더링을 끌어올 필요가 없다.

각 페이지는 공통으로 `<link rel="stylesheet" href="../css/styles.css">` → `<link rel="stylesheet" href="store.css">` 순으로 로드하고, `<script src="../js/theme.js" defer></script>` → `products.js` → `cart.js` → (필요 시)`toast.js` → 페이지별 스크립트 순으로 로드한다.

## 4. 상품 데이터

**정적 JS 배열로 정의한다 (`store/products.js`).** JSON+fetch 방식도 가능하지만, 이 프로젝트는 `file://`로 직접 열어보는 사용(정적 파일 서빙 제약)도 배제할 수 없고, 상품 10개 규모에서는 별도 파일/네트워크 요청을 만드는 것보다 `<script>` 태그로 동기 로드되는 JS 배열이 더 단순하고 안전하다(2048/pixel-editor가 팔레트 등 정적 데이터를 JS 상수로 두는 기존 관례와도 일치).

**상품 필드 스키마:**

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | string | 고유 식별자(예: `"p01"`) |
| `name` | string | 상품명 |
| `price` | number | 가격(원, 정수) |
| `category` | string | 카테고리 키(`electronics` / `accessories` / `apparel` / `home`) |
| `image` | string | Unsplash 이미지 URL(완전한 URL, `?w=800&q=80` 쿼리 포함) |
| `description` | string | 상품 설명(1~2문장) |

**카테고리 4개:** 전자기기(`electronics`), 액세서리(`accessories`), 의류(`apparel`), 기타(`home`, 홈/리빙 소품).

**샘플 상품 10개** (Unsplash photo URL은 실제 존재 확인 완료 — `curl -I`로 HTTP 200 응답 검증):

| id | name | category | price | image |
|---|---|---|---|---|
| p01 | 노이즈 캔슬링 헤드폰 | electronics | 259000 | `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80` |
| p02 | 무선 이어버드 | electronics | 179000 | `https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=800&q=80` |
| p03 | 스마트워치 | electronics | 329000 | `https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80` |
| p04 | 미니멀 노트북 | electronics | 1590000 | `https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=800&q=80` |
| p05 | 미니멀 백팩 | accessories | 89000 | `https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80` |
| p06 | 클래식 선글라스 | accessories | 129000 | `https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&q=80` |
| p07 | 미니멀 손목시계 | accessories | 219000 | `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80` |
| p08 | 화이트 스니커즈 | apparel | 139000 | `https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800&q=80` |
| p09 | 미니멀 재킷 | apparel | 189000 | `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80` |
| p10 | 세라믹 머그컵 | home | 29000 | `https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=800&q=80` |

Work 단계 서브에이전트는 이 10개 항목의 필드값을 그대로 `store/products.js`의 배열 리터럴로 옮겨 적으면 된다. `description` 필드 문구는 Work 단계에서 상품명에 맞춰 자연스럽게 작성한다(spec에서 문구까지 고정하지 않음 — 표현의 자유도는 구현 단계에 위임).

## 5. 장바구니 상태 관리

**`localStorage`를 사용한다.** 여러 정적 HTML 페이지(목록/상세/장바구니/결제) 간 상태를 공유해야 하므로 서버 세션이나 페이지 간 직접 전달(쿼리 파라미터로 전체 장바구니를 넘기는 방식)은 부적합하다.

- **키 이름**: `store_cart`
- **저장 형식**: JSON 문자열로 직렬화된 배열. 각 원소는 `{ id: string, qty: number }` (상품 상세 전체를 중복 저장하지 않고 id + 수량만 저장 — 상품 상세는 `products.js`에서 항상 다시 조회).
  ```json
  [{ "id": "p01", "qty": 2 }, { "id": "p05", "qty": 1 }]
  ```
- **`store/cart.js` 제공 함수**:
  - `getCart()` — localStorage에서 읽어 파싱(파싱 실패/키 없음 시 빈 배열 반환).
  - `saveCart(items)` — JSON 직렬화 후 `localStorage.setItem`.
  - `addToCart(id, qty)` — 이미 담긴 상품이면 수량 합산, 없으면 새 항목 추가 후 저장.
  - `updateQty(id, qty)` — 특정 상품 수량 변경(0 이하면 제거) 후 저장.
  - `removeFromCart(id)` — 특정 상품 제거 후 저장.
  - `getCartTotal()` — `products.js`의 가격 정보와 조인해 합계 금액 계산.
  - `clearCart()` — 전체 비움(결제 완료 시 사용) 후 저장.
- **페이지 로드 시점**: 각 페이지의 스크립트는 `DOMContentLoaded`에서 `getCart()`를 호출해 현재 상태를 읽고 화면을 렌더링한다. 변경 동작(담기/수량변경/삭제) 직후 즉시 `saveCart()`로 반영하고 화면도 다시 렌더링한다(별도의 "저장" 버튼 없이 즉시 반영).
- **확인 포인트(Review 단계에서 체크)**:
  - 상품 상세에서 담은 후 장바구니 페이지로 이동해도 담은 내역이 남아있는지.
  - 브라우저 새로고침 후에도 장바구니가 유지되는지.
  - 같은 브라우저의 다른 탭에서 열어도(같은 origin이므로) 동일한 장바구니가 보이는지(탭 간 실시간 동기화까지는 요구하지 않음 — 페이지 재방문/새로고침 시 최신 상태만 보이면 충분, `storage` 이벤트 리스닝으로 실시간 동기화하는 것은 범위 밖).
  - 결제 완료 후 장바구니가 비워지고, 이후 장바구니 페이지 진입 시 빈 상태 UI가 뜨는지.

## 6. 상품 목록 화면 (`store/index.html`)

- **카테고리 필터**: 상단에 "전체 / 전자기기 / 액세서리 / 의류 / 기타" 필터 버튼(또는 탭) 5개. 클릭 시 해당 카테고리 상품만 그리드에 표시(클라이언트 사이드 필터링, `products.js` 배열을 `.filter()`).
- **가격순 정렬**: `<select>`로 "기본순 / 낮은 가격순 / 높은 가격순" 3개 옵션 제공. 선택 시 현재 필터링된 목록을 가격 기준 정렬해 다시 렌더링.
- **그리드 레이아웃**: `.post-grid`와 유사한 `display: grid; grid-template-columns: repeat(auto-fill, minmax(...))` 구조를 스토어 전용 클래스(`.store-grid`, `.store-card`)로 재정의(2번 항목의 미니멀 규칙 적용 — 큰 정사각 이미지 + 여백).
- 각 카드는 이미지, 상품명, 가격을 표시하고 클릭 시 `product.html?id={id}`로 이동.
- **반응형**: 데스크톱 3~4열 → 태블릿 2열 → 모바일 1열(`@media (max-width: 600px)`에서 1열로, 기존 `.post-grid` 반응형 패턴과 동일 원칙).

## 7. 상품 상세 화면 (`store/product.html`)

- URL 쿼리 파라미터 `?id=p01`로 상품을 식별한다(`new URLSearchParams(location.search).get('id')`). id가 없거나 존재하지 않는 상품이면 "상품을 찾을 수 없습니다" 안내 + 목록으로 돌아가는 링크를 표시.
- **레이아웃**: 큰 이미지(좌 또는 상단) + 상품명/가격/설명(우 또는 하단), 데스크톱에서는 2단 좌우 배치, 모바일에서는 세로 스택.
- **수량 선택**: 포함한다(근거는 1번 항목). `-` 버튼 / 숫자 표시 / `+` 버튼 형태의 스테퍼. 최소값 1로 클램프(0 이하로 못 내려가게).
- **"장바구니 담기" 버튼**: 클릭 시 `addToCart(id, 현재수량)` 호출 → toast 알림 표시(8번 항목 참고).
- **담은 후 이동 여부: 현재 페이지에 머무른다.** 근거 — Apple Store 등 실제 커머스 UX에서도 담기는 보통 현재 페이지에 머물며 가벼운 확인(토스트/미니 장바구니)만 주고, 페이지 강제 이동은 사용자가 계속 쇼핑하려는 흐름을 끊는다. 장바구니로 가고 싶으면 헤더의 장바구니 링크를 누르면 된다(8번 항목에서 toast 안에 "장바구니 보기" 링크를 둘지도 결정).

## 8. 장바구니 화면 (`store/cart.html`)

- **상품 목록**: 담긴 각 상품에 대해 이미지(작게), 상품명, 단가, 수량 컨트롤(+/- 스테퍼 또는 숫자 입력), 소계(단가 × 수량), 삭제 버튼(휴지통 아이콘 또는 "삭제" 텍스트).
- **수량 변경**: 스테퍼 클릭 시 `updateQty()` 호출 → 화면 즉시 갱신(소계/합계 재계산).
- **개별 삭제**: `removeFromCart()` 호출 → 화면에서 해당 행 제거, 합계 재계산.
- **합계**: 하단(또는 우측 고정 요약 박스)에 상품 합계 금액 표시. 배송비는 시뮬레이션 범위상 "무료" 또는 생략(별도 배송비 정책을 설계하지 않음 — YAGNI, 결제 화면에서도 동일하게 상품 합계 = 최종 결제 금액으로 취급).
- **빈 장바구니 상태 UI**: 장바구니가 비어있으면 상품 목록 대신 "장바구니가 비어있습니다" 안내 문구 + "쇼핑 계속하기"(목록으로 이동) 링크를 표시.
- **"결제하기" 버튼**: 장바구니가 비어있지 않을 때만 표시(또는 활성화), 클릭 시 `checkout.html`로 이동.

## 9. 결제 화면 (`store/checkout.html`)

- **배송지/결제 정보 입력 폼**: 이름, 주소, 전화번호, 카드번호(형식 검증 없이 텍스트 입력), 만료일, CVC — 총 6개 필드. 모두 `required` 속성만으로 최소 필수 입력 체크(HTML5 네이티브 폼 검증에 위임, 커스텀 정규식 검증은 만들지 않는다 — 1번 항목 근거 참고).
- **주문 요약**: 장바구니 내역(상품명 × 수량, 합계 금액)을 폼 옆(또는 위)에 읽기 전용으로 표시.
- **제출 시 동작(주문 완료 시뮬레이션)**: `<form>`의 `submit` 이벤트를 `preventDefault()`로 가로채 실제 네트워크 요청 없이, (1) `clearCart()` 호출로 장바구니 비움, (2) 폼/요약 영역을 숨기고 "주문이 완료되었습니다" 완료 메시지 + 목록으로 돌아가는 링크로 화면을 전환(별도 페이지 이동 없이 같은 페이지 안에서 상태 전환 — `hidden` 속성 토글). 실제 결제 연동이 없음을 화면 문구에도 명시하지 않는다(사용자에게는 자연스러운 주문완료 UX로 보여주고, 그 사실은 spec/코드 주석 수준에서만 남긴다).
- 장바구니가 비어있는 상태로 `checkout.html`에 직접 진입한 경우: 주문 요약이 비어있게 되므로, 이 경우 "장바구니가 비어있어 결제할 수 없습니다" 안내 후 장바구니/목록으로 이동하는 링크를 표시(폼 자체를 숨김).

## 10. toast 알림 컴포넌트 설계

**공용 JS/CSS로 설계한다 (`store/toast.js` + `store/store.css` 내 `.store-toast` 스타일).** 근거 — 최소 상품 상세에서 쓰이지만, 향후 장바구니 화면(예: 삭제 시 확인 토스트)에서도 재사용할 수 있어 페이지별로 중복 구현할 이유가 없다. 모든 스토어 페이지에서 `toast.js`를 공통 로드해 어디서든 `showToast(message)` 하나만 호출하면 되게 한다.

- **마크업**: 페이지 로드 시 `toast.js`가 `document.body`에 `<div id="store-toast" class="store-toast" role="status" hidden></div>` 엘리먼트를 동적으로 삽입(각 HTML 파일에 정적으로 미리 넣지 않아도 되게 해 통합을 단순화).
- **API**: `showToast(message)` 함수 하나만 전역에 노출. 호출 시:
  1. 텍스트 설정, `hidden` 제거, `.is-visible` 클래스 추가(트랜지션 트리거).
  2. 기존에 타이머가 걸려있으면 초기화(연속 클릭 시 타이머 리셋).
  3. **2초 후 자동으로 사라짐**(`.is-visible` 제거 → `transitionend` 이후 `hidden` 재적용, 또는 단순히 `setTimeout` 2200ms 후 `hidden` 처리).
- **디자인**: 화면 하단 중앙(모바일 포함 공통) 고정 위치(`position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);`), `--color-bg-elevated` 배경 + `--color-border` 1px 보더, 텍스트는 `--color-text`. 2번 항목의 절제 원칙에 따라 글로우 없이 `box-shadow: 0 4px 16px rgba(0,0,0,0.25)` 정도의 은은한 그림자만.
- **애니메이션**: 등장 시 아래에서 위로 살짝 슬라이드 + 페이드인(`opacity 0→1`, `transform: translateY(8px) → translateY(0)`, `transition: 0.2s ease`), 사라질 때 역방향.
- 상품 상세에서는 "장바구니에 담았습니다" 메시지로 호출. 필요시 메시지 안에 "보기" 같은 링크는 두지 않는다(단순 텍스트 알림으로 충분 — YAGNI, 장바구니 이동은 헤더 링크로 충분히 가능).

## 11. 다크모드 CSS 변수 재사용 방안

- **원칙**: 신규 색상 변수를 만들지 않고 기존 `--color-bg`, `--color-bg-elevated`, `--color-text`, `--color-text-secondary`, `--color-border`, `--color-accent`, `--font-sans`, `--font-mono`만 사용한다. `--color-accent-2`, `--color-accent-3`, `--glow-text`는 스토어에서 사용하지 않는다(2번 항목의 절제 원칙).
- 다크모드 토글은 기존 `#theme-toggle` + `js/theme.js`를 그대로 재사용(각 스토어 페이지의 헤더에 동일한 버튼 마크업을 넣고 동일한 스크립트를 로드). 스토어 페이지 전용 다크모드 로직은 필요 없다(캔버스처럼 JS 재렌더링이 필요한 요소가 없으므로 pixel-editor의 "테마 변경 시 재렌더링" 이슈가 이 기능에는 해당하지 않음 — 전부 CSS 변수 기반이라 `[data-theme]` 속성 변경만으로 자동 반영).
- 신규 변수가 필요해지는 경우(예: 카드 전용 미묘한 톤 조정)는 `store/store.css` 최상단에 `:root` 블록을 새로 만들지 않고, 기존 변수를 `calc()`나 `opacity`로 파생시키는 방식을 우선 검토한다(예: 옅은 보더는 `border-color: var(--color-border)`에 카드 배경만 다르게). 정말 불가피하면 `store/store.css` 안에 `--store-*` 접두사로 변수를 추가하되 `css/styles.css`는 건드리지 않는다.

## 12. 모바일 반응형 고려사항

- 상품 목록 그리드: 데스크톱 3~4열 → `@media (max-width: 900px)` 2열 → `@media (max-width: 600px)` 1열.
- 상품 상세: 데스크톱 좌(이미지)/우(정보) 2단 → 모바일에서 세로 스택(이미지 먼저, 그 아래 정보/버튼).
- 장바구니: 각 상품 행이 데스크톱에서는 가로 정렬(이미지-이름-수량-소계-삭제), 모바일에서는 세로 스택 또는 이미지+이름 한 줄 + 수량/소계/삭제 다음 줄로 줄바꿈.
- 결제 폼: 데스크톱에서 폼과 주문 요약이 좌우 2단, 모바일에서 세로 스택(주문 요약을 폼 위나 아래 중 하나로 고정 — 아래를 권장, 사용자가 먼저 입력 흐름에 집중하도록).
- toast: 위치는 모바일에서도 동일(하단 중앙 고정), 폭만 `max-width: calc(100vw - 2rem)`로 좁은 화면에서 잘리지 않게.
- 버튼/터치 타겟: 스테퍼(+/-) 버튼, 필터 버튼 등은 최소 `44px` 터치 영역 확보.
- 기존 프로젝트와 동일한 브레이크포인트(`@media (max-width: 600px)`)를 기준선으로 삼고, 그리드 단계 축소가 필요한 경우에만 `900px` 보조 브레이크포인트를 추가로 사용.

## 13. build.js 통합 방법

현재 `build.js`는 `games/` 전용 상수와 복사 블록이 하드코딩되어 있다:
```js
const GAMES_SRC_DIR = path.join(ROOT, 'games');
...
fs.mkdirSync(path.join(DIST_DIR, 'games'), { recursive: true });
...
if (fs.existsSync(GAMES_SRC_DIR)) {
  const gameFiles = fs.readdirSync(GAMES_SRC_DIR);
  for (const file of gameFiles) {
    fs.copyFileSync(path.join(GAMES_SRC_DIR, file), path.join(DIST_DIR, 'games', file));
  }
}
```

**결론: 기존 games 복사 로직을 "디렉토리 전체를 그대로 복사하는" 범용 헬퍼로 일반화하고, `games`와 `store` 양쪽에 동일하게 적용한다.** 근거 — `store/`도 `games/`와 동일하게 "여러 개의 정적 파일을 뒤섞임 없이 그대로 dist에 복사"하는 요구이므로, 별도 블록을 하나 더 복붙하기보다 함수로 뽑아 재사용하는 편이 코드 중복을 줄이고 향후 세 번째 디렉토리가 추가될 때도 대응하기 쉽다. 최소 수정안:

```js
const GAMES_SRC_DIR = path.join(ROOT, 'games');
const STORE_SRC_DIR = path.join(ROOT, 'store');

function copyDirFlat(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  const files = fs.readdirSync(srcDir);
  for (const file of files) {
    fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
  }
}

// main() 안에서:
copyDirFlat(GAMES_SRC_DIR, path.join(DIST_DIR, 'games'));
copyDirFlat(STORE_SRC_DIR, path.join(DIST_DIR, 'store'));
```

- 기존 `mkdirSync(... 'games' ...)` 선행 생성 라인과 games 복사 `if` 블록은 `copyDirFlat` 호출로 대체한다.
- `store/` 디렉토리에는 하위 폴더 없이 파일만 있으므로(3번 항목 파일 구조 참고) 얕은 복사로 충분하다(`games/`와 동일 가정 — 재귀 복사 로직은 필요 없음, 둘 다 flat 디렉토리).
- 이 수정은 **build.js를 다루는 전용 서브에이전트(또는 통합 서브에이전트)** 가 담당한다(13번 작업 분할 항목 참고).

## 14. templates/layout.js 통합 방법

`indexPage()` 함수의 `post-grid` 안, 기존 게임 카드들 바로 뒤에 스토어로 가는 카드를 하나 추가한다:

```js
<article class="post-card">
<a class="post-card-title" href="store/index.html">온라인 스토어 둘러보기 &rarr;</a>
</article>
```

- 위치: 2048/픽셀 에디터 카드 다음(맨 끝)에 배치.
- 기존 `post-card`/`post-card-title` 클래스를 그대로 재사용하므로 `css/styles.css`나 `indexPage` 함수의 다른 구조는 수정하지 않는다.
- 문구는 "온라인 스토어 둘러보기 →"로 확정(다른 카드들의 "OO 하기 →" 톤과 통일).

## 15. 작업 분할 제안 (Work 단계 서브에이전트 분배)

이 기능은 화면이 4개(목록/상세/장바구니/결제)이므로 `CLAUDE.md`의 "화면이 3개 이상이면 화면별로 서브에이전트를 나눈다" 규칙이 적용된다. 단, 화면들이 `products.js`/`cart.js`/`toast.js`/`store.css`라는 공용 리소스에 공통 의존하므로, **공용 리소스를 먼저 만드는 선행 서브에이전트 1개 + 화면별 서브에이전트 4개 + 통합 서브에이전트 1개**로 나눈다.

**0단계 (선행, 반드시 먼저 완료) — 서브에이전트 0: 공용 리소스**
- 담당 파일: `store/products.js`, `store/cart.js`, `store/toast.js`, `store/store.css`(공통 레이아웃 규칙 부분: 헤더 오버라이드, 토큰 재사용, `.store-toast`, 그리드/카드 등 화면 공용 클래스의 뼈대)
- 이 spec의 4번(상품 데이터), 5번(장바구니 상태 관리), 10번(toast 컴포넌트), 2번(디자인 토큰) 항목을 구현.
- **다른 서브에이전트들은 이 서브에이전트의 산출물(함수 시그니처: `getAllProducts()`, `getProductById(id)`, `addToCart(id, qty)`, `updateQty(id, qty)`, `removeFromCart(id)`, `getCart()`, `getCartTotal()`, `clearCart()`, `showToast(message)`, CSS 클래스명 목록)이 존재한다는 계약만 알면 병렬 작업이 가능**하므로, 이 spec 자체가 계약 문서 역할을 한다 — 실제로는 0단계 완료를 기다리지 않고 계약(함수 시그니처)만 맞춰 1~4단계를 동시에 시작해도 되나, `store.css`의 공용 클래스 네이밍 충돌을 피하기 위해 0단계가 `store.css`의 골격(변수/리셋/헤더/토스트/그리드 기초 클래스)을 먼저 커밋하고, 화면별 서브에이전트는 그 파일에 자기 화면 전용 클래스(`.store-product-detail-*`, `.store-cart-*`, `.store-checkout-*` 등 접두사로 구분)만 **append** 하는 방식으로 충돌을 최소화한다.

**1단계 (0단계 완료 후, 서로 병렬 가능) — 서브에이전트 1~4:**

1. **서브에이전트 1 — 상품 목록** (`store/index.html` 신규, `store/store.css`에 `.store-grid`/`.store-filter`/`.store-sort` 등 append)
   - 6번 항목(카테고리 필터, 정렬, 그리드, 반응형) 구현.
2. **서브에이전트 2 — 상품 상세** (`store/product.html` 신규, `store/store.css`에 `.store-detail-*` append)
   - 7번 항목(쿼리 파라미터 파싱, 수량 스테퍼, 담기 + toast 호출) 구현.
3. **서브에이전트 3 — 장바구니** (`store/cart.html` 신규, `store/store.css`에 `.store-cart-*` append)
   - 8번 항목(목록, 수량변경, 삭제, 합계, 빈 상태) 구현.
4. **서브에이전트 4 — 결제** (`store/checkout.html` 신규, `store/store.css`에 `.store-checkout-*` append)
   - 9번 항목(폼, 주문 요약, 제출 시 완료 상태 전환, 빈 장바구니 직접 진입 처리) 구현.

각 서브에이전트는 자신의 HTML 파일 하나만 신규 생성하고, `store/store.css`에는 **자기 접두사 클래스만 추가**(다른 서브에이전트의 기존 블록을 수정하지 않음)하도록 지침 파일에 명시해 병렬 작업 시 충돌을 방지한다. `store/products.js`/`cart.js`/`toast.js`는 0단계 산출물을 `<script src="...">`로 참조만 하고 수정하지 않는다.

**2단계 (1~4단계 완료 후) — 서브에이전트 5: 블로그 통합**
- 담당 파일: `build.js`, `templates/layout.js`
- 13번 항목(build.js 일반화 + store 복사 추가), 14번 항목(인덱스 카드 추가) 구현.
- `store/` 내부 파일에는 관여하지 않고 경로 계약(`store/index.html`이 존재한다는 것)만 참조. 0단계 완료 직후 병렬 시작도 가능하나(경로만 알면 되므로), 최종 `node build.js` 검증은 1~4단계 완료 후에 의미가 있으므로 순서상 마지막에 배치.

**Review 단계 체크리스트(참고용, review.md 작성 시 활용):**
- `node build.js` 실행 후 `dist/store/index.html`~`checkout.html`이 정상 생성되는지.
- 목록 → 상세 → 담기(toast 확인) → 장바구니(수량변경/삭제) → 결제(폼 제출 → 완료 상태) 전체 흐름이 끊기지 않고 동작하는지.
- 새로고침/페이지 재방문 후에도 장바구니가 유지되는지, 결제 완료 후 비워지는지.
- 다크모드 토글 시 스토어 페이지들도 톤이 자연스럽게 바뀌는지(네온 글로우 없이 절제된 톤 유지되는지).
- 모바일 뷰(375px 등)에서 4개 화면 모두 레이아웃이 깨지지 않는지.
- Unsplash 이미지 10개가 전부 실제로 로드되는지(깨진 이미지 없는지).
