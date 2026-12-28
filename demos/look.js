// look.js: 화면 디자인의 기준을 값으로 보여 주는 그림. 여백, 대비, 버튼의 크기, 움직임, 어두운 화면
import { demo, C, clamp, mix, num, txt, path, dot, box, tag } from './kit.js';

const lin = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = c => { const [r, g, b] = (Array.isArray(c) ? c : rgb(c)).map(lin); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, hex = c => `rgb(${c.map(Math.round).join(',')})`;

/* 여백에 따라 달라지는 묶음 */
export function spacing(el) {
  const d = demo(el, { title: '여백을 바꾸며 묶음 보기', note: '글자와 색은 그대로 두고 사이의 거리만 바꿉니다.', h: () => 440, draw }), a = d.range('제목과 설명 사이', 0, 40, 6, 'px', 1), b = d.range('항목과 항목 사이', 0, 60, d.cover ? 34 : 14, 'px', 1), l = d.range('줄 간격', 1.1, 2.2, 1.5, '배', .05);
  const L = [['겨울 산행 안내', '1월 16일 토요일 아침 7시에 출발합니다.', '모이는 곳은 시민회관 앞 주차장입니다.'], ['준비물', '따뜻한 겉옷과 장갑, 물을 챙겨 주세요.', '눈이 오면 아이젠이 필요합니다.'], ['신청', '전화나 문자로 1월 10일까지 받습니다.', '스무 명이 차면 대기로 받습니다.']];
  function draw(g, w) {
    const W = Math.min(460, w - 40), x = (w - W) / 2, H = L.length * (26 + a.v + 2 * 16 * l.v) + (L.length - 1) * b.v + 56; let y = Math.max(14, (440 - H) / 2); g.save(); g.shadowColor = '#06205a22'; g.shadowBlur = 18; g.shadowOffsetY = 5; box(g, x, y, W, H, 20, '#fff'); g.restore(); y += 28;
    L.forEach((q, i) => { txt(g, q[0], x + 28, y + 13, { size: 21, w: 800 }); y += 26 + a.v; for (const s of q.slice(1)) { txt(g, s, x + 28, y + 8 * l.v, { size: 16, w: 500, c: '#33465c', max: W - 50 }); y += 16 * l.v; } if (i < 2) y += b.v; });
    const r = b.v / Math.max(1, a.v); d.say(b.v <= a.v ? '제목이 아래 설명보다 위의 항목에 더 가깝거나 비슷합니다. 어느 설명이 어느 제목의 것인지 한 번 더 생각하게 됩니다.' : r < 2.4 ? '묶음이 나뉘기는 하지만 또렷하지 않습니다. 항목 사이를 더 벌려 보세요.' : `항목 사이가 제목과 설명 사이보다 ${num(r, 1)}배 넓습니다. 선이나 상자를 그리지 않아도 세 묶음으로 보입니다.${l.v < 1.3 ? ' 다만 줄 사이가 좁아 읽던 줄을 놓치기 쉽습니다.' : l.v > 2 ? ' 다만 줄 사이가 너무 넓어 문장이 흩어져 보입니다.' : ''}`);
  }
  return d;
}

/* 글자와 배경의 밝기 차이 */
export function contrast(el) {
  const d = demo(el, { title: '글자색을 옅게 하며 읽어 보기', note: '흰 바탕에 놓인 글자의 밝기를 바꿉니다. 대비는 국제 접근성 지침의 식으로 계산했습니다.', h: () => 296, draw }), s = d.range('글자의 옅은 정도', 0, 92, d.cover ? 40 : 58, '%', 1), blur = d.toggle('햇빛 아래에서 보기', false);
  function draw(g, w, h) {
    const c = rgb('#0b2a55').map(v => mix(v, 255, s.v / 100)), bg = blur.v ? [255, 255, 255] : [255, 255, 255], ink = blur.v ? c.map(v => mix(v, 255, .42)) : c, r = ratio(c, bg), R = ratio(ink, bg), W = Math.min(620, w - 32), x = (w - W) / 2; box(g, x, 16, W, h - 98, 20, '#fff', '#d5e6f4'); const f = hex(ink); txt(g, '접수가 끝났습니다', x + 28, 62, { size: 30, w: 800, c: f }); txt(g, '결과는 1월 20일까지 문자로 알려 드립니다.', x + 28, 108, { size: 18, w: 500, c: f, max: W - 50 }); txt(g, '바뀐 내용이 있으면 1월 10일 전에 연락해 주세요.', x + 28, 142, { size: 15, w: 500, c: f, max: W - 50 }); txt(g, '문의 02-000-0000', x + 28, 172, { size: 12, w: 500, c: f });
    const L = 20, V = w - 40, y = h - 46, X = q => L + V * clamp(Math.log(q) / Math.log(21)); box(g, L, y - 7, V, 14, 7, '#e3f0fa'); box(g, L, y - 7, X(r) - L, 14, 7, r >= 4.5 ? C.blue : r >= 3 ? '#c98500' : C.red); for (const [q, n] of [[3, '3 큰 글자'], [4.5, '4.5 본문'], [7, '7 더 엄격한 기준']]) { path(g, [[X(q), y - 12], [X(q), y + 12]], { c: C.ink, w: 2 }); txt(g, w < 560 ? n.split(' ')[0] : n, X(q) + (w < 560 ? 0 : 5), y + 26, { size: 13, w: 600, c: C.mute, a: w < 560 ? 'center' : 'left' }); }
    d.out({ 대비: [num(r, 1) + ' : 1', r < 4.5 ? 'bad' : ''], '햇빛 아래에서 느끼는 대비': num(ratio(rgb('#0b2a55').map(v => mix(mix(v, 255, s.v / 100), 255, .42)), bg), 1) + ' : 1' }); d.say(r >= 7 ? '작은 글자까지 편하게 읽힙니다.' : r >= 4.5 ? '본문에 필요한 기준을 넘습니다. 햇빛 아래에서는 조금 흐려집니다.' : r >= 3 ? '큰 글자에만 쓸 수 있는 대비입니다. 작은 글자는 많은 사람이 읽기 어렵습니다.' : '세련되어 보일 수는 있지만 읽으라고 쓴 글자로는 부족합니다.'); void R;
  }
  return d;
}

/* 버튼까지 가는 시간 */
export function fitts(el) {
  const d = demo(el, { title: '크기와 거리에 따라 달라지는 누르는 시간', note: '피츠의 법칙으로 계산한 평균적인 시간입니다. 사람과 기기에 따라 다릅니다.', h: () => 240, draw }), D = d.range('버튼까지의 거리', 40, 420, 300, 'px', 10), S = d.range('버튼의 크기', 12, 96, d.cover ? 48 : 24, 'px', 2);
  function draw(g, w, h) {
    const k = Math.min(1, (w - 150) / 420), x0 = 44, y = 86, x1 = x0 + D.v * k + 20, id = Math.log2(D.v / S.v + 1), t = 200 + 150 * id, miss = clamp(.32 * Math.exp(-(S.v - 12) / 16), .004, 1); path(g, [[x0, y], [x1, y]], { c: '#b4cfe6', w: 2, dash: [5, 6] }); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 46) * 26; const px = x1 + Math.cos(a) * r, py = y + Math.sin(a) * r, inn = Math.abs(px - x1) < S.v / 2 && Math.abs(py - y) < S.v / 2; g.globalAlpha = .55; dot(g, px, py, 2.6, inn ? '#ffffff' : C.red); g.globalAlpha = 1; }
    box(g, x1 - S.v / 2, y - S.v / 2, S.v, S.v, Math.min(12, S.v * .25), C.blue); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 46) * 26, px = x1 + Math.cos(a) * r, py = y + Math.sin(a) * r, inn = Math.abs(px - x1) < S.v / 2 && Math.abs(py - y) < S.v / 2; dot(g, px, py, 2.4, inn ? '#cfe2ff' : C.red + 'aa'); } dot(g, x0, y, 15, '#fff', C.ink, 2.5); dot(g, x0, y, 5, C.ink); txt(g, '지금 손가락', x0 - 24, y + 36, { size: 13, w: 600, c: C.mute }); tag(g, `${D.v}px`, (x0 + x1) / 2, y - 18, { bg: '#dcebfa', c: C.ink, size: 13 });
    const L = 20, V = w - 40, by = h - 42; txt(g, '누르는 데 걸리는 시간', L, by - 22, { size: 14, w: 600 }); box(g, L, by - 8, V, 18, 5, '#e3f0fa'); box(g, L, by - 8, V * clamp((t - 200) / 900), 18, 5, C.blue); d.out({ '걸리는 시간': num(t / 1000, 2) + '초', '빗나가는 비율(손가락)': [`약 ${num(miss * 100, miss < .02 ? 1 : 0)}%`, miss > .1 ? 'bad' : ''] }); d.say(S.v < 24 ? '손끝이 닿는 자리보다 버튼이 작습니다. 작은 점들은 같은 곳을 노렸을 때 손가락이 실제로 닿는 자리의 예입니다.' : S.v < 44 ? '누를 수는 있지만 걸으면서 쓰거나 손이 떨리는 사람에게는 어렵습니다.' : '44px를 넘으면 대부분의 사람이 편하게 누릅니다. 여기에서 더 키워도 시간은 조금밖에 줄지 않습니다.');
  }
  return d;
}

/* 움직임의 속도 변화 */
const EASE = [['같은 속도', t => t, '기계처럼 움직입니다. 시작과 끝이 갑작스럽습니다.'], ['빠르게 나와 천천히 멈춤', t => 1 - (1 - t) ** 3, '누르자마자 반응하고 부드럽게 자리를 잡습니다. 새로 나타나는 것에 어울립니다.'], ['천천히 나가 빠르게 사라짐', t => t ** 3, '떠나는 것에 어울립니다. 나타나는 것에 쓰면 굼뜨게 느껴집니다.'], ['용수철', t => 1 - Math.exp(-6 * t) * Math.cos(9 * t) * (1 - t ** 8) - 0, '무게가 있는 물건처럼 조금 지나쳤다 돌아옵니다. 자주 보는 화면에서는 지칠 수 있습니다.']];
export function easing(el) {
  const d = demo(el, { title: '같은 거리를 다르게 움직이기', note: '네 상자는 같은 때 출발해 같은 때 도착합니다.', h: () => 300, play: true, draw }), ms = d.range('걸리는 시간', 100, 1200, 400, 'ms', 50);
  function draw(g, w, h, t) {
    const T = ms.v / 1000, cyc = T + .9, q = d.cover ? .42 : clamp((t % cyc) / T), sm = w < 560, L = sm ? 24 : 250, R = w - 92; EASE.forEach(([n, f], i) => { const y = 58 + i * 64; txt(g, n, 20, sm ? y - 22 : y, { size: 15, w: 700 }); box(g, L, y - 3, R - L + 34, 6, 3, '#dcebf7'); for (let k = 0; k <= 12; k++) dot(g, L + 17 + (R - L) * f(k / 12), y, 2.6, '#8fb7da'); const x = L + (R - L) * f(q); g.save(); g.shadowColor = '#1b64ff55'; g.shadowBlur = 12; g.shadowOffsetY = 3; box(g, x, y - 17, 34, 34, 10, C.blue); g.restore(); });
    d.say(`${ms.v < 200 ? '너무 짧아 움직임보다 깜빡임에 가깝습니다.' : ms.v <= 400 ? '화면을 바꾸는 데 알맞은 길이입니다. 기다린다고 느끼지 않습니다.' : ms.v <= 700 ? '큰 화면이 바뀔 때는 괜찮지만, 자주 쓰는 버튼이라면 길게 느껴집니다.' : '사람을 기다리게 하는 길이입니다. 처음에는 멋있지만 백 번째에는 답답합니다.'} 작은 점은 같은 시간 간격마다 지나는 자리입니다. 촘촘한 곳이 느린 곳입니다.`);
  }
  return d;
}

/* 어두운 화면의 색 */
export function dark(el) {
  const d = demo(el, { title: '밝은 화면을 어둡게 바꾸는 두 방법', note: '왼쪽은 색을 그대로 뒤집은 것이고, 오른쪽은 역할에 맞추어 다시 고른 것입니다.', h: w => w < 560 ? 560 : 330, draw }), m = d.pick('화면', ['밝은 화면', '뒤집은 색', '다시 고른 색'], 2);
  const inv = h => hex(rgb(h).map(v => 255 - v)), light = { bg: '#eef6fd', card: '#ffffff', ink: '#0b2140', sub: '#56687e', key: '#1b64ff', on: '#ffffff', bad: '#d23b30' }, flip = Object.fromEntries(Object.entries(light).map(([k, v]) => [k, inv(v)])), good = { bg: '#0b1626', card: '#16263b', ink: '#e8f0f9', sub: '#9db0c6', key: '#5c9bff', on: '#06142a', bad: '#ff8a7e' };
  function draw(g, w, h) {
    const sm = w < 560, P = [[flip, '뒤집은 색'], [good, '다시 고른 색']], show = m.v === 0 ? [[light, '밝은 화면']] : m.v === 1 ? [P[0]] : P; const n = d.cover ? 2 : show.length, L = d.cover ? P : show, W = sm ? w - 24 : Math.min(400, (w - 24 - (n - 1) * 14) / n), H = sm && n > 1 ? (h - 38) / 2 : Math.min(h - 24, 306), x0 = (w - (sm ? W : W * n + (n - 1) * 14)) / 2;
    L.forEach(([c, name], i) => { const x = sm ? x0 : x0 + i * (W + 14), y = sm ? 12 + i * (H + 14) : 12; box(g, x, y, W, H, 20, c.bg); txt(g, name, x + 20, y + 24, { size: 13, w: 600, c: c.sub }); box(g, x + 14, y + 42, W - 28, H - 56, 14, c.card); txt(g, '운영 계획.hwpx', x + 32, y + 72, { size: 19, w: 800, c: c.ink }); txt(g, '어제 고친 문서 · 3쪽', x + 32, y + 99, { size: 14, w: 500, c: c.sub }); path(g, [[x + 32, y + 120], [x + W - 32, y + 120]], { c: c.sub + (c.sub[0] === '#' ? '44' : ''), w: 1 }); txt(g, '저장하지 않은 내용이 있습니다', x + 32, y + 144, { size: 14.5, w: 600, c: c.bad, max: W - 64 }); box(g, x + 32, y + 168, 104, 42, 12, c.key); txt(g, '저장하기', x + 84, y + 190, { size: 15, w: 700, c: c.on, a: 'center' }); });
    d.say(['낮에 보기 좋은 화면입니다. 어두운 방에서는 흰 바탕이 눈부십니다.', '파란 버튼이 주황색이 되고 빨간 경고가 청록색이 됩니다. 색이 맡은 뜻까지 뒤집혔습니다.', '바탕은 완전한 검정이 아니라 짙은 남색이고, 글자는 완전한 흰색보다 조금 어둡습니다. 파랑은 더 밝게, 경고는 붉은 기운을 남겼습니다.'][m.v]);
  }
  return d;
}
