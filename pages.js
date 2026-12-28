// pages.js: 사이트의 글과 화면 구성. 여기서 만든 HTML을 litehtml이 그대로 조판합니다.
import { products } from './products.js';
import { posts } from './posts.js';

const sec = (cls, body) => `<div class="s ${cls}"><div class="w">${body}</div></div>`;
const cards = (n, a, cls = '') => `<div class="g${n}">${a.map(([h, p]) => `<div class="card ${cls}"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`;
const qa = a => a.map(([q, p]) => `<div class="q"><h3>${q}</h3><p>${p}</p></div>`).join('');
const steps = a => `<div class="steps">${a.map(([q, p]) => `<div class="st"><h3>${q}</h3><p>${p}</p></div>`).join('')}</div>`;
const table = (head, rows) => `<table>${head ? `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const shot = ([n, alt]) => `<img src="img/${n}.webp" alt="${alt}">`;
const gh = (path, name) => `<a class="lk" href="https://github.com/${path}">${name}</a>`;
const [office, cad, three, remote, scanner] = products;
const mail = '<a class="lk" href="mailto:supasoft@naver.com">supasoft@naver.com</a>';

const bar = (w, c, h = 16) => `<div style="width:${w}%;height:${h}px;background:${c};margin-bottom:12px"></div>`;
const art = {
  'post-parents': `<div class="fx">${['#1f9d63', '#bfe9ff', '#1f9d63', '#bfe9ff', '#1f9d63'].map((c, i) => `<div style="flex:1;height:${138 - i * 8}px;margin-top:${i * 8}px;background:${c}"></div>`).join('')}</div>`,
  'post-change': `<div class="fx" style="align-items:flex-end;height:138px">${[138, 104, 74, 44, 20].map((h, i) => `<div style="flex:1;height:${h}px;background:${i > 2 ? '#bfe9ff' : '#fff'}"></div>`).join('')}</div>`,
  'post-cad': `<div style="border:3px solid #fff;height:138px;padding:14px"><div class="fx"><div style="flex:2;height:104px;background:#6f8cff"></div><div style="flex:1;height:104px;background:#bfe9ff"></div></div></div>`,
  'post-remote': `<div style="border:3px solid #fff;height:138px;padding:18px">${bar(30, '#16c492', 12)}${bar(64, '#fff', 12)}${bar(48, '#fff', 12)}${bar(18, '#bfe9ff', 12)}</div>`,
  'post-scanner': `<div style="background:#fff;height:138px;padding:20px">${bar(46, '#0a7d5c', 12)}${bar(80, '#d5dae0', 12)}${bar(60, '#17191d', 12)}${bar(70, '#d5dae0', 12)}</div>`,
  'post-history': `<div class="fx">${['#fff', '#d9f5e8', '#bfe9ff', '#17191d'].map((c, i) => `<div style="flex:1;height:${56 + i * 27}px;margin-top:${(3 - i) * 27}px;background:${c}"></div>`).join('')}</div>`,
  'post-open-source': [['#ffffff', 34], ['#bfe9ff', 52], ['#8fe0bd', 70], ['#16c492', 100]].map(([c, w]) => bar(w, c, 25)).join(''),
  'post-litehtml': `<div style="border:4px solid #fff;height:138px;padding:14px"><div class="fx"><div style="flex:2;height:102px;background:#17191d"></div><div style="flex:1"><div style="height:46px;background:#fff;margin-bottom:10px"></div><div style="height:46px;background:#bfe9ff"></div></div></div></div>`,
};
const cover = p => `<div class="cov" style="background:${p.color}">${art[p.id]}</div>`;
const post = p => `<a class="post" href="#${p.id}">${cover(p)}<div><h3>${p.title}</h3><p>${p.lead}</p><p>${p.tag}, ${p.date}</p></div></a>`;
const tile = p => `<a class="${p.cls}" href="#${p.id}"><b>${p.name}</b><span>${p.one}</span><img src="img/${p.id === 'office' ? 'office-wide' : p.id === 'cad' ? 'cad-wide' : '3d-wide'}.webp" alt="${p.name} 화면"></a>`;
const soon = p => `<a class="${p.cls}" href="#${p.id}"><i>${p.on.replace('안드로이드 앱, ', '')}</i><b>${p.name}</b><span>${p.one}</span></a>`;
const mosaic = () => `<div class="mo1">${tile(office)}</div><div class="mo">${tile(cad)}${tile(three)}</div><div class="mo sn">${soon(remote)}${soon(scanner)}</div>`;

export const header = cur => `<div class="hd"><a class="lg" href="#home"><img src="img/logo-light.svg" alt="순수소프트"></a><div>${[['products', '제품'], ['story', '소개'], ['open-source', '오픈소스'], ['blog', '블로그']].map(([id, n]) => `<a href="#${id}"${id === cur ? ' class="cur"' : ''}>${n}</a>`).join('')}</div></div>`;

export const intro = `<h1>창의력을 끌어내는 소프트웨어를 만듭니다</h1><p>세상이 빠르게 변하고 있습니다. AI 덕분에 누구나 생각한 것을 직접 만들어 볼 수 있게 되었습니다. 순수소프트는 여기에 필요한 앱을 광고 없이 만듭니다.</p><div class="act"><a class="btn" href="#products">제품 보기</a><a class="btn w2" href="#story">순수소프트 소개</a></div>`;
export const dream = `<h1>모두가 편하게 살고, 누구나 창의력을 펼치는 세상을 꿈꿉니다</h1>`;
export const caps = [
  `<h1>순수오피스</h1><p class="big">한글, 워드, 엑셀, 파워포인트, PDF를 앱 하나로 열고 고칩니다.</p><div class="act"><a class="btn" href="#office">순수오피스 보기</a></div>`,
  `<h1>순수CAD</h1><p class="big">DWG, DXF 도면을 휴대폰에서 보고, 재고, 고칩니다.</p><div class="act"><a class="btn w2" href="#cad">순수CAD 보기</a></div>`,
  `<h1>순수3D</h1><p class="big">떠올린 물건을 손가락과 AI로 설계하고 3D 프린터로 출력합니다.</p><div class="act"><a class="btn k" href="#three-d">순수3D 보기</a></div>`,
];

const compare = table(['', '흔한 방식', '순수소프트'], [
  ['광고', '무료로 쓰려면 광고를 봅니다', '광고가 없습니다'],
  ['요금', '일부 기능은 결제하거나 구독해야 합니다', '유료 구독이 없습니다'],
  ['회원 가입', '가입해야 쓸 수 있습니다', '설치하면 바로 씁니다'],
  ['오픈소스', '무엇을 썼는지 알기 어렵습니다', '이름과 라이선스를 공개하고, 고친 코드를 돌려보냅니다']]);

export const homeA = sec('ink', `<h2>세상이 변하고 있습니다</h2><p class="lead">몇 년 전만 해도 오피스나 CAD 같은 프로그램은 큰 회사가 만들었습니다. 지금 순수소프트의 앱은 ian과 estaid 두 사람이 AI를 활용해 만들고 있습니다.</p><p class="lead">앞으로는 더 많은 사람이 자기 생각을 직접 만들어 보게 될 것입니다. 그때 가장 필요한 것은 창의력입니다. 저희는 사람들의 창의력을 끌어내는 도구를 만들려고 합니다.</p>`);
export const homeA2 = sec('blue', `<h2>순수소프트 앱에는 이런 것이 없습니다</h2><div class="act">${[['광고', '어떤 화면에도 광고를 넣지 않습니다.'], ['유료 구독', '구독해야 쓸 수 있는 기능이 없습니다.'], ['회원 가입', '설치하면 바로 쓸 수 있습니다.'], ['인터넷 권한', '순수오피스와 순수CAD는 인터넷 권한이 없어 파일을 외부로 보내지 않습니다.']].map(([a, b]) => `<div class="none"><b>${a}</b><span>${b}</span></div>`).join('')}</div>`);
export const homeA3 = sec('ink', `<h2>왜 광고를 넣지 않나요?</h2><p class="lead">부모님 휴대폰에 문서 뷰어 앱이 다섯 개 깔려 있었고, 파일을 열 때마다 30초, 60초짜리 광고가 나왔습니다. 가족이 편하게 쓸 앱이 필요해서 순수오피스를 만들었습니다.</p><p class="lead">보통은 개발비를 벌기 위해 광고를 넣거나 구독료를 받습니다. 저희는 둘이서 AI와 오픈소스를 활용해 만들기 때문에 그렇게 하지 않아도 됩니다.</p><div class="act"><a class="btn w2" href="#story">순수소프트 소개</a></div>`)
+ sec('wht', `<h2>제품</h2>${mosaic()}`);

export const homeB = sec('grn', `<h2>오픈소스 생태계 덕분에 만들 수 있었습니다</h2><p class="lead">순수오피스는 rhwp를, 순수CAD는 CADCraft와 acadrust를 바탕으로 만들었습니다. 앱을 만들면서 찾은 문제와 고친 코드는 원래 프로젝트에 보내고 있습니다.</p><div class="act"><a class="btn w2" href="#open-source">사용한 오픈소스 보기</a></div>`)
+ sec('wht', `<h2>블로그</h2><div class="act">${posts.slice(0, 3).map(post).join('')}</div><div class="act"><a class="btn k" href="#blog">글 모두 보기</a></div>`);

/* 제품 */
const get = p => `<div class="act">${p.store ? `<a class="btn ${p.cls === 'nav' ? 'w2' : 'k'}" href="${p.store}">Google Play에서 받기</a>` : ''}${p.site ? `<a class="btn w2" href="${p.site}">자세한 안내와 도움말</a>` : ''}</div>`;
export const productsPage = sec('wht', `<h1>제품</h1><p class="lead">모든 앱에 광고와 유료 구독이 없습니다.</p>${mosaic()}`);

export const productTop = p => `<h1>${p.title}</h1><p>${p.lead}</p>${p.store ? get(p) : ''}`;
const nextRow = n => sec('s0b wht', `<a class="row" href="#${n.id}"><b>${n.name}</b><span>${n.one}</span></a>`);
export const productBody = (p, next) => sec('wht', `<h2>왜 만들었나요?</h2><p class="lead">${p.why}</p>${p.feats[0][2] ? p.feats.map(f => `<div class="ft"><div class="th ${p.id === 'three-d' ? 'sq' : ''} ${p.cls}">${shot(f[2])}${shot(f[3])}</div><div><h3>${f[0]}</h3><p>${f[1]}</p></div></div>`).join('') : steps(p.feats)}`)
+ (p.wide ? sec('s0 wht', `<img class="wide" src="${p.wide}" alt="${p.wideAlt}">${p.wideNote ? `<p class="mut" style="margin-top:18px">${p.wideNote}</p>` : ''}`) : '')
+ sec('tint', `<h2>주요 기능</h2>${table(null, p.spec)}`)
+ sec('ink', `<h2>개인정보와 안전</h2>${cards(3, p.keep)}`)
+ sec('wht', `<h2>자주 묻는 질문</h2>${qa(p.faq)}`)
+ (p.store ? sec(p.cls, `<h1>${p.name}</h1><p class="lead">${p.on}</p>${get(p)}`) : '')
+ nextRow(next);

/* 소개 */
export const story = sec('wht', `<h2>순수소프트는 이런 곳입니다</h2><p class="lead">순수소프트는 ian과 estaid가 만듭니다. 회사라기보다는 두 사람이 함께하는 창작 활동에 가깝습니다. AI 기술로 모두가 편하게 사는 세상을 꿈꾸고, 그 생각을 소프트웨어로 만듭니다.</p>`)
+ sec('sun', `<h2>세상이 변하고 있습니다</h2><p class="lead">이제 AI가 글을 쓰고 코드를 짭니다. 예전에는 큰 회사나 전문가만 할 수 있던 일을 한두 사람이 할 수 있게 되었습니다. 이 변화는 앞으로 더 빨라질 것입니다.</p><p class="lead">만드는 일이 쉬워질수록 무엇을 만들지가 중요해집니다. 불편한 점을 찾고 더 나은 방법을 생각해 내는 것은 사람이 하는 일입니다. 그래서 저희는 앞으로 창의력이 더 중요해진다고 생각합니다.</p>`)
+ sec('wht', `<h2>창의력을 끌어내는 도구를 만듭니다</h2><p class="lead">좋은 생각이 있어도 프로그램이 비싸거나 어려워서 시작하지 못하는 경우가 많습니다. 문서를 열고 정리하는 데 시간을 다 쓰기도 합니다. 저희는 이런 어려움을 줄여서, 사람들이 하고 싶은 일에 시간을 쓰게 하고 싶습니다.</p>${cards(3, [['순수오피스', '여러 형식의 문서를 앱 하나로 열고 고쳐서, 문서 작업에 드는 시간을 줄입니다.'], ['순수CAD', '사무실에 돌아가지 않고 현장에서 도면을 확인하고 고칩니다.'], ['순수3D', '3D를 배운 적이 없어도 필요한 물건을 직접 설계하고 출력합니다.'], ['순수스캐너', '종이 문서를 찍어 PDF로 만들고, 개인정보를 가려서 보냅니다.'], ['순수리모트', '사무실에 가지 않고도 휴대폰으로 컴퓨터 일을 처리합니다.']])}`)
+ sec('ink', `<h2>기존 소프트웨어와 다른 점</h2><p class="lead">소프트웨어를 만드는 데는 많은 사람과 돈이 필요했습니다. 그래서 광고를 넣거나, 구독료를 받거나, 일부 기능을 유료로 파는 방식이 자리 잡았습니다. 그 결과 간단한 문서 하나를 볼 때도 광고를 보거나 결제해야 하는 일이 많아졌습니다.</p><p class="lead">순수소프트는 광고를 넣지 않고 구독료도 받지 않습니다. 가족에게 권할 수 있는 앱을 만드는 것이 저희의 기준입니다.</p>${compare}`)
+ sec('grn', `<h2>오픈소스 생태계와 함께 성장합니다</h2><p class="lead">순수소프트의 앱은 많은 개발자가 공개한 오픈소스 덕분에 만들 수 있었습니다. 앱 안에 사용한 오픈소스의 이름과 라이선스를 모두 적었습니다. 저희가 찾은 문제와 고친 코드도 원래 프로젝트에 보내서, 다른 사람들도 함께 쓸 수 있게 하고 있습니다.</p><div class="act"><a class="btn w2" href="#open-source">사용한 오픈소스 보기</a></div>`)
+ sec('wht', `<h2>저희가 지키는 것</h2>${table(null, [['광고', '앞으로도 광고와 유료 구독을 넣지 않겠습니다.'], ['개인정보', '앱에 필요하지 않은 권한은 요청하지 않습니다. 순수오피스와 순수CAD는 인터넷 권한도 없습니다.'], ['파일', '고친 문서는 기본으로 사본에 저장합니다. 저장하면서 달라지는 내용이 있으면 먼저 알립니다.'], ['한계', '아직 되지 않는 기능은 제품 소개에 그대로 적습니다.']])}`)
+ sec('sky', `<h2>의견을 보내 주세요</h2><p class="lead">써 보고 불편한 점이나 필요한 기능이 있으면 알려 주세요. 다음에 무엇을 만들지 정하는 데 큰 도움이 됩니다.</p><p class="lead">${mail}</p>`);

/* 오픈소스 */
export const openSource = sec('grn', `<h1>오픈소스 생태계 덕분입니다</h1><p class="lead">순수소프트의 앱은 여러 개발자가 공개한 엔진을 바탕으로 만들었습니다. 실제 문서와 도면에 맞게 고쳐서 쓰고 있으며, 고친 부분에 대한 책임은 저희에게 있습니다.</p>`)
+ sec('wht', `<h2>사용한 오픈소스</h2>${table(['쓰임', '이름', '라이선스'], [
  ['한글 문서', gh('edwardkim/rhwp', 'rhwp'), 'MIT'], ['워드', gh('storytold/wordcraft', 'WordCraft'), 'MIT'], ['엑셀', gh('storytold/gridcraft', 'GridCraft'), 'MIT'], ['파워포인트', gh('storytold/deckcraft', 'DeckCraft'), 'MIT'], ['PDF', gh('storytold/pdfcraft', 'PdfCraft'), 'MIT'],
  ['도면', gh('storytold/cadcraft', 'CADCraft'), 'MIT 또는 Apache 2.0'], ['DWG 읽기와 쓰기', gh('storytold/acadrust', 'acadrust'), 'MPL 2.0'], ['DGN V7 읽기', gh('OSGeo/gdal', 'GDAL dgnlib') + ' 일부', 'MIT'],
  ['3D 형상 계산', gh('Open-Cascade-SAS/OCCT', 'Open CASCADE'), 'LGPL 2.1'], ['3D 화면', gh('mrdoob/three.js', 'three.js'), 'MIT'], ['이 홈페이지', gh('litehtml/litehtml', 'litehtml'), 'BSD 3-Clause'], ['글꼴', gh('orioncactus/pretendard', 'Pretendard'), 'SIL OFL 1.1']])}`)
+ sec('tint', `<h2>오픈소스에 기여한 내용</h2><p class="lead">저희는 이 프로젝트들의 관리자가 아니라 사용자입니다. 앱을 만들면서 고친 내용을 나누어 보내고 있습니다.</p>${table(null, [
  ['rhwp', `취소선이 실선으로 저장되도록 고친 ${gh('edwardkim/rhwp/pull/10390', '코드')}가 반영되었습니다. ${gh('edwardkim/rhwp/issues/10384', '표 칸 안의 그림이 밀려나는 문제')}와 ${gh('edwardkim/rhwp/issues/10383', '오래된 문서의 수식 배치 문제')}를 알렸고, 수식 문제는 원래 프로젝트에서 고쳤습니다.`],
  ['CADCraft', `굵은 폴리선, 외부 참조 경로 표시, 가리기 객체, 파일 읽기 속도를 고친 코드가 반영되었습니다. ${gh('storytold/cadcraft/pulls?q=is%3Apr+author%3Ajwgo', '보낸 코드 모두 보기')}`],
  ['acadrust', '고친 파일을 MPL 2.0에 따라 공개하고, 수정 내용을 앱 안 라이선스 화면에 넣었습니다.']])}`);

export const blog = sec('wht', `<h1>블로그</h1><p class="lead">앱을 만든 이유와 만드는 과정을 적습니다.</p><div class="act">${posts.map(post).join('')}</div>`);
export const article = p => { const n = posts[(posts.indexOf(p) + 1) % posts.length]; return `<div class="art"><a class="lk" href="#blog">블로그</a><h1>${p.title}</h1><p class="lead">${p.lead}</p><p class="mut">${p.tag}, ${p.date}</p>${p.body}</div>` + sec('tint', `<p>이어서 읽기</p>${post(n)}`); };

export const footer = `<div class="ink"><div class="w" style="padding-top:64px;padding-bottom:36px"><div class="foot"><div><img src="img/logo-dark.svg" alt="순수소프트" style="width:132px;height:40px"><p class="mut" style="margin-top:14px;max-width:360px">매일 쓰는 앱을 광고 없이 만듭니다.</p><a href="mailto:supasoft@naver.com">supasoft@naver.com</a></div>
<div><b>제품</b>${products.map(p => `<a href="#${p.id}">${p.name}</a>`).join('')}</div><div><b>순수소프트</b><a href="#story">소개</a><a href="#open-source">오픈소스</a><a href="#blog">블로그</a></div><div><b>받기</b>${products.filter(p => p.store).map(p => `<a href="${p.store}">${p.name}</a>`).join('')}</div></div>
<p class="mut" style="margin-top:44px;font-size:14px">순수오피스는 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. Microsoft, Word, Excel, PowerPoint는 Microsoft 그룹사의 상표입니다. 한글, 한컴, HWP, HWPX는 ㈜한글과컴퓨터의 상표입니다. DWG는 Autodesk, Inc.의 상표입니다. Google Play는 Google LLC의 상표입니다. 그 밖의 이름은 각 소유자의 상표입니다. 순수소프트의 앱은 독립 앱이며 이들 회사와 제휴하거나 후원 또는 승인을 받지 않았습니다.</p></div></div>`;
