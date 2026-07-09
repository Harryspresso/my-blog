# 지침: 픽셀 아트 에디터 리뷰 (Review 단계)

## 배경
`/Users/harry/Desktop/my-blog/tasks/pixel-editor/spec.md`에 정의된 픽셀 아트 에디터 기능이 구현되었다. 구현된 파일:
- `games/pixel-editor.html`, `games/pixel-editor.css`, `games/pixel-editor.js` (에디터 본체)
- `templates/layout.js` 수정 (인덱스에 카드 링크 추가)
- `build.js`는 수정하지 않음 (기존 `games/` 복사 로직 재사용)

## 이미 완료된 사전 검증 (참고만 하고 중복 실행 불필요)
메인 세션에서 브라우저(Claude Preview)로 다음을 이미 확인 완료했다:
- 마우스 드래그로 도트가 정상적으로 찍힘 (getImageData로 픽셀 값까지 확인)
- 팔레트 색상 선택 시 `.is-selected` 표시와 현재 색상 미리보기가 정상 갱신됨
- 지우개 토글이 정상 동작함 (칠해진 셀이 정확히 투명해짐, redCount 픽셀 수 검증)
- 전체 지우기(`confirm()` 확인 포함)가 정상 동작함 (그림만 지워지고 격자선은 남음)
- 다크모드 토글 시 격자선 색상(`--color-border` 재조회)이 즉시 갱신됨 (실제 픽셀 색상 값으로 확인)
- PNG 저장 버튼 클릭 시 `canvas.toBlob`이 실제로 호출되어 유효한 PNG blob(7105바이트)이 생성됨을 확인 (다운로드 트리거까지는 자동화 환경 특성상 실제 파일 저장은 검증하지 않았음)
- 모바일 뷰(375x812)에서 레이아웃이 세로 스택으로 정상 반응함

이 항목들은 review.md의 "테스트 결과 요약"에 위 내용을 그대로 반영해도 된다(이미 확인됨). 네가 새로 할 일은 아래 코드 리뷰/정적 분석과 build.js 검증이다.

## 네가 할 일
1. spec.md와 구현 파일들을 모두 읽고, 구현이 spec을 충족하는지 코드 리뷰한다.
2. `node build.js`를 실행해 빌드가 에러 없이 되는지, `dist/games/pixel-editor.html/.css/.js`가 생성되는지, `dist/index.html`에 픽셀 에디터 링크가 있는지 확인한다.
3. 다음 항목을 코드 분석으로 확인한다:
   - 좌표→셀 변환 로직(`getCellFromPoint`)에 경계값(0, 15) 버그가 없는가.
   - 마우스/터치 드로잉 중 같은 셀 중복 렌더링 방지(`lastCell`) 로직이 올바른가.
   - 지우개/팔레트/커스텀 컬러 간 상태 전환이 논리적으로 일관되는가 (특히 `onEraserClick`에서 지우개를 껐을 때 `currentColor`를 `customColorInput.value`로 설정하는 부분 — 팔레트에서 이미 선택되어 있던 색이 있었다면 그 색이 아니라 커스텀 컬러피커 값으로 되돌아가는 것이 의도한 동작인지, 사용자 혼란을 줄 수 있는지 판단해서 이슈로 남길지 결정).
   - PNG 저장 시 격자선이 제외되고, 지워진 칸이 투명하게 저장되는지 (임시 캔버스 로직 검토).
   - 다크모드 CSS 변수 재사용 여부(하드코딩 색상 없는지, 팔레트 스와치 자체 색상 제외).
   - `build.js`/`templates/layout.js` 통합이 spec 11, 12번 항목과 일치하는지.
   - CLAUDE.md 원칙(프레임워크 없음, 번들러 없음, YAGNI, 요청하지 않은 기능 없음) 준수 여부.
   - 접근성 측면에서 사소한 개선 여지가 있다면 nit으로 남긴다(예: 팔레트 버튼에 `aria-label`은 있는지 이미 확인, 캔버스 자체의 대체 텍스트나 키보드 조작 미지원 등은 spec 범위 밖이므로 critical/minor로 잡지 말고 nit 수준으로만 언급).
4. 발견한 이슈를 심각도(critical/minor/nit)로 분류한다.
5. `/Users/harry/Desktop/my-blog/tasks/pixel-editor/review.md`를 작성한다. 포함할 내용:
   - 테스트/빌드 결과 요약 (위에 명시된 브라우저 검증 결과 포함)
   - spec 대비 구현 충족 여부 체크리스트
   - 발견된 이슈 목록(심각도 포함, 파일:라인 명시)
   - 종합 결론 (배포해도 되는지, 반드시 고쳐야 할 게 있는지)

## 주의
- 이 단계에서 코드를 수정하지 마라 (리뷰만 한다). 단, `node build.js` 실행은 검증을 위해 허용된다.
- review.md 작성 후, 발견한 critical 이슈가 있다면 간단히 요약해서 보고하라.
