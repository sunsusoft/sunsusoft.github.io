// codec.js: 글자와 사진이 파일이 되는 과정
import { demo, tap, C, clamp, num, txt, path, dot, box } from './kit.js';
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* 자주 나오는 글자에 짧은 부호 */
export function huffman(el) {
  let s = '간장공장공장장은강공장장이고된장공장공장장은공공장장이다', L = [], old = 0, now = 0;
  const d = demo(el, { title: '자주 나오는 글자에 짧은 번호를 주기', note: '글을 바꾸면 번호도 다시 정해집니다. 모든 계산은 이 화면 안에서 합니다.', h: w => 34 + Math.ceil(Math.min(12, L.length || 12) / (w < 560 ? 1 : 2)) * 34 + 12, draw });
  d.input('줄일 글', s, v => { s = v.slice(0, 120); make(); d.size(); }, 2);
  function make() {
    const M = new Map(); for (const c of s) M.set(c, (M.get(c) || 0) + 1); let q = [...M].map(([c, n], i) => ({ c, n, i })); if (q.length === 1) q[0].k = '0'; const all = q.slice(); while (q.length > 1) { q.sort((a, b) => a.n - b.n || a.i - b.i); const [a, b] = q.splice(0, 2); q.push({ n: a.n + b.n, i: a.i + 1000, a, b }); }
    const go = (x, k) => { if (x.a) { go(x.a, k + '1'); go(x.b, k + '0'); } else x.k = x.k || k; }; if (q[0]) go(q[0], ''); L = all.sort((a, b) => b.n - a.n || a.k.length - b.k.length); const t = [...s].length; old = t * 16; now = L.reduce((x, y) => x + y.n * y.k.length, 0);
    d.out({ '한 글자에 16비트씩': num(old) + '비트', '번호를 바꾼 뒤': num(now) + '비트', '줄어든 정도': old ? num((1 - now / old) * 100) + '%' : '0%' }); d.say(L.length ? `가장 많이 나온 '${esc(L[0].c === ' ' ? '빈칸' : L[0].c)}'는 ${L[0].k.length}비트, 드물게 나온 '${esc(L.at(-1).c === ' ' ? '빈칸' : L.at(-1).c)}'는 ${L.at(-1).k.length}비트입니다. 어떤 번호도 다른 번호의 앞부분과 같지 않아서, 띄어 쓰지 않아도 어디에서 끊을지 압니다. 번호표도 함께 보내야 하니 실제로는 조금 덜 줄어듭니다.` : '글을 적어 보세요.');
  }
  make(); d.size();
  function draw(g, w) { const two = w >= 560, W = two ? w / 2 : w, mx = Math.max(1, ...L.map(x => x.n)); L.slice(0, 12).forEach((x, i) => { const c = two ? i % 2 : 0, r = two ? i >> 1 : i, X = c * W + 20, y = 30 + r * 34; txt(g, x.c === ' ' ? '빈칸' : x.c, X, y, { size: x.c === ' ' ? 13 : 19, w: 800 }); const bw = W * .3; box(g, X + 34, y - 8, bw, 16, 4, '#e3f0fa'); box(g, X + 34, y - 8, bw * x.n / mx, 16, 4, C.blue); txt(g, x.n + '번', X + 44 + bw, y, { size: 13, c: C.mute }); [...x.k].forEach((b, j) => { box(g, X + 88 + bw + j * 17, y - 10, 15, 20, 4, b === '1' ? C.ink : '#cfe4f7'); txt(g, b, X + 95.5 + bw + j * 17, y + 1, { size: 13, w: 700, a: 'center', c: b === '1' ? '#fff' : C.ink }); }); }); }
  return d;
}

/* 무엇이 바뀌었는지 */
export function diff(el) {
  let a = '회의는 1월 12일 화요일 오후 3시에 2층 회의실에서 합니다. 자료는 미리 읽어 오세요.', b = '회의는 1월 13일 수요일 오후 3시에 4층 큰 회의실에서 합니다. 자료는 읽어 오세요.', by = null;
  const d = demo(el, { title: '두 글에서 달라진 곳 찾기', note: '아래의 글을 고치면 바로 다시 비교합니다.' }), out = d.add('div', 'dm-card'); by = d.pick('나누는 단위', ['낱말로', '글자로'], 0, () => run()); d.input('처음 글', a, v => { a = v.slice(0, 400); run(); }, 2); d.input('고친 글', b, v => { b = v.slice(0, 400); run(); }, 2);
  function run() {
    const cut = s => by.v ? [...s] : s.match(/\s+|\S+/g) || [], A = cut(a), B = cut(b), n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    let i = 0, j = 0, R = [], del = 0, add = 0; const put = (k, s) => { const l = R.at(-1); if (l && l[0] === k) l[1] += s; else R.push([k, s]); }; while (i < n || j < m) { if (i < n && j < m && A[i] === B[j]) { put(0, A[i]); i++; j++; } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) { put(1, A[i++]); del++; } else { put(2, B[j++]); add++; } }
    out.innerHTML = `<p style="font-size:18px;line-height:2;margin:0;word-break:keep-all;overflow-wrap:anywhere">${R.map(([k, s]) => k === 0 ? esc(s) : k === 1 ? `<del style="background:#fde3e1;color:#a3261d;border-radius:5px;padding:2px 4px">${esc(s)}</del>` : `<ins style="background:#d6f2e4;color:#0b6b43;border-radius:5px;padding:2px 4px;text-decoration:none;font-weight:700">${esc(s)}</ins>`).join('')}</p>`;
    const same = T[0]?.[0] || 0, u = by.v ? '글자' : '조각'; d.out({ '그대로인 것': num(same) + u, '사라진 것': num(del) + u, '새로 생긴 것': num(add) + u }); d.say(by.v ? '글자마다 비교하면 우연히 같은 글자까지 짝지어져 오히려 읽기 어려워지기도 합니다.' : '두 글에 같은 순서로 남아 있는 것을 가장 길게 찾고, 나머지를 바뀐 것으로 봅니다. 낱말 사이의 빈칸도 하나로 셉니다.');
  }
  run(); return d;
}

/* 한글이 깨지는 모습 */
let KR = null; const krTable = () => { if (KR) return KR; KR = new Map(); const t = new TextDecoder('euc-kr'); for (let a = 0xa1; a <= 0xfe; a++) for (let b = 0xa1; b <= 0xfe; b++) { const c = t.decode(new Uint8Array([a, b])); if (c.length === 1 && c !== '\ufffd' && !KR.has(c)) KR.set(c, [a, b]); } return KR; };
export function mojibake(el) {
  let s = '안녕하세요. 순수한 물'; const d = demo(el, { title: '저장한 방식과 다르게 열면', note: '브라우저의 실제 변환 기능을 씁니다. 글을 바꾸어 보세요.' }), out = d.add('div', 'dm-card'), P = ['UTF-8', 'EUC-KR'], w = d.pick('저장한 방식', P.map(x => x + '로 저장'), 0, () => run()), r = d.pick('여는 방식', [...P, '서유럽'].map(x => x + '로 열기'), 1, () => run()); d.input('저장할 글', s, v => { s = v.slice(0, 60); run(); });
  function run() {
    const B = w.v ? [...s].flatMap(c => c.charCodeAt(0) < 128 ? [c.charCodeAt(0)] : krTable().get(c) || [63]) : [...new TextEncoder().encode(s)], t = new TextDecoder(['utf-8', 'euc-kr', 'windows-1252'][r.v]).decode(new Uint8Array(B)), good = w.v === r.v, lost = t.includes('\ufffd');
    out.innerHTML = `<p style="margin:0 0 6px;font-size:14px;color:${C.mute}">파일 속의 숫자</p><p style="margin:0 0 20px;font:600 14px/1.9 ui-monospace,Menlo,Consolas,monospace;word-break:break-all;color:${C.ink}">${B.slice(0, 48).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}${B.length > 48 ? ' ...' : ''}</p><p style="margin:0 0 6px;font-size:14px;color:${C.mute}">화면에 보이는 글</p><p style="margin:0;font-size:25px;font-weight:700;line-height:1.5;word-break:break-all;color:${good ? C.ink : '#c4362b'}">${esc(t) || '&nbsp;'}</p>`;
    d.say(good ? '저장한 방식 그대로 열면 원래의 글이 나옵니다. 파일 속의 숫자는 어느 경우에도 달라지지 않습니다.' : lost ? '읽을 수 없는 자리는 물음표 모양으로 바뀝니다. 이 상태로 저장하면 원래의 숫자가 사라져 되돌릴 수 없습니다.' : '숫자는 그대로인데 다른 표로 읽어서 엉뚱한 글자가 되었습니다. 저장하지 않았다면 여는 방식만 바꾸면 돌아옵니다.');
  }
  run(); return d;
}

/* 사진을 저장할 때 버리는 것 */
const LQ = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99], CQ = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, ...Array(32).fill(99)];
const CS = Array.from({ length: 64 }, (_, i) => Math.cos((2 * (i & 7) + 1) * (i >> 3) * Math.PI / 16) * ((i >> 3) ? .5 : Math.SQRT1_2 * .5));
export function jpeg(el) {
  const W = 240, H = 160, src = document.createElement('canvas'), dst = document.createElement('canvas'), z = document.createElement('canvas'); src.width = dst.width = W; src.height = dst.height = H; z.width = z.height = 8; let I = null, key = -1, kept = 0, blk = null, at = [20, 7];
  const d = demo(el, { title: '품질을 낮추면 사라지는 것', note: '사진 저장 방식의 계산을 그대로 했습니다. 사진을 눌러 한 칸을 확대할 수 있습니다.', h: w => w < 560 ? Math.round((w - 32) * H / W) + 200 : Math.round((w * .6 - 24) * H / W) + 32, draw }), q = d.range('품질', 2, 95, 12, '', 1);
  const im = new Image(); im.onload = () => { const g = src.getContext('2d'), k = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) * .35, im.width * k, im.height * k); I = g.getImageData(0, 0, W, H).data; key = -1; d.redraw(); d.done?.(); }; d.ready = new Promise(r => { d.done = r; }); im.src = 'img/deep/still.webp';
  function pack() {
    const s = q.v < 50 ? 5000 / q.v : 200 - 2 * q.v, T = [LQ, CQ].map(t => t.map(v => clamp(Math.floor((v * s + 50) / 100), 1, 255))), out = dst.getContext('2d').createImageData(W, H), o = out.data, P = [0, 1, 2].map(() => new Float32Array(W * H)), t = new Float32Array(64), u = new Float32Array(64); kept = 0;
    for (let i = 0; i < W * H; i++) { const r = I[i * 4], g = I[i * 4 + 1], b = I[i * 4 + 2]; P[0][i] = .299 * r + .587 * g + .114 * b - 128; P[1][i] = -.1687 * r - .3313 * g + .5 * b; P[2][i] = .5 * r - .4187 * g - .0813 * b; }
    for (let c = 0; c < 3; c++) for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { const p = P[c], Q = T[c ? 1 : 0]; for (let v = 0; v < 8; v++) for (let k = 0; k < 8; k++) { let m = 0; for (let n = 0; n < 8; n++) m += p[(y + v) * W + x + n] * CS[k * 8 + n]; t[v * 8 + k] = m; } for (let k = 0; k < 8; k++) for (let v = 0; v < 8; v++) { let m = 0; for (let n = 0; n < 8; n++) m += t[n * 8 + k] * CS[v * 8 + n]; const r = Math.round(m / Q[v * 8 + k]); if (r) kept++; if (!c && x === at[0] * 8 && y === at[1] * 8) { blk ||= new Array(64); blk[v * 8 + k] = r; } u[v * 8 + k] = r * Q[v * 8 + k]; } for (let v = 0; v < 8; v++) for (let k = 0; k < 8; k++) { let m = 0; for (let n = 0; n < 8; n++) m += u[v * 8 + n] * CS[n * 8 + k]; t[v * 8 + k] = m; } for (let k = 0; k < 8; k++) for (let v = 0; v < 8; v++) { let m = 0; for (let n = 0; n < 8; n++) m += t[n * 8 + k] * CS[n * 8 + v]; p[(y + v) * W + x + k] = m; } }
    for (let i = 0; i < W * H; i++) { const Y = P[0][i] + 128, a = P[1][i], b = P[2][i]; o[i * 4] = Y + 1.402 * b; o[i * 4 + 1] = Y - .34414 * a - .71414 * b; o[i * 4 + 2] = Y + 1.772 * a; o[i * 4 + 3] = 255; } dst.getContext('2d').putImageData(out, 0, 0);
  }
  const view = () => { const sm = d.w < 560, w = sm ? d.w - 32 : d.w * .6 - 24; return { sm, x: 16, y: 16, w, h: w * H / W }; };
  tap(d, { down: (x, y) => { const V = view(), a = Math.floor((x - V.x) / V.w * W / 8), b = Math.floor((y - V.y) / V.h * H / 8); if (a >= 0 && a < W / 8 && b >= 0 && b < H / 8) { at = [a, b]; key = -1; } } });
  function draw(g, w) {
    if (!I) return; const V = view(); if (key !== q.v) { key = q.v; pack(); } g.imageSmoothingEnabled = false; g.drawImage(dst, V.x, V.y, V.w, V.h); const k = V.w / W; box(g, V.x + at[0] * 8 * k - 1, V.y + at[1] * 8 * k - 1, 8 * k + 2, 8 * k + 2, 2, null, '#fff', 4); box(g, V.x + at[0] * 8 * k - 1, V.y + at[1] * 8 * k - 1, 8 * k + 2, 8 * k + 2, 2, null, C.red, 2);
    const X = V.sm ? 16 : V.x + V.w + 24, Y = V.sm ? V.y + V.h + 18 : 16, s = V.sm ? Math.min(150, (w - 56) / 2) : Math.min((w - X - 16), (V.h - 60) / 2 - 2), X2 = V.sm ? X + s + 24 : X, Y2 = V.sm ? Y : Y + s + 40; z.getContext('2d').drawImage(dst, -at[0] * 8, -at[1] * 8); g.drawImage(z, X, Y, s, s); txt(g, '확대한 한 칸', X, Y + s + 14, { size: 13, c: C.mute }); const e = s / 8; for (let i = 0; i < 64; i++) { const v = blk?.[i] || 0; box(g, X2 + (i & 7) * e + .7, Y2 + (i >> 3) * e + .7, e - 1.4, e - 1.4, 2.5, v ? C.blue : '#dfeefa'); if (v && Math.abs(v) < 100 && e > 13) txt(g, v + '', X2 + (i & 7) * e + e / 2, Y2 + (i >> 3) * e + e / 2 + .5, { size: Math.min(11, e * .55), a: 'center', c: '#fff' }); } txt(g, '남겨 둔 숫자', X2, Y2 + s + 14, { size: 13, c: C.mute }); g.imageSmoothingEnabled = true;
    const f = kept / (W * H * 3); d.out({ '남긴 숫자': num(f * 100, f < .1 ? 1 : 0) + '%', '버린 숫자': num((1 - f) * 100, f < .1 ? 1 : 0) + '%' }); d.say(q.v < 15 ? '한 칸마다 숫자 몇 개만 남아 네모난 경계가 보입니다. 잎처럼 자세한 곳부터 뭉개집니다.' : q.v < 60 ? '대부분을 버렸는데도 멀리서 보면 알아차리기 어렵습니다. 눈이 둔한 자잘한 무늬부터 버리기 때문입니다.' : '이만큼 남기면 원본과 구별하기 힘듭니다. 그래도 숫자의 상당수는 이미 버려졌습니다.');
  }
  return d;
}

/* 글자 알아보기 */
const D5 = ['01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100010001000100011111', '11111000100010000010000011000101110', '00010001100101010010111110001000010', '11111100001111000001000011000101110', '00110010001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010001001100'];
export function ocr(el) {
  let B = [...D5[3]].map(Number), v = 1; const X0 = 24;
  const d = demo(el, { title: '칸을 겹쳐서 숫자 알아보기', note: '칸을 눌러 숫자를 고쳐 보세요. 준비한 열 개의 숫자와 겹쳐 비교합니다.', h: w => w < 560 ? 350 : 340, draw }), e = () => d.w < 560 ? Math.min(29, (d.w * .5 - 30) / 5) : 40, y0 = () => (d.h - e() * 7) / 2, cell = (x, y) => { const i = Math.floor((x - X0) / e()), j = Math.floor((y - y0()) / e()); return i >= 0 && i < 5 && j >= 0 && j < 7 ? j * 5 + i : -1; };
  tap(d, { hold: true, down: (x, y) => { const k = cell(x, y); if (k >= 0) { v = B[k] ? 0 : 1; B[k] = v; } }, move: (x, y, live) => { const k = live ? cell(x, y) : -1; if (k >= 0) B[k] = v; } });
  d.button('얼룩 묻히기', () => { for (let i = 0; i < 3; i++) { const k = Math.floor(Math.random() * 35); B[k] ^= 1; } }, true); d.button('다른 숫자', () => { B = [...D5[Math.floor(Math.random() * 10)]].map(Number); }); d.button('지우기', () => { B.fill(0); });
  function draw(g, w, h) {
    const s = e(), y = y0(), S = D5.map((t, n) => { let a = 0, b = 0; for (let i = 0; i < 35; i++) { const m = +t[i]; a += m & B[i]; b += m | B[i]; } return { n, p: b ? a / b : 0, t }; }).sort((a, b) => b.p - a.p), top = S[0]; B.forEach((b, i) => { const m = top.p > .3 && +top.t[i]; box(g, X0 + (i % 5) * s + 1, y + Math.floor(i / 5) * s + 1, s - 2, s - 2, 5, b ? C.ink : '#e3f0fa', m ? '#f2a71b' : null, 2.5); });
    const X = X0 + s * 5 + 30, W = w - X - 20; S.slice(0, 5).forEach((q, i) => { const Y = y + 10 + i * Math.min(56, s * 7 / 5); txt(g, q.n + '', X, Y + 10, { size: 25, w: 800, c: i ? C.mute : C.blue }); box(g, X + 28, Y + 2, W - 78, 16, 5, '#e3f0fa'); box(g, X + 28, Y + 2, Math.max(3, (W - 78) * q.p), 16, 5, i ? '#8fb9ea' : C.blue); txt(g, num(q.p * 100) + '%', X + W, Y + 10, { size: 15, w: 700, a: 'right' }); });
    const gap = top.p - S[1].p; d.say(top.p < .35 ? '어느 숫자와도 많이 겹치지 않습니다. 모른다고 답해야 할 때입니다.' : gap < .1 ? `${top.n}과 ${S[1].n}이 거의 비슷하게 겹칩니다. 앞뒤의 글자를 함께 보아야 정할 수 있습니다.` : top.p > .98 ? `준비한 ${top.n}과 똑같습니다. 노란 테두리는 가장 비슷한 숫자의 모양입니다.` : `얼룩이 있어도 ${top.n}과 가장 많이 겹칩니다. 노란 테두리는 가장 비슷한 숫자의 모양입니다.`);
  }
  return d;
}
