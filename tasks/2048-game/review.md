# 2048 게임 구현 리뷰

## 1. 빌드/테스트 결과 요약

- `node build.js` 실행 결과: 에러 없이 성공. `Built 11 posts -> dist/` 출력.
- `dist/games/2048.html`, `dist/games/2048.css`, `dist/games/2048.js` 모두 정상 생성됨 (파일 크기: 2150B / 6976B / 8109B).
- `dist/index.html`에 게임 링크 확인됨: `<a class="post-card-title" href="games/2048.html">2048 게임 하기 &rarr;</a>` (`post-card` 마크업 재사용).
- 핵심 게임 로직(이동/회전/병합/랜덤 타일/게임오버 판정)은 `games/2048.js`에서 로직만 추출해 Node로 독립 실행하여 여러 케이스를 직접 검증함 (아래 3장 참고). 모든 케이스 통과.

## 2. spec 대비 구현 충족 여부 체크리스트

| 항목 | 상태 | 비고 |
|---|---|---|
| 4x4 그리드, 타일 이동/병합 | ✅ | `slideRow` + `getRows`/`setRows` 회전 조합으로 4방향 공용 로직 구현 |
| 방향키 조작 | ✅ | `keydown` + `preventDefault()` (`games/2048.js:258-263`) |
| 모바일 스와이프 조작 | ✅ | `touchstart`/`touchend`, threshold 25px, 축 판정 로직 정상 (`games/2048.js:265-289`) |
| 랜덤 타일 생성(2:90%, 4:10%) | ✅ | `Math.random() < 0.9 ? 2 : 4` (`games/2048.js:76`), 10만회 시뮬레이션 결과 89.7%/10.3%로 일치 |
| 승리 조건(2048) 및 계속 플레이 허용 | ⚠️ | 승리 판정 로직 자체는 정상(`checkWin`, 최초 1회만 노출)이나, **승리 메시지 오버레이가 이동 후 자동으로 닫히지 않아 "계속 플레이" 요구사항을 사실상 위반** — 아래 이슈 1 참고 |
| 패배 조건(더 이상 이동 불가) | ✅ | `canMove()`가 빈 칸/가로/세로 인접 동일값을 모두 검사. 체크보드(불가) / 인접쌍 존재(가능) 케이스 모두 직접 실행 검증 |
| 재시작 버튼 | ✅ | `restartBtn`, `messageRestartBtn` 둘 다 `startNewGame` 바인딩 |
| 점수 계산 | ✅ | 병합마다 합산값 가산, 한 이동 내 여러 병합 시 합산 확인(`[2,2,4,4]` → gained 12 등 직접 검증) |
| 최고 점수 localStorage(`2048-best-score`) | ✅ | 키 이름 spec과 일치, 갱신 시점(현재점수 > 최고점수)도 올바름, 재시작해도 초기화 안 됨(`bestScore`는 `startNewGame`에서 리셋 안 함) |
| 다크모드 CSS 변수 재사용 | ✅ | `--color-bg-elevated`, `--color-accent` 등 기존 변수만 사용, 신규 색상 하드코딩 없음 |
| 모바일 반응형 | ✅ | `aspect-ratio: 1/1`, `@media (max-width: 600px)` 브레이크포인트가 `css/styles.css`와 동일 |
| `build.js` games/ 복사 + 방어 로직 | ✅ | `fs.existsSync(GAMES_SRC_DIR)` 체크 후 순회 복사, spec 예시 코드와 동일 |
| 인덱스 링크 추가 | ✅ | `post-card` 클래스 재사용, `post-grid` 안에 위치 |
| CLAUDE.md 원칙 준수 | ✅ | 프레임워크/번들러 없음(순수 fs/path, vanilla JS IIFE), YAGNI 위반 없음(undo/사운드/공유 등 미구현), 요청하지 않은 기능 없음 |

## 3. 발견된 이슈

### Critical

없음. 게임의 핵심 로직(이동/회전/병합/점수/랜덤타일/게임오버 판정/localStorage)에서 정지형(blocking) 버그는 발견되지 않았다.

### Minor

1. **승리 후 오버레이가 계속 화면을 가려 "계속 플레이" 요구사항을 사실상 방해함** — `games/2048.js:181-192` (`checkWin`), `games/2048.js:212-218` (`showMessage`)
   - spec 3번 항목: "승리 메시지를 표시하되, 사용자가 계속 플레이할 수 있도록 허용(막지 않음)".
   - 현재 구현: `checkWin()`에서 `hasWon`이 `true`가 되면 `showMessage(...)`를 호출해 `messageEl.hidden = false`로 설정하지만, 이후 어떤 이동에서도 `hideMessage()`가 호출되지 않는다 (`hideMessage()`는 `startNewGame()`에서만 호출됨, `games/2048.js:52`).
   - `.game-message`는 `position: absolute; inset: 0;`으로 보드 전체를 덮는 반투명 오버레이이고(`games/2048.css:202-214`), `pointer-events`를 차단하지는 않지만 **시각적으로 보드를 계속 가린 채로 남는다.** `inputLocked`는 승리 시 설정되지 않으므로 방향키/스와이프 입력은 계속 처리되어 내부 그리드 상태는 갱신되지만, 사용자는 오버레이에 가려 보드를 볼 수 없어 사실상 "계속 플레이"가 불가능한 UX가 된다.
   - 재현: 2048 타일을 만들면 승리 메시지가 뜨고, 이후 어떤 방향키를 눌러도(게임 오버가 아닌 이상) 메시지가 사라지지 않고 계속 보드를 덮는다.
   - 권장 수정 방향(리뷰 단계라 실제 수정은 하지 않음): 승리 메시지에 "계속하기" 버튼을 추가해 `hideMessage()`를 호출하게 하거나, 승리 시점에 `messageRestartBtn`과 별도로 오버레이를 자동으로 잠깐 보여준 뒤 닫는 방식, 혹은 승리 메시지를 보드를 가리지 않는 배너(보드 위/아래) 형태로 바꾸는 방법을 고려할 수 있다.

### Nit

2. **CSS 죽은 코드**: `games/2048.js:216`에서 게임오버 시 `messageEl.classList.add('is-game-over')`를 호출하지만, `games/2048.css` 어디에도 `.is-game-over` 셀렉터가 정의되어 있지 않다. 승리 메시지와 게임오버 메시지가 시각적으로 구분되지 않는다(기능상 문제는 아니고 의도한 스타일 차별화가 빠진 것으로 보임).
3. **터치 이벤트 리스너 옵션의 비일관성**: `boardEl.addEventListener('touchstart', onTouchStart, { passive: true })`와 `touchend`는 `{ passive: false }`로 등록되어 있다(`games/2048.js:43-44`). `touchstart` 핸들러는 좌표만 기록하고 `preventDefault()`를 호출하지 않으므로 `passive: true`가 맞고, `touchend`는 스와이프 판정 시 `preventDefault()`를 호출하므로 `passive: false`가 맞다 — 실제로는 버그가 아니라 의도된 선택이지만, `touch-action: none`이 보드에 이미 걸려있어(`games/2048.css:131`) 스크롤 방지는 CSS 레벨에서도 중복 처리되고 있다. 문제는 없으나 두 메커니즘이 동시에 존재한다는 점만 참고.

## 4. 후속 조치 (리뷰 이후 적용된 수정)

Minor 이슈 1(승리 후 오버레이가 자동으로 닫히지 않는 문제)을 수정했다:
- `games/2048.html`: 승리/게임오버 메시지 안에 "계속하기"(`#message-continue-btn`) 버튼을 "다시 시작" 버튼과 함께 추가.
- `games/2048.js`: `messageContinueBtn` 클릭 시 `hideMessage()` 호출. `showMessage(text, isGameOver)`가 게임오버가 아닐 때만(`isGameOver === false`) 계속하기 버튼을 노출하도록 `messageContinueBtn.hidden = isGameOver` 추가.
- `games/2048.css`: `.game-message-actions`(버튼 가로 배치)와 `.is-game-over` 상태 스타일(오버레이 투명도/텍스트 색 차등)을 추가해 nit 이슈 2(죽은 CSS 클래스)도 함께 해소.
- 브라우저에서 오버레이 강제 노출 → "계속하기" 클릭 → 오버레이가 닫히고 보드가 유지되는 것을 직접 확인함.

Nit 이슈 3(터치 이벤트 `passive` 옵션 비일관성)은 의도된 동작으로 확인되어 수정하지 않음.

## 5. 종합 결론

핵심 게임 로직(4방향 이동/회전, 병합 규칙, 한 타일 중복 병합 방지, 랜덤 타일 확률, 점수 계산, 게임오버 판정, localStorage 최고점수)은 모두 정적 분석 및 로직 추출 후 직접 실행한 테스트에서 spec대로 정확히 동작함을 확인했다. 빌드 파이프라인(`build.js`)과 인덱스 링크 통합도 문제없이 동작한다. CLAUDE.md의 원칙(프레임워크 없음, 번들러 없음, YAGNI, 미요청 기능 없음)도 위반하지 않았다.

다만 **승리 후 오버레이가 자동으로 닫히지 않아 "계속 플레이 허용" 요구사항이 사실상 지켜지지 않는 minor 이슈**가 있다. 게임이 깨지거나 크래시하는 critical 버그는 아니지만, spec에 명시된 동작(승리해도 막지 않고 계속 플레이)과 실제 사용자 경험이 어긋나므로 **배포 전에 고치는 것을 권장한다.** (배포를 완전히 막을 정도는 아니지만, 이 부분이 이번 스펙에서 명시적으로 요구된 동작이므로 릴리즈 품질 기준으로는 수정 후 배포하는 편이 낫다.)

나머지 nit 항목(CSS 죽은 코드, 터치 이벤트 옵션 중복)은 기능에 영향이 없으므로 급하지 않다.
