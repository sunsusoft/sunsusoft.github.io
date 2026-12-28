// world.js: 물속 풍경. 배경의 빛줄기, 물체에 어른거리는 빛무늬, 공기 방울을 맡고 scenes.js의 장면을 차례로 보여 줍니다.
import * as T from './vendor/three.js';
import { SCENES } from './scenes.js';
import { near, ease, clamp, lerp, free } from './props.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const FULL = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}';
const CAUS = `float caus(vec2 q,float T){vec2 p=mod(q*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float t=T*(1.-3.5/float(n+1))+23.;i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}`;
const SEA = `precision highp float;varying vec2 v;uniform vec2 S;uniform float t,d,line,sky,hz;
${CAUS}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 ramp(float z){vec3 c=mix(vec3(.47,.86,1.),vec3(.19,.65,.96),smoothstep(0.,.32,z));c=mix(c,vec3(.075,.47,.87),smoothstep(.2,.8,z));c=mix(c,vec3(.04,.33,.76),smoothstep(.7,1.7,z));c=mix(c,vec3(.025,.21,.58),smoothstep(1.5,2.8,z));c=mix(c,vec3(.02,.13,.40),smoothstep(2.6,3.9,z));return mix(c,vec3(.024,.102,.239),smoothstep(3.7,4.9,z));}
void main(){float asp=S.x/S.y;vec2 p=vec2((v.x-.5)*asp,v.y);float y=1.-v.y;
if(sky>.5){float h=hz;vec3 c=mix(vec3(.90,.975,1.),vec3(.42,.76,.99),smoothstep(h,1.1,v.y));vec2 q=vec2((v.x-.86)*asp,v.y-.93);float sun=exp(-dot(q,q)*3.2);c=mix(c,vec3(1.,.995,.96),sun*.85*smoothstep(1.,.72,v.y));c=mix(c,vec3(.451,.769,1.),smoothstep(.72,1.,v.y));
 if(v.y<h){float k=(h-v.y)/h,x=(v.x-.5)*asp;float w=sin(x*9./(.12+k)+t*.7)*.5+sin(x*17./(.1+k)-t*1.1+k*30.)*.5;vec3 a=mix(vec3(.74,.93,1.),vec3(.10,.50,.90),pow(k,.62));a+=.06*w*k+.42*caus(vec2(x*.6/(.25+k),1.2/(.25+k)),t*.4)*k;a=mix(a,vec3(1.),exp(-q.x*q.x*9.)*(.5+.5*w)*.35*(1.-k));c=mix(c,a,smoothstep(0.,.02,k));}
 gl_FragColor=vec4(c+(h1(gl_FragCoord.xy)-.5)/200.,1.);return;}
float wl=line+(sin(p.x*5.+t*1.3)*.010+sin(p.x*11.-t*1.9)*.005+sin(p.x*23.+t*2.7)*.002);
float under=y-wl;if(under<-.004){gl_FragColor=vec4(0.);return;}
float z=d+y*.85;vec3 c=ramp(z);
vec2 q=vec2(p.x+.32,1.35-p.y);float a=atan(q.x,q.y+.25);float r=sin(a*21.+t*.21)*.5+sin(a*37.-t*.33+1.7)*.3+sin(a*63.+t*.5)*.2;r=smoothstep(-.15,1.,r)*exp(-y*1.5)*exp(-d*.42);c+=vec3(.55,.85,1.)*r*.42;
float roof=exp(-y*7.)*exp(-d*3.2);c+=vec3(.9,1.,1.)*roof*(.25+1.1*caus(vec2(p.x*.7/(.12+y*2.),.9/(.12+y*2.)),t*.4));
vec2 g=vec2(p.x-.35*min(asp,1.),v.y-.5);c+=vec3(.10,.34,.62)*exp(-dot(g,g)*3.2)*(.55-.07*d);
c*=1.-.20*smoothstep(.1,1.25,length(vec2((v.x-.5)*1.1,v.y-.55)));
c=mix(c,vec3(.024,.102,.239),smoothstep(3.5,3.96,d+y*.55));
c+=vec3(.9,1.,1.)*smoothstep(.012,.0,abs(under-.002))*.8*step(.0005,line);
gl_FragColor=vec4(c+(h1(gl_FragCoord.xy+fract(t))-.5)/140.,1.);}`;

export const DEPTH = { office: .32, cad: 1.05, 'three-d': 1.8, scanner: 2.55, remote: 3.42, tree: 0 };

export class World {
  constructor(el, { scenes, place, dive = false, onstate = () => {}, options = {}, still = false }) {
    Object.assign(this, { el, place, dive, onstate, options, still }); this.names = scenes; this.items = scenes.map(() => null);
    this.p = this.goal = 0; this.line = -1; this.t = 8; this.ptr = new T.Vector2(); this.look = new T.Vector2(); this.ac = new AbortController();
    const c = this.c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
    try { this.r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still }); } catch { el.classList.add('flat'); return; }
    el.prepend(c); const r = this.r, low = innerWidth < 820 || (navigator.hardwareConcurrency || 8) < 5;
    r.setClearColor(0, 0); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.autoClear = true;
    this.k = Math.min(still ? 2 : low ? 1.75 : 2, still || devicePixelRatio || 1);
    const s = this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 1, 200); this.cam.position.z = 30; s.add(this.cam);
    this.sea = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: FULL, fragmentShader: SEA, uniforms: { S: { value: new T.Vector2(1, 1) }, t: { value: 0 }, d: { value: 0 }, line: { value: -1 }, sky: { value: scenes[0] === 'tree' ? 1 : 0 }, hz: { value: .235 } }, depthTest: false, depthWrite: false, blending: T.NoBlending }));
    this.sea.frustumCulled = false; this.sea.renderOrder = -10; s.add(this.sea); this.sky = scenes[0] === 'tree';
    // 물 위로 나온 부분은 지웁니다. 물이 차오를 때만 씁니다
    this.dry = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: FULL, fragmentShader: 'varying vec2 v;uniform vec2 S;uniform float t,line;void main(){float x=(v.x-.5)*S.x/S.y;float w=line+(sin(x*5.+t*1.3)*.010+sin(x*11.-t*1.9)*.005+sin(x*23.+t*2.7)*.002);gl_FragColor=vec4(0.,0.,0.,step(-.004,1.-v.y-w));}', uniforms: { S: this.sea.material.uniforms.S, t: this.sea.material.uniforms.t, line: this.sea.material.uniforms.line }, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: 200, blendDst: 204, blendSrcAlpha: 200, blendDstAlpha: 204 })); this.dry.frustumCulled = false; this.dry.renderOrder = 99; s.add(this.dry);
    this.lights(low); this.motes();
    const on = (n, f, t = el, o = { passive: true }) => t.addEventListener(n, f, { signal: this.ac.signal, ...o });
    const at = e => { const b = c.getBoundingClientRect(); this.ptr.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); };
    let from = null; const host = el;
    on('pointermove', e => { at(e); this.inside = true; const m = this.now; if (from && m) { const dx = e.clientX - from.x, dy = e.clientY - from.y; if (from.go || Math.abs(dx) > 5) { if (!from.go) { from.go = true; try { host.setPointerCapture(e.pointerId); } catch {} } m.drag?.(dx, e.pointerType === 'mouse' ? dy : 0); from.x = e.clientX; from.y = e.clientY; } } else if (m?.pick) host.style.cursor = m.pick(this.ray(), false) || (m.drag ? 'grab' : ''); this.wake(); });
    on('pointerleave', () => { this.inside = false; this.now?.pick?.(null, false); });
    on('pointerdown', e => { if (e.target.closest?.('a,button,input,[data-text]')) return; at(e); from = { x: e.clientX, y: e.clientY }; });
    on('pointerup', e => { if (from && !from.go) { at(e); const hit = this.now?.pick?.(this.ray(), true); if (!hit && !this.sky) this.puff(); this.wake(); } from = null; }); on('pointercancel', () => from = null);
    on('webglcontextlost', e => { e.preventDefault(); this.lost = true; el.classList.add('flat'); }, c, {}); on('webglcontextrestored', () => { this.lost = false; el.classList.remove('flat'); this.env(); this.wake(); }, c);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el);
    this.io = new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; this.then = 0; this.wake(); }, { rootMargin: '120px' }); this.io.observe(el); if (still) this.seen = true;
  }
  env() {
    const s = new T.Scene(), ball = new T.Mesh(new T.SphereGeometry(50, 32, 24), new T.ShaderMaterial({ side: T.BackSide, uniforms: { sky: { value: this.sky ? 1 : 0 } }, vertexShader: 'varying vec3 n;void main(){n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 n;uniform float sky;void main(){float y=n.y;vec3 c=mix(vec3(.05,.22,.55),vec3(.30,.66,.98),smoothstep(-.7,.15,y));c=mix(c,vec3(1.5,1.9,2.1),smoothstep(.1,1.,y));if(sky>.5)c=mix(vec3(.25,.55,.45),mix(vec3(.75,.9,1.),vec3(1.4,1.6,1.8),smoothstep(.2,1.,y)),smoothstep(-.2,.1,y));gl_FragColor=vec4(c,1.);}' })); s.add(ball);
    for (const [x, y, z, w, h, l] of [[0, 26, 6, 26, 14, 7], [-26, 6, 12, 8, 26, 4.5], [27, 3, 4, 5, 30, 5.5], [4, -4, 32, 22, 3, 1.6]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(l, l * 1.03, l * 1.06), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    const g = new T.PMREMGenerator(this.r); this.scene.environment?.dispose?.(); this.scene.environment = g.fromScene(s, .02).texture; g.dispose(); free(s);
  }
  lights(low) {
    const s = this.scene; this.env(); s.environmentIntensity = this.sky ? .55 : .62;
    this.rt = new T.WebGLRenderTarget(low ? 256 : 512, low ? 256 : 512, { depthBuffer: false }); this.cs = new T.Scene(); this.cq = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: FULL, fragmentShader: `precision highp float;varying vec2 v;uniform float t;${CAUS}void main(){vec2 q=v*2.4;float k=caus(q,t*.42)*1.1+caus(q.yx*1.37+.37,t*.36)*.6;gl_FragColor=vec4(vec3(.24,.27,.30)+vec3(.95,1.,1.)*k*1.5,1.);}`, uniforms: { t: { value: 0 } }, depthTest: false })); this.cq.frustumCulled = false; this.cs.add(this.cq); this.cc = new T.OrthographicCamera();
    const k = this.key = new T.SpotLight('#ffffff', this.sky ? 4.6 : 4.3, 0, .5, .5, 0); k.castShadow = true; k.shadow.mapSize.setScalar(low ? 1024 : 2048); k.shadow.camera.near = 6; k.shadow.camera.far = 60; k.shadow.bias = -.0004; k.shadow.normalBias = .025; k.shadow.radius = 4; if (!this.sky) k.map = this.rt.texture; s.add(k, k.target);
    const f = this.fill = new T.DirectionalLight(this.sky ? '#fff4d8' : '#8fd4ff', .9); s.add(f, f.target); if (!this.sky) s.fog = new T.Fog('#1a6fd0', 30, 80);
  }
  motes() {
    const n = 260, a = new Float32Array(n * 3), b = new Float32Array(n); for (let i = 0; i < n; i++) { a[i * 3] = Math.random() - .5; a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = Math.random() - .5; b[i] = Math.random(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('s', new T.BufferAttribute(b, 1));
    this.dust = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, y: { value: 0 }, B: { value: new T.Vector3(40, 24, 16) }, px: { value: 1 } }, vertexShader: 'attribute float s;uniform float t,y,px;uniform vec3 B;varying float o;void main(){vec3 p=position*B;p.x+=sin(t*.3+s*40.)*.5;p.y=mod(position.y*B.y+t*(.10+s*.22)-y,B.y)-B.y*.5+y;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=(1.5+s*s*5.)*px*30./-m.z;o=.10+.4*s*s;}', fragmentShader: 'varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.8,.95,1.)*o*smoothstep(1.,.1,r),1.);}' })); this.dust.frustumCulled = false; if (!this.sky) this.scene.add(this.dust);
    const m = this.max = 46, bg = new T.SphereGeometry(1, 24, 18); this.air = new T.InstancedMesh(bg, new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,e;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,e;void main(){float f=1.-max(dot(n,e),0.);float rim=pow(f,2.6);float s=pow(max(dot(reflect(-e,n),normalize(vec3(-.4,.8,.5))),0.),26.);float s2=pow(max(dot(reflect(-e,n),normalize(vec3(.5,-.6,.6))),0.),14.)*.35;float a=clamp(rim*.75+s+s2+.05,0.,1.);gl_FragColor=vec4(mix(vec3(.75,.93,1.),vec3(1.),s),a);}' }), m); this.air.frustumCulled = false; this.air.renderOrder = 6; if (!this.sky) this.scene.add(this.air);
    this.bub = Array.from({ length: m }, (_, i) => ({ x: 0, y: 0, z: 0, r: 0, v: 0, p: i, dead: true, wait: i < 22 ? Math.random() * 6 : -1 }));
  }
  puff() { const v = new T.Vector3(this.ptr.x, this.ptr.y, .5).unproject(this.cam).sub(this.cam.position).normalize(), o = this.cam.position, k = -o.z / v.z + 3 / v.z * -1; let n = 0; for (const b of this.bub) if (b.dead && b.wait < 0 && n < 12) { n++; Object.assign(b, { x: o.x + v.x * k + (Math.random() - .5) * 1.4, y: o.y + v.y * k + (Math.random() - .5) * 1.2, z: 3 + Math.random() * 1.5, r: .05 + Math.random() ** 2 * .2, v: 1.6 + Math.random() * 2, dead: false, once: true }); } }
  ray() { const r = this.rc ||= new T.Raycaster(); r.setFromCamera(this.ptr, this.cam); return r; }
  size() {
    const w = this.el.clientWidth, h = this.c.clientHeight || this.el.clientHeight; if (!w || !h || !this.r) return; this.w = w; this.h = h; this.r.setPixelRatio(this.k); this.r.setSize(w, h, false);
    const f = this.place(w, h), W = f.W || 10.6, H = f.H || 9.2, s = this.s = Math.min(f.w / W, f.h / H), c = this.cam;
    c.aspect = w / h; c.setViewOffset(w, h, w / 2 - (f.x + f.w / 2), h / 2 - (f.y + f.h / 2), w, h); this.D = h / s / (2 * Math.tan(c.fov * Math.PI / 360)); c.near = Math.max(1, this.D - 18); c.far = this.D + 60; c.updateProjectionMatrix();
    this.gap = Math.max(12, h / s * 1.04); this.items.forEach((m, i) => m && (m.group.position.y = -i * this.gap)); this.dust.material.uniforms.B.value.set(w / s * 1.25, h / s * 1.15, 14); this.dust.material.uniforms.px.value = this.k * this.D / 30 * clamp(s / 60, .6, 1.4); this.sea.material.uniforms.S.value.set(w, h); this.sea.material.uniforms.hz.value = 1 - (f.y + f.h / 2 + 2.93 * s) / h;
    if (this.scene.fog) { this.scene.fog.near = this.D; this.scene.fog.far = this.D + 34; } this.wake();
  }
  build(i) {
    if (this.items[i] || !this.gap) return this.items[i]; const n = this.names[i], m = SCENES[n]({ ...this.options, world: this, state: v => this.onstate(n, v) }); m.group.position.y = -i * this.gap; this.scene.add(m.group); this.items[i] = m; if (this.r.compileAsync) { m.group.visible = false; m.wait = true; this.r.compileAsync(m.group, this.cam, this.scene).then(() => { m.wait = false; this.wake(); }, () => { m.wait = false; }); } return m;
  }
  get now() { return this.items[Math.round(this.p)]; }
  go(p, line = -1) { this.goal = clamp(p, 0, this.names.length - 1); if (line > 0 && this.line <= 0) this.p = this.goal; this.line = line; this.wake(); }
  wake() { if (!this.raf && !this.dead && !this.lost && this.r && this.w && this.seen) this.raf = requestAnimationFrame(t => this.frame(t)); }
  frame(now) {
    this.raf = 0; if (this.dead || this.lost || !this.seen || (this.line > .999 && this.warm)) { this.then = 0; return; }
    const raw = this.then ? (now - this.then) / 1000 : .016; this.then = now; this.tick(Math.min(.05, raw));
    this.slow = (this.slow || 0) * .97 + (raw > .026 ? .03 : 0); if (this.slow > .7 && this.k > 1) { this.k = Math.max(1, this.k - .35); this.slow = 0; this.size(); }
    if (!calm.matches || Math.abs(this.p - this.goal) > .001 || this.items.some(m => m?.wait)) this.wake();
  }
  tick(dt) {
    const quiet = calm.matches, { cam, sea, r } = this; if (!quiet) this.t += dt; this.p = quiet ? this.goal : near(this.p, this.goal, 7, dt); if (Math.abs(this.p - this.goal) < .0005) this.p = this.goal;
    const p = this.p, i0 = Math.floor(p), y = -p * this.gap, a = DEPTH[this.names[i0]], b = DEPTH[this.names[Math.min(i0 + 1, this.names.length - 1)]], d = lerp(a, b, p - i0) + (this.deep || 0);
    this.look.x = near(this.look.x, this.inside && !quiet ? this.ptr.x : 0, 3, dt); this.look.y = near(this.look.y, this.inside && !quiet ? this.ptr.y : 0, 3, dt);
    cam.position.set(this.look.x * 1.5, y + this.look.y * .9, this.D); cam.lookAt(0, y, 0);
    const u = sea.material.uniforms; u.t.value = this.t; u.d.value = d; u.line.value = this.line; this.dry.visible = this.line > -.03; this.cq.material.uniforms.t.value = this.t;
    this.key.position.set(-7, y + 20, 15); this.key.target.position.set(0, y, 0); this.fill.position.set(12, y + 3, -10); this.fill.target.position.set(0, y, 0); if (!this.sky) { this.key.intensity = 5.6 - d * .25; this.scene.environmentIntensity = .46 - d * .02; this.scene.fog.color.setRGB(lerp(.10, .02, d / 3.6), lerp(.44, .09, d / 3.6), lerp(.84, .32, d / 3.6), T.SRGBColorSpace); }
    if (!this.sky) { this.dust.material.uniforms.t.value = this.t; this.dust.material.uniforms.y.value = y; this.breathe(dt, y); }
    this.names.forEach((_, i) => { const off = p - i; if (Math.abs(off) < 1.15) this.build(i); const m = this.items[i]; if (!m) return; m.group.visible = !m.wait && Math.abs(off) < .97; if (m.group.visible) m.update(dt, { t: this.t, off, on: Math.abs(off) < .4, quiet }); });
    if (!this.sky) { r.setRenderTarget(this.rt); r.render(this.cs, this.cc); r.setRenderTarget(null); } r.render(this.scene, cam); this.el.classList.add('ready'); if (this.items[0] && !this.items[0].wait) this.warm = true;
  }
  breathe(dt, y) {
    const M = this.M4 ||= new T.Matrix4(), hw = this.w / this.s / 2, hh = this.h / this.s / 2;
    this.bub.forEach((b, i) => { if (b.dead) { if (b.wait >= 0 && (b.wait -= dt) <= 0) Object.assign(b, { x: (Math.random() - .5) * hw * 2, y: y - hh * 1.25, z: -5 + Math.random() * 8, r: .035 + Math.random() ** 3 * .17, v: .8 + Math.random() * 1.1, dead: false }); }
      else { b.y += b.v * dt; b.r += dt * .006; if (b.y > y + hh * 1.3 || b.y < y - hh * 2.5) { b.dead = true; b.wait = b.once ? -1 : Math.random() * 5; b.once = false; } }
      const s = b.dead ? 0 : b.r; M.makeScale(s, s * (1 + Math.sin(this.t * 7 + b.p) * .06), s).setPosition(b.x + Math.sin(this.t * 2.2 + b.p) * .16, b.y, b.z); this.air.setMatrixAt(i, M); }); this.air.instanceMatrix.needsUpdate = true;
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro?.disconnect(); this.io?.disconnect(); this.el.classList.remove('ready', 'flat'); if (this.r) { free(this.scene); this.scene.environment?.dispose(); this.rt.dispose(); this.r.dispose(); this.r.forceContextLoss(); } this.c.remove(); }
}
