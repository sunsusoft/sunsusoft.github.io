// pages.js: 사이트의 글과 화면 구성. 여기서 만든 HTML을 litehtml이 그대로 조판합니다.
import { products } from './products.js';
import { posts, tags, date, iso } from './posts.js';
import { topics } from './meta.js';

const sec = (cls, body) => `<div class="s ${cls}"><div class="w">${body}</div></div>`;
const cards = (n, a) => `<div class="g${n}">${a.map(([h, p]) => `<div class="card"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`;
const table = (head, rows) => `<table>${head ? `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const pic = (n, alt, cls = '') => `<img class="${cls}" src="img/${n}.webp" alt="${alt}">`;
const two = (h, body) => `<div class="two"><h2>${h}</h2><div>${body}</div></div>`;
const row = (img, h, p, flip) => `<div class="ft ${flip ? 'rv' : ''}"><div class="im">${img}</div><div class="tx"><h3>${h}</h3><p>${p}</p></div></div>`;
const gh = (path, name) => `<a class="lk" href="https://github.com/${path}">${name}</a>`;
// 문의를 받는 사람. 메일 주소는 여기에서만 고칩니다
export const people = [{ on: '안드로이드', name: 'ian', mail: 'ian@sunsusoft.com' }, { on: 'iOS', name: 'estaid', mail: 'estaid@sunsusoft.com' }];
const [ian, estaid] = people, mail = p => `<a class="lk" href="mailto:${p.mail}">${p.mail}</a>`, care = p => p.id === 'scanner' ? [estaid] : p.apple ? [ian, estaid] : [ian];
// 받기 단추. 스토어가 둘이면 단추도 둘입니다
const stores = (p, cls = '') => [[p.apple, 'App Store'], [p.play, 'Google Play']].filter(x => x[0]).map(([u, n]) => `<a class="btn${cls}" href="${u}">${n}에서 받기</a>`).join('');
const both = p => p.apple && p.play;
const by = id => products.find(p => p.id === id);

const opens = () => `<div class="g3 ps">${picked(['post-debt', 'post-freeride', 'post-paradox', 'post-gpl-korea', 'post-fork', 'post-pay']).map(p => post(p)).join('')}</div>`;
const post = (p, big) => `<a class="post ${big ? 'bg' : ''}" href="#${p.id}">${pic(p.img, '')}<div><span>${p.tag}</span><h3>${p.title}</h3><p>${p.lead}</p></div></a>`;
const picked = ids => ids.map(id => posts.find(p => p.id === id));

/* 머리글 */
export const header = (cur, dark) => `<div class="hd ${dark ? 'dk' : ''}"><a class="lg" href="#home"><img src="img/logo-${dark ? 'paper' : 'ink'}.svg" alt="순수소프트"></a><div>${[['products', '제품'], ['story', '소개'], ['open-source', '오픈소스'], ['blog', '블로그']].map(([id, n]) => `<a href="#${id}"${id === cur ? ' class="cur"' : ''}>${n}</a>`).join('')}</div></div>`;

/* 메인 */
export const intro = `<h1>인간의 창작을 위한 소프트웨어</h1><p>이제 누구나 소프트웨어를 만들 수 있습니다. 중요한 것은 무엇을, 왜 만드는가입니다. 순수소프트는 사람이 꿈꾸고 창작하는 일을 지원합니다.</p><div class="act"><a class="btn" href="#story">우리의 철학</a><a class="btn w2" href="#products">제품 보기</a></div>`;
export const roots = `<h2>기준을 먼저 정하고 만듭니다</h2><p>순수소프트의 앱에는 광고도, 유료 구독도, 회원 가입도 없습니다. 문서와 도면은 사용자의 기기 안에서 열립니다. 무엇을 하지 않을지를 먼저 정하고, 그 기준 위에서 앱을 만듭니다.</p>`;
export const dream = `<h1>누구나 꿈꾸고 창작하는 세상을 향해</h1><p>순수소프트는 ian과 estaid가 함께하는 창작 활동입니다. 우리는 회사의 형태보다 무엇을 믿고 무엇을 만드는지가 먼저라고 생각합니다. AI 기술로 더 많은 사람이 편하게 살고, 자신의 생각을 실현하기를 바랍니다.</p>`;
export const dive = ['office', 'cad', 'three-d', 'scanner', 'remote'];
const says = Object.fromEntries(products.map(p => [p.id, p.one + (/다$/.test(p.one) ? '.' : '')]));
export const caps = dive.map(by).map(p => `<h2>${p.name}</h2><p class="big">${says[p.id]}</p><div class="act">${p.web ? `<a class="btn w2" href="${p.web}">웹에서 바로 쓰기</a><a class="btn gl" href="#${p.id}">자세히 보기</a>` : `<a class="btn w2" href="#${p.id}">자세히 보기</a>`}${p.store ? (both(p) ? `<a class="btn gl" href="${p.store}">앱 받기</a>` : stores(p, ' gl')) : '<span class="soon">출시 준비 중</span>'}</div>`);

export const change = `<div class="read"><h2>누구나 소프트웨어를 만드는 시대</h2><p>AI는 소프트웨어를 만드는 데 필요했던 자본과 인력의 장벽을 낮추고 있습니다. 큰 조직만 만들 수 있던 오피스와 CAD를 이제 두 사람이 만듭니다.</p><p>만드는 능력이 보편화되면 차이는 철학에서 나옵니다. 무엇을 만들 것인가. 누구를 위해 만들 것인가. 무엇을 하지 않을 것인가. 이 질문에 답하는 일은 여전히 사람의 몫입니다.</p><p>우리는 앞으로 인간의 일이 꿈꾸고 창작하는 데 더 가까워질 것이라고 생각합니다. 순수소프트는 그 일을 지원하는 소프트웨어를 만듭니다.</p></div>`;
export const grove = `<h2>오픈소스 생태계와 함께 성장합니다</h2><p>순수소프트의 앱은 오픈소스 생태계 덕분에 존재합니다. 순수오피스는 rhwp를, 순수CAD는 CADCraft와 acadrust를 기반으로 합니다. 개발 과정에서 발견한 문제와 개선한 코드는 원래 프로젝트에 기여합니다.</p><div class="act"><a class="btn" href="#open-source">사용한 오픈소스</a></div>`;

const none = [['광고', '사용자의 주의를 수익으로 바꾸지 않습니다.'], ['유료 구독', '기능을 요금제로 나누지 않습니다.'], ['회원 가입', '설치하면 모든 기능을 바로 사용할 수 있습니다.'], ['인터넷 연결', '순수오피스와 순수CAD에는 인터넷에 연결하는 기능이 없습니다. 파일은 기기 안에 머무릅니다.']];
export const homeEnd = sec('wht', `<h2>우리가 넣지 않기로 한 것</h2><div class="g4 zero">${none.map(([a, b], i) => `<div class="card">${pic('z-' + (i + 1), '0')}<h3>${a}</h3><p>${b}</p></div>`).join('')}</div>`)
+ sec('wht s0', two('광고와 구독이 없는 이유', `<p class="lead">기존 소프트웨어 산업은 개발에 든 비용을 회수하기 위해 광고와 구독을 선택했습니다. 그 결과 문서 하나를 여는 데에도 광고를 보고 요금을 내야 하는 환경이 만들어졌습니다.</p><p class="lead">AI와 오픈소스는 이 전제를 바꿨습니다. 적은 인원으로도 완성도 있는 소프트웨어를 만들 수 있다면, 사용자의 시간과 주의를 비용으로 요구할 이유가 없습니다.</p><div class="act"><a class="btn k" href="#story">우리의 철학</a></div>`))
+ sec('tint', `<h2>블로그</h2><div class="g3 ps">${picked(['post-change', 'post-gear', 'post-redact', 'post-snap', 'post-undo', 'post-tree']).map(p => post(p)).join('')}</div><div class="act"><a class="btn w2" href="#blog">글 ${posts.length}편 모두 보기</a></div>`);

/* 제품 */
const get = p => `${p.web ? `<a class="btn k" href="${p.web}">웹에서 바로 쓰기</a>` : ''}${p.store ? `${stores(p)}${p.site ? `<a class="btn w2" href="${p.site}">도움말</a>` : ''}` : ''}`;
const SHOT = { office: ['office', 22], cad: ['cad', 37], 'three-d': ['gear', 30], scanner: ['scan', 31], remote: ['remote', 32] };
const tile = p => `<a class="tl ${p.id === 'office' ? 'lt' : ''}" href="#${p.id}">${pic(`film/${SHOT[p.id][0]}/l${SHOT[p.id][1]}`, p.name, 'wide') + pic('r-' + p.id, '', 'tall')}<div><b>${p.name}</b><span>${says[p.id]}</span>${p.store ? '' : '<i>출시 준비 중</i>'}</div></a>`;
export const productsPage = `<div class="s top pt"><div class="w"><h1>제품</h1><p class="lead">문서와 도면, 설계와 원격 작업까지. 창작에 필요한 기본 도구를 만듭니다.</p></div></div>`;
export const scene = ([h, t]) => `<h2>${h}</h2><p>${t}</p>`;

export const productTop = (p, light) => `<h1>${p.title}</h1><p>${p.lead}</p><div class="act">${p.web ? `<a class="btn${light ? '' : ' w2'}" href="${p.web}">웹에서 바로 쓰기</a>` : ''}${!p.store ? '<span class="soon">출시 준비 중</span>' : `${stores(p, light ? (p.web ? ' w2' : '') : ' w2')}${p.site && !both(p) ? `<a class="btn ${light ? 'w2' : 'gl'}" href="${p.site}">도움말</a>` : ''}`}</div>`;
const uses = p => sec('wht s0', `<h2>이럴 때 씁니다</h2><div class="uses">${p.uses.map(([h, l]) => `<div class="us"><h3>${h}</h3><div>${l.map((t, i) => `<div class="st"><div><i>${i + 1}</i></div><p>${t}</p></div>`).join('')}</div></div>`).join('')}</div>`);
export const productBody = (p, next) => {
  const shown = p.feats.filter(f => f[2]), rest = p.feats.filter(f => !f[2]);
  return sec('wht', two('만든 이유', `<p class="lead">${p.why}</p>`))
    + (p.ios ? sec('wht s0', two(p.ios[2], `<p class="lead">${p.ios[3]}</p>`) + pic(p.ios[0], p.ios[1], 'full gp')) : '')
    + sec('wht s0', shown.map((f, i) => row(pic(f[2], f[3]), f[0], f[1], i % 2)).join('') + (rest.length ? cards(rest.length > 1 ? 2 : 1, rest) : '') + (p.store && !p.draw ? '' : '<p class="mut note">이해를 돕기 위한 이미지이며 실제 앱 화면과 다를 수 있습니다.</p>'))
    + (p.wide ? sec('wht s0', pic(p.wide[0], p.wide[1], 'full')) : '') + uses(p)
    + sec('ink', `<h2>개인정보와 안전</h2>${cards(3, p.keep)}`)
    + sec('wht', `<h2>주요 기능</h2>${table(null, p.spec)}`)
    + (p.diff ? sec('wht s0', `<h2>기기별 지원</h2><p class="lead">주요 기능 가운데 일부는 아직 안드로이드에서만 지원합니다.</p>${table(['', '아이폰과 아이패드', '안드로이드'], p.diff)}`) : '')
    + sec('wht s0', two('자주 묻는 질문', [...p.faq, ['찾는 답이 없다면', `${care(p).map(c => `${c.on} 담당 ${c.name}(${mail(c)})`).join(', ')}에게 보내 주세요. 기기 이름과 앱 버전을 함께 적어 주시면 더 빨리 확인할 수 있습니다.`]].map(([q, a]) => `<div class="q"><h3>${q}</h3><p>${a}</p></div>`).join('')))
    + sec('tint', `<h2>관련 글</h2>${grid(p.read.map(id => posts.find(x => x.id === 'post-' + id)))}<div class="act"><a class="btn w2" href="#${tags.find(t => t.name === p.blog).id}">${p.blog} 글 모두 보기</a></div>`)
    + (p.store ? `<div class="s wht get"><div class="w"><h2>${p.name}</h2><p class="lead">${p.on}</p><div class="act">${get(p)}</div></div></div>` : '')
    + sec('wht nxt', `<h2>다음 제품</h2><div class="tls">${tile(next)}</div>`);
};

/* 소개 */
const compare = table(['', '기존 방식', '순수소프트'], [
  ['수익 구조', '광고 노출, 구독료, 기능별 결제', '광고와 유료 구독을 도입하지 않습니다'],
  ['사용자 정보', '회원 가입과 사용 기록 수집', '회원 가입이 없고, 필요하지 않은 권한은 요청하지 않습니다'],
  ['오픈소스', '사용 여부를 알기 어렵습니다', '이름과 라이선스를 공개하고 개선한 코드를 기여합니다'],
  ['개발 규모', '많은 인력과 자본', '두 사람과 AI, 그리고 오픈소스 생태계']]);
const rules = [
  ['인간의 창작을 지원합니다', '도구의 목적은 사람이 하려는 일을 돕는 데 있습니다. 반복적인 작업을 줄여 생각하고 창작하는 시간을 늘리는 것을 가장 중요한 기준으로 삼습니다.'],
  ['사용자의 시간과 주의를 존중합니다', '광고를 넣지 않고 기능을 요금제로 나누지 않습니다. 소프트웨어는 사용자가 일을 끝낼 때까지 방해하지 않아야 합니다.'],
  ['데이터의 주인은 사용자입니다', '필요하지 않은 권한은 요청하지 않습니다. 순수오피스와 순수CAD에는 인터넷에 연결하는 기능이 없고, 순수스캐너는 문서를 기기 안에서만 처리합니다.'],
  ['생태계에 돌려줍니다', '우리의 앱은 수많은 개발자가 공개한 코드를 기반으로 합니다. 사용한 오픈소스를 모두 밝히고, 개선한 코드는 원래 프로젝트에 기여합니다.'],
  ['한계를 숨기지 않습니다', '지원하지 않는 기능과 저장할 때 달라지는 내용을 미리 알립니다. 아직 검증하지 못한 기능은 그 사실을 그대로 적습니다.']];
const asks = [
  ['광고도 유료 구독도 없이 어떻게 유지하나요?', '비용이 적은 구조를 골랐기 때문입니다. 서버를 거의 두지 않아 사용자가 늘어도 비용이 크게 늘지 않습니다. 두 사람의 시간과 스토어 등록 비용, 개발 도구의 이용료는 저희가 냅니다. 자세한 내용은 <a class="lk" href="#post-free">무료라는 말의 네 가지 의미</a>에 적었습니다.'],
  ['두 사람이 만든 앱을 믿고 써도 되나요?', '문서를 저희 서버에 맡기지 않는 구조라서, 저희가 멈추더라도 설치한 앱은 계속 동작하고 문서는 다른 프로그램에서도 열립니다. 두 사람이라서 할 수 없는 일은 <a class="lk" href="#post-two-people">두 사람이 할 수 있는 일의 크기</a>에 정리했습니다.'],
  ['AI가 쓴 코드는 어떻게 검증하나요?', '실제 문서와 도면으로 확인하고, 저장한 파일을 다시 열어 처음과 같은지 비교하고, 경계에 있는 값을 일부러 넣어 봅니다. 방법은 <a class="lk" href="#post-verify">AI가 작성한 코드를 검증하는 방법</a>에서 예와 함께 설명합니다. 검증하지 못한 기능은 검증하지 못했다고 적습니다.'],
  ['문의하면 답을 받을 수 있나요?', `메일로 받고 있습니다. 안드로이드 앱은 ian(${mail(ian)}), iOS 앱은 estaid(${mail(estaid)})가 담당합니다. 다만 두 사람이라 전화 상담은 하지 못하고, 하루 안에 답한다고 약속하기도 어렵습니다. 열리지 않는 파일이 있다면 개인정보를 지운 예제와 함께 기기 이름, 앱 버전을 적어 주시면 훨씬 빨리 확인할 수 있습니다.`],
  ['블로그의 글도 직접 쓰나요?', '무엇을 다룰지와 어떤 생각을 담을지는 저희가 정하고, 문장의 대부분은 AI와 함께 씁니다. 과정과 규칙은 <a class="lk" href="#post-this-blog">이 블로그는 AI와 함께 씁니다</a>에 밝혀 두었습니다.']];
const does = table(['단계', 'AI가 맡는 일', '사람이 하는 일'], [
  ['정하기', '비슷한 문제를 다룬 자료를 찾고 선택지를 정리합니다', '무엇을 만들고 무엇을 만들지 않을지 정합니다'],
  ['만들기', '코드의 초안을 쓰고 파일 형식을 분석합니다', '방향이 맞는지 살피고 고칩니다'],
  ['확인하기', '빠진 경우를 찾고 검사를 만듭니다', '실제 문서와 도면으로 확인하고, 맞는 답이 무엇인지 정합니다'],
  ['내보내기', '바뀐 내용을 정리합니다', '이 정도면 내보내도 되는지 결정하고 책임집니다']]);
export const thoughts = [
  ['구현이 쉬워질수록 판단이 중요해집니다', 'AI는 많은 자본과 인력이 필요했던 일을 한두 사람이 할 수 있게 했습니다. 남는 것은 어떤 문제를 풀 것인지, 누구를 위한 것인지, 무엇을 하지 않을 것인지 정하는 일입니다.'],
  ['인간은 본질적인 일에 가까워집니다', 'AI가 더 많은 일을 맡을수록 사람에게는 꿈꾸고 상상하고 창작하는 시간이 남습니다. 우리는 이 일을 지원하는 도구를 만듭니다.']].map(scene);
export const story = sec('wht', `<h2>우리의 원칙</h2><div class="rules">${rules.map(([h, t], i) => `<div class="ru"><i>${i + 1}</i><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>`)
+ sec('tint', two('AI와 일하는 방식', '<p class="lead">우리는 개발의 모든 과정에 AI를 활용합니다. AI는 코드의 초안을 작성하고, 파일 형식을 분석하고, 사람이 놓친 경우를 찾습니다.</p><p class="lead">무엇을 만들지 결정하고, 결과를 검증하고, 책임지는 일은 사람이 합니다. 우리는 이 역할의 구분이 앞으로 더 중요해질 것이라고 생각합니다.</p>') + does)
+ sec('wht s1', `${two('기존 산업과 다른 구조', '<p class="lead">소프트웨어를 만드는 데는 많은 사람과 돈이 필요했고, 광고와 구독은 그 비용을 회수하는 방법이었습니다. 순수소프트는 두 사람이 AI와 오픈소스를 기반으로 개발합니다. 비용 구조가 다르기 때문에 다른 선택을 할 수 있습니다.</p>')}${compare}`) + '<!--demo:flow:free-->'
+ sec('wht', row(pic('r-tree', '물가에 선 나무'), '오픈소스 생태계와 함께 성장합니다', '순수소프트의 앱은 오픈소스 생태계 덕분에 존재합니다. 우리가 사용한 코드를 밝히고, 개선한 코드를 다시 공개하는 것이 이 생태계를 유지하는 방법이라고 생각합니다.</p><p class="act"><a class="btn k" href="#open-source">사용한 오픈소스</a>'))
+ sec('tint', `<h2>창작을 위한 기본 도구</h2><div class="rows">${products.map(p => `<a class="rw" href="#${p.id}">${pic('r-' + p.id, p.name)}<div><b>${p.name}</b><span>${says[p.id]}</span></div></a>`).join('')}</div>`)
+ sec('wht', two('자주 받는 질문', asks.map(([h, t]) => `<div class="q"><h3>${h}</h3><p>${t}</p></div>`).join('')))
+ sec('tint', two('의견과 제안', `<p class="lead">제품에 대한 의견과 오류 제보, 협업 제안을 기다립니다. 보내 주신 의견은 다음 개발의 우선순위를 정하는 데 반영합니다. 사용하시는 기기에 맞는 담당자에게 보내 주세요.</p>${people.map(p => `<div class="q"><h3>${p.on} 담당 ${p.name}</h3><p>${products.filter(x => care(x).includes(p)).map(x => x.name).join(', ')}<br>${mail(p)}</p></div>`).join('')}`));

/* 오픈소스 */
export const openTop = `<h1>오픈소스 생태계와 함께 성장합니다</h1><p>순수소프트의 앱은 오픈소스 생태계 덕분에 만들 수 있었습니다. 공개된 엔진을 기반으로 실제 문서와 도면에 맞게 개선해 사용하며, 수정한 부분에 대한 책임은 우리에게 있습니다.</p>`;
export const openMore = scene(['열두 개의 프로젝트가 우리 앱을 이룹니다', '한글 문서를 여는 rhwp부터 이 글의 글꼴인 Pretendard까지, 저마다 다른 사람들이 가꾸어 온 프로젝트입니다. 이름을 누르면 원래 프로젝트로 이동합니다.']);
export const isles = [['rhwp', 'MIT', 'edwardkim/rhwp'], ['CADCraft', 'MIT', 'storytold/cadcraft'], ['acadrust', 'MPL 2.0', 'storytold/acadrust'], ['Open CASCADE', 'LGPL 2.1', 'Open-Cascade-SAS/OCCT'], ['three.js', 'MIT', 'mrdoob/three.js'], ['litehtml', 'BSD', 'litehtml/litehtml'], ['WordCraft', 'MIT', 'storytold/wordcraft'], ['GridCraft', 'MIT', 'storytold/gridcraft'], ['DeckCraft', 'MIT', 'storytold/deckcraft'], ['PdfCraft', 'MIT', 'storytold/pdfcraft'], ['Pretendard', 'OFL', 'orioncactus/pretendard'], ['GDAL', 'MIT', 'OSGeo/gdal']].map(([n, l, u]) => [n, l, 'https://github.com/' + u]);
export const openSource = sec('wht s1', `<h2>사용한 오픈소스</h2>${table(['쓰임', '이름', '라이선스'], [
  ['한글 문서', gh('edwardkim/rhwp', 'rhwp'), 'MIT'], ['워드', gh('storytold/wordcraft', 'WordCraft'), 'MIT'], ['엑셀', gh('storytold/gridcraft', 'GridCraft'), 'MIT'], ['파워포인트', gh('storytold/deckcraft', 'DeckCraft'), 'MIT'], ['PDF', gh('storytold/pdfcraft', 'PdfCraft'), 'MIT'],
  ['도면', gh('storytold/cadcraft', 'CADCraft'), 'MIT 또는 Apache 2.0'], ['DWG 읽기와 쓰기', gh('storytold/acadrust', 'acadrust'), 'MPL 2.0'], ['DGN V7 읽기', gh('OSGeo/gdal', 'GDAL dgnlib') + ' 일부', 'MIT'],
  ['3D 형상 계산', gh('Open-Cascade-SAS/OCCT', 'Open CASCADE'), 'LGPL 2.1'], ['순수3D 화면', gh('mrdoob/three.js', 'three.js'), 'MIT'], ['홈페이지의 글', gh('litehtml/litehtml', 'litehtml'), 'BSD 3-Clause'], ['홈페이지의 장면', '<a class="lk" href="https://www.blender.org">Blender</a>', 'GPL 3.0. 도구로만 사용'], ['글꼴', gh('orioncactus/pretendard', 'Pretendard'), 'SIL OFL 1.1']])}`) + '<!--demo:flow:debts-->'
+ sec('tint', `<h2>기여한 내용</h2><p class="lead">우리는 이 프로젝트들의 관리자가 아닌 사용자입니다. 앱을 개발하면서 개선한 내용을 정리해 원래 프로젝트에 보내고 있습니다.</p>${table(null, [
  ['rhwp', `취소선이 실선으로 저장되도록 고친 ${gh('edwardkim/rhwp/pull/10390', '코드')}가 반영되었습니다. ${gh('edwardkim/rhwp/issues/10384', '표 칸 안의 그림이 밀려나는 문제')}와 ${gh('edwardkim/rhwp/issues/10383', '오래된 문서의 수식 배치 문제')}를 알렸고, 수식 문제는 원래 프로젝트에서 고쳤습니다.`],
  ['CADCraft', `굵은 폴리선, 외부 참조 경로 표시, 가리기 객체, 파일 읽기 속도를 고친 코드가 반영되었습니다. ${gh('storytold/cadcraft/pulls?q=is%3Apr+author%3Ajwgo', '보낸 코드 모두 보기')}`],
  ['acadrust', '고친 파일을 MPL 2.0에 따라 공개하고, 수정 내용을 앱 안 라이선스 화면에 넣었습니다.']])}`)
+ sec('wht', `<h2>라이선스가 요구하는 것</h2><p class="lead">오픈소스는 조건이 붙은 코드입니다. 저희가 쓰는 라이선스가 무엇을 요구하고, 어떻게 지키는지 정리했습니다.</p>${table(['라이선스', '요구하는 것', '지키는 방법'], [
  ['MIT, BSD', '저작권 표시와 허가 문구를 함께 전달', '앱 안의 라이선스 화면에 이름과 전문을 표시합니다'],
  ['Apache 2.0', '위의 내용과 고친 파일의 변경 표시', 'CADCraft는 MIT와 Apache 2.0 가운데 고를 수 있습니다'],
  ['MPL 2.0', '고친 파일의 소스 공개', 'acadrust에서 고친 파일을 공개했습니다'],
  ['LGPL 2.1', '고친 라이브러리의 소스와 바꾸어 쓸 수 있는 방법', '앱 안의 라이선스 화면에 이름과 전문을 표시합니다'],
  ['SIL OFL 1.1', '글꼴과 함께 라이선스 전달', '홈페이지 소스에 라이선스 전문을 넣었습니다']])}<p class="mut note">네 가지 라이선스의 차이는 <a class="lk" href="#post-license">오픈소스 라이선스 비교</a>에서 자세히 설명합니다. 빠진 이름이나 잘못된 표시를 발견하시면 알려 주세요.</p>`)
+ sec('tint', `<h2>함께 고치는 방법</h2>${cards(3, [['열리지 않는 파일을 알려 주세요', `개인정보를 지운 예제 파일을 보내 주시면 확인합니다. 안드로이드 앱은 ${mail(ian)}, iOS 앱은 ${mail(estaid)}으로 보내 주세요. 엔진에서 고쳐야 할 문제라면 원래 프로젝트에도 전달합니다.`], ['원래 프로젝트에 직접 참여할 수 있습니다', '위의 이름을 누르면 각 프로젝트로 이동합니다. 처음이라면 <a class="lk" href="#post-report">버그 보고서 쓰는 법</a>이 도움이 됩니다.'], ['이 홈페이지의 소스도 공개되어 있습니다', `${gh('sunsusoft/sunsusoft.github.io', '저장소')}에서 코드를 읽고 가져다 쓸 수 있습니다. 구조는 <a class="lk" href="#post-source">이 홈페이지는 어떻게 만들어졌나</a>에서 설명합니다.`]])}`)
+ sec('wht', `<h2>오픈소스에 대한 글</h2>${opens()}<div class="act"><a class="btn w2" href="#blog-open">오픈소스 글 모두 보기</a></div>`);

/* 블로그 */
const grid = (list, cls = '') => `<div class="g3 ps ${cls}">${list.map(p => post(p)).join('')}</div>`;
const of = k => posts.filter(p => p.tag === k.name);
const tabs = k => `<div class="tabs"><a href="#blog"${k ? '' : ' class="cur"'}>전체 ${posts.length}</a>${tags.map(t => `<a href="#${t.id}"${t === k ? ' class="cur"' : ''}>${t.name} ${of(t).length}</a>`).join('')}</div>`;
export const blogHero = `<h1>만들면서 생각한 것을 기록합니다</h1><p>소프트웨어와 창작, 그리고 우리가 만드는 도구에 대한 글 ${posts.length}편입니다. 어려운 내용은 움직이는 그림으로 설명합니다. 표지를 누르면 글이 열립니다.</p>`;
export const blogTop = k => `<div class="s top bh"><div class="w">${k ? `<p class="by"><a class="lk" href="#blog">블로그</a></p><h1>${k.name}</h1><p class="lead tp">${topics[k.id][0]}. ${topics[k.id][1]}</p>` : '<h2>블로그</h2>'}${tabs(k)}</div></div>`;
// 글 목록. q는 찾는 말, n은 보여 줄 수
export const blogFind = (k, q) => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return (k ? of(k) : posts).filter(p => { const s = (p.title + ' ' + p.lead + ' ' + p.tag).toLowerCase(); return w.every(x => s.includes(x)); }); };
export const blogList = (list, n, big) => `<div class="w bl">${list.length ? (big ? post(list[0], true) : '') + grid(list.slice(big ? 1 : 0, n), 'ls') : '<p class="mut">찾는 글이 없습니다. 다른 말로 찾아 보세요.</p>'}</div>`;
export const articleTop = p => { const k = tags.find(t => t.name === p.tag); return `<div class="art"><p class="by"><a class="lk" href="#blog">블로그</a> <a class="lk" href="#${k.id}">${p.tag}</a></p><h1>${p.title}</h1><p class="lead">${p.lead}</p><p class="mut">${date}, 읽는 데 약 ${p.min}분</p></div>${p.img.startsWith('r-') ? `<div class="w cv">${pic(p.img, '', 'full')}</div>` : ''}`; };
export const articleEnd = p => { const same = posts.filter(x => x.tag === p.tag && x !== p), i = posts.indexOf(p), more = [...same.slice(posts.filter(x => x.tag === p.tag).indexOf(p) % Math.max(1, same.length)), ...same, ...posts.slice(i + 1), ...posts].filter((x, n, a) => x !== p && a.indexOf(x) === n).slice(0, 3); const made = products.find(x => x.blog === p.tag); return (made ? sec('wht s1', `<div class="rows mk"><a class="rw" href="#${made.id}">${pic('r-' + made.id, made.name)}<div><b>${made.name}</b><span>${says[made.id]}</span></div></a></div>`) : '') + sec('tint', `<h2>이어서 읽기</h2>${grid(more)}`); };

export const footer = `<div class="ink"><div class="w" style="padding-top:64px;padding-bottom:36px"><div class="foot"><div class="me"><img src="img/logo-paper.svg" alt="순수소프트" style="width:138px;height:30px"><p class="mut" style="margin-top:20px;max-width:360px">인간의 창작을 위한 소프트웨어</p>${people.map(p => `<a href="mailto:${p.mail}">${p.on} ${p.mail}</a>`).join('')}</div>
<div><b>제품</b>${products.map(p => `<a href="#${p.id}">${p.name}</a>`).join('')}</div><div><b>순수소프트</b><a href="#story">소개</a><a href="#open-source">오픈소스</a><a href="#blog">블로그</a></div><div><b>받기</b>${products.filter(p => p.store).map(p => `${p.web ? `<a href="${p.web}">${p.name} (웹)</a>` : ''}<a href="${p.store}">${p.name}</a>`).join('')}</div></div>
<p class="mut" style="margin-top:44px;font-size:14px">순수오피스는 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. Microsoft, Word, Excel, PowerPoint는 Microsoft 그룹사의 상표입니다. 한글, 한컴, HWP, HWPX는 ㈜한글과컴퓨터의 상표입니다. DWG는 Autodesk, Inc.의 상표입니다. Google Play는 Google LLC의 상표입니다. Apple, App Store, iPhone, iPad는 미국과 다른 나라에 등록된 Apple Inc.의 상표입니다. 그 밖의 이름은 각 소유자의 상표입니다. 순수소프트의 앱은 독립 앱이며 이들 회사와 제휴하거나 후원 또는 승인을 받지 않았습니다.</p></div></div>`;
