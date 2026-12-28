// play.js: 작은 규칙이 만드는 움직임
import { demo, tap, C, clamp, mix, TAU, num, txt, path, dot, box } from './kit.js';
import { rng } from './crowd.js';

/* 콘웨이의 생명 게임 */
export function life(el) {
  let W = 0, H = 0, A, B, gen = 0, acc = 0, paint = 1; const S = { '글라이더': ['.#.', '..#', '###'], '글라이더 총': ['........................#...........', '......................#.#...........', '............##......##............##', '...........#...#....##............##', '##........#.....#...##..............', '##........#...#.##....#.#...........', '..........#.....#.......#...........', '...........#...#....................', '............##......................'], '다섯 칸': ['.##', '##.', '.#.'] };
  const d = demo(el, { title: '생명 게임', note: '칸을 누르거나 문질러 직접 놓을 수 있습니다. 멈추고 놓은 다음 다시 움직여 보세요.', play: true, tone: 'night', h: w => w < 560 ? 340 : 400, resize: (w, h) => { const c = w < 560 ? 9 : d.cover ? 13 : 12; W = Math.floor(w / c); H = Math.floor(h / c); put(d.cover ? '글라이더 총' : '다섯 칸'); if (d.cover) for (let i = 0; i < 96; i++) next(); }, draw, step: dt => { if (!d.playing || d.cover) return false; acc += dt; if (acc > 1 / s.v) { acc = 0; next(); } return true; } }), s = d.range('빠르기', 1, 30, 10, '번/초', 1);
  const put = name => { A = new Uint8Array(W * H); B = new Uint8Array(W * H); gen = 0; const P = S[name], big = P[0].length > 20 && W < 40, ox = name === '글라이더' ? 2 : Math.max(1, Math.floor((W - P[0].length) / 2)), oy = name === '글라이더' ? 2 : name === '글라이더 총' ? 3 : Math.floor(H / 2); void big; P.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') A[(oy + y) % H * W + (ox + x) % W] = 1; })); };
  const next = () => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) n += A[(y + j + H) % H * W + (x + i + W) % W]; const k = y * W + x; B[k] = n === 3 || (n === 2 && A[k]) ? Math.min(250, A[k] ? 1 : 1) : 0; } [A, B] = [B, A]; gen++; };
  for (const n of Object.keys(S)) d.button(n, () => { put(n); }); d.button('아무렇게나', () => { put('글라이더'); const R = rng(Date.now() | 0); A.forEach((_, i) => { A[i] = R() < .28 ? 1 : 0; }); }); d.button('한 단계만', () => { d.playing = false; d.show?.(); next(); });
  const at = (x, y) => clamp(Math.floor(y / (d.h / H)), 0, H - 1) * W + clamp(Math.floor(x / (d.w / W)), 0, W - 1); tap(d, { hold: true, down: (x, y) => { const k = at(x, y); paint = A[k] ? 0 : 1; A[k] = paint; }, move: (x, y, live) => { if (live) A[at(x, y)] = paint; } });
  function draw(g, w, h) { if (!A) return; const c = w / W, e = h / H; g.fillStyle = '#0d2857'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!A[y * W + x]) g.fillRect(x * c + .5, y * e + .5, c - 1, e - 1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (A[y * W + x]) box(g, x * c + .5, y * e + .5, c - 1, e - 1, c * .28, B[y * W + x] || !gen ? '#8ad4ff' : '#38a6ff'); let n = 0; for (const v of A) n += v; d.out({ 단계: num(gen), '살아 있는 칸': num(n) }); }
  return d;
}
