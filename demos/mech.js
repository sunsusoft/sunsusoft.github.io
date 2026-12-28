// mech.js: 기어, 3D 프린트, 판금, 가공에 대한 그림
import { demo, C, TAU, clamp, mix, ease, num, txt, path, dot, box, tag, dim, arrow, handle } from './kit.js';

/* 인벌류트 톱니바퀴의 윤곽. 압력각 20도, 피치원 반지름 m*z/2. inner는 바깥 링의 안쪽 톱니입니다 */
const PA = 20 * Math.PI / 180, inv = a => Math.tan(a) - a;
export function gearPath(z, m, inner) {
  const r = m * z / 2, rb = r * Math.cos(PA), ra = r + m * (inner ? 1.2 : 1), rf = r - m * (inner ? .95 : 1.22), half = Math.PI / 2 / z - (inner ? -.004 : .006), p = new Path2D(), side = [];
  for (let i = 0; i <= 7; i++) { const q = mix(Math.max(rf, rb), ra, i / 7), a = Math.acos(clamp(rb / q, -1, 1)); side.push([q, half + inv(PA) - inv(a)]); }
  if (rf < rb) side.unshift([rf, side[0][1]]);
  for (let k = 0; k < z; k++) { const c = k * TAU / z, at = (q, a) => [q * Math.cos(c + a), q * Math.sin(c + a)]; side.forEach(([q, a], i) => { const t = at(q, -a); k || i ? p.lineTo(...t) : p.moveTo(...t); }); [...side].reverse().forEach(([q, a]) => p.lineTo(...at(q, a))); }
  p.closePath(); return p;
}
const spin = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
const wheel = (g, shape, r, m, fill, edge, hub) => { g.fillStyle = fill; g.fill(shape); g.strokeStyle = edge; g.lineWidth = 1.4; g.stroke(shape); if (hub) { dot(g, 0, 0, r * hub, '#ffffff', edge, 1.4); path(g, [[0, 0], [r - m * 1.6, 0]], { c: edge, w: 2 }); dot(g, r - m * 2.2, 0, Math.max(2.5, m * .55), C.gold); } };

export function gear(el) {
  const d = demo(el, { title: '유성기어 돌려 보기', note: '톱니 수와 고정하는 부품을 바꾸면 비율이 달라집니다. 노란 점으로 각 부품이 도는 속도를 비교해 보세요.', play: true, h: w => clamp(w * .62, 330, 500), draw });
  const kind = d.pick('고정하는 부품', ['바깥 링 고정', '캐리어 고정', '가운데 기어 고정']), S = d.range('가운데 톱니', 9, 30, 12, '개'), P = d.range('유성기어 톱니', 9, 24, 15, '개'), N = d.range('유성기어 수', 2, 6, 3, '개'); let cache = '';
  let gs, gp, gr;
  function draw(g, w, h, t) {
    const s = S.v, p = P.v, r = s + 2 * p, n = N.v, m = (Math.min(w, h) - 26) / (r + 5.4), x = w / 2, y = h / 2, key = [s, p, m] + '';
    if (cache !== key) { cache = key; gs = gearPath(s, m); gp = gearPath(p, m); gr = gearPath(r, m, true); }
    const k = kind.v, a = t * .9, sun = k === 2 ? 0 : a * (k ? 1 : 1.6), car = k === 0 ? sun * s / (s + r) : k === 1 ? 0 : a * .6;
    const mate = f => { const b = .5 - (f - sun) * s / TAU; return f + Math.PI - TAU * b / p; }, th0 = mate(car), ring = car - TAU * ((car - th0) * p / TAU) / r, ok = (s + r) % n === 0, apart = Math.sin(Math.PI / n) * (s + p) > p + 2;
    spin(g, x, y, ring, () => { const R = m * (r / 2 + 2.5); g.beginPath(); g.arc(0, 0, R, 0, TAU); const q = new Path2D(); q.arc(0, 0, R, 0, TAU); q.addPath(gr); g.fillStyle = k === 0 ? '#c9dcec' : '#0f3a86'; g.fill(q, 'evenodd'); g.strokeStyle = C.ink; g.lineWidth = 1.4; g.stroke(q); dot(g, m * (r / 2 + 1.75), 0, Math.max(2.5, m * .5), C.gold); });
    const c = Array.from({ length: n }, (_, i) => { const f = car + i * TAU / n; return [x + Math.cos(f) * m * (s + p) / 2, y + Math.sin(f) * m * (s + p) / 2, f]; });
    c.forEach(([a1, b1, f], i) => { const e = ((f - ring) * r / TAU - (f - mate(f)) * p / TAU) % 1, off = Math.min(Math.abs(e), 1 - Math.abs(e)) > .02 || !apart; spin(g, a1, b1, mate(f), () => wheel(g, gp, m * p / 2, m, off ? '#f6c5bf' : '#a9dcff', off ? C.red : '#0b4fb8', .3)); });
    spin(g, x, y, sun, () => wheel(g, gs, m * s / 2, m, k === 2 ? '#c9dcec' : C.blue, C.ink, .34));
    path(g, c, { c: '#ffffffee', w: Math.max(7, m * 1.3), close: true }); path(g, c, { c: C.ink, w: Math.max(3, m * .5), close: true }); c.forEach(q => dot(g, q[0], q[1], Math.max(4, m * .8), C.ink)); dot(g, x + Math.cos(car) * m * (s + p) / 2, y + Math.sin(car) * m * (s + p) / 2, Math.max(2.5, m * .45), C.gold);
    if (d.cover) return;
    const i = k === 0 ? 1 + r / s : k === 1 ? -r / s : 1 + s / r;
    d.out({ '바깥 링 톱니': r + '개', '감속비': Math.abs(i).toFixed(2) + ' : 1', '입력 1,000rpm이면': num(1000 / Math.abs(i)) + 'rpm' + (i < 0 ? ', 반대 방향' : ''), '조립': !apart ? ['기어끼리 겹침', 'bad'] : ok ? '같은 간격으로 가능' : ['간격이 맞지 않음', 'bad'] });
  }
  return d;
}

export function involute(el) {
  const d = demo(el, { title: '실을 풀어 톱니 만들기', note: '원에 감긴 실을 팽팽하게 당기며 풀면 실 끝이 인벌류트 곡선을 그립니다.', play: true, h: w => clamp(w * .58, 320, 470), draw });
  const mode = d.pick('보기', ['실 풀기', '두 기어의 접촉점'], 0, () => { d.time = 0; }), Z = d.range('작은 기어 톱니', 12, 30, 16, '개'); let cache = '', a, b;
  function draw(g, w, h, t) {
    if (mode.v === 0) {
      const rb = Math.min(h * .24, w * .16), cx = w * .4, cy = h * .56, big = 2.05, f = d.cover ? 1.62 : t < 3.4 ? ease(t / 3.4) * big : t < 5 ? big : (d.time = 0), at = u => [cx + rb * (Math.sin(u) - u * Math.cos(u)), cy - rb * (Math.cos(u) + u * Math.sin(u))];
      const curve = (e, c, q, wd) => path(g, Array.from({ length: 60 }, (_, i) => { const p = at(e * i / 59), x = p[0] - cx, y = p[1] - cy; return [cx + x * Math.cos(q) - y * Math.sin(q), cy + x * Math.sin(q) + y * Math.cos(q)]; }), { c, w: wd });
      for (let i = 1; i < 12; i++) curve(big, '#b4cfe677', i * TAU / 12, 1.5);
      dot(g, cx, cy, rb, '#d9eefc', C.ink, 2.5); dot(g, cx, cy, 4, C.ink); curve(f, C.blue, 0, 5);
      const T = [cx + rb * Math.sin(f), cy - rb * Math.cos(f)], E = at(f); path(g, [T, E], { c: C.gold, w: 3 }); path(g, [[cx, cy], T], { c: C.ink, w: 1.5, dash: [5, 5] }); g.beginPath(); g.arc(cx, cy, rb + 3, -Math.PI / 2 + f, -Math.PI / 2 + TAU); g.strokeStyle = C.gold; g.lineWidth = 3; g.stroke(); dot(g, ...T, 5, C.white, C.ink); dot(g, ...E, 7, C.gold, C.ink);
      if (!d.cover) { txt(g, '기초원', cx, cy + 22, { size: 14, a: 'center', c: C.mute }); d.out({ '풀린 각도': num(f * 180 / Math.PI) + '도', '풀린 실의 길이': f.toFixed(2) + ' × 반지름' }); } return;
    }
    const z1 = Z.v, z2 = Math.round(z1 * 1.6), m = Math.min((w - 20) / (z1 + z2 + 3), (h - 10) / (z2 + 3) * 1.18), r1 = m * z1 / 2, r2 = m * z2 / 2, x1 = w / 2 - (r1 + r2) / 2 - (r2 - r1) / 2, x2 = x1 + r1 + r2, y = h / 2, key = [z1, m] + ''; if (cache !== key) { cache = key; a = gearPath(z1, m); b = gearPath(z2, m); }
    const q = t * .35, u = .5 - (0 - q) * z1 / TAU, q2 = Math.PI - TAU * u / z2; spin(g, x1, y, q, () => wheel(g, a, r1, m, C.blue, C.ink, .3)); spin(g, x2, y, q2, () => wheel(g, b, r2, m, '#a9dcff', '#0b4fb8', .22));
    const px = x1 + r1, dx = Math.sin(PA), dy = Math.cos(PA), rb1 = r1 * Math.cos(PA), pb = Math.PI * m * Math.cos(PA), lim = [Math.sqrt((r1 + m) ** 2 - rb1 ** 2) - r1 * Math.sin(PA), Math.sqrt((r2 + m) ** 2 - (r2 * Math.cos(PA)) ** 2) - r2 * Math.sin(PA)];
    path(g, [[px - dx * m * 7, y - dy * m * 7], [px + dx * m * 7, y + dy * m * 7]], { c: C.gold, w: 2.5, dash: [8, 6] }); let n = 0, s0 = ((q * rb1 + pb / 4) % pb);
    for (let k = -3; k <= 3; k++) { const s = s0 + k * pb; if (s > -lim[1] && s < lim[0]) { n++; dot(g, px + dx * s, y + dy * s, 7, C.gold, C.ink, 2); } }
    if (!d.cover) { const L = lim[0] + lim[1]; d.out({ '두 기어의 비율': (z2 / z1).toFixed(2) + ' : 1', '지금 닿아 있는 톱니': n + '쌍', '평균 접촉 톱니': (L / pb).toFixed(2) + '쌍', '힘의 방향': '항상 20도' }); }
  }
  return d;
}

/* 3D 프린트: 층이 밀리는 거리 */
export function overhang(el) {
  const d = demo(el, { title: '기울기와 층 높이', note: '벽을 기울일수록 아래층이 받쳐 주는 면적이 줄어듭니다. 붉은 부분은 아래에 아무것도 없는 곳입니다.', play: true, h: w => clamp(w * .56, 320, 450), draw });
  const A = d.range('기울기', 0, 75, 45, '도'), H = d.range('층 높이', .08, .32, .2, 'mm', .02), W = d.range('선 폭', .3, .8, .4, 'mm', .05);
  function draw(g, w, h, t) {
    const shift = H.v * Math.tan(A.v * Math.PI / 180), hold = clamp(1 - shift / W.v), n = 11, run = shift * (n - 1) + W.v, k = Math.min((h - 70) / (n * .24 + .25), 230, (w * .8) / Math.max(run, 1.6)), lh = H.v * k, lw = W.v * k, base = h - 34, x0 = Math.max(30, w / 2 - (run * k) / 2), up = d.cover ? n : (t * 5) % (n + 9);
    box(g, 14, base, w - 28, 12, 6, '#9cc3e4');
    for (let i = 0; i < n; i++) {
      if (i > up) break; const x = x0 + shift * k * i, y = base - lh * (i + 1), part = clamp(up - i), ww = lw * part, r = Math.min(lh / 2, lw / 2), bad = i ? Math.min(shift * k, lw) : 0;
      box(g, x, y + .5, ww, lh - 1, r, C.sky); if (bad > 0 && part === 1) { g.save(); g.beginPath(); g.roundRect(x, y + .5, ww, lh - 1, r); g.clip(); g.fillStyle = hold < .4 ? C.red : '#f09a8f'; g.fillRect(x + lw - bad, y, bad + 1, lh); g.restore(); }
      if (part < 1) { const nx = x + ww; path(g, [[nx - 5, y - 2], [nx - 16, y - 26], [nx + 16, y - 26], [nx + 5, y - 2]], { fill: C.ink, close: true }); box(g, nx - 16, y - 50, 32, 25, 5, C.ink); }
    }
    if (d.cover) return; const a0 = [x0 + lw / 2, base]; path(g, [a0, [a0[0], base - lh * n * .7]], { c: C.mute, w: 1.4, dash: [5, 5] });
    d.out({ '한 층마다 밀리는 거리': shift.toFixed(2) + 'mm', '아래층이 받치는 비율': [Math.round(hold * 100) + '%', hold < .4 ? 'bad' : ''], '판단': hold >= .5 ? '지지대 없이 가능한 범위' : hold >= .3 ? ['표면이 거칠어질 수 있음', 'bad'] : ['지지대가 필요함', 'bad'] });
  }
  return d;
}

/* 원과 다각형의 오차 */
export function facets(el) {
  const d = demo(el, { title: '원을 직선으로 나누기', note: '원 전체와 한 조각을 확대한 모습입니다. 붉은 부분이 오차입니다.', h: w => w < 560 ? 470 : clamp(w * .5, 320, 430), draw });
  const N = d.range('나누는 수', 6, 180, 24, '각형'), D = d.range('지름', 10, 200, 40, 'mm');
  function draw(g, w, h) {
    const tall = w < 560, n = N.v, r0 = D.v / 2, e = r0 * (1 - Math.cos(Math.PI / n)), R = tall ? 105 : Math.min(h / 2 - 30, w * .22), cx = tall ? w / 2 : w * .27, cy = tall ? 125 : h / 2, pt = i => [cx + Math.cos(i * TAU / n - Math.PI / 2) * R, cy + Math.sin(i * TAU / n - Math.PI / 2) * R], P = Array.from({ length: n }, (_, i) => pt(i));
    dot(g, cx, cy, R, '#ffd9d3'); path(g, P, { fill: '#cfe9fd', c: C.blue, w: 2, close: true }); if (n < 70) P.forEach(p => path(g, [[cx, cy], p], { c: '#1b64ff33', w: 1 })); dot(g, cx, cy, R, null, C.red, 1.4);
    const bx = tall ? 14 : w * .54, by = tall ? 262 : 26, bw = tall ? w - 28 : w * .46 - 24, bh = tall ? 190 : h - 52; g.save(); g.beginPath(); g.roundRect(bx, by, bw, bh, 20); g.clip(); g.fillStyle = '#f3fafe'; g.fillRect(bx, by, bw, bh);
    const half = Math.PI / n, need = bw * .42, rr = need / Math.sin(half), sag = rr * (1 - Math.cos(half)), top = by + bh * .32, ox = bx + bw / 2, oy = top + rr; g.beginPath(); g.moveTo(ox - need, oy - rr * Math.cos(half)); for (let i = 0; i <= 60; i++) { const a = -half + half * 2 * i / 60; g.lineTo(ox + Math.sin(a) * rr, oy - Math.cos(a) * rr); } g.closePath(); g.fillStyle = '#ffd0c8'; g.fill(); g.strokeStyle = C.red; g.lineWidth = 2; g.stroke();
    path(g, [[ox - need, top + sag], [ox + need, top + sag], [ox + need, by + bh + 5], [ox - need, by + bh + 5]], { fill: '#cfe9fd' }); path(g, [[ox - need, top + sag], [ox + need, top + sag]], { c: C.blue, w: 3 }); if (sag > 14) arrow(g, [ox, top + sag], [ox, top + 2], C.ink, 2, 7); tag(g, '오차 ' + (e < .01 ? e.toFixed(4) : e.toFixed(3)) + 'mm', ox, top + sag + 34, { bg: C.ink }); g.restore();
    if (d.cover) return; const f = x => Math.ceil(Math.PI / Math.acos(1 - x / r0)); d.out({ '가장 큰 오차': (e < .01 ? e.toFixed(4) : e.toFixed(3)) + 'mm', '0.1mm 안에 들려면': f(.1) + '각형', '0.01mm 안에 들려면': f(.01) + '각형' });
  }
  return d;
}

/* 판금: 접힌 부분의 길이 */
export function bend(el) {
  const d = demo(el, { title: '철판을 접고 펼치기', note: '파란 점선은 늘어나지도 줄어들지도 않는 선(중립선)입니다. 아래 막대가 펼친 철판입니다.', h: w => clamp(w * .6, 360, 480), draw });
  const A = d.range('접는 각도', 0, 135, 90, '도'), R = d.range('안쪽 반지름', 1, 12, 4, 'mm'), T = d.range('두께', 1, 6, 3, 'mm', .5), K = d.range('K 값', .3, .5, .44, '', .01), L1 = 50, L2 = 35;
  function draw(g, w, h) {
    const a = A.v * Math.PI / 180, r = R.v, t = T.v, ba = a * (r + K.v * t), k = Math.min(w / 125, (h - 110) / 62), x0 = w / 2 - (L1 + ba * .2) * k * .72, y0 = h - 118, C0 = [L1, -(r + t)];
    // 접는 선 기준 좌표: 왼쪽 판은 수평, 오른쪽 판은 a만큼 올라갑니다. v는 바깥면에서 잰 두께 방향 거리
    const at = (s, v) => { const q = r + t - v; if (s <= 0) return [x0 + (L1 + s) * k, y0 - v * k]; if (s >= 1) { const u = (s - 1) * L2, c = Math.cos(a), n = Math.sin(a); return [x0 + (C0[0] + n * q + c * u) * k, y0 + (C0[1] + c * q - n * u) * k]; } const p = a * s; return [x0 + (C0[0] + Math.sin(p) * q) * k, y0 + (C0[1] + Math.cos(p) * q) * k]; };
    const S = [-L1, 0, ...Array.from({ length: 24 }, (_, i) => (i + 1) / 24), 2], side = v => S.map(s => at(s, v)); path(g, [...side(0), ...side(t).reverse()], { fill: '#a9d6f7', c: C.ink, w: 2, close: true });
    const arc = S.filter(s => s >= 0 && s <= 1); if (a > 0) path(g, [...arc.map(s => at(s, 0)), ...arc.map(s => at(s, t)).reverse()], { fill: '#ffd98a', c: C.ink, w: 1.5, close: true }); path(g, side(K.v * t), { c: C.blue, w: 2.4, dash: [7, 5] });
    const flat = L1 + ba + L2, fx = (w - flat * k) / 2, fy = h - 62, fh = Math.max(10, t * k * .8); box(g, fx, fy, flat * k, fh, 3, '#a9d6f7', C.ink, 1.6); g.fillStyle = '#ffd98a'; g.fillRect(fx + L1 * k, fy + 1, ba * k, fh - 2); path(g, [[fx + L1 * k, fy], [fx + L1 * k, fy + fh]], { c: C.ink, w: 1 }); path(g, [[fx + (L1 + ba) * k, fy], [fx + (L1 + ba) * k, fy + fh]], { c: C.ink, w: 1 });
    dim(g, [fx, fy + fh], [fx + flat * k, fy + fh], 24, '펼친 길이 ' + flat.toFixed(1) + 'mm'); if (d.cover) return; const sb = 2 * Math.tan(a / 2) * (r + t); d.out({ '접힌 부분의 길이': ba.toFixed(2) + 'mm', '펼친 길이': flat.toFixed(2) + 'mm', ...(A.v < 120 ? { '바깥 치수를 그냥 더하면': (L1 + L2 + sb).toFixed(2) + 'mm', '차이': ['+' + (sb - ba).toFixed(2) + 'mm', 'bad'] } : {}) });
  }
  return d;
}

/* 아주 작은 3D: 평면 도형을 밀어 올린 물체를 그립니다 */
function solid(g, P, z0, z1, view, holes = [], tone = [207, 232, 251]) {
  const sh = (n, k = 1) => { const l = .5 + .5 * clamp(n[0] * -.35 + n[1] * .45 + n[2] * .82, -1, 1), q = .55 + .5 * l; return `rgb(${tone.map(v => clamp(v * q * k, 0, 255) | 0)})`; }, top = P.map(p => view(p[0], p[1], z1)), faces = [], area = p => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0);
  const wall = (Q, flip) => Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], f = [view(p[0], p[1], z0), view(q[0], q[1], z0), view(q[0], q[1], z1), view(p[0], p[1], z1)]; if ((area(f) > 0) !== flip) return; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; faces.push([(f[0][2] + f[1][2] + f[2][2] + f[3][2]) / 4, f, sh([(q[1] - p[1]) / l, -(q[0] - p[0]) / l, 0])]); });
  const ccw = area(P) > 0; wall(ccw ? P : [...P].reverse(), true); faces.sort((a, b) => a[0] - b[0]).forEach(([, f, c]) => path(g, f, { fill: c, c, w: 1, close: true }));
  const cap = new Path2D(), add = p => { p.forEach((q, i) => i ? cap.lineTo(q[0], q[1]) : cap.moveTo(q[0], q[1])); cap.closePath(); }; add(top); holes.forEach(q => add(q.map(p => view(p[0], p[1], z1))));
  for (const q of holes) { g.save(); const c = new Path2D(); q.forEach((p, i) => { const v = view(p[0], p[1], z1); i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); }); g.clip(c); const inn = (area(q) > 0 ? q : [...q].reverse()), hf = []; inn.forEach((p, i) => { const n = inn[(i + 1) % inn.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, f = [view(p[0], p[1], z0), view(n[0], n[1], z0), view(n[0], n[1], z1), view(p[0], p[1], z1)]; if (area(f) < 0) hf.push([f[0][2] + f[1][2], f, sh([-(n[1] - p[1]) / l, (n[0] - p[0]) / l, 0], .8)]); }); hf.sort((a, b) => a[0] - b[0]).forEach(([, f, c2]) => path(g, f, { fill: c2, c: c2, w: 1, close: true })); g.restore(); }
  g.fillStyle = sh([0, 0, 1]); g.fill(cap, 'evenodd'); g.strokeStyle = '#0b3f8f'; g.lineWidth = 1.3; g.lineJoin = 'round'; g.stroke(cap); return top;
}
const camera = (x, y, k, yaw, tilt) => { const c = Math.cos(yaw), s = Math.sin(yaw), a = Math.cos(tilt), b = Math.sin(tilt); return (X, Y, Z) => { const u = X * c - Y * s, v = X * s + Y * c; return [x + u * k, y + (v * b - Z * a) * k, v * a + Z * b]; }; };
const circle = (x, y, r, n = 36) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * TAU / n) * r, y + Math.sin(i * TAU / n) * r]);
const plate = (w, h, r) => { const o = []; for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [r - w / 2, h / 2 - r, 1], [r - w / 2, r - h / 2, 2], [w / 2 - r, r - h / 2, 3]]) for (let i = 0; i <= 8; i++) { const q = (a + i / 8) * Math.PI / 2; o.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } return o; };
const turn = (d, s) => { d.drag({ pts: () => [[0, 0]], move() {}, any: () => 0, down: (_, x) => { s.x = x; s.f = s.yaw; }, r: 0 }); d.on(d.canvas, 'pointermove', e => { if (d.held < 0) return; const b = d.canvas.getBoundingClientRect(); s.yaw = s.f - (e.clientX - b.left - s.x) * .009; d.redraw(); }); d.on(d.canvas, 'keydown', e => { const k = { ArrowLeft: .12, ArrowRight: -.12 }[e.key]; if (k) { s.yaw += k; d.redraw(); } }); };

/* 설계 단계를 다시 계산하는 판 */
export function steps(el) {
  const cam = { yaw: -.6 }, S = ['스케치', '돌출', '구멍', '받침']; let at = 3, wave = 9, H = 0;
  const d = demo(el, { title: '앞 단계를 고치면 뒤가 따라옵니다', note: '단계를 눌러 그때의 모양을 보고, 값을 바꿔 보세요. 좌우로 끌면 돌아갑니다.', h: w => clamp(w * .56, 320, 440), draw, step: dt => { const go = at > 0 ? 1 : 0; let b = false; if (Math.abs(H - go) > .002) { H += (go - H) * Math.min(1, dt * 9); b = true; } if (wave < 5) { wave += dt * 7; b = true; } return b; } });
  if (d.cover) H = 1; const tab = d.pick('설계 단계', S.map((s, i) => `${i + 1}. ${s}`), 3, s => { at = s.v; }), W = d.range('1단계. 판의 폭', 60, 120, 92, 'mm', 1, () => { wave = 0; }), T = d.range('2단계. 두께', 4, 24, 10, 'mm', 1, () => { wave = 1; }), N = d.range('3단계. 구멍 수', 1, 6, 4, '개', 1, () => { wave = 2; }); turn(d, cam);
  function draw(g, w, h) {
    const W0 = W.v, B = 52, k = Math.min(w / 170, h / 118), v = camera(w / 2, h * .56, k, cam.yaw, .72), P = plate(W0, B, 9), t = Math.max(.01, T.v * H), n = N.v, gap = (W0 - 30) / n, r = Math.min(6, gap * .34), hs = at > 1 ? Array.from({ length: n }, (_, i) => circle(-W0 / 2 + 15 + gap * (i + .5), 12, r)) : [];
    path(g, [[-80, -50], [80, -50], [80, 50], [-80, 50]].map(p => v(...p, 0)), { fill: '#e3f2fc', close: true }); for (let i = -80; i <= 80; i += 20) path(g, [v(i, -50, 0), v(i, 50, 0)], { c: '#bcdcf2', w: 1 }); for (let i = -50; i <= 50; i += 20) path(g, [v(-80, i, 0), v(80, i, 0)], { c: '#bcdcf2', w: 1 });
    if (H < .02) path(g, P.map(p => v(...p, 0)), { c: C.blue, w: 3, fill: '#1b64ff22', close: true });
    else { const hot = wave < 4 ? [255, 226, 160] : undefined; if (at === 3) { const rib = [[-W0 / 2 + 6, -B / 2 + 4], [W0 / 2 - 6, -B / 2 + 4], [W0 / 2 - 6, -B / 2 + 12], [-W0 / 2 + 6, -B / 2 + 12]], back = Math.cos(cam.yaw) > 0; if (!back) solid(g, P, 0, t, v, hs, hot); solid(g, rib, back ? 0 : t, t + 26, v, [], wave > 3 && wave < 4.6 ? [255, 226, 160] : [150, 205, 247]); if (back) { solid(g, P, 0, t, v, hs, hot); solid(g, rib, t, t + 26, v, [], wave > 3 && wave < 4.6 ? [255, 226, 160] : [150, 205, 247]); } } else solid(g, P, 0, t, v, hs, hot); }
    if (d.cover) return; const seq = S.map((s, i) => i <= at && wave < 5 && Math.floor(wave) >= i ? '' : s); tag(g, wave < 4 ? `${S[Math.min(3, Math.floor(wave))]} 다시 계산` : S[at] + '까지의 모양', w / 2, 26, { bg: wave < 4 ? C.gold : C.ink, c: wave < 4 ? C.ink : C.white });
    d.out({ '판의 부피': at ? num((W0 * B - 69.5 - hs.length * Math.PI * r * r) * T.v / 1000, 1) + 'cm³' : '면적만 있음', '구멍 사이 간격': n > 1 ? gap.toFixed(1) + 'mm' : '구멍 하나', '구멍 지름': (r * 2).toFixed(1) + 'mm' });
  }
  return d;
}

/* 변수로 바뀌는 휴대폰 거치대 */
export function stand(el) {
  const cam = { yaw: -.95 }, d = demo(el, { title: '숫자로 조절하는 휴대폰 거치대', note: '값 네 개가 나머지 치수를 결정합니다. 좌우로 끌면 돌아갑니다.', h: w => clamp(w * .6, 340, 470), draw });
  const A = d.range('기울기', 50, 80, 66, '도'), F = d.range('휴대폰 두께', 7, 16, 9, 'mm'), W = d.range('거치대 폭', 40, 90, 64, 'mm'), T = d.range('판 두께', 3, 8, 5, 'mm'); turn(d, cam);
  function draw(g, w, h) {
    const a = A.v * Math.PI / 180, t = T.v, gap = F.v + 1.5, L = 92, base = Math.max(62, Math.cos(a) * L + 34), c = Math.cos(a), s = Math.sin(a), ox = 12 + gap; // 옆모습: 받침, 등판, 앞턱
    const back = [[ox, t], [ox + t / s, t], [ox + t / s + c * L, t + s * L], [ox + c * L, t + s * L]], lip = [[ox - gap / s - t, t], [ox - gap / s, t], [ox - gap / s - .5, t + 14], [ox - gap / s - t, t + 14]], foot = [[0 - t, 0], [base, 0], [base, t], [0 - t, t]], leg = [[base - t * 1.2, t], [base, t], [ox + t / s + c * L * .58, t + s * L * .58], [ox + t / s + c * L * .5, t + s * L * .5]];
    const k = Math.min(w / 200, h / 178), W2 = W.v, yaw = cam.yaw, view = (X, Z, Y) => { const x = X - base / 2, y = Y - W2 / 2, u = x * Math.cos(yaw) - y * Math.sin(yaw), v = x * Math.sin(yaw) + y * Math.cos(yaw); return [w / 2 + u * k, h * .5 + 52 * k + (v * .42 - Z * .91) * k, v * .91 + Z * .42]; };
    const ground = [[-46, -30], [base + 46, -30], [base + 46, W2 + 30], [-46, W2 + 30]].map(([x, y]) => view(x, 0, y)); path(g, ground, { fill: '#e3f2fc', close: true });
    const phone = [[ox - F.v / s - .4, t + .5], [ox - .4, t + .5], [ox + c * 136 - .4, t + s * 136], [ox - F.v / s + c * 136 - .4, t + s * 136]], tone = { b: [172, 215, 249], p: [52, 72, 108] }, front = Math.sin(yaw) < 0, body = [[lip, tone.b, 0, W2], [phone, tone.p, W2 / 2 - 35, W2 / 2 + 35], [back, tone.b, 0, W2], [leg, tone.b, W2 * .3, W2 * .7]];
    for (const [q, m, y0, y1] of [[foot, tone.b, 0, W2], ...(front ? body.reverse() : body)]) { const parts = [];
      const n = q.length, f = []; q.forEach((p, i) => { const r = q[(i + 1) % n]; f.push([view(...p, y0), view(...r, y0), view(...r, y1), view(...p, y1)]); }); f.push(q.map(p => view(...p, y0)), q.map(p => view(...p, y1))); f.forEach(v => { const z = v.reduce((x, p) => x + p[2], 0) / v.length, e1 = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], e2 = [v[2][0] - v[1][0], v[2][1] - v[1][1], v[2][2] - v[1][2]]; let N = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...N) || 1; N = N.map(x => x / l); if (N[2] < 0) N = N.map(x => -x); const b = .62 + .42 * clamp(-N[1] * .75 + N[2] * .35 - N[0] * .3, 0, 1); parts.push([z, v, `rgb(${m.map(x => clamp(x * b, 0, 255) | 0)})`]); });
      parts.sort((x, y) => x[0] - y[0]).forEach(([, v, c2]) => path(g, v, { fill: c2, c: '#0b3f8f66', w: 1, close: true }));
      if (q === phone && front) { const at = (l, y) => view(ox - F.v / s + c * l - .5, t + s * l, y); path(g, [at(5, y0 + 4), at(131, y0 + 4), at(131, y1 - 4), at(5, y1 - 4)], { fill: '#7cc8ff', close: true }); path(g, [at(92, y0 + 12), at(120, y0 + 12), at(120, y1 - 12), at(92, y1 - 12)], { fill: '#ffffffcc', close: true }); }
    }
    if (d.cover) return;
    const area = p => Math.abs(p.reduce((q, x, i) => { const y = p[(i + 1) % p.length]; return q + x[0] * y[1] - y[0] * x[1]; }, 0)) / 2, vol = (area(foot) + area(back) + area(lip) + area(leg) * .4) * W2 / 1000;
    d.out({ '휴대폰이 들어갈 틈': gap.toFixed(1) + 'mm', '받침 길이': num(base + t) + 'mm', '전체 높이': num(t + s * L) + 'mm', '부피': num(vol, 0) + 'cm³' });
  }
  return d;
}

/* G코드 */
const PROG = {
  '모서리가 둥근 판': 'G21 G90\nM3 S12000\nG0 X10 Y0\nG1 Z-1 F200\nG1 X70 Y0 F900\nG3 X80 Y10 I0 J10\nG1 X80 Y40\nG3 X70 Y50 I-10 J0\nG1 X10 Y50\nG3 X0 Y40 I0 J-10\nG1 X0 Y10\nG3 X10 Y0 I10 J0\nG0 Z5\nG0 X50 Y25\nG1 Z-1 F200\nG3 X50 Y25 I-10 J0 F600\nG0 Z5\nM5',
  '꽃': () => { let s = 'G21 G90\nM3 S12000\n'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, x = 40 + Math.cos(a) * 13, y = 26 + Math.sin(a) * 13, u = x + Math.cos(a) * 11, v = y + Math.sin(a) * 11; s += `G0 X${u.toFixed(1)} Y${v.toFixed(1)}\nG1 Z-1 F200\nG3 X${u.toFixed(1)} Y${v.toFixed(1)} I${(x - u).toFixed(1)} J${(y - v).toFixed(1)} F800\nG0 Z5\n`; } return s + 'M5'; },
  '별': () => { let s = 'G21 G90\nM3 S12000\n'; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 11 : 27; s += `${i ? 'G1' : 'G0'} X${(40 + Math.cos(a) * r).toFixed(1)} Y${(26 - Math.sin(a) * r).toFixed(1)}${i === 1 ? ' F900' : ''}\n${i ? '' : 'G1 Z-1 F200\n'}`; } return s + 'G0 Z5\nM5'; },
};
function parse(src) {
  const out = []; let x = 0, y = 0, z = 5, f = 600, m = 0; src.split('\n').forEach((l, n) => {
    const s = l.replace(/;.*|\(.*?\)/g, '').toUpperCase(), v = {}; let go = false; for (const [, k, q] of s.matchAll(/([A-Z])\s*(-?\d*\.?\d+)/g)) { if (k === 'G') { if (+q <= 3) m = +q; } else v[k] = +q; } if ('F' in v) f = Math.max(1, v.F); go = 'X' in v || 'Y' in v || 'Z' in v; if (!go) return;
    const a = v.X ?? x, b = v.Y ?? y, c = v.Z ?? z; let p = [[x, y], [a, b]]; if (m > 1) { const cx = x + (v.I || 0), cy = y + (v.J || 0), r = Math.hypot(x - cx, y - cy), a0 = Math.atan2(y - cy, x - cx); let da = Math.atan2(b - cy, a - cx) - a0; if (m === 3 && da <= 1e-6) da += TAU; if (m === 2 && da >= -1e-6) da -= TAU; p = Array.from({ length: 49 }, (_, i) => [cx + Math.cos(a0 + da * i / 48) * r, cy + Math.sin(a0 + da * i / 48) * r]); p[48] = [a, b]; }
    const len = p.reduce((q, e, i) => i ? q + Math.hypot(e[0] - p[i - 1][0], e[1] - p[i - 1][1]) : 0, 0) + Math.abs(c - z); out.push({ n, m, p, len, f, cut: c <= 0 && z <= 0 && m > 0, z: c !== z && a === x && b === y }); x = a; y = b; z = c;
  }); return out;
}
export function gcode(el) {
  let moves = [], src, area, max = 1; const get = k => typeof PROG[k] === 'string' ? PROG[k] : PROG[k](), names = Object.keys(PROG);
  const d = demo(el, { title: 'G코드를 고치며 경로 보기', note: '숫자를 직접 바꿔 보세요. 파란 선은 깎는 이동, 점선은 공구를 들고 하는 이동입니다.', play: true, h: w => clamp(w * .52, 270, 400), draw });
  const load = s => { src = s; moves = parse(s); max = moves.reduce((q, m) => q + time(m), 0) || 1; }, time = m => Math.max(.05, m.len / (m.m ? m.f : 3000) * 60);
  d.pick('예제', names, 0, s => { load(get(names[s.v])); area.value = src; d.time = 0; }); area = d.input('G코드', get(names[0]), s => { load(s); d.time = 0; }, 8); area.classList.add('code'); load(get(names[d.cover ? 1 : 0]));
  function draw(g, w, h, t) {
    const all = moves.flatMap(m => m.p), k0 = Math.min((w - 70) / 88, (h - 60) / 58), xs = all.map(p => p[0]), ys = all.map(p => p[1]), W = Math.max(88, ...xs) , H = Math.max(58, ...ys), k = Math.min(k0, (w - 70) / W, (h - 60) / H), X = p => [w / 2 - 40 * k + p[0] * k, h / 2 + 25 * k - p[1] * k];
    for (let i = 0; i <= 80; i += 10) path(g, [X([i, -4]), X([i, 54])], { c: '#dcebf7', w: 1 }); for (let i = 0; i <= 50; i += 10) path(g, [X([-4, i]), X([84, i])], { c: '#dcebf7', w: 1 }); if (!d.cover) { txt(g, '0', ...X([-4, -3]), { size: 13, c: C.mute }); txt(g, 'X', ...X([86, 0]), { size: 14 }); txt(g, 'Y', ...X([0, 57]), { size: 14, a: 'center' }); }
    let left = d.cover ? 1e9 : (t % (max / 3 + 1.2)) * 3, tip = null, line = -1; for (const m of moves) { const T = time(m), f = clamp(left / T); path(g, m.p.map(X), m.cut ? { c: '#b9dcf8', w: 7 } : { c: '#9db4c9', w: 1.4, dash: [5, 6] }); if (f > 0) { let q = m.p.reduce((s, e, i) => i ? s + Math.hypot(e[0] - m.p[i - 1][0], e[1] - m.p[i - 1][1]) : 0, 0) * f, pts = [m.p[0]]; for (let i = 1; i < m.p.length; i++) { const a = m.p[i - 1], b = m.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l <= q) { pts.push(b); q -= l; } else { pts.push([a[0] + (b[0] - a[0]) * q / (l || 1), a[1] + (b[1] - a[1]) * q / (l || 1)]); break; } } if (m.cut) path(g, pts.map(X), { c: C.blue, w: 7 }); if (left < T || m === moves.at(-1)) { tip = pts.at(-1); line = m.n; } } left -= T; if (left < 0 && !tip) tip = m.p[0]; }
    if (tip && !d.cover) { const p = X(tip); dot(g, p[0], p[1], 10, '#ffffff', C.ink, 3); dot(g, p[0], p[1], 3, C.gold); if (line >= 0) tag(g, (src.split('\n')[line] || '').trim(), w / 2, 22, { bg: C.ink, size: 13 }); }
    if (!d.cover) { const c = moves.filter(m => m.cut).reduce((s, m) => s + m.len, 0), r = moves.filter(m => !m.cut).reduce((s, m) => s + m.len, 0); d.out({ '깎는 거리': num(c, 1) + 'mm', '빈 이동': num(r, 1) + 'mm', '깎는 시간': num(moves.filter(m => m.m).reduce((s, m) => s + m.len / m.f * 60, 0), 1) + '초' }); }
  }
  return d;
}
