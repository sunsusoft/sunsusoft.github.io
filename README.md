# 순수소프트 홈페이지

https://sunsusoft.github.io 의 소스입니다. 정적 사이트라 따로 빌드하지 않아도 되고(블로그 글을 고쳤을 때만 아래의 명령을 실행), `main`에 올리면 GitHub Pages로 바로 배포됩니다. 로컬 확인: `npx serve .`

글
- `pages.js` 메뉴, 메인, 제품, 소개, 오픈소스, 바닥글의 글과 구성
- `products.js` 제품 소개
- `posts.js` 블로그 글 목록(제목, 분류, 표지, 요약), `writing/` 글 본문
- `demos/` 글 안에서 직접 만져 보는 그림. 본문에 `<!--demo:이름-->`이라고 적은 자리에 들어갑니다
- `blog/`, `sitemap.xml`, `feed.xml`, `og/` 글마다 만드는 공유용 페이지와 그림. 글을 고치거나 `index.html`을 바꾼 다음 `node build-blog.mjs`를 실행하면 다시 만들어집니다

화면
- `sitecss.js` litehtml과 브라우저가 함께 읽는 디자인 시스템
- `flow.js` 페이지를 litehtml로 그리고 투명 글자층을 얹음
- `typeset.js` litehtml 실행, 그리기 목록 생성
- `app.js`, `style.css` 주소 처리, 버튼, 스크롤에 따른 장면 전환
- `pics.js`, `img/` 그림. 그림을 더하면 크기를 `pics.js`에 적어야 합니다

장면
- `deep.js` 메인 첫 화면. 블렌더 사이클스로 렌더링한 물 위의 나무와 물속의 뿌리(`img/deep/`)를 WebGL로 합치고, 수면과 물결을 실시간으로 계산해 litehtml이 그린 글까지 굴절시킴
- `grow.js` 새싹이 큰 나무로 자라는 과정. 렌더링한 64장(`img/grow/`)을 스크롤에 맞추어 보여 줌
- `water.js` 소개 화면의 물. 물결을 계산해 litehtml이 그린 글과 빛을 굴절시킴
- `world.js` 물속과 물가의 배경, 빛, 공기 방울, 장면 사이 이동 (three.js)
- `scenes.js` 제품별 3D 장면과 나무
- `props.js`, `papers.js` 장면에 쓰는 기기와 litehtml로 그린 문서

엔진
- `engine/` litehtml(커밋 13a32c7) WASM 브리지와 빌드 스크립트: `LITEHTML=/path/to/litehtml ./build.sh`
- `vendor/three.js` three.js 0.188에서 쓰는 부분만 묶은 파일

라이선스: litehtml BSD 3-Clause, gumbo Apache 2.0, three.js MIT, Pretendard SIL OFL 1.1. 전문은 각 LICENSE 파일에 있습니다.
