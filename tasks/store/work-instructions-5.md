# 지침: 스토어 블로그 통합 (Work 단계 — 서브에이전트 5, 마지막 단계)

## 배경
`/Users/harry/Desktop/my-blog/tasks/store/spec.md`에 온라인 스토어가 설계되어 있다. 공용 리소스(0단계)와 화면 4개(목록/상세/장바구니/결제, 1~4단계)는 이미 완성되어 있다. 너는 **빌드 통합**만 담당한다.

## 네가 수정할 파일 (이것만)
- `/Users/harry/Desktop/my-blog/build.js`
- `/Users/harry/Desktop/my-blog/templates/layout.js`

## 절대 건드리지 말 것
- `store/` 디렉토리 내부 파일들 (이미 완성되어 있음 — 내용을 참조만 하고 수정하지 않는다)
- `css/styles.css`, `js/theme.js`, `posts/`, `games/`

## 먼저 읽을 파일
1. `/Users/harry/Desktop/my-blog/tasks/store/spec.md`의 13번(build.js 통합), 14번(layout.js 통합) 항목.
2. `/Users/harry/Desktop/my-blog/build.js` 전체.
3. `/Users/harry/Desktop/my-blog/templates/layout.js` 전체, 특히 `indexPage()` 함수와 기존 게임 카드(2048/픽셀 에디터) 마크업.
4. `ls /Users/harry/Desktop/my-blog/store/`로 실제 생성된 파일 목록을 확인한다.

## 할 일

### build.js 수정 (spec 13번 항목)
현재 `games/` 디렉토리를 통째로 `dist/games/`로 복사하는 로직이 하드코딩되어 있다. 이를 **범용 헬퍼 함수로 일반화**하고 `store/`에도 동일하게 적용한다.

1. `GAMES_SRC_DIR` 옆에 `STORE_SRC_DIR = path.join(ROOT, 'store')` 상수를 추가한다.
2. 아래와 같은 헬퍼 함수를 추가한다:
   ```js
   function copyDirFlat(srcDir, destDir) {
     if (!fs.existsSync(srcDir)) return;
     fs.mkdirSync(destDir, { recursive: true });
     const files = fs.readdirSync(srcDir);
     for (const file of files) {
       fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
     }
   }
   ```
3. `main()` 안에서 기존 `mkdirSync(... 'games' ...)` 사전 생성 라인과 games 복사 `if` 블록을 제거하고, 대신 다음 두 줄로 대체한다:
   ```js
   copyDirFlat(GAMES_SRC_DIR, path.join(DIST_DIR, 'games'));
   copyDirFlat(STORE_SRC_DIR, path.join(DIST_DIR, 'store'));
   ```
   (다른 디렉토리, 예: `posts`/`css`/`js`의 기존 복사 로직은 건드리지 않는다 — games/store와 다른 패턴이므로 그대로 둔다.)
4. 얕은 복사로 충분하다(`store/`, `games/` 모두 하위 폴더 없이 파일만 있는 flat 디렉토리 — 재귀 복사는 구현하지 않는다, YAGNI).

### templates/layout.js 수정 (spec 14번 항목)
`indexPage()` 함수의 `post-grid` 안, 기존 게임 카드들(2048/픽셀 에디터) 바로 다음에 스토어 카드를 하나 추가한다:
```js
<article class="post-card">
<a class="post-card-title" href="store/index.html">온라인 스토어 둘러보기 &rarr;</a>
</article>
```
- 기존 `post-card`/`post-card-title` 클래스를 그대로 재사용하므로 다른 구조는 수정하지 않는다.

## 검증
1. `node build.js`를 실행해 에러 없이 완료되는지 확인한다.
2. `ls dist/store/`로 `index.html`, `product.html`, `cart.html`, `checkout.html`, `store.css`, `products.js`, `cart.js`, `toast.js`가 모두 복사되었는지 확인한다.
3. `dist/index.html`에 `store/index.html` 링크가 존재하는지 `grep`으로 확인한다.

## 완료 조건
- `build.js`, `templates/layout.js` 수정이 완료되어 있다.
- `node build.js`가 에러 없이 실행되고, `dist/store/` 아래 8개 파일이 모두 존재한다.
- `dist/index.html`에 스토어 링크가 존재한다.
- 완료 후 변경 내용과 빌드 검증 결과를 간단히 보고해라.
