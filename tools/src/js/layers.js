import { geoInterpolate, geoDistance } from 'd3-geo';
import { TAU, clamp, label, reduceMotion } from './globe.js';

// ---- Place pins -------------------------------------------------------------------------------
export function pinLayer(g, places, { labels = true, scale = 1 } = {}) {
  const st = { hover: null, selected: null };
  const draw = (ctx, now, boxes) => {
    const vis = [];
    for (const p of places) {
      const L = g.locate(p.ll);
      p._s = { x: L.x, y: L.y, a: clamp((L.z - 0.03) / 0.2) };
      if (p._s.a > 0) vis.push(p);
    }
    for (const p of vis) {
      const { x, y, a } = p._s, hot = p.id === st.hover || p.id === st.selected;
      const r = (hot ? 5.2 : 3.4) * scale;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5);
      gr.addColorStop(0, `rgba(255,170,96,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,170,96,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,247,238,${a})`; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(255,140,96,${a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
      if (p.id === st.selected && !reduceMotion) {
        const ph = (now % 1800) / 1800;
        ctx.strokeStyle = `rgba(255,186,120,${(1 - ph) * 0.8 * a})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, r + ph * 24, 0, TAU); ctx.stroke();
      }
    }
    if (!labels) return;
    for (const p of vis) boxes.push([p._s.x - 6, p._s.y - 6, p._s.x + 6, p._s.y + 6]); // keep labels off other pins
    const rank = (p) => (p.id === st.selected ? 3 : p.id === st.hover ? 2 : 0) + p._s.a;
    const all = g.k >= 2.2;
    for (const p of vis.sort((a, b) => rank(b) - rank(a))) {
      const hot = p.id === st.selected || p.id === st.hover;
      if (hot || all) label(ctx, p._s.x, p._s.y, p.name, boxes, { force: hot, alpha: p._s.a });
    }
  };
  const hit = (x, y, rad = 16) => {
    let best = null, bd = rad;
    for (const p of places) {
      if (!p._s || p._s.a < 0.3) continue;
      const d = Math.hypot(p._s.x - x, p._s.y - y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  };
  return { st, draw, hit };
}

// ---- Flight arcs, comets and airports ---------------------------------------------------------
const N = 56;
export function flightLayer(g, { airports, flights }, { dim = 1, airportsOn = true } = {}) {
  const routes = new Map();
  const visits = {};
  flights.forEach((f, i) => {
    f.i = i;
    const key = [f.from, f.to].sort().join('-');
    let r = routes.get(key);
    if (!r) {
      const [a, b] = key.split('-');
      r = { key, a, b, n: 0, airlines: new Set(), flights: [] };
      r.d = geoDistance(airports[a].ll, airports[b].ll);
      const it = geoInterpolate(airports[a].ll, airports[b].ll);
      r.pts = Array.from({ length: N + 1 }, (_, j) => it(j / N));
      r.alt = 0.03 + 0.24 * (r.d / Math.PI);
      routes.set(key, r);
    }
    r.n++; r.airlines.add(f.airline); r.flights.push(f);
    f.route = r; f.dir = f.from === r.a ? 1 : -1;
    visits[f.from] = (visits[f.from] || 0) + 1;
    visits[f.to] = (visits[f.to] || 0) + 1;
  });
  const codes = Object.keys(visits);
  const st = { airline: null, airport: null, focus: null, hover: null, comets: !reduceMotion, dim };

  const active = (r) => st.airport ? r.a === st.airport || r.b === st.airport : st.airline ? r.airlines.has(st.airline) : true;
  const activeCodes = () => {
    const s = new Set();
    for (const r of routes.values()) if (active(r) || r.key === st.focus) { s.add(r.a); s.add(r.b); }
    return s;
  };

  const draw = (ctx, now, boxes) => {
    const P = new Map();
    const filtered = st.airline || st.airport;
    // Draw dim routes first so highlighted ones sit on top.
    const list = [...routes.values()].sort((x, y) => (active(x) + (x.key === st.focus) * 2) - (active(y) + (y.key === st.focus) * 2));
    for (const r of list) {
      const pts = r.pts.map((p, j) => g.lift(p, r.alt * Math.sin((Math.PI * j) / N)));
      P.set(r.key, pts);
      const focus = r.key === st.focus, on = active(r);
      const alpha = (focus ? 1 : on ? (st.focus ? 0.3 : filtered ? 0.95 : 0.7) : 0.06) * st.dim;
      const a = pts[0], b = pts[N];
      const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      grad.addColorStop(0, `rgba(118,214,255,${alpha})`);
      grad.addColorStop(1, `rgba(255,128,104,${alpha})`);
      ctx.strokeStyle = grad; ctx.lineCap = 'round';
      ctx.lineWidth = focus ? 2.8 : 1.1 + 0.5 * Math.min(3, r.n - 1);
      ctx.beginPath();
      let pen = false;
      for (const p of pts) { if (p.vis) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }
      ctx.stroke();
    }

    if (st.comets) {
      for (const f of flights) {
        const r = f.route;
        if (st.focus ? r.key !== st.focus : !active(r)) continue;
        const period = 2400 + 4400 * (r.d / Math.PI), cycle = period * (st.focus ? 1.15 : 1.9);
        const t = ((now + f.i * 977) % cycle) / period;
        if (t > 1) continue;
        const pts = P.get(r.key);
        const at = (u) => {
          u = clamp(u); if (f.dir < 0) u = 1 - u;
          const x = u * N, j = Math.min(N - 1, Math.floor(x)), fr = x - j, p = pts[j], q = pts[j + 1];
          return { x: p.x + (q.x - p.x) * fr, y: p.y + (q.y - p.y) * fr, vis: p.vis && q.vis };
        };
        const steps = 12, tail = 0.14;
        for (let s = steps; s >= 1; s--) {
          const u1 = t - (tail * (s - 1)) / steps;
          if (u1 <= 0) continue;
          const p0 = at(Math.max(0, t - (tail * s) / steps)), p1 = at(u1);
          if (!p0.vis || !p1.vis) continue;
          const k = 1 - s / steps;
          ctx.strokeStyle = `rgba(255,226,196,${k * 0.85 * st.dim})`; ctx.lineWidth = 0.6 + 2 * k;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        const h = at(t);
        if (!h.vis) continue;
        const gr = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 9);
        gr.addColorStop(0, `rgba(255,246,232,${st.dim})`); gr.addColorStop(0.35, `rgba(255,190,140,${0.5 * st.dim})`); gr.addColorStop(1, 'rgba(255,170,120,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(h.x, h.y, 9, 0, TAU); ctx.fill();
      }
    }

    if (!airportsOn) return;
    const on = filtered || st.focus ? activeCodes() : null;
    const vis = [];
    for (const c of codes) {
      const L = g.locate(airports[c].ll);
      const s = { x: L.x, y: L.y, a: clamp((L.z - 0.03) / 0.2) * (on && !on.has(c) ? 0.25 : 1) };
      airports[c]._s = s;
      if (s.a <= 0) continue;
      vis.push(c);
      const r = 2.2 + Math.sqrt(visits[c]) * 0.9, hot = st.hover === c || st.airport === c;
      ctx.fillStyle = `rgba(10,14,28,${s.a})`; ctx.beginPath(); ctx.arc(s.x, s.y, r + 1.5, 0, TAU); ctx.fill();
      ctx.fillStyle = hot ? `rgba(255,186,120,${s.a})` : `rgba(240,236,230,${s.a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, hot ? r + 1 : r, 0, TAU); ctx.fill();
    }
    const showAll = g.k >= 2.4 || on;
    const rank = (c) => (c === st.hover || c === st.airport ? 100 : 0) + visits[c];
    for (const c of vis.sort((x, y) => rank(y) - rank(x))) {
      const hot = c === st.hover || c === st.airport, s = airports[c]._s;
      if (!hot && (!showAll || (on && !on.has(c)))) continue;
      label(ctx, s.x, s.y, airports[c].city, boxes, { force: hot, alpha: s.a, sub: c });
    }
  };

  const hit = (x, y, rad = 14) => {
    let best = null, bd = rad;
    for (const c of codes) {
      const s = airports[c]._s;
      if (!s || s.a < 0.3) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  };

  return { routes, visits, st, draw, hit, activeCodes };
}
