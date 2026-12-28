// scenes.js: 제품마다 하나씩 있는 장면. 모두 { group, update(dt, s), pick?, drag?, act? }를 돌려줍니다.
import * as T from './vendor/three.js';
import { draw, texture, photo, blank, device, paper, label, slab, plate, metal, clay, gearShape, hole, solid, outline, boxes, mesh, clamp, ease, out, lerp, near } from './props.js';
import { PAPERS, formPaper, termLines, deskPaper, phonePaper, tag } from './papers.js';

const V = (x, y, z) => new T.Vector3(x, y, z), Q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
const bob = (o, t, s, k = 1) => { o.position.y = o.home.y + Math.sin(t * .8 + s) * .1 * k; o.rotation.z = o.home.rz + Math.sin(t * .55 + s * 1.7) * .018 * k; };
const anchor = o => { o.home = { x: o.position.x, y: o.position.y, z: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z }; return o; };

/* 순수오피스: 문서를 누르면 휴대폰에서 열립니다. 화면은 실제 앱입니다. */
function office({ state }) {
  const group = new T.Group(), rig = new T.Group(); group.add(rig); rig.scale.setScalar(.95); rig.position.x = -.3;
  const shots = PAPERS.map(p => photo(`img/s-${p.id}.webp`)), phone = device(3.72, 6.2, shots[0]); phone.position.set(-.05, -.05, .4); phone.rotation.set(.03, -.3, .03); rig.add(anchor(phone));
  const spots = [[-3.5, 2.05, -1.5, .06, .42, .07, 2.75], [-3.15, -2.25, .5, -.05, .4, -.06, 2.75], [3.9, 2.85, -2, .04, -.42, -.05, 3.2], [4.35, -.2, -.9, 0, -.46, .04, 3.5], [3.1, -2.95, 2.3, -.1, -.3, -.09, 2.2]];
  const sheets = PAPERS.map((p, i) => { const [x, y, z, rx, ry, rz, w] = spots[i], t = texture(draw(p.html, p.w, { h: p.h, k: 1.7, again: () => { t.needsUpdate = true; } })), m = paper(t, w, w * p.h / p.w, .1); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); anchor(m); m.q0 = m.quaternion.clone(); m.p0 = m.position.clone(); m.k = 0; m.to = 0; m.up = 0; m.w = w; rig.add(m); return m; });
  let cur = 0, idle = 0, hover = -1; sheets[0].k = sheets[0].to = 1; const dock = V(0, 0, 0);
  const open = (i, by) => { if (i === cur) return; idle = by ? -7 : 0; const u = phone.screen.uniforms; u.a.value = shots[cur]; u.b.value = shots[i]; u.k.value = 0; sheets[cur].to = 0; sheets[i].to = 1; cur = i; state({ i }); };
  return {
    group, open, act: (n, v) => n === 'open' && open(v, true),
    pick(ray, tap) { const h = ray && ray.intersectObjects(sheets.filter(s => s.k < .3))[0]; hover = h ? sheets.indexOf(h.object) : -1; if (tap && hover >= 0) { open(hover, true); return true; } return hover >= 0 ? 'pointer' : ''; },
    update(dt, { t, off, on, quiet }) {
      rig.rotation.y = off * .5; rig.rotation.x = off * .12; if (!quiet) bob(phone, t, 0, .7); if (on && !quiet && (idle += dt) > 4.2) open((cur + 1) % 5);
      const u = phone.screen.uniforms; dock.copy(phone.position); const n = V(0, 0, .35).applyQuaternion(phone.quaternion); dock.add(n);
      sheets.forEach((s, i) => {
        const v = s.to - s.k; s.k = clamp(s.k + Math.sign(v) * Math.min(Math.abs(v), dt / .95)); s.up = near(s.up, i === hover ? 1 : 0, 9, dt); const k = ease(s.k), arc = Math.sin(Math.PI * k);
        s.position.lerpVectors(s.p0, dock, k); s.position.z += arc * 1.6 + s.up * .7; s.position.y += (quiet ? 0 : Math.sin(t * .75 + i * 1.9) * .12) * (1 - k); s.quaternion.slerpQuaternions(s.q0, phone.quaternion, Math.max(k, s.up * .35)); s.scale.setScalar(lerp(1, 3.5 / s.w, k) * (1 + s.up * .05));
        const f = clamp((s.k - .8) / .2); s.material.transparent = f > 0; s.material.opacity = 1 - f; s.visible = f < 1; s.castShadow = f < .5;
      });
      u.k.value = clamp((sheets[cur].k - .72) / .28); if (sheets[cur].k >= 1) { u.a.value = shots[cur]; u.k.value = 0; }
    } };
}

/* 순수CAD: 아파트 평면도.dxf. 화면의 도면에서 같은 치수로 벽이 올라옵니다. */
const PLAN = {
  wall: [[0, 0, 12, .2, [[1.5, 3.5], [4.2, 6.2], [8.6, 10.6]]], [0, 7.8, 12, .2, []], [0, .2, .2, 7.6, [[4.3, 6.3]]], [11.8, .2, .2, 7.6, [[5.8, 7.2]]]],
  inner: [[6.95, .2, .1, 1.3], [6.95, 2.4, .1, 5.4], [7.05, 4.95, 1.95, .1], [9.8, 4.95, 2, .1]],
  snap: [[0, 0], [12, 0], [12, 8], [0, 8], [7, 0], [7, 8], [7, 5], [12, 5], [7, 1.5], [7, 2.4], [9, 5], [9.8, 5]],
};
function planCanvas() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1180; const x = c.getContext('2d'), k = 113, ox = 1024 - 6 * k, oy = 590 + 4 * k, X = v => ox + v * k, Y = v => oy - v * k; x.fillStyle = '#1b222b'; x.fillRect(0, 0, 2048, 1180);
  x.strokeStyle = '#ffffff0b'; x.lineWidth = 1; for (let i = -4; i < 20; i++) { x.beginPath(); x.moveTo(X(i), 0); x.lineTo(X(i), 1180); x.moveTo(0, Y(i - 2)); x.lineTo(2048, Y(i - 2)); x.stroke(); }
  const box = (a, b, w, h, r = 0) => { x.beginPath(); x.roundRect(X(a), Y(b + h), w * k, h * k, r * k); x.stroke(); }, circ = (a, b, r) => { x.beginPath(); x.arc(X(a), Y(b), r * k, 0, 7); x.stroke(); };
  x.fillStyle = '#f4f7fb'; for (const [a, b, w, h] of [...PLAN.wall, ...PLAN.inner]) x.fillRect(X(a), Y(b + h), w * k, h * k);
  x.fillStyle = '#3d63ff'; for (const [a, b, w, h, win] of PLAN.wall) for (const [s, e] of win) w > h ? x.fillRect(X(s), Y(b + h) + 3, (e - s) * k, h * k - 6) : x.fillRect(X(a) + 3, Y(e), w * k - 6, (e - s) * k);
  x.strokeStyle = '#8d98a6'; x.lineWidth = 3; box(.9, 6.3, 2.8, 1, .12); box(1.05, 6.45, 2.5, .36, .08); circ(2.3, 4.9, .5); box(4.28, 1.3, 1.8, 1.2, .06); for (const [a, b] of [[4.78, 2.78], [5.58, 2.78], [4.78, 1.05], [5.58, 1.05], [4.02, 1.9], [6.32, 1.9]]) circ(a, b, .22); box(9.1, .6, 2, 2.1); box(9.22, 2.2, .78, .38, .08); box(10.18, 2.2, .78, .38, .08); box(7.4, .6, .6, .5); box(11.3, 3.2, .4, 1.6); box(10, 5.3, 1.6, 2.3, .2); box(10.12, 5.42, 1.36, 2.06, .3); box(8.6, 7.35, .6, .3); x.beginPath(); x.ellipse(X(8.9), Y(7), .27 * k, .38 * k, 0, 0, 7); x.stroke(); circ(7.7, 7.3, .27);
  x.strokeStyle = '#23d05b'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(7), Y(1.5)); x.lineTo(X(7.9), Y(1.5)); x.arc(X(7), Y(1.5), .9 * k, 0, -Math.PI / 2, true); x.stroke(); x.beginPath(); x.moveTo(X(9), Y(5)); x.lineTo(X(9), Y(4.2)); x.arc(X(9), Y(5), .8 * k, Math.PI / 2, 0, true); x.stroke();
  x.strokeStyle = '#2fe0f0'; x.lineWidth = 3; const dim = (a, b, c2, d) => { x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(c2), Y(d)); x.stroke(); for (const [p, q] of [[a, b], [c2, d]]) { x.beginPath(); x.moveTo(X(p) - 9, Y(q) + 9); x.lineTo(X(p) + 9, Y(q) - 9); x.stroke(); } }; dim(0, -.62, 7, -.62); dim(7, -.62, 12, -.62); dim(-.62, 0, -.62, 8); dim(12.62, 0, 12.62, 5); dim(12.62, 5, 12.62, 8);
  return c;
}
function cad({ world, state }) {
  const group = new T.Group(), tilt = new T.Group(), spin = new T.Group(); group.add(tilt); tilt.add(spin); tilt.rotation.x = .82; tilt.position.set(-.35, -.55, 0); const S = .515, H = 2.5 * S;
  const tab = device(9.35, 9.35 * 1180 / 2048, texture(planCanvas(), false), { r: .42, t: .26, rim: .16, shine: .07 }); tab.rotation.x = -Math.PI / 2; spin.add(tab); const top = .15;
  const k = 9.35 / 2048 * 113, X = v => (v - 6) * k, Z = v => -(v - 4) * k, U = k; const house = new T.Group(); house.position.y = top; spin.add(house);
  const bx = (a, b, w, d, y0, h) => [X(a + w / 2), y0 * U + h * U / 2, Z(b + d / 2), w * U, h * U, d * U], solidB = [], glassB = [], frame = [];
  for (const [a, b, w, d, win] of PLAN.wall) { const along = w > d; let s = along ? a : b; const end = along ? a + w : b + d; for (const [p, q] of [...win, [end, end]]) { if (p > s) solidB.push(along ? bx(s, b, p - s, d, 0, 2.5) : bx(a, s, w, p - s, 0, 2.5)); if (q > p) { const f = (y, h, th = 1) => along ? bx(p, b + d * (1 - th) / 2, q - p, d * th, y, h) : bx(a + w * (1 - th) / 2, p, w * th, q - p, y, h); solidB.push(f(0, .85)); solidB.push(f(2.2, .3)); glassB.push(f(.85, 1.35, .2)); frame.push(f(1.5, .05, .5)); } s = q; } }
  for (const [a, b, w, d] of PLAN.inner) solidB.push(bx(a, b, w, d, 0, 2.5)); solidB.push(bx(6.95, 1.5, .1, .9, 2.1, .4), bx(9, 4.95, .8, .1, 2.1, .4));
  const wallMat = clay('#f6f9fd', { roughness: .7 }), walls = new T.Group(); const wg = boxes(solidB); walls.add(mesh(wg, wallMat)); walls.add(new T.LineSegments(new T.EdgesGeometry(wg), new T.LineBasicMaterial({ color: '#2f6fff', transparent: true, opacity: .28 })));
  walls.add(mesh(boxes(glassB), new T.MeshPhysicalMaterial({ color: '#8fd0ff', roughness: .05, metalness: 0, transparent: true, opacity: .42, clearcoat: 1 })), mesh(boxes(frame), clay('#2f6fff'))); house.add(walls);
  const wood = clay('#e9d3b4'), soft = clay('#6aa5ff', { roughness: .9 }), white = clay('#ffffff', { roughness: .4 }), green = clay('#46b980', { roughness: .8 }), F = new T.Group(); house.add(F);
  const add = (m, ...l) => F.add(mesh(boxes(l.map(a => bx(...a))), m)), cyl = (m, a, b, r, y, h) => { const o = mesh(new T.CylinderGeometry(r * U, r * U, h * U, 28), m); o.position.set(X(a), (y + h / 2) * U, Z(b)); F.add(o); };
  add(soft, [.9, 6.3, 2.8, 1, .1, .34], [.9, 7.05, 2.8, .25, .1, .82], [.9, 6.3, .25, 1, .1, .58], [3.45, 6.3, .25, 1, .1, .58]); cyl(wood, 2.3, 4.9, .5, .36, .06); cyl(wood, 2.3, 4.9, .07, 0, .36);
  add(wood, [4.28, 1.3, 1.8, 1.2, .7, .06], [4.36, 1.38, .08, .08, 0, .7], [5.92, 1.38, .08, .08, 0, .7], [4.36, 2.34, .08, .08, 0, .7], [5.92, 2.34, .08, .08, 0, .7]); for (const [a, b] of [[4.78, 2.78], [5.58, 2.78], [4.78, 1.02], [5.58, 1.02], [4.02, 1.9], [6.34, 1.9]]) cyl(soft, a, b, .21, 0, .45);
  add(wood, [9.05, .55, 2.1, 2.2, 0, .24], [9.05, 2.7, 2.1, .1, 0, .95], [7.4, .6, .6, .5, 0, .48], [11.3, 3.2, .45, 1.6, 0, 2]); add(white, [9.1, .6, 2, 2.05, .24, .26], [9.22, 2.2, .78, .38, .5, .12], [10.18, 2.2, .78, .38, .5, .12], [10, 5.3, 1.6, 2.3, 0, .52], [8.6, 7.35, .6, .3, 0, .82], [8.68, 6.75, .44, .6, 0, .42]); add(soft, [9.1, .6, 2, 1.35, .5, .05]); cyl(white, 7.7, 7.3, .27, 0, .82); cyl(green, .75, .8, .3, .4, .55); cyl(white, .75, .8, .2, 0, .4);
  const FL = mesh(new T.PlaneGeometry(12 * U, 8 * U), clay('#dfe9f5')); FL.rotation.x = -Math.PI / 2; FL.position.y = .004; FL.castShadow = false; FL.material.transparent = true; house.add(FL);
  // 재기: 가까운 모서리에 붙고, 두 점을 누르면 길이가 나옵니다
  const hot = '#ffb02e', pin = () => { const g = new T.Group(), r = new T.Mesh(new T.TorusGeometry(.13, .026, 10, 36), new T.MeshBasicMaterial({ color: hot, toneMapped: false, depthTest: false })), d = new T.Mesh(new T.SphereGeometry(.05, 16, 12), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false, depthTest: false })); r.renderOrder = d.renderOrder = 8; g.add(r, d); g.visible = false; spin.add(g); return g; };
  const A = pin(), B = pin(), C = pin(), rod = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 10), new T.MeshBasicMaterial({ color: hot, toneMapped: false, depthTest: false })); rod.renderOrder = 7; rod.visible = false; spin.add(rod); const lab = label('', .56); lab.bg = hot; lab.visible = false; group.add(lab);
  let first = null, pair = null, grow = 0, up = 0, idle = 0, shown = '', yaw = -.5, vy = 0, step = 0; const auto = [[0, 1], [1, 2], [4, 5], [3, 1], [6, 7]], at = i => V(X(PLAN.snap[i][0]), top + H * U / S * up + .06, Z(PLAN.snap[i][1]));
  const setPair = (a, b) => { pair = [a, b]; grow = 0; const [p, q] = [PLAN.snap[a], PLAN.snap[b]], mm = Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * 1000); shown = mm.toLocaleString('ko-KR') + ' mm'; lab.write(tag(shown, { bg: hot, fg: '#1a1205' })); state({ mm: shown }); };
  const hit = V(0, 0, 0);
  const find = ray => { const inv = spin.matrixWorld.clone().invert(), o = ray.ray.origin.clone().applyMatrix4(inv), d = ray.ray.direction.clone().transformDirection(inv), y = at(0).y, k2 = (y - o.y) / d.y; if (k2 < 0) return -1; hit.copy(o).addScaledVector(d, k2); let best = -1, bd = .5; PLAN.snap.forEach((_, i) => { const e = at(i).distanceTo(hit); if (e < bd) { bd = e; best = i; } }); return best; };
  return {
    group, drag(dx, dy) { vy = dx * .006; yaw += vy; tilt.rotation.x = clamp(tilt.rotation.x + dy * .004, .35, 1.35); idle = -6; },
    pick(ray, tap) { const i = ray ? find(ray) : -1; C.visible = i >= 0; if (i >= 0) { C.position.copy(at(i)); C.i = i; idle = -8; } if (tap && i >= 0) { if (first === null || first === i) { first = i; pair = null; } else { setPair(first, i); first = null; } return true; } return i >= 0 ? 'crosshair' : ''; },
    update(dt, { t, off, on, quiet }) {
      up = quiet ? 1 : near(up, Math.abs(off) < .32 ? 1 : 0, 2.4, dt); const u = ease(up); walls.scale.y = Math.max(.002, u); F.children.forEach((m, i) => { const q = out(clamp(u * 2.2 - .8 - i * .035)); m.scale.setScalar(Math.max(.001, q)); m.visible = q > .01; }); walls.visible = u > .01; FL.material.opacity = u * .96;
      if (Math.abs(vy) > .0004) { yaw += vy *= Math.exp(-dt * 4); } spin.rotation.y = yaw + off * .9 + (quiet ? 0 : Math.sin(t * .25) * .12); if (!quiet) tilt.position.y = -.55 + Math.sin(t * .7) * .07;
      if (on && up > .9 && (idle += dt) > 0 && (!pair || idle > 3.4)) { if (first === null) { setPair(...auto[step++ % auto.length]); idle = .01; } }
      const a = first ?? pair?.[0]; A.visible = a !== undefined && a !== null && up > .5; if (A.visible) A.position.copy(at(a)); B.visible = rod.visible = lab.visible = !!pair && up > .5;
      if (pair) { grow = Math.min(1, grow + dt / .6); const p = at(pair[0]), q = at(pair[1]).lerp(p, 1 - ease(grow)); B.position.copy(q); rod.position.lerpVectors(p, q, .5); rod.scale.y = Math.max(.001, p.distanceTo(q)); rod.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); spin.updateWorldMatrix(true, false); lab.position.copy(group.worldToLocal(spin.localToWorld(rod.position.clone()))); lab.position.y += .42; lab.position.z += .4; lab.material.opacity = ease(grow * 2 - 1); }
      for (const o of [A, B, C]) o.children[0].rotation.x = Math.PI / 2;
    } };
}

/* 순수3D: 유성기어. 스케치, 돌출, 원형 패턴, 회전 순서로 만들어집니다. */
export const GEAR = { sun: 12, count: 3, thick: 12 };
export function planet(sun, n) { let p = Math.round(sun * 1.72); for (let i = 0; i < 12; i++) for (const q of [p + i, p - i]) if (q > 8 && (2 * (sun + q)) % n === 0 && (sun + q) * Math.sin(Math.PI / n) > q + 2.2) return q; return null; }
function threeD({ state }) {
  const group = new T.Group(), tilt = new T.Group(), spin = new T.Group(); group.add(tilt); tilt.add(spin); tilt.rotation.x = -.86; const o = { ...GEAR };
  const steel = metal('#e4ebf4', { roughness: .27 }), blue = metal('#2473ff', { roughness: .3, metalness: .55 }), gold = metal('#ffae35', { roughness: .28, metalness: .75 }), dark = metal('#93a3b8', { roughness: .35 });
  let parts, Z, yaw = .5, pitch = 0, vy = 0, turn = 0, step = -1, clock = 0, auto = true, stepT = 0; const kids = new T.Group(); spin.add(kids);
  const build = () => {
    kids.children.slice().forEach(c => { kids.remove(c); c.traverse(m => m.geometry?.dispose()); }); const s = o.sun, p = planet(s, o.count), r = s + 2 * p, m = 7.5 / r, th = o.thick / 12 * 1.05; Z = { s, p, r, m, th };
    const R = r * m / 2, ring = rr0(R + m * 1.25 + .5); ring.holes.push(gearShape(r, m, { add: 1.25, ded: 1, slack: -.035, S: T.Path })); const S1 = gearShape(s, m), P1 = gearShape(p, m); S1.holes.push(hole(s * m * .2)); P1.holes.push(hole(p * m * .2));
    const RG = solid(ring, th, steel), SG = solid(S1, th, gold), pg = solid(P1, th, blue).geometry, pl = Array.from({ length: o.count }, () => { const g = new T.Group(), q = mesh(pg, blue), pin = mesh(new T.CylinderGeometry(p * m * .19, p * m * .19, th * 1.35, 40), steel); pin.rotation.x = Math.PI / 2; g.add(q, pin); return g; });
    const shaft = mesh(new T.CylinderGeometry(s * m * .19, s * m * .19, th * 1.9, 40), steel); shaft.rotation.x = Math.PI / 2; SG.add(shaft);
    const cs = new T.Shape(), d = (s + p) * m / 2, n = o.count; for (let i = 0; i <= n * 24; i++) { const a = i / (n * 24) * Math.PI * 2, q = d * (.74 + .34 * Math.cos(a * n)); cs[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const car = solid(cs, .16, dark, .03); car.position.z = -th / 2 - .2;
    const lines = new T.Group(), ink = '#c8ecff'; lines.add(outline(ring, ink), outline(S1, '#ffd48a'), ...pl.map(() => outline(P1, ink))); kids.add(RG, SG, ...pl, car, lines); parts = { RG, SG, pl, car, lines, d };
  };
  const rr0 = r => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); return s; };
  const pose = (a, show) => { const { s, p, r } = Z, tau = Math.PI * 2, ts = a * (1 + r / s); parts.SG.rotation.z = ts; parts.lines.children[1].rotation.z = ts; let tr = 0; parts.pl.forEach((g, i) => { const full = i / parts.pl.length * tau, f = a + full * show, tp = f + Math.PI - tau / p * (.5 - (f - ts) * s / tau); g.position.set(Math.cos(f) * parts.d, Math.sin(f) * parts.d, 0); g.rotation.z = tp; const l = parts.lines.children[2 + i]; l.position.copy(g.position); l.rotation.z = tp; if (!i) tr = f - (f - tp) * p / r; g.visible = i === 0 || show > .02; l.visible = g.visible; }); const lock = tau / r; tr = ((tr % lock) + lock) % lock; parts.RG.rotation.z = parts.lines.children[0].rotation.z = tr; parts.car.rotation.z = a; };
  build(); const setStep = n => { if (n !== step) { step = n; stepT = 0; state({ step: n }); } };
  let ex = 0, pat = 0, spd = 0, line = 0;
  return {
    group, drag(dx, dy) { vy = dx * .007; yaw += vy; pitch = clamp(pitch + dy * .005, -.5, .7); },
    act(n, v) { if (n === 'step') { auto = false; setStep(v); } else { o[n] = v; build(); } }, info: () => Z,
    update(dt, { t, off, on, quiet }) {
      if (quiet) { step = 3; ex = pat = 1; } else if (Math.abs(off) > .55) { step = -1; ex = pat = spd = 0; auto = true; clock = 0; } else if (auto && Math.abs(off) < .4) { clock += dt; setStep(clock < 1.3 ? 0 : clock < 2.6 ? 1 : clock < 4.1 ? 2 : 3); }
      stepT += dt; ex = near(ex, step >= 1 ? 1 : 0, 4.5, dt); pat = near(pat, step >= 2 ? 1 : 0, 3.6, dt); spd = near(spd, step >= 3 ? 1 : 0, 2, dt); line = near(line, step <= 0 ? 1 : .0, 5, dt); if (!quiet) turn += dt * spd * .34;
      const e = Math.max(.004, ex); for (const m of [parts.RG, parts.SG, ...parts.pl]) { m.scale.z = e; m.position.z = 0; } parts.car.visible = pat > .5; parts.car.scale.setScalar(ease(pat * 2 - 1) || .001); for (const m of [parts.RG, parts.SG, ...parts.pl.map(g => g.children[0])]) m.visible = ex > .015; parts.pl.forEach(g => g.children[1].visible = pat > .6); parts.SG.children[0].visible = pat > .6;
      parts.lines.visible = line > .02 || ex < .5; parts.lines.position.z = Z.th / 2 * e + .02; parts.lines.children.forEach(g => g.children.forEach(l => l.material.opacity = Math.max(line, 1 - ex * 1.4)));
      pose(turn, ease(pat)); if (Math.abs(vy) > .0004) yaw += vy *= Math.exp(-dt * 4); spin.rotation.z = yaw + off * 1.1; tilt.rotation.x = -.86 + pitch + (quiet ? 0 : Math.sin(t * .4) * .05); tilt.rotation.y = quiet ? .12 : .12 + Math.sin(t * .33) * .08; group.children[0].position.y = quiet ? 0 : Math.sin(t * .7) * .08;
    } };
}

/* 순수스캐너: 빛이 지나가면 종이가 펴지고, 개인정보가 가려집니다. */
function scanner({ state }) {
  const group = new T.Group(), rig = new T.Group(); group.add(rig); rig.rotation.set(-.08, .3, .02); rig.position.set(-1.7, -.1, 0); const W = 4.9, H = 6.65;
  const ta = texture(draw(formPaper(false), 560, { h: 760, k: 2 })), tb = texture(draw(formPaper(true), 560, { h: 760, k: 2 })), nx = 64, ny = 84, g = new T.PlaneGeometry(W, H, nx, ny), P = g.attributes.position, flat = P.array.slice(), rough = P.array.slice();
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, folds = Array.from({ length: 15 }, () => { const a = rnd() * 6.283; return [Math.cos(a), Math.sin(a), (rnd() - .5) * 5, .1 + rnd() * .26, .35 + rnd() * 1.1]; });
  for (let i = 0; i < P.count; i++) { let x = flat[i * 3], y = flat[i * 3 + 1], z = 0, dx = 0, dy = 0; for (const [a, b, c, s, w] of folds) { const d = a * x + b * y - c, f = Math.abs(((d / w + 100.5) % 2 + 2) % 2 - 1), e = Math.exp(-Math.abs(d) * .55); z += (f - .5) * s * 1.5 * e; const q = (f - .5) * s * .32 * e; dx += a * q; dy += b * q; } rough[i * 3] = x * .93 + dx; rough[i * 3 + 1] = y * .95 + dy; rough[i * 3 + 2] = z + Math.sin(x * .9 + y * .5) * .28; }
  const U = { sc: { value: 0 }, hide: { value: 1 }, mb: { value: tb } }, mat = new T.MeshPhysicalMaterial({ map: ta, roughness: .85, specularIntensity: .18, side: T.DoubleSide });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.fragmentShader = 'uniform float sc,hide;uniform sampler2D mb;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 c1=texture2D(map,vMapUv),c2=texture2D(mb,vMapUv);float done=smoothstep(-.004,.004,vMapUv.y-(1.-sc));diffuseColor*=mix(c1*vec4(.93,.90,.84,1.),mix(c1,c2,hide),done);`).replace('#include <emissivemap_fragment>', `float bar=exp(-abs(vMapUv.y-(1.-sc))*46.)*step(.001,sc)*step(sc,.999);totalEmissiveRadiance+=vec3(.25,.75,1.)*bar*.9+vec3(.07,.075,.08)*done;`); };
  const sheet = new T.Mesh(g, mat); sheet.castShadow = sheet.receiveShadow = true; rig.add(sheet);
  const cm = new T.MeshBasicMaterial({ color: '#bfe6ff', toneMapped: false, transparent: true }), corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => { const s = new T.Shape(), L = .95, r = .3, th = .11; s.moveTo(0, -L); s.lineTo(0, -r); s.absarc(r, -r, r, Math.PI, Math.PI / 2, true); s.lineTo(L, 0); s.lineTo(L, -th); s.lineTo(r, -th); s.absarc(r, -r, r - th, Math.PI / 2, Math.PI, false); s.lineTo(th, -L); s.closePath(); const m = new T.Mesh(new T.ShapeGeometry(s, 12), cm); m.scale.set(-a, b, 1); m.material.side = T.DoubleSide; m.dir = [a, b]; rig.add(m); return m; });
  const phone = device(2.5, 5.3, blank(), { r: .42, t: .26, rim: .1, back: true }); phone.position.set(2.9, .3, 2.7); phone.rotation.set(.06, Math.PI - .75, .1); group.add(anchor(phone));
  const fan = new T.BufferGeometry(); fan.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); fan.setAttribute('uv', new T.BufferAttribute(new Float32Array([.5, 1, 0, 0, 1, 0]), 2)); const beam = new T.Mesh(fan, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { o: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float o;void main(){gl_FragColor=vec4(vec3(.35,.8,1.)*(1.-v.y*.55)*.34*o,1.);}' })); beam.frustumCulled = false; group.add(beam);
  let sc = 0, run = false, hold = 0, last = -1, vis = 0, hide = 1; const eye = V(0, 0, 0), a = V(0, 0, 0);
  const shape = () => { const arr = P.array, y0 = H / 2 - sc * H; for (let i = 0; i < P.count; i++) { const j = i * 3, k = 1 - ease((flat[j + 1] - y0) / .9 + .35 * (sc > 0 ? 1 : 0)); const m = sc >= 1 ? 0 : sc <= 0 ? 1 : k; arr[j] = lerp(flat[j], rough[j], m); arr[j + 1] = lerp(flat[j + 1], rough[j + 1], m); arr[j + 2] = lerp(Math.sin(flat[j] * .8) * .05, rough[j + 2], m); } P.needsUpdate = true; g.computeVertexNormals(); };
  shape(); const start = () => { sc = 0; run = true; hold = 0; state({ scan: 'run' }); };
  return {
    group, act(n, v) { if (n === 'scan') start(); if (n === 'hide') hide = v ? 1 : 0; }, pick(ray, tap) { const h = ray?.intersectObject(sheet)[0]; if (h && tap) { start(); return true; } return h ? 'pointer' : ''; },
    update(dt, { t, off, on, quiet }) {
      if (quiet) sc = 1; else if (Math.abs(off) > .6) { sc = 0; run = false; hold = 0; } else if (on && !run && sc === 0 && (hold += dt) > .7) start();
      if (run) { sc = Math.min(1, sc + dt / 2.6); if (sc >= 1) { run = false; hold = 0; state({ scan: 'done' }); } } else if (sc >= 1 && on && !quiet && (hold += dt) > 6.5) { sc = 0; hold = 0; }
      if (sc !== last) { shape(); last = sc; } U.sc.value = sc; U.hide.value = near(U.hide.value, hide, 8, dt); vis = near(vis, sc >= 1 ? 1 : 0, 6, dt); cm.opacity = .35 + vis * .65; corners.forEach(m => { const e = lerp(.75, .3, vis); m.position.set(m.dir[0] * (W / 2 + e), m.dir[1] * (H / 2 + e), .1); });
      rig.rotation.y = .3 + off * .8 + (quiet ? 0 : Math.sin(t * .4) * .06); if (!quiet) { rig.position.y = -.1 + Math.sin(t * .7) * .08; bob(phone, t, 2, .8); } phone.rotation.y = Math.PI - .75 + off * .5;
      beam.visible = run; if (run) { group.updateWorldMatrix(true, true); const y = H / 2 - sc * H, arr = fan.attributes.position; phone.lens[0].getWorldPosition(eye); group.worldToLocal(eye); arr.setXYZ(0, eye.x, eye.y, eye.z); for (const [i, s] of [[1, -1], [2, 1]]) { a.set(s * W / 2, y, .06); rig.localToWorld(a); group.worldToLocal(a); arr.setXYZ(i, a.x, a.y, a.z); } arr.needsUpdate = true; beam.material.uniforms.o.value = Math.min(1, sc * 12, (1 - sc) * 12); }
    } };
}

/* 순수리모트: 컴퓨터에서 하던 일이 휴대폰에 그대로 보입니다. 끊겨도 컴퓨터의 작업은 이어집니다. */
function remote({ state }) {
  const group = new T.Group(), rig = new T.Group(); group.add(rig); rig.position.x = -.75; rig.scale.setScalar(.95); const cd = document.createElement('canvas'), cp = document.createElement('canvas'); let n = 4, ty = 0, pn = 4, pt = 0, on = true, back = 0, wait = 0, dirty = 2, tick = 0, td, tp;
  const paintD = () => { draw(deskPaper(n, ty), 960, { h: 600, k: 1.35, canvas: cd }); if (td) td.needsUpdate = true; }, paintP = () => { draw(phonePaper(pn, pt, on, back > 0), 400, { h: 640, k: 2, canvas: cp }); if (tp) tp.needsUpdate = true; }; paintD(); paintP(); td = texture(cd, false); tp = texture(cp, false);
  const lap = new T.Group(); lap.position.set(-1.35, -.9, -1.6); lap.rotation.set(.3, .42, 0); rig.add(anchor(lap)); const alu = metal('#d9e1ec', { roughness: .3 }), w = 8, d = 5.3;
  const base = slab(w, d, .34, .24, .06, alu); base.rotation.x = -Math.PI / 2; base.position.set(0, -1.7, d / 2 - .1); lap.add(base); const well = plate(w * .88, d * .46, .12, clay('#c3cedc', { roughness: .5, metalness: .5 })); well.rotation.x = -Math.PI / 2; well.position.set(0, -1.575, d * .3); lap.add(well);
  const kg = new T.BoxGeometry(.43, .07, .36), keys = new T.InstancedMesh(kg, clay('#1a2230', { roughness: .55 }), 13 * 5), M = new T.Matrix4(); let c = 0; for (let r = 0; r < 5; r++) for (let i = 0; i < 13; i++) keys.setMatrixAt(c++, M.makeTranslation((i - 6) * .52, -1.55, d * .3 + (r - 2) * .45)); keys.castShadow = keys.receiveShadow = true; lap.add(keys);
  const pad = plate(2.7, 1.5, .1, clay('#cdd7e4', { roughness: .35, metalness: .6 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, -1.572, d * .76); lap.add(pad); const lid = device(w - .36, (w - .36) * .625, td, { r: .3, t: .16, rim: .16, color: '#d9e1ec' }), hinge = new T.Group(); hinge.position.set(0, -1.62, -.05); hinge.rotation.x = -.2; lid.position.y = lid.size.H / 2 + .04; hinge.add(lid); lap.add(hinge);
  const phone = device(3.2, 5.12, tp, { r: .42, t: .28, rim: .12 }); phone.position.set(3.15, -.75, 2.4); phone.rotation.set(-.02, -.34, .04); rig.add(anchor(phone));
  const curve = new T.CatmullRomCurve3([V(-1.2, 1.3, -.8), V(.3, 3.1, .8), V(2.0, 3.0, 2.2), V(3.0, 1.75, 2.75)]), num = 34, flow = new T.InstancedMesh(new T.SphereGeometry(1, 12, 10), new T.MeshBasicMaterial({ color: '#8fe3ff', toneMapped: false, transparent: true }), num); flow.frustumCulled = false; rig.add(flow); const wire = new T.Mesh(new T.TubeGeometry(curve, 60, .012, 6), new T.MeshBasicMaterial({ color: '#8fe3ff', transparent: true, opacity: .35, toneMapped: false })); rig.add(wire); let link = 1, ph = 0; const p3 = V(0, 0, 0);
  const cut = v => { if (on === v) return; on = v; if (on) { back = 3; pn = n; pt = ty; } dirty = 3; state({ on }); };
  return {
    group, act(k, v) { if (k === 'link') cut(v); }, pick(ray, tap) { const h = ray?.intersectObject(phone, true)[0]; if (h && tap) { cut(!on); return true; } return h ? 'pointer' : ''; },
    update(dt, { t, off, on: act, quiet }) {
      rig.rotation.y = off * .45; if (!quiet) { bob(lap, t, 1, .7); bob(phone, t, 3, .9); }
      if (act && !quiet && (tick += dt) > .085) { tick = 0; const [k, s] = termLines[n % termLines.length]; if (wait > 0) wait--; else if (k === 'c' && ty < s.length) { ty++; dirty |= 1; } else { n++; ty = 0; wait = termLines[n % termLines.length][0] === 'c' ? 9 : 4; dirty |= 1; if (n > termLines.length * 40) n = 4; } if (on) { pn = n; pt = ty; if (dirty & 1) dirty |= 2; } }
      if (back > 0 && (back -= dt) <= 0) dirty |= 2; if (dirty & 1) paintD(); if (dirty & 2) paintP(); dirty = 0;
      link = near(link, on ? 1 : 0, 7, dt); ph += dt * .22; wire.material.opacity = .35 * link; for (let i = 0; i < num; i++) { const q = (i / num + ph) % 1; curve.getPoint(i % 3 ? q : 1 - q, p3); const s = (.036 + .045 * ((i * 7) % 5) / 5) * Math.sin(Math.PI * q) * link; M.makeScale(s, s, s).setPosition(p3.x, p3.y + (1 - link) * -.4, p3.z); flow.setMatrixAt(i, M); } flow.instanceMatrix.needsUpdate = true; phone.screen.uniforms.lum.value = lerp(.72, 1, link);
    } };
}

/* 오픈소스: 물가에 선 나무. 스크롤하면 자라고, 손이 지나가면 잎이 흔들립니다. */
function tree({ world }) {
  const group = new T.Group(), top = new T.Group(); group.add(top); let sd = 41; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, geo = [], low = !world.still && (innerWidth < 820 || (navigator.hardwareConcurrency || 8) < 5), tau = Math.PI * 2;
  const pipe = (pts, r0, r1, seg, rad, flare = 0) => {
    const cv = new T.CatmullRomCurve3(pts), g = new T.TubeGeometry(cv, seg, 1, rad), P = g.attributes.position;
    for (let i = 0; i <= seg; i++) { const u = i / seg, c = cv.getPointAt(u), k = lerp(r0, r1, u ** .8) * (1 + flare * Math.exp(-u * 14)); for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j, w = 1 + (flare ? .07 : .04) * Math.sin(j / rad * tau * 5 + u * 4); P.setXYZ(q, c.x + (P.getX(q) - c.x) * k * w, c.y + (P.getY(q) - c.y) * k, c.z + (P.getZ(q) - c.z) * k * w); } } g.computeVertexNormals(); geo.push(g); return cv;
  };
  const C = V(.1, 4.75, 0), R = V(3.35, 2.5, 3.1), on = (az, el, k) => V(C.x + Math.cos(az) * Math.cos(el) * R.x * k, C.y + Math.sin(el) * R.y * k, C.z + Math.sin(az) * Math.cos(el) * R.z * k);
  const trunk = pipe([V(0, -.1, 0), V(.06, 1, .02), V(-.05, 2.1, .05), V(.12, 3.4, -.04), V(.08, 5.4, 0)], .34, .07, 40, 14, .9), nodes = []; for (let u = .55; u <= 1; u += .05) nodes.push(trunk.getPointAt(u));
  for (let i = 0; i < 8; i++) { const az = i * 2.4 + rnd() * .5, e = on(az, -.22 + .11 * i + rnd() * .1, .68), s = trunk.getPointAt(.36 + i * .045), m = s.clone().lerp(e, .42).add(V(0, .1 + rnd() * .3, 0)), n = s.clone().lerp(e, .75).add(V((rnd() - .5) * .4, .16, (rnd() - .5) * .4)), cv = pipe([s, m, n, e], .15 - i * .007, .035, 16, 8); for (let u = .3; u <= 1; u += .1) nodes.push(cv.getPointAt(u)); }
  const hubs = Array.from({ length: 58 }, (_, j) => { const el = Math.asin(1 - 2 * (j + .5) / 58 * .84 - .02), az = j * 2.39996; return on(az, el, .74 + rnd() * .28); }); hubs.push(...Array.from({ length: 12 }, () => on(rnd() * tau, rnd() * 1.4 - .3, .35 + rnd() * .25)));
  for (const h of hubs) { let best = nodes[0], bd = 99; for (const n of nodes) { const q = n.distanceTo(h) + Math.max(0, n.y - h.y) * .8; if (q < bd) { bd = q; best = n; } } const m = best.clone().lerp(h, .5).add(V((rnd() - .5) * .3, .1 + rnd() * .14, (rnd() - .5) * .3)); pipe([best, m, h], .045, .012, 7, 5); }
  const G = { g: { value: 0 }, t: { value: 0 }, w: { value: new T.Vector3(99, 99, 0) } }, bark = clay('#6d5644', { roughness: .95, specularIntensity: .1 }), wood = mesh(T.mergeGeometries(geo), bark); top.add(wood);
  const lf = new T.BufferGeometry(), L = 1; lf.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .20, .05, .26, .26, .07, .52, .15, .03, .8, 0, -.07, 1, -.15, .03, .8, -.26, .07, .52, -.20, .05, .26], 3)); lf.setIndex([0, 1, 7, 1, 2, 7, 2, 6, 7, 2, 3, 6, 3, 5, 6, 3, 4, 5]); lf.computeVertexNormals();
  const per = low ? 120 : 230, N = hubs.length * per, lm = new T.MeshPhysicalMaterial({ side: T.DoubleSide, roughness: .6, specularIntensity: .35, color: '#fff' }), leaves = new T.InstancedMesh(lf, lm, N), M = new T.Matrix4(), col = new T.Color(), c2 = new T.Color(), seed = new Float32Array(N), pal = ['#2b8246', '#3b9450', '#5aa957', '#1f7140', '#86bb5c']; let i = 0;
  for (const h of hubs) { const tone = pal[Math.floor(rnd() * 5)], big = .8 + rnd() * .35; for (let k = 0; k < per; k++) { const a = rnd() * tau, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z), r = big * Math.cbrt(.12 + .88 * rnd()), p = V(h.x + Math.cos(a) * q * r, h.y + z * r * .72, h.z + Math.sin(a) * q * r), s = (low ? .3 : .235) * (.7 + rnd() * .6); M.compose(p, Q(rnd() * tau, rnd() * tau, rnd() * tau), V(s, s, s)); leaves.setMatrixAt(i, M); const deep = p.clone().sub(C).divide(R).length(), under = clamp((p.y - h.y) / big * .5 + .6); col.set(tone).lerp(c2.set(pal[Math.floor(rnd() * 5)]), .35).multiplyScalar(lerp(.42, 1, clamp(deep * 1.25 - .28)) * lerp(.6, 1.06, under)); leaves.setColorAt(i, col); seed[i++] = rnd(); } }
  lf.setAttribute('sd', new T.InstancedBufferAttribute(seed, 1)); leaves.castShadow = leaves.receiveShadow = true; leaves.frustumCulled = false; top.add(leaves);
  const SWAY = `vec3 c=instanceMatrix[3].xyz;float hgt=length(c-vec3(0.,2.,0.))/6.;float gr=smoothstep(0.,.14,g*1.3-.14-hgt*.8-sd*.16);vec3 transformed=position*gr;float push=exp(-dot(c.xy-w.xy,c.xy-w.xy)*.55)*w.z;float gust=.5+.5*sin(t*.6+c.x*.5);transformed.x+=sin(t*(1.3+sd*.9)+sd*40.+c.y*2.)*(.05+gust*.10+push*.55)*position.z;transformed.y+=sin(t*(1.7+sd*1.3)+sd*70.+c.x*1.3)*(.06+gust*.12+push*.6)*position.z;`;
  lm.onBeforeCompile = s => { Object.assign(s.uniforms, G); s.vertexShader = 'attribute float sd;uniform float g,t;uniform vec3 w;varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', SWAY + 'vC=c;').replace('#include <normal_vertex>', `#include <normal_vertex>\nvNormal=normalize(normalMatrix*normalize(normalize((instanceMatrix[3].xyz-vec3(.1,4.3,0.))/vec3(3.35,2.5,3.1))+normalize(mat3(instanceMatrix)*normal)*.42));`); s.fragmentShader = 'varying vec3 vC;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.16,.20,.06);'); };
  bark.onBeforeCompile = s => { Object.assign(s.uniforms, G); s.vertexShader = 'uniform float g;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position*smoothstep(-.05,.6,g+.1);'); };
  const hill = (r, h) => { const g = new T.CircleGeometry(1, 72, 0, tau), P = g.attributes.position; const G2 = new T.PlaneGeometry(2, 2, 70, 70), q = G2.attributes.position; for (let k = 0; k < q.count; k++) { let x = q.getX(k), y = q.getY(k); const m = Math.max(Math.abs(x), Math.abs(y)), l = Math.hypot(x, y) || 1; x *= m / l; y *= m / l; const a = Math.atan2(y, x), e = 1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5), d = Math.min(1, m); q.setXYZ(k, x * r * e, h * (1 - d * d) ** 1.0 * (1 + .1 * Math.sin(x * 5) * Math.cos(y * 4)) - .1 * d ** 8, y * r * .62 * e); } G2.computeVertexNormals(); g.dispose(); return G2; };
  const lg = hill(3.3, .52), land = mesh(lg, new T.MeshPhysicalMaterial({ color: '#3a8a47', roughness: 1, specularIntensity: .1, side: T.DoubleSide })); land.position.y = -.2; top.add(land); const sand = mesh(hill(3.62, .2), clay('#efe3c4', { roughness: 1, side: T.DoubleSide })); sand.position.y = -.22; top.add(sand);
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-.018, 0, 0, .018, 0, 0, .03, .2, .02], 3)); bg.computeVertexNormals(); const B = low ? 1400 : 3400, grass = new T.InstancedMesh(bg, new T.MeshPhysicalMaterial({ side: T.DoubleSide, roughness: .9, specularIntensity: .1 }), B); for (let k = 0; k < B; k++) { const a = rnd() * tau, d = Math.sqrt(rnd()) * .95, x = Math.cos(a) * d * 3.2, z = Math.sin(a) * d * 3.2 * .62, y = .52 * (1 - d * d) - .2; M.compose(V(x, y - .02, z), Q((rnd() - .5) * .7, rnd() * tau, (rnd() - .5) * .7), V(1, .5 + rnd() * .9, 1)); grass.setMatrixAt(k, M); grass.setColorAt(k, col.set(rnd() < .5 ? '#4a9e50' : '#74b95c').multiplyScalar(.75 + rnd() * .4)); } grass.receiveShadow = true; top.add(grass);
  top.position.y = -3.55; const W0 = -3.8, mir = new T.Group(); mir.scale.y = -1; mir.position.y = 2 * W0 + 3.55; const mm = m => { const o = m.clone(); o.castShadow = o.receiveShadow = false; o.material = m.material.clone(); o.material.onBeforeCompile = s => { m.material.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nfloat ry=gl_Position.y/gl_Position.w;gl_Position.x+=(sin(ry*70.+t*2.2)*.010+sin(ry*31.-t*1.3)*.012)*gl_Position.w;').replace('uniform float g;', 'uniform float g,t;'); }; o.material.customProgramCacheKey = () => m.uuid; o.material.transparent = true; o.material.opacity = .3; o.material.depthWrite = true; o.material.side = T.DoubleSide; o.renderOrder = -2; return o; }; mir.add(mm(wood), mm(leaves)); group.add(mir);
  const F = 18, fall = new T.InstancedMesh(lf, new T.MeshPhysicalMaterial({ side: T.DoubleSide, color: '#6cc767', roughness: .7, emissive: '#2a6a2c', emissiveIntensity: .5 }), F), fs = Array.from({ length: F }, () => ({ x: rnd() * 6 - 3, y: rnd() * 6, z: rnd() * 3 - 1, r: rnd() * 6, v: .35 + rnd() * .4 })); fall.frustumCulled = false; group.add(fall); const E = new T.Euler(), q0 = new T.Quaternion(), p0 = V(0, 0, 0), s0 = V(.2, .2, .2);
  let g = 0, yaw = .4, vy = 0, force = 0; const w = V(99, 99, 0);
  return {
    group, goal: 1, act(n, v) { if (n === 'grow') this.goal = v; }, drag(dx) { vy = dx * .005; yaw += vy; force = 1; },
    pick(ray) { if (!ray) return ''; const k = -ray.ray.origin.z / ray.ray.direction.z, x = ray.ray.origin.x + ray.ray.direction.x * k, y = ray.ray.origin.y + ray.ray.direction.y * k + 3.55, nx = x * Math.cos(yaw); force = Math.min(1.3, force + Math.min(.5, Math.hypot(nx - w.x, y - w.y) * .5)); w.set(nx, y, 0); return ''; },
    update(dt, { t, quiet }) {
      g = quiet ? 1 : near(g, this.goal, 1.5, dt); force = near(force, 0, 1.2, dt); G.g.value = g; G.t.value = quiet ? 0 : t; G.w.value.set(w.x, w.y, force); if (Math.abs(vy) > .0003) yaw += vy *= Math.exp(-dt * 3); top.rotation.y = mir.rotation.y = yaw + (quiet ? 0 : Math.sin(t * .2) * .08);
      fs.forEach((f, i) => { if (!quiet) { f.y -= f.v * dt; f.x -= (.35 + force * .8) * dt * (1 + Math.sin(t + f.r)); f.r += dt * 1.3; } if (f.y < -.2) { f.y = 2.6 + Math.random() * 3; f.x = -1 + Math.random() * 4; } const k = g > .85 ? .2 : 0; M.compose(p0.set(f.x + Math.sin(f.r) * .3, f.y - 3.55, f.z + 1.6), q0.setFromEuler(E.set(f.r, f.r * .7, Math.sin(f.r))), s0.set(k, k, k)); fall.setMatrixAt(i, M); }); fall.instanceMatrix.needsUpdate = true;
    }
  };
}

export const SCENES = { office, cad, 'three-d': threeD, scanner, remote, tree };
