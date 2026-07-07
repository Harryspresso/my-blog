# my-blog

마크다운 파일을 읽어서 정적 블로그 웹사이트로 변환하는 프로젝트.

## 핵심 원칙

- **프레임워크 없음.** React, Vue, Next.js 등 사용 금지. 순수 HTML, CSS, JavaScript(vanilla JS)만 사용.
- **번들러/빌드 툴 없음.** webpack, vite 등 도입하지 않는다. 필요하다면 아주 가벼운 빌드 스크립트(Node 스크립트 등) 정도만 허용.
- **디자인은 깔끔하고 읽기 좋게.** 본문 가독성(줄 간격, 폰트 크기, 본문 너비)을 최우선으로 한다. 장식 요소는 최소화.
- **다크 모드 지원 필수.** `prefers-color-scheme`를 기본으로 따르되, 사용자가 수동으로 토글할 수 있게 한다.
- **모바일 반응형 필수.** 모든 화면에서 레이아웃이 깨지지 않아야 한다.

## 기능 범위

- 마크다운(.md) 파일을 읽어 HTML로 변환해 블로그 포스트 페이지를 생성한다.
- 포스트 목록(인덱스) 페이지 제공.
- 코드 블록 문법 강조, 이미지, 링크 등 일반적인 마크다운 요소 지원.

## 하지 말 것

- 불필요한 추상화나 설정 옵션을 미리 만들지 않는다 (YAGNI).
- CSS 프레임워크(Tailwind, Bootstrap 등) 도입 금지 — 직접 CSS 작성.
- 요청하지 않은 기능(댓글, 검색, 태그 시스템 등)을 먼저 만들지 않는다.

## 구조

- `posts/` — 원본 마크다운 파일 (frontmatter: title, date, description)
- `dist/` — `node build.js`로 생성되는 결과물 (index.html, posts/*.html, css/, js/). 직접 수정하지 않는다.
- `lib/frontmatter.js`, `lib/markdown.js` — frontmatter 파서, 직접 구현한 경량 마크다운 파서
- `templates/layout.js` — 공유 HTML 템플릿 함수
- `css/styles.css`, `js/theme.js` — 스타일시트와 다크모드 토글 스크립트 (빌드 시 `dist/`로 복사됨)
- `build.js` — 빌드 오케스트레이션 스크립트

## Obsidian vault 연동

일부 게시물은 `~/Documents/Obsidian Vault`의 `20 Concepts` 노트에서 가져와 작성한다. **vault 노트 파일은 수정하지 않는다** — 어떤 노트가 이미 블로그에 발행됐는지는 이 프로젝트 안의 [published-from-vault.json](published-from-vault.json)에서만 관리한다 (vault 노트 id → 블로그 slug 매핑). 새 노트를 발행할 때는 이 파일에 없는 id인지 먼저 확인하고, 발행 후 이 파일에 항목을 추가한다.
