# 지침: 픽셀 아트 에디터 본체 구현 (Work 단계 — 서브에이전트 A)

## 배경
`/Users/harry/Desktop/my-blog/tasks/pixel-editor/spec.md`에 픽셀 아트 에디터 기능이 설계되어 있다. 너는 이 중 에디터 본체(정적 페이지 3개 파일)만 구현한다.

## 네가 만들 파일 (이 파일들만 생성/수정)
- `/Users/harry/Desktop/my-blog/games/pixel-editor.html`
- `/Users/harry/Desktop/my-blog/games/pixel-editor.css`
- `/Users/harry/Desktop/my-blog/games/pixel-editor.js`

## 절대 건드리지 말 것
- `build.js`
- `templates/layout.js`
- `css/styles.css`, `js/theme.js`
- `posts/`, `games/2048.*` (기존 파일)

이 파일들은 다른 서브에이전트(B)가 동시에 작업 중이거나 이미 완성되어 있다. 겹치면 충돌이 발생한다.

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/pixel-editor/spec.md` — 전체를 꼼꼼히 읽는다. 특히 3~10번 항목(격자 렌더링, 그리기 로직, 팔레트, 지우개, 전체지우기, PNG 저장, 다크모드 변수 재사용, 반응형)이 네 작업 범위다.
2. `/Users/harry/Desktop/my-blog/games/2048.html`, `games/2048.css`, `games/2048.js` — 기존 선례. 헤더/푸터/테마 초기화 스크립트 구조, CSS 변수 재사용 패턴, IIFE 구조를 그대로 참고해서 일관성을 유지한다.
3. `/Users/harry/Desktop/my-blog/css/styles.css` — 재사용할 CSS 커스텀 프로퍼티 목록 확인 (`--color-bg`, `--color-bg-elevated`, `--color-text`, `--color-text-secondary`, `--color-border`, `--color-accent`, `--color-accent-2`, `--color-accent-3`, `--font-sans`, `--font-mono`, `--glow-text` 등).

## 구현 요구사항 (spec.md 기반 요약 — 상세 근거는 spec.md 참고)

### games/pixel-editor.html
- `games/2048.html`과 동일한 뼈대: DOCTYPE/html lang=ko, FOUC 방지용 테마 초기화 인라인 스크립트, `<link rel="stylesheet" href="../css/styles.css">` + `<link rel="stylesheet" href="pixel-editor.css">`, `.site-header`(사이트 타이틀 링크 `../index.html` + `#theme-toggle` 버튼), `<main>`, `.site-footer`, `../js/theme.js`(defer) + `pixel-editor.js`(defer) 스크립트 태그.
- 뒤로가기 링크(`../index.html`), `<h1>픽셀 아트 에디터</h1>` 또는 유사 제목.
- 표시용 `<canvas id="pixel-canvas" width="512" height="512">` 하나. 캔버스 래퍼에 체크무늬(투명 표시) 배경을 넣을 div를 둬도 좋다.
- 색상 팔레트: 16개의 `<button class="palette-swatch" data-color="#xxxxxx" style="background:#xxxxxx">` 버튼을 정적으로 나열 (spec 5번 항목 색상 구성 참고: 검정/흰색/밝은회색/어두운회색/빨강/주황/노랑/연두/초록/청록/하늘색/파랑/남색/보라/자홍/갈색 또는 유사 16색).
- 커스텀 색상 `<input type="color" id="custom-color">`.
- 현재 선택 색상 미리보기 요소(`#current-color-preview`).
- 지우개 토글 버튼(`#eraser-btn`), 전체지우기 버튼(`#clear-btn`), PNG 저장 버튼(`#save-btn`).
- 조작 방법 설명 문구(마우스 드래그/터치로 그리기).

### games/pixel-editor.js
- IIFE, `'use strict'`.
- `SIZE = 16`, `CELL_SIZE = 32` (16*32=512).
- 논리 배열 `colors` (16x16, 각 원소는 색상 문자열 또는 `null`=투명)를 진실의 원천으로 삼는다.
- `render()`: 표시용 캔버스에 논리 배열을 순회하며 `fillRect`로 칠하고(값이 `null`이면 `clearRect`), 격자선을 `strokeRect` 또는 라인으로 덧그린다. 격자선 색상은 `getComputedStyle(document.documentElement).getPropertyValue('--color-border')`로 읽어와 사용한다.
- 마우스: `mousedown`(그리기 시작 + 즉시 1칸 칠하기), `mousemove`(드래그 중 좌표가 바뀐 셀만 칠하기, 중복 방지를 위해 마지막 셀 기억), `document`에 등록한 `mouseup`(그리기 종료).
- 터치: `touchstart`/`touchmove`(각각 `preventDefault()`), `touchend`. 캔버스에 `touch-action: none` CSS 필요(CSS는 B가 아니라 네가 만드는 pixel-editor.css에 넣는다).
- 좌표→셀 변환 공통 함수 하나로 마우스/터치 모두 처리 (`getBoundingClientRect()` 기반, 0~15 클램프).
- 팔레트 버튼 클릭 시 `currentColor` 갱신 + `.is-selected` 클래스로 선택 표시 + 지우개 모드 해제 + 미리보기 갱신.
- 커스텀 컬러피커 `input` 이벤트로 `currentColor` 갱신 + 팔레트 선택 해제 + 미리보기 갱신.
- 지우개 버튼: 토글, 켜지면 `currentColor = null`로 취급, 팔레트 선택 표시 해제.
- 전체지우기 버튼: `confirm()`으로 확인 후 배열 전체를 `null`로 리셋 + 재렌더링.
- PNG 저장 버튼: 클릭 시 격자선 없는 임시 캔버스(`document.createElement('canvas')`, DOM에 붙이지 않음, 512x512)를 만들어 논리 배열만 다시 그리고, `tempCanvas.toBlob(fn, 'image/png')` → `URL.createObjectURL` → 동적 `<a download="pixel-art.png">` 클릭 → `URL.revokeObjectURL`로 정리.
- 다크모드 토글(`#theme-toggle`) 클릭 시 격자선 색이 갱신되도록, 그 버튼에 클릭 리스너를 추가로 등록해 `render()`를 다시 호출한다 (테마 속성이 바뀐 뒤 다시 그려야 하므로, `js/theme.js`가 먼저 `data-theme`를 바꾼 후 네 리스너가 실행되도록 유의 — 필요하면 `setTimeout(render, 0)`으로 다음 tick에 다시 그리거나, MutationObserver로 `data-theme` 속성 변경을 감지해도 된다. 가장 단순한 방법을 선택해라).
- `init()`을 IIFE 끝에서 호출.

### games/pixel-editor.css
- `css/styles.css`의 CSS 커스텀 프로퍼티만 사용(색상 하드코딩 금지, 단 팔레트 스와치 자체 색상은 예외).
- 캔버스: `max-width: 100%`, `height: auto` 또는 `aspect-ratio: 1/1`, `image-rendering: pixelated`, `touch-action: none`, 캔버스 래퍼에 체크무늬 배경(`linear-gradient` 조합, `--color-bg`/`--color-bg-elevated` 사용).
- 팔레트: `flex-wrap: wrap`으로 스와치 배치, 각 스와치는 작은 정사각형 버튼, `.is-selected`에 테두리/글로우 강조.
- 툴바(지우개/전체지우기/저장 버튼): `2048.css`의 `.game-restart-btn` 스타일과 유사한 pill 버튼 스타일 재사용/참고 가능.
- `@media (max-width: 600px)` 브레이크포인트로 반응형 처리 (`games/2048.css`와 동일 기준).

## 완료 조건
- 세 파일이 모두 작성되어 있어야 한다.
- 코드에 문법 오류가 없어야 한다 (가능하면 `node --check games/pixel-editor.js`로 JS 문법만 검사해봐도 좋다. `node build.js`는 B가 이미 실행했을 수도 있으니 실행해봐도 되고 안 해도 된다 — 단, 실행한다면 결과를 보고에 포함하라).
- 완료 후 구현 요약을 간단히 보고하라.
