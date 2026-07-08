# 지침: 블로그 통합 (서브에이전트 B)

## 배경
`/Users/harry/Desktop/my-blog/tasks/2048-game/spec.md`에 정의된 2048 게임 페이지를 블로그 빌드 프로세스와 인덱스 페이지에 통합한다. spec.md를 먼저 전체 읽어라. 특히 7번 섹션(build.js 통합 방법)을 그대로 따른다.

다른 서브에이전트(A)가 병렬로 `/Users/harry/Desktop/my-blog/games/2048.html`, `games/2048.css`, `games/2048.js`를 만들고 있다. 그 파일들의 **내용에는 관여하지 않고, 파일명/경로 계약만 알면 된다** (파일이 아직 존재하지 않아도 작업 가능).

## 범위 (반드시 지킬 것)
**다음 파일만 수정한다:**
- `/Users/harry/Desktop/my-blog/build.js`
- `/Users/harry/Desktop/my-blog/templates/layout.js`

**다음 파일/디렉토리는 절대 건드리지 않는다** (다른 서브에이전트가 동시에 작업 중): `games/` 디렉토리 내부 파일 전체, `css/styles.css`, `js/theme.js`, `posts/` 하위 파일.

## 구현 요구사항
1. **`build.js` 수정** (spec.md 7번 섹션 그대로):
   - 상수 선언부에 `GAMES_SRC_DIR` 추가 (`POSTS_DIR`, `CSS_SRC`, `JS_SRC` 근처).
   - `main()`에서 `dist/games/` 디렉토리 생성 추가.
   - `games/` 디렉토리 내 모든 파일(`2048.html`, `2048.css`, `2048.js`)을 `dist/games/`로 복사하는 로직 추가. 기존 코드 스타일(순수 `fs`/`path` API, 별도 라이브러리 없음)을 따른다.
   - `games/` 디렉토리가 없어도 빌드가 실패하지 않도록 `fs.existsSync(GAMES_SRC_DIR)` 체크 (기존 `loadPosts()`의 `posts/` 디렉토리 존재 체크와 동일한 방어적 스타일 참고).
2. **`templates/layout.js`의 `indexPage()` 수정**:
   - 게임 페이지(`games/2048.html`)로 가는 링크를 인덱스에 추가한다. 기존 `post-card` 클래스/마크업을 재사용해 스타일 일관성 유지 (spec.md 7번 섹션 예시 참고: `<a class="post-card-title" href="games/2048.html">2048 게임 하기 →</a>` 형태를 포함하는 카드 또는 섹션).
   - `indexPage`는 사이트 루트 기준이므로 basePath가 `''`이고, 링크는 `games/2048.html`처럼 상대경로 그대로 사용하면 된다 (posts/*.html과 동일한 레벨의 상대경로 패턴).
   - 새로운 템플릿 함수를 만들 필요는 없다 (YAGNI) — `indexPage()` 안에 짧게 추가.

## 완료 후
1. `node build.js`를 실행해서 에러 없이 빌드되는지 확인한다. 이 시점에는 아직 서브에이전트 A의 `games/*.html` 파일이 없을 수 있으니, `games/` 디렉토리가 없거나 비어 있어도 빌드가 죽지 않는지(존재 체크가 제대로 동작하는지) 확인하라.
2. `dist/index.html`에 게임 링크가 잘 들어갔는지 확인한다.
3. 수정한 파일과 확인 결과를 짧게 보고하라.
