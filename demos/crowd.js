// crowd.js: 많은 것 사이에서 일어나는 일. 앱의 수와 관심, 평균으로 모이는 결과
import { demo, C, clamp, mix, TAU, num, txt, path, dot, box, tag } from './kit.js';
// 언제나 같은 그림이 나오도록 씨앗이 있는 난수를 씁니다
export const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());

/* 앱의 수와 앱 하나가 받는 관심 */
export function supply(el) {
  const d = demo(el, { title: '앱이 늘어나면 하나가 받는 관심은 줄어듭니다', note: '점 하나가 앱 하나입니다. 사람들의 전체 관심은 그대로 두고 앱의 수만 바꿉니다.', h: w => clamp(w * .5, 280, 400), draw }), s = d.range('앱의 수', 20, 1000, 120, '개', 20), R = rng(7), P = Array.from({ length: 1000 }, (_, i) => ({ x: R(), y: R(), z: 1 / (i + 1) ** .9 })); if (d.cover) s.v = 600;
  function draw(g, w, h) {
    const n = s.v; let sum = 0; for (let i = 0; i < n; i++) sum += P[i].z; let seen = 0; for (let i = n - 1; i >= 0; i--) { const q = P[i].z / sum * 1000, r = Math.sqrt(q) * (w < 560 ? 3 : 4.4), on = q >= 2; if (on) seen++; dot(g, mix(24, w - 24, P[i].x), mix(24, h - 24, P[i].y), Math.max(on ? 3.5 : 2.2, r), on ? (i < 5 ? C.blue : '#38a6ffcc') : '#a9c4dc'); }
    d.out({ '앱 하나가 받는 평균 관심': num(1000 / n, 1), '눈에 띄는 앱': seen + '개', '거의 보이지 않는 앱': [num(n - seen) + '개', n - seen > seen ? 'bad' : ''] });
  }
  d.say('크기는 받는 관심의 양입니다. 전체 관심을 1,000으로 놓고 앞선 앱일수록 더 많이 받는다고 가정한 모형이며 실제 시장의 측정값은 아닙니다.'); return d;
}

/* 지시가 짧으면 결과가 가운데로 모입니다 */
export function average(el) {
  const R = rng(21), P = Array.from({ length: 73 }, () => [gauss(R), gauss(R), gauss(R) * .12, gauss(R) * .12]), HUE = ['#1b64ff', '#38a6ff', '#0e9a8a', '#1d9a63', '#7db8f5'], d = demo(el, { title: '같은 도구를 지나면 가운데로 모입니다', note: '빈 원은 73명이 처음 떠올린 생각, 색이 있는 점은 AI가 내놓은 결과라고 가정한 모형입니다.', h: w => clamp(w * .56, 320, 440), draw, step: dt => { const z = s.v / 100; if (Math.abs(q - z) < .002) return false; q += (z - q) * Math.min(1, dt * 6); return true; } }); let q = 0; const s = d.range('지시의 구체성', 0, 100, 8, '%', 1); if (d.cover) q = .25;
  function draw(g, w, h) {
    const cx = w / 2, cy = h / 2, k = Math.min(w, h * 1.6) * .165, ky = Math.min(h * .2, k); for (const r of [1, 2]) { g.beginPath(); g.ellipse(cx, cy, k * r, ky * r, 0, 0, TAU); g.strokeStyle = '#cfe4f5'; g.lineWidth = 1.5; g.stroke(); }
    let sum = 0; P.forEach(([x, y, a, b], i) => { const X = cx + clamp(x, -2.7, 2.7) * k, Y = cy + clamp(y, -2.3, 2.3) * ky, u = mix(.12, 1, q), rx = cx + (clamp(x, -2.7, 2.7) * u + a) * k, ry = cy + (clamp(y, -2.3, 2.3) * u + b) * ky; path(g, [[X, Y], [rx, ry]], { c: '#1b64ff22', w: 1.2 }); dot(g, X, Y, 4.5, '#f8fcff', '#9dbbd4', 1.6); P[i].r = [rx, ry]; sum += Math.hypot((rx - cx) / k, (ry - cy) / ky); }); P.forEach((p, i) => dot(g, ...p.r, 5.5, HUE[i % 5], '#fff', 1.5)); if (q < .3) tag(g, '가장 흔한 결과', cx, 26, { bg: C.ink }); 
    d.out({ '서로 떨어진 정도': num(sum / P.length * 100 / 1.28, 0), '처음 생각의 다양성': '100' });
  }
  d.say('지시가 짧으면 모델은 가장 흔한 쪽을 고릅니다. 자신만 아는 조건을 더할수록 처음 생각에 가까운 자리로 돌아갑니다.'); return d;
}

/* 정해진 시간을 나누어 쓸 때 */
export function attention(el) {
  const R = rng(5), HUE = ['#1b64ff', '#38a6ff', '#0e9a8a', '#7db8f5', '#1d9a63'], d = demo(el, { title: '자유 시간 세 시간을 나누어 쓰기', note: '색이 있는 칸은 무언가에 집중한 시간, 회색은 다시 집중하느라 쓴 시간입니다.', h: w => w < 560 ? 250 : 230, draw }), n = d.range('중간에 바꾸는 횟수', 0, 60, 6, '번', 1), c = d.range('다시 집중하는 데 드는 시간', 0, 5, 2, '분', .5); if (d.cover) n.v = 22;
  const W0 = Array.from({ length: 61 }, () => .5 + R());
  function draw(g, w, h) {
    const T = 180, k = n.v + 1, lost = Math.min(T, n.v * c.v), good = T - lost, sum = W0.slice(0, k).reduce((a, b) => a + b, 0), rows = w < 560 ? 4 : 3, rh = (h - 44) / rows, L = 20, W = w - 40, per = T / rows; let t = 0; const seg = (a, b, col) => { while (b > a + 1e-6) { const r = Math.floor(a / per + 1e-9), e = Math.min(b, (r + 1) * per), x = L + (a - r * per) / per * W, xx = L + (e - r * per) / per * W; if (r < rows) box(g, x, 22 + r * rh, Math.max(.8, xx - x - 1), rh - 12, Math.min(6, (xx - x) / 2), col); a = e; } };
    for (let i = 0; i < k; i++) { const m = good * W0[i] / sum; seg(t, t + m, HUE[i % 5]); t += m; if (i < n.v) { const z = lost / Math.max(1, n.v); seg(t, t + z, '#c3d3e2'); t += z; } }
    d.out({ '온전히 쓴 시간': Math.floor(good / 60) + '시간 ' + Math.round(good % 60) + '분', '하나에 이어진 시간': num(good / k, good / k < 10 ? 1 : 0) + '분', '전환에 쓴 시간': [num(lost) + '분', lost > 45 ? 'bad' : ''] });
  }
  d.say('시간의 길이가 같아도 여러 번 나누면 하나에 이어지는 시간이 짧아지고, 다시 집중하는 데 쓰는 시간이 늘어납니다. 전환에 드는 시간은 사람과 일에 따라 다르므로 직접 바꿔 보세요.'); return d;
}

/* 쓰는 회사는 늘고 돌보는 힘은 그대로일 때 */
export function freeride(el) {
  let lv = .62; const d = demo(el, { title: '함께 쓰는 연못', note: '물의 높이는 프로젝트를 돌볼 여력입니다. 쓰는 곳이 늘면 나가는 물이 늘고, 기여가 있으면 물이 들어옵니다.', play: true, h: w => clamp(w * .52, 290, 400), tone: 'air', draw, step: dt => { const [a, b] = flow(), z = clamp(.62 + (a - b) / 260, .05, .92); if (Math.abs(z - lv) < .001) return false; lv += (z - lv) * Math.min(1, dt * 1.6); return true; } }), u = d.range('쓰는 회사', 10, 500, 180, '곳', 10), r = d.range('기여하는 회사의 비율', 0, 20, 1, '%', 1), flow = () => [40 + u.v * r.v / 100 * 12, 12 + u.v * .42]; if (d.cover) lv = .3;
  function draw(g, w, h, t) {
    const [a, b] = flow(), base = h - 26, top = 60, y = base - (base - top) * lv, L = w * .2, R = w * .8, sl = w * .07; g.save(); g.beginPath(); g.moveTo(L - sl, top - 16); g.lineTo(L + sl, base); g.quadraticCurveTo(w / 2, base + 14, R - sl, base); g.lineTo(R + sl, top - 16); g.closePath(); g.fillStyle = '#ffffff88'; g.fill(); g.clip();
    for (const [q, c] of [[0, '#8ad4ff'], [1, '#38a6ff'], [2, '#1b64ff']]) { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + q * 12 + Math.sin(x / 46 + t * (1.3 + q * .4) + q * 2) * (5 - q)); g.lineTo(w, h); g.closePath(); g.globalAlpha = .55 + q * .15; g.fillStyle = c; g.fill(); } g.globalAlpha = 1; g.restore(); path(g, [[L - sl, top - 16], [L + sl, base]], { c: '#7b93a8', w: 5 }); path(g, [[R + sl, top - 16], [R - sl, base]], { c: '#7b93a8', w: 5 }); g.beginPath(); g.moveTo(L + sl, base); g.quadraticCurveTo(w / 2, base + 14, R - sl, base); g.lineWidth = 5; g.strokeStyle = '#7b93a8'; g.stroke();
    const N = Math.round(clamp(a / 9, 2, 30)), M = Math.round(clamp(b / 9, 1, 24)); for (let i = 0; i < N; i++) { const p = (t * .8 + i / N) % 1, X = w * .3 + Math.sin(i * 7) * 26; dot(g, X, mix(8, y, p * p), 4, C.blue); } for (let i = 0; i < M; i++) { const p = (t * .5 + i / M) % 1, X = w * .66 + Math.sin(i * 5.3) * 34, Y = mix(y - 4, 6, p); g.globalAlpha = 1 - p; dot(g, X, Y, 4, '#fff', C.red, 2); } g.globalAlpha = 1;
    tag(g, '들어오는 기여', w * .3, 20, { bg: C.blue, size: 13 }); tag(g, '돌봐야 할 일', w * .68, 20, { bg: C.red, size: 13 }); if (lv < .22) tag(g, '지쳐서 그만둘 수 있는 상태', w / 2, base - 30, { bg: C.ink, size: 13 });
    d.out({ '돌보는 데 필요한 시간': num(b) + '시간/월', '들어오는 도움': [num(a) + '시간/월', a < b ? 'bad' : ''] });
  }
  d.say('설명을 위한 모형입니다. 자원봉사 40시간에 기여하는 회사 한 곳마다 12시간을 더하고, 쓰는 회사 한 곳마다 처리할 일이 0.42시간 생긴다고 놓았습니다.'); return d;
}

/* 아래 하나가 멈추면 어디까지 멈추는가 */
export function depend(el) {
  const N = [['앱', 0, .5, []], ['문서 열기', 1, .2, [0]], ['화면 그리기', 1, .5, [0]], ['로그인', 1, .8, [0]], ['XML 읽기', 2, .12, [1]], ['글꼴', 2, .38, [1, 2]], ['그림', 2, .62, [2]], ['보안 연결', 2, .88, [3]], ['압축 풀기', 3, .2, [4, 6]], ['글자 폭 세기', 3, .5, [5]], ['난수 만들기', 3, .8, [7]], ['문자열 다루기', 4, .5, [4, 5, 8, 9, 7]]];
  let bad = 11, t0 = 0; const d = demo(el, { title: '아래 하나가 멈추면 어디까지 멈추는가', note: '블록을 누르면 그 블록이 멈춥니다. 영향을 받는 것들이 위로 번져 갑니다. 이름은 설명을 위한 예입니다.', h: w => w < 560 ? 420 : 440, draw, step: dt => { if (t0 < 3) { t0 += dt; return true; } return false; } }); if (d.cover) t0 = 3;
  const when = () => { const T = Array(N.length).fill(Infinity); T[bad] = 0; const go = [bad]; while (go.length) { const i = go.shift(); for (const u of N[i][3]) if (T[u] === Infinity) { T[u] = T[i] + .45; go.push(u); } } return T; }; let P = [];
  tapd(d, (x, y) => { const i = P.findIndex(p => x >= p[0] && x <= p[0] + p[2] && y >= p[1] && y <= p[1] + p[3]); if (i >= 0) { bad = i; t0 = 0; d.redraw(); } });
  function draw(g, w, h) {
    const T = when(), sm = w < 560, bw = sm ? Math.min(92, w * .235) : 150, bh = 46, gy = (h - 40 - bh) / 4; P = N.map(([, r, x]) => [clamp(x * w, bw / 2 + 8, w - bw / 2 - 8) - bw / 2, 20 + r * gy, bw, bh]);
    N.forEach(([, , , U], i) => U.forEach(u => { const on = T[i] < t0 && T[u] < Infinity, A = [P[i][0] + bw / 2, P[i][1]], B = [P[u][0] + bw / 2, P[u][1] + bh]; path(g, [A, B], { c: on ? C.red : '#a9c4dc', w: on ? 3 : 2 }); }));
    let k = 0; N.forEach(([s], i) => { const on = T[i] <= t0, q = clamp((t0 - T[i]) * 5), sh = on && q < 1 ? Math.sin(q * 18) * 4 * (1 - q) : 0; if (on) k++; g.save(); g.shadowColor = '#06205a22'; g.shadowBlur = 10; g.shadowOffsetY = 3; box(g, P[i][0] + sh, P[i][1], bw, bh, 12, on ? i === bad ? C.ink : C.red : '#fff'); g.restore(); txt(g, s, P[i][0] + bw / 2 + sh, P[i][1] + bh / 2 + 1, { size: sm ? 13.5 : 16, w: 700, a: 'center', c: on ? '#fff' : C.ink, max: bw - 10 }); });
    const tot = T.filter(x => x < Infinity).length; d.say(`<b>${N[bad][0]}</b> 하나가 멈추면 전체 ${N.length}개 가운데 ${tot}개가 함께 멈춥니다. ${N[bad][1] >= 3 ? '아래에 있을수록 이름은 덜 알려져 있지만 영향은 큽니다.' : '위에 있는 것이 멈추면 영향이 비교적 좁습니다.'}`);
  }
  return d;
}
const tapd = (d, f) => { d.canvas.style.cursor = 'pointer'; d.on(d.canvas, 'click', e => { const b = d.canvas.getBoundingClientRect(); f((e.clientX - b.left) * d.w / b.width, (e.clientY - b.top) * d.h / b.height); }); };

/* 추천과 기록의 순환 */
export function feed(el) {
  const T = ['재즈', '록', '클래식', '힙합', '포크', '국악', '전자음악', '팝'], HUE = ['#1b64ff', '#38a6ff', '#0e9a8a', '#7db8f5', '#1d9a63', '#5b8def', '#8ad4ff', '#2b7fd0']; let W, R, n, acc, last; const reset = () => { W = T.map((_, i) => 1 + (i * 37 % 11) / 60); R = rng(11); n = 0; acc = 0; last = -1; };
  const d = demo(el, { title: '추천을 따라 듣는 동안의 관심', note: '추천이 고른 곡을 들을 때마다 그 기록이 다음 추천에 쓰입니다.', play: true, h: w => w < 560 ? 330 : 360, draw, step: dt => { if (!d.playing || n >= 300) return false; acc += dt; while (acc > .06) { acc -= .06; pick(); } return true; } }), s = d.range('기록을 따르는 정도', 0, 100, 85, '%', 5, () => reset()); d.button('처음부터 다시', reset);
  const prob = () => { const k = s.v / 100, a = W.map(x => x ** (1 + k * 1.1)), m = a.reduce((x, y) => x + y, 0); return a.map(x => (1 - k) / T.length + k * x / m); }; function pick() { const p = prob(); let r = R(), i = 0; while (i < 7 && (r -= p[i]) > 0) i++; W[i] += .35; last = i; n++; } reset(); if (d.cover) for (let i = 0; i < 140; i++) pick();
  function draw(g, w, h) {
    const p = prob(), cx = w / 2, cy = h / 2 + 4, r0 = 34, Rm = Math.min(w * .5 - 88, h / 2 - 42), at = i => i / T.length * TAU - TAU / 4, len = q => r0 + (Rm - r0) * Math.sqrt(q); for (const q of [.125, .5, 1]) dot(g, cx, cy, len(q), null, '#d5e6f4', 1.3);
    T.forEach((s, i) => { const a = at(i), r = len(p[i]), e = TAU / T.length / 2 - .035; g.beginPath(); g.arc(cx, cy, r, a - e, a + e); g.arc(cx, cy, r0, a + e, a - e, true); g.closePath(); g.fillStyle = i === last && d.playing ? C.ink : HUE[i]; g.fill(); const lx = cx + Math.cos(a) * (Rm + 24), ly = cy + Math.sin(a) * (Rm + 18); txt(g, s, lx, ly, { size: w < 560 ? 13.5 : 15, w: 700, a: Math.abs(Math.cos(a)) < .2 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right' }); }); txt(g, num(n), cx, cy - 6, { size: 19, w: 800, a: 'center' }); txt(g, '곡', cx, cy + 13, { size: 12, w: 600, a: 'center', c: C.mute });
    const ord = [...p].sort((a, b) => b - a), live = p.filter(x => x > .02).length; d.out({ '가장 많이 나오는 장르': T[p.indexOf(ord[0])] + ' ' + num(ord[0] * 100) + '%', '아직 만날 수 있는 장르': [live + '개', live < 5 ? 'bad' : ''] });
  }
  d.say('바깥으로 길수록 다음에 추천될 가능성이 높습니다. 처음에는 거의 같았던 관심이 기록을 따라 한쪽으로 쏠리는 과정을 단순하게 나타낸 모형입니다.'); return d;
}

/* 사람 수와 관계의 수 */
export function lines(el) {
  const d = demo(el, { title: '사람이 늘 때 관계는 얼마나 늘어날까', note: '점은 사람, 선은 서로 맞추어야 하는 관계입니다.', h: w => clamp(w * .5, 300, 400), draw }), s = d.range('사람 수', 2, 24, d.cover ? 9 : 2, '명', 1);
  function draw(g, w, h) { const n = s.v, r = h / 2 - 34, P = Array.from({ length: n }, (_, i) => [w / 2 + Math.cos(i / n * TAU - TAU / 4) * r, h / 2 + Math.sin(i / n * TAU - TAU / 4) * r]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) path(g, [P[i], P[j]], { c: `rgba(27,100,255,${clamp(1.6 / Math.sqrt(n), .16, .9)})`, w: n < 8 ? 3 : 1.4 }); P.forEach((p, i) => dot(g, ...p, n > 14 ? 9 : 13, i < 2 ? C.ink : C.blue, '#fff', 3)); const m = n * (n - 1) / 2; d.out({ 관계: num(m) + '개', '한 사람이 맞추어야 할 상대': n - 1 + '명' }); d.say(n === 2 ? '두 사람 사이에는 관계가 하나뿐입니다.' : `사람은 ${n / 2 % 1 ? (n / 2).toFixed(1) : n / 2}배로 늘었고 관계는 ${m}배로 늘었습니다.`); }
  return d;
}
