// kit.js: 글 안에서 직접 만져 보는 그림의 공통 부품. 캔버스 크기, 화면 배율, 끌기, 키보드, 정지 버튼을 맡습니다.
export const C = { ink: '#061a3d', blue: '#1b64ff', sky: '#38a6ff', aqua: '#8ad4ff', pale: '#d9eefc', mist: '#eff7fd', line: '#b4cfe6', mute: '#56687e', red: '#e2483d', gold: '#f2a71b', green: '#1d9a63', white: '#ffffff' };
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
export const TAU = Math.PI * 2;
const FONT = '"Pretendard Subset", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace, "Pretendard Subset"';
export const num = (v, d = 0) => v.toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d });

/* 그리기 */
export function txt(g, s, x, y, { size = 15, w = 600, c = C.ink, a = 'left', b = 'middle', mono, max } = {}) {
  g.font = `${w} ${size}px ${mono ? MONO : FONT}`; g.fillStyle = c; g.textAlign = a; g.textBaseline = b; g.fillText(s, x, y, max); return g.measureText(s).width;
}
export function path(g, pts, { c, w = 2, fill, close, dash, cap = 'round' } = {}) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }
}
export function dot(g, x, y, r, c, ring, rw = 2) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (ring) { g.strokeStyle = ring; g.lineWidth = rw; g.stroke(); } }
export function box(g, x, y, w, h, r = 0, c, ring, rw = 1.5) { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } if (ring) { g.strokeStyle = ring; g.lineWidth = rw; g.stroke(); } }
export function handle(g, x, y, on, c = C.blue) { g.save(); g.shadowColor = '#06205a44'; g.shadowBlur = 8; g.shadowOffsetY = 2; dot(g, x, y, on ? 13 : 11, C.white); g.restore(); dot(g, x, y, on ? 7 : 5.5, c); }
export function tag(g, s, x, y, { bg = C.ink, c = C.white, size = 14, a = 'center' } = {}) { g.font = `600 ${size}px ${FONT}`; const w = g.measureText(s).width + 18, h = size + 13, l = a === 'center' ? x - w / 2 : a === 'right' ? x - w : x; box(g, l, y - h / 2, w, h, h / 2, bg); txt(g, s, l + w / 2, y + .5, { size, c, a: 'center' }); return w; }
export function arrow(g, a, b, c = C.ink, w = 2, s = 8) { const q = Math.atan2(b[1] - a[1], b[0] - a[0]); path(g, [a, b], { c, w }); path(g, [[b[0] - Math.cos(q - .45) * s, b[1] - Math.sin(q - .45) * s], b, [b[0] - Math.cos(q + .45) * s, b[1] - Math.sin(q + .45) * s]], { c, w }); }
// 치수선: 두 점에서 off만큼 떨어진 곳에 선과 값을 적습니다
export function dim(g, a, b, off, s, c = C.blue) {
  const q = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(q) * off, Math.cos(q) * off], p = [a[0] + n[0], a[1] + n[1]], r = [b[0] + n[0], b[1] + n[1]];
  path(g, [a, p], { c: c + '88', w: 1 }); path(g, [b, r], { c: c + '88', w: 1 }); path(g, [p, r], { c, w: 1.6 }); for (const e of [p, r]) path(g, [[e[0] - 4, e[1] + 4], [e[0] + 4, e[1] - 4]], { c, w: 1.6 });
  tag(g, s, (p[0] + r[0]) / 2, (p[1] + r[1]) / 2, { bg: c, size: 13 });
}

/* 부품 */
const make = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
let uid = 0;
export function demo(el, o) {
  const cover = el.dataset.cover != null, ac = new AbortController(), on = (t, k, f, x) => t.addEventListener(k, f, { signal: ac.signal, ...x });
  el.classList.add('dm'); el.innerHTML = `<div class="dm-in"><h3>${o.title}</h3>${o.note ? `<p>${o.note}</p>` : ''}</div>`;
  const root = el.firstChild, d = { el, root, cover, on, signal: ac.signal, t: 0, time: 0, w: 0, h: 0, playing: !calm.matches, ends: [] };
  let dirty = true, seen = cover, raf = 0, last = 0;
  if (o.draw) {
    const stage = make('div', 'dm-stage' + (o.tone ? ' ' + o.tone : '')), c = make('canvas'); stage.append(c); root.append(stage); c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.label || o.title);
    d.stage = stage; d.canvas = c; const g = c.getContext('2d', { willReadFrequently: !!o.pixels }); d.g = g;
    const size = () => {
      const w = Math.round(stage.clientWidth); if (!w) return; const h = cover ? 375 : Math.round(typeof o.h === 'function' ? o.h(w) : clamp(w * (o.h || .56), 300, 480)), k = cover ? 4 : Math.min(2, devicePixelRatio || 1);
      if (w === d.w && h === d.h) return; d.w = w; d.h = h; d.k = k; c.width = w * k; c.height = h * k; c.style.height = h + 'px'; o.resize?.(w, h); dirty = true; tick();
    };
    const ro = new ResizeObserver(size); ro.observe(stage); d.ends.push(() => ro.disconnect()); d.size = size;
    const io = new IntersectionObserver(e => { seen = cover || e.at(-1).isIntersecting; last = 0; tick(); }, { rootMargin: '80px' }); io.observe(stage); d.ends.push(() => io.disconnect());
    if (o.play && !cover) {
      const b = make('button', 'dm-play'); const show = () => { b.setAttribute('aria-label', d.playing ? '멈추기' : '움직이기'); b.classList.toggle('on', d.playing); }; show();
      b.onclick = () => { d.playing = !d.playing; show(); last = 0; tick(); }; stage.append(b); d.show = show;
    }
  }
  const paint = () => { if (!d.w) return; const g = d.g; g.setTransform(d.k, 0, 0, d.k, 0, 0); g.clearRect(0, 0, d.w, d.h); g.globalAlpha = 1; o.draw(g, d.w, d.h, d.time); };
  const frame = now => {
    raf = 0; if (!seen || d.dead) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; let busy = false;
    if (o.play && d.playing) { d.time += dt; busy = true; }
    if (o.once && d.time < o.once) { d.time += dt; busy = true; }
    if (o.step?.(dt, now)) busy = true;
    if (dirty || busy) { dirty = false; paint(); }
    if (busy) tick(); else last = 0;
  };
  const tick = () => { if (!raf && !d.dead && o.draw) raf = requestAnimationFrame(frame); };
  d.redraw = () => { dirty = true; tick(); }; d.paint = paint; d.again = () => { d.time = cover || calm.matches ? o.once : 0; d.redraw(); }; if (o.once) d.again();
  document.fonts?.ready.then(() => d.redraw()); if (calm.addEventListener) on(calm, 'change', () => { if (calm.matches) { d.playing = false; d.show?.(); } });
  d.destroy = () => { d.dead = true; cancelAnimationFrame(raf); ac.abort(); d.ends.forEach(f => f()); };

  /* 조절 버튼 */
  let bar = null; const ctl = () => bar || (bar = root.appendChild(make('div', 'dm-ctl')));
  d.range = (name, min, max, v, unit = '', step = 1, f) => {
    const id = 'dm' + ++uid, l = make('label', 'dm-rng', `<span>${name}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${v}"><output></output>`), i = l.children[1], u = l.children[2], dp = (String(step).split('.')[1] || '').length;
    const s = { get v() { return +i.value; }, set v(x) { i.value = x; s.show(); }, el: l, input: i, max(x) { i.max = x; s.show(); }, show() { u.textContent = (typeof unit === 'function' ? unit(+i.value) : num(+i.value, dp) + unit); i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); } };
    i.id = id; i.oninput = () => { s.show(); (f || d.change)?.(s); d.redraw(); }; ctl().append(l); s.show(); return s;
  };
  d.pick = (name, list, v = 0, f) => {
    const b = make('div', 'dm-seg'), s = { v, el: b, set(k) { s.v = k; [...b.children].forEach((x, i) => x.setAttribute('aria-pressed', i === k)); } }; b.setAttribute('role', 'group'); b.setAttribute('aria-label', name);
    list.forEach((n, i) => { const x = make('button', '', n); x.type = 'button'; x.onclick = () => { s.set(i); (f || d.change)?.(s); d.redraw(); }; b.append(x); }); s.set(v); ctl().append(b); return s;
  };
  d.toggle = (name, v, f) => { const b = make('button', 'dm-btn tg', name), s = { v, el: b, set(x) { s.v = x; b.setAttribute('aria-pressed', x); } }; b.type = 'button'; b.onclick = () => { s.set(!s.v); (f || d.change)?.(s); d.redraw(); }; s.set(v); d.row().append(b); return s; };
  let row = null; d.row = () => row || (row = ctl().appendChild(make('div', 'dm-row')));
  d.button = (name, f, main) => { const b = make('button', 'dm-btn' + (main ? ' main' : ''), name); b.type = 'button'; b.onclick = () => { f(b); d.redraw(); }; d.row().append(b); return b; };
  d.input = (name, v, f, area) => { const l = make('label', 'dm-inp', `<span>${name}</span>`), i = make(area ? 'textarea' : 'input'); i.value = v; i.spellcheck = false; i.autocapitalize = 'off'; i.autocomplete = 'off'; if (area) i.rows = area; else i.type = 'text'; i.oninput = () => { f(i.value); d.redraw(); }; l.append(i); ctl().append(l); return i; };
  // 결과값: out({ 이름: 값 })
  let res = null; d.out = v => { if (!res) { res = make('div', 'dm-out'); res.setAttribute('aria-live', 'off'); root.append(res); } const h = Object.entries(v).map(([k, x]) => `<div${Array.isArray(x) ? ` class="${x[1]}"` : ''}><span>${k}</span><b>${Array.isArray(x) ? x[0] : x}</b></div>`).join(''); if (res.h !== h) { res.h = h; res.innerHTML = h; } };
  d.say = s => { const p = root.querySelector('.dm-say') || root.appendChild(make('p', 'dm-say')); if (p.innerHTML !== s) p.innerHTML = s; };
  d.add = (t, cls, html) => root.appendChild(make(t, cls, html));

  // 끌 수 있는 점. pts()는 [[x, y], ...], move(i, x, y)는 옮긴 자리. 화살표 키로도 움직입니다.
  d.drag = ({ pts, move, r = 30, end, any, down }) => {
    const c = d.canvas; let i = -1, dx = 0, dy = 0; d.at = 0; d.held = -1; c.tabIndex = 0; c.setAttribute('aria-roledescription', '화살표 키로 점을 옮기고 Enter 키로 다음 점을 고르는 그림');
    const pos = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * d.w / b.width, (e.clientY - b.top) * d.h / b.height]; };
    const near = (x, y) => { let k = -1, m = r; pts().forEach((p, j) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < m) { m = q; k = j; } }); return k; };
    on(c, 'touchstart', e => { const [x, y] = pos(e.touches[0]); if (any || near(x, y) >= 0) e.preventDefault(); }, { passive: false });
    on(c, 'pointerdown', e => { const [x, y] = pos(e); i = near(x, y); if (i < 0 && any) i = any(x, y) ?? -1; if (i < 0) return; const p = pts()[i]; dx = p[0] - x; dy = p[1] - y; if (any) dx = dy = 0; d.held = d.at = i; try { c.setPointerCapture(e.pointerId); } catch {} down?.(i, x, y); move(i, x + dx, y + dy); d.redraw(); });
    on(c, 'pointermove', e => { const [x, y] = pos(e); if (i >= 0) { move(i, x + dx, y + dy); d.redraw(); } else c.style.cursor = any || near(x, y) >= 0 ? 'grab' : ''; });
    const up = e => { if (i >= 0) { const [x, y] = pos(e); end?.(i, x + dx, y + dy); i = d.held = -1; d.redraw(); } }; on(c, 'pointerup', up); on(c, 'pointercancel', up);
    on(c, 'keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); const p = pts()[d.at], s = e.shiftKey ? 1 : 6; move(d.at, p[0] + k[0] * s, p[1] + k[1] * s); end?.(d.at, ...pts()[d.at]); d.redraw(); } else if (e.key === 'Enter') { d.at = (d.at + 1) % pts().length; d.redraw(); } });
    on(c, 'focus', d.redraw); on(c, 'blur', d.redraw);
    d.focus = k => d.held === k || (document.activeElement === c && c.matches(':focus-visible') && d.at === k);
  };
  return d;
}
// 화면 어디든 눌러서 쓰는 그림
export function tap(d, { down, move, up, hold }) {
  const c = d.canvas; let live = false; const pos = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * d.w / b.width, (e.clientY - b.top) * d.h / b.height]; };
  if (hold) d.on(c, 'touchstart', e => e.preventDefault(), { passive: false });
  d.on(c, 'pointerdown', e => { live = true; try { c.setPointerCapture(e.pointerId); } catch {} down?.(...pos(e), e); d.redraw(); });
  d.on(c, 'pointermove', e => { move?.(...pos(e), live, e); if (live) d.redraw(); });
  const f = e => { if (live) { live = false; up?.(...pos(e), e); d.redraw(); } }; d.on(c, 'pointerup', f); d.on(c, 'pointercancel', f);
}
