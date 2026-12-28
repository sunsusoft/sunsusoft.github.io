// make.js: 출력하는 부품의 힘과 모양
import { demo, C, clamp, mix, TAU, num, txt, path, dot, box, tag, dim, arrow } from './kit.js';

/* 한쪽만 고정된 막대의 처짐 */
export function beam(el) {
  const d = demo(el, { title: '폭과 두께, 길이를 바꿔 보기', note: 'PLA로 만든 막대 끝에 1kg을 매달았을 때의 처짐입니다. 그림의 처짐은 실제보다 크게 그렸습니다.', h: w => w < 560 ? 320 : 360, draw }), b = d.range('폭', 5, 30, 20, 'mm', 1), t = d.range('두께', 3, 30, d.cover ? 8 : 5, 'mm', 1), L = d.range('길이', 40, 160, 100, 'mm', 5), E = 3000, F = 9.81;
  function draw(g, w, h) {
    const I = b.v * t.v ** 3 / 12, y = F * L.v ** 3 / (3 * E * I), sm = w < 560, sc = Math.min((w * (sm ? .74 : .52)) / 160, 3), x0 = sm ? 34 : 60, y0 = sm ? 74 : 100, len = L.v * sc, th = Math.max(5, t.v * sc * .9), sag = clamp(y * sc * 1.6, 0, h - y0 - (sm ? 130 : 130)); box(g, 0, 0, x0, h, 0, '#c3d6e6'); for (let i = -h; i < h; i += 14) path(g, [[0, i + x0], [x0, i]], { c: '#a9c4dc', w: 1.5 });
    const top = [], bot = [], N = 40; for (let i = 0; i <= N; i++) { const s = i / N, q = sag * (3 * s * s - s * s * s) / 2, m = sag * (3 * s - 1.5 * s * s) / len, a = Math.atan(m); top.push([x0 + len * s + Math.sin(a) * th / 2, y0 + q - Math.cos(a) * th / 2]); bot.push([x0 + len * s - Math.sin(a) * th / 2, y0 + q + Math.cos(a) * th / 2]); } path(g, [[x0, y0], [x0 + len, y0]], { c: '#9dbbd4', w: 1.5, dash: [5, 6] }); path(g, [...top, ...bot.reverse()], { fill: C.blue, close: true, c: '#0f4fd8', w: 1.5 }); const ex = x0 + len, ey = y0 + sag; path(g, [[ex - 6, ey + th / 2], [ex - 6, ey + th / 2 + 26]], { c: C.ink, w: 2 }); box(g, ex - 28, ey + th / 2 + 26, 44, 34, 7, C.ink); txt(g, '1kg', ex - 6, ey + th / 2 + 44, { size: 14, w: 800, a: 'center', c: '#fff' });
    const k = sm ? 2.1 : 4.6, cx = sm ? w - 52 : w - 130, cy = sm ? h - 56 : h / 2 + 4; box(g, cx - 15 * k - 12, cy - 15 * k - 28, 30 * k + 24, 30 * k + 40, 16, '#ffffffdd', '#d5e6f4'); txt(g, '단면', cx, cy - 15 * k - 12, { size: 13, w: 600, a: 'center', c: C.mute }); box(g, cx - b.v * k / 2, cy - t.v * k / 2, b.v * k, t.v * k, 2, '#cfe4ff', C.blue, 2); path(g, [[cx - b.v * k / 2, cy], [cx + b.v * k / 2, cy]], { c: '#1b64ff88', w: 1.2, dash: [4, 4] });
    const I0 = 20 * 125 / 12, r = I / I0 / (L.v / 100) ** 3; d.out({ 처짐: [num(y, y < 10 ? 2 : 1) + 'mm', y > 10 ? 'bad' : ''], '쓰는 재료': num(b.v * t.v * L.v * 1.24 / 1000, 1) + 'g' }); d.say(`폭 20mm, 두께 5mm, 길이 100mm인 막대와 비교하면 ${Math.abs(r - 1) < .005 ? '같은 정도로 단단합니다.' : r >= 1 ? num(r, r < 10 ? 1 : 0) + '배 단단합니다.' : num(1 / r, 1) + '배 더 처집니다.'} ${y > 20 ? '처짐이 너무 커서 식의 가정이 맞지 않는 범위입니다. 참고만 하세요.' : '속이 꽉 찬 막대, 탄성 계수 3,000MPa로 계산했습니다.'}`);
  }
  return d;
}

/* 층의 방향과 힘 */
export function layerstr(el) {
  const d = demo(el, { title: '같은 고리를 세우거나 눕혀서 출력하기', note: '가는 선은 쌓인 층입니다. 힘의 방향을 바꾸며 어디가 갈라지는지 보세요.', h: w => w < 560 ? 330 : 350, draw }), o = d.pick('놓는 방향', ['눕혀서 출력', '세워서 출력'], d.cover ? 1 : 0), F = d.range('당기는 힘', 0, 60, d.cover ? 34 : 20, 'kg', 1);
  function draw(g, w, h) {
    const up = o.v === 1, lim = up ? 24 : 50, brk = F.v > lim, k = F.v / 60, cx = w * .5, cy = 140, L = 118, W = 40, gap = brk ? 14 + (F.v - lim) * .5 : 0, stretch = brk ? 0 : k * 5; const half = s => { g.save(); g.beginPath(); const x = cx + s * (gap / 2 + stretch / 2); if (s < 0) { g.moveTo(x, cy - W / 2); g.lineTo(x - L + 54.6, cy - W / 2); g.arc(x - L + 20, cy, 40, -.5236, .5236, true); g.lineTo(x, cy + W / 2); } else { g.moveTo(x, cy + W / 2); g.lineTo(x + L - 54.6, cy + W / 2); g.arc(x + L - 20, cy, 40, Math.PI - .5236, Math.PI + .5236, true); g.lineTo(x, cy - W / 2); } if (!up && brk) { for (let i = 0; i <= 8; i++) g.lineTo(x + (i % 2 ? 5 : -5), cy + (s < 0 ? W / 2 - i * W / 8 : -W / 2 + i * W / 8)); } g.closePath(); g.moveTo(x + s * (L - 20) + 19, cy); g.arc(x + s * (L - 20), cy, 19, 0, TAU, true); g.fillStyle = C.blue; g.fill('evenodd'); g.clip('evenodd'); g.strokeStyle = '#ffffff66'; g.lineWidth = 1.2; if (up) for (let i = -L - 60; i < L + 60; i += 6) { g.beginPath(); g.moveTo(cx + i + s * gap / 2, cy - 60); g.lineTo(cx + i + s * gap / 2, cy + 60); g.stroke(); } else for (let r = 23; r < 60; r += 5) { g.beginPath(); g.arc(x + s * (L - 20), cy, r, 0, TAU); g.stroke(); } if (!up) for (let y = -W / 2 + 4; y < W / 2; y += 6) { g.beginPath(); g.moveTo(cx - L, cy + y); g.lineTo(cx + L, cy + y); g.stroke(); } g.restore(); }; half(-1); half(1);
    for (const s of [-1, 1]) { const x = cx + s * (L + 30 + gap / 2); arrow(g, [x, cy], [x + s * (14 + k * 40), cy], C.red, 4, 10); } txt(g, brk ? '갈라졌습니다' : '버티고 있습니다', cx, cy - 66, { size: 17, w: 800, a: 'center', c: brk ? C.red : C.ink });
    const X = 20, V = w - 40, y = h - 44; txt(g, '견딜 수 있는 힘', X, y - 26, { size: 14, w: 600 }); box(g, X, y - 10, V, 20, 5, '#e3f0fa'); box(g, X, y - 10, V * lim / 60, 20, 5, '#bcd6ff'); box(g, X, y - 10, V * Math.min(1, F.v / 60), 20, 5, brk ? C.red : C.blue); path(g, [[X + V * lim / 60, y - 16], [X + V * lim / 60, y + 16]], { c: C.ink, w: 2.5 }); txt(g, `약 ${lim}kg`, X + V * lim / 60, y + 28, { size: 13, w: 700, a: 'center' });
    d.say(up ? '층과 층이 맞붙은 면을 그대로 당깁니다. 층 사이의 접착력만으로 버티기 때문에 훨씬 일찍, 매끈하게 갈라집니다.' : '녹은 실이 힘의 방향으로 이어져 있습니다. 실 자체가 끊어져야 부러지므로 더 큰 힘을 견딥니다.');
  }
  return d;
}

/* 끼워 맞춤 */
export function fit(el) {
  const d = demo(el, { title: '축과 구멍의 틈', note: '지름 10mm 축을 끼울 구멍입니다. 틈은 크게 그렸습니다.', h: w => w < 560 ? 330 : 320, draw }), c = d.range('설계한 틈', -.2, .6, .2, 'mm', .05), e = d.range('프린터의 오차', 0, .3, .1, 'mm', .05);
  function draw(g, w, h) {
    const real = c.v - e.v, sm = w < 560, x = sm ? w * .5 : w * .28, y = 140, R = 74, r = R + real / 2 * 90; box(g, x - 118, y - 118, 236, 236, 26, '#cfe2f5'); dot(g, x, y, Math.max(20, r), '#eff7fd'); g.save(); g.globalAlpha = real < 0 ? .92 : 1; dot(g, x, y, R, C.blue); g.restore(); if (real < 0) { g.beginPath(); g.arc(x, y, (R + r) / 2, 0, TAU); g.strokeStyle = C.red; g.lineWidth = Math.max(2, R - r); g.stroke(); } txt(g, '축 10mm', x, y, { size: 17, w: 800, a: 'center', c: '#fff' });
    const S = [[-.3, 0, '들어가지 않음', C.red], [0, .1, '세게 눌러야 들어감', '#c98500'], [.1, .25, '딱 맞게 끼워짐', C.blue], [.25, .45, '부드럽게 움직임', '#0e9a8a'], [.45, .7, '헐거움', '#8aa3bd']], k = S.findIndex(s => real < s[1] - 1e-9), q = S[k < 0 ? 4 : k]; if (!sm) { S.forEach((s, i) => { const yy = 40 + i * 48, on = s === q; box(g, w * .56, yy - 18, w * .4, 38, 12, on ? s[3] : '#fff', on ? s[3] : '#d5e6f4'); txt(g, s[2], w * .56 + 18, yy + 2, { size: 16, w: 700, c: on ? '#fff' : C.ink }); }); } else { box(g, 20, h - 56, w - 40, 40, 12, q[3]); txt(g, q[2], w / 2, h - 35, { size: 16, w: 700, a: 'center', c: '#fff' }); }
    d.out({ '실제로 남는 틈': [`${num(real, 2)}mm`, real < 0 ? 'bad' : ''], '구멍의 설계 지름': `${num(10 + c.v, 2)}mm`, '출력된 구멍의 지름': `${num(10 + real, 2)}mm` }); d.say(`녹은 재료가 안쪽으로 퍼지기 때문에 출력한 구멍은 대개 설계보다 작아집니다. 설계에서 ${num(c.v, 2)}mm를 띄웠지만 ${num(e.v, 2)}mm가 줄어 ${real < 0 ? '축보다 구멍이 작아졌습니다.' : `${num(real, 2)}mm가 남습니다.`}`);
  }
  return d;
}

/* 속 채움 */
export function infill(el) {
  const d = demo(el, { title: '속을 채우는 비율', note: '한 변이 40mm인 상자를 자른 모습입니다. 무게는 PLA, 벽 두께는 1.2mm로 계산했습니다.', h: w => w < 560 ? 360 : 320, draw }), p = d.range('채우는 비율', 0, 100, d.cover ? 24 : 15, '%', 5), s = d.pick('무늬', ['격자', '벌집', '물결'], d.cover ? 1 : 0);
  function draw(g, w, h) {
    const sm = w < 560, S = sm ? 220 : 270, x = sm ? (w - S) / 2 : w * .08, y = 20, t = S * .03; g.save(); box(g, x, y, S, S, 6, C.blue); box(g, x + t, y + t, S - 2 * t, S - 2 * t, 2, '#eaf4fd'); g.beginPath(); g.rect(x + t, y + t, S - 2 * t, S - 2 * t); g.clip(); const f = p.v / 100, lw = 2.7; if (f >= 1) box(g, x, y, S, S, 0, C.blue); else if (f > 0) { g.strokeStyle = C.blue; g.lineWidth = lw; g.lineJoin = 'round'; if (s.v === 0) { const q = 2 * lw / f * .93; for (let i = -S; i < S * 2; i += q * 1.0) { path(g, [[x + i, y], [x + i + S, y + S]], { c: C.blue, w: lw }); path(g, [[x + i + S, y], [x + i, y + S]], { c: C.blue, w: lw }); } } else if (s.v === 1) { const a = lw * 1.16 / f; for (let i = -1; i < S / a / 1.5 + 1; i++) for (let j = -1; j < S / a / 1.7 + 1; j++) { const cx = x + i * a * 1.5, cy = y + (j + (i % 2 ? .5 : 0)) * a * Math.sqrt(3), P = []; for (let k = 0; k < 6; k++) P.push([cx + Math.cos(k * TAU / 6) * a, cy + Math.sin(k * TAU / 6) * a]); path(g, P, { c: C.blue, w: lw, close: true }); } } else { const q = lw * 1.25 / f; for (let i = -1; i < S / q + 2; i++) { const P = []; for (let k = 0; k <= 60; k++) P.push([x + k / 60 * S, y + i * q + Math.sin(k / 60 * S / q * 1.6 + i * Math.PI) * q * .42]); path(g, P, { c: C.blue, w: lw }); } } } g.restore();
    const wall = 1 - (37.6 / 40) ** 3, m = 64 * 1.24 * (wall + (1 - wall) * f), st = .34 + .66 * f ** 1.35, X = sm ? 20 : w * .08 + S + 40, V = w - X - 20, row = (n, v, s, i, c) => { const yy = sm ? 262 + i * 46 : 60 + i * 74; txt(g, n, X, yy, { size: 14.5, w: 600 }); txt(g, s, X + V, yy, { size: 15, w: 800, a: 'right' }); box(g, X, yy + 13, V, 14, 5, '#e3f0fa'); box(g, X, yy + 13, V * v, 14, 5, c); }; row('무게와 출력 시간', m / 79.4, `${num(m, 0)}g`, 0, '#c98500'); row('누르는 힘에 버티는 정도', st, `${num(st * 100)}%`, 1, C.blue); if (!sm) txt(g, '모두 채웠을 때를 100%로 본 어림값입니다.', X, 60 + 2 * 74, { size: 13.5, w: 500, c: C.mute, max: V });
    d.say(f === 0 ? '속이 비어 있습니다. 윗면이 처질 수 있어 장식용이 아니면 쓰기 어렵습니다.' : f <= .2 ? '대부분의 물건에 충분한 범위입니다. 윗면을 받쳐 주면서 재료를 적게 씁니다.' : f <= .5 ? '힘을 받는 부품에 쓰는 범위입니다. 같은 재료라면 속보다 벽을 두껍게 하는 편이 더 효과적일 때가 많습니다.' : '여기부터는 재료가 늘어나는 만큼 단단해지지 않습니다. 오래 걸리고 식으면서 휘기도 쉽습니다.');
  }
  return d;
}
