// chart.js: 공개된 통계를 보여 주는 막대그림. 막대를 가리키면 값이 보입니다. 수치는 charts.js에 출처와 함께 있습니다.
import { CHART } from './charts.js';
import { demo, C, clamp, ease, num, txt, box, path } from './kit.js';
export function chart(el, id) {
  const o = CHART[id]; if (!o) throw Error('도표가 없습니다: ' + id); const S = o.series, X = o.x, n = X.length, HUE = [C.blue, '#c98500', '#0e9a8a'], dp = o.dp || 0, val = v => num(v, dp) + (o.unit || ''); let hot = -1, B = [];
  const wide = o.side, max = o.max || Math.max(...S.flatMap(s => s.v)) * 1.16;
  const d = demo(el, { title: o.title, note: o.note, once: 1.1, label: o.title + '. ' + X.map((x, i) => x + ' ' + S.map(s => (S.length > 1 ? s.n + ' ' : '') + val(s.v[i])).join(', ')).join('. '), h: w => wide ? n * (S.length * 26 + 30) + 36 + (S.length > 1 ? 30 : 0) : clamp(w * .5, 270, 380), draw });
  const src = d.add('p', 'dm-src', `자료: ${o.src}`); void src; if (o.say) d.say(o.say);
  d.add('details', 'dm-tab', `<summary>표로 보기</summary><table><tr><th></th>${S.map(s => `<th>${s.n}</th>`).join('')}</tr>${X.map((x, i) => `<tr><td>${x}</td>${S.map(s => `<td>${val(s.v[i])}</td>`).join('')}</tr>`).join('')}</table>`)
  const at = e => { const r = d.canvas.getBoundingClientRect(), x = (e.clientX - r.left) * d.w / r.width, y = (e.clientY - r.top) * d.h / r.height, k = B.findIndex(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]); if (k !== hot) { hot = k; d.redraw(); } };
  d.on(d.canvas, 'pointermove', at); d.on(d.canvas, 'pointerdown', at); d.on(d.canvas, 'pointerleave', () => { hot = -1; d.redraw(); });
  function draw(g, w, h, t) {
    const k = i => ease((t - i * .06) / .7), sm = w < 520; B = []; let top = 20;
    if (S.length > 1) { let x = 20; S.forEach((s, i) => { box(g, x, 14, 12, 12, 3, HUE[i]); x += 18 + txt(g, s.n, x + 18, 21, { size: 14, w: 600, c: C.mute }) + 18; }); top = 48; }
    if (wide) { const L = 20, W = w - 40; X.forEach((x, i) => { const y = top + i * (S.length * 26 + 30); txt(g, x, L, y + 8, { size: sm ? 14 : 15, w: 600 }); S.forEach((s, j) => { const m = W - (sm ? 74 : 90), bw = Math.max(3, m * s.v[i] / max * k(i)), yy = y + 21 + j * 26; box(g, L, yy, m, 18, 4, '#e3f0fa'); g.beginPath(); g.roundRect(L, yy, bw, 18, [0, 4, 4, 0]); g.fillStyle = hot >= 0 && hot !== i * S.length + j ? HUE[j] + '88' : HUE[j]; g.fill(); txt(g, val(s.v[i]), L + m + 10, yy + 10, { size: 15, w: 800 }); B.push([L, yy - 4, W, 26]); }); }); return; }
    const fold = s => { g.font = `600 ${sm ? 13 : 15}px "Pretendard Subset"`; if (g.measureText(s).width <= (w - 40) / n - 8 || !s.includes(' ')) return [s]; let k = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && Math.abs(i - s.length / 2) < Math.abs(k - s.length / 2)) k = i; return [s.slice(0, k), s.slice(k + 1)]; }, FX = X.map(fold), two = FX.some(f => f.length > 1);
    const L = 20, bot = h - (two ? 58 : 40), H = bot - top - 22, gw = (w - 40) / n, bw = Math.min(64, (gw - (sm ? 10 : 22)) / S.length - 2); path(g, [[L, bot], [w - L, bot]], { c: '#9dbbd4', w: 1.5 });
    X.forEach((x, i) => { const cx = L + gw * (i + .5), x0 = cx - (bw + 2) * S.length / 2 + 1; FX[i].forEach((s, k) => txt(g, s, cx, bot + 20 + k * 18, { size: sm ? 13 : 15, w: 600, a: 'center', c: C.mute, max: gw - 4 })); S.forEach((s, j) => { const bh = H * s.v[i] / max * k(i), xx = x0 + j * (bw + 2); g.beginPath(); g.roundRect(xx, bot - bh, bw, bh, [4, 4, 0, 0]); g.fillStyle = hot >= 0 && hot !== i * S.length + j ? HUE[j] + '88' : HUE[j]; g.fill(); B.push([xx - 2, top, bw + 4, bot - top]); if ((S.length * n <= 9 || hot === i * S.length + j)) txt(g, val(s.v[i]), xx + bw / 2, bot - bh - 13, { size: sm && S.length * n > 5 ? 12 : 15, w: 800, a: 'center' }); }); });
  }
  return d;
}
