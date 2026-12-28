// props.js: 장면에 쓰는 물건들. 기기, 종이, 톱니바퀴, 글자표
import * as T from './vendor/three.js';
import { Page, paint, paintItem } from './typeset.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
export const out = t => 1 - (1 - clamp(t)) ** 3;
export const lerp = (a, b, t) => a + (b - a) * t;
export const near = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

/* litehtml이 그린 그림 */
export function draw(html, w, { h, k = 2, canvas = document.createElement('canvas'), again } = {}) {
  const pg = new Page(html, w), c = canvas, H = h || pg.h; c.width = Math.round(w * k); c.height = Math.round(H * k);
  const x = c.getContext('2d'); const go = () => { x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, w, H); for (const i of pg.items) paintItem(x, i, null, () => { go(); again?.(); }); };
  go(); pg.close(); return c;
}
export const texture = (c, color = true) => { const t = new T.CanvasTexture(c); t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; return t; };
export function photo(src, color = false, done) {
  const t = new T.Texture(); t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8;
  const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; done?.(); }; im.src = src; return t;
}
// 화면이 켜지기 전까지 쓰는 한 점짜리 그림
let dot; export const blank = () => dot ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#eef3fa'; x.fillRect(0, 0, 2, 2); const t = texture(c, false); t.keep = true; return t; })();

/* 재질 */
export const metal = (color, o = {}) => new T.MeshStandardMaterial({ color, metalness: 1, roughness: .3, ...o });
export const clay = (color, o = {}) => new T.MeshPhysicalMaterial({ color, metalness: 0, roughness: .62, specularIntensity: .4, ...o });

/* 둥근 사각형 */
export function rr(w, h, r, S = T.Shape) {
  const s = new S(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
}
export function slab(w, h, r, t, bevel, mat) {
  const g = new T.ExtrudeGeometry(rr(w - bevel * 2, h - bevel * 2, r - bevel), { depth: t - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 20 }); g.translate(0, 0, bevel - t / 2);
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
export function plate(w, h, r, mat) {
  const g = new T.ShapeGeometry(rr(w, h, r), 20), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return new T.Mesh(g, mat);
}

/* 화면 두 장을 섞어 보여 주는 재질. 앱 화면의 색을 그대로 내보냅니다. */
export const screenMat = a => new T.ShaderMaterial({
  uniforms: { a: { value: a }, b: { value: a }, k: { value: 0 }, lum: { value: 1 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D a,b;uniform float k,lum;varying vec2 v;void main(){float e=smoothstep(0.,1.,clamp(k*1.6-(1.-v.y)*.6,0.,1.));gl_FragColor=vec4(mix(texture2D(a,v).rgb,texture2D(b,v).rgb,e)*lum,1.);}' });
const glare = () => new T.MeshPhysicalMaterial({ color: 0, roughness: .12, metalness: 0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: .55, specularIntensity: 1 });

/* 휴대폰과 태블릿. 화면 크기 w, h는 유리 안쪽 기준입니다. */
export function device(w, h, tex, { r = .46, t = .3, rim = .13, color = '#dfe6f0', back = false, shine = .5 } = {}) {
  const g = new T.Group(), W = w + rim * 2, H = h + rim * 2, body = slab(W + .06, H + .06, r + .03, t, .07, metal(color, { roughness: .26 })); g.add(body);
  const glass = plate(W - .06, H - .06, r - .03, new T.MeshPhysicalMaterial({ color: '#04060a', roughness: .12, metalness: 0, specularIntensity: .25 })); glass.position.z = t / 2 + .002; g.add(glass);
  const mat = screenMat(tex), face = plate(w, h, r - rim * .7, mat); face.position.z = t / 2 + .006; g.add(face);
  const gl = plate(W - .06, H - .06, r - .03, glare()); gl.material.specularIntensity = shine; gl.position.z = t / 2 + .012; gl.renderOrder = 3; g.add(gl);
  if (H > W) for (const [y, l] of [[h * .2, .8], [h * .06, .42]]) { const b = slab(.07, l, .035, .1, .02, body.material); b.position.set(W / 2 + .045, y, 0); g.add(b); }
  if (back) {
    const p = slab(W - .1, H - .1, r - .05, .04, .015, new T.MeshPhysicalMaterial({ color: '#dfeaf6', roughness: .35, metalness: .1, clearcoat: .6, clearcoatRoughness: .3 })); p.position.z = -t / 2 - .012; g.add(p);
    const isle = slab(W * .5, W * .5, .34, .13, .04, metal('#e8eef6', { roughness: .22 })); isle.position.set(W * .2, H / 2 - W * .32, -t / 2 - .07); g.add(isle);
    g.lens = [];
    for (const [x, y, s] of [[-.4, .4, 1], [.4, -.4, 1], [.42, .42, .42]]) {
      const ring = new T.Mesh(new T.CylinderGeometry(.33 * s, .33 * s, .16, 40), metal('#aab6c6', { roughness: .2 })), eye = new T.Mesh(new T.CylinderGeometry(.27 * s, .27 * s, .165, 40), new T.MeshPhysicalMaterial({ color: s < 1 ? '#fff6dc' : '#050a16', roughness: .05, clearcoat: 1, emissive: s < 1 ? '#ffe9b0' : '#0b1f4c', emissiveIntensity: s < 1 ? .5 : .35 }));
      for (const m of [ring, eye]) { m.rotation.x = Math.PI / 2; m.position.set(W * .2 - x * .96, H / 2 - W * .32 + y * .96, -t / 2 - .2); g.add(m); } if (s === 1) g.lens.push(eye);
    }
  }
  g.screen = mat; g.face = face; g.size = { w, h, W, H, t }; return g;
}

/* 살짝 휜 종이 */
export function paper(tex, w, h, bend = .12) {
  const g = new T.PlaneGeometry(w, h, 18, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, y = p.getY(i) / h; p.setZ(i, bend * ((x * x) * 2.4 + Math.sin(y * 3.4 + .6) * .5 + x * y * .8)); } g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ map: tex, roughness: .85, specularIntensity: .18, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}

/* 인벌류트 톱니. 실제로 맞물려 돌아갑니다. */
export function gearShape(z, m, { add = 1, ded = 1.25, slack = .035, S = T.Shape } = {}) {
  const a = 20 * Math.PI / 180, r = z * m / 2, ra = r + m * add, rf = Math.max(r - m * ded, m), rb = r * Math.cos(a), inv = x => Math.tan(x) - x;
  const half = q => Math.PI / (2 * z) - slack / z + inv(a) - inv(Math.acos(Math.min(1, rb / Math.max(q, rb)))), pts = [], n = 7, lo = Math.max(rb, rf);
  for (let i = 0; i < z; i++) {
    const c = i / z * Math.PI * 2, P = (q, t) => pts.push(new T.Vector2(Math.cos(c + t) * q, Math.sin(c + t) * q));
    P(rf, -half(lo) - .12 / z); for (let k = 0; k <= n; k++) { const q = lerp(lo, ra, k / n); P(q, -half(q)); }
    for (let k = n; k >= 0; k--) { const q = lerp(lo, ra, k / n); P(q, half(q)); } P(rf, half(lo) + .12 / z);
  }
  return new S(pts);
}
export const hole = (r, x = 0, y = 0) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
export function solid(shape, t, mat, bevel = .035) {
  const g = new T.ExtrudeGeometry(shape, { depth: t - bevel * 2, bevelSize: bevel * .6, bevelOffset: -bevel * .6, bevelThickness: bevel, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, bevel - t / 2);
  const m = new T.Mesh(T.toCreasedNormals(g, .5), mat); m.castShadow = m.receiveShadow = true; return m;
}
export function outline(shape, color, op = 1) {
  const mk = p => new T.LineLoop(new T.BufferGeometry().setFromPoints(p.map(v => new T.Vector3(v.x, v.y, 0))), new T.LineBasicMaterial({ color, transparent: true, opacity: op })), { shape: s, holes } = shape.extractPoints(40), g = new T.Group();
  g.add(mk(s), ...holes.map(mk)); return g;
}

/* 여러 상자를 하나로 */
export function boxes(list) { return T.mergeGeometries(list.map(([x, y, z, w, h, d]) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return g; })); }
export const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

/* 글자표: 늘 앞을 봅니다 */
export function label(html, high) {
  const c = document.createElement('canvas'); const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 9;
  m.write = html => { const pg = new Page(html, 900), box = pg.items.filter(i => i.t === 'text'), w = Math.ceil(Math.max(...box.map(i => i.x + i.w)) - Math.min(...box.map(i => i.x))) + 44, h = pg.h, k = 2; const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.scale(k, k); x.beginPath(); x.roundRect(0, 0, w, h, h / 2.6); x.clip(); x.translate(w / 2 - 450, 0); x.fillStyle = m.bg || '#1b64ff'; x.fillRect(0, 0, 900, h); paint(x, pg); pg.close(); m.material.map?.dispose(); m.material.map = texture(c); m.material.needsUpdate = true; m.scale.set(high * w / h, high, 1); };
  if (html) m.write(html); return m;
}
export function free(o) { o.traverse(m => { m.geometry?.dispose(); const l = m.material ? [m.material].flat() : []; l.forEach(x => { for (const k of ['map']) if (x[k] && !x[k].keep) x[k].dispose(); if (x.uniforms) for (const u of Object.values(x.uniforms)) if (u.value?.isTexture && !u.value.keep) u.value.dispose(); x.dispose(); }); }); }
