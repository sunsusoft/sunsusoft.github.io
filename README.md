# 순수소프트 홈페이지

https://sunsusoft.github.io 의 소스입니다. 정적 사이트라 빌드 과정이 없고, `main`에 올리면 GitHub Pages로 바로 배포됩니다. 로컬 확인: `npx serve .`

- `pages.js` 메뉴, 메인, 제품, 소개, 오픈소스, 바닥글의 글과 구성
- `sitecss.js` litehtml과 브라우저가 함께 읽는 디자인 시스템
- `flow.js` 페이지 전체를 litehtml로 그리고 투명 글자층을 얹음
- `typeset.js` litehtml 실행, 그리기 목록 생성
- `stage.js` 그리기 목록을 WebGL2로 표현 (문서, 도면, 입체)
- `water.js` 첫 화면과 소개 화면의 물. 물결을 계산해 litehtml이 그린 글과 빛을 굴절시킴
- `docs.js` 화면 속 예시 문서 HTML
- `products.js`, `posts.js` 제품 소개와 블로그 글
- `pics.js`, `img/` 실제 앱 화면과 예제 그림. 그림을 더하면 크기를 `pics.js`에 적어야 합니다
- `style.css` 체험 화면의 버튼, 입력칸, 배치
- `engine/` litehtml(커밋 13a32c7) WASM 브리지와 빌드 스크립트: `LITEHTML=/path/to/litehtml ./build.sh`

배경색의 알파가 `40`에서 `fe` 사이면 투명도가 아니라 3D 높이로 읽습니다.
