// grow.js: 새싹이 큰 나무로 자라는 과정. 블렌더 사이클스로 한 장면씩 렌더링한 그림을 스크롤에 맞추어 보여 줍니다.
// 파일은 성긴 순서로 먼저 받고, 지금 보는 장면 근처만 풀어 두어 메모리를 아낍니다.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TOP = 11.52, H = 12.5, SKY = 14.02, KEEP = 7; // 사진의 좌표(미터): 폭 20, 나무 밑동의 물 높이가 0

export class Grow {
  constructor(el, o = {}) {
    this.el = el; this.o = o; this.p = this.goal = 0; this.ac = new AbortController(); this.live = new Map(); this.busy = new Set(); this.air = [];
    this.small = innerWidth <= 480; this.n = this.small ? 32 : 64; this.R = this.small ? [7.2, 19.2] : [0, 20]; this.blob = Array(this.n);
    const c = this.c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); this.x = c.getContext('2d', { alpha: false }); el.prepend(c);
    this.sky = new Image(); this.sky.onload = () => this.wake(true); this.sky.src = 'img/deep/sky.webp';
    this.ro = new ResizeObserver(() => { this.w = el.clientWidth; this.h = el.clientHeight; const k = Math.min(2, devicePixelRatio || 1); c.width = Math.round(this.w * k); c.height = Math.round(this.h * k); this.k = k; this.wake(true); }); this.ro.observe(el);
    this.io = new IntersectionObserver(e => { this.seen = e[0].isIntersecting; this.wake(); }); this.io.observe(el); this.load();
  }
  // 1, 9, 17, ... 처럼 띄엄띄엄 받은 뒤 사이를 채웁니다
  async load() {
    const n = this.n, list = [n - 1], seen = new Set(list); for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += s) if (!seen.has(i)) { seen.add(i); list.push(i); }
    const one = async () => { while (list.length && !this.dead) { const i = list.shift(); try { const r = await fetch(`img/grow/${this.small ? 's' : 'l'}${String(i).padStart(2, '0')}.webp`, { signal: this.ac.signal }); if (r.ok) { this.blob[i] = await r.blob(); this.wake(true); } } catch { if (this.dead) return; } } };
    await Promise.all([one(), one(), one(), one()]);
  }
  go(p) { this.goal = clamp(p); this.wake(); }
  near(f) { let a = -1, b = -1; for (let i = Math.floor(f); i >= 0; i--) if (this.blob[i]) { a = i; break; } for (let i = Math.ceil(f); i < this.n; i++) if (this.blob[i]) { b = i; break; } return [a < 0 ? b : a, b < 0 ? a : b]; }
  want(i) {
    if (i < 0 || i >= this.n || this.live.has(i) || this.busy.has(i) || !this.blob[i]) return; this.busy.add(i);
    createImageBitmap(this.blob[i]).then(b => { this.busy.delete(i); if (this.dead) return b.close(); this.live.set(i, b); this.wake(true); }).catch(() => this.busy.delete(i));
  }
  wake(all) { if (all) this.dirty = true; if (!this.raf && !this.dead && this.w) this.raf = requestAnimationFrame(t => this.frame(t)); }
  frame(now) {
    this.raf = 0; if (this.dead || !this.seen) { this.then = 0; return; } const dt = this.then ? Math.min(.05, (now - this.then) / 1000) : .016; this.then = now;
    if (this.o.auto && !calm.matches) { this.age = (this.age || 0) + (this.blob.filter(Boolean).length > this.n * .5 ? dt : 0); this.goal = clamp(this.age / 5.5); }
    if (calm.matches) this.p = this.goal = 1; const was = this.p; this.p += (this.goal - was) * (1 - Math.exp(-dt * 7)); if (Math.abs(this.p - this.goal) < .0006) this.p = this.goal;
    const f = this.p * (this.n - 1), [a, b] = this.near(f); this.want(a); this.want(b); for (let d = 1; d <= 4; d++) { const [q, r] = this.near(clamp(f + (this.goal >= was ? d : -d), 0, this.n - 1)); this.want(q); this.want(r); }
    if (this.live.size > KEEP * 2) for (const [i, m] of [...this.live].sort((m, n) => Math.abs(n[0] - f) - Math.abs(m[0] - f)).slice(0, this.live.size - KEEP * 2)) { if (i !== a && i !== b) { m.close(); this.live.delete(i); } }
    if (this.dirty || this.p !== was || this.p !== this.goal) { this.dirty = false; this.draw(f, a, b); }
    if (this.p !== this.goal || (this.o.auto && !calm.matches && this.goal < 1)) this.wake(); else this.then = 0;
  }
  view() {
    const w = this.w, h = this.h, a = w / h, tall = w < 821 && a < 1; if (this.o.view) return this.o.view(w, h, a, tall);
    const H1 = tall ? Math.max(10.7 / a, 19) : Math.min(Math.max(12.6, 20.4 / a), 27.5 / a), W1 = H1 * a, x = tall ? clamp(13.2 - W1 / 2, 7.2, 19.2 - W1) : 19.25 - W1; return { x, y: (tall ? .838 : .865) * H1, h: H1 };
  }
  draw(f, a, b) {
    const { x: g, w, h, k } = this, V = this.view(), s = h / V.h, X = m => (m - V.x) * s, Y = m => (V.y - m) * s; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#73bbfd'; g.fillRect(0, 0, w, h);
    const put = (i, x0, x1, top, hh) => { g.drawImage(i, X(x0), Y(top), (x1 - x0) * s, hh * s); if (V.x < x0) { g.save(); g.translate(X(x0) * 2, 0); g.scale(-1, 1); g.drawImage(i, X(x0) - .5, Y(top), (x1 - x0) * s, hh * s); g.restore(); } };
    if (this.sky.naturalWidth) put(this.sky, 0, 20, SKY, 15);
    const one = this.live.get(a), A = one || [...this.live].sort((m, n) => Math.abs(m[0] - f) - Math.abs(n[0] - f))[0]?.[1], B = one && this.live.get(b); if (A) { put(A, ...this.R, TOP, H); if (B && b !== a) { g.globalAlpha = clamp((f - a) / (b - a)); put(B, ...this.R, TOP, H); g.globalAlpha = 1; } }
    const low = Y(TOP - H), rise = .62 * s; if (low < h) { const q = g.createLinearGradient(0, low - rise, 0, h + rise * .4), e = rise / (h - low + rise * 1.4); q.addColorStop(0, '#a6d2fa00'); q.addColorStop(e * .55, '#a6d2fa8c'); q.addColorStop(e * .96, '#a3d0f9'); q.addColorStop(1, '#6fb3f0'); g.fillStyle = q; g.fillRect(0, low - rise, w, h - low + rise + 2); }
    const t = g.createLinearGradient(0, 0, 0, h * .19); t.addColorStop(0, '#73bbfd'); t.addColorStop(1, '#73bbfd00'); g.fillStyle = t; g.fillRect(0, 0, w, h * .19);
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ac.abort(); this.ro.disconnect(); this.io.disconnect(); this.live.forEach(b => b.close()); this.live.clear(); this.c.remove(); }
}
