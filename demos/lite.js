// lite.js: litehtml에 직접 HTML을 넣어 보는 그림
import { demo, C, clamp, path, box, tag } from './kit.js';
import { engine, Page, paintItem, css } from '../typeset.js';
const SAMPLE = `<style>
  h1 { font-size: 30px; font-weight: 800; margin: 0 }
  p  { line-height: 1.7; margin: 8px 0 }
  .c { background: #dff1fd; border-radius: 16px;
       padding: 18px }
  a  { color: #1b64ff; font-weight: 600 }
</style>
<h1>litehtml이 그린 글</h1>
<p>이 상자의 글을 <b>고쳐 보세요.</b></p>
<div class="c">배경과 모서리도 <a href="#">같은 방식</a>으로
그립니다.</div>`;
export function lite(el) {
  let src = SAMPLE, page = null, wid = 0, ready = false; const d = demo(el, { title: 'litehtml에 직접 써 보기', note: 'HTML을 고치면 바로 위에 litehtml이 그린 결과가 나옵니다. 아래 막대를 움직이면 그리기 명령을 하나씩 따라갈 수 있습니다.', h: w => clamp(w * .45, 270, 380), draw }), N = d.range('그리기 명령', 0, 1, 1, v => `${v}번째`), lines = d.toggle('글자 상자 보기', false); d.input('HTML과 CSS', src, v => { src = v; make(); }, 9).classList.add('code');
  const make = () => { if (!ready || !d.w) return; const w = Math.min(640, d.w - 40), html = `<body style="margin:0"><div style="font:400 17px/1.6 Pretendard;color:#17191d">${src}</div></body>`; page?.close(); page = new Page(html, w); wid = w; N.max(page.items.length); N.v = page.items.length; d.redraw(); }; engine.then(() => { ready = true; make(); }).catch(() => d.say('이 브라우저에서는 litehtml을 불러오지 못했습니다.')); d.ends.push(() => page?.close());
  const name = i => i.t === 'text' ? `글자 "${i.text.length > 12 ? i.text.slice(0, 12) + '…' : i.text}" 위치 ${Math.round(i.x)}, ${Math.round(i.y)}` : i.t === 'img' ? '그림' : i.t === 'ring' ? '테두리' : `상자 ${Math.round(i.w)} × ${Math.round(i.h)}, 색 ${css(i.rgba)}`;
  function draw(g, w, h) { if (!page) { if (ready) make(); return; } if (Math.min(640, w - 40) !== wid) { make(); return; } const x = (w - wid) / 2; g.save(); g.translate(x, 22); page.items.slice(0, N.v).forEach((i, k) => { paintItem(g, i, null, d.redraw); if (lines.v && i.t === 'text') { g.strokeStyle = '#1b64ff66'; g.lineWidth = 1; g.strokeRect(i.x, i.y, i.w, i.h); } if (k === N.v - 1 && N.v < page.items.length) { g.strokeStyle = C.gold; g.lineWidth = 2; g.strokeRect(i.x - 2, i.y - 2, i.w + 4, i.h + 4); } }); g.restore(); if (d.cover) return; const at = page.items[N.v - 1]; d.out({ '명령의 수': page.items.length + '개', '배치와 그리기 준비': page.ms.toFixed(1) + 'ms' }); d.say(at ? `${N.v}번째 명령: ${name(at).replace(/</g, '&lt;')}` : ''); }
  return d;
}
