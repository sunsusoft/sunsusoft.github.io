// draw.js: 도면을 이루는 약속을 보여 주는 그림. 도면층, 세 방향에서 본 그림, 곡선, 원점에서 먼 도면
import { demo, C, clamp, mix, TAU, num, txt, path, dot, box, tag, dim, handle } from './kit.js';

/* 도면층을 켜고 끄기 */
export function layers(el) {
  const d = demo(el, { title: '도면층을 켜고 끄기', note: '이름을 누르면 그 층이 사라집니다. 같은 도면에서 필요한 것만 남길 수 있습니다.', h: w => clamp(w * .66, 280, 470), draw });
  const L = [['벽', C.ink], ['문과 창', C.blue], ['치수', '#0e9a8a'], ['가구', '#8aa3bd'], ['전기', C.red]].map(([n, c]) => ({ n, c, s: d.toggle(n, true), a: 1 })), W = 9, H = 6;
  function draw(g, w, h) {
    const s = Math.min((w - 70) / (W + .6), (h - 64) / (H + .5)), ox = (w - W * s) / 2 + 12, oy = (h - H * s) / 2 + 12, P = (x, y) => [ox + x * s, oy + y * s], on = L.map(l => l.s.v), ln = (pts, o) => path(g, pts.map(p => P(...p)), o), wl = (a, b, t = .2) => { const [x, y] = P(Math.min(a[0], b[0]) - t / 2, Math.min(a[1], b[1]) - t / 2); box(g, x, y, (Math.abs(a[0] - b[0]) + t) * s, (Math.abs(a[1] - b[1]) + t) * s, 0, C.ink); };
    if (on[3]) { const c = L[3].c, r = (x, y, ww, hh, q = .08) => { const p = P(x, y); box(g, p[0], p[1], ww * s, hh * s, q * s, '#eaf2f9', c, 1.5); }; r(.4, .4, 2, 1.7); r(.5, .5, .8, .45); r(1.5, .5, .8, .45); r(.35, 4.7, 2.6, .9); r(.9, 3.6, 1.4, .7); r(5.2, 4, 1.5, 1.1); for (const [x, y] of [[5.5, 3.65], [6.2, 3.65], [5.5, 5.2], [6.2, 5.2]]) r(x, y, .4, .3); r(7.4, .3, 1.3, .6); r(8, 1.4, .65, .5, .2); }
    if (on[0]) { wl([0, 0], [9, 0]); wl([0, 6], [9, 6]); wl([0, 0], [0, 6]); wl([9, 0], [9, 6]); wl([0, 2.8], [3.6, 2.8], .12); wl([3.6, 0], [3.6, 2.8], .12); wl([6.8, 0], [6.8, 2.4], .12); wl([6.8, 2.4], [9, 2.4], .12); }
    if (on[1]) { const gap = (x, y, ww, hh) => { const p = P(x, y); box(g, p[0], p[1], ww * s, hh * s, 0, '#fff'); }; const door = (x, y, r, a0, a1, end) => { const p = P(x, y); g.beginPath(); g.arc(p[0], p[1], r * s, a0, a1); g.strokeStyle = C.blue + '99'; g.lineWidth = 1.3; g.stroke(); path(g, [p, P(...end)], { c: C.blue, w: 2.4 }); };
      gap(3.54, 1.7, .13, .9); door(3.6, 2.6, .9, Math.PI, Math.PI * 1.5, [2.7, 2.6]); gap(6.74, 1.3, .13, .8); door(6.8, 1.3, .8, 0, Math.PI / 2, [7.6, 1.3]); gap(4.4, 5.89, 1, .22); door(4.4, 6, 1, -Math.PI / 2, 0, [4.4, 5]); for (const [x, y, ww, hh] of [[1, -.1, 1.6, .2], [4.5, -.1, 1.4, .2], [-.1, 3.8, .2, 1.4], [8.9, 3.6, .2, 1.5]]) { const p = P(x, y); box(g, p[0], p[1], ww * s, hh * s, 0, '#fff', C.blue, 1.8); path(g, ww > hh ? [P(x, y + hh / 2), P(x + ww, y + hh / 2)] : [P(x + ww / 2, y), P(x + ww / 2, y + hh)], { c: C.blue, w: 1.2 }); } }
    if (on[4]) { const c = C.red, pts = [[1.8, 1.4], [1.8, 4.3], [5.2, 1.4], [5.9, 4.5], [7.9, 1.2]]; ln([[3.4, 3.1], [1.8, 1.4]], { c, w: 1.3, dash: [4, 4] }); ln([[3.4, 3.1], [1.8, 4.3]], { c, w: 1.3, dash: [4, 4] }); ln([[3.4, 3.1], [5.2, 1.4], [7.9, 1.2]], { c, w: 1.3, dash: [4, 4] }); ln([[3.4, 3.1], [5.9, 4.5]], { c, w: 1.3, dash: [4, 4] }); for (const p of pts) { const [x, y] = P(...p), r = Math.max(6, .16 * s); dot(g, x, y, r, '#fff', c, 1.8); path(g, [[x - r * .7, y - r * .7], [x + r * .7, y + r * .7]], { c, w: 1.5 }); path(g, [[x + r * .7, y - r * .7], [x - r * .7, y + r * .7]], { c, w: 1.5 }); } const q = P(3.4, 3.1); box(g, q[0] - 6, q[1] - 6, 12, 12, 2, c); }
    if (on[2]) { dim(g, P(0, 0), P(3.6, 0), -22, '3,600', L[2].c); dim(g, P(3.6, 0), P(9, 0), -22, '5,400', L[2].c); const a = P(0, 0), b = P(0, 6), x = a[0] - 20; path(g, [[x, a[1]], [x, b[1]]], { c: L[2].c, w: 1.6 }); g.save(); g.translate(x, (a[1] + b[1]) / 2); g.rotate(-Math.PI / 2); tag(g, '6,000', 0, 0, { bg: L[2].c, size: 13 }); g.restore(); }
    const k = on.filter(Boolean).length, who = on[0] && on[4] && !on[3] && !on[2] ? '전기 기사에게 필요한 도면에 가깝습니다. 벽과 배선만 있으면 됩니다.' : on[0] && on[2] && !on[3] && !on[4] ? '벽을 세우는 사람에게 필요한 도면에 가깝습니다. 벽과 치수가 또렷합니다.' : on[0] && on[3] && !on[2] && !on[4] ? '집주인에게 보여 주기 좋은 도면입니다. 숫자 없이 공간만 보입니다.' : k === 5 ? '다섯 층이 모두 겹쳐 있습니다. 정보는 가장 많지만 읽기는 가장 어렵습니다.' : k ? '하나의 파일에서 층만 골라 보고 있습니다. 도면을 새로 그린 것이 아닙니다.' : '모든 층을 껐습니다. 선은 지워지지 않았고 보이지 않을 뿐입니다.'; d.say(who);
  }
  return d;
}

/* 물체 하나를 세 방향에서 본 그림 */
export function ortho(el) {
  const d = demo(el, { title: '물체를 돌리며 세 방향의 그림 보기', note: '왼쪽 물체를 끌면 돌아갑니다. 세 그림은 물체가 돌아가도 바뀌지 않습니다.', h: w => w < 560 ? 520 : 380, draw }); let ry = -.62, rx = .52, grab = null;
  // 계단이 있는 블록: 칸마다 높이 [x][z]
  const HT = [[3, 3, 1], [3, 3, 1], [2, 1, 1], [1, 1, 1]], cell = []; for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < HT[x][z]; y++) cell.push([x, y, z]); const has = (x, y, z) => x >= 0 && x < 4 && z >= 0 && z < 3 && y >= 0 && y < HT[x][z];
  const face = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
  const pos = e => { const b = d.canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; d.on(d.canvas, 'pointerdown', e => { grab = pos(e); d.canvas.setPointerCapture?.(e.pointerId); }); d.on(d.canvas, 'pointermove', e => { if (!grab) return; const p = pos(e); ry += (p[0] - grab[0]) * .012; rx = clamp(rx + (p[1] - grab[1]) * .01, -.2, 1.35); grab = p; d.redraw(); }); for (const k of ['pointerup', 'pointercancel']) d.on(d.canvas, k, () => { grab = null; }); d.canvas.style.cursor = 'grab'; d.canvas.style.touchAction = 'pan-y';
  function draw(g, w, h) {
    const sm = w < 560, cx = sm ? w / 2 : w * .25, cy = sm ? 130 : h / 2 + 4, s = sm ? 40 : Math.min(54, w * .062), cA = Math.cos(ry), sA = Math.sin(ry), cB = Math.cos(rx), sB = Math.sin(rx), R = ([x, y, z]) => { x -= 2; y -= 1.4; z -= 1.5; const X = x * cA + z * sA, Z = -x * sA + z * cA, Y = y * cB - Z * sB; return [cx + X * s, cy - Y * s, y * sB + Z * cB]; };
    const F = []; for (const c of cell) for (const [n, q] of face) if (!has(c[0] + n[0], c[1] + n[1], c[2] + n[2])) { const nx = n[0] * cA + n[2] * sA, nz0 = -n[0] * sA + n[2] * cA, nz = n[1] * sB + nz0 * cB; if (nz <= .001) continue; const p = q.map(v => R([c[0] + v[0], c[1] + v[1], c[2] + v[2]])); F.push([p.reduce((a, v) => a + v[2], 0), p, n]); } F.sort((a, b) => a[0] - b[0]);
    for (const [, p, n] of F) { const c = n[1] ? '#8fc6ff' : n[2] ? C.blue : '#0f4fd8'; path(g, p, { fill: c, close: true, c, w: 1 }); } for (const [, p] of F) path(g, p, { close: true, c: '#ffffff30', w: 1 });
    const u = sm ? 26 : Math.min(30, w * .036), gx = sm ? 34 : w * .52, gy = sm ? 280 : 56, front = (X, Y) => { g.save(); const oc = (x, y) => { for (let z = 0; z < 3; z++) if (has(x, y, z)) return 1; return 0; }; out(X, Y, 4, 3, (i, j) => oc(i, 2 - j), []); g.restore(); };
    function out(X, Y, nx, ny, oc, hid) { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (oc(i, j)) box(g, X + i * u, Y + j * u, u + .5, u + .5, 0, '#eaf3ff'); const e = (a, b) => path(g, [a, b], { c: C.ink, w: 2 }); for (let i = 0; i <= nx; i++) for (let j = 0; j < ny; j++) { const a = i > 0 ? oc(i - 1, j) : 0, b = i < nx ? oc(i, j) : 0; if (a !== b) e([X + i * u, Y + j * u], [X + i * u, Y + (j + 1) * u]); } for (let j = 0; j <= ny; j++) for (let i = 0; i < nx; i++) { const a = j > 0 ? oc(i, j - 1) : 0, b = j < ny ? oc(i, j) : 0; if (a !== b) e([X + i * u, Y + j * u], [X + (i + 1) * u, Y + j * u]); } hid.forEach(([a, b]) => path(g, [[X + a[0] * u, Y + a[1] * u], [X + b[0] * u, Y + b[1] * u]], { c: C.ink, w: 1.3, dash: [4, 4] })); }
    const lab = (s0, X, Y) => txt(g, s0, X, Y, { size: 14, w: 700, c: C.mute }), gap = u * 1.9; lab('위에서 본 그림', gx, gy - 14); out(gx, gy, 4, 3, (x, z) => HT[x][z], []); lab('앞에서 본 그림', gx, gy + 3 * u + gap - 14); front(gx, gy + 3 * u + gap); const sx = gx + 4 * u + (sm ? 40 : 60), sy = gy + 3 * u + gap; lab('옆에서 본 그림', sx, sy - 14); out(sx, sy, 3, 3, (z, j) => { for (let x = 0; x < 4; x++) if (has(x, 2 - j, 2 - z)) return 1; return 0; }, [[[1, 1], [2, 1]]].slice(0, 0));
    for (const X of [gx, gx + 4 * u]) path(g, [[X, gy + 3 * u + 4], [X, sy - 24]], { c: '#9dbbd4', w: 1, dash: [3, 5] }); for (const Y of [sy, sy + 3 * u]) path(g, [[gx + 4 * u + 4, Y], [sx - 4, Y]], { c: '#9dbbd4', w: 1, dash: [3, 5] }); d.say('위에서 본 그림과 앞에서 본 그림은 폭이 같고, 앞과 옆은 높이가 같습니다. 점선으로 이어진 이 관계 덕분에 평면 세 장으로 입체를 되살릴 수 있습니다.');
  }
  return d;
}

/* 조절점으로 그리는 곡선 */
export function bezier(el) {
  const d = demo(el, { title: '네 점으로 곡선 그리기', note: '점을 끌어 보세요. 위치를 바꾸면 곡선이 어떻게 만들어지는지 가는 선이 보여 줍니다.', h: w => clamp(w * .56, 280, 420), draw }), t = d.range('곡선 위의 위치', 0, 1, .4, '', .01); let P = [[.1, .78], [.24, .16], [.72, .1], [.9, .74]]; const at = i => [P[i][0] * d.w, P[i][1] * d.h]; d.drag({ pts: () => P.map((_, i) => at(i)), move: (i, x, y) => { P[i] = [clamp(x / d.w, .03, .97), clamp(y / d.h, .06, .94)]; } });
  function draw(g) {
    const A = P.map((_, i) => at(i)), m = (a, b, q) => [mix(a[0], b[0], q), mix(a[1], b[1], q)], step = q => { const r = [A]; while (r.at(-1).length > 1) { const a = r.at(-1); r.push(a.slice(1).map((p, i) => m(a[i], p, q))); } return r; }; path(g, A, { c: '#9dbbd4', w: 1.5, dash: [5, 5] }); const S = step(t.v); S.slice(1, 3).forEach((l, i) => { path(g, l, { c: i ? '#0e9a8a' : '#e0a12a', w: 1.8 }); l.forEach(p => dot(g, ...p, 4, i ? '#0e9a8a' : '#e0a12a')); }); const all = []; for (let i = 0; i <= 80; i++) all.push(step(i / 80)[3][0]); path(g, all, { c: '#bcd6ff', w: 5 }); path(g, all.slice(0, Math.round(t.v * 80) + 1).concat([S[3][0]]), { c: C.blue, w: 5 }); A.forEach((p, i) => { handle(g, ...p, d.focus?.(i), i % 3 ? '#c98500' : C.blue); }); const q = S[3][0]; dot(g, ...q, 7, C.ink, '#fff', 2.5);
    d.say(`이웃한 점을 잇고, 각 선의 ${Math.round(t.v * 100)}% 지점끼리 다시 잇습니다. 이 일을 세 번 되풀이하면 곡선 위의 점 하나가 나옵니다. 주황색 두 점은 곡선이 지나가지 않지만 방향과 힘을 정합니다.`);
  }
  return d;
}

/* 원점에서 먼 좌표의 오차 */
export function farcoord(el) {
  const N = [0, 1e3, 1e4, 1e5, 1e6, 1e7], nm = ['0m', '1km', '10km', '100km', '1,000km', '1만 km'], d = demo(el, { title: '원점에서 멀어질 때 원의 모양', note: '반지름 5cm인 구멍을 32비트 숫자로 저장했을 때의 모양입니다. 실제로 반올림해서 그렸습니다.', h: w => clamp(w * .5, 270, 380), draw }), s = d.range('원점에서의 거리', 0, 5, d.cover ? 4 : 0, v => nm[v], 1);
  function draw(g, w, h) {
    const o = N[s.v], r = .05, k = Math.min(w * .32, h * .4) / r, cx = w / 2, cy = h / 2 + 4, f = Math.fround, pts = []; for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU; pts.push([f(o + Math.cos(a) * r) - f(o), f(o + Math.sin(a) * r) - f(o)]); } const ul = o ? 2 ** (Math.floor(Math.log2(o)) - 23) : 0, grid = ul * k;
    if (grid > 5) { for (let x = cx % grid; x < w; x += grid) path(g, [[x, 0], [x, h]], { c: '#d3e4f2', w: 1 }); for (let y = cy % grid; y < h; y += grid) path(g, [[0, y], [w, y]], { c: '#d3e4f2', w: 1 }); } g.beginPath(); g.arc(cx, cy, r * k, 0, TAU); g.strokeStyle = '#9dbbd4'; g.lineWidth = 2; g.setLineDash([5, 6]); g.stroke(); g.setLineDash([]); path(g, pts.map(([x, y]) => [cx + x * k, cy + y * k]), { c: C.blue, w: 4, close: true, fill: '#1b64ff14' }); if (o >= 1e7) dot(g, cx, cy, 6, C.blue);
    d.out({ '저장할 수 있는 가장 작은 간격': o ? (ul >= 1 ? num(ul) + 'm' : ul >= .001 ? num(ul * 1000, ul < .1 ? 1 : 0) + 'mm' : num(ul * 1000, 4) + 'mm') : '아주 작음', '64비트로 저장하면': o ? '0.00001mm보다 작음' : '아주 작음' }); d.say(['원점 가까이에서는 완전한 원입니다.', '1km 떨어진 곳에서는 0.06mm 간격으로만 저장됩니다. 눈으로는 알 수 없습니다.', '10km에서는 약 1mm 간격입니다. 원이 조금 거칠어집니다.', '100km에서는 약 8mm 간격입니다. 원이 각진 도형으로 바뀝니다.', '1,000km에서는 약 6cm 간격입니다. 지름 10cm인 구멍이 네모가 됩니다. 측량 좌표를 쓰는 도면에서 실제로 만나는 거리입니다.', '1만 km에서는 1m 간격입니다. 구멍이 점 하나로 사라집니다.'][s.v]);
  }
  return d;
}

