// ai.js: 언어 모델과 확률에 대한 그림
import { demo, C, clamp, mix, ease, num, txt, path, dot, box, tag } from './kit.js';
import { rng } from './crowd.js';

/* 다음 조각 고르기 */
export function tokens(el) {
  const START = '오늘 아침 숲에는', NEXT = { [START]: [['안개가', 4.1], ['비가', 3.6], ['새가', 3.1], ['햇살이', 2.9], ['사람이', 1.6], ['기차가', -.4]], 안개가: [['짙게', 3.9], ['내려앉아', 3.4], ['걷히고', 2.8], ['노래하고', -.6]], 비가: [['내리고', 4.4], ['그치고', 3.4], ['조용히', 2.7], ['걸어서', -.8]], 새가: [['울고', 4], ['날아와', 3.3], ['조용히', 2.2], ['끓고', -1]], 햇살이: [['비치고', 4.2], ['조용히', 2.9], ['가득해서', 2.8], ['짖고', -1]], 사람이: [['걷고', 3.6], ['없어서', 3.3], ['조용히', 2.6], ['녹고', -.9]], 기차가: [['지나가고', 3.5], ['멈춰', 3], ['피어나고', .2]] }, END = [['있었습니다.', 4], ['좋았습니다.', 2.6], ['오래 걸었습니다.', 2.2], ['끝났습니다.', .8]];
  const R = rng(Date.now() | 0); let L = [], roll = 0, sel = -1; const cand = () => L.length === 0 ? NEXT[START] : L.length === 1 ? NEXT[L[0]] : L.length === 2 ? END : null, d = demo(el, { title: '다음 말을 고르는 과정', note: '막대는 다음에 올 확률입니다. 온도를 바꾸고 한 조각씩 이어 보세요.', h: () => 332, draw, step: dt => { if (sel < 0) return false; roll += dt; if (roll > .55) { L.push(cand()[sel][0]); sel = -1; roll = 0; } return true; } }), s = d.range('온도', .1, 3, 1, '', .1), P = () => { const c = cand(); if (!c) return []; const a = c.map(x => Math.exp((x[1] - c[0][1]) / s.v)), m = a.reduce((x, y) => x + y, 0); return a.map(x => x / m); };
  const go = () => { if (sel >= 0) return; if (!cand()) { L = []; return; } const p = P(); let r = R(), i = 0; while (i < p.length - 1 && (r -= p[i]) > 0) i++; sel = i; roll = 0; }; d.button('다음 말 고르기', go, true); d.button('처음부터', () => { L = []; sel = -1; }); if (d.cover) L = ['안개가'];
  function draw(g, w) {
    const sm = w < 560, z = sm ? 18 : 23; let x = 20; x += txt(g, START + ' ', x, 34, { size: z, w: 800 }); L.forEach((q, i) => { g.font = `800 ${z}px "Pretendard Subset"`; const m = g.measureText(q + ' ').width; if (x + m > w - 14 && i === 2) { x = 20; txt(g, q, x, 34 + z * 1.4, { size: z, w: 800, c: C.blue }); x += m; } else x += txt(g, q + ' ', x, 34, { size: z, w: 800, c: C.blue }); }); const c = cand(); if (!c) { tag(g, '문장이 끝났습니다. 처음부터 다시 만들면 다른 문장이 나올 수 있습니다.', w / 2, 190, { bg: C.ink, size: sm ? 11 : 15 }); d.say(' '); return; } box(g, x + 2, 34 - z * .6, 3, z * 1.2, 1, C.blue);
    const p = P(), y0 = 92, H = 38, lw = sm ? 78 : 120, m = w - lw - 100; c.forEach(([q], i) => { const y = y0 + i * H, hot = i === sel; txt(g, q, 20, y + 13, { size: sm ? 15 : 17, w: 700, c: hot ? C.blue : C.ink }); box(g, 20 + lw, y + 2, m, 22, 5, '#e3f0fa'); g.beginPath(); g.roundRect(20 + lw, y + 2, Math.max(2, m * p[i]), 22, [0, 5, 5, 0]); g.fillStyle = hot ? C.ink : C.blue; g.fill(); txt(g, num(p[i] * 100, p[i] < .1 ? 1 : 0) + '%', w - 20, y + 14, { size: 15, w: 800, a: 'right' }); });
    d.say(s.v <= .4 ? '온도가 낮으면 1등이 확률을 거의 다 가져갑니다. 여러 번 만들어도 비슷한 문장이 나옵니다.' : s.v >= 2 ? '온도가 높으면 어울리지 않는 말도 뽑힐 수 있습니다. 한 번 뽑히면 다음 말은 거기에 맞추어 이어집니다.' : '점수가 높은 말이 자주 뽑히지만 언제나 뽑히지는 않습니다. 그래서 같은 질문에도 다른 대답이 나옵니다.');
  }
  return d;
}
