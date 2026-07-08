# 지침: 2048 게임 본체 구현 (서브에이전트 A)

## 배경
`/Users/harry/Desktop/my-blog/tasks/2048-game/spec.md`에 정의된 2048 게임 페이지를 구현한다. spec.md를 먼저 전체 읽어라. 특히 3~6번 섹션(게임 로직, 조작 방법, 점수판, 스타일/다크모드)과 8번 섹션(baseLayout 재사용 여부 판단)을 그대로 따른다.

프로젝트 컨벤션 파악을 위해 다음도 읽어라: `/Users/harry/Desktop/my-blog/CLAUDE.md`, `/Users/harry/Desktop/my-blog/templates/layout.js`, `/Users/harry/Desktop/my-blog/css/styles.css`, `/Users/harry/Desktop/my-blog/js/theme.js`.

## 범위 (반드시 지킬 것)
**다음 파일만 새로 만들거나 수정한다:**
- `/Users/harry/Desktop/my-blog/games/2048.html` (신규)
- `/Users/harry/Desktop/my-blog/games/2048.css` (신규)
- `/Users/harry/Desktop/my-blog/games/2048.js` (신규)

**다음 파일은 절대 건드리지 않는다** (다른 서브에이전트가 동시에 작업 중): `build.js`, `templates/layout.js`, `css/styles.css`, `js/theme.js`, `posts/` 하위 어떤 파일도.

## 구현 요구사항 (spec.md 요약, 세부는 spec.md 원문 참고)
- 4x4 그리드, 방향키(↑↓←→) + 모바일 스와이프로 타일 이동/병합.
- 이동 시 압축(slide) → 병합(merge, 한 이동에 한 타일 최대 1회) → 재압축. 이동 전후 동일하면 새 타일 생성 안 함.
- 매 이동 후 빈 칸에 90% 확률 2, 10% 확률 4 랜덤 생성.
- 병합 시 병합된 값만큼 점수 가산.
- 2048 타일 생성 시 승리 메시지(최초 1회, 계속 플레이 가능). 이동 불가 상태면 게임오버 메시지 + 입력 비활성화.
- "다시 시작" 버튼으로 초기화.
- 점수판: 현재 점수 + 최고 점수(localStorage 키 `2048-best-score`, 재시작해도 유지, 최고 점수 초과 시 갱신).
- 다크모드: `css/styles.css`가 정의하는 CSS 커스텀 프로퍼티(`--color-bg`, `--color-bg-elevated`, `--color-text`, `--color-text-secondary`, `--color-accent`, `--color-accent-2`, `--color-accent-3`, `--color-border`, `--font-sans`, `--font-mono` 등)를 그대로 재사용하고, `[data-theme]` 속성 기반 다크모드가 자동 적용되게 한다. 색상을 새로 하드코딩하지 말 것.
- `games/2048.html`은 `templates/layout.js`의 `baseLayout`이 만드는 것과 시각적으로 동일한 구조를 정적 HTML로 직접 포함한다: theme init 스크립트(FOUC 방지, `js/theme.js` 로직과 동일한 원리), `.site-header`(사이트 타이틀 링크 + 다크모드 토글 버튼), `<link rel="stylesheet" href="../css/styles.css">`, `<link rel="stylesheet" href="games 자체 CSS">`(2048.css는 같은 dist/games 폴더에 위치하므로 상대경로로), `.site-footer`, `<script src="../js/theme.js" defer>`. 경로는 `dist/games/2048.html` 기준 한 단계 아래이므로 `../`를 사용한다 (posts/*.html과 동일 패턴).
- 다크모드 토글 버튼 동작은 `js/theme.js`를 그대로 재사용하면 되므로 새로 만들지 않는다 (스크립트 태그로 불러오기만 하면 됨). `js/theme.js` 내용을 확인해서 어떤 요소 id/속성을 기대하는지 맞춰라 (예: 버튼 id가 `theme-toggle`인지 확인).
- 모바일 반응형: 보드는 정사각형 비율 유지, 뷰포트 좁아지면 `css/styles.css`와 동일한 브레이크포인트(`@media (max-width: 600px)` 등, 실제 파일에서 확인)로 크기 조정.
- YAGNI: spec.md 1번 섹션에서 "포함하지 않음"으로 명시된 기능(서버 저장, 로그인, 애니메이션 라이브러리, undo, 사운드, 공유 기능 등)은 만들지 않는다.

## 완료 후
구현한 파일 목록과, 로컬에서 어떻게 직접 열어 확인했는지(예: 브라우저로 `games/2048.html` 열기 시도 여부)를 짧게 보고하라. `build.js`나 `templates/layout.js`는 다른 서브에이전트가 다루므로 이 작업에서는 실행/수정하지 않는다.
