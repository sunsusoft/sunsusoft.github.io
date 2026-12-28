// plan.js: 도면에 대한 그림. 치수의 단위는 mm입니다
import { demo, tap, C, TAU, clamp, num, txt, path, dot, box, tag, dim, handle, ease } from './kit.js';

/* 방 두 개짜리 평면도 (8,400 x 5,400) */
const HOUSE = { w: 8400, h: 5400, wall: 200, box: [[0, 0, 8400, 200], [0, 5200, 8400, 5400], [0, 0, 200, 5400], [8200, 0, 8400, 5400], [4700, 200, 4850, 2100], [4700, 3000, 4850, 5200], [4850, 2900, 5400, 3050], [6300, 2900, 8200, 3050]], door: [[4775, 2100, 900, Math.PI / 2, Math.PI], [5400, 2975, 900, 0, Math.PI / 2], [1500, 5300, 900, 0, -Math.PI / 2]], win: [[1400, 0, 3400, 200], [5700, 0, 7500, 200], [0, 1500, 200, 3300]], corner: [[200, 200], [4700, 200], [4700, 2100], [4850, 2100], [4850, 200], [8200, 200], [8200, 2900], [6300, 2900], [5400, 2900], [4850, 2900], [4850, 3050], [5400, 3050], [6300, 3050], [8200, 3050], [8200, 5200], [4850, 5200], [4700, 5200], [4700, 3000], [200, 5200], [0, 0], [8400, 0], [8400, 5400], [0, 5400]] };
function house(g, X, k, { ink = C.ink, thin = '#5f86ad' } = {}) {
  for (const [a, b, c, e] of HOUSE.box) { const p = X([a, b]); g.fillStyle = ink; g.fillRect(p[0], p[1], (c - a) * k, (e - b) * k); }
  for (const [a, b, c, e] of HOUSE.win) { const p = X([a, b]), w = (c - a) * k, h = (e - b) * k; g.fillStyle = '#fff'; g.fillRect(p[0], p[1], w, h); g.strokeStyle = thin; g.lineWidth = 1.2; g.strokeRect(p[0], p[1], w, h); path(g, w > h ? [[p[0], p[1] + h / 2], [p[0] + w, p[1] + h / 2]] : [[p[0] + w / 2, p[1]], [p[0] + w / 2, p[1] + h]], { c: thin, w: 1.2 }); }
  for (const [x, y, r, a, b] of HOUSE.door) { const p = X([x, y]); if (y === 5300) { g.fillStyle = '#fff'; g.fillRect(p[0], p[1] - 101 * k, r * k, 202 * k); } g.beginPath(); g.arc(p[0], p[1], r * k, Math.min(a, b), Math.max(a, b)); g.strokeStyle = thin; g.lineWidth = 1.2; g.stroke(); path(g, [p, [p[0] + Math.cos(b) * r * k, p[1] + Math.sin(b) * r * k]], { c: thin, w: 2.4 }); }
}
const fit = (w, h, W, H, m = 26) => { const k = Math.min((w - m * 2) / W, (h - m * 2) / H), x = (w - W * k) / 2, y = (h - H * k) / 2; return { k, X: p => [x + p[0] * k, y + p[1] * k], U: (a, b) => [(a - x) / k, (b - y) / k] }; };
const snapTo = (p, r) => { let m = r, q = null; for (const c of HOUSE.corner) { const l = Math.hypot(c[0] - p[0], c[1] - p[1]); if (l < m) { m = l; q = c; } } return q; };

/* 두 점 사이의 거리 */
export function measure(el) {
  const P = [[200, 200], [4700, 200]]; let v = fit(800, 450, HOUSE.w, HOUSE.h);
  const d = demo(el, { title: '도면 위에서 거리 재기', note: '파란 점 두 개를 끌어 보세요. 벽 모서리 가까이에서는 점이 모서리에 붙습니다.', h: w => clamp(w * .62, 260, 470), draw }), snap = d.toggle('모서리에 맞추기', true);
  d.drag({ pts: () => P.map(v.X), r: 36, move: (i, x, y) => { const p = v.U(x, y).map((q, k) => clamp(q, 0, k ? HOUSE.h : HOUSE.w)); P[i] = snap.v && snapTo(p, 26 / v.k) || p; } });
  function draw(g, w, h) {
    v = fit(w, h, HOUSE.w, HOUSE.h, w < 500 ? 22 : 34); house(g, v.X, v.k); const [a, b] = P.map(v.X), l = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]); path(g, [a, b], { c: C.blue, w: 3 }); P.forEach((p, i) => { const q = v.X(p); if (snapTo(p, 1)) { g.strokeStyle = C.green; g.lineWidth = 2.5; g.strokeRect(q[0] - 15, q[1] - 15, 30, 30); } handle(g, ...q, d.focus?.(i)); }); tag(g, num(l) + 'mm', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (Math.abs(a[1] - b[1]) < 40 ? 30 : 0), { bg: C.blue, size: 15 });
    if (!d.cover) d.out({ '거리': num(l) + 'mm', '가로 차이': num(Math.abs(P[0][0] - P[1][0])) + 'mm', '세로 차이': num(Math.abs(P[0][1] - P[1][1])) + 'mm' });
  }
  return d;
}

/* 손가락 정확도 시험 */
export function snap(el) {
  const Q = [[4700, 2100], [6300, 3050], [200, 200], [8200, 2900], [4850, 5200]], rec = [[], []]; let v = fit(800, 450, HOUSE.w, HOUSE.h), n = 0, cur = null, last = null, big = document.createElement('canvas');
  const d = demo(el, { title: '벽 모서리 다섯 곳 찍어 보기', note: '노란 표시가 가리키는 모서리를 누르세요. 먼저 그냥 눌러 보고, 다음에는 돋보기와 스냅을 켜 보세요.', h: w => clamp(w * .62, 270, 470), draw });
  const mode = d.pick('방법', ['그냥 누르기', '돋보기와 스냅'], 0, () => { n = 0; last = cur = null; rec[mode.v] = []; });
  d.button('다시 하기', () => { n = 0; last = cur = null; rec[mode.v] = []; });
  const at = (x, y) => { const p = v.U(x, y); return mode.v && snapTo(p, 26 / v.k) || p; };
  tap(d, { hold: true, down: (x, y) => { if (n < 5) cur = [x, y]; }, move: (x, y, live) => { if (live && cur) cur = [x, y]; }, up: (x, y) => { if (!cur) return; const p = at(x, y), t = Q[n]; last = { p, t, e: Math.hypot(p[0] - t[0], p[1] - t[1]) }; rec[mode.v].push(last.e); n++; cur = null; } });
  const avg = a => a.length ? num(a.reduce((s, x) => s + x, 0) / a.length) + 'mm' : '기록 없음';
  function draw(g, w, h) {
    v = fit(w, h, HOUSE.w, HOUSE.h, w < 500 ? 22 : 34); if (d.cover) { cur = [w * .553, h * .56]; } house(g, v.X, v.k);
    if (n < 5) { const p = v.X(Q[n]); dot(g, ...p, 24, '#f2a71b33', C.gold, 3); }
    if (last && !cur) { const a = v.X(last.p), b = v.X(last.t); path(g, [a, b], { c: C.red, w: 2 }); dot(g, ...a, 5, C.red); tag(g, `오차 ${num(last.e)}mm`, a[0], a[1] + (a[1] > h - 60 ? -26 : 28), { bg: last.e > 1 ? C.red : C.green }); }
    if (n >= 5) tag(g, '다섯 곳을 모두 눌렀습니다', w / 2, h / 2, { bg: C.ink, size: 15 });
    if (cur && (mode.v || d.cover)) { // 손가락 위쪽에 3배로 확대한 도면
      const R = Math.min(70, w * .19), cx = clamp(cur[0], R + 6, w - R - 6), cy = cur[1] - R - 46 < 6 ? cur[1] + R + 46 : cur[1] - R - 46, p = d.cover ? snapTo(v.U(...cur), 1e4) : at(...cur), s = v.X(p); g.save(); g.shadowColor = '#06205a66'; g.shadowBlur = 18; dot(g, cx, cy, R, '#fff'); g.restore(); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.fillStyle = '#f6fbff'; g.fillRect(cx - R, cy - R, R * 2, R * 2); const m = 3, f = d.cover ? s : cur, X = q => { const a = v.X(q); return [cx + (a[0] - f[0]) * m, cy + (a[1] - f[1]) * m]; }; house(g, X, v.k * m); const e = X(p); if (snapTo(p, 1)) { g.strokeStyle = C.green; g.lineWidth = 3; g.strokeRect(e[0] - 11, e[1] - 11, 22, 22); } g.restore(); path(g, [[cx - 12, cy], [cx + 12, cy]], { c: C.red, w: 1.5 }); path(g, [[cx, cy - 12], [cx, cy + 12]], { c: C.red, w: 1.5 }); dot(g, cx, cy, R, null, C.ink, 4); if (d.cover) dot(g, cur[0], cur[1], 26, '#1b64ff33', C.blue, 2);
    } else if (cur) dot(g, ...cur, 26, '#1b64ff22', '#1b64ff66', 2);
    if (!d.cover) d.out({ '남은 모서리': Math.max(0, 5 - n) + '곳', '그냥 누르기 평균 오차': [avg(rec[0]), rec[0].length ? 'bad' : ''], '돋보기와 스냅 평균 오차': avg(rec[1]) });
  }
  return d;
}

/* 꼭짓점으로 면적 구하기 */
export function area(el) {
  let P = [[1, 1], [8, 1], [8, 3.6], [5.4, 3.6], [5.4, 6], [1, 6]], v = fit(800, 450, 10, 7);
  const d = demo(el, { title: '꼭짓점을 옮기며 면적 보기', note: '점을 끌면 0.1m 단위로 움직입니다.', h: w => clamp(w * .62, 270, 470), draw }), how = d.toggle('계산 과정 보기', false);
  d.button('꼭짓점 더하기', () => { let m = 0, k = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > m) { m = l; k = i; } }); if (P.length < 12) { const a = P[k], b = P[(k + 1) % P.length]; P.splice(k + 1, 0, [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)]); } });
  d.button('빼기', () => { if (P.length > 3) P.pop(); }); d.drag({ pts: () => P.map(v.X), move: (i, x, y) => { P[i] = v.U(x, y).map((q, k) => Math.round(clamp(q, 0, k ? 7 : 10) * 10) / 10); } });
  function draw(g, w, h) {
    v = fit(w, h, 10, 7, 22); const { X } = v; for (let i = 0; i <= 10; i++) path(g, [X([i, 0]), X([i, 7])], { c: '#d5e7f5', w: 1 }); for (let i = 0; i <= 7; i++) path(g, [X([0, i]), X([10, i])], { c: '#d5e7f5', w: 1 });
    const S = P.map((p, i) => { const q = P[(i + 1) % P.length]; return p[0] * q[1] - q[0] * p[1]; }), A = Math.abs(S.reduce((a, b) => a + b, 0)) / 2, sign = Math.sign(S.reduce((a, b) => a + b, 0)) || 1, per = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
    if (how.v || d.cover) { P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = S[i] * sign >= 0 ? '#1b64ff26' : '#e2483d33'; path(g, [X([0, 0]), X(p), X(q)], { fill: c, close: true, c: S[i] * sign >= 0 ? '#1b64ff55' : '#e2483d77', w: 1 }); }); dot(g, ...X([0, 0]), 6, C.ink); }
    path(g, P.map(X), { fill: how.v || d.cover ? null : '#bfe3fc', c: C.ink, w: 3, close: true }); P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = X(p), b = X(q), l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l * v.k > 54 && !how.v && !d.cover) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; box(g, m[0] - 23, m[1] - 11, 46, 22, 11, '#fff'); txt(g, l.toFixed(1) + 'm', m[0], m[1] + .5, { size: 13, a: 'center' }); } }); P.forEach((p, i) => { handle(g, ...X(p), d.focus?.(i)); });
    if (d.cover) return; d.out({ '면적': A.toFixed(2) + 'm²', '평': (A * 121 / 400).toFixed(2) + '평', '둘레': per.toFixed(1) + 'm', '꼭짓점': P.length + '개' });
    d.say(how.v ? `원점(왼쪽 위 검은 점)에서 각 변까지 만든 삼각형입니다. 파란 삼각형을 더하고 붉은 삼각형을 뺍니다.<br>(${S.map(x => (x * sign).toFixed(1)).join(', ')})을 모두 더하면 ${(A * 2).toFixed(2)}, 반으로 나누면 ${A.toFixed(2)}m²입니다.` : '');
  }
  return d;
}

/* 축척과 용지 */
export function scale(el) {
  const SZ = [['A4', 297, 210], ['A3', 420, 297], ['A1', 841, 594]];
  const d = demo(el, { title: '종이 위의 크기와 실제 크기', note: '같은 집(8.4m × 5.4m)을 용지와 축척을 바꿔 가며 놓아 봅니다.', h: w => clamp(w * .6, 270, 450), draw }), paper = d.pick('용지', SZ.map(s => s[0]), 1), S = d.range('축척', 0, 6, d.cover ? 1 : 2, v => '1:' + [20, 30, 50, 100, 200, 300, 500][v]), shrink = d.toggle('A4에 맞춰 줄여서 인쇄', false);
  function draw(g, w, h) {
    const [name, pw, ph] = SZ[paper.v], s = [20, 30, 50, 100, 200, 300, 500][S.v], f = shrink.v ? 297 / pw : 1, real = s / f, k = Math.min((w - 30) / pw, (h - 30) / ph) * (shrink.v ? Math.max(.5, f) : 1), x = (w - pw * k) / 2, y = (h - ph * k) / 2; if (shrink.v && paper.v) box(g, (w - pw * k / Math.max(.5, f)) / 2, (h - ph * k / Math.max(.5, f)) / 2, pw * k / Math.max(.5, f), ph * k / Math.max(.5, f), 4, null, '#9db4c9', 1.5);
    g.save(); g.shadowColor = '#06205a33'; g.shadowBlur = 16; g.shadowOffsetY = 5; box(g, x, y, pw * k, ph * k, 3, '#fff'); g.restore(); g.save(); g.beginPath(); g.rect(x, y, pw * k, ph * k); g.clip(); const m = k / s, hw = HOUSE.w * m, hh = HOUSE.h * m, ox = x + pw * k / 2 - hw / 2, oy = y + ph * k * .47 - hh / 2; house(g, p => [ox + p[0] * m, oy + p[1] * m], m);
    const over = HOUSE.w / s > pw - 10 || HOUSE.h / s > ph - 20, bar = s <= 50 ? 1000 : s <= 200 ? 5000 : 10000, bl = bar * m, bx = x + 14 * k + 8, by = y + ph * k - 12 * k - 6; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : C.blue; g.fillRect(bx + bl * i / 4, by, bl / 4, 6); } g.strokeStyle = C.blue; g.lineWidth = 1; g.strokeRect(bx, by, bl, 6); txt(g, bar / 1000 + 'm', bx + bl + 8, by + 3, { size: 13, c: C.blue }); g.restore();
    tag(g, `${shrink.v && paper.v ? name + '를 A4로 축소' : name}, 실제 축척 1:${num(real, real % 1 > .01 ? 1 : 0)}`, w / 2, 20, { bg: shrink.v && paper.v ? C.red : C.ink }); if (over) tag(g, '용지보다 큽니다', w / 2, h / 2, { bg: C.red }); if (d.cover) return;
    d.out({ '문 폭 900mm는 종이에서': (900 / real).toFixed(1) + 'mm', '종이의 1cm는 실제로': real * 10 >= 1000 ? (real / 100).toFixed(2) + 'm' : num(real * 10) + 'mm', [`1:${s}로 읽었을 때 900mm 문`]: shrink.v && paper.v ? [num(900 * f) + 'mm로 읽힘', 'bad'] : '900mm로 읽힘' });
  }
  return d;
}

/* 선 글꼴(SHX 방식). 자모의 획을 좌표로 적어 두고 조합합니다 */
const J = { ㄱ: ['00 10 11'], ㄴ: ['00 01 11'], ㄷ: ['10 00 01 11'], ㄹ: ['00 10 1h 0h 01 11'], ㅁ: ['00 10 11 01 00'], ㅂ: ['00 01 11 10', '0h 1h'], ㅅ: ['h0 hq 01', 'hq 11'], ㅇ: ['o'], ㅈ: ['00 10', 'h0 hq 01', 'hq 11'], ㅊ: ['d0 e0', '0c 1c', 'hc hh 01', 'hh 11'], ㅋ: ['00 10 11', '0h 1h'], ㅌ: ['10 00 01 11', '0h 1h'], ㅍ: ['00 10', '01 11', 'd0 d1', 'e0 e1'], ㅎ: ['d0 e0', '0c 1c', 'p'] }, V = { 0: 0, 1: 1, h: .5, q: .3, d: .3, e: .7, c: .24 };
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'], DBL = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ' };
const ring = (x, y, w, h) => Array.from({ length: 25 }, (_, i) => [x + w / 2 + Math.cos(i * TAU / 24 - Math.PI / 2) * w / 2, y + h / 2 + Math.sin(i * TAU / 24 - Math.PI / 2) * h / 2]);
const cons = (s, x, y, w, h) => { s = DBL[s] || s; if (s.length > 1) return [...s].flatMap((c, i) => cons(c, x + i * w * .54, y, w * .46, h)); return J[s].map(k => k === 'o' ? ring(x + w * .04, y + h * .02, w * .92, h * .96) : k === 'p' ? ring(x + w * .16, y + h * .4, w * .68, h * .6) : k.split(' ').map(p => [x + V[p[0]] * w, y + V[p[1]] * h])); };
// 세로 모음: [줄기 수, 방향, 짧은 획 수]. 가로 모음: [방향, 짧은 획 수]
const VERT = { ㅏ: [1, 1, 1], ㅐ: [2, 1, 1], ㅑ: [1, 1, 2], ㅒ: [2, 1, 2], ㅓ: [1, -1, 1], ㅔ: [2, -1, 1], ㅕ: [1, -1, 2], ㅖ: [2, -1, 2], ㅣ: [1, 0, 0] }, HORZ = { ㅗ: [-1, 1], ㅛ: [-1, 2], ㅜ: [1, 1], ㅠ: [1, 2], ㅡ: [0, 0] }, BOTH = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };
function vowel(v, x, y, w, h) {
  if (VERT[v]) { const [n, s, k] = VERT[v], a = n === 2 ? x + w * .42 : x + w * (s < 0 ? .8 : .42), b = x + w * .92, o = [[[a, y], [a, y + h]]]; if (n === 2) o.push([[b, y], [b, y + h]]); for (let i = 0; i < k; i++) { const q = y + h * (k === 1 ? .5 : i ? .64 : .36); o.push(s > 0 ? [[a, q], [n === 2 ? b : x + w, q]] : [[x - w * .06, q], [a, q]]); } return o; }
  const [s, k] = HORZ[v], q = y + h * (s < 0 ? .86 : s > 0 ? .2 : .5), o = [[[x, q], [x + w, q]]]; for (let i = 0; i < k; i++) { const a = x + w * (k === 1 ? .5 : i ? .67 : .33); o.push(s < 0 ? [[a, y], [a, q]] : [[a, q], [a, y + h]]); } return o;
}
function hangul(ch) {
  const n = ch.charCodeAt(0) - 0xac00, c = CHO[n / 588 | 0], v = JUNG[(n % 588) / 28 | 0], f = JONG[n % 28], H = f ? .56 : .94, y0 = .03, o = [];
  if (VERT[v]) { o.push(...cons(c, .04, y0 + .06, .48, H * (f ? .8 : .82)), ...vowel(v, .62, y0, .34, H)); } else if (HORZ[v]) { const k = H * .5; o.push(...cons(c, .2, y0, .6, k), ...vowel(v, .02, y0 + k + H * .06, .96, H * .4)); } else { const [a, b] = BOTH[v]; const k = H * .46; o.push(...cons(c, .06, y0 + .02, .42, k), ...vowel(a, .0, y0 + k + H * .1, .6, H * .4), ...vowel(b, .68, y0, .28, H)); }
  if (f) { const g = f.length > 1 && !DBL[f] ? [...f] : [f], w = g.length > 1 ? .33 : .64; g.forEach((s, i) => o.push(...cons(s, .16 + i * .37, .68, w, .29))); } return o;
}
const L = { 0: '10 30 41 45 36 16 05 01 10', 1: '11 20 26', 2: '01 10 30 41 42 06 46', 3: '00 40 22 32 43 45 36 16 05', 4: '36 30 04 44', 5: '40 00 03 32 43 45 36 16 05', 6: '40 20 02 05 16 36 45 44 33 13 04', 7: '00 40 16', 8: '13 02 01 10 30 41 42 33 13 04 05 16 36 45 44 33', 9: '42 33 13 02 01 10 30 41 44 26 06', A: '06 20 46,14 34', B: '00 06 36 45 44 33 03,33 42 41 30 00', C: '41 30 10 01 05 16 36 45', D: '00 06 26 44 42 20 00', E: '40 00 06 46,03 33', F: '40 00 06,03 33', G: '41 30 10 01 05 16 36 45 43 23', H: '00 06,40 46,03 43', I: '20 26', J: '30 35 26 16 05', K: '00 06,40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '10 30 41 45 36 16 05 01 10', P: '06 00 30 41 42 33 03', Q: '10 30 41 45 36 16 05 01 10,34 46', R: '06 00 30 41 42 33 03,23 46', S: '41 30 10 01 02 13 33 44 45 36 16 05', T: '00 40,20 26', U: '00 05 16 36 45 40', V: '00 26 40', W: '00 16 23 36 40', X: '00 46,40 06', Y: '00 23 40,23 26', Z: '00 40 06 46', '-': '13 33', '.': '26 26', ':': '22 22,25 25', '/': '40 06', '?': '01 10 30 41 42 23 24,26 26', '=': '12 32,14 34', '+': '13 33,22 24' };
export const strokes = ch => ch >= '가' && ch <= '힣' ? hangul(ch) : (L[ch.toUpperCase()] || '').split(',').filter(Boolean).map(s => s.split(' ').map(p => [.18 + p[0] * .155, .06 + p[1] * .145]));
export function shx(el) {
  let s = '거실 32.4'; const d = demo(el, { title: '좌표로 그리는 글자', note: '글자를 입력하면 획의 좌표를 이어 선으로 그립니다.', once: 2.3, h: w => clamp(w * .42, 230, 340), draw });
  d.input('글자', s, v => { s = v.slice(0, 10); d.again(); }).maxLength = 10; const W = d.range('선 굵기', 1, 14, 5, 'px'), nodes = d.toggle('좌표 보기', true), miss = d.toggle('한글 빅폰트가 없을 때', false);
  function draw(g, w, h) {
    const T = [...(s || ' ')], step = T.map(c => c >= '가' && c <= '힣' ? 1.02 : c === ' ' ? .45 : .74), span = step.reduce((a, b) => a + b, 0), sz = Math.min((w - 40) / span, h * .66), from = step.map((_, i) => step.slice(0, i).reduce((a, b) => a + b, 0)), x0 = (w - sz * span) / 2, y0 = (h - sz) / 2, all = []; T.forEach((c, i) => { const k = miss.v && c >= '가' && c <= '힣' ? '?' : c; strokes(k).forEach(q => all.push([q.map(p => [x0 + (from[i] + (c >= '가' && c <= '힣' ? p[0] : (p[0] - .14) * .92) * .95) * sz, y0 + p[1] * sz]), k === '?' && c !== '?'])); });
    path(g, [[20, y0 + sz * .98], [w - 20, y0 + sz * .98]], { c: '#c9dff0', w: 1, dash: [4, 6] }); const len = q => q.reduce((a, p, i) => i ? a + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : .01, 0), tot = all.reduce((a, [q]) => a + len(q), 0) || 1; let left = tot * clamp(d.time / 2.2), n = 0;
    for (const [q, bad] of all) { const l = len(q), f = clamp(left / l); left -= l; let r = l * f; const p = [q[0]]; for (let i = 1; i < q.length && r > 0; i++) { const a = q[i - 1], b = q[i], m = Math.hypot(b[0] - a[0], b[1] - a[1]); if (m <= r) p.push(b); else p.push([a[0] + (b[0] - a[0]) * r / m, a[1] + (b[1] - a[1]) * r / m]); r -= m; } if (f > 0) path(g, p, { c: bad ? C.red : C.ink, w: W.v }); n += q.length; if (nodes.v && f === 1) q.forEach(e => dot(g, e[0], e[1], Math.min(q.length > 20 ? 1.6 : 3.4, sz * .035), C.gold, q.length > 20 ? null : '#fff', 1)); if (left < 0) break; }
    if (!d.cover) d.out({ '획': all.length + '개', '좌표': all.reduce((a, [q]) => a + q.length, 0) + '개', '표시': miss.v && /[가-힣]/.test(s) ? ['한글이 물음표로 바뀜', 'bad'] : '정상' });
  }
  return d;
}
