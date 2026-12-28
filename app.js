// app.js: routes and what each stage lets you do. The words live in pages.js, products.js and posts.js.
import { Stage, MODES, mix, smooth } from './stage.js';
import { Flow } from './flow.js';
import { Water, DEEP } from './water.js';
import * as D from './docs.js';
import * as P from './pages.js';
import { products } from './products.js';
import { posts } from './posts.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = () => innerWidth <= 820;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
let live = [], stop = null;
const stage = (el, o) => { const s = new Stage(el, { onLink: u => location.hash = u, ...o }); live.push(s); return s; };
const flow = (el, html, o) => { const f = new Flow(el, html, o); live.push(f); return f; };
const water = (el, html, look, ink) => { const f = flow($('[data-text]', el), html, { cls: narrow() ? 'pl pls' : 'pl', still: true }); if (ink) f.tint(ink); live.push(new Water(el, f, look)); };
const press = (g, b) => $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
const cap = () => narrow() ? 'cps' : 'cp';

// free area for the page: right of the copy on wide screens, above it on phones
const beside = (w, h) => narrow() ? { x: 20, y: 24, w: w - 40, h: h * .42 - 30 } : { x: w * .49, y: 40, w: w * .47, h: h - 132 };
const solo = (w, h) => narrow() ? { x: 34, y: 40, w: w - 68, h: h - 70 } : beside(w, h);

/* home */
function home() {
  const capf = $$('.steps [data-cap]').map((e, i) => flow(e, P.caps[i], { cls: cap() }));
  for (const k of ['homeA', 'homeA2', 'homeA3', 'homeB']) flow($('#' + k), P[k]);
  water($('#pool'), P.intro);
  const el = $('#hero'), steps = $('.steps'), secs = $$('.steps section'), jump = $('#jump');
  const order = ['office', 'cad', 'solid'], widths = [660, 520, 520];
  const grounds = ['#dbeeff', '#1240e6', '#8fe0bd'].map(rgb), inks = ['#17191d', '#ffffff', '#17191d'];
  let at = -1;
  const s = stage(el, { html: D.homeDoc, width: 660, mode: 'office', place: beside, fitH: 640, onReady: () => { at = -1; track(); } });
  function track() {
    const H = innerHeight; let p = 0;
    secs.forEach((e, i) => { if (i) p += smooth((1 - (e.getBoundingClientRect().top / H) - .12) / .76); });
    const i = Math.min(1, Math.floor(p)), t = p - i, a = grounds[i], b = grounds[i + 1], near = Math.round(p);
    el.style.backgroundColor = `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t))})`;
    capf.forEach(f => f.tint(inks[near]));
    s.goal = mix(MODES[order[i]], MODES[order[i + 1]], t);
    if (near !== at) {
      at = near; press(jump, jump.children[near]);
      s.o.ground = '#1240e6';
      if (s.ready && s.page.w !== widths[near]) s.reflow(widths[near]);
    }
    s.wake();
  }
  const to = i => scrollTo({ top: scrollY + secs[i].getBoundingClientRect().top - 60 + (i ? 4 : 0), behavior: calm.matches ? 'auto' : 'smooth' });
  jump.onclick = e => e.target.dataset.i && to(+e.target.dataset.i);
  addEventListener('scroll', track, { passive: true }); track();

  return () => removeEventListener('scroll', track);
}

/* products */
const range = (id, name, min, max, v) => `<label class="rng">${name}<input type="range" id="${id}" min="${min}" max="${max}" value="${v}"><output id="${id}o"></output></label>`;
const controls = {
  office: () => `<label>문서 제목<input type="text" id="ti" maxlength="40" value="겨울 이웃 나눔 주간을 엽니다"></label>${range('wi', '종이 폭', 320, 820, 560)}`,
  cad: () => range('li', '거실 폭', 220, 420, 310) + range('de', '집 깊이', 330, 520, 420),
'three-d': () => range('n', '칸', 1, 6, 4) + range('tw', '폭', 280, 560, 460) + range('td', '깊이', 180, 380, 280) + range('th', '높이', 30, 180, 110),
  remote: () => `<div class="tabs"><button id="cut">접속 끊기</button><button id="cmd">명령 실행</button></div>`,
  scanner: () => range('cr', '구김', 0, 180, 100) + `<button class="btn soft" id="hide" aria-pressed="false">개인정보 가리기</button>`,
};
const mm = n => (Math.round(n) * D.PLAN.unit).toLocaleString('ko-KR');
const run = {
  office(el) {
    const ti = $('#ti'), wi = $('#wi'), o = $('#wio'), html = () => D.officeDoc({ title: ti.value });
    const width = v => { v = Math.round(v); wi.value = v; o.textContent = v + 'px'; s.ready && s.reflow(v); };
    const s = stage(el, { html: html(), width: 560, mode: 'office', place: solo, fitW: 560, fitH: 780, minW: 320, maxW: 820, onEdge: width });
    o.textContent = '560px'; ti.oninput = () => s.ready && s.set(html()); wi.oninput = () => width(+wi.value);
  },
  cad(el) {
    const li = $('#li'), de = $('#de'), p = () => ({ living: +li.value, depth: +de.value });
    const show = () => { $('#lio').textContent = mm(p().living); $('#deo').textContent = mm(p().depth); };
    const s = stage(el, { html: D.planDoc(p()), width: 560, mode: 'cad', place: solo, fitW: 620, fitH: 460, paper: false, unit: mm, ground: '#1240e6' });
    show(); li.oninput = de.oninput = () => { show(); if (s.ready) s.set(D.planDoc(p()), p().living + 250); };
  },
  'three-d'(el) {
    const ids = ['n', 'tw', 'td', 'th'], v = () => { const [n, w, d, h] = ids.map(i => +$('#' + i).value); return { n, w, d, h }; };
    const show = () => ids.forEach((i, k) => { const x = +$('#' + i).value; $(`#${i}o`).textContent = k ? x / 2 + 'mm' : x + '칸'; });
    const s = stage(el, { html: D.trayDoc(v()), width: v().w, mode: { ...MODES.solid, zoom: .72 }, place: solo, fitW: 560, fitH: 440, paper: false, orbit: true, label: '치수를 바꿀 수 있는 칸막이 정리함' });
    show(); ids.forEach(i => $('#' + i).oninput = () => { show(); s.ready && s.set(D.trayDoc(v()), v().w); });
  },
  remote(el) {
    let n = 3, on = true, back = false; const cut = $('#cut'), cmd = $('#cmd');
    const s = stage(el, { html: D.termDoc({ n, on, back }), width: 540, mode: 'office', place: solo, paper: false, fitW: 560, fitH: 520, label: '원격 터미널 화면 예시' });
    const draw = () => { cut.textContent = on ? '접속 끊기' : '다시 접속'; cmd.disabled = !on; s.ready && s.set(D.termDoc({ n, on, back })); };
    cut.onclick = () => { on = !on; back = on; draw(); }; cmd.onclick = () => { n++; back = false; draw(); };
  },
  scanner(el) {
    const cr = $('#cr'), s = stage(el, { html: D.scanDoc(false), width: 500, mode: 'scanner', place: solo, label: '스캔하는 종이 문서 예시' });
    const show = () => { $('#cro').textContent = cr.value + '%'; s.crumple = Math.max(.02, cr.value / 100); s.wake(); };
    let on = false; $('#hide').onclick = e => { on = !on; e.target.textContent = on ? '가리기 취소' : '개인정보 가리기'; e.target.setAttribute('aria-pressed', on); s.ready && s.set(D.scanDoc(on)); };
    cr.oninput = show; show();
  },
};
function product(id) {
  const i = products.findIndex(p => p.id === id), p = products[i], el = $('[data-view=product]');
  el.innerHTML = `<div class="top" style="--g:${p.ground};--i:${p.ink}"><div class="stage" role="group" aria-label="${p.name} 체험"></div>
    <div class="cap"><div class="t"></div><div class="ctl">${controls[id]()}</div></div></div><div class="b"></div>`;
  flow($('.t', el), P.productTop(p), { cls: cap() }).tint(p.ink);
  flow($('.b', el), P.productBody(p, products[(i + 1) % products.length]));
  run[id]($('.stage', el));
}
function story() {
  water($('#words'), P.dream, DEEP, '#ffffff');
  flow($('#storyFlow'), P.story);
}
const plain = html => () => { const el = $('[data-view=plain]'); el.innerHTML = '<div></div>'; flow(el.firstChild, html); };

/* routes */
const head = new Flow($('header'), P.header('')), foot = new Flow($('footer'), P.footer);
let view = null;
function route() {
  let id = location.hash.slice(1) || 'home';
  if (id === 'company') id = 'story';
  const p = posts.find(x => x.id === id);
  const t = p?.title || products.find(x => x.id === id)?.name || { products: '제품', story: '소개', 'open-source': '오픈소스', blog: '블로그' }[id];
  document.title = t ? t + ' | 순수소프트' : '순수소프트: 광고 없는 오피스, CAD, 3D';
  if (p) show('plain', 'blog', plain(P.article(p)));
  else if (products.some(x => x.id === id)) show('product', 'products', () => product(id));
  else if (id === 'products') show('plain', id, plain(P.productsPage));
  else if (id === 'open-source') show('plain', id, plain(P.openSource));
  else if (id === 'blog') show('plain', id, plain(P.blog));
  else if (id === 'story') show('story', id, story);
  else show('home', 'home', () => { stop = home(); });
}
function show(name, id, start = () => { stop = home(); }) {
  stop?.(); stop = null;
  live.forEach(s => { if (s instanceof Stage) { const keep = [...s.el.children].filter(c => c.tagName !== 'CANVAS'); s.destroy(); s.el.append(...keep); s.el.classList.remove('ready'); } else s.destroy(); }); live = [];
  view = name; $$('[data-view]').forEach(e => e.hidden = e.dataset.view !== name);
  head.set(P.header(id)); scrollTo(0, 0); start();
}
$('.skip').onclick = e => { e.preventDefault(); $('main').tabIndex = -1; $('main').focus(); };
addEventListener('hashchange', route); route();
