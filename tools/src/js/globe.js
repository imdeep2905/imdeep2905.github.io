// A small canvas globe engine: orthographic projection, drag with inertia, wheel/pinch zoom,
// smooth fly-to, idle auto-rotate, and pluggable overlay layers.
import { geoOrthographic, geoPath, geoGraticule10, geoDistance, geoCentroid } from 'd3-geo';
import { mesh, merge, feature } from 'topojson-client';

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

export const data = JSON.parse(document.getElementById('site-data').textContent);

let world;
export function loadWorld() {
  const ids = new Set(data.visited ?? []);
  const shapes = (t) => {
    const all = t.objects.countries.geometries;
    return {
      land: merge(t, all),
      landRest: merge(t, all.filter((g) => !ids.has(+g.id))),
      visited: merge(t, all.filter((g) => ids.has(+g.id))),
      borders: mesh(t, t.objects.countries, (a, b) => a !== b),
    };
  };
  world ??= fetch(`/assets/world.json?v=${data.v}`).then((r) => r.json()).then(({ lo, hi, lakes }) => {
    const w = { lo: shapes(lo), lakes: feature(lakes, lakes.objects.lakes) };
    // Build the detailed shapes when the browser is idle; until then close-ups use the coarse ones.
    (window.requestIdleCallback ?? setTimeout)(() => { w.hi = shapes(hi); });
    return w;
  });
  return world;
}

// Scroll the globe into view (on narrow screens it sits above the list).
export function showStage() {
  const s = document.querySelector('.stage'), r = s.getBoundingClientRect();
  if (r.bottom < innerHeight * 0.5 || r.top > innerHeight * 0.5) s.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

export class Globe {
  constructor(canvas, world, o = {}) {
    Object.assign(this, { canvas, world, o });
    this.ctx = canvas.getContext('2d');
    this.proj = geoOrthographic().clipAngle(90).precision(0.35);
    this.path = geoPath(this.proj, this.ctx);
    this.grat = geoGraticule10();
    this.rot = (o.rotate ?? [0, -20]).slice();
    this.k = this.kTarget = o.zoom ?? 1;
    this.vel = [0, 0];
    this.overlays = [];
    this.animated = false;
    this.autoMix = 0;
    this.lastInteract = -1e9;
    this.pointers = new Map();
    this.onScreen = true;
    this.bind();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([e]) => { this.onScreen = e.isIntersecting; this.wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.wake());
    document.fonts?.ready.then(() => this.render(performance.now()));
    this.resize();
  }

  get center() { return [-this.rot[0], -this.rot[1]]; }
  get R() { return this.baseR * this.k; }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width) return;
    this.w = r.width; this.h = r.height; this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.baseR = (Math.min(this.w, this.h) / 2) * (this.o.fit ?? 0.84);
    this.cx = this.w / 2; this.cy = this.h / 2;
    this.render(performance.now());
    this.wake();
  }

  // Screen position of [lon, lat]; z > 0 means it faces the viewer.
  locate(ll) {
    const [x, y] = this.proj(ll);
    return { x, y, z: Math.cos(geoDistance(ll, this.center)) };
  }

  // Same, but lifted off the surface by h (a fraction of the radius) — used for flight arcs.
  lift(ll, h) {
    const p = this.locate(ll);
    const x = this.cx + (p.x - this.cx) * (1 + h), y = this.cy + (p.y - this.cy) * (1 + h);
    return { x, y, vis: p.z > 0 || Math.hypot(x - this.cx, y - this.cy) > this.R };
  }

  touch() { this.lastInteract = performance.now(); this.autoMix = 0; this.o.onInteract?.(); }

  flyTo(ll, k = this.k) {
    const from = this.rot.slice(), k0 = this.k;
    const to = [-ll[0], clamp(-ll[1], -80, 80)];
    to[0] = from[0] + wrap(to[0] - from[0]);
    const d = geoDistance(this.center, ll);
    const dur = reduceMotion ? 0 : 700 + 1100 * (d / Math.PI) + 260 * Math.abs(Math.log(k / k0));
    const hop = Math.max(k0, k) > 1.6 ? Math.min(0.55, (d / Math.PI) * 1.4) : 0;
    this.fly = { from, to, k0, k1: k, t0: performance.now(), dur, hop };
    this.kTarget = k; this.vel = [0, 0];
    this.lastInteract = performance.now(); this.autoMix = 0;
    this.wake();
    return dur;
  }

  fit(lls, { single = 5.5 } = {}) {
    if (!lls.length) return 0;
    if (lls.length === 1) return this.flyTo(lls[0], single);
    const c = geoCentroid({ type: 'MultiPoint', coordinates: lls });
    const dmax = Math.max(...lls.map((p) => geoDistance(c, p)));
    const k = dmax >= Math.PI / 2 * 0.9 ? 1 : clamp(0.62 / Math.sin(Math.max(dmax, 0.004)), 1, this.o.maxZoom ?? 9);
    return this.flyTo(c, k);
  }

  zoomBy(f) {
    this.fly = null;
    this.kTarget = clamp(this.kTarget * f, this.o.minZoom ?? 0.85, this.o.maxZoom ?? 9);
    this.touch(); this.wake();
  }

  bind() {
    const c = this.canvas;
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      c.setPointerCapture(e.pointerId);
      const p = pos(e);
      this.pointers.set(e.pointerId, p);
      this.moved = 0; this.lastT = e.timeStamp;
      this.fly = null; this.vel = [0, 0]; this.dragging = true; this.touch();
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: this.kTarget };
      }
      this.wake();
    });
    c.addEventListener('pointermove', (e) => {
      const p = pos(e), prev = this.pointers.get(e.pointerId);
      if (!prev) { this.o.onHover?.(p[0], p[1]); return; }
      this.pointers.set(e.pointerId, p);
      if (this.pinch && this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.k = this.kTarget = clamp(this.pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / this.pinch.d, this.o.minZoom ?? 0.85, this.o.maxZoom ?? 9);
        this.wake(); return;
      }
      const dx = p[0] - prev[0], dy = p[1] - prev[1];
      this.moved += Math.abs(dx) + Math.abs(dy);
      const s = (180 / Math.PI / this.R) * 0.95;
      this.rot[0] += dx * s;
      this.rot[1] = clamp(this.rot[1] - dy * s, -85, 85);
      const dt = Math.max(8, e.timeStamp - this.lastT); this.lastT = e.timeStamp;
      this.vel = [(dx * s) / dt, (-dy * s) / dt];
      this.touch(); this.wake();
    });
    const up = (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinch = null;
      if (!this.pointers.size) {
        this.dragging = false;
        if (e.timeStamp - this.lastT > 90) this.vel = [0, 0];
        if (this.moved < 6 && e.type === 'pointerup') { const p = pos(e); this.o.onClick?.(p[0], p[1]); }
      }
      this.wake();
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', () => { if (!this.pointers.size) this.o.onHover?.(null); });
    if (this.o.wheel !== false) {
      c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
      c.addEventListener('dblclick', (e) => { e.preventDefault(); this.zoomBy(1.9); });
    }
  }

  wake() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  tick(now) {
    this.raf = 0;
    const dt = Math.min(64, Math.max(0, now - this.last)); this.last = now;
    let busy = false;
    if (this.fly) {
      const f = this.fly, t = f.dur ? clamp((now - f.t0) / f.dur) : 1, e = ease(t);
      this.rot = [f.from[0] + (f.to[0] - f.from[0]) * e, f.from[1] + (f.to[1] - f.from[1]) * e];
      this.k = (f.k0 + (f.k1 - f.k0) * e) * (1 - f.hop * Math.sin(Math.PI * t));
      if (t >= 1) { this.fly = null; this.k = f.k1; }
      busy = true;
    } else {
      const v = Math.abs(this.vel[0]) + Math.abs(this.vel[1]);
      if (!this.dragging && v > 2e-4) {
        this.rot[0] += this.vel[0] * dt;
        this.rot[1] = clamp(this.rot[1] + this.vel[1] * dt, -85, 85);
        const f = Math.pow(0.935, dt / 16); this.vel = [this.vel[0] * f, this.vel[1] * f];
        busy = true;
      } else if (!this.dragging) this.vel = [0, 0];
      if (Math.abs(this.kTarget - this.k) > 1e-3) { this.k += (this.kTarget - this.k) * (1 - Math.pow(0.78, dt / 16)); busy = true; }
      const auto = reduceMotion ? 0 : this.o.autoRotate ?? 0;
      if (auto && !this.dragging && !this.pointers.size && now - this.lastInteract > (this.o.idle ?? 4000)) {
        this.autoMix = Math.min(1, this.autoMix + dt / 1600); // ease into the spin
        this.rot[0] += auto * this.autoMix * dt;
        busy = true;
      }
    }
    this.render(now);
    if ((busy || this.animated || this.dragging) && this.onScreen && !document.hidden) this.wake();
  }

  render(now) {
    const { ctx, w, h, dpr } = this;
    if (!w) return;
    const R = this.R, cx = this.cx, cy = this.cy;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    this.proj.scale(R).translate([cx, cy]).rotate([this.rot[0], this.rot[1], 0]);

    // Atmosphere glow
    let g = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.28);
    g.addColorStop(0, 'rgba(255,168,98,0.22)');
    g.addColorStop(0.3, 'rgba(255,120,100,0.08)');
    g.addColorStop(1, 'rgba(255,120,100,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, TAU); ctx.fill();

    // Ocean
    g = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.48, R * 0.05, cx, cy, R * 1.05);
    g.addColorStop(0, '#1c2a4e'); g.addColorStop(1, '#080d1c');
    ctx.fillStyle = g; ctx.beginPath(); this.path({ type: 'Sphere' }); ctx.fill();

    ctx.beginPath(); this.path(this.grat);
    ctx.strokeStyle = 'rgba(160,185,255,0.07)'; ctx.lineWidth = 0.6; ctx.stroke();

    // Level of detail: coarse shapes when zoomed out, detailed ones for close-ups.
    const W = this.k > 2.2 && this.world.hi ? this.world.hi : this.world.lo;
    // Land, with visited countries in warm amber
    ctx.beginPath(); this.path(this.o.showVisited ? W.landRest : W.land);
    ctx.fillStyle = '#26324f'; ctx.fill();
    if (this.o.showVisited) {
      ctx.beginPath(); this.path(W.visited);
      const vg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      vg.addColorStop(0, '#d99a5f'); vg.addColorStop(1, '#c4675a');
      ctx.fillStyle = vg; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,214,170,0.45)'; ctx.lineWidth = 0.7; ctx.stroke();
    }
    ctx.beginPath(); this.path(this.world.lakes);
    ctx.fillStyle = '#111b36'; ctx.fill();
    ctx.strokeStyle = 'rgba(160,190,255,0.16)'; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.beginPath(); this.path(W.borders);
    ctx.strokeStyle = 'rgba(205,218,255,0.14)'; ctx.lineWidth = 0.5; ctx.stroke();

    // Shading: soft highlight top-left, darker limb
    g = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.05, cx, cy, R);
    g.addColorStop(0, 'rgba(255,255,255,0.07)');
    g.addColorStop(0.55, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(2,4,14,0.5)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,180,0.12)'; ctx.lineWidth = 1; ctx.stroke();

    const boxes = [];
    for (const draw of this.overlays) draw(ctx, now, boxes);
  }
}

// Pill label next to a point. Tries above, below, right, then left, skipping any spot that
// collides with a label already drawn; forced labels (hover/selected) always go above.
export function label(ctx, x, y, text, boxes, { force = false, alpha = 1, sub = '' } = {}) {
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  ctx.font = '500 11px Inter, system-ui, sans-serif';
  const sw = sub ? ctx.measureText(sub).width + 6 : 0;
  const pw = tw + sw + 16, ph = 22, gap = 11;
  const spots = [[x - pw / 2, y - ph - gap], [x - pw / 2, y + gap], [x + gap, y - ph / 2], [x - gap - pw, y - ph / 2]];
  const hits = (bx, by) => boxes.some((b) => !(bx + pw + 3 < b[0] || bx - 3 > b[2] || by + ph + 3 < b[1] || by - 3 > b[3]));
  const spot = force ? spots[0] : spots.find(([bx, by]) => !hits(bx, by));
  if (!spot) return false;
  const [bx, by] = spot;
  boxes.push([bx - 3, by - 3, bx + pw + 3, by + ph + 3]);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(10,13,26,0.86)';
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(bx, by, pw, ph, 11); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.fillStyle = '#f6efe6';
  ctx.fillText(text, bx + 8, by + ph / 2 + 0.5);
  if (sub) { ctx.font = '500 11px Inter, system-ui, sans-serif'; ctx.fillStyle = '#ffb36b'; ctx.fillText(sub, bx + 8 + tw + 6, by + ph / 2 + 0.5); }
  ctx.globalAlpha = 1;
  return true;
}

// Animate every [data-count] number up from zero when it scrolls into view.
export function countUp() {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduceMotion) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), D = 1500;
    const step = (t) => { const p = clamp((t - t0) / D); el.textContent = fmt(end * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach((el) => io.observe(el));
}

export const tipAt = (tip, x, y, html) => {
  if (html == null) { tip.classList.remove('on'); return; }
  tip.innerHTML = html; tip.style.left = `${x}px`; tip.style.top = `${y}px`; tip.classList.add('on');
};
