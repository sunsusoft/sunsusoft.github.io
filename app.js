// app.js: 주소에 따라 화면을 바꾸고, 물과 3D 장면을 손과 스크롤에 잇습니다. 글은 pages.js, products.js, posts.js에 있습니다.
import { Flow, framed } from './flow.js';
import { Deep, warm } from './deep.js';
import { Grow } from './grow.js';
import { Film } from './film.js';
import { isles } from './reels.js';
import { Shelf } from './shelf.js';
import { engine } from './typeset.js';
import * as P from './pages.js';
import { products } from './products.js';
import { posts, tags, write, link, url } from './posts.js';
import { about } from './meta.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = () => innerWidth <= 820;
const size = (big, small) => () => narrow() ? small : big + (innerWidth <= 940 ? ' m3' : innerWidth <= 1064 ? ' m2' : innerWidth <= 1320 ? ' m1' : ''); // 장면 위의 글은 화면이 좁아지는 만큼 단계별로 작아집니다
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
let live = [], ends = [], turn = 0;

// 주소와 화면 이름. blog/gear.html은 post-gear, office.html은 office입니다. 예전의 #주소도 그대로 열립니다
const root = new URL('.', document.baseURI).href;
{ const b = $('base') || document.createElement('base'); b.href = root; document.head.prepend(b); }
const known = id => !!about(id), idOf = href => { if (!href.startsWith(root)) return null; const p = decodeURI(href.slice(root.length)).replace(/[?#].*$/, '').replace(/\.html$/, ''), id = !p || p === 'index' ? 'home' : p.startsWith('blog/') ? 'post-' + p.slice(5) : p; return known(id) ? id : null; };
const here = () => { const h = location.hash.slice(1).replace(/^company$/, 'story'); return h && known(h) ? h : framed ? 'home' : idOf(location.href) || 'home'; };
const keep = () => { try { history.replaceState({ y: Math.round(scrollY) }, ''); } catch {} };
function go(id) { if (framed) { location.hash = id; return; } keep(); history.pushState(null, '', root + (id === 'home' ? '' : url(id))); route(); }
if (!framed && location.hash && known(location.hash.slice(1))) history.replaceState(history.state, '', root + url(location.hash.slice(1)));
if (here() === 'home') warm(innerWidth <= 480);
addEventListener('click', e => {
  if (framed || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.composedPath().find(x => x.tagName === 'A' && x.href), id = a && !a.target && idOf(a.href); if (id) { e.preventDefault(); go(id); }
});
const flow = (el, html, o) => { const f = new Flow(el, html, o); live.push(f); return f; };
const listen = (t, n, f, o) => { t.addEventListener(n, f, o); ends.push(() => t.removeEventListener(n, f, o)); };
const words = (el, html, ink, big = 'cp', small = 'cps') => { const f = flow(el, html, { cls: size(big, small), still: true }); f.tint(ink); return f; };

const nearby = (el, f) => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); f(); } }, { rootMargin: '120% 0px' }); io.observe(el); ends.push(() => io.disconnect()); };
/* 메인 */
function home() {
  const top = $('#deep'), sink = $('#sink'), [ta, tb] = $$('.in', top), put = (e, html) => flow($('[data-text]', e), html, { cls: size('dp', 'dp dps'), still: true }), low = put(tb, P.roots); low.tint('#ffffff'); const deep = new Deep(top, put(ta, P.intro), low); live.push(deep);
  const box = $('#stack'); let tree = null; box.innerHTML = '';
  const track = () => {
    const u = calm.matches && !deep.g ? 0 : -sink.getBoundingClientRect().top / top.offsetHeight, wet = deep.shot && deep.w ? deep.shot(u).base < 40 : u > 1; deep.go?.(clamp(u, 0, 4)); deep.fade?.(u).forEach((k, i) => { const e = [ta, tb][i]; e.style.visibility = k > .3 ? 'visible' : 'hidden'; }); if (top.dataset.tone !== (wet ? 'dark' : 'light')) { top.dataset.tone = wet ? 'dark' : 'light'; tone(); }
    deep.hidden = box.getBoundingClientRect().top <= 0; if (tree) { const H = innerHeight; tree.go(clamp((H * .32 - $('#grove').getBoundingClientRect().top) / (narrow() ? H * 1.25 : H * 1.45))); }
  };
  listen(window, 'scroll', track, { passive: true }); listen(window, 'resize', track); track(); stack(box);
  flow($('#change'), P.change, { read: true }).tint('#ffffff'); words($('#grove [data-cap]'), P.grove, '#17191d', 'ct', 'cts'); flow($('#homeEnd'), P.homeEnd);
  nearby($('#grove'), () => { live.push(tree = new Grow($('#grove .tank'))); track(); });
}

/* 제품 */
/* 렌더링한 장면을 스크롤로 넘기는 첫 화면. html은 차례로 나타나는 글, ink와 tone은 그때의 글자색과 머리글 색입니다 */
function reel(el, id, html, { ink = ['#17191d'], tones = ['light'], extra = '', len = 105, onframe } = {}) {
  const at = (a, i) => a[Math.min(i, a.length - 1)], n = html.length; el.className = 'film'; el.style.height = `${100 + len * (n - 1) + 20}svh`; el.innerHTML = `<div class="reel world ${tones[0]}" data-tone="${tones[0]}">${html.map(() => '<div class="cap"><div data-cap></div></div>').join('')}${extra}</div>`;
  const tank = $('.reel', el), caps = $$('.cap', tank); caps.forEach((c, i) => words($('[data-cap]', c), html[i], at(ink, i), 'cf', 'cfs')); const film = new Film(tank, id, { lead: .09, onframe }); live.push(film);
  const track = () => {
    const u = clamp(-el.getBoundingClientRect().top / (el.offsetHeight - tank.offsetHeight - innerHeight * .2)), r = u * (n - 1); film.go(u);
    caps.forEach((c, i) => { const k = clamp(1.5 - Math.abs(r - i) * 3.1); c.style.opacity = k; c.style.visibility = k > .01 ? 'visible' : 'hidden'; c.style.transform = calm.matches ? '' : `translateY(${(i - r) * 90}px)`; });
    const t = at(tones, Math.round(r)); if (tank.dataset.tone !== t) { tank.dataset.tone = t; tank.classList.toggle('light', t === 'light'); tank.classList.toggle('dark', t === 'dark'); tone(); }
  };
  listen(window, 'scroll', track, { passive: true }); listen(window, 'resize', track); track(); return film;
}
const DARK = { ink: ['#ffffff'], tones: ['dark'] }, look = { office: {}, cad: DARK, 'three-d': DARK, scanner: DARK, remote: DARK }, shot = { office: 'office', cad: 'cad', 'three-d': 'gear', scanner: 'scan', remote: 'remote' };
function product(id) {
  const i = products.findIndex(p => p.id === id), p = products[i], view = $('[data-view=product]'); view.innerHTML = '<section></section><div class="sheet"><div></div></div>';
  reel(view.firstChild, shot[id], [P.productTop(p, !look[id].ink), ...p.film.map(P.scene)], look[id]); flow($('.sheet > div', view), P.productBody(p, products[(i + 1) % products.length]));
}
// 다섯 장면이 차례로 위에 겹쳐집니다. 멀리 있는 장면은 닫고 가까워지면 다시 엽니다
function stack(box) {
  const pans = products.map((p, i) => {
    const dark = look[p.id] === DARK, x = document.createElement('section'); x.className = `pan reel world ${dark ? 'dark' : 'light'}`; x.dataset.tone = dark ? 'dark' : 'light'; x.setAttribute('aria-label', p.name); x.innerHTML = '<div class="cap"><div data-cap></div></div><i class="dim"></i>'; box.append(x); words($('[data-cap]', x), dark ? P.caps[i] : P.caps[i].replace('btn w2', 'btn').replaceAll('btn gl', 'btn w2'), dark ? '#ffffff' : '#17191d'); return { x, id: p.id };
  });
  ends.push(() => pans.forEach(q => q.film?.destroy()));
  const track = () => {
    const H = innerHeight, top = box.getBoundingClientRect().top; pans.forEach((q, i) => {
      const s = -(top + q.x.offsetTop0) / H, over = i < pans.length - 1 ? clamp(s - .45) : 0, near = s > -2.2 && s < 3.4; if (near && !q.film) q.film = new Film(q.x, shot[q.id], { step: 2 }); else if (!near && q.film) { q.film.destroy(); q.film = null; } if (!q.film) return;
      q.film.go((s + .75) / 1.7); const off = over >= 1; if (q.film.off !== off) { q.film.off = off; q.film.wake(1); } q.x.style.transform = over && !calm.matches ? `translateY(${-over * 9}%)` : ''; q.x.style.borderRadius = `${clamp(-s * 4) * (narrow() ? 28 : 44)}px ${clamp(-s * 4) * (narrow() ? 28 : 44)}px 0 0`; q.x.lastChild.style.opacity = over * .55;
    });
  };
  const lay = () => { let y = 0; pans.forEach(q => { q.x.offsetTop0 = y; y += q.x.offsetHeight + parseFloat(getComputedStyle(q.x).marginBottom); }); track(); }; listen(window, 'scroll', track, { passive: true }); listen(window, 'resize', lay); lay();
}
function goods() { const el = $('[data-view=plain]'); el.innerHTML = '<div></div><div class="stack"></div>'; flow(el.firstChild, P.productsPage); stack($('.stack', el)); }
function story() { reel($('#words'), 'drop', [P.dream, ...P.thoughts], { ink: ['#ffffff', '#ffffff', '#17191d'], tones: ['dark', 'dark', 'light'], len: 125 }); mixed($('#storyFlow'), P.story); }
function open() {
  const el = $('#openTop'), wide = new Map(); let tags = [];
  // 섬 위에 이름을 붙입니다. 가까운 섬부터 놓고, 겹치는 이름은 다음 장면까지 숨깁니다
  const onframe = (p, V) => {
    if (!V || !tags.length) return; const f = p * 39, box = $$('[data-cap]', el)[1].getBoundingClientRect(), a = Math.floor(f), b = Math.min(39, a + 1), t = f - a, W = innerWidth, H = innerHeight, used = [], list = tags.map((x, i) => { const [q, r] = [isles[P.isles[i][0]][a], isles[P.isles[i][0]][b]]; return { x, i, u: V.x + (q[0] + (r[0] - q[0]) * t) * V.w, v: V.y + (q[1] + (r[1] - q[1]) * t) * V.h, d: q[2] + (r[2] - q[2]) * t }; }).sort((m, n) => m.d - n.d);
    for (const q of list) { if (!wide.has(q.i)) wide.set(q.i, q.x.offsetWidth); const w = wide.get(q.i), on = smooth((p - .34 - (q.d - list[0].d) * .004) / .14), x = q.u - w / 2, y = q.v - 50, clash = used.some(m => x < m[0] + m[2] + 6 && x + w + 6 > m[0] && Math.abs(y - m[1]) < 38), out = x < 6 || (!narrow() && x < box.right - 40 && y > box.top - 60 && y < box.bottom + 20) || x + w > W - 6 || y < (narrow() ? H * .36 : 76) || y > H - 50, k = clash || out ? 0 : on; if (k) used.push([x, y, w]); q.x.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; q.x.style.opacity = k; q.x.style.visibility = k > .02 ? 'visible' : 'hidden'; }
  };
  reel(el, 'forest', [P.openTop, P.openMore], { len: 170, onframe, extra: `<nav class="isles" aria-label="사용한 오픈소스">${P.isles.map(([n, , u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</nav>` }); tags = $$('.isles a', el); mixed($('#openFlow'), P.openSource);
}
// 글 사이에 설명 그림을 끼워 넣습니다
const mixed = (el, html) => { const now = turn; el.innerHTML = ''; html.split(/<!--demo:([\w:-]+)-->/).forEach((s, i) => { const x = document.createElement(i % 2 ? 'section' : 'div'); el.append(x); if (i % 2) { x.className = 'dm'; nearby(x, () => import('./demos/index.js').then(m => m.mount(x, s)).then(d => { if (now === turn) live.push(d); else d.destroy(); }).catch(() => x.remove())); } else flow(x, s); }); };
// 블로그 목록: 찾기와 더 보기. 글을 읽고 돌아오면 보던 만큼 그대로 보여 줍니다
const seen = {};
const list = k => () => {
  const el = $('[data-view=plain]'), id = k?.id || 'all', S = seen[id] || (seen[id] = { q: '', n: 25 });
  let put = (tag, cls = '') => { const x = document.createElement(tag); x.className = cls; el.append(x); return x; }; el.innerHTML = '';
  if (!k) { // 첫 화면: 표지들이 바다 위를 돕니다
    const top = put('section', 'shelf reel world light'), tip = document.createElement('div'); top.dataset.tone = 'light'; top.innerHTML = '<div class="cap"><div data-cap></div></div>'; tip.className = 'tipc'; top.append(tip); words($('[data-cap]', top), P.blogHero, '#17191d', 'cf', 'cfs');
    live.push(new Shelf(top, posts, { tip, open: p => go(p.id), point: p => { tip.classList.toggle('on', !!p); if (p) tip.innerHTML = `<i>${p.tag}</i>${p.title}`; }, move: (x, y) => { tip.style.transform = `translate(${clamp(x, 150, top.clientWidth - 150)}px,${Math.min(y + 14, top.clientHeight - 80)}px)`; } }));
    put = (f => { const s = f('div', 'sheet'); return (tag, cls = '') => { const x = document.createElement(tag); x.className = cls; s.append(x); return x; }; })(put);
  }
  flow(put('div'), P.blogTop(k)); const box = put('label', 'find'), i = document.createElement('input'), foot = () => { more.hidden = S.n >= all.length; b.textContent = `더 보기 (${Math.min(S.n, all.length)} / ${all.length})`; }; i.type = 'search'; i.placeholder = '글 찾기'; i.setAttribute('aria-label', '글 찾기'); i.value = S.q; box.append(i);
  let all = P.blogFind(k, S.q); const f = flow(put('div'), P.blogList(all, S.n, !k && !S.q)), more = put('div', 'more'), b = document.createElement('button'); b.className = 'dm-btn'; more.append(b); foot();
  const again = () => { all = P.blogFind(k, S.q); f.set(P.blogList(all, S.n, !k && !S.q)); foot(); }; i.oninput = () => { S.q = i.value.trim(); S.n = 25; again(); }; b.onclick = () => { S.n += 24; again(); };
};
// 글은 litehtml 조판과 직접 만져 보는 그림을 번갈아 놓습니다
const read = p => async () => {
  const el = $('[data-view=plain]'), now = turn, put = (tag, cls = '') => { const x = document.createElement(tag); x.className = cls; el.append(x); return x; }; el.innerHTML = '';
  flow(put('div'), P.articleTop(p)); const [text, { mount }] = await Promise.all([write(p), import('./demos/index.js')]); if (now !== turn) return;
  const parts = text.split(/<!--demo:([\w:-]+)-->/), jobs = []; parts.forEach((s, i) => { if (i % 2) { const x = put('section', 'dm'); jobs.push(mount(x, s).then(d => { if (now === turn) live.push(d); else d.destroy(); }).catch(e => { console.warn(e); x.remove(); })); } else if (s.trim()) flow(put('div'), `<div class="art bd ${i ? '' : 'b0'}">${s}</div>`); });
  const end = put('div', 'share'), b = document.createElement('button'); b.className = 'dm-btn'; b.textContent = '이 글의 주소 복사'; b.onclick = async () => { try { await navigator.clipboard.writeText(link(p)); b.textContent = '복사했습니다'; } catch { b.textContent = link(p); } }; end.append(b);
  flow(put('div'), P.articleEnd(p)); await Promise.all(jobs);
};

/* 머리글: 물이나 하늘 위에서는 투명하고, 글 위에서는 흰색입니다 */
const bar = $('header'), head = new Flow(bar, P.header(''), { still: true }), foot = new Flow($('footer'), P.footer);
let cur = '', face = '';
function tone() {
  let t = ''; for (const e of $$('[data-tone],.sheet')) { if (!e.getClientRects().length) continue; const r = e.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) t = !e.dataset.tone ? '' : r.top > -24 ? e.dataset.tone : e.dataset.tone === 'light' ? '' : 'night'; }
  const k = cur + t; if (k === face) return; face = k; bar.classList.toggle('clear', t === 'dark' || t === 'light'); bar.classList.toggle('night', t === 'night'); bar.classList.toggle('lit', t === 'light'); bar.classList.toggle('dusk', t === 'dark'); head.set(P.header(cur, t === 'dark' || t === 'night'));
}
addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone);

/* 주소가 바뀌면 화면을 바꿉니다. 뒤로 가면 보던 자리로 돌아갑니다 */
function route() {
  const id = here(), m = about(id), p = m.post, k = m.tag, set = (q, v) => $(q)?.setAttribute('content', v); document.title = m.title; $('link[rel=canonical]').href = m.at; set('meta[name=description]', m.text); set('meta[property="og:title"]', m.name); set('meta[property="og:url"]', m.at);
  if (p) show('plain', 'blog', read(p));
  else if (k) show('plain', 'blog', list(k));
  else if (products.some(x => x.id === id)) show('product', 'products', () => product(id));
  else if (id === 'products') show('plain', id, goods);
  else if (id === 'open-source') show('open', id, open);
  else if (id === 'blog') show('plain', id, list());
  else if (id === 'story') show('story', id, story);
  else show('home', 'home', home);
}
function show(name, id, start) {
  const y = history.state?.y || 0; turn++; ends.forEach(f => f()); ends = []; live.forEach(s => s.destroy()); live = [];
  $$('[data-view]').forEach(e => e.hidden = e.dataset.view !== name); cur = id; const made = start(); scrollTo({ top: y, behavior: 'instant' }); dispatchEvent(new Event('scroll')); tone();
  const now = turn; if (y) Promise.all([engine, made]).then(() => requestAnimationFrame(() => { if (now === turn) scrollTo({ top: y, behavior: 'instant' }); })).catch(() => {});
}
try { history.scrollRestoration = 'manual'; } catch {}
let mark = 0; addEventListener('scroll', () => { clearTimeout(mark); const at = location.href; mark = setTimeout(() => { if (at === location.href) keep(); }, 160); }, { passive: true });
$('.skip').onclick = e => { e.preventDefault(); $('main').tabIndex = -1; $('main').focus(); };
addEventListener(framed ? 'hashchange' : 'popstate', route); route();
