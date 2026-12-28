// think.js: 도구를 만드는 기준에 대한 그림
import { demo, tap, C, TAU, clamp, mix, num, txt, path, dot, box, tag, arrow, calm } from './kit.js';

/* 지연을 느끼는 시험 */
export function delay(el) {
  const SET = [0, 40, 80, 120, 170, 230, 320, 450]; let order = [], n = 0, ms = 0, wait = 0, lit = 0, ans = [], phase = 0;
  const d = demo(el, { title: '언제부터 느리다고 느끼는가', note: '원을 누르면 매번 다른 시간이 지난 뒤 반응합니다. 바로 반응했는지, 늦었는지 답해 주세요. 여덟 번이면 결과가 나옵니다.', h: () => 250, draw, step: dt => { if (lit > 0) { lit = Math.max(0, lit - dt * 1.6); return true; } return false; } });
  const start = () => { order = [...SET].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); n = 0; ans = []; phase = 0; ask(false); }, ask = v => { yes.disabled = no.disabled = !v; };
  const done = v => { ans.push([ms, v]); n++; phase = 0; ask(false); d.redraw(); }, yes = d.button('바로 반응했다', () => done(true), true), no = d.button('늦었다', () => done(false)); d.button('다시 하기', start);
  tap(d, { hold: true, down: () => { if (phase || n >= SET.length) return; ms = order[n]; phase = 1; const f = () => { lit = 1; phase = 2; ask(true); d.redraw(); }; clearTimeout(wait); ms ? wait = setTimeout(f, ms) : f(); } }); d.canvas.tabIndex = 0; d.on(d.canvas, 'keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !phase && n < SET.length) { e.preventDefault(); ms = order[n]; phase = 1; setTimeout(() => { lit = 1; phase = 2; ask(true); d.redraw(); }, ms); } }); start(); d.ends.push(() => clearTimeout(wait));
  if (d.cover) { n = 8; ans = SET.map(v => [v, v < 110]); }
  function draw(g, w, h) {
    if (n < SET.length) { const x = w / 2, y = h / 2; if (lit > 0) dot(g, x, y, 62 + (1 - lit) * 60, `rgba(27,100,255,${lit * .25})`); g.save(); g.shadowColor = '#06205a33'; g.shadowBlur = 20; g.shadowOffsetY = 6; dot(g, x, y, 62, phase === 2 ? C.blue : '#fff'); g.restore(); txt(g, phase === 2 ? '반응' : '누르기', x, y + 1, { size: 19, w: 800, a: 'center', c: phase === 2 ? '#fff' : C.ink }); for (let i = 0; i < 8; i++) dot(g, x - 77 + i * 22, h - 22, 5, i < n ? C.blue : '#c4dbee'); d.out({ '진행': `${n} / 8`, '이번 지연': phase === 2 ? '답한 뒤 공개합니다' : '비공개' }); return; }
    const x0 = 34, x1 = w - 34, X = v => mix(x0, x1, v / 480), y = h * .56; box(g, X(0), y - 44, X(100) - X(0), 88, 12, '#cfe9fd'); path(g, [[x0, y + 44], [x1, y + 44]], { c: '#8fb0cd', w: 2 }); [0, 100, 200, 300, 400].forEach(v => txt(g, v + (v ? '' : 'ms'), X(v), y + 64, { size: 14, a: 'center', c: C.mute, w: 400 })); txt(g, '바로', x0, 26, { size: 15, c: C.blue }); txt(g, '늦음', x0 + 52, 26, { size: 15, c: C.red }); ans.forEach(([v, k]) => dot(g, X(v), k ? y - 18 : y + 18, 12, k ? C.blue : C.red, '#fff', 2)); if (d.cover) return; const s = [...ans].sort((a, b) => a[0] - b[0]), f = s.find(q => !q[1]), l = s.filter(q => q[1]).at(-1); d.out({ '바로라고 느낀 가장 긴 지연': l ? l[0] + 'ms' : '없음', '늦었다고 느낀 가장 짧은 지연': f ? f[0] + 'ms' : '없음' });
  }
  return d;
}

/* 기능을 더할 때 열리는 것 */
const FEAT = [['문서 편집', [], '고른 파일만 열면 됩니다'], ['글자 인식', [], '기기 안에서 처리할 수 있습니다'], ['광고', ['광고 식별자', '기기 정보', '이용 시각'], '광고 서버와 통신해야 합니다'], ['사용 기록 분석', ['누른 기능', '이용 시각', '기기 정보'], '기록을 서버로 보내야 합니다'], ['계정과 동기화', ['이메일', '문서 사본', '기기 목록'], '문서를 서버에 보관해야 합니다']];
export function allow(el) {
  let on = [true, false, false, false, false], t0 = []; const d = demo(el, { title: '기능을 더하면 무엇이 밖으로 나가는가', note: '기능을 켜고 꺼 보세요. 인터넷이 필요한 기능을 하나라도 켜면 앱에 인터넷 권한이 생깁니다.', play: true, h: w => clamp(w * .5, 270, 380), draw });
  FEAT.forEach(([n], i) => d.toggle(n, on[i], s => { on[i] = s.v; })); if (d.cover) on = [true, true, true, true, false];
  function draw(g, w, h, t) {
    const out = [...new Set(FEAT.flatMap((f, i) => on[i] ? f[1] : []))], net = out.length > 0, ph = h - 40, pw = ph * .5, x = Math.max(20, w * .16 - pw * .1), y = 20, sx = w - Math.max(56, w * .13), sy = h / 2; g.save(); g.shadowColor = '#06205a40'; g.shadowBlur = 20; g.shadowOffsetY = 8; box(g, x, y, pw, ph, 26, C.ink); g.restore(); box(g, x + 7, y + 7, pw - 14, ph - 14, 20, '#fff');
    for (let i = 0; i < 3; i++) { const yy = y + 26 + i * (ph - 60) / 3, s = (ph - 60) / 3 - 10; box(g, x + 20, yy, pw - 40, s, 8, ['#cfe4ff', '#d9f1e4', '#ffeecb'][i]); box(g, x + 30, yy + s * .3, (pw - 60) * .8, 4, 2, ['#1b64ff', '#1d9a63', '#d18d0e'][i]); box(g, x + 30, yy + s * .55, (pw - 60) * .55, 4, 2, ['#1b64ff88', '#1d9a6388', '#d18d0e88'][i]); }
    if (net) { g.fillStyle = '#fff'; g.fillRect(x + pw - 9, sy - 30, 12, 60); path(g, [[x + pw + 10, sy], [sx - 44, sy]], { c: '#f0a49c', w: 2, dash: [4, 8] }); box(g, sx - 34, sy - 42, 68, 84, 14, C.red); for (let i = 0; i < 3; i++) { box(g, sx - 24, sy - 30 + i * 23, 48, 14, 4, '#ffffff33'); dot(g, sx + 14, sy - 23 + i * 23, 3, '#fff'); } txt(g, '서버', sx, sy + 60, { size: 14, a: 'center', c: C.red }); out.forEach((s, i) => { const u = ((d.cover || !d.playing ? .12 : t * .16) + i / out.length) % 1, a = Math.sin(u * Math.PI); g.globalAlpha = clamp(a * 2.4); tag(g, s, mix(x + pw + 34, sx - 50, u), sy + ((i % 3) - 1) * 34, { bg: '#fff', c: C.red, size: 13 }); g.globalAlpha = 1; }); }
    else { path(g, [[x + pw + 34, sy - 60], [x + pw + 34, sy + 60]], { c: '#9cc3e4', w: 3 }); const sm = w < 500, tx = x + pw + (sm ? 48 : 54); txt(g, '인터넷 권한 없음', tx, sy - 16, { size: sm ? 16 : 21, w: 800 }); (sm ? ['문서는 기기 안에', '머무릅니다'] : ['문서는 기기 안에 머무릅니다']).forEach((s, i) => txt(g, s, tx, sy + 14 + i * 20, { size: sm ? 14 : 16, w: 400, c: C.mute })); }
    if (!d.cover) { d.out({ '인터넷 권한': net ? ['필요함', 'bad'] : '필요 없음', '밖으로 나가는 정보': out.length ? [out.length + '가지', 'bad'] : '없음' }); const k = FEAT.filter((f, i) => on[i]).map(f => `${f[0]}: ${f[2]}`); d.say(k.join('<br>') || '켠 기능이 없습니다.'); }
  }
  return d;
}

/* 되돌릴 수 있는 그림판 */
export function undo(el) {
  let S = [], at = 0, cur = null, seed = 0; const COL = [C.blue, C.ink, '#12a3a3', C.gold], d = demo(el, { title: '그린 과정을 앞뒤로 움직이기', note: '아무거나 그려 보세요. 시간을 뒤로 옮긴 다음 이어서 그리면 그 지점부터 다른 그림이 됩니다.', h: w => clamp(w * .55, 280, 430), draw }), T = d.range('시간', 0, 0, 0, v => `${v} / ${S.length}획`, 1, s => { at = s.v; });
  const sync = () => { T.max(S.length); T.v = at; }, line = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  const demoDraw = () => { S = [{ c: 0, p: line(30, u => [.12 + u * .76, .78 + Math.sin(u * 9) * .02]) }, { c: 0, p: line(26, u => [.2 + u * .6, .87 + Math.sin(u * 8 + 1) * .015]) }, { c: 1, p: line(20, u => [.5 + Math.sin(u * 2) * .02, .76 - u * .4]) }, { c: 1, p: line(16, u => [.51 - u * .13, .54 - u * .16]) }, { c: 1, p: line(16, u => [.515 + u * .14, .5 - u * .17]) }, { c: 2, p: line(60, u => [.5 + Math.cos(u * 6.4 - 1) * (.17 + Math.sin(u * 40) * .012), .29 + Math.sin(u * 6.4 - 1) * (.21 + Math.sin(u * 40) * .015)]) }, { c: 3, p: line(40, u => [.82 + Math.cos(u * 6.4) * .045, .2 + Math.sin(u * 6.4) * .078]) }]; at = S.length; sync(); };
  tap(d, { hold: true, down: (x, y) => { cur = { c: seed++ % 4, p: [[x / d.w, y / d.h]] }; }, move: (x, y, live) => { if (live && cur) cur.p.push([x / d.w, y / d.h]); }, up: () => { if (cur?.p.length > 1) { S = S.slice(0, at); S.push(cur); at = S.length; sync(); } cur = null; } });
  d.button('한 획 뒤로', () => { at = Math.max(0, at - 1); T.v = at; }); d.button('앞으로', () => { at = Math.min(S.length, at + 1); T.v = at; }); d.button('모두 지우기', () => { S = []; at = 0; sync(); }); demoDraw();
  function draw(g, w, h) { const one = (s, a) => { g.globalAlpha = a; const P = s.p.map(p => [p[0] * w, p[1] * h]); g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P.at(-1)); g.strokeStyle = COL[s.c]; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.globalAlpha = 1; }; S.forEach((s, i) => one(s, i < at ? 1 : .1)); if (cur) one(cur, 1); if (!d.cover) d.out({ '되돌릴 수 있는 획': at + '획', '다시 앞으로 갈 획': S.length - at + '획' }); }
  return d;
}

/* 무작위 검사: 점이 다각형 안에 있는가 */
export function crossing(el) {
  const P = [[2, 2], [10, 1], [18, 4], [15, 8], [19, 13], [11, 11], [8, 14], [3, 12], [5, 8]], good = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c; }, bad = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if (b !== f && y >= Math.min(b, f) && y <= Math.max(b, f) && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c; };
  let pts = [], total = 0, miss = 0, rows = new Set(); const d = demo(el, { title: '무작위 점으로 오류 찾기', note: '도형 안에 있는 점을 고르는 코드입니다. 파란 점은 안, 회색 점은 밖이라는 답이고 붉은 점은 답이 틀린 곳입니다.', h: w => clamp(w * .58, 300, 460), draw });
  const add = (n, grid) => { for (let i = 0; i < n; i++) { let x = Math.random() * 20, y = Math.random() * 15; if (grid) { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; } const a = bad(x, y), e = good(x, y), edge = P.some((p, k) => { const q = P[(k + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return Math.abs((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / l < 1e-9; }); if (edge) continue; total++; if (a !== e) { miss++; rows.add(y); } pts.push([x, y, a, a !== e]); } if (pts.length > 2600) pts = pts.slice(-2600); };
  d.button('아무 위치에 1,000개', () => add(1000), true); d.button('격자 위에 1,000개', () => add(1000, true), true); d.button('지우기', () => { pts = []; total = miss = 0; rows.clear(); }); if (d.cover) add(2400, true);
  function draw(g, w, h) { const k = Math.min((w - 30) / 20, (h - 30) / 15), x0 = (w - 20 * k) / 2, y0 = (h - 15 * k) / 2, X = p => [x0 + p[0] * k, y0 + p[1] * k]; for (let i = 0; i <= 20; i++) path(g, [X([i, 0]), X([i, 15])], { c: '#dcebf7', w: 1 }); for (let i = 0; i <= 15; i++) path(g, [X([0, i]), X([20, i])], { c: '#dcebf7', w: 1 }); path(g, P.map(X), { fill: '#d9eefc', c: C.ink, w: 2.5, close: true }); pts.forEach(p => { if (!p[3]) dot(g, ...X(p), 2.6, p[2] ? C.blue : '#9db4c9'); }); pts.forEach(p => { if (p[3]) dot(g, ...X(p), 5, C.red, '#fff', 1.2); }); if (!d.cover) d.out({ '검사한 점': num(total) + '개', '틀린 답': [num(miss) + '개', miss ? 'bad' : ''], '틀린 점의 높이': rows.size ? [...rows].sort((a, b) => a - b).join(', ') : '없음' }); }
  return d;
}

/* 라이선스 */
const LIC = { 'MIT': [['저작권 표시와 라이선스 전문을 함께 전달합니다'], ['저작권 표시와 라이선스 전문을 함께 전달합니다'], '짧고 조건이 가장 적습니다. 특허에 대한 문구는 없습니다.'], 'Apache 2.0': [['라이선스 전문을 함께 전달합니다', 'NOTICE 파일이 있으면 그 내용을 유지합니다'], ['라이선스 전문을 함께 전달합니다', 'NOTICE 파일이 있으면 그 내용을 유지합니다', '고친 파일에 고쳤다는 표시를 남깁니다'], '기여한 사람이 가진 관련 특허의 사용을 허락한다는 조항이 있습니다.'], 'MPL 2.0': [['라이선스가 적용된 파일의 소스를 어디서 받을 수 있는지 알립니다'], ['고친 파일의 소스를 MPL 2.0으로 공개합니다', '그 소스를 어디서 받을 수 있는지 알립니다', '새로 만든 다른 파일은 공개하지 않아도 됩니다'], '공개 의무가 파일 단위로 정해집니다.'], 'LGPL 2.1': [['라이브러리를 사용한 사실과 라이선스를 알립니다', '라이브러리의 소스를 받을 수 있게 합니다', '사용자가 라이브러리를 고친 버전으로 바꿔 넣을 수 있어야 합니다'], ['고친 라이브러리의 소스를 LGPL 2.1로 공개합니다', '고친 날짜와 사실을 표시합니다', '사용자가 라이브러리를 고친 버전으로 바꿔 넣을 수 있어야 합니다'], '라이브러리를 바꿔 끼울 자유를 사용자에게 보장합니다.'] };
export function license(el) {
  const N = Object.keys(LIC), d = demo(el, { title: '앱에 넣어 배포할 때 해야 하는 일', note: '라이선스와 사용 방법을 고르면 대표적인 의무를 보여 줍니다. 요약이므로 실제로는 원문을 확인해야 합니다.' }), a = d.pick('라이선스', N, 0, show), b = d.pick('사용 방법', ['그대로 사용', '고쳐서 사용'], 0, show), list = d.add('ul', 'dm-list');
  function show() { const l = LIC[N[a.v]]; list.innerHTML = l[b.v].map(s => `<li>${s}</li>`).join(''); d.say(l[2]); } show(); return d;
}
