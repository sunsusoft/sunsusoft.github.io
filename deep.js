// deep.js: 첫 화면. 블렌더 사이클스로 렌더링한 물 위의 나무와 물속의 뿌리를 한 장면으로 잇습니다.
// 화면을 내리면 카메라가 물속으로 내려갑니다. 수면은 기둥마다 용수철을 단 1차원 파동, 물속은 격자 위의
// 2차원 파동을 실시간으로 계산해 사진과 litehtml이 조판한 글을 함께 굴절시킵니다.
import { paintItem } from './typeset.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;
export const photo = narrow => ['sky', narrow ? 'up-s' : 'up', narrow ? 'up-s-m' : 'up-m', narrow ? 'dn-s' : 'dn', narrow ? 'dn-s-m' : 'dn-m'].map(n => `img/deep/${n}.webp`);
const load = src => fetch(src).then(r => { if (!r.ok) throw Error(src); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }));
const kept = new Map(), once = src => { if (!kept.has(src)) { const p = load(src); p.catch(() => kept.delete(src)); kept.set(src, p); } return kept.get(src); };
export const warm = narrow => photo(narrow).forEach(once);

const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const SIM = `#version 300 es
precision highp float;uniform sampler2D H;uniform vec2 G;uniform vec4 D[8];uniform int N;out vec4 o;
void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=ivec2(G)-1;
#define T(x,y) texelFetch(H,clamp(c+ivec2(x,y),ivec2(0),m),0).r
vec2 s=texelFetch(H,c,0).rg;s.g+=((T(1,0)+T(-1,0)+T(0,1)+T(0,-1))*.25-s.r)*1.6;s.g*=.978;s.r=(s.r+s.g)*.998;
for(int i=0;i<N;i++){float d=length(gl_FragCoord.xy-D[i].xy)/D[i].z;s.r+=D[i].w*exp(-d*d*2.)*(1.-d*d);}o=vec4(s,0,1);}`;
// 사진의 좌표(미터): 폭 20, 나무 밑동의 물 높이가 0. 물 위 사진은 14.02부터 -0.98까지, 물속 사진은 0.68부터 -15.82까지
const FS = `#version 300 es
precision highp float;
uniform sampler2D U,Um,K,D,Dm,W,X,H,L;uniform vec2 S,G,R,M;uniform vec3 V,P;uniform float t,k,sim,aw,ax,fall,wm;out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h1(vec2(i,3.7)),h1(vec2(i+1.,3.7)),f);}
float caus(vec2 q){vec2 p=mod(q*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float s=t*.5*(1.-3.5/float(n+1))+23.;i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
vec3 ramp(float z){vec3 c=mix(vec3(.47,.86,1.),vec3(.19,.65,.96),smoothstep(0.,.32,z));c=mix(c,vec3(.075,.47,.87),smoothstep(.2,.8,z));c=mix(c,vec3(.04,.33,.76),smoothstep(.7,1.7,z));return mix(c,vec3(.025,.21,.58),smoothstep(1.5,2.8,z));}
float shaft(vec2 p,float y){vec2 q=vec2(p.x+.32,1.35-p.y);float a=atan(q.x,q.y+.25);return smoothstep(-.15,1.,sin(a*21.+t*.21)*.5+sin(a*37.-t*.33+1.7)*.3+sin(a*63.+t*.5)*.2)*exp(-y*1.5);}
float line(float x){float i=clamp(x/S.x,0.,1.)*float(textureSize(L,0).x-1),f=floor(i);return mix(texelFetch(L,ivec2(f,0),0).r,texelFetch(L,ivec2(min(f+1.,float(textureSize(L,0).x-1)),0),0).r,i-f);}
vec2 at(vec2 p){return vec2(V.x+p.x/S.x*V.z*S.x/S.y,V.y-p.y/S.y*V.z);}
vec4 pic(sampler2D s,vec2 uv){return texture(s,uv);}
vec3 over(vec2 p){vec2 w=at(p),u=vec2((w.x-R.x)/(R.y-R.x),(14.02-w.y)/15.);
 vec2 m0=M*vec2(1.,.45);vec3 m=texture(Um,u).rgb;
 float brush=exp(-dot(p-P.xy,p-P.xy)/26000.)*P.z;
 vec2 d=m0*(.0055-.0085*m.r);
 float a=(.75+brush*4.)*m.g;d+=vec2(sin(w.x*1.7+w.y*.6+t*1.25)+.55*sin(w.x*6.3-w.y*4.1+t*3.1),.5*sin(w.x*4.4+w.y*3.+t*2.3))*a*.00115*20./(R.y-R.x);
 float z=clamp((.62-w.y)/1.6,0.,1.);d+=vec2(sin(w.y*62./(.35+z)+t*1.9+w.x*.7)*.0022,sin(w.x*3.1/(.25+z)+t*1.3)*.0035+sin(w.x*7.7/(.25+z)-t*2.1+w.y*30.)*.002)*m.b*z;
 vec4 c=texture(U,u+d);
 vec2 s=vec2(w.x/20.,(14.02-w.y)/15.)+m0*-.004;s.y=clamp(s.y,.003,.93);
 float f=t*.011,f0=fract(f),f1=fract(f+.5);vec3 sk=mix(texture(K,s+vec2(-.11*f0+.05,0)).rgb,texture(K,s+vec2(-.11*f1+.05,0)).rgb,abs(f0*2.-1.));
 vec3 r=c.rgb+sk*(1.-c.a);
 return r;}
vec3 under(vec2 p,vec2 rf,out float m0){vec2 w=at(p+rf),u=vec2((w.x-R.x)/(R.y-R.x),(.68-w.y)/16.5);float dep=max(0.,-w.y);
 vec4 q=texture(Dm,u);vec2 d=M*vec2(1.,.4)*(.006-.010*q.r);d+=vec2(sin(w.y*.9+t*.8)+.5*sin(w.y*2.3-t*1.3+w.x),0.)*q.g*.0032*20./(R.y-R.x);d+=vec2(sin(w.y*2.7+t*1.1),cos(w.x*2.1-t*.9))*.0009;
 vec3 c=texture(D,clamp(u+d,vec2(-9.,.002),vec2(9.,.998))).rgb;float on=1.-q.r;m0=on;
 float cs=caus(vec2(w.x*.23+w.y*.05,w.y*.17+w.x*.03))*.7+caus(vec2(w.x*.41+.3,w.y*.33))*.4;
 c*=1.+on*(cs*1.7-.10)*exp(-dep*.10);
 vec2 s=(p+rf)/S;float asp=S.x/S.y;vec2 pp=vec2((s.x-.5)*asp,1.-s.y);
 vec3 sea=ramp(.32+s.y*.85)+vec3(.55,.85,1.)*shaft(pp,s.y)*.367;vec2 g=vec2(pp.x-.35*min(asp,1.),pp.y-.5);sea+=vec3(.10,.34,.62)*exp(-dot(g,g)*3.2)*.53;sea*=1.-.20*smoothstep(.1,1.25,length(vec2((s.x-.5)*1.1,.45-s.y)));
 // 물결 사이로 내려오는 빛줄기
 float a=(w.x+3.5)/(16.+dep)*30.;float ray=smoothstep(.36,1.02,n1(a*.62+t*.07)*.60+n1(a*1.55-t*.11+9.)*.40)*(.72+.28*n1(a*5.+t*.25))*exp(-dep*.085)*smoothstep(-.3,1.4,dep);
 c+=vec3(.50,.86,1.)*ray*.34*(1.-on*.5);
 float roof=exp(-max(0.,dep)*1.25);c+=vec3(.8,.98,1.)*roof*(.10+.55*caus(vec2(w.x*.16/(.16+dep*.32),.55/(.16+dep*.32))))*(1.-on*.6);
 c=mix(c,sea,max(smoothstep(8.6,14.6,dep),fall));
 for(int i=0;i<2;i++){float f=float(i),z=mix(74.,122.,f);vec2 q2=(p+M*(6.+f*10.)+vec2(sin(t*.2+f)*9.,V.y*S.y/V.z*(.8+f*.5)+t*(5.+f*4.)*-1.))/z,c2=floor(q2),r2=fract(q2)-.5;float h=h1(c2+f*17.);vec2 j=vec2(h1(c2+3.1),h1(c2+7.9))-.5;c+=vec3(.75,.95,1.)*step(.62,h)*smoothstep(.055+.03*f,0.,length(r2-j*.7))*(.20+.25*sin(t*.8+h*40.)*sin(t*.5+h*17.))*(1.-fall);}
 return c;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*k-gl_FragCoord.y)/k,u=p/S,e=1./G;
 float hl=texture(H,u-vec2(e.x,0)).r,hr=texture(H,u+vec2(e.x,0)).r,ht=texture(H,u-vec2(0,e.y)).r,hb=texture(H,u+vec2(0,e.y)).r,h0=texture(H,u).r;
 vec2 r=clamp(vec2(hr-hl,hb-ht)*sim*44.,-24.,24.);float lens=(h0*4.-hl-hr-ht-hb)*sim;
 float y=line(p.x),d=p.y-y,sl=(line(p.x+6.)-line(p.x-6.))/12.,on=0.;vec3 c;vec2 q=p;float wet=smoothstep(-.8,.8,d);
 if(d<1.){float b=exp(d/9.);q=p+vec2(-sl*46.*b,-b*7.);c=over(q);c*=1.-.10*b;c+=vec3(.9,1.,1.)*exp(d*d*-.16)*.35;}
 if(d>-1.){float th=wm,b=clamp(d/th,0.,1.),f=1.-b,g=f*f;vec2 rf=r+vec2(-sl*70.*f,(g*1.5+f*.2)*th*1.6);vec3 a=under(p,rf,on);
  a+=clamp(lens*1.4,-.10,.42)+clamp(dot(r,vec2(-.7))*.020,-.08,.30);
  float body=smoothstep(0.,.12,b)*(1.-smoothstep(.55,1.,b));a=mix(a,a*vec3(.50,.74,.86),body*.62);
  a+=vec3(.75,.97,1.)*exp(-d*d*.045)*.62;a+=vec3(.7,.95,1.)*exp(-pow((d-th)/2.6,2.))*(.20+.35*smoothstep(-.1,.25,sl+.10*sin(p.x*.013+t)));
  vec2 qq=p+rf*.6+vec2(sin(p.y/31.+t*1.6),cos(p.x/43.+t*1.3))*.55*smoothstep(0.,60.,d);
  c=mix(c,a,wet);q=mix(q,qq,wet);}
 float cs=wet*caus(p/520.)*.30;
 vec4 w=texture(W,q/S)*aw;if(w.a>.003){vec3 i=w.rgb/w.a;float ink=1.-smoothstep(.18,.42,max(i.r,max(i.g,i.b)));i=mix(i,vec3(1.),ink*wet);c=mix(c,i*(1.-wet*.04)+cs*(1.-ink*.6),w.a);}
 vec4 x=texture(X,q/S)*ax*wet;c=mix(c,x.rgb/max(x.a,.003)+cs*.4,x.a);
 o=vec4(c+(h1(gl_FragCoord.xy+fract(t))-.5)/160.,1);}`;
const QV = `#version 300 es
uniform vec2 S,P,Z;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec2 p=P+q*Z;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}`;
const QF = `#version 300 es
precision highp float;in vec2 q;uniform float M,A,F;out vec4 o;
void main(){float r=length(q),e=smoothstep(1.,1.-F,r);if(M<.5){float rim=smoothstep(.55,.98,r),s=smoothstep(.3,.0,length(q-vec2(-.4,-.45)))+.5*smoothstep(.2,.0,length(q-vec2(.42,.46)));o=vec4(clamp(rim*.62+.1+s,0.,1.)*e*A);}
else{float s=smoothstep(.42,.05,length(q-vec2(-.3,-.38))),b=smoothstep(.2,1.,r);vec3 c=mix(vec3(.80,.94,1.),vec3(.16,.50,.82),b*.75)+s*.7;float a=e*A*(.35+.55*b+s);a=min(a,1.);o=vec4(c*a,a);}}`;

export class Deep {
  constructor(el, top, low) {
    this.el = el; this.top = top; this.low = low; this.ac = new AbortController(); this.t = 30; this.s = this.goal = 0; this.drops = []; this.air = []; this.spray = []; this.m = [0, 0]; this.mg = [0, 0]; this.rub = 0; this.next = .6;
    const c = this.c = document.createElement('canvas'), g = this.g = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!g) { el.classList.add('flat'); return; }
    c.setAttribute('aria-hidden', 'true'); el.prepend(c); this.sim = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); this.k = Math.min(2, devicePixelRatio || 1);
    try { this.ps = this.prog(VS, SIM); this.pw = this.prog(VS, FS); this.pq = this.prog(QV, QF); } catch (e) { console.warn(e); c.remove(); this.g = null; el.classList.add('flat'); return; }
    g.bindVertexArray(g.createVertexArray()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.words = [top, low].map(f => { const c = document.createElement('canvas'); f.o.onpaint = () => { this.dirty = true; this.wake(); }; return { f, c, x: c.getContext('2d'), t: this.tex() }; });
    this.row = this.tex(g.NEAREST); this.blank = this.tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
    const on = (k, f, t = el) => t.addEventListener(k, f, { signal: this.ac.signal, passive: true }), at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    on('pointermove', e => {
      const [x, y] = at(e), l = this.last, n = performance.now(); this.last = [x, y, n]; if (calm.matches || !this.h) return; if (e.pointerType === 'mouse') this.mg = [x / this.w * 2 - 1, y / this.h * 2 - 1]; this.px = x; this.py = y; if (!l) return;
      const d = Math.hypot(x - l[0], y - l[1]); if (d < 2) return; this.rub = Math.min(1, this.rub + d * .012); const v = clamp((y - l[1]) / Math.max(8, n - l[2]) * 16, -46, 46), L = this.at(x);
      if (Math.abs(y - L) < 90 || (l[1] - L) * (y - L) < 0) { const f = Math.exp(-((y - L) ** 2) / 5200); this.poke(x, 44, v * f * .55 + (Math.random() - .5) * d * .12 * f); if (Math.abs(v) > 17 && f > .6) this.splash(x, L, Math.abs(v) / 46, 3); }
      if (y > L + 14) this.drop(x, y, 15, Math.min(.16, .03 + d * .004));
    });
    on('pointerleave', () => { this.last = null; this.mg = [0, 0]; });
    on('pointerdown', e => { if (calm.matches || !this.h) return; const [x, y] = at(e), L = this.at(x); if (y > L - 60) { const near = Math.exp(-(((y - L) / 170) ** 2)); this.poke(x, 38, 40 * near); if (near > .5) this.splash(x, L, near, 16); } if (y > L) { this.drop(x, y, 24, -.9); for (let i = 0; i < 10; i++) this.bubble(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 60, i * .05); } });
    on('webglcontextlost', () => { this.lost = true; this.words.forEach(w => w.f.el.classList.remove('sunk')); c.style.display = 'none'; el.classList.add('flat'); }, c);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.io = new IntersectionObserver(e => { this.seen = e[0].isIntersecting; this.wake(); }); this.io.observe(el); this.size();
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n) };
  }
  tex(f, wrap) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f || g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f === g.NEAREST ? f : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wrap || g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }
  async pics(small) {
    if (this.small === small) return; this.small = small; const g = this.g;
    try {
      const b = await Promise.all(photo(small).map(once)); if (this.dead || this.lost || this.small !== small) return; this.old?.forEach(t => g.deleteTexture(t));
      this.shots = this.old = b.map(i => { const t = this.tex(g.LINEAR_MIPMAP_LINEAR, g.MIRRORED_REPEAT); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D); return t; }); this.R = small ? [7.2, 19.2] : [0, 20]; this.dirty = true; this.wake();
    } catch (e) { console.warn(e); this.el.classList.add('flat'); this.c.style.display = 'none'; this.lost = true; this.words.forEach(w => w.f.el.classList.remove('sunk')); }
  }
  size() {
    const g = this.g, w = this.el.clientWidth, h = this.el.clientHeight; if (!g || !w || !h) return; this.c.width = Math.round(w * this.k); this.c.height = Math.round(h * this.k); this.dirty = true;
    if (w !== this.w || h !== this.h) {
      const s = Math.max(w, h) > 1300 ? Math.max(w, h) / 325 : 4; this.w = w; this.h = h; this.gw = Math.ceil(w / s); this.gh = Math.ceil(h / s); this.cell = s; this.N = Math.max(48, Math.round(w / 8)); this.y = new Float32Array(this.N); this.v = new Float32Array(this.N); this.out = new Float32Array(this.N); this.pics(w <= 480);
      if (this.sim) {
        this.grid?.forEach(b => { g.deleteTexture(b.t); g.deleteFramebuffer(b.f); });
        this.grid = [0, 1].map(() => { const t = this.tex(), f = g.createFramebuffer(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, this.gw, this.gh, 0, g.RGBA, g.HALF_FLOAT, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); return { t, f }; });
        if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) this.sim = false; g.bindFramebuffer(g.FRAMEBUFFER, null);
      }
    }
    this.wake();
  }
  go(s) { this.goal = s; this.wake(); }
  // 카메라: 처음에는 나무 전체와 수면이 보이고, 내려갈수록 뿌리와 깊은 물이 보입니다
  shot(s) {
    const a = this.w / this.h, tall = this.w < 821 && a < 1, h0 = tall ? Math.max(10.7 / a, 19) : Math.min(Math.max(12.9, 20.4 / a), 27.5 / a), h1 = tall ? Math.min(h0, 15.2) : h0, f = tall ? .875 : .80, p = ease(s, .08, 1.45), h = mix(h0, h1, p), w = h * a;
    const y0 = -.35 + f * h0, y1 = -.95, y = mix(y0, y1, p) - ease(s, 1.7, 3.5) * 13.5, x = tall ? clamp(13.2 - w / 2, 7.2, 19.2 - w) : Math.min(13.2 - w * .5, 19.25 - w);
    return { x: Math.max(x, 19.25 - w), y, h, base: (y + .35) / h * this.h, p };
  }
  at(x) { const n = this.N, i = clamp(x / this.w) * (n - 1), a = Math.floor(i); return this.out ? mix(this.out[a], this.out[Math.min(n - 1, a + 1)], i - a) : 1e6; }
  poke(x, r, f) { const n = this.N, s = this.w / (n - 1); for (let i = Math.max(0, Math.floor((x - r * 3) / s)); i < Math.min(n, (x + r * 3) / s); i++) { const d = (i * s - x) / r; this.v[i] += f * 7 * Math.exp(-d * d) * (1 - .55 * d * d); } this.wake(); }
  splash(x, y, f, n) { for (let i = 0; i < n && this.spray.length < 70; i++) this.spray.push({ x: x + (Math.random() - .5) * 40, y: y - 3, vx: (Math.random() - .5) * 360 * f, vy: -(130 + Math.random() * 380) * f, r: 1.6 + Math.random() ** 2 * 6 }); for (let i = 0; i < n * .6; i++) this.bubble(x + (Math.random() - .5) * 50, y + 16 + Math.random() * 50, i * .03); }
  drop(x, y, r, s) { if (this.drops.length < 60) this.drops.push([x / this.cell, y / this.cell, Math.max(2, r / this.cell), s]); }
  bubble(x, y, wait = 0, r) { if (this.air.length < 60) this.air.push({ x, y, a: -wait, r: r || 2.5 + Math.random() ** 2 * 11, p: Math.random() * 6 }); }
  paint() {
    this.dirty = false; const g = this.g, b = this.el.getBoundingClientRect();
    for (const w of this.words) { const f = w.f, c = w.x; if (!f.page) continue; w.c.width = this.c.width; w.c.height = this.c.height; const a = f.el.getBoundingClientRect(); c.setTransform(this.k, 0, 0, this.k, (a.left - b.left) * this.k, (a.top - b.top) * this.k); for (const i of f.page.items) paintItem(c, i, f.ink && (i.rgba >>> 8) === 0x17191d ? f.ink : null, f.again); g.bindTexture(g.TEXTURE_2D, w.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, w.c); w.on = true; if (this.shots) f.el.classList.add('sunk'); }
  }
  wake() { if (!this.raf && !this.dead && this.g && !this.lost && this.w) this.raf = requestAnimationFrame(t => this.frame(t)); }
  ripple() {
    const g = this.g, p = this.ps, d = this.drops.splice(0, 8); g.useProgram(p.p); g.viewport(0, 0, this.gw, this.gh); g.disable(g.BLEND); g.uniform2f(p.u('G'), this.gw, this.gh); g.uniform1i(p.u('H'), 0); g.uniform1i(p.u('N'), d.length); if (d.length) g.uniform4fv(p.u('D'), d.flat());
    const [a, b] = this.grid; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.drawArrays(g.TRIANGLES, 0, 3); this.grid = [b, a]; g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  wave() { const { y, v, N } = this; for (let i = 0; i < N; i++) { const l = y[i ? i - 1 : 1], r = y[i < N - 1 ? i + 1 : N - 2]; v[i] = (v[i] + ((l + r - 2 * y[i]) * 900 - y[i] * 16) / 120) * .9905; } for (let i = 0; i < N; i++) y[i] = clamp(y[i] + v[i] / 120, -90, 90); }
  frame(now) {
    this.raf = 0; if (this.dead || this.lost || !this.seen || this.hidden) { this.then = 0; return; }
    const g = this.g, raw = this.then ? (now - this.then) / 1000 : .016, dt = Math.min(.05, raw), { w, h, k } = this, quiet = calm.matches; this.then = now; if (this.dirty) this.paint(); if (!this.shots) return;
    const was = this.s; this.s = quiet ? this.goal : was + (this.goal - was) * (1 - Math.exp(-dt * 9)); if (Math.abs(this.s - this.goal) < .0004) this.s = this.goal; const V = this.shot(this.s), dy = this.prev ? (this.prev.y - V.y) / V.h * h : 0; this.prev = V;
    if (!quiet) {
      this.t += dt; for (const i of [0, 1]) this.m[i] += (this.mg[i] - this.m[i]) * (1 - Math.exp(-dt * 3.2)); this.rub *= Math.exp(-dt * 1.7);
      this.move(dt, dy); this.acc = Math.min(4, (this.acc || 0) + dt * 60); if (this.sim) while (this.acc >= 1) { this.ripple(); this.acc--; } this.tick = Math.min(8, (this.tick || 0) + dt * 120); while (this.tick >= 1) { this.wave(); this.tick--; }
      this.slow = (this.slow || 0) * .96 + (raw > .024 ? .04 : 0); if (this.slow > .6 && k > 1) { this.k = Math.max(1, k - .4); this.slow = 0; this.size(); this.paint(); }
    }
    const A = Math.min(9, 4 + w * .0035), t = quiet ? 3 : this.t, N = this.N; for (let i = 0; i < N; i++) { const x = i / (N - 1) * w; this.out[i] = V.base + this.y[i] + A * (Math.sin(x * .0052 + t * 1.05) + .55 * Math.sin(x * .0117 - t * 1.5 + 1) + .28 * Math.sin(x * .027 + t * 2.3 + 4)); }
    g.bindTexture(g.TEXTURE_2D, this.row); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.R32F, N, 1, 0, g.RED, g.FLOAT, this.out); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    let p = this.pw; g.useProgram(p.p); g.viewport(0, 0, this.c.width, this.c.height); g.disable(g.BLEND); const [sky, up, upm, dn, dnm] = this.shots;
    [[up, 'U'], [upm, 'Um'], [sky, 'K'], [dn, 'D'], [dnm, 'Dm'], [this.words[0].on ? this.words[0].t : this.blank, 'W'], [this.words[1].on ? this.words[1].t : this.blank, 'X'], [this.sim ? this.grid[0].t : this.blank, 'H'], [this.row, 'L']].forEach(([t, n], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(p.u(n), i); }); g.activeTexture(g.TEXTURE0);
    const a = this.fade(this.s); g.uniform2f(p.u('S'), w, h); g.uniform2f(p.u('G'), this.gw, this.gh); g.uniform2f(p.u('R'), ...this.R); g.uniform2f(p.u('M'), ...this.m); g.uniform3f(p.u('V'), V.x, V.y, V.h); g.uniform3f(p.u('P'), this.px ?? -999, this.py ?? -999, this.rub); g.uniform1f(p.u('t'), t); g.uniform1f(p.u('k'), this.c.height / h); g.uniform1f(p.u('sim'), this.sim ? 1 : 0); g.uniform1f(p.u('aw'), a[0]); g.uniform1f(p.u('ax'), a[1]); g.uniform1f(p.u('fall'), ease(this.s, 2.5, 3.2)); g.uniform1f(p.u('wm'), w < 821 ? 17 : 26); g.drawArrays(g.TRIANGLES, 0, 3);
    p = this.pq; g.useProgram(p.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.uniform2f(p.u('S'), w, h);
    const q = (m, x, y, zx, zy, a, f) => { g.uniform1f(p.u('M'), m); g.uniform2f(p.u('P'), x, y); g.uniform2f(p.u('Z'), zx, zy); g.uniform1f(p.u('A'), a); g.uniform1f(p.u('F'), f); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    for (const b of this.air) if (b.a > 0) q(0, b.x + Math.sin(b.a * 4 + b.p) * b.r * .8, b.y, b.r, b.r * (1 - .1 * Math.sin(b.a * 9)), Math.min(1, b.a * 4) * .85, Math.min(.5, 2.4 / b.r)); for (const b of this.spray) { const s = 1 + Math.min(.6, Math.abs(b.vy) / 900); q(1, b.x, b.y, b.r / s, b.r * s, .95, Math.min(.6, 2 / b.r)); }
    if (!quiet || this.s !== this.goal) this.wake();
  }
  fade(s) { return [1 - (this.w < 821 && this.w < this.h ? ease(s, .16, .46) : ease(s, .78, 1.12)), ease(s, 1.16, 1.5) * (1 - ease(s, 2.2, 2.6))]; }
  move(dt, dy) {
    const { w, h } = this; if (Math.abs(dy) > .3) { const f = clamp(dy, -40, 40); for (let i = 0; i < 2; i++) this.poke(Math.random() * w, 60 + Math.random() * 120, f * .32 * (Math.random() - .35)); }
    for (const b of this.air) { b.a += dt; b.y -= dy; if (b.a > 0) b.y -= (46 + b.r * 7) * Math.min(1, b.a * 2) * dt; } this.air = this.air.filter(b => { const L = this.at(b.x); if (b.a > .1 && b.y - b.r < L + 3) { this.poke(b.x, 12 + b.r, -b.r * .9); return false; } return b.y > -40 && b.y < h + 160; });
    for (const b of this.spray) { b.vy += 1150 * dt; b.x += b.vx * dt; b.y += b.vy * dt - dy; } this.spray = this.spray.filter(b => { if (b.vy > 0 && b.y > this.at(b.x)) { this.poke(b.x, 9 + b.r * 2, b.r * 1.5); return false; } return b.y < h + 60; });
    if ((this.next -= dt) < 0) { const deep = this.s > .6; this.next = (deep ? .35 : 1.2) + Math.random() * (deep ? .9 : 1.8); const x = w * (.08 + Math.random() * .88), y = deep ? h + 20 : mix(this.at(x), h, .5 + Math.random() * .5); for (let i = 0; i < (deep ? 4 : 2); i++) this.bubble(x + Math.random() * 40, y + Math.random() * 50, i * .16); }
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro?.disconnect(); this.io?.disconnect(); for (const f of [this.top, this.low]) { f.o.onpaint = null; f.el.classList.remove('sunk'); } this.el.classList.remove('flat'); this.g?.getExtension('WEBGL_lose_context')?.loseContext(); this.c.remove(); }
}
