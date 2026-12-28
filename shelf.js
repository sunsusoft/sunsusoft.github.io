// shelf.js: 블로그 첫 화면. 글의 표지들이 바다 위를 천천히 돕니다. 끌면 돌아가고 누르면 글이 열립니다.
import { SEA } from './film.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, RIP = 6;
const F = 30 / 36, A = 16 / 9, PIT = Math.atan(1.42 / 15), SP = Math.sin(PIT), CP = Math.cos(PIT), EYE = [0, -15, 2.6], HOR = .645; // 바탕을 렌더링한 카메라와 같은 값
const BV = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
const BF = `precision highp float;varying vec2 v;uniform sampler2D A;uniform vec4 V;
vec3 tex(vec2 q){return texture2D(A,clamp(q,.001,.999)).rgb;}
${SEA}
void main(){vec2 q=(v-V.xy)/V.zw;vec3 c=tex(q);float d=(q.y-${HOR})/${(1 - HOR).toFixed(3)};if(d>0.)c=water(q,c,d,smoothstep(0.,.03,d));gl_FragColor=vec4(c+(h1(gl_FragCoord.xy+T)-.5)/255.,1.);}`;
const CV = `#version 300 es
in vec2 a;in vec3 p;in vec4 r;in vec3 e;uniform vec4 V;uniform float flip;out vec2 u;out float z,far;flat out vec3 E;
void main(){float cy=cos(r.x),sy=sin(r.x),ct=cos(r.y),st=sin(r.y);vec3 R=vec3(cy,sy,0.),N=vec3(sy,-cy,0.),U=vec3(N.xy*st,ct);vec3 w=p+R*a.x*r.z+U*a.y*r.z*.625;z=w.z;if(flip>0.)w.z=-w.z;
vec3 d=w-vec3(${EYE.map(x => x.toFixed(2)).join(',')});float f=d.y*${CP.toFixed(5)}+d.z*${SP.toFixed(5)},h=-d.y*${SP.toFixed(5)}+d.z*${CP.toFixed(5)};far=f;u=a+.5;E=e;
vec2 q=vec2(.5*f+${F.toFixed(5)}*d.x,.5*f-${(F * A).toFixed(5)}*h);vec2 s=V.xy*f+q*V.zw;gl_Position=vec4(s.x*2.-f,f-s.y*2.,0.,f);}`;
const CF = `#version 300 es
precision highp float;in vec2 u;in float z,far;flat in vec3 E;uniform sampler2D A;uniform float flip,T,rows;out vec4 o;
void main(){if(z<0.)discard;vec2 q=u;bool back=!gl_FrontFacing;if(flip>0.)back=!back;if(back)q.x=1.-q.x;vec2 g=(q-.5)*vec2(1.,.625),b=abs(g)-vec2(.5,.3125)+.05;float s=length(max(b,0.))+min(max(b.x,b.y),0.)-.05,w=max(fwidth(s),1e-4),al=1.-smoothstep(-w,w*.4,s);if(al<=.003)discard;
if(flip>0.)q.x+=sin(z*26.+T*2.4+E.x)*.03*(.4+z*.3);vec2 c=vec2(mod(E.x,15.),floor(E.x/15.));vec2 t=(c+vec2(clamp(q.x,.01,.99),1.-clamp(q.y,.01,.99)))/vec2(15.,rows);vec3 k=textureGrad(A,t,dFdx(u)/vec2(15.,rows),dFdy(u)/vec2(15.,rows)).rgb;
float fog=smoothstep(8.,25.,far);vec3 sky=vec3(.70,.86,1.);k=mix(k,sky,fog*.42+(back?.22:0.));k=mix(k,sky,E.y);k+=(1.-smoothstep(0.,.012,-s))*.16+E.z*.05;if(flip>0.){al*=.42*exp(-z*.42);k=mix(k,vec3(.35,.66,1.),.35);}al*=1.-E.y;o=vec4(k*al,al);}`;

export class Shelf {
  constructor(el, posts, o = {}) {
    this.el = el; this.o = o; this.posts = posts; this.ac = new AbortController(); this.spin = 0; this.vel = 0; this.T = 0; this.age = 0; this.rip = []; this.hot = -1; this.big = new Float32Array(posts.length); const sig = { signal: this.ac.signal };
    const c = this.c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); el.prepend(c); const g = this.g = c.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' }); if (!g) { c.remove(); el.classList.add('still'); return; }
    this.start(); c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }, sig); c.addEventListener('webglcontextrestored', () => { this.lost = false; this.start(); this.wake(); }, sig);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.io = new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; this.then = 0; this.wake(); }); this.io.observe(el);
    const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, mine = e => !e.target.closest('a,button') || e.target === o.tip;
    el.addEventListener('pointermove', e => { const [x, y] = at(e); if (this.grab) { const d = x - this.grab.x; this.grab.far += Math.abs(d); this.spin -= d / this.w * (this.tall ? 2.6 : 1.7); this.vel = -d / this.w * 60 * (this.tall ? 2.2 : 1.4) * .5 + this.vel * .5; this.grab.x = x; } else if (e.pointerType === 'mouse') { this.ptr = mine(e) ? [x, y] : null; } this.touch(x, y, .5); this.wake(); }, sig);
    el.addEventListener('pointerleave', () => { this.ptr = null; }, sig);
    el.addEventListener('pointerdown', e => { if (!mine(e) || e.button) return; const [x, y] = at(e); this.grab = { x, far: 0 }; this.last = null; this.touch(x, y, 1); }, sig);
    addEventListener('pointerup', e => { const k = this.grab; this.grab = null; if (!k || k.far > 7 || !el.contains(e.target)) return; const [x, y] = at(e), i = this.pick(x, y); if (i >= 0) o.open?.(posts[i]); }, sig); addEventListener('pointercancel', () => { this.grab = null; }, sig);
    let y = scrollY; addEventListener('scroll', () => { if (!calm.matches) this.vel += clamp((scrollY - y) / innerHeight, -1, 1) * .9; y = scrollY; this.wake(); }, { passive: true, signal: this.ac.signal });
  }
  start() {
    const g = this.g, make = (v, f, n) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); return { p, u: Object.fromEntries(n.map(k => [k, g.getUniformLocation(p, k)])), a: k => g.getAttribLocation(p, k) }; };
    this.bg = make(BV, BF, ['A', 'V', 'T', 'P']); this.cd = make(CV, CF, ['A', 'V', 'T', 'flip', 'rows']);
    const buf = (d, n) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, n); return b; };
    this.va = g.createVertexArray(); g.bindVertexArray(this.va); buf(new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); let a = this.bg.a('a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.vb = g.createVertexArray(); g.bindVertexArray(this.vb); buf(new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), g.STATIC_DRAW); a = this.cd.a('a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.data = new Float32Array(this.posts.length * 10); this.ib = buf(this.data, g.DYNAMIC_DRAW); [['p', 3, 0], ['r', 4, 12], ['e', 3, 28]].forEach(([k, n, o]) => { const l = this.cd.a(k); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 40, o); g.vertexAttribDivisor(l, 1); });
    const load = (src, mip) => { const t = g.createTexture(), im = new Image(); im.onload = () => { if (this.dead || this.lost) return; g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (mip) { g.generateMipmap(g.TEXTURE_2D); g.texParameterf(g.TEXTURE_2D, g.TEXTURE_MAX_LOD, 3); const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); } t.ok = true; this.el.classList.add('on'); this.wake(); }; im.src = src; return t; };
    this.sea = load('img/film/sea.webp'); this.at = load(`img/shelf-${innerWidth <= 820 || g.getParameter(g.MAX_TEXTURE_SIZE) < 4096 ? 's' : 'l'}.webp`, true);
  }
  size() {
    const w = this.w = this.el.clientWidth, h = this.h = this.el.clientHeight; if (!w || !h) return; const k = Math.min(w < 821 ? 2 : 1.6, devicePixelRatio || 1); this.c.width = Math.round(w * k); this.c.height = Math.round(h * k); this.tall = w / h < 1; const s = Math.max(w / 16, h / 9) * 1.01; this.V = { w: s * 16, h: s * 9, y: h - s * 9 }; this.V.x = (w - this.V.w) / 2; this.V.y = (h - this.V.h) * (this.tall ? 1 : .6);
    // 가로 화면은 넓은 고리, 세로 화면은 좁은 기둥으로 놓습니다
    const n = this.posts.length, L = this.tall ? { R: 3.3, rows: 5, cols: 17, x: .15, z: .75, dz: .84, s: 1.12, fun: .08 } : { R: 5.7, rows: 6, cols: Math.ceil(n / 6), x: clamp((w / h - .9) * 5.4, 0, 4.6), z: 1.05, dz: .85, s: 1.06, fun: .26 }; this.L = L; this.n = Math.min(n, L.rows * L.cols); this.wake();
  }
  touch(x, y, k) { if (calm.matches || !this.V) return; const q = [(x - this.V.x) / this.V.w, (y - this.V.y) / this.V.h], l = this.last; if (q[1] < HOR || (l && Math.hypot(q[0] - l[0], q[1] - l[1]) < .028)) return; this.last = q; this.rip.push({ x: q[0], y: q[1], t: 0, k }); if (this.rip.length > RIP) this.rip.shift(); }
  // 표지 하나의 자리: 가운데, 방향, 크기
  spot(i) {
    const L = this.L, row = i % L.rows, col = Math.floor(i / L.rows), th = (col + (row % 2) * .5) / L.cols * TAU + this.spin * (1 + row * .035) + row * .16, w = calm.matches ? 1 : clamp((this.age - (row * .09 + ((col * 7) % L.cols) / L.cols * .9)) / 1.5), k = 1 - Math.pow(1 - w, 3), b = this.big[i], R = (L.R + row * L.fun) * (.25 + .75 * k) + b * .9, z = (L.z + row * L.dz) * k - 1.4 * (1 - k) + Math.sin(this.T * .8 + th * 3 + row) * .07, yaw = th + (1 - k) * 2.4;
    return [L.x + Math.sin(th) * R, -Math.cos(th) * R, z, yaw, -.05 - row * .025, L.s * (.4 + .6 * k) * (1 + b * .42)];
  }
  // 글이 있는 왼쪽으로 가면 옅어집니다
  veil(s) { return this.tall ? 0 : clamp((.47 - this.put(s[0], s[1], s[2])[0] / this.w) / .11) * .94; }
  put(x, y, z) { const dx = x - EYE[0], dy = y - EYE[1], dz = z - EYE[2], f = dy * CP + dz * SP, u = -dy * SP + dz * CP; return [this.V.x + (.5 + F * dx / f) * this.V.w, this.V.y + (.5 - F * A * u / f) * this.V.h, f]; }
  quad(i) { const [x, y, z, a, t, s] = this.spot(i), cy = Math.cos(a), sy = Math.sin(a), st = Math.sin(t), ct = Math.cos(t); return [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([p, q]) => this.put(x + cy * p * s + sy * st * q * s * .625, y + sy * p * s - cy * st * q * s * .625, z + ct * q * s * .625)); }
  pick(x, y) { let r = -1, near = 15.2; for (let i = 0; i < this.n; i++) { const Q = this.quad(i), f = (Q[0][2] + Q[2][2]) / 2; if (f > near || (!this.tall && Q[0][0] < this.w * .42)) continue; let s = 0; for (let k = 0; k < 4; k++) { const a = Q[k], b = Q[(k + 1) % 4]; s += Math.sign((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])); } if (Math.abs(s) === 4) { near = f; r = i; } } return r; }
  wake() { if (!this.raf && !this.dead && this.w && this.g) this.raf = requestAnimationFrame(t => this.frame(t)); }
  frame(now) {
    this.raf = 0; if (this.dead || !this.seen || this.lost || !this.L) { this.then = 0; return; } const dt = this.then ? Math.min(.05, (now - this.then) / 1000) : .016; this.then = now; if (this.at.ok) this.age += dt; this.T += dt;
    if (!calm.matches && !this.grab) { this.vel += ((this.hot >= 0 ? .012 : .075) - this.vel) * (1 - Math.exp(-dt * 1.5)); this.spin += this.vel * dt; } this.rip = this.rip.filter(r => (r.t += dt) < 2.6);
    const hot = this.ptr && !this.grab ? this.pick(...this.ptr) : -1; if (hot !== this.hot) { this.hot = hot; this.el.style.cursor = hot >= 0 ? 'pointer' : 'grab'; this.o.point?.(hot >= 0 ? this.posts[hot] : null); }
    for (let i = 0; i < this.n; i++) this.big[i] += ((i === hot ? 1 : 0) - this.big[i]) * (1 - Math.exp(-dt * 9)); if (hot >= 0) { const Q = this.quad(hot); this.o.move?.((Q[0][0] + Q[1][0]) / 2, Math.max(Q[0][1], Q[1][1])); }
    this.draw(); if (!calm.matches || this.grab || !this.at.ok) this.wake();
  }
  draw() {
    const g = this.g, V = this.V, uv = [V.x / this.w, V.y / this.h, V.w / this.w, V.h / this.h]; if (!this.sea.ok) return; g.viewport(0, 0, this.c.width, this.c.height); g.disable(g.BLEND); g.useProgram(this.bg.p); g.bindVertexArray(this.va); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.sea); let u = this.bg.u; g.uniform1i(u.A, 0); g.uniform4fv(u.V, uv); g.uniform1f(u.T, this.T % 600);
    g.uniform4fv(u.P, Array.from({ length: RIP }, (_, i) => { const r = this.rip[i]; return r ? [r.x, r.y, r.t, r.k * (1 - r.t / 2.6)] : [0, 0, 0, 0]; }).flat()); g.drawArrays(g.TRIANGLES, 0, 3); if (!this.at.ok) return;
    const S = Array.from({ length: this.n }, (_, i) => { const s = this.spot(i); return [i, s, (s[1] - EYE[1])]; }).sort((a, b) => b[2] - a[2]); S.forEach(([i, s], k) => this.data.set([s[0], s[1], s[2], s[3], s[4], s[5], 0, i, this.veil(s), this.big[i]], k * 10)); g.bindBuffer(g.ARRAY_BUFFER, this.ib); g.bufferSubData(g.ARRAY_BUFFER, 0, this.data);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(this.cd.p); g.bindVertexArray(this.vb); g.bindTexture(g.TEXTURE_2D, this.at); u = this.cd.u; g.uniform1i(u.A, 0); g.uniform4fv(u.V, uv); g.uniform1f(u.T, this.T % 600); g.uniform1f(u.rows, Math.ceil(this.posts.length / 15)); for (const f of [1, 0]) { g.uniform1f(u.flip, f); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.n); } g.bindVertexArray(null);
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro?.disconnect(); this.io?.disconnect(); this.g?.getExtension('WEBGL_lose_context')?.loseContext(); this.c.remove(); }
}
