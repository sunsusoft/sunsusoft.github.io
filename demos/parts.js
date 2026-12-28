// parts.js: 막대, 나사, 무게중심, 공차. 만드는 사람의 그림
import { demo, C, clamp, mix, TAU, num, txt, path, dot, box, tag, arrow, handle, dim } from './kit.js';
import { rng } from './crowd.js';

/* 막대 네 개 */
export function fourbar(el) {
  const d = demo(el, { title: '막대 네 개로 만드는 길', note: '파란 막대가 한 바퀴 돌 때 노란 점이 그리는 길입니다.', h: w => w < 560 ? 340 : 400, play: true, draw }), A = d.range('돌리는 막대', 10, 60, 24, '', 1), B = d.range('잇는 막대', 30, 100, 70, '', 1), E = d.range('흔들리는 막대', 30, 100, 62, '', 1), k = d.range('노란 점의 높이', 0, 70, 46, '', 1), D = 80;
  const solve = t => { const p = [Math.cos(t) * A.v, Math.sin(t) * A.v], x = D - p[0], y = -p[1], l = Math.hypot(x, y); if (l > B.v + E.v || l < Math.abs(B.v - E.v) || !l) return null; const a = (B.v ** 2 - E.v ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, B.v ** 2 - a * a)), u = [x / l, y / l], q = [p[0] + a * u[0] - h * u[1], p[1] + a * u[1] + h * u[0]], n = [-(q[1] - p[1]) / B.v, (q[0] - p[0]) / B.v]; return { p, q, m: [(p[0] + q[0]) / 2 + n[0] * k.v, (p[1] + q[1]) / 2 + n[1] * k.v] }; };
  function draw(g, w, h, time) {
    const N = 240, S = Array.from({ length: N }, (_, i) => solve(i / N * TAU)), all = S.every(Boolean); let T = d.cover ? 2.2 : time * 1.7; if (!all) { const ok = S.map((s, i) => s ? i : -1).filter(i => i >= 0); if (!ok.length) { txt(g, '이 길이로는 이어지지 않습니다', w / 2, h / 2, { size: 18, w: 700, a: 'center', c: C.mute }); d.say('돌리는 막대와 받침 사이가 너무 멀거나 가깝습니다. 길이를 바꾸어 보세요.'); return; } let a = 0; while (S[(a + N) % N] && a > -N) a--; let i0 = 0; for (let i = 0; i < N; i++) if (S[i] && !S[(i - 1 + N) % N]) { i0 = i; break; } let len = 0; while (S[(i0 + len) % N] && len < N) len++; const u = (1 - Math.cos(time * 1.2)) / 2; T = (i0 + 1 + u * (len - 3)) / N * TAU; }
    const s = Math.min(w / 205, h / 205), X = w / 2 - D / 2 * s + 16 * s, Y = h * .64, V = p => [X + p[0] * s, Y - p[1] * s], O = V([0, 0]), Q = V([D, 0]), z = solve(T); let run = []; for (let i = 0; i <= N; i++) { const q = S[i % N]; if (q) run.push(V(q.m)); if (!q || i === N) { if (run.length > 1) path(g, run, { c: '#f2a71b', w: 4 }); run = []; } }
    dot(g, ...O, A.v * s, null, '#b4cfe6', 1.5); for (const p of [O, Q]) { path(g, [[p[0], p[1]], [p[0] - 13, p[1] + 22], [p[0] + 13, p[1] + 22]], { fill: '#c5d9ea', close: true }); } path(g, [[O[0] - 24, O[1] + 23], [Q[0] + 24, Q[1] + 23]], { c: C.ink, w: 3 }); if (!z) return;
    const P = V(z.p), q = V(z.q), M = V(z.m); path(g, [P, q, M], { fill: '#1b64ff22', c: '#1b64ff66', w: 2, close: true }); path(g, [Q, q], { c: '#0e9a8a', w: 9 }); path(g, [P, q], { c: '#5f7da3', w: 9 }); path(g, [O, P], { c: C.blue, w: 9 }); for (const p of [O, P, q, Q]) dot(g, ...p, 6, '#fff', C.ink, 2.5); dot(g, ...M, 9, C.gold, '#fff', 3);
    const L = [A.v, B.v, E.v, D].sort((a, b) => a - b), gs = L[0] + L[3] <= L[1] + L[2]; d.out({ '가장 짧은 것과 긴 것의 합': num(L[0] + L[3]), '나머지 둘의 합': num(L[1] + L[2]) }); d.say(all ? '파란 막대가 끝까지 돌 수 있습니다. 가장 짧은 막대와 가장 긴 막대의 합이 나머지 둘의 합보다 크지 않을 때 그렇습니다.' : gs ? '이 배치에서는 파란 막대가 한 바퀴를 돌지 못하고 흔들립니다. 가장 짧은 막대가 아니기 때문입니다.' : '가장 짧은 막대와 가장 긴 막대의 합이 더 커졌습니다. 어느 막대도 한 바퀴를 돌지 못하고 흔들리기만 합니다.');
  }
  return d;
}

/* 나사 */
export function thread(el) {
  const d = demo(el, { title: '나사를 펼치면 비탈길이 됩니다', note: '바깥지름 10mm 나사를 손잡이 길이 150mm인 렌치로 돌릴 때입니다.', h: w => w < 560 ? 380 : 340, play: true, draw }), p = d.range('나사산의 간격', .5, 4, 1.5, 'mm', .25), f = d.range('손으로 미는 힘', 1, 20, 5, 'kg', 1);
  function draw(g, w, h, time) {
    const sm = w < 560, cx = sm ? w / 2 : w * .24, cy = sm ? 120 : h * .5, R = 44, L = sm ? 92 : 128, k = 13, P = Math.max(8, p.v * k), t = d.cover ? .3 : time * .6; g.save(); g.beginPath(); g.rect(cx - R - 14, cy - L, R * 2 + 28, L * 2); g.clip(); box(g, cx - R + 6, cy - L - 10, R * 2 - 12, L * 2 + 20, 0, '#8fb6e6'); for (let y = cy - L - P * 2 + (t % 1) * P; y < cy + L + P * 2; y += P) { const s = P * .5; path(g, [[cx - R, y], [cx + R, y - s], [cx + R + 0, y - s + P * .42], [cx - R, y + P * .42]], { fill: '#1b64ff', close: true }); path(g, [[cx - R, y], [cx + R, y - s]], { c: '#9cc4ff', w: 1.5 }); } const G = g.createLinearGradient(cx - R, 0, cx + R, 0); G.addColorStop(0, '#061a3d66'); G.addColorStop(.35, '#ffffff33'); G.addColorStop(1, '#061a3d77'); g.fillStyle = G; g.fillRect(cx - R, cy - L, R * 2, L * 2); g.restore();
    if (P > 14) { path(g, [[cx + R + 10, cy], [cx + R + 24, cy]], { c: C.ink, w: 1.5 }); path(g, [[cx + R + 10, cy + P], [cx + R + 24, cy + P]], { c: C.ink, w: 1.5 }); } txt(g, `${num(p.v, 2)}mm`, cx + R + 30, cy + P / 2, { size: 14, w: 700 });
    const x0 = sm ? 30 : w * .46, x1 = w - 34, y0 = sm ? h - 46 : h * .62, H = p.v * (x1 - x0) / 31.4, u = t % 1, bx = mix(x0, x1, u), by = y0 - H * u; path(g, [[x0, y0], [x1, y0], [x1, y0 - H]], { fill: '#d3e8fb', c: C.blue, w: 2, close: true }); g.save(); g.translate(bx, by); g.rotate(-Math.atan2(H, x1 - x0)); box(g, -15, -24, 30, 23, 6, C.gold); g.restore(); txt(g, '한 바퀴 둘레 31.4mm', (x0 + x1) / 2, y0 + 20, { size: 14, a: 'center', c: C.mute }); txt(g, `${num(p.v, 2)}mm`, x1, y0 - H - 42, { size: 14, w: 700, a: 'right' }); if (!sm) txt(g, '나사 한 바퀴를 펼친 모습', x0, y0 - 120, { size: 15, w: 700 });
    const T = f.v * 150, ideal = T * TAU / p.v, mu = .15, real = T / (p.v / TAU + mu * 4.5 / Math.cos(Math.PI / 6) + mu * 6.5); d.out({ '마찰이 없다면 조이는 힘': num(ideal) + 'kg', '실제로 조이는 힘': `약 ${num(Math.round(real / 10) * 10)}kg` }); d.say(p.v <= 1 ? '비탈이 아주 완만합니다. 많이 돌려야 하지만 작은 힘으로 크게 조입니다.' : p.v >= 3 ? '비탈이 가파릅니다. 빨리 들어가지만 조이는 힘은 줄고, 더 가파르면 저절로 풀리기도 합니다.' : `${f.v}kg으로 밀어 약 ${num(Math.round(real / 10) * 10)}kg으로 조입니다. 힘의 대부분은 마찰을 이기는 데 쓰이지만, 바로 그 마찰이 나사를 풀리지 않게 붙잡습니다.`);
  }
  return d;
}

/* 더하고 빼기 */
export function boolean(el) {
  let q = [.16, -.04]; const O = document.createElement('canvas'), o = O.getContext('2d');
  const d = demo(el, { title: '두 덩어리로 만드는 세 가지 모양', note: '동그란 덩어리를 끌어 옮기세요.', h: w => w < 560 ? 330 : 380, draw }), m = d.pick('방법', ['합치기', '빼기', '겹친 곳만'], d.cover ? 1 : 1), r = d.range('동그라미의 크기', 30, 100, 62, 'mm', 1), hole = d.toggle('가운데 구멍', false);
  const c = () => [d.w / 2 + q[0] * d.w, d.h / 2 + q[1] * d.h]; d.drag({ pts: () => [c()], r: 90, move: (_, x, y) => { q = [clamp((x - d.w / 2) / d.w, -.42, .42), clamp((y - d.h / 2) / d.h, -.4, .4)]; } });
  function draw(g, w, h) {
    const k = Math.min(w / 360, h / 250), W = 170 * k, H = 100 * k, R = r.v * k * .5 * 1.6, [x, y] = c(), K = d.k; O.width = w * K; O.height = h * K;
    const mask = col => { o.setTransform(K, 0, 0, K, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, w, h); o.fillStyle = col; o.beginPath(); o.roundRect(w / 2 - W / 2 - 30 * k, h / 2 - H / 2, W, H, 8 * k); o.fill(); o.globalCompositeOperation = ['source-over', 'destination-out', 'source-in'][m.v]; o.beginPath(); o.arc(x, y, R, 0, TAU); o.fill(); if (hole.v) { o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(w / 2 - 70 * k, h / 2, 17 * k, 0, TAU); o.fill(); } };
    const n = Math.round(22 * k), put = i => g.drawImage(O, i * .7, i * .7, w, h); mask('#12439f'); for (let i = n; i > 0; i--) put(i); mask('#4a90ff'); put(0); path(g, [[w / 2 - W / 2 - 30 * k, h / 2 - H / 2], [w / 2 + W / 2 - 30 * k, h / 2 - H / 2], [w / 2 + W / 2 - 30 * k, h / 2 + H / 2], [w / 2 - W / 2 - 30 * k, h / 2 + H / 2]], { c: '#061a3d44', w: 1.5, dash: [5, 6], close: true }); g.setLineDash([5, 6]); dot(g, x, y, R, null, '#061a3d66', 1.5); g.setLineDash([]); handle(g, x, y, d.focus(0));
    const near = Math.abs(Math.abs(x - (w / 2 - 30 * k)) - W / 2 - R) < 3 * k; d.say(near ? '두 모양이 스치듯 닿았습니다. 닿았다고 볼지 떨어졌다고 볼지, 형상을 계산하는 엔진이 가장 어려워하는 자리입니다.' : ['두 덩어리를 하나로 붙입니다. 겹친 안쪽의 벽은 사라집니다.', '한 덩어리에서 다른 덩어리만큼 덜어 냅니다. 구멍과 홈은 대부분 이렇게 만듭니다.', '둘 다에 속하는 부분만 남깁니다. 렌즈나 모서리가 둥근 부품을 만들 때 씁니다.'][m.v]);
  }
  return d;
}

/* 넘어지지 않는 물건 */
export function cog(el) {
  let fall = 0; const d = demo(el, { title: '언제 넘어지는가', note: '점선은 무게중심에서 곧게 내린 선입니다.', h: w => w < 560 ? 330 : 370, draw, step }), t = d.range('기울기', 0, 50, d.cover ? 17 : 8, '도', 1, () => { fall = 0; }), b = d.range('바닥의 폭', 30, 120, 70, 'mm', 2, () => { fall = 0; }), c = d.range('무게중심의 높이', 20, 150, 90, 'mm', 2, () => { fall = 0; });
  const crit = () => Math.atan2(b.v / 2, c.v) * 180 / Math.PI;
  function step(dt) { if (d.cover) return false; const over = t.v > crit() + .01; if (over && fall < 1) { fall = Math.min(1, fall + dt * 1.3 * (.25 + fall * 3)); return true; } if (!over) fall = 0; return false; }
  function draw(g, w, h) {
    const k = Math.min(w / 380, h / 250), Y = h - 42, X = w / 2 + b.v * k / 2 - 20 * k, a = (t.v + (90 - t.v) * fall) * Math.PI / 180, V = (x, y) => [X + (x * Math.cos(a) + y * Math.sin(a)) * k, Y - (-x * Math.sin(a) + y * Math.cos(a)) * k], B = b.v, H = 165; path(g, [[0, Y], [w, Y]], { c: C.ink, w: 3 });
    const top = Math.min(B, 46), pts = [[-B, 0], [0, 0], [-(B - top) / 2, H], [-(B + top) / 2, H]].map(p => V(...p)); path(g, pts, { fill: '#d3e8fb', c: C.blue, w: 3, close: true }); const lv = Math.max(8, c.v * 1.05), f = y => (B - top) / 2 * y / H; path(g, [[-B, 0], [0, 0], [-f(lv), lv], [-B + f(lv), lv]].map(p => V(...p)), { fill: '#4a90ff66', close: true });
    const G = V(-B / 2, c.v), ok = G[0] <= X + .5; path(g, [G, [G[0], Y]], { c: ok ? '#0e9a8a' : C.red, w: 3, dash: [6, 6] }); dot(g, ...G, 11, '#fff', C.ink, 2.5); g.beginPath(); g.moveTo(...G); g.arc(...G, 9, 0, Math.PI / 2); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.moveTo(...G); g.arc(...G, 9, Math.PI, Math.PI * 1.5); g.fill(); dot(g, X, Y, 7, ok ? '#0e9a8a' : C.red, '#fff', 2.5); dot(g, G[0], Y, 5, ok ? '#0e9a8a' : C.red);
    d.out({ '넘어지기 시작하는 기울기': num(crit()) + '도', 지금: ok ? `${num(crit() - t.v)}도 남음` : ['넘어짐', 'bad'] }); d.say(ok ? '선이 바닥 안쪽에 떨어지면 손을 놓아도 제자리로 돌아옵니다.' : '선이 바닥 모서리를 벗어나면 무게가 물건을 바깥으로 돌립니다. 되돌아올 수 없습니다.');
  }
  return d;
}

/* 공차가 쌓일 때 */
export function tolerance(el) {
  const R = rng(11), Z = Array.from({ length: 6000 * 12 }, () => { let s = 0; for (let i = 0; i < 6; i++) s += R(); return (s - 3) / .7071 / 3; });
  const d = demo(el, { title: '부품을 이어 붙이면 오차도 이어집니다', note: '20mm 부품을 홈에 나란히 넣습니다. 6,000번을 만들었다고 치고 전체 길이를 모았습니다.', h: w => w < 560 ? 330 : 360, draw }), n = d.range('부품의 수', 1, 10, 5, '개', 1), t = d.range('부품마다 허락한 오차', .05, .5, .2, 'mm', .05), s = d.range('홈의 여유', 0, 1.5, .5, 'mm', .05);
  function draw(g, w, h) {
    const x0 = 20, W = w - 40, bw = W / 11, y = 22; for (let i = 0; i < n.v; i++) { const e = Z[i * 7 + 3] * t.v * 14; box(g, x0 + i * (bw + 1) + 1, y + 6, bw - 2 + e * .15, 40, 5, i % 2 ? '#6aa8f5' : C.blue); } path(g, [[x0 - 4, y], [x0 - 4, y + 54], [x0 + n.v * (bw + 1) + 4 + s.v * 14, y + 54], [x0 + n.v * (bw + 1) + 4 + s.v * 14, y]], { c: C.ink, w: 3 });
    const M = 6000, lim = 2.2, N = 61, H = new Array(N).fill(0); let bad = 0; for (let i = 0; i < M; i++) { let v = 0; for (let j = 0; j < n.v; j++) v += Z[i * 10 + j] * t.v; if (v > s.v) bad++; const k = Math.floor((v + lim) / (2 * lim) * N); if (k >= 0 && k < N) H[k]++; } const m = Math.max(...H), Y = h - 40, T = h - 40 - 100, X = v => x0 + (v + lim) / (2 * lim) * W, by = Y - 96 - (h - 330) * .8; H.forEach((c, i) => { const v = -lim + (i + .5) / N * 2 * lim; box(g, x0 + i * W / N + .6, mix(Y, by - 20, c / m), W / N - 1.2, Math.max(0, Y - mix(Y, by - 20, c / m)), 2, v > s.v ? C.red : '#4a90ff'); }); void T; path(g, [[x0, Y], [x0 + W, Y]], { c: C.ink, w: 2 }); path(g, [[X(s.v), by - 18], [X(s.v), Y]], { c: C.ink, w: 2, dash: [5, 5] }); txt(g, '여기부터 들어가지 않음', X(s.v) + 160 > w ? w - 20 : X(s.v) - 4, by - 30, { size: 13, w: 700, a: X(s.v) + 160 > w ? 'right' : 'left' }); for (const v of [-2, -1, 0, 1, 2]) txt(g, (v > 0 ? '+' : '') + v + 'mm', X(v), Y + 18, { size: 13, c: C.mute, a: 'center' });
    const worst = n.v * t.v; d.out({ '가장 나쁜 경우의 오차': num(worst, 2) + 'mm', '들어가지 않는 비율': [bad ? `${num(bad / M * 100, bad / M < .01 ? 2 : 1)}%` : '거의 없음', bad / M > .01 ? 'bad' : ''] }); d.say(s.v >= worst ? '가장 나쁜 경우까지 받아 주는 여유입니다. 안전하지만 헐거울 수 있습니다.' : bad / M < .003 ? '모두 한쪽으로 치우치는 일은 드물어서, 가장 나쁜 경우보다 적은 여유로도 거의 다 들어갑니다.' : '들어가지 않는 것이 나옵니다. 오차를 줄이거나, 여유를 늘리거나, 부품의 수를 줄여야 합니다.');
  }
  return d;
}
