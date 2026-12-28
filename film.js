// film.js: 블렌더 사이클스로 한 장씩 렌더링한 장면을 스크롤에 맞추어 이어 보여 줍니다.
// 물결과 손가락이 닿은 자리의 파문은 그 그림 위에서 셰이더가 바로 계산합니다. WebGL이 없으면 그림만 보여 줍니다.
import { hor as HOR } from './reels.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const N = 40, CUT = [.4, .96], KEEP = 9, RIP = 6;

// 장면마다 다른 값. wet: 물결의 세기, at: 휴대폰에서 가운데에 둘 자리
export const reels = { office: { wet: 1, at: .72, push: .045 }, cad: { wet: .3, at: .66, tall: .52, push: .1 }, gear: { wet: 1, at: .7 }, scan: { wet: .8, at: .7 }, remote: { wet: 1, at: .7 }, drop: { wet: 1, at: .7 }, forest: { wet: .8, at: .68 } };
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
// 물 위의 잔물결, 햇빛, 손가락이 닿은 자리의 파문. tex(자리)로 읽는 바탕 그림을 흔듭니다
export const SEA = `uniform vec4 P[${RIP}];uniform float T;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 water(vec2 q,vec3 c,float d,float w){float z=1./(d+.09);vec2 s=vec2((q.x-.6)*z*9.,z*5.);float a=ns(s*vec2(1.,3.)+vec2(T*.35,T*.8)),b=ns(s*vec2(2.3,6.)-vec2(T*.5,-T*1.1));vec2 o=vec2(a-.5,(b-.5)*.7)*(.0025+.0085*d);float lit=0.;
 for(int i=0;i<${RIP};i++){vec4 r=P[i];if(r.w<=0.)continue;vec2 e=(q-r.xy)*vec2(1.78,1.)*vec2(1.,2.1+1.6*(1.-d));float l=length(e),x=l-r.z*.17,g=exp(-x*x*900.)*r.w;o+=normalize(e+1e-4)*sin(x*150.)*g*.011;lit+=max(0.,sin(x*150.+.8))*g;}
 c=mix(c,tex(q+o),w);float g=ns(s*vec2(5.,11.)+vec2(-T*.6,T*1.7))*ns(s*vec2(3.1,8.)+vec2(T*.4,T*.9));return c+w*(smoothstep(.52,.8,g)*(.16+.3*(1.-d))+lit*.16)*(c+.25);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B,K;uniform float m,hor,wet;uniform vec4 V,O;uniform vec2 R;
vec3 tex(vec2 q){q=clamp(vec2((q.x-R.x)/(R.y-R.x),q.y),.0015,.9985);return mix(texture2D(A,q).rgb,texture2D(B,q).rgb,m);}
float ob(vec2 q){q=clamp(q,.012,.988);return mix(texture2D(K,(O.xy+q)/vec2(5.,8.)).r,texture2D(K,(O.zw+q)/vec2(5.,8.)).r,step(.02,m)*.5+step(.98,m)*.5);}
${SEA}
void main(){vec2 q=(v-V.xy)/V.zw;float up=max(0.,-q.y);q=abs(q);vec3 c=tex(q);float k=ob(q),d=(q.y-hor)/max(.05,1.-hor);
if(wet>0.&&d>0.&&up==0.)c=water(q,c,d,wet*smoothstep(0.,.03,d)*(1.-smoothstep(.04,.3,k)));
if(V.y>.01&&(up>0.||q.y<.1)){vec4 t=vec4(1e-4);for(int i=0;i<10;i++){vec2 e=vec2(mix(R.x,R.y,(float(i)+.5)/10.),.02);t+=vec4(tex(e),1.)*(1.02-ob(e));}t/=t.a;c=mix(c,t.rgb,up>0.?max(smoothstep(0.,.36,up),smoothstep(0.,.4,k)):smoothstep(0.,.5,k)*(1.-smoothstep(0.,.09,q.y)));}
gl_FragColor=vec4(c+(h1(gl_FragCoord.xy+T)-.5)/255.,1.);}`;

export class Film {
  // el: 화면에 붙어 있는 칸, id: 장면 이름, o.step: 몇 장마다 한 장을 받을지, o.lead: 처음에 저절로 움직이는 만큼
  constructor(el, id, o = {}) {
    this.el = el; this.id = id; this.o = o; this.S = reels[id]; this.list = Array.from({ length: Math.floor((N - 1) / (o.step || 1)) + 1 }, (_, i) => Math.min(N - 1, i * (o.step || 1))); if (this.list.at(-1) !== N - 1) this.list.push(N - 1); this.n = this.list.length;
    this.p = this.goal = 0; this.f = 0; this.v = 0; this.age = 0; this.T = 0; this.blob = Array(this.n); this.live = new Map(); this.busy = new Set(); this.rip = []; this.mx = this.my = this.px = this.py = 0; this.ac = new AbortController();
    const c = this.c = document.createElement('canvas'), sig = { signal: this.ac.signal }; c.setAttribute('aria-hidden', 'true'); el.prepend(c); this.start();
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.live.clear(); }, sig); c.addEventListener('webglcontextrestored', () => { this.start(); this.wake(1); }, sig);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el);
    this.io = new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; if (this.seen) { this.then = 0; this.wake(1); } }); this.io.observe(el);
    el.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (e.pointerType === 'mouse') { this.mx = x - .5; this.my = y - .5; } this.touch(x, y, .5); }, sig);
    el.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); this.last = null; this.touch((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1); }, sig);
  }
  start() {
    const g = this.gl = this.c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) { this.x = this.c.getContext('2d', { alpha: false }); return; }
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(o)); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['A', 'B', 'K', 'm', 'T', 'hor', 'wet', 'V', 'O', 'R', 'P'].map(k => [k, g.getUniformLocation(p, k)])); g.uniform1i(this.u.A, 0); g.uniform1i(this.u.B, 1); g.uniform1i(this.u.K, 3); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    // 물이 아닌 것이 있는 자리. 받기 전에는 물결을 만들지 않습니다
    const t = g.createTexture(), put = m => { g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, t); if (m) g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, m); else g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, 1, 1, 0, g.LUMINANCE, g.UNSIGNED_BYTE, new Uint8Array([255])); this.wrap(); }; put(); const im = new Image(); im.onload = () => { if (!this.dead && this.gl === g) { put(im); this.wake(1); } }; im.src = `img/film/${this.id}/m.webp`;
  }
  wrap() { const g = this.gl; for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); }
  size() {
    const w = this.w = this.el.clientWidth, h = this.h = this.el.clientHeight; if (!w || !h) return; const k = Math.min(1.6, devicePixelRatio || 1); this.c.width = Math.round(w * k); this.c.height = Math.round(h * k);
    const V = this.view(), small = w / V.w <= CUT[1] - CUT[0] + .001 && w < 700; if (small !== this.small) { this.small = small; this.ask++; this.drop(); this.blob = Array(this.n); this.load(this.ask = (this.ask || 0) + 1); } this.wake(1);
  }
  // 그림 전체가 놓이는 자리. 세로 화면에서는 아래쪽에 두고 위를 하늘로 이어 글이 들어갈 자리를 만듭니다
  view() {
    const { w, h } = this, tall = w < 821 && w / h < 1; if (tall) { const H = h * (this.S.tall || .62), W = H * 16 / 9; if (W >= w) return { x: clamp(w / 2 - this.S.at * W, w - Math.max(CUT[1], w / W + CUT[0]) * W, -CUT[0] * W * (w / W <= CUT[1] - CUT[0] ? 1 : 0)), y: h - H, w: W, h: H }; }
    const s = Math.max(w / 16, h / 9) * 1.012, W = s * 16, H = s * 9; return { x: (w - W) * (tall ? .7 : .86) + (w < 821 ? 0 : (this.S.push || 0) * W), y: (h - H) * .5, w: W, h: H };
  }
  async load(ask) {
    const n = this.n, order = [0], seen = new Set(order); for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += s) if (!seen.has(i)) { seen.add(i); order.push(i); } if (!seen.has(n - 1)) order.splice(2, 0, n - 1);
    const one = async () => { while (order.length && !this.dead && ask === this.ask) { const i = order.shift(); try { const r = await fetch(`img/film/${this.id}/${this.small ? 's' : 'l'}${String(this.list[i]).padStart(2, '0')}.webp`, { signal: this.ac.signal }); if (r.ok) { const b = await r.blob(); if (ask !== this.ask) return; this.blob[i] = b; this.got = (this.got || 0) + 1; this.wake(1); } } catch { if (this.dead) return; } } };
    await Promise.all([one(), one(), one(), one()]);
  }
  go(p) { p = clamp(p); if (p !== this.goal) { this.goal = p; this.moved = performance.now(); } this.wake(); }
  touch(x, y, k) { if (calm.matches || !this.V) return; const q = [(x * this.w - this.V.x) / this.V.w, (y * this.h - this.V.y) / this.V.h], l = this.last; if (l && Math.hypot(q[0] - l[0], q[1] - l[1]) < .028) return; this.last = q; this.rip.push({ x: q[0], y: q[1], t: 0, k }); if (this.rip.length > RIP) this.rip.shift(); this.wake(); }
  near(f) { let a = -1, b = -1; for (let i = Math.floor(f); i >= 0; i--) if (this.blob[i]) { a = i; break; } for (let i = Math.ceil(f); i < this.n; i++) if (this.blob[i]) { b = i; break; } return [a < 0 ? b : a, b < 0 ? a : b]; }
  want(i) {
    if (i < 0 || this.live.has(i) || this.busy.has(i) || !this.blob[i]) return; const ask = this.ask; this.busy.add(i);
    createImageBitmap(this.blob[i]).then(m => { this.busy.delete(i); if (this.dead || ask !== this.ask) return m.close(); if (!this.gl) { this.live.set(i, m); return this.wake(1); } const g = this.gl, t = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m); m.close(); this.wrap(); this.live.set(i, t); this.wake(1); }).catch(() => this.busy.delete(i));
  }
  free(i) { const t = this.live.get(i); this.live.delete(i); if (this.gl) this.gl.deleteTexture(t); else t.close?.(); }
  drop() { [...this.live.keys()].forEach(i => this.free(i)); this.busy.clear(); }
  wake(all) { if (all) this.dirty = true; if (!this.raf && !this.dead && this.w) this.raf = requestAnimationFrame(t => this.frame(t)); }
  frame(now) {
    this.raf = 0; if (this.dead || !this.seen || this.off) { this.then = 0; return; } const dt = this.then ? Math.min(.05, (now - this.then) / 1000) : .016; this.then = now; const n = this.n - 1;
    if (this.got > 2 && !calm.matches) this.age += dt; const lead = this.o.lead ? this.o.lead * (calm.matches ? 1 : 1 - Math.pow(1 - clamp(this.age / 3.2), 3)) : 0, goal = (lead + (1 - (this.o.lead || 0)) * this.goal) * n;
    // 움직이는 동안은 부드럽게 따라가고, 멈추면 가장 가까운 장에 또렷하게 섭니다
    const rest = now - (this.moved || 0) > 140 && (!this.o.lead || this.age > 3.2 || calm.matches), to = rest ? Math.round(goal) : goal, was = this.f; if (calm.matches) this.f = Math.round(goal); else { this.f += (to - this.f) * (1 - Math.exp(-dt * (rest ? 5 : 8))); if (Math.abs(to - this.f) < .004) this.f = to; }
    this.p = this.f / n; const [a, b] = this.near(this.f); if (a >= 0) { this.want(a); this.want(b); for (let d = 1; d <= 3; d++) { const [q, r] = this.near(clamp(this.f + (goal >= was ? d : -d), 0, n)); this.want(q); this.want(r); } }
    if (this.live.size > KEEP) for (const i of [...this.live.keys()].sort((x, y) => Math.abs(y - this.f) - Math.abs(x - this.f)).slice(0, this.live.size - KEEP)) if (i !== a && i !== b) this.free(i);
    this.px += (this.mx - this.px) * (1 - Math.exp(-dt * 4)); this.py += (this.my - this.py) * (1 - Math.exp(-dt * 4)); this.rip = this.rip.filter(r => (r.t += dt) < 2.6); this.T += dt; this.skip = !this.skip;
    const move = this.f !== was || this.f !== goal || this.rip.length || Math.abs(this.mx - this.px) + Math.abs(this.my - this.py) > .002, wave = this.gl && this.S.wet && !calm.matches;
    if (this.dirty || move || (wave && this.skip)) { this.dirty = false; this.draw(a, b); }
    this.o.onframe?.(this.p, this.V); if (!calm.matches && (move || wave || this.f !== to || !rest)) this.wake(); else this.then = 0;
  }
  draw(a, b) {
    const has = i => this.live.has(i), all = [...this.live.keys()].sort((x, y) => Math.abs(x - this.f) - Math.abs(y - this.f)); if (!all.length) return; const A = has(a) ? a : all[0], B = has(a) && has(b) ? b : A, m = B === A ? 0 : smooth((this.f - a) / (b - a) * 1.5 - .25), V = this.V = this.view(); this.shown = true; this.el.classList.add('on');
    const k = V.w * .007; V.x -= this.px * k; V.y -= this.py * k * .7; const hz = HOR[this.id] || [1.2, 1.2], q = this.p * (hz.length - 1), j = Math.min(hz.length - 2, Math.floor(q)), hor = hz[j] + (hz[j + 1] - hz[j]) * (q - j); V.hor = hor;
    const g = this.gl; if (g) {
      const u = this.u; g.viewport(0, 0, this.c.width, this.c.height); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.live.get(A)); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.live.get(B)); g.uniform1f(u.m, m); g.uniform1f(u.T, this.T % 600); g.uniform1f(u.hor, hor); g.uniform1f(u.wet, calm.matches ? 0 : this.S.wet); g.uniform4f(u.V, V.x / this.w, V.y / this.h, V.w / this.w, V.h / this.h); const cell = i => { const j = this.list[i]; return [j % 5, Math.floor(j / 5)]; }; g.uniform4f(u.O, ...cell(A), ...cell(B)); g.uniform2fv(u.R, this.small ? CUT : [0, 1]);
      g.uniform4fv(u.P, Array.from({ length: RIP }, (_, i) => { const r = this.rip[i]; return r ? [r.x, r.y, r.t, r.k * (1 - r.t / 2.6)] : [0, 0, 0, 0]; }).flat()); g.drawArrays(g.TRIANGLES, 0, 3); return;
    }
    const x = this.x, s = this.c.width / this.w, R = this.small ? CUT : [0, 1], put = (i, al) => { const im = this.live.get(i); x.globalAlpha = al; const X = V.x + R[0] * V.w, W = (R[1] - R[0]) * V.w; if (V.y > 0) { x.save(); x.translate(0, V.y * 2); x.scale(1, -1); x.drawImage(im, X, V.y, W, V.h); x.restore(); } x.drawImage(im, X, V.y, W, V.h); x.globalAlpha = 1; }; x.setTransform(s, 0, 0, s, 0, 0); if (V.x > 0) { x.save(); x.translate(V.x * 2, 0); x.scale(-1, 1); x.drawImage(this.live.get(A), V.x, V.y, V.w, V.h); x.restore(); } put(A, 1); if (m) put(B, m);
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro.disconnect(); this.io.disconnect(); this.drop(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.c.remove(); this.el.classList.remove('on'); }
}
