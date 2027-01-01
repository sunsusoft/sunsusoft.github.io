# 순수소프트 홈페이지

https://sunsusoft.com 의 소스입니다. 정적 사이트입니다. 글이나 `*.template`을 고친 다음 `node build-blog.mjs`를 실행하면 모든 HTML이 다시 만들어지고, `main`에 올리면 GitHub Pages로 바로 배포됩니다. 로컬 확인: `npx serve .`

글
- `pages.js` 메뉴, 메인, 제품, 소개, 오픈소스, 바닥글의 글과 구성
- `products.js` 제품 소개
- `posts.js` 블로그 글 목록(제목, 분류, 표지, 요약), `writing/` 글 본문
- `demos/` 글 안에서 직접 만져 보는 그림. 본문에 `<!--demo:이름-->`이라고 적은 자리에 들어갑니다
- `meta.js` 화면마다 다른 제목과 설명. `page.template`(모든 화면의 틀)과 `home.template`(메인의 틀)
- `get.template` 앱을 받는 통합 주소의 화면. `products.js`에 `apple`을 적은 제품마다 `get/이름` 주소가 생기고, 아이폰과 아이패드는 App Store로, 안드로이드는 `play`가 있으면 Google Play로 보냅니다. `img/app-이름.png`, `img/qr-이름.svg`, `og/get-이름.jpg`가 필요합니다
- `*.html`, `blog/`, `get/`, `raw.css`, `sitemap.xml`, `feed.xml`, `robots.txt`는 `build-blog.mjs`가 만든 파일입니다. 직접 고치지 마세요. `og/`는 공유할 때 보이는 그림입니다

화면
- `sitecss.js` litehtml과 브라우저가 함께 읽는 디자인 시스템
- `flow.js` 페이지를 litehtml로 그리고 투명 글자층을 얹음
- `typeset.js` litehtml 실행, 그리기 목록 생성
- `app.js`, `style.css` 주소 처리와 스크롤에 따른 장면 전환
- `pics.js`, `img/` 그림. 그림을 더하면 크기를 `pics.js`에 적어야 합니다

장면
- `deep.js` 메인 첫 화면. 블렌더 사이클스로 렌더링한 물 위의 나무와 물속의 뿌리(`img/deep/`)를 WebGL로 합치고, 수면과 물결을 실시간으로 계산해 litehtml이 그린 글까지 굴절시킴
- `grow.js` 새싹이 큰 나무로 자라는 과정. 렌더링한 64장(`img/grow/`)을 스크롤에 맞추어 보여 줌
- `film.js` 제품, 소개, 오픈소스의 첫 화면. 장면마다 렌더링한 40장(`img/film/`)을 스크롤에 맞추어 이어 보여 주고, 그 위에 물결과 파문을 WebGL로 계산함. `reels.js`는 수평선의 높이와 섬 이름의 자리(자동 생성)
- `shelf.js` 블로그 첫 화면. 글의 표지 모음(`img/shelf-l.webp`)을 바다 위에 고리 모양으로 띄우고 돌림

엔진
- `engine/` litehtml(커밋 13a32c7) WASM 브리지와 빌드 스크립트: `LITEHTML=/path/to/litehtml ./build.sh`

라이선스: litehtml BSD 3-Clause, gumbo Apache 2.0, Pretendard SIL OFL 1.1. 전문은 각 LICENSE 파일에 있습니다.
