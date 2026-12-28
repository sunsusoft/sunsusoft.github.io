// phys.js: 잡음, 원, 진자, 빛, 방울, 색. 식으로 움직이는 그림
import { demo, tap, C, clamp, mix, ease, TAU, num, txt, path, dot, box, tag, arrow, handle } from './kit.js';
import { rng } from './crowd.js';

/* 자연스러운 무작위 */
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const value = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
export function noise(el) {
  const o = document.createElement('canvas'), q = o.getContext('2d'); let key = '';
  const d = demo(el, { title: '무작위로 만드는 구름과 산', note: '세 그림 모두 같은 무작위 숫자에서 나왔습니다.', h: w => w < 560 ? 320 : 380, play: true, draw }), m = d.pick('방법', ['그대로 뿌리기', '사이를 잇기', '겹치기'], 2), n = d.range('겹치는 횟수', 1, 7, 6, '번', 1), r = d.range('작은 무늬의 세기', .2, .8, .5, '', .05);
  const f = (x, y) => { if (m.v === 0) return hash(Math.floor(x * 24), Math.floor(y * 24)); if (m.v === 1) return value(x * 1.6, y * 1.6); let s = 0, a = 1, t = 0, k = 1.6; for (let i = 0; i < n.v; i++) { s += a * value(x * k + i * 17, y * k + i * 9); t += a; a *= r.v; k *= 2; } return s / t; };
  function draw(g, w, h, time) {
    const W = Math.ceil(w / 4), H = Math.ceil(h * .62 / 4), s = m.v ? time * .05 : 0; o.width = W; o.height = H; const I = q.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = m.v ? ease((f(x / 34 + s, y / 34 + 5) - .4) * 3.2) : f(x / 34, y / 34), k = (y * W + x) * 4, t = y / H; I.data[k] = mix(mix(70, 178, t), 255, v); I.data[k + 1] = mix(mix(160, 220, t), 255, v); I.data[k + 2] = mix(mix(250, 252, t), 255, v); I.data[k + 3] = 255; } q.putImageData(I, 0, 0); g.imageSmoothingEnabled = m.v > 0; g.drawImage(o, 0, 0, w, h * .62); g.fillStyle = '#dff1fd'; g.fillRect(0, h * .62, w, h);
    [[.52, '#9fd0f5', 40], [.6, '#5fa6ec', 80], [.7, '#1f63d8', 120]].forEach(([y, c, z], i) => { const p = []; for (let x = 0; x <= w; x += 2) p.push([x, h * (y + .2) - f(x / 130 + z + s * (1 + i), z) * h * .34]); p.push([w, h], [0, h]); path(g, p, { fill: c, close: true }); });
    d.say(['숫자를 하나씩 따로 뽑으면 텔레비전의 지직거림이 됩니다. 이웃한 점끼리 아무 관계가 없기 때문입니다.', '드문드문 숫자를 뽑고 그 사이를 부드럽게 이었습니다. 매끄럽지만 너무 둥글둥글합니다.', `무늬를 절반 크기로 줄여 가며 ${n.v}번 겹쳤습니다. ${n.v < 3 ? '아직 큰 덩어리만 보입니다.' : r.v > .65 ? '작은 무늬가 강해서 거칠고 젊은 산이 되었습니다.' : r.v < .35 ? '작은 무늬가 약해서 오래 깎인 언덕처럼 보입니다.' : '큰 모양 안에 작은 모양이 들어 있어 산과 구름처럼 보입니다.'}`][m.v]);
    n.el.style.display = r.el.style.display = m.v === 2 ? '' : 'none';
  }
  return d;
}

/* 원으로 그리는 그림 */
export function fourier(el) {
  const N = 256; let P = [], F = [], own = null, trail = [], drawing = false;
  const d = demo(el, { title: '도는 원을 이어 붙여 그리기', note: '빈 곳에 손가락으로 직접 그리면 그 모양을 원으로 바꿉니다.', h: w => w < 560 ? 340 : 400, play: true, resize: () => { if (!own) base(); }, draw }), n = d.range('원의 개수', 1, 80, 12, '개', 1);
  const fit = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const t = L.at(-1) + Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]), Q = pts.concat([pts[0]]); L.push(t); let j = 0; P = Array.from({ length: N }, (_, i) => { const s = i / N * t; while (L[j + 1] < s) j++; const u = (s - L[j]) / (L[j + 1] - L[j] || 1); return [mix(Q[j][0], Q[j + 1][0], u), mix(Q[j][1], Q[j + 1][1], u)]; }); F = []; for (let k = -N / 2; k < N / 2; k++) { let a = 0, b = 0; P.forEach(([x, y], i) => { const q = -TAU * k * i / N; a += x * Math.cos(q) - y * Math.sin(q); b += x * Math.sin(q) + y * Math.cos(q); }); F.push({ k, r: Math.hypot(a, b) / N, p: Math.atan2(b, a) }); } const c = F.find(f => !f.k); F = [c, ...F.filter(f => f.k).sort((a, b) => b.r - a.r)]; trail = []; };
  // 처음 모양: 잎 하나가 달린 물방울
  function base() { const s = Math.min(d.w, d.h) * .36, X = d.w / 2, Y = d.h / 2 + s * .22, p = []; for (let i = 0; i < 200; i++) { const t = i / 200 * TAU, r = 1 - .0 * t; p.push([X + Math.sin(t) * Math.sin(t / 2) ** 1.6 * s * .92 * r, Y - Math.cos(t) * s * (Math.cos(t) > 0 ? 1.12 : .82)]); } fit(p); }
  const at = (m, t) => { let x = 0, y = 0; const c = []; for (let i = 0; i <= m && i < F.length; i++) { const f = F[i], a = TAU * f.k * t + f.p; if (i) c.push([x, y, f.r]); x += f.r * Math.cos(a); y += f.r * Math.sin(a); } c.push([x, y, 0]); return c; };
  tap(d, { hold: true, down: (x, y) => { drawing = true; own = [[x, y]]; }, move: (x, y, live) => { if (live && own && Math.hypot(x - own.at(-1)[0], y - own.at(-1)[1]) > 3) own.push([x, y]); }, up: () => { drawing = false; if (own.length > 12) fit(own); else { own = null; base(); } } });
  function draw(g, w, h, time) {
    if (drawing) { path(g, own, { c: C.blue, w: 4 }); d.say('한 번에 이어 그린 다음 손을 떼세요.'); return; } if (!F.length) return; const T = d.cover ? .62 : time / 7 % 1, m = n.v; path(g, P, { c: '#b4cfe6', w: 2, close: true, dash: [2, 7] });
    const full = []; for (let i = 0; i <= 180; i++) full.push(at(m, T - i / 180).at(-1)); for (let i = 1; i < full.length; i++) { g.globalAlpha = mix(1, .16, i / 180); path(g, [full[i - 1], full[i]], { c: C.blue, w: 4.5 }); } g.globalAlpha = 1;
    const c = at(m, T); for (let i = 0; i < c.length - 1; i++) { dot(g, c[i][0], c[i][1], c[i][2], null, i < 14 ? '#38a6ff88' : '#38a6ff33', 1.2); path(g, [c[i], c[i + 1]], { c: C.ink, w: 1.4 }); } dot(g, c.at(-1)[0], c.at(-1)[1], 6, C.gold, '#fff', 2.5);
    d.say(m < 3 ? '원 한두 개로는 타원 정도만 그릴 수 있습니다.' : m < 10 ? `원 ${m}개로 대략의 모양이 나옵니다. 큰 원이 전체를, 작은 원이 자세한 부분을 맡습니다.` : `원 ${m}개면 거의 같습니다. 점선으로 표시한 원래 모양과 비교해 보세요. 남은 작은 원들은 버려도 눈에 띄지 않습니다.`);
  }
  return d;
}

/* 갈라지는 진자 */
export function chaos(el) {
  let S = [], age = 0, split = 0; const K = ['#1b64ff', '#f2a71b', '#0e9a8a'];
  const d = demo(el, { title: '거의 같은 곳에서 출발한 세 진자', note: '마찰이 없는 이중 진자를 계산했습니다. 처음 각도만 아주 조금 다릅니다.', h: w => w < 560 ? 340 : 400, play: true, draw, step }), a = d.range('처음 각도의 차이', -4, 0, -2, v => `${10 ** v < .01 ? (10 ** v).toFixed(4) : 10 ** v < .1 ? (10 ** v).toFixed(2) : (10 ** v).toFixed(1)}도`, 1, () => again());
  const again = () => { age = split = 0; S = [0, 1, 2].map(i => ({ s: [2.1 + i * 10 ** a.v * Math.PI / 180, 0, 2.5, 0], tr: [] })); }; again(); d.button('처음부터', again);
  const der = ([p, u, q, v]) => { const G = 9.8, z = p - q, D = 2 - Math.cos(2 * z) + 1; return [u, (-3 * G * Math.sin(p) - G * Math.sin(p - 2 * q) - 2 * Math.sin(z) * (v * v + u * u * Math.cos(z))) / D, v, 2 * Math.sin(z) * (2 * u * u + 2 * G * Math.cos(p) + v * v * Math.cos(z)) / D]; };
  const rk = (s, h) => { const f = (a, b, k) => a.map((x, i) => x + b[i] * k), A = der(s), B = der(f(s, A, h / 2)), E = der(f(s, B, h / 2)), H = der(f(s, E, h)); return s.map((x, i) => x + h / 6 * (A[i] + 2 * B[i] + 2 * E[i] + H[i])); };
  const tip = s => [Math.sin(s[0]) + Math.sin(s[2]), Math.cos(s[0]) + Math.cos(s[2])];
  const run = dt => { const n = Math.ceil(dt / .004); for (let i = 0; i < n; i++) { for (const p of S) p.s = rk(p.s, dt / n); } age += dt; for (const p of S) { p.tr.push(tip(p.s)); if (p.tr.length > 130) p.tr.shift(); } const t = S.map(p => tip(p.s)), m = Math.max(Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), Math.hypot(t[0][0] - t[2][0], t[0][1] - t[2][1])); if (!split && m > .5) split = age; };
  if (d.cover) for (let i = 0; i < 900; i++) run(1 / 90);
  function step(dt) { if (!d.playing || !dt) return d.playing; run(dt); return true; }
  function draw(g, w, h) {
    const s = Math.min(w, h) * .225, X = w / 2, Y = h * .46; S.forEach((p, i) => { for (let j = 1; j < p.tr.length; j++) { g.globalAlpha = (j / p.tr.length) ** 1.5 * .75; path(g, [p.tr[j - 1], p.tr[j]].map(([x, y]) => [X + x * s, Y + y * s]), { c: K[i], w: 2.4 }); } g.globalAlpha = 1; });
    [...S].reverse().forEach((p, j) => { const i = 2 - j, A = [X + Math.sin(p.s[0]) * s, Y + Math.cos(p.s[0]) * s], [x, y] = tip(p.s), B = [X + x * s, Y + y * s]; path(g, [[X, Y], A, B], { c: C.ink, w: 3 }); dot(g, ...A, 7, C.ink); dot(g, ...B, 11, K[i], '#fff', 3); }); dot(g, X, Y, 5, C.ink);
    d.out({ '지난 시간': num(age, 1) + '초', '갈라진 때': split ? num(split, 1) + '초' : '아직 함께' }); d.say(split ? `${num(split, 1)}초 무렵부터 세 진자가 서로 다른 길로 갔습니다. 차이를 열 배 줄여도 갈라지는 때는 조금 늦춰질 뿐입니다.` : '아직은 한 개처럼 움직입니다. 눈에 보이지 않는 차이가 자라고 있습니다.');
  }
  return d;
}

/* 빛의 굴절 */
export function snell(el) {
  let q = 48; const M = [['물', 1.333, '#8fd0fa'], ['유리', 1.52, '#a9d8e4'], ['다이아몬드', 2.417, '#b9cdf6']];
  const d = demo(el, { title: '빛이 경계를 지날 때', note: '노란 점을 끌어 빛이 들어오는 각도를 바꾸세요.', h: w => w < 560 ? 340 : 400, draw }), m = d.pick('들어가는 곳', M.map(x => x[0]), 0), up = d.pick('빛의 방향', ['공기에서 안으로', '안에서 공기로'], d.cover ? 0 : 0);
  const R = () => Math.min(d.w * .42, d.h * .44), src = () => { const a = q * Math.PI / 180, s = up.v ? 1 : -1; return [d.w / 2 - Math.sin(a) * R(), d.h / 2 + s * Math.cos(a) * R()]; };
  d.drag({ pts: () => [src()], r: 60, move: (_, x, y) => { q = clamp(Math.atan2(Math.abs(x - d.w / 2) || 0, Math.abs(y - d.h / 2) || .01) * 180 / Math.PI, 0, 85); } });
  function draw(g, w, h) {
    const X = w / 2, Y = h / 2, n = M[m.v][1], r = R(), a = q * Math.PI / 180, s = up.v ? 1 : -1, k = Math.sin(a) * (up.v ? n : 1 / n), all = k > 1, b = Math.asin(Math.min(1, k)), D = b * 180 / Math.PI, S = src();
    const G = g.createLinearGradient(0, Y, 0, h); G.addColorStop(0, M[m.v][2]); G.addColorStop(1, '#2f7fdc'); g.fillStyle = G; g.fillRect(0, Y, w, h - Y); path(g, [[0, Y], [w, Y]], { c: '#fff', w: 2.5 }); path(g, [[X, Y - r], [X, Y + r]], { c: '#061a3d66', w: 1.5, dash: [5, 6] }); txt(g, '공기', 18, Y - 18, { size: 15, w: 700 }); txt(g, M[m.v][0], 18, Y + 20, { size: 15, w: 700 });
    const ray = (p, z, c, W) => { g.save(); g.shadowColor = '#ffb80099'; g.shadowBlur = 12; path(g, [p, z], { c, w: W }); g.restore(); }; ray(S, [X, Y], '#ffd34d', 6); const o = [X + Math.sin(b) * r * 1.05, Y - s * Math.cos(b) * r * 1.05], f = [X + Math.sin(a) * r, Y + s * Math.cos(a) * r], ref = all ? 1 : clamp(.5 * (((Math.sin(a - b)) / (Math.sin(a + b) || 1)) ** 2 + ((Math.tan(a - b)) / (Math.tan(a + b) || 1)) ** 2) || .02, .02, 1);
    g.globalAlpha = clamp(ref * 1.6 + .08); ray([X, Y], f, '#ffd34d', all ? 6 : 3); g.globalAlpha = 1; if (!all) { path(g, [[X, Y], [X + Math.sin(a) * r * .95, Y - s * Math.cos(a) * r * .95]], { c: '#061a3d66', w: 1.5, dash: [3, 6] }); ray([X, Y], o, '#ffd34d', 6); }
    const arc = (t0, t1, l, S0) => { g.beginPath(); g.arc(X, Y, 46, Math.min(t0, t1), Math.max(t0, t1)); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke(); const z = (t0 + t1) / 2; tag(g, l, X + Math.cos(z) * 82, Y + Math.sin(z) * 82, { size: 14 }); void S0; }; const nIn = s < 0 ? -Math.PI / 2 : Math.PI / 2; arc(nIn, nIn + s * a, num(q) + '도'); if (!all) { const nO = -nIn; arc(nO, nO + s * b, num(D) + '도'); } handle(g, ...S, d.focus(0), '#e09a00');
    const crit = Math.asin(1 / n) * 180 / Math.PI; d.say(all ? `${num(crit, 0)}도를 넘으면 빛이 밖으로 나가지 못하고 모두 되돌아옵니다. 물속에서 올려다본 수면이 거울처럼 보이는 까닭입니다.` : up.v ? `밖으로 나갈 때는 더 눕습니다. ${num(crit, 0)}도까지 기울이면 수면을 따라 눕고, 넘으면 나가지 못합니다.` : q < 4 ? '똑바로 들어가면 꺾이지 않습니다. 속도는 느려지지만 방향은 그대로입니다.' : `${M[m.v][0]} 속에서 빛은 공기에서보다 ${num(n, 2)}배 느립니다. 느려지는 쪽으로 꺾여 ${num(q)}도가 ${num(D)}도가 됩니다.`);
  }
  return d;
}

/* 가장 가까운 곳으로 나누기 */
export function voronoi(el) {
  let P = null, go = false; const R = rng(4), K = ['#d3e8fb', '#e8f4fd', '#bfe0f9', '#dcedfb', '#cbe7f2', '#e2effa', '#c6dcf7', '#d8f0f0', '#cfe2fb', '#eaf3fb'];
  const d = demo(el, { title: '우물마다 가까운 마을', note: '점을 끌거나 빈 곳을 눌러 더하세요. 선 위에서는 두 우물까지의 거리가 같습니다.', h: w => w < 560 ? 340 : 400, resize: (w, h) => { if (!P) { P = []; while (P.length < 8) { const p = [.08 + R() * .84, .1 + R() * .8]; if (P.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > .2)) P.push(p); } } }, draw, step });
  d.drag({ pts: () => P.map(p => [p[0] * d.w, p[1] * d.h]), r: 28, any: (x, y) => { if (P.length > 23) P.shift(); P.push([x / d.w, y / d.h]); return P.length - 1; }, move: (i, x, y) => { go = false; P[i] = [clamp(x / d.w, .02, .98), clamp(y / d.h, .03, .97)]; } });
  d.button('고르게 퍼뜨리기', () => { go = true; }, true); d.button('다시 뿌리기', () => { go = false; P = Array.from({ length: 10 }, () => [.05 + Math.random() * .9, .06 + Math.random() * .88]); });
  const cells = (w, h) => P.map((p, i) => { let c = [[0, 0], [w, 0], [w, h], [0, h]]; const A = [p[0] * w, p[1] * h]; P.forEach((q, j) => { if (i === j) return; const B = [q[0] * w, q[1] * h], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], n = [B[0] - A[0], B[1] - A[1]], f = z => (z[0] - m[0]) * n[0] + (z[1] - m[1]) * n[1], o = []; c.forEach((u, k) => { const v = c[(k + 1) % c.length], a = f(u), b = f(v); if (a <= 0) o.push(u); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); o.push([mix(u[0], v[0], t), mix(u[1], v[1], t)]); } }); c = o; }); return c; });
  const area = c => { let s = 0, x = 0, y = 0; c.forEach((u, k) => { const v = c[(k + 1) % c.length], z = u[0] * v[1] - v[0] * u[1]; s += z; x += (u[0] + v[0]) * z; y += (u[1] + v[1]) * z; }); return [Math.abs(s) / 2, x / (3 * s || 1), y / (3 * s || 1)]; };
  function step(dt) { if (!go) return false; let m = 0; const E = cells(d.w, d.h).map(area); P = P.map((p, i) => { const t = [E[i][1] / d.w, E[i][2] / d.h], k = 1 - Math.exp(-dt * 5); m = Math.max(m, Math.hypot(t[0] - p[0], t[1] - p[1])); return [mix(p[0], t[0], k), mix(p[1], t[1], k)]; }); if (m < .0015) go = false; return true; }
  function draw(g, w, h) { const E = cells(w, h), A = E.map(c => area(c)[0] / w / h); E.forEach((c, i) => path(g, c, { fill: K[i % K.length], c: C.blue, w: 2, close: true })); P.forEach((p, i) => { handle(g, p[0] * w, p[1] * h, d.focus(i)); }); const a = Math.max(...A), b = Math.min(...A); d.out({ '가장 넓은 마을': num(a * 100) + '%', '가장 좁은 마을': num(b * 100) + '%' }); d.say(a / b < 1.6 ? '우물을 저마다 자기 마을의 한가운데로 옮기기를 되풀이하면 벌집처럼 고르게 나뉩니다.' : '경계선은 이웃한 두 점의 한가운데를 지납니다. 점을 옮기면 이웃한 마을만 모양이 바뀝니다.'); }
  return d;
}

/* 떠오르는 방울 */
export function bubble(el) {
  let z = 40, wait = 0; const R = rng(3), Q = Array.from({ length: 26 }, () => [R(), R(), 1 + R() * 2]);
  const d = demo(el, { title: '떠오르면서 커지는 방울', note: '물의 압력에 따라 부피가 변하는 식으로 계산했습니다. 방울은 보기 쉽게 크게 그렸습니다.', h: w => w < 560 ? 360 : 400, play: true, draw, step }), s = d.range('출발하는 깊이', 5, 60, 40, 'm', 5, () => { z = s.v; wait = 0; }); if (d.cover) z = 12;
  function step(dt) { if (!d.playing || d.cover || !dt) return d.playing && !d.cover; if (z > 0) z = Math.max(0, z - dt * (s.v / 9)); else if ((wait += dt) > 1.4) { z = s.v; wait = 0; } return true; }
  function draw(g, w, h, t) {
    const G = g.createLinearGradient(0, 0, 0, h), top = 46, Y = m => top + m / s.v * (h - top - 34), X = w * .52, P = 1 + z / 10.06, P0 = 1 + s.v / 10.06, V = P0 / P, r = 15 * Math.cbrt(V); G.addColorStop(0, '#7fd0ff'); G.addColorStop(.25, '#2f8cf0'); G.addColorStop(1, '#0a2f86'); g.fillStyle = G; g.fillRect(0, 0, w, h); g.fillStyle = '#eaf6ff'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w + 6; x += 6) g.lineTo(x, top - 6 + Math.sin(x / 34 + t * 1.6) * 3 + Math.sin(x / 13 - t * 2.1) * 1.2); g.lineTo(w + 6, 0); g.fill();
    for (const [a, b, c] of Q) { const y = (b * h - t * 14 * c) % h; dot(g, a * w + Math.sin(t + a * 9) * 5, y < 0 ? y + h : y, c, '#ffffff33'); }
    const k = s.v <= 15 ? 5 : s.v <= 30 ? 10 : 20; for (let m = 0; m <= s.v; m += k) { path(g, [[16, Y(m)], [28, Y(m)]], { c: '#ffffffaa', w: 2 }); txt(g, m ? m + 'm' : '수면', 36, Y(m), { size: 14, c: m ? '#fff' : C.ink, w: 700 }); }
    for (let i = 6; i > 0; i--) { const zz = Math.min(s.v, z + i * s.v / 26); dot(g, X + Math.sin(zz * 1.7) * 7, Y(zz), 15 * Math.cbrt(P0 / (1 + zz / 10.06)) * .9, '#ffffff10'); }
    if (z > 0 || d.cover) { const x = X + Math.sin(z * 1.7) * 7, y = Y(z), e = 1 + Math.sin(t * 9) * .05; g.save(); g.translate(x, y); g.scale(1.12 * e, .92 / e); const b = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); b.addColorStop(0, '#ffffffcc'); b.addColorStop(.5, '#bfe6ff44'); b.addColorStop(1, '#ffffffbb'); dot(g, 0, 0, r, b, '#ffffffdd', 1.6); dot(g, -r * .36, -r * .4, r * .16, '#fff'); g.restore(); tag(g, `${num(V, 1)}배`, x + r * 1.2 + 34, y, { bg: '#fff', c: C.ink }); } else for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + .5) / 9, l = 14 + wait * 46; dot(g, X + Math.cos(a) * l, top + Math.sin(a) * l * .8 + wait * wait * 60, 3 * clamp(1.4 - wait), '#fff'); }
    d.out({ 깊이: num(z) + 'm', 압력: num(P, 1) + '기압', '처음과 비교한 부피': num(V, 1) + '배' }); d.say(z <= 0 ? `수면에 닿아 터졌습니다. ${s.v}m에서 출발한 방울은 부피가 ${num(P0, 1)}배까지 커졌습니다.` : z < 10 ? '마지막 10m에서 압력이 절반으로 줄어 가장 빠르게 커집니다. 잠수하는 사람이 수면 가까이에서 가장 천천히 올라오는 까닭입니다.' : '깊은 곳에서는 사방에서 누르는 힘이 커서 작게 눌려 있습니다. 올라갈수록 눌리는 힘이 줄어 부풀어 오릅니다.');
  }
  return d;
}

/* 같은 밝기의 색 */
const lch = (L, c, h) => { const a = c * Math.cos(h), b = c * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
const gam = v => { v = clamp(v); return v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055; }, lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
export function hues(el) {
  const d = demo(el, { title: '숫자가 같은 색, 눈에 같은 색', note: '위는 흔히 쓰는 HSL, 아래는 눈의 느낌에 맞춘 OKLCH로 고른 색입니다. 밝기 숫자는 줄마다 모두 같습니다.', h: w => w < 560 ? 300 : 330, draw }), L = d.range('밝기', 30, 80, 55, '%', 1), gr = d.toggle('흑백으로 보기', false);
  const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
  const ok = (h, l) => { let c = .2, v; do { v = lch(l, c, h * Math.PI / 180); c -= .004; } while (c > 0 && v.some(x => x < -.001 || x > 1.001)); return v.map(gam); };
  function draw(g, w, h) {
    const n = 12, x0 = 18, W = (w - 36) / n, H = (h - 100) / 2; [['HSL', i => hsl(i * 30, .95, L.v / 100), 44], ['OKLCH', i => ok(i * 30 + 25, L.v / 100 + .08), 44 + H + 40]].forEach(([s, f, y]) => { txt(g, s, x0, y - 18, { size: 16, w: 800 }); for (let i = 0; i < n; i++) { let c = f(i); if (gr.v) { const Y = gam(.2126 * lin(clamp(c[0])) + .7152 * lin(clamp(c[1])) + .0722 * lin(clamp(c[2]))); c = [Y, Y, Y]; } box(g, x0 + i * W, y, W + .5, H, 0, `rgb(${c.map(v => Math.round(clamp(v) * 255))})`); } });
    d.say(gr.v ? '위의 줄은 밝기 숫자가 같은데도 노랑은 하얗고 파랑은 까맣습니다. 아래의 줄은 거의 한 가지 회색입니다.' : '위의 줄에서 노랑과 파랑을 비교해 보세요. 같은 숫자라고 하기 어렵습니다. 흑백으로 바꾸면 더 분명합니다.');
  }
  return d;
}
