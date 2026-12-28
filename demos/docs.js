// docs.js: 문서와 글자에 대한 그림
import { demo, tap, C, TAU, clamp, mix, ease, num, txt, path, dot, box, tag, MONO } from './kit.js';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* HWPX 안의 파일 */
const PARTS = [
  ['mimetype', '이 압축 파일이 한글 문서임을 알리는 한 줄입니다. 압축하지 않고 맨 앞에 둡니다.', 'application/hwp+zip', 'all'],
  ['Contents/header.xml', '문서에서 쓰는 글꼴, 글자 모양, 문단 모양, 스타일의 목록입니다. 본문은 번호로 이 목록을 가리킵니다.', '<hh:charPr id="0" height="1000" textColor="#000000">\n<hh:charPr id="7" height="1600" textColor="#1B64FF">', 'style'],
  ['Contents/section0.xml', '본문입니다. 문단(hp:p) 안에 글자 묶음(hp:run)이 있고, 그 안에 실제 글자(hp:t)가 있습니다.', '<hp:p paraPrIDRef="0" styleIDRef="0">\n  <hp:run charPrIDRef="7">\n    <hp:t>회의 기록</hp:t>\n  </hp:run>\n</hp:p>', 'text'],
  ['Contents/section0.xml 안의 표', '표도 본문 속에 있습니다. 칸마다 너비와 높이가 숫자로 적힙니다.', '<hp:tbl rowCnt="3" colCnt="2">\n  <hp:tr><hp:tc>\n    <hp:cellSz width="14174" height="2835"/>', 'table'],
  ['BinData/image1.png', '문서에 넣은 그림은 원래 파일 그대로 들어 있습니다. 꺼내서 바로 열 수 있습니다.', '‰PNG …', 'image'],
  ['Preview/PrvText.txt', '문서를 열지 않고 내용을 미리 보여 줄 때 쓰는 글입니다. 본문을 지워도 여기에 예전 내용이 남을 수 있습니다.', '회의 기록\n다음 주까지 도면을 확인합니다.', 'all'],
  ['settings.xml', '마지막으로 커서가 있던 위치 같은 편집 상태입니다.', '<config-item name="…">', 'none'],
];
export function hwpx(el) {
  let at = 2; const d = demo(el, { title: 'HWPX 파일의 압축을 풀면', note: '파일을 하나씩 눌러 문서의 어느 부분을 맡는지 확인해 보세요. 코드는 설명을 위해 줄였습니다.', h: w => w < 560 ? 300 : 380, draw });
  const list = document.createElement('div'); list.className = 'dm-files'; PARTS.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; b.onclick = () => { at = i; show(); d.redraw(); }; list.append(b); }); d.stage.before(list); const code = d.add('pre', 'dm-code'); const why = d.add('p', 'dm-say');
  const show = () => { [...list.children].forEach((b, i) => b.setAttribute('aria-pressed', i === at)); code.textContent = PARTS[at][2]; why.textContent = PARTS[at][1]; }; show();
  function draw(g, w, h) {
    const H = h - 32, W = H * .74, x = (w - W) / 2, y = 16, k = H / 348, z = d.cover ? 'table' : PARTS[at][3], on = n => z === n || z === 'all'; g.save(); g.shadowColor = '#06205a2e'; g.shadowBlur = 18; g.shadowOffsetY = 6; box(g, x, y, W, H, 6, '#fff'); g.restore(); const mark = (a, b, c, e) => box(g, x + a * k, y + b * k, c * k, e * k, 8 * k, '#1b64ff1c', C.blue, 2);
    const L = x + 28 * k, faint = n => z === 'none' ? .35 : on(n) || z === 'style' && n === 'text' ? 1 : .28; g.globalAlpha = faint('text'); txt(g, '회의 기록', L, y + 42 * k, { size: 21 * k, w: 800, c: z === 'style' ? C.blue : C.ink }); ['다음 주까지 도면을 확인합니다.', '치수가 바뀐 곳은 표로 정리했습니다.'].forEach((s, i) => txt(g, s, L, y + (74 + i * 19) * k, { size: 11.5 * k, w: 400 }));
    g.globalAlpha = faint('table'); const T = [['부위', '치수'], ['거실 폭', '4,500'], ['창 높이', '1,200']]; T.forEach((r, i) => r.forEach((c, j) => { box(g, L + j * 101 * k, y + (122 + i * 24) * k, 101 * k, 24 * k, 0, i ? '#fff' : '#e3f1fb', '#8fb0cd', 1); txt(g, c, L + (j * 101 + 9) * k, y + (134.5 + i * 24) * k, { size: 11 * k, w: i ? 400 : 600 }); }));
    g.globalAlpha = faint('image'); box(g, L, y + 212 * k, 202 * k, 104 * k, 6 * k, '#cfe9fd'); path(g, [[L, y + 296 * k], [L + 58 * k, y + 244 * k], [L + 100 * k, y + 282 * k], [L + 138 * k, y + 256 * k], [L + 202 * k, y + 300 * k], [L + 202 * k, y + 316 * k], [L, y + 316 * k]], { fill: '#4aa3ec', close: true }); dot(g, L + 164 * k, y + 238 * k, 12 * k, C.gold); g.globalAlpha = 1;
    if (z === 'text') mark(16, 22, 226, 84); if (z === 'table') mark(18, 114, 222, 88); if (z === 'image') mark(18, 202, 222, 124); if (z === 'style') { path(g, [[L + 96 * k, y + 42 * k], [L + 134 * k, y + 42 * k]], { c: C.blue, w: 2 }); tag(g, '글자 모양 7번, 16pt', L + 190 * k, y + 42 * k, { bg: C.blue, size: 12 }); }
  }
  return d;
}

/* 단위 */
export function units(el) {
  const U = [['밀리미터', 25.4, 'mm', 1e6], ['포인트 (PDF)', 72, 'pt', 1e6], ['트윕 (워드)', 1440, '', 1], ['HWPUNIT (한글)', 7200, '', 1], ['EMU (파워포인트)', 914400, '', 1], ['픽셀 (96dpi 화면)', 96, 'px', 1]];
  const d = demo(el, { title: '같은 길이를 형식마다 적어 보기', note: '정수로만 저장하는 단위는 반올림 오차가 생깁니다. 막대는 오차의 크기입니다.', h: w => w < 560 ? 392 : 368, draw }), S = d.range('길이', 1, 210, 30, 'mm', .5);
  function draw(g, w, h) {
    const mm = d.cover ? 86 : S.v, k = (w - 48) / 210, sm = w < 560; box(g, 24, 16, w - 48, 34, 6, '#fff', '#b4cfe6'); box(g, 24, 16, mm * k, 34, 6, C.blue); for (let i = 0; i <= 210; i += sm ? 5 : 2) path(g, [[24 + i * k, 50], [24 + i * k, 50 - (i % 50 ? i % 10 ? 7 : 12 : 19)]], { c: i <= mm ? '#ffffffaa' : '#8fb0cd', w: 1 });
    U.forEach(([n, per, u, q], i) => { const y = 82 + i * (sm ? 51 : 46), v = mm / 25.4 * per, s = Math.round(v * q) / q, e = Math.abs(s - v) / per * 25.4 * 1000; box(g, 24, y - 16, w - 48, 40, 12, i % 2 ? '#ffffff00' : '#ffffffb0'); txt(g, n, 38, y + 4, { size: sm ? 14 : 16 }); txt(g, num(s, q > 1 ? 2 : 0) + u, w * (sm ? .74 : .56), y + 4, { size: sm ? 17 : 20, w: 800, a: 'right', c: C.blue }); const b = clamp(e / 132) * w * (sm ? .1 : .2); if (q === 1) { box(g, w * (sm ? .77 : .6), y - 1, Math.max(3, b), 10, 5, e > 20 ? C.red : C.sky); if (!sm) txt(g, e < .005 ? '오차 없음' : `오차 ${e < 1 ? e.toFixed(3) : e.toFixed(1)}μm`, w - 38, y + 4, { size: 14, w: 400, a: 'right', c: C.mute }); } });
    if (!d.cover) { const hu = Math.round(mm / 25.4 * 7200), px = Math.round(mm / 25.4 * 96); d.out({ '한글로 저장하면': num(hu), '다시 mm로': (hu / 7200 * 25.4).toFixed(4) + 'mm', '픽셀로 저장했다면': [(px / 96 * 25.4).toFixed(4) + 'mm', 'bad'] }); }
  }
  return d;
}

/* 엑셀의 날짜 */
const DAY = 864e5, dateOf = n => new Date(Date.UTC(1899, 11, 30) + (n < 60 ? n + 1 : n) * DAY), fmt = n => n === 60 ? '1900년 2월 29일' : (t => `${t.getUTCFullYear()}년 ${t.getUTCMonth() + 1}월 ${t.getUTCDate()}일`)(dateOf(n));
export function serial(el) {
  let n = 46384.5; const d = demo(el, { title: '날짜와 일련번호', note: '번호를 바꾸거나 날짜를 골라 보세요. 60번을 꼭 확인해 보세요.', h: w => 236, draw });
  const go = v => { n = clamp(v, 1, 2958465.99); day.value = n === 60 ? '' : dateOf(Math.floor(n)).toISOString().slice(0, 10); numb.value = +n.toFixed(4); H.v = Math.round((n % 1) * 24 * 4) / 4; d.redraw(); };
  const numb = d.input('일련번호', n, v => { if (+v >= 1) { n = Math.min(+v, 2958465); day.value = Math.floor(n) === 60 ? '' : dateOf(Math.floor(n)).toISOString().slice(0, 10); H.v = (n % 1) * 24; } }); numb.inputMode = 'decimal';
  const day = d.input('날짜', '', v => { const t = Date.parse(v); if (t) { let k = Math.round((t - Date.UTC(1899, 11, 30)) / DAY); if (k < 61) k--; if (k >= 1) go(k + n % 1); } }); day.type = 'date'; const H = d.range('시각', 0, 23.75, 12, v => `${Math.floor(v)}시 ${String(Math.round(v % 1 * 60)).padStart(2, '0')}분`, .25, s => { n = Math.floor(n) + s.v / 24; numb.value = +n.toFixed(4); });
  [['1번', 1], ['60번', 60], ['61번', 61], ['오늘', Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4 - Date.UTC(1899, 11, 30)) / DAY)]].forEach(([s, v]) => d.button(s, () => go(v))); go(n);
  function draw(g, w, h) {
    const c = d.cover ? 60 : Math.floor(n), cw = clamp(w / 5.2, 92, 150), m = Math.ceil(w / cw / 2) + 1; for (let i = -m; i <= m; i++) { const k = c + i; if (k < 1) continue; const x = w / 2 + i * cw - cw / 2 + 5, bad = k === 60, on = !i, t = dateOf(k); box(g, x, 34, cw - 10, 150, 16, bad ? (on ? C.red : '#fbd9d4') : on ? C.blue : '#fff'); const col = on ? '#fff' : bad ? C.red : C.ink; txt(g, `${bad ? 1900 : t.getUTCFullYear()}.${bad ? 2 : t.getUTCMonth() + 1}`, x + cw / 2 - 5, 58, { size: 14, a: 'center', c: col, w: 400 }); txt(g, bad ? '29' : t.getUTCDate() + '', x + cw / 2 - 5, 100, { size: 44, w: 800, a: 'center', c: col }); txt(g, bad ? '없는 날' : '일월화수목금토'[t.getUTCDay()] + '요일', x + cw / 2 - 5, 138, { size: 14, a: 'center', c: col, w: 400 }); txt(g, num(k), x + cw / 2 - 5, 165, { size: 15, w: 800, a: 'center', c: on ? '#fff' : C.mute }); }
    box(g, 24, 206, w - 48, 8, 4, '#cfe3f3'); box(g, 24, 206, (w - 48) * (n % 1), 8, 4, C.gold); if (!d.cover) d.out({ '엑셀이 보여 주는 날짜': Math.floor(n) === 60 ? ['1900년 2월 29일', 'bad'] : fmt(Math.floor(n)), '소수 부분': (n % 1).toFixed(4), '시각': `${Math.floor(n % 1 * 24)}시 ${String(Math.round(n % 1 * 1440) % 60).padStart(2, '0')}분` });
  }
  return d;
}

/* 0.1의 정체 */
const buf = new DataView(new ArrayBuffer(8)), toBits = v => { buf.setFloat64(0, v); return Array.from({ length: 64 }, (_, i) => buf.getUint8(i >> 3) >> (7 - i % 8) & 1); }, ofBits = b => { for (let i = 0; i < 8; i++) buf.setUint8(i, b.slice(i * 8, i * 8 + 8).reduce((a, x) => a * 2 + x, 0)); return buf.getFloat64(0); };
function exact(v) { if (!Number.isFinite(v)) return String(v); if (!v) return '0'; const b = toBits(v), e = b.slice(1, 12).reduce((a, x) => a * 2 + x, 0); let m = BigInt('0b' + (e ? '1' : '0') + b.slice(12).join('')), p = (e || 1) - 1075, s = v < 0 ? '-' : ''; if (p >= 0) return s + (m << BigInt(p)).toString(); m *= 5n ** BigInt(-p); const t = m.toString().padStart(1 - p, '0'); return s + (t.slice(0, t.length + p) + '.' + t.slice(t.length + p)).replace(/\.?0+$/, ''); }
export function bits(el) {
  let v = .1, B = toBits(v), src = '0.1', cells = []; const d = demo(el, { title: '숫자 하나를 이루는 64개의 비트', note: '숫자를 입력하거나 칸을 눌러 비트를 뒤집어 보세요. 아래에 컴퓨터가 실제로 저장한 값이 나옵니다.', h: w => w < 560 ? 226 : 156, draw });
  const set = (x, s) => { v = x; src = s; B = toBits(v); show(); }, inp = d.input('숫자', '0.1', s => { const x = +s; if (s.trim() && !Number.isNaN(x)) set(x, s); }); inp.inputMode = 'decimal'; [['0.1', .1], ['0.2', .2], ['0.1 + 0.2', .1 + .2], ['0.3', .3], ['0.5', .5], ['1/3', 1 / 3]].forEach(([s, x]) => d.button(s, () => { inp.value = String(x); set(x, s); })); const show = () => { const e = exact(v); d.out({ '화면에 보이는 값': String(v), '엑셀의 15자리 표시': Number.isFinite(v) ? String(+v.toPrecision(15)) : String(v) }); d.say(`실제로 저장된 값: <span class="num">${e.length > 90 ? e.slice(0, 90) + '…' : e}</span>`); };
  if (!d.cover) { tap(d, { down: (x, y) => { const i = cells.findIndex(c => x >= c[0] && x <= c[0] + c[2] && y >= c[1] && y <= c[1] + c[3]); if (i >= 0) { B[i] ^= 1; v = ofBits(B); inp.value = String(v); show(); } } }); d.canvas.style.cursor = 'pointer'; show(); }
  function draw(g, w, h) {
    const sm = w < 560, row = sm ? 16 : 32, s = (w - 40) / row, hh = sm ? 38 : 48; cells = []; B.forEach((b, i) => { const x = 20 + (i % row) * s, y = 34 + Math.floor(i / row) * (hh + 8), c = i === 0 ? C.gold : i < 12 ? '#12a3a3' : C.blue; cells.push([x, y, s, hh]); box(g, x + 1.5, y, s - 3, hh, 6, b ? c : '#fff', b ? null : c + '55', 1.2); txt(g, b + '', x + s / 2, y + hh / 2 + 1, { size: Math.min(17, s * .72), a: 'center', w: 800, c: b ? '#fff' : c }); });
    [['부호 1', C.gold, 20], ['지수 11', '#0c8585', 78], ['값 52', C.blue, 148]].forEach(([t, c, x]) => txt(g, t, x, 16, { size: 14, c }));
  }
  return d;
}

/* 한글 자모와 유니코드 */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ', hex = n => 'U+' + n.toString(16).toUpperCase().padStart(4, '0');
export function jamo(el) {
  let s = '한글 문서.hwp', k = 0, goal = 0; const d = demo(el, { title: '파일 이름을 풀고 합치기', note: '같은 이름이 두 가지 방법으로 저장되는 모습입니다. 이름을 바꿔 입력해 보세요.', h: w => clamp(w * .4, 230, 300), draw, step: dt => { if (Math.abs(goal - k) < .002) { k = goal; return false; } k += (goal - k) * Math.min(1, dt * 7); return true; } });
  d.pick('저장 방식', ['완성형 (NFC)', '자모로 분리 (NFD)'], 0, p => { goal = p.v; info(); }); d.input('파일 이름', s, v => { s = v.normalize('NFC').slice(0, 12); info(); }).maxLength = 24; if (d.cover) { k = goal = 1; s = '한글'; }
  const info = () => { const t = s.normalize(goal ? 'NFD' : 'NFC'), one = [...s].find(c => c >= '가' && c <= '힣'); d.out({ '눈에 보이는 글자': [...s].length + '자', '저장된 코드': [...t].length + '개', 'UTF-8 크기': new TextEncoder().encode(t).length + '바이트' }); if (one) { const n = one.charCodeAt(0) - 0xac00, a = n / 588 | 0, b = (n % 588) / 28 | 0, c = n % 28; d.say(`'${one}'의 번호: (초성 ${a} × 21 + 중성 ${b}) × 28 + 종성 ${c} + 44032 = ${n + 44032} (${hex(n + 44032)})`); } else d.say(''); }; if (!d.cover) info();
  function draw(g, w, h) {
    const T = [...s], parts = T.map(c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? [[CHO[n / 588 | 0], 0x1100 + (n / 588 | 0)], [JUNG[(n % 588) / 28 | 0], 0x1161 + ((n % 588) / 28 | 0)], ...(n % 28 ? [[JONG[n % 28], 0x11a7 + n % 28]] : [])] : [[c, c.charCodeAt(0)]]; }), tot = parts.reduce((a, p) => a + mix(1, p.length, k), 0), u = Math.min((w - 30) / tot, 92), y = h / 2 - 12; let x = (w - u * tot) / 2;
    T.forEach((c, i) => { const p = parts[i], W = u * mix(1, p.length, k), hot = p.length > 1; if (k < .5 || p.length === 1) { box(g, x + 3, y - u * .62, W - 6, u * 1.24, 14, hot ? '#fff' : '#ffffff88', hot ? C.blue : '#c9dff0', 1.6); g.globalAlpha = p.length > 1 ? 1 - k * 2 : 1; txt(g, c, x + W / 2, y, { size: u * .62, w: 800, a: 'center', c: hot ? C.ink : C.mute }); if (u > 38 && c !== ' ') txt(g, hex(c.charCodeAt(0)), x + W / 2, y + u * .62 + 15, { size: Math.min(12, u * .19), w: 400, a: 'center', c: C.mute }); } if (k > .001 && p.length > 1) { g.globalAlpha = k >= .5 ? 1 : k * 2; p.forEach((q, j) => { const m = u * .5 * (1 - k), cx = mix(x + W / 2, x + u * (j + .5), k); box(g, cx - u / 2 + 3, y - u * .62, u - 6, u * 1.24, 14, ['#d9eefc', '#fff1cf', '#dcf3e6'][j], [C.blue, C.gold, C.green][j], 1.6); txt(g, q[0], cx, y, { size: u * .56, w: 800, a: 'center' }); if (u > 38) txt(g, hex(q[1]), cx, y + u * .62 + 15, { size: Math.min(12, u * .19), w: 400, a: 'center', c: C.mute }); }); } g.globalAlpha = 1; x += W; });
  }
  return d;
}

/* 글꼴 폭과 줄바꿈 */
const PARA = '도면을 확인한 뒤 바뀐 치수를 표로 정리해 주시기 바랍니다. 거실과 침실 사이의 문은 폭을 900mm로 유지하고, 남쪽 창의 높이는 1,200mm로 변경했습니다. 확인이 끝난 파일은 사본으로 저장하고 원본은 그대로 보관합니다. 다음 회의에서는 변경한 내용을 바탕으로 자재의 수량과 일정을 정하겠습니다.';
export function wrap(el) {
  let pad = 36, fitKey = '';
  const d = demo(el, { title: '글꼴의 폭이 줄바꿈을 바꿉니다', note: '같은 글을 원래 글꼴과 폭이 조금 다른 글꼴로 조판했습니다. 붉은 표시는 줄이 달라진 곳입니다.', h: w => w < 560 ? 520 : 330, draw }), K = d.range('바꾼 글꼴의 폭', 94, 106, 102, '%', .5), mode = d.pick('줄을 나누는 기준', ['어절', '글자']);
  function draw(g, w, h) {
    const sm = w < 560, W = sm ? w - 40 : (w - 60) / 2, size = 16, H = sm ? (h - 60) / 2 : h - 40; g.font = `400 ${size}px "Pretendard Subset", Pretendard, sans-serif`;
    const lay = (k, pad) => { const u = mode.v ? [...PARA] : PARA.split(/(?<= )/), L = [[]]; let x = 0; for (const s of u) { const a = g.measureText(s).width * k, b = g.measureText(s.trimEnd()).width * k; if (x + b > W - pad && L.at(-1).length) { if (mode.v && s === ' ') continue; L.push([]); x = 0; } L.at(-1).push([s, x]); x += a; } return L; }, start = L => { let n = 0; return L.map(l => { const s = n; n += l.reduce((a, q) => a + q[0].length, 0); return s; }); }, moved = (a, b) => { const s = new Set(start(a)); return start(b).filter(v => !s.has(v)).length; };
    if (fitKey !== [W, mode.v] + '') { fitKey = [W, mode.v] + ''; pad = 36; for (let q = 36; q < W * .3; q += 3) if (moved(lay(1, q), lay(1.02, q)) > 1) { pad = q; break; } } // 폭이 2%만 달라도 줄이 바뀌는 문단 너비를 고릅니다
    const A = lay(1, pad), B = lay(K.v / 100, pad), sa = new Set(start(A)); let diff = 0;
    [[A, 1, '원래 글꼴'], [B, K.v / 100, `폭 ${K.v}%`]].forEach(([L, k, name], j) => { const x = sm ? 20 : 20 + j * (W + 20), y = sm ? 20 + j * (H + 20) : 20, st = start(L); box(g, x, y, W, H, 8, '#fff'); txt(g, name, x + 18, y + 24, { size: 14, c: j ? C.blue : C.mute }); L.forEach((l, i) => { const ly = y + 52 + i * 26; if (ly > y + H - 8) return; if (j && !sa.has(st[i])) { diff++; box(g, x + 7, ly - 11, 4, 22, 2, C.red); } g.save(); g.translate(x + 18, ly); g.scale(k, 1); txt(g, l.map(q => q[0]).join(''), 0, 0, { size, w: 400, c: j && !sa.has(st[i]) ? '#b3261b' : C.ink }); g.restore(); }); });
    if (!d.cover) d.out({ '원래 줄 수': A.length + '줄', '바뀐 줄 수': B.length + '줄', '줄이 달라진 곳': diff ? [diff + '곳', 'bad'] : '없음' });
  }
  return d;
}

/* 파일의 첫 부분 */
const DWG = { AC1009: 'R11과 R12', AC1012: 'R13', AC1014: 'R14', AC1015: '2000부터 2002', AC1018: '2004부터 2006', AC1021: '2007부터 2009', AC1024: '2010부터 2012', AC1027: '2013부터 2017', AC1032: '2018 이후' }, S8 = s => Uint8Array.from([...s].map(c => c.charCodeAt(0)));
const zip = n => Uint8Array.from([0x50, 0x4b, 3, 4, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, n.length, 0, 0, 0, ...S8(n)]), SAMPLES = [['도면.dwg', S8('AC1032\0\0\0\0\0\0\0\0\0\0\0\0\0\0')], ['보고서.pdf', S8('%PDF-1.7\n%....\n1 0 obj')], ['공문.hwp', Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, ...Array(24).fill(0)])], ['공문.hwpx', Uint8Array.from([...zip('mimetype'), ...S8('application/hwp+zip')])], ['표.xlsx', zip('[Content_Types].xml')], ['사진.png', Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52])]];
function sniff(b) {
  const s = String.fromCharCode(...b.slice(0, 200)); if (/^AC\d{4}/.test(s)) return ['DWG 도면', `버전 표시는 ${s.slice(0, 6)}이고, AutoCAD ${DWG[s.slice(0, 6)] || '의 다른 버전'} 형식입니다.`, 6]; if (s.startsWith('%PDF-')) return ['PDF 문서', `PDF ${s.slice(5, 8)} 규격으로 표시되어 있습니다.`, 8];
  if (b[0] === 0xd0 && b[1] === 0xcf) return ['OLE 복합 파일', '예전 한글(HWP), 워드(DOC), 엑셀(XLS)이 함께 쓰는 형식입니다. 정확한 종류는 안에 든 스트림의 이름을 봐야 합니다.', 8];
  if (s.startsWith('PK\x03\x04')) { if (/application\/hwp\+zip/.test(s)) return ['HWPX 문서', 'ZIP 압축 파일이고, 첫 항목 mimetype에 한글 문서라고 적혀 있습니다.', 4]; if (/Content_Types/.test(s)) return ['MS 오피스 문서', 'ZIP 압축 파일이고, 첫 항목이 [Content_Types].xml입니다. 워드, 엑셀, 파워포인트가 여기에 해당합니다.', 4]; return ['ZIP 압축 파일', '안에 든 파일의 이름을 봐야 정확한 종류를 알 수 있습니다.', 4]; }
  if (s.startsWith('\x89PNG')) return ['PNG 그림', '여덟 바이트의 고정된 표시로 시작합니다.', 8]; if (b[0] === 0xff && b[1] === 0xd8) return ['JPEG 사진', 'FF D8로 시작합니다.', 2]; if (s.startsWith('GIF8')) return ['GIF 그림', s.slice(0, 6) + '로 시작합니다.', 6]; if (s.startsWith('RIFF')) return ['RIFF 파일', 'WebP, WAV 등이 쓰는 형식입니다.', 4]; return ['알 수 없는 형식', '이 그림이 아는 표시로 시작하지 않습니다. 일반 텍스트 파일도 여기에 해당합니다.', 0];
}
export function magic(el) {
  let b = SAMPLES[0][1], name = SAMPLES[0][0]; const d = demo(el, { title: '파일의 첫 32바이트 읽기', note: '예제를 고르거나 가지고 있는 파일을 열어 보세요. 파일은 이 화면 안에서만 읽고 어디로도 보내지 않습니다.', h: w => w < 560 ? 250 : 216, draw });
  SAMPLES.forEach(([n, v]) => d.button(n, () => { name = n; b = v; show(); })); const f = document.createElement('input'); f.type = 'file'; f.hidden = true; f.onchange = async () => { const x = f.files[0]; if (!x) return; b = new Uint8Array(await x.slice(0, 200).arrayBuffer()); name = x.name; show(); d.redraw(); }; d.root.append(f); d.button('내 파일 열기', () => f.click(), true);
  const show = () => { const [k, s] = sniff(b); d.out({ '파일 이름': esc(name.length > 24 ? name.slice(0, 22) + '…' : name), '첫 부분이 말하는 형식': k }); d.say(s); }; if (!d.cover) show();
  function draw(g, w, h) { const [, , n] = sniff(b), sm = w < 560, row = sm ? 8 : 16, s = (w - 40) / row, hh = sm ? 48 : 78, m = 32; for (let i = 0; i < m; i++) { const x = 20 + i % row * s, y = 22 + Math.floor(i / row) * (hh + 8), v = b[i], on = i < n; if (y + hh > h) break; box(g, x + 2, y, s - 4, hh, 9, on ? C.blue : v == null ? '#ffffff66' : '#fff', on ? null : '#c9dff0', 1.2); if (v == null) continue; txt(g, v.toString(16).toUpperCase().padStart(2, '0'), x + s / 2, y + hh * .36, { size: sm ? 15 : 17, w: 800, a: 'center', c: on ? '#fff' : C.ink, mono: true }); txt(g, v > 32 && v < 127 ? String.fromCharCode(v) : '·', x + s / 2, y + hh * .73, { size: sm ? 13 : 15, a: 'center', c: on ? '#cfe4ff' : C.mute, mono: true }); } }
  return d;
}
