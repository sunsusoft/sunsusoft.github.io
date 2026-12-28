// nature.js: 물과 나무에 대한 그림
import { demo, tap, C, TAU, clamp, mix, num, txt, path, dot, box, tag, calm } from './kit.js';

/* 물결. 이 홈페이지 첫 화면과 같은 식을 작은 격자에서 계산합니다 */
export function wave(el) {
  const W = 200, H = 100, n = W * H; let h0 = new Float32Array(n), v0 = new Float32Array(n), boom = 0, seen = 0, idle = 0; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x2 = cv.getContext('2d'), I = x2.createImageData(W, H);
  const d = demo(el, { title: '물결을 만들고 식을 바꿔 보기', note: '물을 눌러 보세요. 아래 선은 가운데를 가로로 자른 단면입니다. 전달 세기를 2보다 크게 하면 어떤 일이 생기는지도 확인해 보세요.', h: w => clamp(w * .5 + 96, 280, 520), draw, step: () => { if (idle > 420) return false; idle++; run(); return true; } });
  const K = d.range('전달 세기', .1, 2.2, 1.0, '', .05), D = d.range('가라앉는 정도', 0, 6, 1.6, '%', .1);
  const drop = (x, y, a = 1, r = 5) => { idle = 0; for (let j = -r * 2; j <= r * 2; j++) for (let i = -r * 2; i <= r * 2; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = (i * i + j * j) / r / r; h0[Y * W + X] -= a * Math.exp(-q * 1.6) * (1 - q * .8); } };
  function run() {
    const k = K.v, damp = 1 - D.v / 100; let m = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, c = h0[i], a = (h0[x ? i - 1 : i] + h0[x < W - 1 ? i + 1 : i] + h0[y ? i - W : i] + h0[y < H - 1 ? i + W : i]) / 4; v0[i] = (v0[i] + (a - c) * k) * damp; }
    for (let i = 0; i < n; i++) { h0[i] = (h0[i] + v0[i]) * .9985; const a = Math.abs(h0[i]); if (!(a < 1e6)) { m = 1e9; break; } if (a > m) m = a; } if (m > 40) { h0.fill(0); v0.fill(0); boom = 150; } if (boom) boom--;
  }
  d.button('여러 곳에 떨어뜨리기', () => { for (let i = 0; i < 6; i++) drop(20 + Math.random() * 160, 14 + Math.random() * 72, .9, 3 + Math.random() * 3); }, true); d.button('잔잔하게', () => { h0.fill(0); v0.fill(0); boom = 0; });
  let last = null; const put = (x, y) => { const ph = d.h - 96, X = x / d.w * W, Y = y / ph * H; if (Y > H) return; if (!last || Math.hypot(X - last[0], Y - last[1]) > 3) { drop(X, Y, last ? .35 : 1, last ? 3 : 5); last = [X, Y]; } }; tap(d, { down: (x, y) => { last = null; put(x, y); }, move: (x, y, live) => { if (live) put(x, y); }, up: () => { last = null; } });
  drop(62, 46, 1.2, 6); drop(140, 62, .9, 5); if (d.cover) { drop(96, 30, 1.6, 4); drop(168, 24, 1.3, 4); drop(40, 78, 1.2, 4); } const warm = d.cover ? 24 : calm.matches ? 26 : 8; for (let i = 0; i < warm; i++) run(); if (calm.matches) idle = 999;
  function draw(g, w, h) {
    const p = I.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, dx = h0[x < W - 1 ? i + 1 : i] - h0[x ? i - 1 : i], dy = h0[y < H - 1 ? i + W : i] - h0[y ? i - W : i], s = clamp((-dx - dy) * 3.4, -.7, 1.1), q = x / W * .55 + y / H * .45, o = i * 4; p[o] = clamp(mix(150, 24, q) + s * 150, 0, 255); p[o + 1] = clamp(mix(224, 122, q) + s * 110, 0, 255); p[o + 2] = clamp(mix(253, 232, q) + s * 60, 0, 255); p[o + 3] = 255; } x2.putImageData(I, 0, 0);
    const ph = d.cover ? h : h - 96; g.imageSmoothingQuality = 'high'; g.save(); if (!d.cover) { g.beginPath(); g.roundRect(0, 0, w, ph, [18, 18, 0, 0]); g.clip(); } g.drawImage(cv, 0, 0, w, ph); g.restore(); if (d.cover) return; path(g, [[0, ph / 2], [w, ph / 2]], { c: '#ffffff88', w: 1.5, dash: [4, 7] });
    const y0 = ph + 46, row = 50 * W, pts = Array.from({ length: W }, (_, x) => [x / (W - 1) * w, y0 - clamp(h0[row + x] * 46, -40, 40)]); path(g, [...pts, [w, h], [0, h]], { fill: '#bfe3fc' }); path(g, pts, { c: C.blue, w: 3 }); if (boom) tag(g, '계산이 발산해서 물을 비웠습니다', w / 2, ph / 2, { bg: C.red, size: 15 }); if (K.v > 2 && !boom) tag(g, '2보다 큰 값입니다', w / 2, 26, { bg: C.red }); d.out({ '상태': K.v > 2 ? ['불안정', 'bad'] : '안정', '물결이 한 번에 퍼지는 거리': (Math.sqrt(K.v / 4)).toFixed(2) + '칸' });
  }
  return d;
}

/* 황금각 */
export function leaves(el) {
  const d = demo(el, { title: '각도 하나로 달라지는 배열', note: '새 잎을 앞의 잎에서 일정한 각도만큼 돌려 놓습니다. 각도를 0.1도씩 바꿔 보세요.', h: w => clamp(w * .62, 320, 500), draw });
  const A = d.range('각도', 90, 180, 137.5, '도', .1), N = d.range('개수', 20, 600, 340, '개', 10); d.button('137.5도', () => { A.v = 137.5; }, true); d.button('137.0도', () => { A.v = 137; }); d.button('120도', () => { A.v = 120; }); d.button('99.5도', () => { A.v = 99.5; });
  function draw(g, w, h) {
    const n = N.v, a = A.v * Math.PI / 180, R = Math.min(w, h) / 2 - 16, c = R / Math.sqrt(n + 1), P = []; for (let i = n - 1; i >= 0; i--) { const r = c * Math.sqrt(i + .5), q = i * a, x = w / 2 + Math.cos(q) * r, y = h / 2 + Math.sin(q) * r, s = c * (.62 + .5 * r / R); P.push([x, y]); g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .95, s * 1.15, 0); g.quadraticCurveTo(0, s * .95, -s, 0); const t = r / R; g.fillStyle = `rgb(${mix(190, 20, t) | 0},${mix(236, 120, t) | 0},${mix(150, 88, t) | 0})`; g.fill(); g.strokeStyle = '#ffffffb0'; g.lineWidth = 1; g.stroke(); g.restore(); }
    if (d.cover) return; let used = 0; const S = 90, step = R * 2 / S; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = w / 2 - R + (i + .5) * step, y = h / 2 - R + (j + .5) * step; if (Math.hypot(x - w / 2, y - h / 2) > R - c) continue; used++; if (P.some(p => Math.abs(p[0] - x) < c * .95 && Math.hypot(p[0] - x, p[1] - y) < c * .95)) used += 1e6; } const all = used % 1e6, hit = Math.floor(used / 1e6); d.out({ '각도': A.v.toFixed(1) + '도', '잎이 덮은 면적': [Math.round(hit / all * 100) + '%', hit / all < .8 ? 'bad' : ''] });
  }
  return d;
}

/* 규칙으로 자라는 나무 */
export function tree(el) {
  const d = demo(el, { title: '값 네 개로 자라는 나무', note: '같은 규칙이라도 각도와 길이의 비율이 달라지면 다른 나무가 됩니다.', tone: 'air', play: true, h: w => clamp(w * .64, 340, 520), draw }), A = d.range('갈라지는 각도', 8, 60, 27, '도'), L = d.range('길이 비율', .6, .86, .78, '', .01), G = d.range('갈라지는 횟수', 3, 11, 10, '번'), E = d.range('굵기 지수', 1.6, 3, 2, '', .1);
  function draw(g, w, h, t) {
    const q = L.v, n = G.v, a = A.v * Math.PI / 180, sum = (1 - q ** (n + 1)) / (1 - q), l0 = (h * .86) / sum * (1 + (1 - Math.cos(a)) * .55), w0 = h * .055; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, leaf = []; let count = 0;
    const layers = Array.from({ length: n + 1 }, () => new Path2D()); const grow = (x, y, dir, len, k) => { const sway = d.cover ? 0 : Math.sin(t * 1.1 + k * .5 + x * .01) * .006 * k, e = dir + sway, X = x + Math.cos(e) * len, Y = y + Math.sin(e) * len; layers[k].moveTo(x, y); layers[k].lineTo(X, Y); count++; const r1 = rnd(), r2 = rnd(), r3 = rnd(); if (k >= n) { leaf.push([X, Y, r1]); return; } if (k > n - 3) leaf.push([X, Y, r2]); grow(X, Y, e - a * (.8 + r1 * .4), len * q * (.88 + r3 * .22), k + 1); grow(X, Y, e + a * (.8 + r2 * .4), len * q * (.88 + r1 * .22), k + 1); };
    grow(w / 2, h - 18, -Math.PI / 2, l0, 0); g.lineCap = 'round'; layers.forEach((p, k) => { g.strokeStyle = k < 2 ? '#5b4636' : k < 5 ? '#6d5642' : '#7d6a4c'; g.lineWidth = Math.max(.7, w0 * 2 ** (-k / E.v)); g.stroke(p); }); const cols = ['#1f8a55', '#35a866', '#63c27a', '#8fd58c']; const r = clamp(l0 * q ** n * .8, 2.2, 9); cols.forEach((c, i) => { const p = new Path2D(); leaf.forEach(([x, y, z]) => { if ((z * 4 | 0) === i) { p.moveTo(x + r, y); p.arc(x, y, r * (.7 + z * .6), 0, TAU); } }); g.globalAlpha = .82; g.fillStyle = c; g.fill(p); }); g.globalAlpha = 1; path(g, [[0, h - 14], [w, h - 14]], { c: '#7cc08a', w: 6 });
    if (!d.cover) d.out({ '가지': num(count) + '개', '갈라진 두 가지의 단면적 합': Math.round(2 * (2 ** (-1 / E.v)) ** 2 * 100) + '%' });
  }
  return d;
}
