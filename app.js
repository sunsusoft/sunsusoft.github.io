// app.js: 주소에 따라 화면을 바꾸고, 물과 3D 장면을 손과 스크롤에 잇습니다. 글은 pages.js, products.js, posts.js에 있습니다.
import { Flow } from './flow.js';
import { Deep, warm } from './deep.js';
import { Grow } from './grow.js';
import { Water, DEEP } from './water.js';
import { engine } from './typeset.js';
import * as P from './pages.js';
import { products } from './products.js';
import { posts, tags, write, link } from './posts.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = () => innerWidth <= 820;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
let live = [], ends = [], turn = 0;
const flow = (el, html, o) => { const f = new Flow(el, html, o); live.push(f); return f; };
const water = (el, html, look, ink) => { const f = flow($('[data-text]', el), html, { cls: narrow() ? 'pl pls' : 'pl', still: true }); if (ink) f.tint(ink); live.push(new Water(el, f, look)); };
const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x === b));
const listen = (t, n, f, o) => { t.addEventListener(n, f, o); ends.push(() => t.removeEventListener(n, f, o)); };
const words = (el, html, ink, big = 'cp', small = 'cps') => { const f = flow(el, html, { cls: narrow() ? small : big, still: true }); f.tint(ink); return f; };

// 3D 장면은 글이 먼저 보인 다음에 받습니다
async function world(el, o) {
  const now = turn; await engine.catch(() => {}); await new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 60)))(r, { timeout: 500 }));
  if (now !== turn) return null; const { World } = await import('./world.js'); if (now !== turn) return null;
  const w = new World(el, o); live.push(w); if (el.classList.contains('flat') && !$('.sea', el)) { el.style.backgroundImage = `url(${still(o.scenes[0])})`; ends.push(() => { el.style.backgroundImage = ''; }); } return w;
}
if (!location.hash || location.hash === '#home') warm(innerWidth <= 480);
const nearby = (el, f) => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); f(); } }, { rootMargin: '120% 0px' }); io.observe(el); ends.push(() => io.disconnect()); };
const beside = (w, h) => narrow() ? { x: 0, y: 66, w, h: h * .5 - 62, W: 9, H: 8 } : { x: w * .45, y: 66, w: w * .53, h: h - 130 };
const above = el => (w, h) => narrow() ? { x: 0, y: 62, w, h: $('.gap', el).offsetHeight - 74, W: 9, H: 8 } : { x: w * .47, y: 50, w: w * .51, h: Math.min(h, innerHeight) - 90 };

// WebGL이 없는 브라우저에서는 같은 장면의 그림을 보여 줍니다
const still = id => id === 'tree' ? 'img/r-tree.webp' : `img/${narrow() ? 'r' : 'tw'}-${id}.webp`;

/* 메인 */
function home() {
  const top = $('#deep'), sink = $('#sink'), [ta, tb] = $$('.in', top), size = () => narrow() ? 'dp dps' : 'dp', put = (e, html) => flow($('[data-text]', e), html, { cls: size(), still: true }), low = put(tb, P.roots); low.tint('#ffffff'); const deep = new Deep(top, put(ta, P.intro), low); live.push(deep);
  const el = $('#dive'), tank = $('.tank', el), sea = $('.sea', el), caps = $$('.cap', el), jump = $('#jump'), go = $$('button', jump), n = P.dive.length, STEP = 1.1;
  caps.forEach((c, i) => words($('[data-cap]', c), P.caps[i], '#ffffff'));
  flow($('#change'), P.change, { read: true }).tint('#ffffff'); words($('#grove [data-cap]'), P.grove, '#17191d', 'ct', 'cts'); flow($('#homeEnd'), P.homeEnd);
  let w = null, tree = null, near = -1;
  const act = (name, k, v) => w?.items[P.dive.indexOf(name)]?.act(k, v), q = s => $$(s, tank);
  const told = (name, s) => {
    if (name === 'office') press(q('[data-open]'), q('[data-open]')[s.i]);
    if (name === 'three-d') press(q('[data-step]'), q('[data-step]')[s.step]);
    if (name === 'remote') $('[data-link]', tank).textContent = s.on ? '접속 끊기' : '다시 접속';
  };
  const track = () => {
    const u = calm.matches && !deep.g ? 0 : -sink.getBoundingClientRect().top / top.offsetHeight, wet = deep.shot && deep.w ? deep.shot(u).base < 40 : u > 1; deep.go?.(clamp(u, 0, 4)); deep.fade?.(u).forEach((k, i) => { const e = [ta, tb][i]; e.style.visibility = k > .3 ? 'visible' : 'hidden'; }); if (top.dataset.tone !== (wet ? 'dark' : 'light')) { top.dataset.tone = wet ? 'dark' : 'light'; tone(); }
    const H = tank.offsetHeight, s = -el.getBoundingClientRect().top / H, r = clamp((s - 1) / STEP, 0, n - 1), f = Math.floor(r), p = calm.matches ? Math.round(r) : f + smooth((r - f - .28) / .44), on = clamp((s - .02) / .62); deep.hidden = on >= 1;
    w?.go(p, s > 0 ? -1 : 1.05); tank.style.opacity = on * on * (3 - 2 * on); tank.classList.toggle('under', on > .6); jump.classList.toggle('off', on < .75);
    const tn = on < .5 ? '' : 'dark'; if (tank.dataset.tone !== tn) { tank.dataset.tone = tn; tone(); }
    caps.forEach((c, i) => { const k = clamp(1 - Math.abs(p - i) * 2.7) * (i ? 1 : clamp((s - .74) / .22)) * (i < n - 1 ? 1 : clamp(1 + tank.getBoundingClientRect().top / H * 3.4)); c.style.visibility = k > .01 ? 'visible' : 'hidden'; c.style.opacity = k; c.style.transform = `translateY(${(i - p) * 110}px)`; });
    const c = Math.round(p); if (c !== near) { near = c; press(go, go[c]); if (tank.classList.contains('flat')) sea.style.backgroundImage = `url(${still(P.dive[c])})`; }
    if (tree) tree.go(clamp((H * .32 - $('#grove').getBoundingClientRect().top) / (narrow() ? H * 1.25 : H * 1.45)));
  };
  listen(window, 'scroll', track, { passive: true }); listen(window, 'resize', track); track();
  const at = i => scrollTo({ top: el.offsetTop + tank.offsetHeight * (1 + i * STEP + (i ? .02 : .06)), behavior: calm.matches ? 'auto' : 'smooth' });
  listen(jump, 'click', e => { const i = go.indexOf(e.target); if (i >= 0) at(i); });
  listen(tank, 'click', e => {
    const b = e.target.closest?.('.tools button'); if (!b) return; const d = b.dataset;
    if (d.open) act('office', 'open', +d.open); if (d.step) act('three-d', 'step', +d.step); if ('scan' in d) act('scanner', 'scan');
    if ('hide' in d) { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); act('scanner', 'hide', v); }
    if ('link' in d) act('remote', 'link', b.textContent !== '접속 끊기');
  });
  world(tank, { scenes: P.dive, place: beside, dive: true, onstate: told }).then(x => { w = x; near = -1; if (x) track(); });
  nearby($('#grove'), () => { live.push(tree = new Grow($('#grove .tank'))); track(); });
}

/* 제품 */
const range = (id, name, min, max, v, unit = '') => `<label class="rng">${name}<input type="range" id="${id}" min="${min}" max="${max}" value="${v}"><output id="${id}o">${v}${unit}</output></label>`;
const tools = {
  office: '<div class="tools" role="group" aria-label="열어 볼 문서"><button aria-pressed="true">한글</button><button>워드</button><button>엑셀</button><button>파워포인트</button><button>PDF</button></div>',
  cad: '', 'three-d': `<div class="dials">${range('sun', '가운데 톱니', 9, 20, 12, '개')}${range('count', '유성기어', 2, 5, 3, '개')}${range('thick', '두께', 6, 24, 12, 'mm')}</div>`,
  scanner: '<div class="tools"><button id="scan">다시 스캔</button><button id="hide" aria-pressed="true">개인정보 가리기</button></div>', remote: '<div class="tools"><button id="link">접속 끊기</button></div>',
};
function product(id) {
  const i = products.findIndex(p => p.id === id), p = products[i], view = $('[data-view=product]');
  view.innerHTML = `<section class="top world" data-tone="dark"><div class="gap"></div><div class="cap"><div data-cap></div>${tools[id]}<p class="tip">${p.hint}</p></div></section><div class="sheet"><div class="b"></div></div>`;
  const el = $('.top', view); words($('[data-cap]', el), P.productTop(p), '#ffffff', 'ct', 'cts'); flow($('.b', view), P.productBody(p, products[(i + 1) % products.length]));
  let w = null; const act = (k, v) => w?.items[0]?.act(k, v), b = $$('.tools button', el);
  const onstate = (_, s) => { if (id === 'office') press(b, b[s.i]); if (id === 'remote') b[0].textContent = s.on ? '접속 끊기' : '다시 접속'; };
  if (id === 'office') b.forEach((x, k) => x.onclick = () => act('open', k));
  if (id === 'remote') b[0].onclick = () => act('link', b[0].textContent !== '접속 끊기');
  if (id === 'scanner') { b[0].onclick = () => act('scan'); b[1].onclick = () => { const v = b[1].getAttribute('aria-pressed') !== 'true'; b[1].setAttribute('aria-pressed', v); act('hide', v); }; }
  if (id === 'three-d') $$('input', el).forEach(x => x.oninput = () => { $('#' + x.id + 'o').textContent = x.value + (x.id === 'thick' ? 'mm' : '개'); act(x.id, +x.value); });
  world(el, { scenes: [id], place: above(el), onstate }).then(x => { w = x; if (id === 'three-d') { const f = () => w?.items[0] ? w.items[0].act('step', 3) : w && requestAnimationFrame(f); setTimeout(f, 4200); } });
}
function story() { water($('#words'), P.dream, DEEP, '#ffffff'); flow($('#storyChange'), P.storyChange, { read: true }).tint('#ffffff'); flow($('#storyFlow'), P.story); }
function open() { const el = $('#openTop'); words($('[data-cap]', el), P.openTop, '#17191d', 'ct', 'cts'); flow($('#openFlow'), P.openSource); live.push(new Grow(el, { auto: true })); }
const plain = html => () => { const el = $('[data-view=plain]'); el.innerHTML = '<div></div>'; flow(el.firstChild, html); };
// 블로그 목록: 찾기와 더 보기. 글을 읽고 돌아오면 보던 만큼 그대로 보여 줍니다
const seen = {};
const list = k => () => {
  const el = $('[data-view=plain]'), id = k?.id || 'all', S = seen[id] || (seen[id] = { q: '', n: 25 }), put = (tag, cls = '') => { const x = document.createElement(tag); x.className = cls; el.append(x); return x; }; el.innerHTML = '';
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
let cur = '', look = '';
function tone() {
  let t = ''; for (const e of $$('[data-tone]')) { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed' && !e.getClientRects().length) continue; const r = e.getBoundingClientRect(); if (e.dataset.tone && r.top <= 32 && r.bottom > 32) t = r.top > -24 ? e.dataset.tone : e.dataset.tone === 'light' ? '' : 'night'; }
  const s = $$('.sheet').find(e => e.getClientRects().length); if (s && s.getBoundingClientRect().top < 40) t = '';
  const k = cur + t; if (k === look) return; look = k; bar.classList.toggle('clear', t === 'dark' || t === 'light'); bar.classList.toggle('night', t === 'night'); bar.classList.toggle('lit', t === 'light'); bar.classList.toggle('dusk', t === 'dark'); head.set(P.header(cur, t === 'dark' || t === 'night'));
}
addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone);

/* 주소. 뒤로 가면 보던 자리로 돌아갑니다 */
const names = { products: '제품', story: '소개', 'open-source': '오픈소스', blog: '블로그' };
function route() {
  let id = location.hash.slice(1) || $('meta[name=route]')?.content || 'home'; if (id === 'company') id = 'story';
  const p = posts.find(x => x.id === id), k = tags.find(x => x.id === id), t = p?.title || (k && k.name + ' 블로그') || products.find(x => x.id === id)?.name || names[id];
  document.title = t ? t + ' | 순수소프트' : '순수소프트: 인간의 창작을 위한 소프트웨어';
  $('link[rel=canonical]').href = p ? link(p) : 'https://sunsusoft.github.io/';
  if (p) show('plain', 'blog', read(p));
  else if (k) show('plain', 'blog', list(k));
  else if (products.some(x => x.id === id)) show('product', 'products', () => product(id));
  else if (id === 'products') show('plain', id, plain(P.productsPage));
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
let mark = 0; addEventListener('scroll', () => { clearTimeout(mark); const at = location.hash; mark = setTimeout(() => { if (at === location.hash) try { history.replaceState({ y: Math.round(scrollY) }, ''); } catch {} }, 160); }, { passive: true });
$('.skip').onclick = e => { e.preventDefault(); $('main').tabIndex = -1; $('main').focus(); };
addEventListener('hashchange', route); route();
