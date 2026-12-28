// stage.js: draws a litehtml display list with WebGL2. Every word and box is its own object,
// so one layout can be shown as a page, a drawing, a block model or a sheet under a scanner.
import { Page, engine, paint, fontOf, heightOf, solid } from './typeset.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };

// rx tilt, rz turn, ext block height, lift layer gap, wire line drawing, sheet paper mesh, bend crumple
export const MODES = {
  page:    { rx: .34, rz: -.2, zoom: .94, ext: .0, lift: 9, wire: 0, sheet: 0, bend: 0, push: 1 },
  office:  { rx: 0, rz: 0, zoom: 1, ext: 0, lift: 0, wire: 0, sheet: 0, bend: 0, push: .55 },
  cad:     { rx: 0, rz: 0, zoom: .9, ext: 0, lift: 0, wire: 1, sheet: 0, bend: 0, push: 0 },
  solid:   { rx: .92, rz: -.62, zoom: .82, ext: 1, lift: 0, wire: 0, sheet: 0, bend: 0, push: 0 },
  scanner: { rx: .12, rz: .0, zoom: .94, ext: 0, lift: 0, wire: 0, sheet: 1, bend: 1, push: 0 },
};
export function mix(a, b, t) {
  const o = {};
  for (const k in a) o[k] = lerp(a[k], b[k], t);
  // the paper mesh takes over only once the blocks are flat again
  if (a.sheet !== b.sheet) {
    const s = a.sheet ? 1 - t : t, flat = a.sheet ? b : a;
    o.sheet = s > .6 ? 1 : 0;
    o.bend = clamp((s - .6) / .4);
    o.ext = flat.ext * clamp(1 - s / .6);
    o.wire = flat.wire * clamp(1 - s / .6);
    o.lift = flat.lift * clamp(1 - s / .6);
  }
  return o;
}

const HEAD = `#version 300 es
precision highp float;
uniform vec2 uView, uMid, uDoc; uniform vec4 uCam; // rx, rz, zoom, distance
vec4 project(vec3 p) {
  vec3 q = vec3(p.x - uDoc.x * .5, uDoc.y * .5 - p.y, p.z);
  float c = cos(uCam.y), s = sin(uCam.y); q.xy = mat2(c, s, -s, c) * q.xy;
  c = cos(uCam.x); s = sin(uCam.x); q.yz = vec2(q.y * c + q.z * s, q.z * c - q.y * s);
  q *= uCam.z;
  float w = 1. - q.z / uCam.w;
  vec2 ndc = (q.xy + vec2(uMid.x - uView.x * .5, uView.y * .5 - uMid.y) * w) * 2. / uView;
  return vec4(ndc, -q.z / 4000., w);
}`;
const BOX_VS = HEAD + `
layout(location=0) in vec4 aV; layout(location=1) in vec2 aT; // corner, normal | top, face
layout(location=2) in vec4 aR; layout(location=3) in vec4 aZ; layout(location=4) in vec4 aC; layout(location=5) in float aS;
out vec2 vP; flat out vec4 vR, vC; out float vShade; flat out vec2 vK;
void main() {
  vec2 h = aR.zw * .5; float r = aZ.x, face = aT.y, pad = aS > 0. ? aS : 1.5;
  vec2 off = face > .5 ? aV.xy * (h + pad) : aV.xy * (h - r) + aV.zw * r;
  float z = face > .5 ? aZ.y + aZ.z : aZ.y + aZ.z * aT.x;
  if (face < .5 && aZ.z < .3) off = vec2(0.);
  vP = off; vR = vec4(h, r, aZ.w); vC = aC; vK = vec2(face, aS);
  float c = cos(uCam.y), s = sin(uCam.y); vec2 n = mat2(c, s, -s, c) * vec2(aV.z, -aV.w);
  vShade = face > .5 ? 1. : .7 + .2 * dot(n, normalize(vec2(-.8, -.35)));
  gl_Position = project(vec3(aR.xy + h + off, z));
  if (aS > 0.) gl_Position.z = .999 * gl_Position.w; // shadows never hide anything
}`;
const BOX_FS = `#version 300 es
precision highp float;
in vec2 vP; flat in vec4 vR, vC; in float vShade; flat in vec2 vK; uniform float uWire; uniform vec3 uLine; out vec4 o;
void main() {
  vec2 q = abs(vP) - vR.xy + vR.z; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - vR.z;
  if (vK.y > 0.) { float a = vC.a * (1. - uWire) * pow(1. - smoothstep(-vK.y, vK.y, d), 2.); o = vec4(vC.rgb * a, a); return; }
  if (vK.x < .5) { float a = vC.a * (1. - uWire); if (a < .02) discard; o = vec4(vC.rgb * vShade * a, a); return; }
  float f = max(fwidth(d), 1e-4), edge = clamp(.5 - d / f, 0., 1.);
  float ring = edge * clamp(.5 + (d + vR.w) / f, 0., 1.), line = edge * clamp(1.6 + d / f, 0., 1.);
  float a = mix((vR.w > 0. ? ring : edge) * vC.a, line * .95, uWire);
  if (a < .02) discard;
  o = vec4(mix(vC.rgb, uLine, uWire) * a, a);
}`;
const TXT_VS = HEAD + `
layout(location=0) in vec2 aV; layout(location=2) in vec4 aR; layout(location=3) in vec4 aU; layout(location=4) in vec4 aC; layout(location=5) in float aZ;
out vec2 vU; flat out vec4 vC;
void main() { vU = aU.xy + aV * aU.zw; vC = aC; gl_Position = project(vec3(aR.xy + aV * aR.zw, aZ)); gl_Position.z -= .0006 * gl_Position.w; }`;
const TXT_FS = `#version 300 es
precision highp float;
in vec2 vU; flat in vec4 vC; uniform sampler2D uA, uB; uniform float uWire; uniform vec3 uLine; out vec4 o;
void main() { float a = mix(texture(uA, vU, -.6).a * vC.a, texture(uB, vU, -.6).a, uWire); if (a < .01) discard; o = vec4(mix(vC.rgb, uLine, uWire) * a, a); }`;
const SHEET_VS = HEAD + `
layout(location=0) in vec2 aV; uniform float uBend, uBeam, uTime; uniform vec3 uPtr; out vec2 vU; out vec3 vN; out float vRaw;
float fold(vec2 p, vec2 n, float k, float o) { float d = dot(p, n) - o; return sqrt(d * d + .0006) * k; }
vec3 sheet(vec2 v) {
  vec2 p = v * uDoc; vRaw = smoothstep(uBeam - 10., uBeam + 110., p.y) * uBend;
  vec2 c = v - .5;
  float z = fold(c, normalize(vec2(1., .5)), 120., .08) + fold(c, normalize(vec2(-.35, 1.)), 105., .12) - fold(c, normalize(vec2(.8, -1.)), 90., -.1)
    + 26. * sin(c.x * 7. + c.y * 3. + uTime * .6) + 22. * sin(c.y * 9. - c.x * 4. - uTime * .5) + 150. * c.x * c.y;
  float r = distance(p, uPtr.xy); z += uPtr.z * 46. * exp(-r * r / 12000.);
  vec2 q = p + vRaw * vec2(26. * sin(c.y * 5.), 20. * sin(c.x * 5. + 1.));
  return vec3(q, z * vRaw);
}
void main() {
  vec3 a = sheet(aV + vec2(.012, 0.)), b = sheet(aV + vec2(0., .009)), p = sheet(aV);
  vN = cross(a - p, b - p); vU = aV; gl_Position = project(p);
}`;
const SHEET_FS = `#version 300 es
precision highp float;
in vec2 vU; in vec3 vN; in float vRaw; uniform sampler2D uA; uniform float uBeam, uBend; uniform vec2 uDoc; uniform vec3 uGlow; out vec4 o;
void main() {
  vec3 n = normalize(vN); if (n.z < 0.) n = -n;
  vec4 t = texture(uA, vU, -.7);
  float light = clamp(dot(n, normalize(vec3(-.5, -.6, .8))) * 1.2, .3, 1.06);
  vec3 photo = mix(t.rgb, vec3(dot(t.rgb, vec3(.3, .6, .1))), .35) * vec3(.9, .885, .83) * light;
  vec3 c = mix(t.rgb, photo, vRaw);
  float b = (vU.y * uDoc.y - uBeam);
  c += uGlow * uBend * (exp(-abs(b) / 3.) + .45 * exp(-max(b, 0.) / 60.) * step(0., b));
  o = vec4(c, 1.);
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p);
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { p, u };
}

// Each distinct word is rasterised once: filled into one atlas, outlined into a second.
class Atlas {
  constructor(gl, k) {
    this.gl = gl; this.k = k; this.n = 2048; this.map = new Map();
    this.c = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = this.n; return c.getContext('2d'); });
    this.tex = this.c.map(() => gl.createTexture());
    this.reset();
  }
  reset() { this.map.clear(); this.x = this.y = this.row = 0; this.c.forEach(c => c.clearRect(0, 0, this.n, this.n)); this.dirty = true; }
  get(i) {
    const key = i.font + '|' + i.text; let e = this.map.get(key);
    if (e) return e;
    const f = fontOf(i.font), pad = 3, big = Math.min(this.k, (this.n - 20) / (i.w + 8));
    const w = Math.ceil((i.w + pad * 2) * big), h = Math.ceil((i.h + pad * 2) * big);
    if (this.x + w > this.n) { this.x = 0; this.y += this.row + 2; this.row = 0; }
    if (this.y + h > this.n) return null;
    this.c.forEach((c, j) => {
      c.setTransform(big, 0, 0, big, this.x, this.y);
      c.font = f.css; c.textBaseline = 'alphabetic'; c.fillStyle = c.strokeStyle = '#fff';
      if (j && f.size > 22) { c.lineWidth = 1; c.strokeText(i.text, pad, pad + f.ascent); } else c.fillText(i.text, pad, pad + f.ascent);
    });
    e = { u: this.x / this.n, v: this.y / this.n, uw: w / this.n, vh: h / this.n, pad, w: w / big, h: h / big };
    this.map.set(key, e); this.x += w + 2; this.row = Math.max(this.row, h); this.dirty = true;
    return e;
  }
  upload() {
    if (!this.dirty) return; this.dirty = false;
    this.tex.forEach((t, j) => texImage(this.gl, t, this.c[j].canvas));
  }
}
function texImage(gl, t, canvas) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const x = gl.getExtension('EXT_texture_filter_anisotropic');
  if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}

export class Stage {
  // opts: html, width, mode, line (drawing colour), glow, place(w,h) -> {x,y,w,h}, paper, dims, orbit, onTap, onLink, onLayout
  constructor(el, opts) {
    this.el = el; this.o = { paper: true, scatter: true, line: [1, 1, 1], glow: [.25, 1, .7], ...opts };
    this.gc = el.appendChild(document.createElement('canvas'));
    this.oc = el.appendChild(document.createElement('canvas'));
    this.gc.setAttribute('role', 'img'); this.gc.setAttribute('aria-label', opts.label || 'litehtml이 그린 문서');
    this.oc.setAttribute('aria-hidden', 'true');
    const m = opts.mode || 'page'; this.v = { ...(typeof m === 'string' ? MODES[m] : m) }; this.goal = { ...this.v };
    this.ptr = { x: 0, y: 0, in: 0, on: false, sx: -1, sy: -1 }; this.turn = { rz: 0, rx: 0 };
    this.nodes = []; this.beam = 0; this.beamGoal = null; this.crumple = 1; this.t = 0; this.seen = false; this.dead = false;
    this.ac = new AbortController();
    engine.then(() => this.dead || this.boot()).catch(e => { console.error(e); this.fail(); });
  }
  fail() { this.el.classList.add('no-engine'); }
  boot() {
    const gl = this.gl = this.gc.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    this.page = new Page(this.o.html, this.o.width);
    if (!gl) { this.flat = true; }
    else this.initGL();
    this.ctx = this.oc.getContext('2d');
    this.sync(!still.matches && this.o.scatter);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.el); this.size();
    this.io = new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; this.wake(); }); this.io.observe(this.el);
    this.bind(); this.el.classList.add('ready'); this.ready = true;
    this.o.onReady?.(this); this.o.onLayout?.(this.page);
  }
  initGL() {
    const gl = this.gl;
    this.pBox = program(gl, BOX_VS, BOX_FS); this.pTxt = program(gl, TXT_VS, TXT_FS); this.pSheet = program(gl, SHEET_VS, SHEET_FS);
    const buf = (d, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, d, gl.STATIC_DRAW); return b; };
    // rounded prism: wall strip then lid
    const v = [], C = [[1, 1], [-1, 1], [-1, -1], [1, -1]], S = 6, ring = [];
    C.forEach(([a, b], q) => { for (let i = 0; i <= S; i++) { const g = (q + i / S) * Math.PI / 2; ring.push([a, b, Math.cos(g), Math.sin(g)]); } });
    ring.forEach((p, i) => { const n = ring[(i + 1) % ring.length]; for (const [r, t] of [[p, 0], [n, 0], [p, 1], [p, 1], [n, 0], [n, 1]]) v.push(...r, t, 0); });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) v.push(a, b, a, b, 1, 1);
    this.boxN = v.length / 6;
    const attr = (loc, n, stride, off, div) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, off * 4); gl.vertexAttribDivisor(loc, div); };
    this.vBox = gl.createVertexArray(); gl.bindVertexArray(this.vBox);
    buf(new Float32Array(v)); attr(0, 4, 6, 0, 0); attr(1, 2, 6, 4, 0);
    this.iBox = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.iBox); attr(2, 4, 13, 0, 1); attr(3, 4, 13, 4, 1); attr(4, 4, 13, 8, 1); attr(5, 1, 13, 12, 1);
    this.vTxt = gl.createVertexArray(); gl.bindVertexArray(this.vTxt);
    buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); attr(0, 2, 2, 0, 0);
    this.iTxt = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.iTxt); attr(2, 4, 13, 0, 1); attr(3, 4, 13, 4, 1); attr(4, 4, 13, 8, 1); attr(5, 1, 13, 12, 1);
    this.vSheet = gl.createVertexArray(); gl.bindVertexArray(this.vSheet);
    const gx = 56, gy = 76, g = [], ix = [];
    for (let y = 0; y <= gy; y++) for (let x = 0; x <= gx; x++) g.push(x / gx, y / gy);
    for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) { const a = y * (gx + 1) + x, b = a + gx + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    buf(new Float32Array(g)); attr(0, 2, 2, 0, 0); buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); this.sheetN = ix.length;
    gl.bindVertexArray(null);
    this.sheetTex = gl.createTexture(); this.sheetCv = document.createElement('canvas');
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  size() {
    const r = this.el.getBoundingClientRect(); if (!r.width) return;
    this.W = r.width; this.H = r.height; this.dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of [this.gc, this.oc]) { c.width = Math.round(this.W * this.dpr); c.height = Math.round(this.H * this.dpr); }
    this.wake();
  }
  // Fit the page into the free area next to the copy.
  fit() {
    const a = this.o.place ? this.o.place(this.W, this.H) : { x: 0, y: 0, w: this.W, h: this.H };
    const tw = Math.max(this.page.w, this.o.fitW || 0), th = Math.max(this.page.h, this.o.fitH || 0);
    this.mid = [a.x + a.w / 2, a.y + a.h / 2]; this.k = Math.min(a.w / tw, a.h / th, 1.5);
  }

  /* document -> scene */
  sync(scatter) {
    const was = new Map(); this.nodes.forEach(n => was.set(n.key, n));
    const count = {}, boxes = [];
    this.nodes = this.page.items.filter(i => i.t !== 'img').map((i, idx) => {
      const base = i.t === 'text' ? 't' + i.text : i.t + (i.line ? 'l' : ''), key = base + '#' + (count[base] = (count[base] || 0) + 1);
      let n = was.get(key);
      if (!n) {
        n = { key, x: i.x, y: i.y, w: i.w, h: i.h, dx: 0, dy: 0, dz: 0, vx: 0, vy: 0, vz: 0, up: 0, a: scatter ? 0 : this.t ? 0 : 1 };
        if (scatter) { const g = Math.random() * 6.28, r = 200 + Math.random() * 500; n.dx = Math.cos(g) * r; n.dy = Math.sin(g) * r; n.dz = Math.random() * 500; }
      }
      n.i = i; n.high = i.t === 'box' && !i.line ? heightOf(i.rgba) : 0;
      const c = (solid(i.rgba)); n.c = [c >>> 24, c >>> 16 & 255, c >>> 8 & 255, c & 255].map(v => v / 255);
      n.up0 = null;
      const mx = i.x + i.w / 2, my = i.y + i.h / 2;
      for (let j = boxes.length; j--;) { const b = boxes[j].i; if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { n.up0 = boxes[j]; break; } }
      if (i.t === 'box' && !i.line) boxes.push(n);
      return n;
    });
    this.boxes = boxes; this.sheetOld = true;
    this.wake();
  }
  set(html, width = this.page.w) { this.page.open(html); this.page.layout(width); this.sync(); this.o.onLayout?.(this.page); }
  reflow(width) { this.page.layout(width); this.sync(); this.o.onLayout?.(this.page); }
  mode(m, now) { this.goal = { ...(typeof m === 'string' ? MODES[m] : m) }; if (now || still.matches) this.v = { ...this.goal }; this.wake(); }
  burst(x, y) {
    if (still.matches) return;
    for (const n of this.nodes) { const a = n.i.x + n.i.w / 2 - x, b = n.i.y + n.i.h / 2 - y, d = Math.hypot(a, b) + 30, f = 260000 / (d + 120); n.vx += a / d * f; n.vy += b / d * f; n.vz += f * (.4 + Math.random()); }
    this.wake();
  }

  /* pointer */
  bind() {
    const on = (t, k, f, o) => t.addEventListener(k, f, { signal: this.ac.signal, ...o });
    const spot = e => { const r = this.el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    on(this.el, 'pointermove', e => {
      const [sx, sy] = spot(e); Object.assign(this.ptr, { sx, sy, on: true });
      if (this.drag) {
        if (this.drag.edge) this.o.onEdge(clamp(this.drag.w + (sx - this.drag.sx) * 2 / this.scale(), this.o.minW || 240, this.o.maxW || 900));
        else { this.turn.rz = this.drag.rz + (sx - this.drag.sx) * .006; this.turn.rx = clamp(this.drag.rx - (sy - this.drag.sy) * .005, -.75, .45); }
      }
      this.locate();
      let cur = this.onEdge() ? 'ew-resize' : this.o.orbit ? 'grab' : this.o.onTap ? 'pointer' : '';
      if (this.page.over(this.ptr.x, this.ptr.y, c => { if (c === 'pointer') cur = c; })) this.sync();
      this.el.style.cursor = cur; this.wake();
    });
    on(this.el, 'pointerleave', () => { this.ptr.on = false; if (this.page.leave()) this.sync(); this.wake(); });
    on(this.el, 'pointerdown', e => {
      if (e.target.closest('a,button,input,textarea,label')) return;
      const [sx, sy] = spot(e); Object.assign(this.ptr, { sx, sy, on: true }); this.locate();
      this.down = [sx, sy];
      const edge = this.onEdge();
      if (edge || this.o.orbit) { this.drag = { sx, sy, edge, w: this.page.w, ...this.turn }; this.el.setPointerCapture(e.pointerId); }
    });
    on(window, 'pointerup', e => {
      this.drag = null; if (!this.down) return;
      const [sx, sy] = spot(e), still = Math.hypot(sx - this.down[0], sy - this.down[1]) < 6; this.down = null;
      if (!still) return;
      this.locate(); const { x, y } = this.ptr;
      let went = false; this.page.click(x, y, u => { went = true; this.o.onLink?.(u); });
      if (!went) this.o.onTap ? this.o.onTap(x, y, this) : this.v.push > 0 && this.burst(x, y);
      if (e.pointerType === 'touch') this.ptr.on = false;
    });
    on(window, 'pointercancel', () => { this.drag = this.down = null; this.ptr.on = false; });
  }
  onEdge() { return !!this.o.onEdge && this.edged() && Math.abs(this.ptr.x - this.page.w) < 18 / this.scale() + 6 && this.ptr.y > 0 && this.ptr.y < this.page.h; }
  edged() { const v = this.v; return v.wire < .1 && v.ext < .1 && !v.sheet; }
  scale() { return this.k * this.v.zoom; }
  angles() {
    const p = this.ptr, calm = still.matches ? 0 : this.v.wire || this.v.sheet ? .25 : 1, px = p.in * ((p.sx / this.W) - .5) || 0, py = p.in * ((p.sy / this.H) - .5) || 0;
    const free = clamp((this.v.rx + Math.abs(this.v.rz)) * 1.4 + .12) * calm;
    return [this.v.rx + this.turn.rx - py * .3 * free, this.v.rz + this.turn.rz + px * .36 * free];
  }
  project(x, y, z = 0) {
    const [rx, rz] = this.cam, k = this.scale(); let a = x - this.page.w / 2, b = this.page.h / 2 - y, c = z, s, t;
    s = Math.sin(rz); t = Math.cos(rz); [a, b] = [a * t - b * s, a * s + b * t];
    s = Math.sin(rx); t = Math.cos(rx); [b, c] = [b * t + c * s, c * t - b * s];
    const w = 1 - c * k / 1800; return [this.mid[0] + a * k / w, this.mid[1] - b * k / w];
  }
  // Invert the projection on the page plane by solving its homography.
  locate() {
    if (!this.cam) return;
    const [rx, rz] = this.cam, k = this.scale(), X = (this.ptr.sx - this.mid[0]) / k, Y = (this.mid[1] - this.ptr.sy) / k;
    const s = Math.sin(rx), t = Math.cos(rx), b = Y / (t - Y * s * k / 1800), a = X * (1 + b * s * k / 1800);
    const c = Math.cos(-rz), d = Math.sin(-rz);
    this.ptr.x = a * c - b * d + this.page.w / 2; this.ptr.y = this.page.h / 2 - (a * d + b * c);
  }

  /* frame */
  wake() { if (!this.raf && this.seen && !this.dead) { this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); } }
  frame(now) {
    this.raf = 0; if (this.dead || !this.seen || !this.W) return;
    const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : .016; this.last = now; this.t += dt;
    const moving = this.step(dt); this.render(); this.o.onFrame?.(this);
    if (moving || !still.matches) this.raf = requestAnimationFrame(t => this.frame(t));
  }
  step(dt) {
    const e = still.matches ? 1 : 1 - Math.exp(-dt * 7), p = this.ptr, v = this.v; let busy = 0;
    for (const k in v) { v[k] = Math.abs(this.goal[k] - v[k]) < 1e-3 ? this.goal[k] : lerp(v[k], this.goal[k], k === 'sheet' ? 1 : e); if (v[k] !== this.goal[k]) busy = 1; }
    this.fit(); p.in = lerp(p.in, p.on ? 1 : 0, e); this.cam = this.angles(); if (p.on) this.locate();
    const push = v.push * (still.matches ? 0 : 1), s = Math.exp(-dt * 7);
    for (const n of this.nodes) {
      const i = n.i; n.x = lerp(n.x, i.x, e); n.y = lerp(n.y, i.y, e); n.w = i.t === 'text' ? i.w : lerp(n.w, i.w, e); n.h = lerp(n.h, i.h, e); n.a = lerp(n.a, 1, e);
      let fx = 0, fy = 0, fz = 0;
      if (p.on && push && i.t === 'text') {
        const ax = i.x + i.w / 2 - p.x, ay = i.y + i.h / 2 - p.y, d2 = ax * ax + ay * ay, f = Math.exp(-d2 / 7000) * push, d = Math.sqrt(d2) + 8;
        fx = ax / d * f * 1500; fy = ay / d * f * 1500; fz = f * 3200;
      }
      n.vx = (n.vx + (fx - n.dx * 46) * dt) * s; n.vy = (n.vy + (fy - n.dy * 46) * dt) * s; n.vz = (n.vz + (fz - n.dz * 46) * dt) * s;
      n.dx += n.vx * dt; n.dy += n.vy * dt; n.dz += n.vz * dt;
      let up = 0;
      if (n.high && p.on && !this.drag) { const ax = i.x + i.w / 2 - p.x, ay = i.y + i.h / 2 - p.y; up = 46 * Math.exp(-(ax * ax + ay * ay) / 9000); }
      n.up = lerp(n.up, up, e); if (Math.abs(n.vx) + Math.abs(n.vy) + Math.abs(n.vz) > .5) busy = 1;
      n.tall = i.t === 'box' && !i.line ? (n.high ? n.high + n.up : 2) * v.ext : 0;
      const u = n.up0; n.z = u ? u.top + v.lift + .05 : .1; n.top = n.z + n.tall;
    }
    if (v.sheet) {
      const h = this.page.h, run = this.beamGoal ?? (p.on && this.o.beamFollows !== false ? p.y : still.matches ? h * .55 : h * (.5 - .62 * Math.cos(this.t * .7)));
      this.beam = lerp(this.beam, clamp(run, -120, h + 40), 1 - Math.exp(-dt * 5)); busy = 1;
    }
    return busy;
  }
  render() {
    if (this.flat) return this.renderFlat();
    const gl = this.gl, v = this.v, P = this.page, k = this.dpr;
    gl.viewport(0, 0, this.gc.width, this.gc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const use = q => { gl.useProgram(q.p); gl.uniform2f(q.u.uView, this.W, this.H); gl.uniform2f(q.u.uMid, ...this.mid); gl.uniform2f(q.u.uDoc, P.w, P.h); gl.uniform4f(q.u.uCam, this.cam[0], this.cam[1], this.scale(), 1800); if (q.u.uWire) gl.uniform1f(q.u.uWire, v.wire); if (q.u.uLine) gl.uniform3f(q.u.uLine, ...this.o.line); };
    const box = [];
    if (this.o.paper) {
      const d = 14 + v.lift * 2 + v.ext * 10;
      box.push(-10, 10 + d, P.w + 20, P.h, 20, -d - 2, 0, 0, .03, .05, .12, v.sheet ? .3 : .2, 44);
      if (!v.sheet) box.push(0, 0, P.w, P.h, this.o.radius ?? 10, -8 * v.ext - .5, 8 * v.ext + .4, 0, 1, 1, 1, 1, 0);
    }
    const txt = [];
    if (!v.sheet) {
      const want = clamp(Math.ceil(this.scale() * k * 1.15), 2, 4);
      if (!this.atlas || this.atlas.k < want) { if (this.atlas) this.atlas.tex.forEach(t => gl.deleteTexture(t)); this.atlas = new Atlas(gl, want); }
      for (let pass = 0; pass < 2; pass++) {
        txt.length = 0; let full = false;
        for (const n of this.nodes) if (n.i.t === 'text') {
          const g = this.atlas.get(n.i); if (!g) { full = true; break; }
          const z = 1 + n.dz / 900;
          txt.push(n.x + n.dx - g.pad * z, n.y + n.dy - g.pad * z, g.w * z, g.h * z, g.u, g.v, g.uw, g.vh, n.c[0], n.c[1], n.c[2], n.c[3] * n.a, n.z + n.dz + .2);
        }
        if (!full) break; this.atlas.reset();
      }
      for (const n of this.nodes) if (n.i.t !== 'text') box.push(n.x + n.dx * .25, n.y + n.dy * .25, n.w, n.h, n.i.r, n.z + n.dz * .2, n.tall, n.i.t === 'ring' ? n.i.bw : 0, n.c[0], n.c[1], n.c[2], n.c[3] * n.a, 0);
    }
    use(this.pBox); gl.bindVertexArray(this.vBox); gl.bindBuffer(gl.ARRAY_BUFFER, this.iBox); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(box), gl.DYNAMIC_DRAW);
    if (box.length) gl.drawArraysInstanced(gl.TRIANGLES, 0, this.boxN, box.length / 13);
    if (txt.length) {
      this.atlas.upload(); use(this.pTxt); gl.depthMask(false);
      this.atlas.tex.forEach((t, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.uniform1i(this.pTxt.u.uA, 0); gl.uniform1i(this.pTxt.u.uB, 1); gl.activeTexture(gl.TEXTURE0);
      gl.bindVertexArray(this.vTxt); gl.bindBuffer(gl.ARRAY_BUFFER, this.iTxt); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(txt), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, txt.length / 13); gl.depthMask(true);
    }
    if (v.sheet) {
      gl.activeTexture(gl.TEXTURE0);
      if (this.sheetOld) {
        this.sheetOld = false; const c = this.sheetCv, s = 2; c.width = P.w * s; c.height = Math.ceil(P.h * s);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.setTransform(s, 0, 0, s, 0, 0); paint(x, P); texImage(gl, this.sheetTex, c);
      }
      use(this.pSheet); const u = this.pSheet.u; gl.bindTexture(gl.TEXTURE_2D, this.sheetTex); gl.uniform1i(u.uA, 0);
      gl.uniform1f(u.uBend, v.bend * this.crumple); gl.uniform1f(u.uBeam, this.beam); gl.uniform1f(u.uTime, still.matches ? 0 : this.t);
      gl.uniform3f(u.uPtr, this.ptr.x, this.ptr.y, this.ptr.in); gl.uniform3f(u.uGlow, ...this.o.glow);
      gl.bindVertexArray(this.vSheet); gl.drawElements(gl.TRIANGLES, this.sheetN, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null); this.overlay();
  }
  renderFlat() {
    const c = this.ctx, k = this.scale() * this.dpr, P = this.page; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.oc.width, this.oc.height);
    c.setTransform(k, 0, 0, k, this.mid[0] * this.dpr - P.w * k / 2, this.mid[1] * this.dpr - P.h * k / 2);
    c.fillStyle = '#fff'; c.fillRect(0, 0, P.w, P.h); paint(c, P);
  }

  /* drafting and recognition marks, taken straight from the layout */
  overlay() {
    const c = this.ctx, v = this.v, P = this.page; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H);
    if (v.wire > .02) this.draft(c, v.wire, P);
    if (v.sheet && v.bend > .5) {
      c.strokeStyle = 'rgba(0,150,105,.75)'; c.lineWidth = 1; let n = 0, all = 0; c.beginPath();
      for (const i of P.items) if (i.t === 'text') { all++; if (i.y + i.h < this.beam - 12) { n++; const q = [this.project(i.x - 2, i.y), this.project(i.x + i.w + 2, i.y), this.project(i.x + i.w + 2, i.y + i.h), this.project(i.x - 2, i.y + i.h)]; c.moveTo(...q[0]); q.slice(1).forEach(a => c.lineTo(...a)); c.closePath(); } }
      c.stroke(); this.read = [n, all];
    }
    if (this.o.onEdge && this.edged()) {
      const a = this.project(P.w + 9, P.h / 2 - 26), b = this.project(P.w + 9, P.h / 2 + 26);
      c.strokeStyle = this.onEdge() || this.drag?.edge ? '#1b64da' : '#8b95a1'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.lineCap = 'butt';
    }
  }
  draft(c, a, P) {
    const rgb = this.o.line.map(v => Math.round(v * 255)).join(), ink = o => `rgba(${rgb},${o * a})`;
    const O = this.project(0, 0), s = this.project(1, 0)[0] - O[0], g = 20 * s; c.lineWidth = 1;
    for (const [step, o] of [[g, .07], [g * 5, .13]]) {
      c.strokeStyle = ink(o); c.beginPath();
      for (let x = O[0] % step; x < this.W; x += step) { c.moveTo(x, 0); c.lineTo(x, this.H); }
      for (let y = O[1] % step; y < this.H; y += step) { c.moveTo(0, y); c.lineTo(this.W, y); }
      c.stroke();
    }
    c.font = '600 13px "Pretendard Subset", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const unit = this.o.unit || (n => Math.round(n) + '');
    const dim = (x1, y1, x2, y2, off, len, strong) => {
      const p = this.project(x1, y1), q = this.project(x2, y2), flat = Math.abs(p[1] - q[1]) < 1; const L = flat ? q[0] - p[0] : q[1] - p[1]; if (L < 30) return;
      c.strokeStyle = c.fillStyle = ink(strong ? 1 : .75); c.beginPath();
      if (flat) { const y = p[1] + off; c.moveTo(p[0], p[1] + Math.sign(off) * 3); c.lineTo(p[0], y + Math.sign(off) * 4); c.moveTo(q[0], p[1] + Math.sign(off) * 3); c.lineTo(q[0], y + Math.sign(off) * 4); c.moveTo(p[0], y); c.lineTo(q[0], y); for (const x of [p[0], q[0]]) { c.moveTo(x - 4, y + 4); c.lineTo(x + 4, y - 4); } }
      else { const x = p[0] + off; c.moveTo(p[0] + Math.sign(off) * 3, p[1]); c.lineTo(x + Math.sign(off) * 4, p[1]); c.moveTo(p[0] + Math.sign(off) * 3, q[1]); c.lineTo(x + Math.sign(off) * 4, q[1]); c.moveTo(x, p[1]); c.lineTo(x, q[1]); for (const y of [p[1], q[1]]) { c.moveTo(x - 4, y + 4); c.lineTo(x + 4, y - 4); } }
      c.stroke(); const text = unit(len), w = c.measureText(text).width + 10, tx = flat ? (p[0] + q[0]) / 2 : p[0] + off, ty = flat ? p[1] + off : (p[1] + q[1]) / 2;
      c.save(); c.translate(tx, ty); if (!flat) c.rotate(-Math.PI / 2); c.fillStyle = this.o.ground || '#1240e6'; c.globalAlpha = a; c.fillRect(-w / 2, -8, w, 16); c.fillStyle = ink(1); c.fillText(text, 0, .5); c.restore();
    };
    dim(0, 0, P.w, 0, -24, P.w); dim(0, 0, 0, P.h, -24, P.h);
    const p = this.ptr; if (!p.on || a < .6) return;
    c.strokeStyle = ink(.5); c.setLineDash([8, 5]); c.beginPath(); c.moveTo(p.sx, 0); c.lineTo(p.sx, this.H); c.moveTo(0, p.sy); c.lineTo(this.W, p.sy); c.stroke(); c.setLineDash([]);
    const hit = P.items.filter(i => p.x >= i.x && p.x <= i.x + i.w && p.y >= i.y && p.y <= i.y + i.h && i.w > 12 && i.h > 8).sort((m, n) => m.w * m.h - n.w * n.h)[0];
    if (hit) {
      const q = this.project(hit.x, hit.y), r = this.project(hit.x + hit.w, hit.y + hit.h);
      c.fillStyle = ink(.14); c.fillRect(q[0], q[1], r[0] - q[0], r[1] - q[1]);
      dim(hit.x, hit.y, hit.x + hit.w, hit.y, -14, hit.w, true); dim(hit.x + hit.w, hit.y, hit.x + hit.w, hit.y + hit.h, 14, hit.h, true);
    }
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro?.disconnect(); this.io?.disconnect(); this.page?.close(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.el.replaceChildren(); }
}
