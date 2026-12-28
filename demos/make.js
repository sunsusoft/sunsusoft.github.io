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
