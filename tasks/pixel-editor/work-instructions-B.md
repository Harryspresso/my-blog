# 지침: 픽셀 아트 에디터 블로그 통합 (Work 단계 — 서브에이전트 B)

## 배경
`/Users/harry/Desktop/my-blog/tasks/pixel-editor/spec.md`에 픽셀 아트 에디터 기능이 설계되어 있다. 에디터 본체(`games/pixel-editor.html/.css/.js`)는 다른 서브에이전트(A)가 동시에 작업 중이다. 너는 블로그 인덱스 통합만 담당한다.

## 네가 만들/수정할 파일 (이것만)
- `/Users/harry/Desktop/my-blog/templates/layout.js`

## 절대 건드리지 말 것
- `games/` 디렉토리 내용 (A가 작업 중)
- `build.js` (아래에서 확인만 하고 수정하지 않는다 — 이미 충분함)
- `css/styles.css`, `js/theme.js`, `posts/`

## 할 일
1. `/Users/harry/Desktop/my-blog/tasks/pixel-editor/spec.md`의 11번, 12번 항목을 읽는다.
2. `/Users/harry/Desktop/my-blog/build.js`를 읽고, `games/` 디렉토리 전체를 파일명 무관하게 `dist/games/`로 복사하는 로직이 이미 있는지 확인한다 (있을 것으로 예상됨 — 2048 게임 추가 때 만들어졌다). 확인만 하고 수정하지 않는다.
3. `/Users/harry/Desktop/my-blog/templates/layout.js`를 읽는다. `indexPage()` 함수 안에 이미 다음과 같은 2048 게임 링크 카드가 있을 것이다:
   ```js
   <article class="post-card">
   <a class="post-card-title" href="games/2048.html">2048 게임 하기 &rarr;</a>
   </article>
   ```
4. 바로 그 옆(뒤)에 동일한 패턴으로 픽셀 에디터 카드를 추가한다:
   ```js
   <article class="post-card">
   <a class="post-card-title" href="games/pixel-editor.html">픽셀 아트 에디터 &rarr;</a>
   </article>
   ```
5. `node build.js`를 실행해 빌드가 에러 없이 되는지 확인한다. (이 시점에 `games/pixel-editor.html`이 아직 A에 의해 생성되지 않았을 수 있다 — 그래도 build.js는 `games/` 디렉토리를 통째로 복사하므로 에러 없이 빌드는 될 것이다. 파일이 없어도 무방하다.)
6. `dist/index.html`에 픽셀 에디터 링크가 잘 삽입됐는지 확인한다.

## 완료 조건
- `templates/layout.js`에 픽셀 에디터 카드가 추가되어 있다.
- `node build.js` 실행이 에러 없이 완료된다.
- `dist/index.html`에 `games/pixel-editor.html` 링크가 존재한다.
- 완료 후 변경 내용과 빌드 결과를 간단히 보고하라.
