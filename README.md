# 순수소프트 홈페이지

https://sunsusoft.github.io 의 소스입니다. 정적 사이트라 빌드 과정이 없고, `main`에 올리면 GitHub Pages로 바로 배포됩니다. 로컬 확인: `npx serve .`

글
- `pages.js` 메뉴, 메인, 제품, 소개, 오픈소스, 바닥글의 글과 구성
- `products.js`, `posts.js` 제품 소개와 블로그 글

화면
- `sitecss.js` litehtml과 브라우저가 함께 읽는 디자인 시스템
- `flow.js` 페이지를 litehtml로 그리고 투명 글자층을 얹음
- `typeset.js` litehtml 실행, 그리기 목록 생성
- `app.js`, `style.css` 주소 처리, 버튼, 스크롤에 따른 장면 전환
- `pics.js`, `img/` 그림. 그림을 더하면 크기를 `pics.js`에 적어야 합니다

장면
- `water.js` 첫 화면과 소개 화면의 물. 물결을 계산해 litehtml이 그린 글과 빛을 굴절시킴
- `world.js` 물속과 물가의 배경, 빛, 공기 방울, 장면 사이 이동 (three.js)
- `scenes.js` 제품별 3D 장면과 나무
- `props.js`, `papers.js` 장면에 쓰는 기기와 litehtml로 그린 문서

엔진
- `engine/` litehtml(커밋 13a32c7) WASM 브리지와 빌드 스크립트: `LITEHTML=/path/to/litehtml ./build.sh`
- `vendor/three.js` three.js 0.188에서 쓰는 부분만 묶은 파일

라이선스: litehtml BSD 3-Clause, gumbo Apache 2.0, three.js MIT, Pretendard SIL OFL 1.1. 전문은 각 LICENSE 파일에 있습니다.
