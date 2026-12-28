// story.js: 글의 내용을 단계별로 보여 주는 설명 그림. 화면에 들어오면 차례로 넘어가고, 번호를 누르면 그 단계로 갑니다.
// flow: 상자와 연결선  /  dots: 전체 가운데 얼마인지  /  parts: 비중의 변화  /  time: 연표
import { demo, calm, C, clamp, mix, ease, txt, box, path, dot, num } from './kit.js';
const wrap = (g, s, size, w, max, line = 3) => { g.font = `${w} ${size}px "Pretendard Subset", Pretendard, sans-serif`; const out = ['']; for (const q of s.split(' ')) { const t = out.at(-1) ? out.at(-1) + ' ' + q : q; if (g.measureText(t).width <= max || !out.at(-1)) out[out.length - 1] = t; else out.push(q); } return out.slice(0, line); };

// 단계 넘기기: 번호 단추, 설명, 자동 넘김을 맡습니다
function stepped(el, o, caps, opt) {
  let i = 0, u = 1, t = 0, hand = false; const d = demo(el, { title: o.t, note: o.n, play: caps.length > 1, ...opt, step: dt => { if (u < 1) { u = Math.min(1, u + dt / .7); return true; } if (caps.length > 1 && d.playing && !hand && !d.cover) { t += dt; if (t > 2.6 + caps[i].length * .045) { if (i < caps.length - 1) go(i + 1); else hand = true; } } return false; } });
  const nav = d.add('div', 'dm-steps'), say = d.add('div', 'dm-caps', caps.map(c => `<p>${c}</p>`).join('')), P = [...say.children], B = caps.length > 1 ? caps.map((_, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k + 1; b.setAttribute('aria-label', `${k + 1}단계`); b.onclick = () => { hand = true; go(k); }; nav.append(b); return b; }) : [];
  const pb = d.root.querySelector('.dm-play'); if (pb) nav.append(pb); if (!B.length) nav.remove(); const go = k => { d.prev = i; i = k; t = 0; u = d.cover ? 1 : 0; mark(); d.redraw(); }, mark = () => { P.forEach((p, k) => p.classList.toggle('on', k === i)); B.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  d.prev = 0; mark(); d.go = go; Object.defineProperty(d, 'i', { get: () => i }); Object.defineProperty(d, 'u', { get: () => ease(u) }); if (d.cover) go(o.cover ?? caps.length - 1); return d;
}

/* 상자와 연결선 */
export function flow(el, o) {
  const N = o.nodes.map(s => { const [, id, x, y, k, label] = s.match(/^(\w+):([\d.]+),([\d.]+)([a-z]?) (.+)$/); return { id, x: +x, y: +y, k, label }; }), E = (o.edges || '').split(' ').filter(Boolean).map(s => { const [a, b] = s.split('>'); return { a: N.find(n => n.id === a), b: N.find(n => n.id === b), key: s }; });
  const S = o.steps.map(s => { const [on, cap] = s.split(/\|(.+)/); return { on: new Set(on.split(' ')), cap }; }), cols = Math.max(...N.map(n => n.x)) + 1, rows = Math.max(...N.map(n => n.y)) + 1, turn = w => w < 560 && cols > 2 && cols > rows;
  const d = stepped(el, o, S.map(s => s.cap), { h: w => turn(w) ? cols * 88 + 24 : rows * (w < 560 ? 104 : 112) + 40, draw });
  const lit = (k, s) => S[s].on.has(k) ? 1 : 0, amt = k => mix(lit(k, d.prev), lit(k, d.i), d.u);
  function draw(g, w, h, t) {
    const T = turn(w), c = T ? rows : cols, r = T ? cols : rows, cw = (w - 24) / c, ch = (h - 24) / r, bw = Math.min(cw - (w < 560 ? c > 2 ? 26 : 14 : 34), 220), size = w < 560 ? 14 : 16.5; const pos = n => [12 + ((T ? n.y : n.x) + .5) * cw, 12 + ((T ? n.x : n.y) + .5) * ch]; N.forEach(n => { n.L = wrap(g, n.label, size, 700, bw - 22); n.h = Math.max(46, n.L.length * (size * 1.32) + 22); [n.X, n.Y] = pos(n); });
    for (const e of E) { const { a, b } = e, q = amt(e.key), dx = b.X - a.X, dy = b.Y - a.Y, cut = n => { const s = Math.min((bw / 2 + 7) / Math.max(1e-6, Math.abs(dx)), (n.h / 2 + 7) / Math.max(1e-6, Math.abs(dy))); return s; }, s0 = cut(a), s1 = 1 - cut(b), A = [a.X + dx * s0, a.Y + dy * s0], Z = [a.X + dx * s1, a.Y + dy * s1], both = E.some(f => f.a === b && f.b === a), L = Math.hypot(dx, dy) || 1, off = both ? 9 : 0, nx = -dy / L * off, ny = dx / L * off; if (s1 <= s0) continue; A[0] += nx; Z[0] += nx; A[1] += ny; Z[1] += ny; const bad = e.key.endsWith('!'), col = q > .02 ? C.blue : '#b4cfe6';
      g.globalAlpha = 1; path(g, [A, Z], { c: '#b4cfe6', w: 2 }); if (q > .02) { g.globalAlpha = q; path(g, [A, Z], { c: C.blue, w: 3 }); } const an = Math.atan2(Z[1] - A[1], Z[0] - A[0]); path(g, [[Z[0] - Math.cos(an - .5) * 9, Z[1] - Math.sin(an - .5) * 9], Z, [Z[0] - Math.cos(an + .5) * 9, Z[1] - Math.sin(an + .5) * 9]], { c: col, w: q > .02 ? 3 : 2 }); if (q > .4) { const m = (t * .55 + e.key.length * .13) % 1; dot(g, mix(A[0], Z[0], m), mix(A[1], Z[1], m), 5, C.blue, '#fff', 2); } g.globalAlpha = 1; }
    for (const n of N) { const q = amt(n.id), hue = n.k === 'x' ? C.red : n.k === 'g' ? '#168a56' : C.blue, x = n.X - bw / 2, y = n.Y - n.h / 2; g.save(); g.shadowColor = `rgba(6,32,90,${.1 + q * .18})`; g.shadowBlur = 8 + q * 14; g.shadowOffsetY = 2 + q * 5; box(g, x, y, bw, n.h, n.k === 'p' ? n.h / 2 : 14, '#fff'); g.restore(); if (q > .01) { g.globalAlpha = q; box(g, x, y, bw, n.h, n.k === 'p' ? n.h / 2 : 14, hue); g.globalAlpha = 1; } n.L.forEach((s, i) => txt(g, s, n.X, n.Y + (i - (n.L.length - 1) / 2) * size * 1.32 + 1, { size, w: 700, a: 'center', c: q > .5 ? '#fff' : C.ink })); }
  }
  return d;
}

/* 전체 가운데 얼마인지: steps [[설명, [[개수, 색, 이름], …]], …] */
export function dots(el, o) {
  const n = o.of || 100, HUE = { b: C.blue, g: '#0e9a8a', y: '#c98500', r: C.red, n: '#c9dded' }, S = o.steps.map(([, L]) => { const a = []; L.forEach(([k, c]) => { for (let i = 0; i < k; i++) a.push(HUE[c]); }); while (a.length < n) a.push(HUE.n); return a; });
  const d = stepped(el, o, o.steps.map(s => s[0]), { h: w => { const c = w < 560 ? 20 : 25; return Math.ceil(n / c) * ((w - 40) / c) + 40 + o.steps.reduce((m, s) => Math.max(m, s[1].length), 0) * 26; }, draw });
  function draw(g, w) {
    const c = w < 560 ? 20 : 25, s = (w - 40) / c, r = Math.min(s * .36, 13); for (let i = 0; i < n; i++) { const x = 20 + (i % c + .5) * s, y = 22 + (Math.floor(i / c) + .5) * s, k = clamp(d.u * 1.6 - i / n * .6), A = S[d.prev][i], B = S[d.i][i]; dot(g, x, y, r, A); if (A !== B) { g.globalAlpha = k; dot(g, x, y, r * mix(.4, 1, k), B); g.globalAlpha = 1; } }
    let y = 22 + Math.ceil(n / c) * s + 18; for (const [k, h, name] of o.steps[d.i][1]) { dot(g, 28, y, 6, HUE[h]); txt(g, `${name} ${num(k)}${o.unit || '명'}`, 44, y + 1, { size: 15, w: 600 }); y += 26; }
  }
  return d;
}

/* 비중의 변화: parts [이름…], steps [[상태 이름, [비율…], 설명], …] */
export function parts(el, o) {
  const HUE = [C.blue, '#7db8f5', '#0e9a8a', '#c98500', '#8aa3bd'], d = stepped(el, o, o.steps.map(s => s[2]), { h: w => (w < 560 ? 190 : 176) + (w < 560 ? Math.ceil(o.parts.length / 2) : Math.ceil(o.parts.length / 4)) * 28, draw });
  function draw(g, w) {
    const V = o.steps.map(s => { const m = o.abs || s[1].reduce((a, b) => a + b, 0); return s[1].map(v => v / m); }), v = V[d.i].map((x, i) => mix(V[d.prev][i], x, d.u)), L = 20, W = w - 40, y = 66, h = 74; txt(g, o.steps[d.i][0], L, 34, { size: 20, w: 800 }); let x = L; box(g, L, y, W, h, 12, '#e3f0fa');
    v.forEach((q, i) => { const bw = Math.max(0, W * q - 2); if (bw > 1) { box(g, x, y, bw, h, Math.min(8, bw / 2), HUE[i]); const s = o.fmt ? o.fmt(o.steps[d.i][1][i]) : num(o.steps[d.i][1][i], o.steps[d.i][1][i] % 1 ? 1 : 0) + (o.unit ?? '%'); g.font = '800 17px "Pretendard Subset"'; if (g.measureText(s).width < bw - 12) txt(g, s, x + bw / 2, y + h / 2 + 1, { size: 17, w: 800, a: 'center', c: i === 1 ? C.ink : '#fff' }); } x += bw + 2; });
    const c = w < 560 ? 2 : 4; o.parts.forEach((p, i) => { const X = L + (i % c) * W / c, Y = y + h + 28 + Math.floor(i / c) * 28; box(g, X, Y - 6, 12, 12, 3, HUE[i]); txt(g, p, X + 19, Y + 1, { size: w < 560 ? 14 : 15, w: 600, max: W / c - 24 }); });
  }
  return d;
}

/* 연표: ev [[때, 제목, 설명], …] */
export function time(el, o) {
  const E = o.ev, n = E.length, d = stepped(el, o, E.map(e => e[2]), { h: () => 176, draw }); d.canvas.style.cursor = 'pointer'; d.on(d.canvas, 'click', e => { const r = d.canvas.getBoundingClientRect(), k = clamp(Math.round(((e.clientX - r.left) / r.width * d.w - 34) / ((d.w - 68) / Math.max(1, n - 1))), 0, n - 1); d.root.querySelectorAll('.dm-steps button')[k]?.click(); });
  function draw(g, w) {
    const taken = [], room = (i, s) => { g.font = `600 ${w < 560 ? 12 : 14}px "Pretendard Subset"`; const m = g.measureText(s).width / 2 + 3, c = X(i), l = i === 0 && w < 560 ? c - 3 : i === n - 1 && w < 560 ? c - m * 2 : c - m, z = [l, l + m * 2]; if (i < n - 1 && Math.abs(p - n + 1) > .5) { const t = g.measureText(E[n - 1][0]).width; if (z[1] > X(n - 1) - (w < 560 ? t : t / 2) - 3) return false; } if (taken.some(q => z[0] < q[1] && z[1] > q[0])) return false; taken.push(z); return true; }, X = i => mix(34, w - 34, n > 1 ? i / (n - 1) : .5), y = 118, p = mix(d.prev, d.i, d.u); path(g, [[X(0), y], [X(n - 1), y]], { c: '#b4cfe6', w: 4 }); path(g, [[X(0), y], [X(p), y]], { c: C.blue, w: 4 }); E.forEach((e, i) => { const q = clamp(1 - Math.abs(i - p)); dot(g, X(i), y, 7 + q * 6, i <= p + .01 ? C.blue : '#fff', i <= p + .01 ? '#fff' : '#9dbbd4', 3); if (q < .5 && room(i, e[0])) txt(g, e[0], X(i), y + 30, { size: w < 560 ? 12 : 14, w: 600, a: i === 0 && w < 560 ? 'left' : i === n - 1 && w < 560 ? 'right' : 'center', c: C.mute, max: (w - 40) / n + (w < 560 ? 0 : 10) }); });
    const e = E[d.i], cx = clamp(X(p), 20, w - 20); g.globalAlpha = clamp(d.u * 1.4); txt(g, e[0], 20, 32, { size: 16, w: 700, c: C.blue }); wrap(g, e[1], w < 560 ? 18 : 22, 800, w - 40, 2).forEach((s, i) => txt(g, s, 20, 62 + i * 24, { size: w < 560 ? 18 : 22, w: 800 })); g.globalAlpha = 1; path(g, [[cx, y + 18], [cx, y + 24]], { c: C.blue, w: 3 });
  }
  return d;
}

/* 값에 따라 달라지는 곡선: x [이름, 최소, 최대, 단위, 눈금], y [이름, 단위, 소수], p 다른 조절값, f(x, p)는 값 하나 또는 여러 개 */
export function curve(el, o) {
  const [xn, a, b, xu = '', xs = 1] = o.x, [yn, yu = '', dp = 0] = o.y, HUE = [C.blue, '#c98500', '#0e9a8a'], d = demo(el, { title: o.t, note: o.n, h: w => clamp(w * .5, 290, 400), draw }), yr = xu === '년' && a > 1800, fx = q => yr ? q + xu : num(q) + xu, xs1 = d.range(xn, a, b, o.at, yr ? fx : xu, xs), P = (o.p || []).map(p => d.range(p[0], p[1], p[2], p[3], p[4] || '', p[5] || 1)), v = () => P.map(s => s.v), F = (x, p) => [].concat(o.f(x, ...p)), fy = q => num(q, dp) + yu;
  let box0 = null, cur = null; const move = e => { if (!box0) return; const r = d.canvas.getBoundingClientRect(), [L, W] = box0, q = clamp(((e.clientX - r.left) * d.w / r.width - L) / W); xs1.v = Math.round(mix(a, b, q) / xs) * xs; d.redraw(); }; let down = false; d.canvas.style.cursor = 'ew-resize'; d.on(d.canvas, 'pointerdown', e => { down = true; d.canvas.setPointerCapture?.(e.pointerId); move(e); }); d.on(d.canvas, 'pointermove', e => { if (down) move(e); }); for (const k of ['pointerup', 'pointercancel']) d.on(d.canvas, k, () => { down = false; });
  function draw(g, w, h) {
    const p = v(), N = 120, ys = Array.from({ length: N + 1 }, (_, i) => F(mix(a, b, i / N), p)), goal = o.max ? (typeof o.max === 'function' ? o.max(...p) : o.max) : Math.max(...ys.flat()) * 1.12 || 1, L = 20, R = w - 20, T = o.names ? 62 : 44, B = h - 44, Y = q => B - (B - T) * clamp(q / goal, 0, 1.02), X = x => L + (R - L) * (x - a) / (b - a); cur = goal; box0 = [L, R - L];
    for (const q of [.25, .5, .75, 1]) path(g, [[L, B - (B - T) * q], [R, B - (B - T) * q]], { c: '#dcebf7', w: 1 }); path(g, [[L, B], [R, B]], { c: '#9dbbd4', w: 1.5 }); txt(g, yn, L, 22, { size: 14, w: 600, c: C.mute }); txt(g, fx(a), L, B + 22, { size: 14, w: 500, c: C.mute }); txt(g, fx(b), R, B + 22, { size: 14, w: 500, c: C.mute, a: 'right' });
    if (o.names) { let x = L; o.names.forEach((s, i) => { box(g, x, 38, 14, 4, 2, HUE[i]); x += 20 + txt(g, s, x + 20, 41, { size: 13.5, w: 600 }) + 16; }); }
    const x = xs1.v, V = F(x, p); ys[0].forEach((_, i) => { const pts = ys.map((r, k) => [L + (R - L) * k / N, Y(r[i])]); if (ys[0].length === 1) { g.beginPath(); g.moveTo(L, B); pts.forEach(q => g.lineTo(...q)); g.lineTo(R, B); g.fillStyle = '#1b64ff16'; g.fill(); } path(g, pts, { c: HUE[i], w: 3 }); }); path(g, [[X(x), T - 6], [X(x), B]], { c: '#061a3d55', w: 1.5, dash: [4, 5] });
    V.forEach((q, i) => { dot(g, X(x), Y(q), 7, HUE[i], '#fff', 3); }); const used = []; V.map((q, i) => [Y(q), q, i]).sort((m, n) => m[0] - n[0]).forEach(([y, q, i]) => { let yy = clamp(y - 20, T - 4, B - 14); while (used.some(u => Math.abs(u - yy) < 26)) yy += 26; used.push(yy); const s = fy(q); g.font = '800 15px "Pretendard Subset"'; const tw = g.measureText(s).width + 20, l = X(x) + 12 + tw > R ? X(x) - 12 - tw : X(x) + 12; box(g, l, yy - 13, tw, 26, 13, HUE[i]); txt(g, s, l + tw / 2, yy + 1, { size: 15, w: 800, a: 'center', c: '#fff' }); });
    d.say(o.say(x, ...V, ...p));
  }
  void cur; return d;
}

/* 조절하면 다시 계산되는 막대: rows(...값) → [[이름, 값, 적을 말, 색], …] */
export function calc(el, o) {
  const HUE = { b: C.blue, y: '#c98500', g: '#0e9a8a', r: C.red, n: '#8aa3bd' }; let now = null; const d = demo(el, { title: o.t, note: o.n, h: () => (o.count || 3) * 62 + 20, draw, step: dt => { let go = false; const R = o.rows(...P.map(s => s.v)); now ||= R.map(r => d.cover || calm.matches ? r[1] : 0); R.forEach((r, i) => { const q = now[i] ?? 0, z = q + (r[1] - q) * Math.min(1, dt * 9); if (Math.abs(r[1] - q) > Math.abs(r[1]) * .002 + 1e-6) go = true; now[i] = go ? z : r[1]; }); return go; } }), P = o.p.map(p => Array.isArray(p[1]) ? d.pick(p[0], p[1], p[2] || 0) : d.range(p[0], p[1], p[2], p[3], p[4] || '', p[5] || 1));
  function draw(g, w) {
    const v = P.map(s => s.v), R = o.rows(...v); const m = o.max ? (typeof o.max === 'function' ? o.max(...v) : o.max) : Math.max(...R.map(r => r[1]), 1e-9), sm = w < 520, W = w - 40; g.font = `800 ${sm ? 15 : 17}px "Pretendard Subset"`; const room = Math.max(...R.map(r => g.measureText(r[2]).width)) + 14;
    R.forEach((r, i) => { const y = 14 + i * 62; txt(g, r[0], 20, y + 11, { size: sm ? 14 : 15.5, w: 600 }); const M = W - room, bw = clamp((now?.[i] ?? r[1]) / m) * M; box(g, 20, y + 25, M, 20, 5, '#e3f0fa'); if (bw > .5) { g.beginPath(); g.roundRect(20, y + 25, Math.max(2, bw), 20, [0, 5, 5, 0]); g.fillStyle = HUE[r[3] || 'b']; g.fill(); } txt(g, r[2], 20 + M + 12, y + 36, { size: sm ? 15 : 17, w: 800 }); });
    if (o.say) d.say(o.say(...v));
  }
  return d;
}

/* 같은 내용을 두 가지 이상으로 보여 주기: tabs [[이름, 내용(html), 설명], …] */
export function pair(el, o) {
  const d = demo(el, { title: o.t, note: o.n }), T = o.tabs, w = d.add('div', 'dm-pair', T.map(t => `<div class="${o.mono ? 'mono' : ''}">${t[1]}</div>`).join('')), c = d.add('div', 'dm-caps', T.map(t => `<p>${t[2] || ''}</p>`).join('')), s = d.pick(o.t, T.map(t => t[0]), 0, () => show()), show = () => [w, c].forEach(x => [...x.children].forEach((e, i) => e.classList.toggle('on', i === s.v)));
  w.before(s.el.parentNode); show(); return d;
}
