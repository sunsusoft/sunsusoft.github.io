// build-blog.mjs: 글마다 공유용 페이지(blog/*.html)와 sitemap.xml, feed.xml을 만듭니다. 글을 고친 다음 실행하세요: node build-blog.mjs [사이트 폴더]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = path.resolve(process.argv[2] || '.'), site = 'https://sunsusoft.github.io/';
const { posts, date, write, link } = await import(pathToFileURL(path.join(dir, 'posts.js')));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const [y, m, d] = date.match(/\d+/g), iso = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`, index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const swap = (s, find, to) => { if (!find.test(s)) throw new Error('index.html에서 찾을 수 없음: ' + find); return s.replace(find, () => to); };
const meta = (s, key, v) => swap(s, new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*"`), s.match(new RegExp(`<meta (?:property|name)="${key}" content="`))[0] + esc(v) + '"');
fs.mkdirSync(path.join(dir, 'blog'), { recursive: true });
for (const p of posts) {
  const url = link(p), text = (await write(p)).replace(/<!--demo:[\w:-]+-->/g, '').replace(/href="#(post-[\w-]+)"/g, (_, id) => `href="blog/${id.slice(5)}.html"`).replace(/href="#/g, 'href="./#');
  let s = swap(index, /<title>[^<]*<\/title>/, `<title>${esc(p.title)} | 순수소프트</title>`);
  s = swap(s, /<meta name="claude:search"[^>]*>\n/, ''); s = swap(s, /<meta charset="utf-8">/, `<meta charset="utf-8">\n<base href="../">\n<meta name="route" content="${p.id}">`);
  s = meta(s, 'description', p.lead); s = meta(s, 'og:type', 'article'); s = meta(s, 'og:title', p.title); s = meta(s, 'og:description', p.lead); s = meta(s, 'og:url', url); s = meta(s, 'og:image', `${site}og/${p.img}.jpg`);
  s = swap(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">\n<meta property="article:published_time" content="${iso}">\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.lead, datePublished: iso, image: `${site}og/${p.img}.jpg`, url, inLanguage: 'ko', author: { '@type': 'Organization', name: '순수소프트', url: site } })}</script>`);
  s = swap(s, /<noscript>[\s\S]*<\/noscript>/, `<noscript><article style="max-width:720px;margin:0 auto;padding:40px 20px;line-height:1.8"><h1>${p.title}</h1><p>${p.lead}</p>${text}<p><a href="./">순수소프트 홈페이지</a></p></article></noscript>`);
  fs.writeFileSync(path.join(dir, 'blog', p.id.slice(5) + '.html'), s);
}
fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[site, ...posts.map(link)].map(u => `<url><loc>${u}</loc><lastmod>${iso}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
const when = new Date(iso + 'T09:00:00+09:00').toUTCString();
fs.writeFileSync(path.join(dir, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>순수소프트 블로그</title>\n<link>${site}#blog</link>\n<description>순수소프트의 생각과 제품을 만드는 과정을 기록합니다.</description>\n<language>ko</language>\n<atom:link href="${site}feed.xml" rel="self" type="application/rss+xml"/>\n${posts.map(p => `<item><title>${esc(p.title)}</title><link>${link(p)}</link><guid>${link(p)}</guid><category>${p.tag}</category><pubDate>${when}</pubDate><description>${esc(p.lead)}</description></item>`).join('\n')}\n</channel>\n</rss>\n`);
console.log(`글 ${posts.length}편의 페이지를 만들었습니다.`);
