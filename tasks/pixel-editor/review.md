# 픽셀 아트 에디터 — review.md (Review 단계)

## 1. 테스트/빌드 결과 요약

### 1-1. 브라우저 동작 검증 (메인 세션에서 사전 완료, 아래 그대로 반영)
- 마우스 드래그로 도트가 정상적으로 찍힘 (`getImageData`로 실제 픽셀 값까지 확인).
- 팔레트 색상 선택 시 `.is-selected` 표시와 현재 색상 미리보기가 정상 갱신됨.
- 지우개 토글이 정상 동작함 (칠해진 셀이 정확히 투명해짐, 빨간 픽셀 수(`redCount`) 검증 포함).
- 전체 지우기(`confirm()` 확인 포함)가 정상 동작함 (그림만 지워지고 격자선은 남음).
- 다크모드 토글 시 격자선 색상(`--color-border` 재조회)이 즉시 갱신됨 (실제 픽셀 색상 값으로 확인).
- PNG 저장 버튼 클릭 시 `canvas.toBlob`이 실제로 호출되어 유효한 PNG blob(7105바이트)이 생성됨 확인 (다운로드 트리거까지의 실제 파일 저장은 자동화 환경 특성상 미검증).
- 모바일 뷰(375x812)에서 레이아웃이 세로 스택으로 정상 반응함.

### 1-2. 이번 리뷰에서 새로 수행한 검증
- `node build.js` 실행 결과: `Built 11 posts -> dist/`, 에러 없이 성공(exit 0).
- `dist/games/pixel-editor.html`, `.css`, `.js` 모두 생성 확인, 원본과 `diff` 결과 완전 동일(static copy 정상 동작).
- `dist/index.html`에 `<a class="post-card-title" href="games/pixel-editor.html">픽셀 아트 에디터 &rarr;</a>` 링크 존재 확인.
- 브라우저 재확인: 툴바 버튼(`지우개`/`전체 지우기`/`PNG로 저장`)의 실제 렌더링 스타일을 `preview_inspect`로 측정 — `font-family: Arial`, `background-color: rgb(107,107,107)`(브라우저 기본 버튼 색), `border-radius`/`padding` 미적용 확인. 스크린샷으로도 사이트의 네온 테마와 불일치하는 회색 기본 버튼임을 시각적으로 재확인 (아래 이슈 #1 참고).

## 2. spec 대비 구현 충족 여부 체크리스트

| spec 항목 | 상태 | 비고 |
|---|---|---|
| 3. canvas 기반 16x16 렌더링, 논리 배열이 source of truth | 충족 | `colors[16][16]`, `render()`가 배열을 순회해 매번 다시 그림 |
| 4. 마우스/터치 드로잉, `mousedown/move/up`(document), `touchstart/move/end`, `getCellFromPoint` 공통 함수 | 충족 | `document.addEventListener('mouseup', ...)`로 캔버스 밖 mouseup도 처리됨 |
| 5. 16색 고정 팔레트(HTML 정적 나열) + 커스텀 컬러피커 + 현재색 미리보기 + `.is-selected` | 충족 | HTML에 16개 스와치 정적 나열, `input` 이벤트로 즉시 반영 |
| 6. 지우개(토글, 팔레트와 상호배타) | 충족(단, 이슈 #2 참고) | `currentColor = null`, 팔레트/지우개 상호 배타 동작 확인 |
| 7. 전체 지우기 + `confirm()` | 충족 | |
| 8. PNG 저장 — 2-캔버스 구성, 격자선 제외, 투명 배경 유지, `toBlob`+객체 URL 다운로드 | 충족 | `onSaveClick`에서 임시 캔버스에 격자선 없이 재렌더링 후 인코딩 |
| 9. 다크모드 CSS 변수 재사용, 격자선 색 JS로 재조회 | 충족 | `readGridLineColor()` + `theme-toggle` 클릭 시 `setTimeout(...,0)`으로 재렌더링 |
| 10. 모바일 반응형, `touch-action: none`, `flex-wrap` | 충족 | `@media (max-width: 600px)` 존재, 실제 375px 뷰 확인 완료 |
| 11. build.js 무수정, `games/` 전체 복사 로직 재사용 | 충족 | `build.js` 실제로 손대지 않음, 복사 정상 동작 확인 |
| 12. `templates/layout.js`에 카드 링크 추가, `baseLayout` 미사용 | 충족 | 2048 카드 바로 다음에 배치됨 |

전반적으로 spec에 명시된 기능 요구사항은 모두 구현되어 있고 핵심 로직(좌표 변환, 드로잉, 저장)은 정확하다. 다만 아래 이슈 #1(CSS 통합 누락)은 반드시 고쳐야 하는 결함이다.

## 3. 발견된 이슈

### Critical

**#1. 툴바 버튼(`.game-restart-btn`)의 기본 스타일이 전혀 적용되지 않음 — 브라우저 기본 버튼으로 렌더링됨**
- 위치: `games/pixel-editor.html:15-16` (스타일시트 링크), `games/pixel-editor.css` 전체, `games/2048.css:98-108` (`.game-restart-btn` 정의)
- 원인: `.game-restart-btn`의 기본 스타일(폰트, 배경색 `--color-accent-2`, `border-radius: 999px`, `padding` 등)은 `games/2048.css:98`에만 정의되어 있다. `pixel-editor.html`은 `../css/styles.css`와 `pixel-editor.css`만 링크하고 `2048.css`는 링크하지 않는다. `pixel-editor.css`는 `.pixel-toolbar .game-restart-btn.is-selected`(31번 줄)와 모바일 브레이크포인트(149번 줄)에서 `.game-restart-btn`을 "이미 스타일이 잡혀 있다"는 전제로 오버라이드만 하고, 정작 기본 스타일 자체는 어디에도 새로 정의하지 않았다.
- 결과: 브라우저에서 실측한 결과 지우개/전체지우기/PNG저장 버튼 세 개 모두 `font-family: Arial`(브라우저 기본값), `background-color: rgb(107,107,107)`(OS 기본 버튼 회색), `border-radius`/커스텀 `padding` 미적용 상태로 렌더링된다. 스크린샷으로도 사이트 전체의 네온 테마(핑크/시안 글로우, `--font-mono`)와 명백히 어긋나는 회색 기본 버튼으로 보임을 확인했다.
- spec 12번 항목은 "기존 `post-card`/`post-card-title` 클래스를 그대로 재사용"만 언급했을 뿐, `.game-restart-btn`을 클래스명만 재사용하고 실제 스타일 정의는 가져오지 않는 이런 실수는 예견하지 못한 부분이다. spec 자체는 잘못이 없으나 구현이 스타일시트 의존성을 놓쳤다.
- 수정 방법 후보: (a) `pixel-editor.html`에 `<link rel="stylesheet" href="2048.css">` 추가, 또는 (b) `pixel-editor.css`에 `.game-restart-btn` 기본 스타일을 직접 정의(중복이지만 `pixel-editor.css`가 독립적으로 완결되어 원치 않는 2048 전용 스타일까지 딸려오는 것을 막을 수 있음), 또는 (c) 클래스명을 `pixel-editor.css` 전용 클래스(`pixel-btn` 등)로 바꾸고 스타일을 새로 정의. (b) 또는 (c)가 "게임별 도구는 자기 완결적"이라는 기존 프로젝트 관례(각 `games/*.css`가 자신의 페이지만 책임지는 구조)에 더 부합해 보인다.
- 심각도가 critical인 이유: 기능적으로는 버튼 클릭이 동작하지만, "다크모드/사이트 전체와 시각적 일관성 유지"라는 spec 12번 항목의 명시적 목표를 명백히 위반하며 배포 시 눈에 띄게 어색한 UI로 보인다.

### Minor

**#2. 지우개를 껐을 때 `currentColor`가 직전 팔레트 선택색이 아니라 커스텀 컬러피커 값으로 복귀함**
- 위치: `games/pixel-editor.js:178-189` (`onEraserClick`)
- 내용: 사용자가 팔레트에서 빨강을 선택 → 지우개 켬(`currentColor = null`, `clearPaletteSelection()`으로 `.is-selected` 제거) → 지우개 다시 끔 순서로 조작하면, `currentColor`가 빨강으로 돌아가지 않고 `customColorInput.value`(기본값 `#00fff2` 등 컬러피커에 남아있던 값)로 설정된다. 지우개를 켜는 시점에 팔레트 선택 상태(`.is-selected`)를 DOM에서 완전히 지워버려서, 정작 "이전에 어떤 색이 선택되어 있었는지"를 복원할 수 있는 상태 자체가 남아있지 않다.
- 영향: 사용자가 지우개를 껐을 때 이전에 쓰던 팔레트 색으로 돌아올 것이라 기대하기 쉬운데, 실제로는 화면에 표시된 컬러피커의 스와치 색(사용자가 만지지 않았다면 초기값 `#00fff2` 청록색)으로 조용히 바뀐다. 색상 미리보기(`#current-color-preview`)는 갱신되므로 "지금 무슨 색인지"는 확인 가능하지만, 왜 갑자기 색이 바뀌었는지에 대한 설명이 없어 다소 혼란스러울 수 있다.
- 심각도를 critical이 아닌 minor로 판단한 이유: 데이터 손실이나 크래시가 없고, 화면에 현재 색상이 즉시 반영되어 사용자가 다시 원하는 색을 고르면 그만인 가벼운 UX 이슈이기 때문. 다만 "지우개는 팔레트와 상호배타적으로 동작"이라는 spec 6번 항목의 취지(부드러운 토글 경험)에 비춰보면 개선 여지가 있다.
- 개선 방향 제안: 지우개를 켜기 전의 `currentColor`(및 선택되어 있던 스와치 엘리먼트 참조 또는 data-color 값)를 별도 변수에 저장해두었다가, 지우개를 끌 때 그 값으로 복원하는 방식이 직관적일 것이다.

### Nit

- 캔버스(`#pixel-canvas`) 자체에는 대체 텍스트나 키보드 조작 지원이 없다(마우스/터치 전용). spec 범위 밖이므로 critical/minor로 잡지 않음. 팔레트 스와치 버튼에는 이미 `aria-label`이 적용되어 있어 그 부분은 양호함.
- `customColorInput`의 초기값이 HTML에 `#00fff2`로 하드코딩되어 있는데(`games/pixel-editor.html:42`), 이는 현재 페이지가 로드된 시점의 다크/라이트 테마와 무관하게 고정된 값이다. 큰 문제는 아니지만 컬러피커 초기값 자체도 사용자가 그림에 쓸 "순수 색상값"이라는 spec 9번 항목의 논리를 그대로 따른 선택으로 보이며, 특별히 손댈 필요는 없다.

## 4. CLAUDE.md 원칙 준수 여부

- 프레임워크/번들러 없음: 준수. 순수 vanilla JS(IIFE), `<script defer>` 로드, `require`/`import` 없음 확인.
- YAGNI: 준수. undo/redo, 레이어, 도형 툴 등 spec에서 명시적으로 제외한 기능이 실제로 구현에도 없음.
- 요청하지 않은 기능 추가 없음: 준수. 지우개/전체지우기/커스텀 컬러 등은 모두 spec에서 근거를 들어 포함을 결정한 항목이고, 그 외 임의 기능 추가는 발견되지 않음.

## 4-1. 후속 조치 (리뷰 이후 적용된 수정)

이슈 #1(툴바 버튼 스타일 누락)과 이슈 #2(지우개 해제 시 색상 복귀 로직)를 모두 수정했다:

- **이슈 #1 수정**: `games/pixel-editor.css`의 `.pixel-toolbar` 섹션에 `.game-restart-btn`/`.game-restart-btn:hover` 기본 스타일을 직접 정의했다 (games/2048.css:98-113과 동일한 값, 리뷰가 제안한 (b)안 채택 — 각 games/*.css가 자기 완결적이도록 유지). `node build.js`로 재빌드 후 브라우저에서 `preview_inspect`로 실측: `font-family: ui-monospace...`, `background-color: rgb(255, 46, 196)`(`--color-accent-2`)로 정상 적용되고 pill 모양 버튼으로 렌더링됨을 확인했다.
- **이슈 #2 수정**: `games/pixel-editor.js`에 `colorBeforeEraser` 변수를 추가해 지우개를 켤 때 직전 `currentColor`를 저장하고, 지우개를 끌 때 그 값으로 복원 + 해당 값과 일치하는 팔레트 스와치가 있으면 `.is-selected`도 함께 복원하도록 `onEraserClick`을 수정했다. 브라우저에서 빨강 선택 → 지우개 on → 지우개 off 시나리오를 재현해 `currentColor`가 빨강으로 복원되고 빨강 스와치가 다시 선택 표시됨을 확인했다.

## 5. 종합 결론

핵심 기능(그리기, 팔레트, 지우개, 전체 지우기, PNG 저장, 다크모드 대응, 반응형, 빌드 통합)은 spec대로 정확하게 동작하며 좌표 변환/중복 렌더링 방지/PNG 투명 처리 등 까다로운 로직도 문제없이 구현되어 있다. 그러나 **이슈 #1(툴바 버튼 스타일 누락)은 반드시 고친 뒤 배포해야 한다** — 기능은 정상이지만 시각적으로 사이트 테마와 명백히 어긋나는 미완성 상태의 UI로 보이며, 이는 spec이 명시한 "시각적 일관성 유지" 목표를 위반한다. 이슈 #2(지우개 해제 시 색상 복귀 로직)는 배포를 막을 정도는 아니지만 후속 개선으로 반영을 권장한다.

**권고: 이슈 #1을 수정한 뒤 배포할 것.** 이슈 #2는 우선순위상 선택적으로 다음 이터레이션에서 처리해도 무방하다.
