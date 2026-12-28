// water.js: 햇빛이 드는 얕은 물. litehtml이 조판한 글이 물 바닥에 놓이고, 손이 닿으면 물결이 번집니다.
// 물결은 격자 위의 파동 방정식으로 계산하고, 그 기울기로 바닥의 글과 빛을 굴절시킵니다.
import { paintItem } from './typeset.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const SIM = `#version 300 es
precision highp float;uniform sampler2D H;uniform vec2 G;uniform vec4 D[8];uniform int N;out vec4 o;
void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=ivec2(G)-1;
#define T(x,y) texelFetch(H,clamp(c+ivec2(x,y),ivec2(0),m),0).r
vec2 s=texelFetch(H,c,0).rg;s.g+=((T(1,0)+T(-1,0)+T(0,1)+T(0,-1))*.25-s.r)*1.7;s.g*=.984;s.r=(s.r+s.g)*.9985;
for(int i=0;i<N;i++){float d=length(gl_FragCoord.xy-D[i].xy)/D[i].z;s.r+=D[i].w*exp(-d*d*2.)*(1.-d*d);}o=vec4(s,0,1);}`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D H,W,B;uniform vec2 S,G;uniform float T,K,sim,bs,lit,dark;uniform vec3 c0,c1,c2;out vec4 o;
float caus(vec2 q){vec2 p=mod(q*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float t=T*.42*(1.-3.5/float(n+1))+23.;i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
vec2 wave(vec2 p,vec2 d,float l,float a,float v){return d*a*cos(dot(d,p)*6.2832/l+T*v);}
vec4 bough(vec2 p,float lod){vec2 q=vec2((S.x-p.x)/(900.*bs),(p.y+100.*bs)/(800.*bs));q+=vec2(sin(T*.7+q.y*3.),cos(T*.55+q.x*4.))*.009*(q.x+q.y);if(q.x>1.||q.y>1.||q.x<0.||q.y<0.)return vec4(0);return textureLod(B,vec2(1.-q.x,q.y),lod);}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*K-gl_FragCoord.y)/K,u=p/S,e=1./G;
float hl=texture(H,u-vec2(e.x,0)).r,hr=texture(H,u+vec2(e.x,0)).r,ht=texture(H,u-vec2(0,e.y)).r,hb=texture(H,u+vec2(0,e.y)).r,h=texture(H,u).r;
vec2 r=vec2(hr-hl,hb-ht)*sim;float lens=(h*4.-hl-hr-ht-hb)*sim;
vec2 a=wave(p,vec2(.8,.6),410.,.34,.8)+wave(p,vec2(-.5,.87),260.,.28,1.1)+wave(p,vec2(.96,-.28),150.,.16,1.5)+wave(p,vec2(.2,.98),92.,.09,2.1);
vec2 d=a*3.6+clamp(r*46.,-26.,26.),q=p+d;
float g=length((u-vec2(.12,.1))*vec2(1.,.85));vec3 c=mix(c0,c1,smoothstep(0.,.75,g));c=mix(c,c2,smoothstep(.55,1.35,g));
vec2 w=q+vec2(sin(q.y/170.+T*.2),cos(q.x/210.-T*.17))*26.;float k=caus(w/620.)*.75+caus(w.yx/433.+.37)*.35;
float sh=bough(q+vec2(70.,-86.)*min(1.,bs*1.8),3.).a*.85;
float light=1.-sh*.36;c*=mix(vec3(1),vec3(.42,.70,.86),sh);c+=k*lit*(1.-sh*.75)*vec3(.92,1.,.98);c+=clamp(lens*1.5,-.12,.5);
vec4 t=texture(W,q/S);c=mix(c,t.rgb/max(t.a,.001)*mix(1.,light,.25)+k*lit*.10,t.a);
vec3 n=normalize(vec3(-(a*.32+r*2.4),1.));float sp=pow(max(dot(n,normalize(vec3(.34,.5,.86))),0.),46.);c+=sp*.42;
c+=clamp(dot(r,vec2(-.7,-.7))*1.1,-.1,.55);
vec4 b=bough(p,0.);c=mix(c,b.rgb/max(b.a,.001),b.a);
o=vec4(c,1);}`;
const QV = `#version 300 es
uniform vec2 S,P,Z;uniform float R;out vec2 q;
void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float c=cos(R),s=sin(R);vec2 p=P+mat2(c,s,-s,c)*(q*Z);gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}`;
const QF = `#version 300 es
precision highp float;in vec2 q;uniform float M,A,F;uniform vec3 C;out vec4 o;
void main(){if(M<1.5){float x=q.x,w=.62*pow(max(1.-x*x,0.),.8)*(1.-.28*x);float d=w-abs(q.y),a=smoothstep(0.,F,d);
if(M<.5){o=vec4(.02,.2,.36,1)*a*A;return;}
vec3 c=C*(.82+.3*(q.y<0.?1.:.35));float rib=smoothstep(.045,.015,abs(q.y));float v=smoothstep(.12,.0,abs(fract((x+abs(q.y)*.9)*4.5)-.5)*.6)*.16;c=mix(c,vec3(.86,.97,.7),rib*.55+v);o=vec4(c,1)*a*A;}
else{float r=length(q),e=smoothstep(1.,1.-F,r);float rim=smoothstep(.55,.98,r);float s=smoothstep(.3,.0,length(q-vec2(-.4,-.45)))+.5*smoothstep(.2,.0,length(q-vec2(.42,.46)));float a=clamp(rim*.62+.1+s,0.,1.)*e*A;o=vec4(vec3(1.)*a,a);}}`;

// 물 위로 뻗은 나뭇가지. 오른쪽 위 모서리에서 자랍니다.
function bough() {
  const c = document.createElement('canvas'); c.width = 1350; c.height = 1200; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.translate(0, 100);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, leaves = [];
  const greens = ['#1d7a4c', '#2a9a5c', '#3fb56c', '#6acb7c', '#14653f'];
  const limb = (px, py, a, len, w, lvl) => {
    const n = Math.ceil(len / 13);
    for (let i = 0; i < n; i++) {
      const nx = px + Math.cos(a) * 13, ny = py + Math.sin(a) * 13; x.strokeStyle = '#5b4a3a'; x.lineCap = 'round'; x.lineWidth = Math.max(1, w * (1 - i / n * .75));
      x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; a += (rnd() - .48) * .17;
      if (lvl < 2 && i > 1 && rnd() < (lvl ? .22 : .34)) limb(px, py, a + (rnd() < .5 ? 1 : -1) * (.45 + rnd() * .5), len * (.3 + rnd() * .22), w * .5, lvl + 1);
      if (lvl > 0 || i > n * .35) for (const side of [1, -1]) if (rnd() < .8) leaves.push([px, py, a + side * (.55 + rnd() * .6), 17 + rnd() * 17, greens[Math.floor(rnd() * 5)]]);
    }
    leaves.push([px, py, a, 30, greens[2]]);
  };
  limb(915, 40, 2.86, 560, 11, 0); limb(915, 210, 2.55, 350, 8, 0); limb(760, -112, 2.25, 350, 6, 1);
  for (const [px, py, a, l, g] of leaves) {
    x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * .3, -l * .42, l * .8, -l * .3, l * 1.15, 0); x.bezierCurveTo(l * .8, l * .3, l * .3, l * .42, 0, 0);
    const f = x.createLinearGradient(0, -l * .35, 0, l * .35); f.addColorStop(0, g); f.addColorStop(.5, g); f.addColorStop(.52, g + 'd8'); f.addColorStop(1, g); x.fillStyle = g; x.fill(); x.fillStyle = '#ffffff24'; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * .3, -l * .42, l * .8, -l * .3, l * 1.15, 0); x.fill();
    x.strokeStyle = '#e3f7c855'; x.lineWidth = .9; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.stroke(); x.restore();
  }
  return c;
}
let tree;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const SHALLOW = { c: ['#d3f3ff', '#86d6fb', '#2b97f0'], lit: .4 }, DEEP = { c: ['#2f9df5', '#0f62d8', '#062a78'], lit: .34 };

export class Water {
  constructor(el, flow, look = SHALLOW) {
    this.el = el; this.flow = flow; this.look = look; this.ac = new AbortController(); this.drops = []; this.bubbles = []; this.t = 40; this.next = 1;
    const c = this.c = document.createElement('canvas'), g = this.g = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!g) return;
    c.setAttribute('aria-hidden', 'true'); el.prepend(c);
    this.sim = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
    this.k = Math.min(2, devicePixelRatio || 1);
    try { this.ps = this.prog(VS, SIM); this.pw = this.prog(VS, FS); this.pq = this.prog(QV, QF); } catch (e) { console.warn(e); c.remove(); this.g = null; return; }
    g.bindVertexArray(g.createVertexArray());
    this.words = this.tex(); this.wc = document.createElement('canvas'); this.wx = this.wc.getContext('2d');
    this.tree = this.tex(true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, tree ||= bough()); g.generateMipmap(g.TEXTURE_2D);
    flow.o.onpaint = () => { this.dirty = true; this.wake(); };
    const on = (k, f, t = el) => t.addEventListener(k, f, { signal: this.ac.signal, passive: true });
    const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    on('pointermove', e => { const [x, y] = at(e), l = this.last; this.last = [x, y]; if (!l || calm.matches) return; const d = Math.hypot(x - l[0], y - l[1]); if (d < 3) return; this.drop(x, y, 15, Math.min(.16, .03 + d * .004)); this.push(x, y, Math.min(120, d * 7), 90); });
    on('pointerleave', () => this.last = null);
    on('pointerdown', e => { if (calm.matches) return; const [x, y] = at(e); this.drop(x, y, 24, -.9); this.push(x, y, 170, 260); for (let i = 0; i < 9; i++) this.bubble(x + (Math.random() - .5) * 70, y + (Math.random() - .5) * 70, i * .09); });
    on('webglcontextlost', () => { this.lost = true; flow.el.classList.remove('sunk'); c.style.display = 'none'; }, c);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el);
    this.io = new IntersectionObserver(e => { this.seen = e[0].isIntersecting; this.wake(); }); this.io.observe(el);
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n) };
  }
  tex(mip) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }
  size() {
    const g = this.g, w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.c.width = Math.round(w * this.k); this.c.height = Math.round(h * this.k); this.dirty = true;
    if (w !== this.w || h !== this.h) {
      const s = Math.max(w, h) > 1300 ? Math.max(w, h) / 325 : 4; this.w = w; this.h = h; this.gw = Math.ceil(w / s); this.gh = Math.ceil(h / s); this.cell = s;
      if (this.sim) {
        this.grid?.forEach(b => { g.deleteTexture(b.t); g.deleteFramebuffer(b.f); });
        this.grid = [0, 1].map(() => { const t = this.tex(), f = g.createFramebuffer(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, this.gw, this.gh, 0, g.RGBA, g.HALF_FLOAT, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); return { t, f }; });
        if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) this.sim = false; g.bindFramebuffer(g.FRAMEBUFFER, null);
      }
      const m = w < 820, n = m ? 5 : 9, green = ['#2a9a5c', '#3fb56c', '#7bcf76', '#1d7a4c'];
      this.leaves = Array.from({ length: n }, (_, i) => ({ x: w * (m ? .12 + .19 * i : .66 + .31 * ((i * .618) % 1)), y: h * (m ? .8 + .16 * ((i * .618) % 1) : .4 + .54 * ((i * .37 + .2) % 1)), vx: 0, vy: 0, r: i * 2.4, vr: 0, z: (m ? 11 : 15) + (i * 7 % 11), c: hex(green[i % 4]) }));
    }
    this.wake();
  }
  drop(x, y, r, s) { if (this.drops.length < 60) this.drops.push([x / this.cell, y / this.cell, Math.max(2, r / this.cell), s]); this.wake(); }
  push(x, y, f, r) { for (const l of this.leaves || []) { const a = l.x - x, b = l.y - y, d = Math.hypot(a, b) + 1; if (d < r) { const k = f * (1 - d / r); l.vx += a / d * k; l.vy += b / d * k; l.vr += (a > b ? 1 : -1) * k * .012; } } }
  bubble(x, y, wait = 0) { if (this.bubbles.length < 46) this.bubbles.push({ x, y, a: -wait, l: 1.5 + Math.random() * 1.6, r: 5 + Math.random() ** 2 * 15, p: Math.random() * 6 }); }
  paint() {
    this.dirty = false; const f = this.flow, g = this.g, W = this.c.width, H = this.c.height, c = this.wx; if (!f.page) return;
    this.wc.width = W; this.wc.height = H; const a = f.el.getBoundingClientRect(), b = this.el.getBoundingClientRect();
    c.setTransform(this.k, 0, 0, this.k, (a.left - b.left) * this.k, (a.top - b.top) * this.k);
    for (const i of f.page.items) paintItem(c, i, f.ink && (i.rgba >>> 8) === 0x17191d ? f.ink : null, f.again);
    this.box = [a.left - b.left, a.top - b.top, a.width, a.height];
    g.bindTexture(g.TEXTURE_2D, this.words); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, this.wc); f.el.classList.add('sunk');
  }
  wake() { if (!this.raf && !this.dead && this.g && !this.lost && this.w) this.raf = requestAnimationFrame(t => this.frame(t)); }
  step() {
    const g = this.g, p = this.ps, d = this.drops.splice(0, 8); g.useProgram(p.p); g.viewport(0, 0, this.gw, this.gh); g.disable(g.BLEND);
    g.uniform2f(p.u('G'), this.gw, this.gh); g.uniform1i(p.u('H'), 0); g.uniform1i(p.u('N'), d.length); if (d.length) g.uniform4fv(p.u('D'), d.flat());
    const [a, b] = this.grid; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.drawArrays(g.TRIANGLES, 0, 3); this.grid = [b, a]; g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  frame(now) {
    this.raf = 0; if (this.dead || this.lost || !this.seen) { this.then = 0; return; }
    const g = this.g, raw = this.then ? (now - this.then) / 1000 : .016, dt = Math.min(.05, raw), { w, h } = this; this.then = now;
    if (this.dirty) this.paint();
    if (!calm.matches) {
      this.t += dt; this.move(dt); this.acc = Math.min(4, (this.acc || 0) + dt * 60);
      if (this.sim) while (this.acc >= 1) { this.step(); this.acc--; } else this.drops.length = 0;
      this.slow = (this.slow || 0) * .96 + (raw > .024 ? .04 : 0); if (this.slow > .6 && this.k > 1) { this.k = Math.max(1, this.k - .4); this.slow = 0; this.size(); this.paint(); }
    }
    let p = this.pw; g.useProgram(p.p); g.viewport(0, 0, this.c.width, this.c.height); g.disable(g.BLEND);
    [[this.sim ? this.grid[0].t : this.words, 'H'], [this.words, 'W'], [this.tree, 'B']].forEach(([t, n], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(p.u(n), i); }); g.activeTexture(g.TEXTURE0);
    g.uniform2f(p.u('S'), w, h); g.uniform2f(p.u('G'), this.gw, this.gh); g.uniform1f(p.u('T'), this.t); g.uniform1f(p.u('K'), this.c.height / h); g.uniform1f(p.u('sim'), this.sim ? 1 : 0); g.uniform1f(p.u('bs'), w < 820 ? .34 : Math.min(.9, w / 1440 * .62)); g.uniform1f(p.u('lit'), this.look.lit);
    this.look.c.forEach((c, i) => g.uniform3fv(p.u('c' + i), hex(c))); g.drawArrays(g.TRIANGLES, 0, 3);
    p = this.pq; g.useProgram(p.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.uniform2f(p.u('S'), w, h);
    const q = (m, x, y, zx, zy, r, a, f, c) => { g.uniform1f(p.u('M'), m); g.uniform2f(p.u('P'), x, y); g.uniform2f(p.u('Z'), zx, zy); g.uniform1f(p.u('R'), r); g.uniform1f(p.u('A'), a); g.uniform1f(p.u('F'), f); if (c) g.uniform3fv(p.u('C'), c); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    for (const l of this.leaves) q(0, l.x - 13, l.y + 20, l.z * 1.75, l.z * 1.2, l.r, .22, .42);
    for (const b of this.bubbles) if (b.a > 0) { const z = b.a / b.l, r = b.r * (.3 + .7 * z); q(2, b.x + Math.sin(b.a * 5 + b.p) * 5 * z, b.y - z * 26, r, r, 0, Math.min(1, z * 3) * .9, .6 - .5 * z); }
    for (const l of this.leaves) q(1, l.x, l.y, l.z * 1.6, l.z, l.r, 1, .07, l.c);
    if (!calm.matches) this.wake();
  }
  move(dt) {
    const { w, h, box } = this, s = Math.exp(-dt * 1.3);
    for (const l of this.leaves) {
      l.vx += Math.sin(this.t * .4 + l.z) * 5 * dt; l.vy += Math.cos(this.t * .33 + l.z * 2) * 5 * dt;
      if (box && l.x > box[0] - 30 && l.x < box[0] + box[2] + 20 && l.y > box[1] - 30 && l.y < box[1] + box[3] + 30) { if (w < 820) l.vy += 150 * dt; else l.vx += 150 * dt; }
      if (l.x < 24) l.vx += 90 * dt; if (l.x > w - 24) l.vx -= 90 * dt; if (l.y < 24) l.vy += 90 * dt; if (l.y > h - 24) l.vy -= 90 * dt;
      l.vx *= s; l.vy *= s; l.vr *= s; l.x += l.vx * dt; l.y += l.vy * dt; l.r += (l.vr + Math.sin(this.t * .5 + l.z) * .06) * dt;
    }
    for (const b of this.bubbles) b.a += dt;
    this.bubbles = this.bubbles.filter(b => { if (b.a < b.l) return true; this.drop(b.x, b.y - 26, 7 + b.r * .5, -.1 - b.r * .012); return false; });
    if ((this.next -= dt) < 0) { this.next = 1.1 + Math.random() * 1.6; const x = w * (w < 820 ? .1 + Math.random() * .8 : .5 + Math.random() * .46), y = h * (.35 + Math.random() * .55); for (let i = 0; i < 3; i++) this.bubble(x + Math.random() * 34, y + Math.random() * 34, i * .22); }
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro?.disconnect(); this.io?.disconnect(); this.flow.o.onpaint = null; this.flow.el.classList.remove('sunk'); this.g?.getExtension('WEBGL_lose_context')?.loseContext(); this.c.remove(); }
}
