// flow.js: renders ordinary page content with litehtml.
// The same HTML also sits on top as a transparent text layer, so links, keyboard focus,
// text selection and screen readers keep working. Without the engine that layer is simply shown.
import { Page, engine, paintItem, fontOf } from './typeset.js';
import { SITE } from './sitecss.js';
import { PICS } from './pics.js';
import { real } from './posts.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const TILE = 480, REACH = 130, PAD = 90;
const LAYER = `:host{display:block;position:relative}
.src{position:relative;word-break:keep-all;overflow-wrap:break-word;-webkit-text-size-adjust:none}
a{outline-offset:3px}a:focus-visible{outline:3px solid #bfe9ff}
:host(.lite) .src,:host(.lite) .src *{color:transparent!important;background-color:transparent!important;border-color:transparent!important;text-decoration-color:transparent!important}
:host(.lite) ::selection{background:#1b64ff55}
:host(.lite) .src img{opacity:0}:host(.sunk) .tiles{opacity:0}
.tiles{position:absolute;inset:0;overflow:hidden;pointer-events:none}.tiles canvas{position:absolute;left:0;width:100%}`;
export const flows = new Set();
// 다른 페이지 안에 끼워 넣었을 때는 주소를 바꿀 수 없으므로 #주소를 그대로 씁니다
export const framed = window.top !== window;

export class Flow {
  constructor(el, html, o = {}) {
    this.el = el; this.o = o; this.moved = new Map(); this.zoom = new Map(); this.tiles = []; this.ac = new AbortController();
    if (!el.shadowRoot) el.replaceChildren(); // 미리 담아 둔 정적인 글은 여기서 물러납니다
    this.root = el.shadowRoot || el.attachShadow({ mode: 'open' });
    this.again = () => { this.dirtyAll = true; this.wake(); };
    this.ptr = { on: false }; flows.add(this); this.set(html);
    const on = (k, f) => el.addEventListener(k, f, { signal: this.ac.signal });
    on('pointermove', e => { const r = el.getBoundingClientRect(); this.point(e.clientX - r.left, e.clientY - r.top, e.pointerType === 'mouse'); });
    on('pointerleave', () => { this.ptr.on = false; this.zoom.forEach(z => { z.on = false; }); if (this.page?.leave()) this.index(); this.wake(); });
    this.readY = 1e9; // 읽기 모드: 화면을 내리면 글이 차례로 밝아집니다
    if (this.o.read && !still.matches) { const f = () => { const y = innerHeight * .74 - el.getBoundingClientRect().top; if (y > -200 && y < el.offsetHeight + innerHeight && Math.abs(y - this.readY) > 1) { this.readY = y; this.again(); } }; addEventListener('scroll', f, { passive: true, signal: this.ac.signal }); f(); }
    this.ro = new ResizeObserver(() => { const w = Math.round(el.clientWidth); if (w && w !== this.w) this.layout(); }); this.ro.observe(el);
    engine.then(() => { if (!this.dead) { this.live = true; this.apply(); } }).catch(() => {});
  }
  get cls() { const c = this.o.cls; return (typeof c === 'function' ? c() : c) || ''; } // 화면 폭에 따라 글 크기가 바뀌는 글은 함수를 넘깁니다
  set(html) {
    this.given = html; this.kind = this.cls;
    if (!framed) html = real(html);
    html = html.replace(/<a (class="[^"]*" )?href="http/g, '<a target="_blank" rel="noopener" $1href="http');
    this.html = `<style>${SITE}</style><body style="margin:0"><div class="src ${this.kind}">${html}</div></body>`;
    const sized = html.replace(/src="([^"]+)"/g, (m, s) => PICS[s] ? `loading="lazy" width="${PICS[s][0]}" height="${PICS[s][1]}" ${m}` : m);
    this.root.innerHTML = `<style>${SITE}${LAYER}</style><div class="tiles" aria-hidden="true"></div><div class="src ${this.kind}">${sized}</div>`;
    if (this.ink) this.root.querySelector('.src').style.color = this.ink;
    this.box = this.root.querySelector('.tiles'); this.page?.close(); this.page = null; this.tiles = [];
    if (this.live) this.apply();
  }
  apply() {
    const on = this.live; this.el.classList.toggle('lite', !!on);
    if (on) this.layout(); else { this.el.style.height = ''; this.box.replaceChildren(); this.tiles = []; this.w = 0; }
  }
  layout() {
    if (!this.live || this.dead) return;
    const w = Math.round(this.el.clientWidth); if (!w) return;
    if (this.cls !== this.kind) { this.set(this.given); return; }
    this.w = w; if (this.page) this.page.layout(w); else this.page = new Page(this.html, w);
    this.el.style.height = this.page.h + 'px';
    this.io?.disconnect(); this.box.replaceChildren(); this.moved.clear();
    this.tiles = Array.from({ length: Math.ceil(this.page.h / TILE) }, (_, i) => { const d = document.createElement('i'); d.style.cssText = `position:absolute;left:0;right:0;top:${i * TILE}px;height:${Math.min(TILE, this.page.h - i * TILE)}px`; this.box.append(d); return { d, i, y: i * TILE, h: Math.min(TILE, this.page.h - i * TILE) }; });
    this.index();
    this.io = new IntersectionObserver(es => es.forEach(e => { const t = this.tiles[+e.target.dataset.i]; if (!t) return; t.near = e.isIntersecting; if (t.near) { if (!t.c) { this.canvas(t); this.enter(t); } } else if (t.c) { t.c.width = 0; t.c.remove(); t.c = null; } }), { rootMargin: '500px 0px' });
    this.tiles.forEach(t => { t.d.dataset.i = t.i; this.io.observe(t.d); });
  }
  canvas(t) {
    const k = this.k = Math.min(2, devicePixelRatio || 1), c = t.c = document.createElement('canvas');
    c.width = Math.round(this.w * k); c.height = Math.ceil(t.h * k); c.style.cssText = `top:0;height:${c.height / k}px`; t.d.append(c); t.x = c.getContext('2d'); this.paint(t);
  }
  // which items touch which tile; words are numbered so their motion survives a hover repaint
  index() {
    let n = 0, q = 0; this.tiles.forEach(t => t.list = []); this.words = [];
    for (const i of this.page.items) {
      if (i.t === 'img') { i.n = q++; i.zoom = this.zoom.get(i.n)?.v; }
      if (i.t === 'text') { i.n = n++; this.words.push(i); }
      const p = i.t === 'text' ? PAD : 2, a = Math.max(0, Math.floor((i.y - p) / TILE)), b = Math.min(this.tiles.length - 1, Math.floor((i.y + i.h + p) / TILE));
      for (let k = a; k <= b; k++) this.tiles[k].list.push(i);
    }
    this.dirtyAll = true; this.wake();
  }
  paint(t) {
    const c = t.x, k = this.k; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.c.width, t.c.height);
    for (const i of t.list) {
      const m = i.t === 'text' && this.moved.get(i.n); c.setTransform(k, 0, 0, k, m ? m.x * k : 0, ((m ? m.y : 0) - t.y) * k);
      if (this.o.read && i.t === 'text') c.globalAlpha = .2 + .8 * Math.min(1, Math.max(0, (this.readY - i.y - i.x * .09) / 70));
      paintItem(c, i, this.ink && (i.rgba >>> 8) === 0x17191d ? this.ink : null, this.again); c.globalAlpha = 1;
    }
  }
  tint(ink) { if (this.ink !== ink) { this.ink = ink; this.root.querySelector('.src').style.color = ink; this.dirtyAll = true; this.wake(); } }
  weight(i) { return Math.min(1, Math.max(.1, (fontOf(i.font).size - 14) / 34)); }
  enter(t) {
    if (this.o.still || this.o.read || still.matches || t.seen) return; t.seen = true;
    for (const i of t.list) if (i.t === 'text' && i.y >= t.y && i.y < t.y + t.h && fontOf(i.font).size > 25 && !this.moved.has(i.n)) this.moved.set(i.n, { x: 0, y: 26 + Math.min(40, i.x * .03), vx: 0, vy: 0, i });
    this.wake();
  }
  point(x, y, mouse) {
    this.ptr = { x, y, on: mouse }; if (!this.page) return;
    if (this.page.over(x, y)) this.index();
    if (mouse && !still.matches) for (const t of this.tiles) if (y >= t.y && y < t.y + t.h) for (const i of t.list) if (i.t === 'img' && i.w > 200 && i.h > 120) { const on = x > i.x && x < i.x + i.w && y > i.y && y < i.y + i.h, z = this.zoom.get(i.n); if (z) z.on = on; else if (on) this.zoom.set(i.n, { v: 0, on }); }
    if (mouse && !still.matches && !this.o.still) this.near(x, y, REACH, i => { if (!this.moved.has(i.n)) this.moved.set(i.n, { x: 0, y: 0, vx: 0, vy: 0, i }); });
    this.wake();
  }
  near(x, y, r, f) { for (let k = Math.max(0, Math.floor((y - r) / TILE)); k <= Math.min(this.tiles.length - 1, Math.floor((y + r) / TILE)); k++) for (const i of this.tiles[k].list) if (i.t === 'text' && Math.abs(i.y + i.h / 2 - y) < r && i.x - r < x && i.x + i.w + r > x) f(i); }
  wake() { if (!this.raf && !this.dead) { this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); } }
  frame(now) {
    this.raf = 0; if (this.dead || !this.page) return;
    const dt = this.last ? Math.min(.033, (now - this.last) / 1000) : .016; this.last = now;
    const p = this.ptr, s = Math.exp(-dt * 9), dirty = new Set(this.dirtyAll ? this.tiles : []); let busy = false; this.dirtyAll = false;
    for (const [n, m] of this.moved) {
      const i = m.i; let fx = 0, fy = 0;
      if (p.on) { const a = i.x + i.w / 2 - p.x, b = i.y + i.h / 2 - p.y, dx = Math.max(0, Math.abs(a) - i.w / 2), q = Math.exp(-(dx * dx + b * b) / 3600) * this.weight(i), d = Math.hypot(a, b) + 12; fx = a / d * q * 1300; fy = b / d * q * 1300; }
      m.vx = (m.vx + (fx - m.x * 90) * dt) * s; m.vy = (m.vy + (fy - m.y * 90) * dt) * s; m.x += m.vx * dt; m.y = Math.max(-PAD, Math.min(PAD, m.y + m.vy * dt));
      for (let k = Math.max(0, Math.floor((i.y - PAD) / TILE)); k <= Math.min(this.tiles.length - 1, Math.floor((i.y + i.h + PAD) / TILE)); k++) dirty.add(this.tiles[k]);
      if (!fx && !fy && Math.abs(m.x) + Math.abs(m.y) < .15 && Math.abs(m.vx) + Math.abs(m.vy) < 2) this.moved.delete(n);
      else if (Math.abs(fx) + Math.abs(fy) < 1 && Math.abs(m.x) + Math.abs(m.y) < .15 && Math.abs(m.vx) + Math.abs(m.vy) < 2) this.moved.delete(n);
    }
    for (const [n, z] of this.zoom) { const to = z.on ? .045 : 0; z.v += (to - z.v) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - z.v) < .0004) z.v = to; for (const t of this.tiles) for (const i of t.list) if (i.t === 'img' && i.n === n) { i.zoom = z.v; dirty.add(t); } if (!z.on && !z.v) this.zoom.delete(n); else if (z.v !== to) busy = true; }
    dirty.forEach(t => t.c && this.paint(t)); if (dirty.size) this.o.onpaint?.();
    if (this.moved.size || busy) this.raf = requestAnimationFrame(t => this.frame(t));
  }
  destroy() { this.dead = true; flows.delete(this); cancelAnimationFrame(this.raf); this.ac.abort(); this.ro.disconnect(); this.io?.disconnect(); this.page?.close(); this.page = null; this.box.replaceChildren(); this.el.classList.remove('lite'); this.el.style.height = ''; }
}
