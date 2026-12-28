// typeset.js: runs litehtml and turns its draw callbacks into a display list.
// A Page is { w, h, items: [{t:'box'|'ring'|'text', x, y, w, h, ...}] } in document pixels.
import { picture, loaded } from './pics.js';
const fonts = [null], // litehtml treats font handle 0 as "no font"
  fontIds = new Map(), widths = new Map();
const pen = document.createElement('canvas').getContext('2d');
let sink = null, onLink = null, onCursor = null, M = null;

const STACK = '"Pretendard Subset", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace, "Pretendard Subset"';

const host = {
  font(family, size, weight, italic) {
    const css = `${italic ? 'italic ' : ''}${weight} ${size}px ${/mono/i.test(family) ? MONO : STACK}`;
    if (!fontIds.has(css)) {
      pen.font = css;
      fontIds.set(css, fonts.length);
      fonts.push({ css, size, ascent: size * .95, descent: size * .25, xHeight: size * .52, ch: pen.measureText('0').width });
    }
    const id = fontIds.get(css);
    return { id, ...fonts[id] };
  },
  width(text, id) {
    const key = id + '|' + text;
    let w = widths.get(key);
    if (w === undefined) {
      pen.font = fonts[id].css;
      if (widths.size > 20000) widths.clear();
      widths.set(key, w = pen.measureText(text).width);
    }
    return w;
  },
  text(text, font, rgba, x, y, w, h, deco) {
    sink.push({ t: 'text', text, font, rgba, x, y, w, h });
    if (deco & 1) sink.push({ t: 'box', rgba, x, y: y + fonts[font].ascent + 2, w, h: 1.2, r: 0, line: true });
  },
  box(rgba, x, y, w, h, r, root) {
    if (!root && w > 0 && h > 0) sink.push({ t: 'box', rgba, x, y, w, h, r: Math.min(r, w / 2, h / 2) });
  },
  border(side, rgba, x, y, w, h, bw, r) {
    if (side === 4) return sink.push({ t: 'ring', rgba, x, y, w, h, bw, r: Math.min(r, w / 2, h / 2) });
    const e = [[x, y, w, bw], [x + w - bw, y, bw, h], [x, y + h - bw, w, bw], [x, y, bw, h]][side];
    sink.push({ t: 'box', rgba, x: e[0], y: e[1], w: e[2], h: e[3], r: 0, line: true });
  },
  image: picture,
  picture(id, x, y, w, h, r) { sink.push({ t: 'img', id, x, y, w, h, r }); },
  link(url) { onLink?.(url); },
  cursor(c) { onCursor?.(c); },
};

export const engine = (async () => {
  const [mod] = await Promise.all([
    new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'litehtml.js'; s.onload = () => ok(window.createLitehtml({ host })); s.onerror = no;
      document.head.append(s);
    }),
    ...[400, 600, 800].map(w => document.fonts.load(`${w} 20px "Pretendard Subset"`, '순수 A1').catch(() => {})),
  ]);
  return M = mod;
})();

export const fontOf = id => fonts[id];
export const css = rgba => `rgba(${rgba >>> 24},${rgba >>> 16 & 255},${rgba >>> 8 & 255},${(rgba & 255) / 255})`;
// Convention used by the 3D view: an alpha between 0x40 and 0xfe is read as a height, not as opacity.
export const heightOf = rgba => { const a = rgba & 255; return a >= 64 && a < 255 ? 255 - a : 0; };
export const solid = rgba => heightOf(rgba) ? (rgba | 255) >>> 0 : rgba;

export class Page {
  constructor(html, width) {
    this.open(html);
    this.layout(width);
  }
  open(html) {
    const old = this.ptr, s = M.stringToNewUTF8(html);
    this.ptr = M._lh_open(s, 800, 800);
    M._free(s);
    if (old) M._lh_close(old);
  }
  layout(width) {
    const t = performance.now();
    this.w = width;
    this.h = M._lh_layout(this.ptr, width);
    this.draw();
    this.ms = performance.now() - t;
  }
  draw() { sink = this.items = []; M._lh_draw(this.ptr); sink = null; }
  // litehtml resolves :hover itself; returns true when something needs repainting
  over(x, y, cursor) {
    onCursor = cursor;
    const hit = M._lh_over(this.ptr, x, y);
    onCursor = null;
    if (hit) this.draw();
    return !!hit;
  }
  leave() { if (M._lh_leave(this.ptr)) { this.draw(); return true; } }
  // the page may be replaced in response, so answer only after litehtml has returned
  click(x, y, go) { let to = null; onLink = u => { to = u; }; M._lh_click(this.ptr, x, y); onLink = null; if (to !== null) go(to); }
  close() { if (this.ptr) M._lh_close(this.ptr); this.ptr = 0; }
}

// Plain 2D replay: used for the scanner texture, small illustrations and the article reader.
export function paint(ctx, page) { for (const i of page.items) paintItem(ctx, i); }
export function paintItem(ctx, i, ink, again) {
  if (i.t === 'img') {
    const im = loaded(i.id, again);
    ctx.save(); ctx.beginPath(); ctx.roundRect(i.x, i.y, i.w, i.h, i.r); ctx.clip();
    if (im) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, i.x, i.y, i.w, i.h); } else if (!i.quiet) { ctx.fillStyle = '#e3e6ea'; ctx.fillRect(i.x, i.y, i.w, i.h); }
    ctx.restore();
  } else {
    ctx.fillStyle = ctx.strokeStyle = ink || css(solid(i.rgba));
    if (i.t === 'text') {
      ctx.font = fonts[i.font].css;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(i.text, i.x, i.y + fonts[i.font].ascent);
    } else if (i.t === 'box') {
      ctx.beginPath(); ctx.roundRect(i.x, i.y, i.w, i.h, i.r); ctx.fill();
    } else {
      ctx.lineWidth = i.bw; ctx.beginPath();
      ctx.roundRect(i.x + i.bw / 2, i.y + i.bw / 2, i.w - i.bw, i.h - i.bw, Math.max(0, i.r - i.bw / 2)); ctx.stroke();
    }
  }
}

// Draws an HTML string into a canvas at the canvas' own CSS width.
export function drawInto(canvas, html, fixed) {
  const box = canvas.clientWidth, w = fixed || box, k = Math.min(3, devicePixelRatio || 1) * box / w;
  const page = new Page(html, w);
  canvas.width = Math.round(w * k);
  canvas.height = Math.min(16000, Math.round(page.h * k));
  canvas.style.aspectRatio = `${w} / ${page.h}`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(k, 0, 0, k, 0, 0);
  paint(ctx, page);
  return page;
}
