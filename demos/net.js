// net.js: 원격 접속에 대한 그림
import { demo, C, TAU, clamp, mix, num, txt, path, dot, box, tag, MONO } from './kit.js';

/* 입력이 먼저 보이는 터미널 */
export function echo(el) {
  let log = [], now = 0, timer = 0; const LINE = 'git status';
  const d = demo(el, { title: '두 터미널에 동시에 입력해 보기', note: '왕복 시간을 늘린 뒤 입력란에 글자를 쳐 보세요. 위는 서버의 답을 기다리고, 아래는 먼저 보여 준 뒤 확인합니다.', tone: 'night', h: () => 330, draw, step: dt => { if (d.cover) return false; now += dt * 1000; return log.some(k => now - k.t < R.v + 60); } });
  const type = v => { const keep = log.slice(0, Math.min(log.length, v.length)); log = [...v].map((c, i) => keep[i]?.c === c ? keep[i] : { c, t: now }); d.redraw(); };
  const inp = d.input('여기에 입력하세요', '', v => { clearInterval(timer); type(v); }); inp.maxLength = 26; inp.placeholder = LINE;
  const R = d.range('왕복 시간', 0, 1200, 500, 'ms', 20); d.button('자동으로 입력', () => { clearInterval(timer); let i = 0; inp.value = ''; type(''); timer = setInterval(() => { if (d.dead || i >= LINE.length) return clearInterval(timer); inp.value = LINE.slice(0, ++i); type(inp.value); }, 130); }, true); d.button('지우기', () => { clearInterval(timer); inp.value = ''; type(''); });
  if (d.cover) { log = [...'git status'].map((c, i) => ({ c, t: i * 110 })); now = 1130; R.v = 700; }
  function draw(g, w, h) {
    const sm = w < 560, fs = sm ? 15 : 19, line = (y, name, fast) => { box(g, 18, y, w - 36, 92, 16, '#0b2450'); txt(g, name, 36, y + 24, { size: 14, c: '#9fc3ea' }); g.font = `600 ${fs}px ${MONO}`; const cw = g.measureText('m').width; let x = 36; g.fillStyle = '#58e0a5'; txt(g, '$', x, y + 60, { size: fs, c: '#58e0a5', mono: true }); x += cw * 2; for (const k of log) { const done = now - k.t >= R.v; if (!fast && !done) break; txt(g, k.c, x, y + 60, { size: fs, c: '#fff', mono: true }); const z = /[ㄱ-힣]/.test(k.c) ? cw * 1.7 : cw; if (fast && !done) path(g, [[x, y + 73], [x + z - 1, y + 73]], { c: '#8ad4ff', w: 2 }); x += z; } box(g, x + 1, y + 48, cw * .9, 23, 2, '#8ad4ff'); };
    line(18, '서버의 답을 기다리는 방식', false); line(220, '먼저 보여 주고 확인하는 방식', true); const y = 165; path(g, [[86, y], [w - 86, y]], { c: '#2b5590', w: 2, dash: [3, 7] }); txt(g, '휴대폰', 32, y, { size: 14, c: '#cfe4ff' }); txt(g, '서버', w - 32, y, { size: 14, c: '#cfe4ff', a: 'right' }); for (const k of log) { const p = (now - k.t) / Math.max(1, R.v); if (p < 0 || p > 1) continue; const out = p < .5, u = out ? p * 2 : 2 - p * 2, x = mix(92, w - 80, u); dot(g, x, y + (out ? -11 : 11), 10, out ? C.blue : '#1d9a63'); txt(g, k.c === ' ' ? '' : k.c, x, y + (out ? -11 : 11), { size: 12, c: '#fff', a: 'center', mono: true }); }
    if (!d.cover) { const wait = log.filter(k => now - k.t < R.v).length; d.out({ '첫 글자가 보일 때까지': [R.v + 'ms', R.v > 200 ? 'bad' : ''], '먼저 보여 줄 때': '바로', '확인을 기다리는 글자': wait + '개' }); }
  }
  return d;
}

/* 서버 키의 지문 */
const art = b => { const W = 17, H = 9, F = new Uint8Array(W * H), way = [[8, 4]]; let x = 8, y = 4; for (const v of b) for (let i = 0; i < 4; i++) { const q = v >> i * 2; x = clamp(x + (q & 1 ? 1 : -1), 0, W - 1); y = clamp(y + (q & 2 ? 1 : -1), 0, H - 1); F[y * W + x] = Math.min(14, F[y * W + x] + 1); way.push([x, y]); } return { F, way }; };
export function finger(el) {
  let A, B, SA = 'server-key-7F3A', SB = 'server-key-7F3B'; const d = demo(el, { title: '한 글자만 다른 두 개의 키', note: '키를 고쳐 보세요. 그림은 SHA-256 값의 비트를 따라 말을 움직여 그린 자취입니다.', once: 2.4, h: w => w < 560 ? 236 : clamp(w * .42, 300, 380), draw });
  const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), run = async () => { [A, B] = await Promise.all([hash(SA), hash(SB)]); d.again(); };
  d.input('저장해 둔 키', SA, v => { SA = v; run(); }); d.input('지금 받은 키', SB, v => { SB = v; run(); }); d.ready = run().catch(() => {});
  function draw(g, w, h, t) {
    if (!A) return; const sm = w < 560, cw = (w - (sm ? 34 : 70)) / 2 / 17, ch = Math.min(cw * 1.5, (h - 96) / 9), same = A.every((v, i) => v === B[i]), n = clamp(t * 60, 1, 129) | 0;
    [[A, '저장해 둔 키'], [B, '지금 받은 키']].forEach(([v, name], j) => { const x0 = (sm ? 12 : 24) + j * (cw * 17 + (sm ? 10 : 22)), y0 = 44, { way } = art(v), F = new Uint8Array(153), W = way.slice(0, n); W.forEach(([x, y], i) => { if (i) F[y * 17 + x]++; }); txt(g, name, x0 + 2, 22, { size: 15, c: j && !same ? C.red : C.ink }); box(g, x0, y0, cw * 17, ch * 9, 12, '#fff', '#b4cfe6', 1.5); const col = j && !same ? [226, 72, 61] : [27, 100, 255]; F.forEach((c, i) => { if (c) { g.fillStyle = `rgba(${col},${clamp(.16 + c * .17)})`; g.beginPath(); g.roundRect(x0 + i % 17 * cw + 1, y0 + (i / 17 | 0) * ch + 1, cw - 2, ch - 2, 4); g.fill(); } }); const P = W.slice(-26).map(([x, y]) => [x0 + (x + .5) * cw, y0 + (y + .5) * ch]); if (n < 129) path(g, P, { c: `rgba(${col},.8)`, w: 2.5 }); dot(g, x0 + 8.5 * cw, y0 + 4.5 * ch, 6, '#fff', C.ink, 3); const e = P.at(-1); dot(g, e[0], e[1], 6, C.gold, C.ink, 2.5);
      const s = [...v].map(q => q.toString(16).padStart(2, '0')), o = j ? A : B, per = sm ? 6 : 12; for (let i = 0; i < per; i++) txt(g, s[i], x0 + 4 + i * cw * 17 / per, y0 + ch * 9 + 22, { size: sm ? 12 : 14, mono: true, c: j && v[i] !== o[i] ? C.red : C.mute }); });
    if (!d.cover) { let q = 0; A.forEach((v, i) => { let x = v ^ B[i]; while (x) { q += x & 1; x >>= 1; } }); d.out({ '달라진 비트': [`256개 중 ${q}개`, q ? 'bad' : ''], '판단': same ? '같은 서버입니다' : ['저장한 키와 다릅니다. 접속을 멈춰야 합니다', 'bad'] }); }
  }
  return d;
}
