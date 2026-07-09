# 지침: 픽셀 아트 에디터 (Plan 단계)

## 배경
이 블로그(`/Users/harry/Desktop/my-blog`)는 순수 정적 사이트 생성기다. 프레임워크/번들러 없이 vanilla HTML/CSS/JS만 사용한다. 최근 `games/2048.*` 형태로 독립 페이지를 하나 추가한 선례가 있다 (games/ 디렉토리에 정적 파일을 두고 build.js가 dist/games/로 복사).

## 요청 기능
사용자 요청 원문: "픽셀 아트 에디터를 만들어줘. 16x16 격자에 도트를 찍어서 그림을 그리고, 완성하면 png로 저장할 수 있게 해줘. 색상 팔레트도 넣어줘"

- 16x16 격자에 마우스(및 터치)로 클릭/드래그해서 도트(픽셀)를 찍어 그림을 그린다.
- 색상 팔레트에서 색을 선택해 그릴 수 있다.
- 완성한 그림을 PNG 파일로 저장(다운로드)할 수 있다.

## 네가 할 일 (Plan 단계 — 코드 작성 금지, spec.md만 작성)
1. 다음 파일들을 읽어서 기존 컨벤션을 파악한다:
   - `/Users/harry/Desktop/my-blog/CLAUDE.md`
   - `/Users/harry/Desktop/my-blog/build.js`
   - `/Users/harry/Desktop/my-blog/templates/layout.js`
   - `/Users/harry/Desktop/my-blog/css/styles.css`
   - `/Users/harry/Desktop/my-blog/js/theme.js`
   - 참고 선례로 `/Users/harry/Desktop/my-blog/games/2048.html`, `games/2048.css`, `games/2048.js`, `/Users/harry/Desktop/my-blog/tasks/2048-game/spec.md` (동일 패턴의 최근 기능 spec)
2. 이 기능을 `games/2048.*`와 동일한 패턴으로 독립 정적 페이지 형태로 추가한다고 가정하고 설계한다. 배치 경로는 `games/pixel-editor.html` (+ `.css`, `.js`)로 확정한다 (재질문 불필요).
3. `/Users/harry/Desktop/my-blog/tasks/pixel-editor/spec.md`를 작성한다. 포함할 내용:
   - 목표/범위 (포함 기능, 명시적으로 제외하는 기능 — 예: 레이어, 실행취소/다시실행 여부는 네가 판단해서 포함 여부와 근거를 명시, 애니메이션, 서버 저장, 다중 프로젝트 관리 등은 제외)
   - 파일 구조 (신규 파일, 수정 파일 목록)
   - 격자 표현/렌더링 방식 (16x16, DOM 기반 vs canvas 기반 — 결정하고 근거 제시. PNG 저장을 고려하면 canvas가 유리할 수 있음을 감안)
   - 그리기 로직 (마우스 down/move/up으로 드래그 드로잉, 터치 지원, 클릭 한 번으로도 찍히는지)
   - 색상 팔레트 설계 (기본 팔레트 색상 구성, 커스텀 색상 선택 input[type=color] 포함 여부, 현재 선택 색상 표시)
   - 지우개 기능 포함 여부와 설계
   - 전체 지우기(clear) 버튼 포함 여부
   - PNG 저장 방식 (16x16 캔버스를 그대로 저장하면 매우 작은 이미지가 되므로, 확대 배율을 적용해 저장할지 여부와 배율값 결정 — 예: 각 셀을 32px로 확대해 512x512 PNG로 저장하는 방식 제안. `canvas.toBlob` + 다운로드 링크 또는 `canvas.toDataURL` 사용 방식 결정)
   - 다크모드 CSS 변수 재사용 방안 (기존 `--color-*` 변수 재사용, 격자선/배경색 등)
   - 모바일 반응형 고려사항
   - build.js 통합 방법 (games/ 디렉토리는 이미 build.js에서 복사 처리되고 있으므로 새 파일 추가만으로 충분한지 확인하고, 추가 수정이 필요하면 명시)
   - templates/layout.js 통합 방법 (인덱스 페이지에 2048 게임과 나란히 픽셀 에디터 링크 추가)
   - 작업 분할 제안: 이 기능이 "화면 3개 이상"에 해당하는지 판단 (예: 에디터 화면 자체는 1개 화면으로 판단될 가능성이 높음). CLAUDE.md 규칙에 따라 화면 수 판단 및 서브에이전트 분할 방식을 제안한다 (파일 소유권이 겹치지 않도록). 2048 게임 때는 "게임 본체(games/pixel-editor.*)" 담당과 "빌드 통합(build.js, templates/layout.js)" 담당 2개로 나눴던 선례를 참고해도 좋다.

## 주의
- 이 단계에서는 spec.md 작성만 한다. 실제 게임/에디터 코드는 작성하지 마라.
- spec.md 작성 후, 핵심 설계 결정(캔버스 vs DOM, PNG 저장 배율, 팔레트 구성, 화면 분할 제안)을 간단히 요약해서 보고하라.
