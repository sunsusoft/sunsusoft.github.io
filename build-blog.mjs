// build-blog.mjs: page.template에 글을 담아 주소마다 완성된 HTML 페이지를 만듭니다. 검색 로봇과 자바스크립트를 끈 브라우저도 같은 글을 읽습니다.
// 만드는 것: index.html, 제품과 섹션(office.html 등), 주제별 목록(blog-*.html), 글(blog/*.html), 404.html, raw.css, sitemap.xml, feed.xml, robots.txt
// 글이나 page.template을 고친 다음 실행하세요: node build-blog.mjs [사이트 폴더]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = path.resolve(process.argv[2] || '.'), load = f => import(pathToFileURL(path.join(dir, f)));
const { posts, tags, date, iso, write, link, url, real, SITE_URL: site } = await load('posts.js');
const { products } = await load('products.js'), P = await load('pages.js'), { about, topics } = await load('meta.js'), { PICS } = await load('pics.js'), { SITE } = await load('sitecss.js');
const page = fs.readFileSync(path.join(dir, 'page.template'), 'utf8'), out = (f, s) => fs.writeFileSync(path.join(dir, f), s);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), plain = s => s.replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\s\u00a0]+/g, ' ').trim();
const cut = (s, n) => { if (s.length <= n) return s; const a = s.slice(0, n), i = Math.max(a.lastIndexOf('다. '), a.lastIndexOf('요. ')); return i > n * .5 ? a.slice(0, i + 2) : a.slice(0, a.lastIndexOf(' ')) + '…'; };

/* 화면이 켜지기 전에 보이는 글. app.js가 같은 글을 litehtml로 다시 그리면서 바꿉니다 */
let first = true;
const dress = html => real(html).replace(/<a (class="[^"]*" )?href="http/g, '<a target="_blank" rel="noopener" $1href="http').replace(/<img ([^>]*?)src="([^"]+)"/g, (m, a, s) => { const q = PICS[s], lazy = first && !/logo/.test(s) ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'; if (!/logo/.test(s)) first = false; return `<img ${/logo/.test(s) ? '' : lazy + ' '}${q ? `width="${q[0]}" height="${q[1]}" ` : ''}${a}src="${s}"`; });
const raw = (html, cls = '', ink = '', tag = 'div') => `<${tag} class="raw"><div class="src${cls && ' ' + cls}"${ink && ` style="color:${ink}"`}>${dress(html)}</div></${tag}>`;
const hero = (id, list, dark) => `<section class="film" style="height:${100 + 105 * (list.length - 1) + 20}svh"><div class="reel world ${dark ? 'dark' : 'light'}" data-tone="${dark ? 'dark' : 'light'}">${list.map((h, i) => `<div class="cap"${i ? ' style="visibility:hidden"' : ''}><div data-cap>${raw(h, 'cf cfs', dark ? '#fff' : '')}</div></div>`).join('')}</div></section>`;
const sheet = html => `<div class="sheet">${html}</div>`, mixed = html => html.split(/<!--demo:[\w:-]+-->/).map(s => raw(s)).join('');
const dark = id => id !== 'office';

const stack = () => products.map((p, i) => `<section class="pan reel world ${dark(p.id) ? 'dark' : 'light'}" data-tone="${dark(p.id) ? 'dark' : 'light'}"><div class="cap"><div data-cap>${raw(dark(p.id) ? P.caps[i] : P.caps[i].replace('btn w2', 'btn').replaceAll('btn gl', 'btn w2'), 'cf cfs', dark(p.id) ? '#fff' : '')}</div></div></section>`).join('');
const empty = fs.readFileSync(path.join(dir, 'home.template'), 'utf8').trim();
const home = () => { let s = empty; const put = (at, html) => { if (!s.includes(at)) throw new Error('home.template에서 찾을 수 없음: ' + at); s = s.replace(at, () => at + html); };
  put('data-in="top"><div data-text>', raw(P.intro, 'dp dps')); put('data-in="low"><div data-text>', raw(P.roots, 'dp dps', '#fff')); put('id="stack">', stack());
  put('id="change">', raw(P.change, '', '#fff')); put('data-tone="light"><div class="cap"><div data-cap>', raw(P.grove, 'ct cts')); put('id="homeEnd">', raw(P.homeEnd)); return s; };
const none = empty.replace('<div data-view="home">', '<div data-view="home" hidden>');
const views = (on, html) => (on === 'home' ? html : none) + '\n' + ['product', 'story', 'open', 'plain'].map(v => v === 'story' ? `<div data-view="story"${on === v ? '' : ' hidden'}><section id="words"${on === v ? ' class="film"' : ''}>${on === v ? html[0] : ''}</section><div class="sheet"><div id="storyFlow">${on === v ? html[1] : ''}</div></div></div>`
  : v === 'open' ? `<div data-view="open"${on === v ? '' : ' hidden'}><section id="openTop"${on === v ? ' class="film"' : ''}>${on === v ? html[0] : ''}</section><div class="sheet"><div id="openFlow">${on === v ? html[1] : ''}</div></div></div>` : `<div data-view="${v}"${on === v ? '' : ' hidden'}>${on === v ? html : ''}</div>`).join('\n');
const inner = s => s.replace(/^<section class="film" style="[^"]*">|<\/section>$/g, '');

/* 검색 엔진에 알리는 정보 */
const org = { '@type': 'Organization', '@id': site + '#org', name: '순수소프트', alternateName: 'Sunsusoft', url: site, logo: { '@type': 'ImageObject', url: site + 'img/icon-512.png', width: 512, height: 512 }, contactPoint: P.people.map(p => ({ '@type': 'ContactPoint', contactType: 'customer support', name: `${p.on} 담당 ${p.name}`, email: p.mail, availableLanguage: 'ko' })), description: about('home').text, sameAs: ['https://github.com/sunsusoft', ...products.filter(p => p.site).map(p => p.site)] };
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: [['순수소프트', site], ...list].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const app = p => ({ '@type': 'MobileApplication', '@id': `${site}${p.id}.html#app`, name: p.name, url: `${site}${p.id}.html`, description: plain(p.lead), image: `${site}og/p-${p.id}.jpg`, operatingSystem: p.id === 'scanner' ? 'iOS 18, iPadOS 18' : p.apple ? 'iOS 16, iPadOS 16, Android' : 'Android', applicationCategory: { office: 'BusinessApplication', cad: 'DesignApplication', 'three-d': 'DesignApplication', scanner: 'BusinessApplication', remote: 'UtilitiesApplication' }[p.id], inLanguage: 'ko', featureList: p.spec.map(([a, b]) => `${a}: ${b}`), publisher: { '@id': site + '#org' }, ...(p.store ? { downloadUrl: p.apple && p.play ? [p.apple, p.play] : p.store, offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } } : {}) });
const faq = p => ({ '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
const graph = (...list) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': list }).replace(/</g, '\\u003c')}</script>`;
const list = (items, name) => ({ '@type': 'ItemList', name, itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: link(p), name: p.title })) });

// 화면이 시작할 때 필요한 모듈을 미리 받도록 적어 둡니다
const deps = new Set(), walk = f => { if (deps.has(f)) return; deps.add(f); for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^import [^\n]*?from '\.\/([\w./-]+)'/gm)) walk(m[1]); }; walk('app.js');
const modules = [...deps].map(f => `<link rel="modulepreload" href="${f}">`).join('\n'), script = '<script type="module" src="app.js"></script>';

function save(file, id, body, { ld = '', head = '', preload = '', text } = {}) {
  const m = about(id), deep = file.includes('/'), d = text || m.text, img = site + m.img, v = (k, s) => `<meta property="${k}" content="${esc(s)}">`;
  const fill = { title: `${deep ? '<base href="../">\n' : ''}<title>${esc(m.title)}</title>`, head: [`<meta name="description" content="${esc(d)}">`, '<meta name="robots" content="max-image-preview:large,max-snippet:-1">', `<link rel="canonical" href="${m.at}">`, v('og:type', m.post ? 'article' : 'website'), v('og:site_name', '순수소프트'), v('og:locale', 'ko_KR'), v('og:title', m.name), v('og:description', d), v('og:url', m.at), v('og:image', img), v('og:image:width', '1200'), v('og:image:height', '630'), v('og:image:alt', m.name), head, ld].filter(Boolean).join('\n'),
    preload: preload + modules + '\n', header: raw(P.header(m.post || m.tag || id === 'blog' ? 'blog' : products.some(p => p.id === id) ? 'products' : id, false)), views: body, footer: raw(P.footer), script };
  first = true; out(file, page.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
}
const film = (id, name) => `<link rel="preload" as="image" href="img/film/${name}/l00.webp" media="(min-width:821px)">\n<link rel="preload" as="image" href="img/film/${name}/s00.webp" media="(max-width:820px)">\n`;

/* 메인, 제품, 섹션 */
const search = `<meta name="claude:search" content="순수소프트 공식 홈페이지입니다. ${esc(about('home').text)} ian과 estaid가 앱을 만드는 이유, 사용한 오픈소스, 글 ${posts.length}편이 있습니다.">`;
save('index.html', 'home', views('home', home()), { head: search, ld: graph({ '@type': 'WebSite', '@id': site + '#web', name: '순수소프트', alternateName: 'Sunsusoft', url: site, inLanguage: 'ko', publisher: { '@id': site + '#org' } }, org) });
const shot = { office: 'office', cad: 'cad', 'three-d': 'gear', scanner: 'scan', remote: 'remote' };
products.forEach((p, i) => { first = true; const b = P.productBody(p, products[(i + 1) % products.length]);
  save(p.id + '.html', p.id, views('product', hero(p.id, [P.productTop(p, !dark(p.id)), ...p.film.map(P.scene)], dark(p.id)) + sheet(raw(b))), { preload: film(p.id, shot[p.id]), ld: graph(app(p), faq(p), crumbs([['제품', site + 'products.html'], [p.name, `${site}${p.id}.html`]]), org) }); });
save('products.html', 'products', views('plain', raw(P.productsPage) + `<div class="stack">${stack()}</div>`), { ld: graph({ '@type': 'ItemList', name: '순수소프트의 앱', itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: app(p) })) }, crumbs([['제품', site + 'products.html']]), org) });
save('story.html', 'story', views('story', [inner(hero('story', [P.dream, ...P.thoughts], true)), mixed(P.story)]), { preload: film('story', 'drop'), ld: graph({ '@type': 'AboutPage', name: about('story').name, url: site + 'story.html', about: { '@id': site + '#org' } }, crumbs([['소개', site + 'story.html']]), org) });
save('open-source.html', 'open-source', views('open', [inner(hero('open', [P.openTop, P.openMore])), mixed(P.openSource)]), { preload: film('open', 'forest'), ld: graph(crumbs([['오픈소스', site + 'open-source.html']]), org) });

/* 블로그: 첫 화면, 주제별 목록, 글 */
save('blog.html', 'blog', views('plain', `<section class="shelf reel world light" data-tone="light"><div class="cap"><div data-cap>${raw(P.blogHero, 'cf cfs')}</div></div></section>` + sheet(raw(P.blogTop()) + raw(P.blogList(posts, posts.length, true)))), { ld: graph({ '@type': 'Blog', '@id': site + 'blog.html#blog', name: '순수소프트 블로그', url: site + 'blog.html', description: about('blog').text, inLanguage: 'ko', publisher: { '@id': site + '#org' } }, crumbs([['블로그', site + 'blog.html']]), org) });
for (const t of tags) { const own = posts.filter(p => p.tag === t.name); save(t.id + '.html', t.id, views('plain', raw(P.blogTop(t)) + raw(P.blogList(own, own.length, false))), { ld: graph({ '@type': 'CollectionPage', name: about(t.id).name, url: site + t.id + '.html', description: topics[t.id][1], inLanguage: 'ko', mainEntity: list(own, t.name) }, crumbs([['블로그', site + 'blog.html'], [t.name, site + t.id + '.html']]), org) }); }
fs.mkdirSync(path.join(dir, 'blog'), { recursive: true });
const kept = new Set(posts.map(p => p.id.slice(5) + '.html')); fs.readdirSync(path.join(dir, 'blog')).forEach(f => { if (!kept.has(f)) fs.unlinkSync(path.join(dir, 'blog', f)); });
for (const p of posts) {
  const text = await write(p), t = tags.find(x => x.name === p.tag), words = plain(text), at = link(p), d = cut(`${p.lead} ${words}`, 155); first = true;
  const body = text.split(/<!--demo:[\w:-]+-->/).filter(s => s.trim()).map((s, i) => `<div class="art bd ${i ? '' : 'b0'}">${s}</div>`).join('');
  save(url(p.id), p.id, views('plain', `<article>${raw(P.articleTop(p).replace(date, `<time datetime="${iso}">${date}</time>`)) + raw(body)}</article>` + raw(P.articleEnd(p))), { text: d, head: `<meta property="article:published_time" content="${iso}T09:00:00+09:00">\n<meta property="article:section" content="${t.name}">`, ld: graph({ '@type': 'BlogPosting', '@id': at + '#post', headline: p.title, description: p.lead, image: `${site}og/${p.img}.jpg`, url: at, mainEntityOfPage: at, datePublished: iso + 'T09:00:00+09:00', dateModified: iso + 'T09:00:00+09:00', inLanguage: 'ko', articleSection: t.name, wordCount: words.split(' ').length, author: { '@id': site + '#org' }, publisher: { '@id': site + '#org' }, isPartOf: { '@id': site + 'blog.html#blog' } }, crumbs([['블로그', site + 'blog.html'], [t.name, site + t.id + '.html'], [p.title, at]]), org) });
}

/* 받는 주소: get/이름. 아이폰과 아이패드는 App Store로, 안드로이드는 Google Play로 보내고, 컴퓨터에서는 QR 코드와 단추를 보여 줍니다. 안드로이드 앱이 아직 없으면 그 사실을 안내합니다 */
const tpl = fs.readFileSync(path.join(dir, 'get.template'), 'utf8');
const WAIT = { scanner: '안드로이드 앱은 아직 출시하지 않았습니다. 안드로이드에서는 순수오피스의 스캔 기능을 사용할 수 있습니다.' };
for (const p of products.filter(p => p.apple)) {
  const v = { id: p.id, name: p.name, one: p.one.replace(/([^.])$/, '$1.'), text: p.play ? '아이폰과 아이패드는 App Store로, 안드로이드는 Google Play로 연결됩니다.' : '아이폰과 아이패드의 App Store로 연결됩니다.', apple: p.apple, play: p.play, web: p.web, wait: WAIT[p.id], site, short: 'sunsusoft.com/get/' + p.id };
  const s = tpl.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, k, t) => v[k] ? t : '').replace('{{scan}}', p.play ? '휴대폰 카메라로 비추면<br>기기에 맞는 스토어가 열립니다.' : '아이폰이나 아이패드로 비추면<br>App Store가 열립니다.').replace(/\{\{(\w+)\}\}/g, (_, k) => esc(v[k]));
  fs.mkdirSync(path.join(dir, 'get', p.id), { recursive: true }); out(`get/${p.id}.html`, s); out(`get/${p.id}/index.html`, s);
}

/* 없는 주소 */
const links = [['./', '첫 화면'], ['products.html', '제품'], ['blog.html', '블로그'], ['story.html', '소개'], ['open-source.html', '오픈소스']].map(([u, n]) => `<a class="btn w2" href="${u}">${n}</a>`).join('');
out('404.html', page.replace(/\{\{(\w+)\}\}/g, (_, k) => ({ title: '<base href="/">\n<title>찾는 페이지가 없습니다 | 순수소프트</title>', head: '<meta name="robots" content="noindex">', header: raw(P.header('', false)), views: `<div style="padding-top:var(--head)">${raw(`<div class="s tint" style="min-height:70vh"><div class="w"><h1>찾는 페이지가 없습니다</h1><p class="lead">주소가 바뀌었거나 잘못 적힌 것일 수 있습니다. 아래에서 다시 찾아 보세요.</p><div class="act">${links}</div></div></div>`)}</div>`, footer: raw(P.footer) })[k] || ''));

// raw.css: sitecss.js를 .raw 안에서만 쓰도록 감쌉니다. 장면 위의 글은 화면 폭에 따라 큰 규칙과 작은 규칙 하나씩을 골라 씁니다
const small = [], big = [], base = SITE.split('\n').filter(l => { if (/^\.m1 /.test(l)) return false; if (!/^\.(cp|cf|ct|dp|pl)s? /.test(l)) return true; for (const [r] of l.matchAll(/[^{}]+\{[^}]*\}/g)) (/^\.(cp|cf|ct|dp|pl)s /.test(r) ? small : big).push(r); }).join('\n');
out('raw.css', `/* build-blog.mjs가 sitecss.js에서 만든 파일입니다. 직접 고치지 마세요 */\n.raw{\n.src{position:relative;word-break:keep-all;overflow-wrap:break-word;-webkit-text-size-adjust:none}\n.top{min-height:0;background:none}\n${base}\n@media (min-width:821px){\n${big.join('\n')}\n}\n@media (min-width:821px) and (max-width:1320px){\n:is(.cf,.ct,.dp) :is(h1,h2){font-size:min(4vw,52px)}:is(.cf,.ct,.dp) p{font-size:18px;margin-top:18px}\n}\n@media (max-width:820px){\n${small.join('\n')}\n}\n}\n`);

/* 검색 로봇과 구독기 */
const order = ['', ...products.map(p => p.id + '.html'), 'products.html', 'story.html', 'open-source.html', 'blog.html', ...tags.map(t => t.id + '.html')], image = u => `<image:image><image:loc>${site}${u}</image:loc></image:image>`;
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[...order.map(f => [site + f, about(f.replace('.html', '') || 'home').img]), ...posts.map(p => [link(p), `og/${p.img}.jpg`])].map(([u, i]) => `<url><loc>${u}</loc><lastmod>${iso}</lastmod>${image(i)}</url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
const when = new Date(iso + 'T09:00:00+09:00').toUTCString();
out('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>순수소프트 블로그</title>\n<link>${site}blog.html</link>\n<description>${esc(about('blog').text)}</description>\n<language>ko</language>\n<atom:link href="${site}feed.xml" rel="self" type="application/rss+xml"/>\n${(await Promise.all(posts.map(async p => `<item><title>${esc(p.title)}</title><link>${link(p)}</link><guid>${link(p)}</guid><category>${p.tag}</category><pubDate>${when}</pubDate><description>${esc(cut(p.lead + ' ' + plain(await write(p)), 400))}</description></item>`))).join('\n')}\n</channel>\n</rss>\n`);
console.log(`글 ${posts.length}편, 주제 ${tags.length}개, 화면 ${products.length + 5}개의 페이지를 만들었습니다.`);
