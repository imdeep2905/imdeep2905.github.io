import { Globe, loadWorld, data, countUp, tipAt, showStage } from './globe.js';
import { pinLayer } from './layers.js';

countUp();
const places = data.places;
const byId = Object.fromEntries(places.map((p) => [p.id, p]));
const $ = (s) => document.querySelector(s);
const tip = $('#tip'), card = $('#card'), hint = $('#hint'), tourBtn = $('#tour');

const world = await loadWorld();
const canvas = $('#globe');
let tour = null;
const g = new Globe(canvas, world, {
  rotate: [60, -30], autoRotate: 0.005, showVisited: true, maxZoom: 30,
  onHover(x, y) {
    const p = x == null ? null : pins.hit(x, y);
    if (pins.st.hover !== (p?.id ?? null)) { pins.st.hover = p?.id ?? null; setChipHover(p?.id); g.wake(); }
    canvas.style.cursor = p ? 'pointer' : '';
    tipAt(tip, p?._s.x, p?._s.y, p ? `<b>${p.name}</b> <span>${p.country}</span>` : null);
  },
  onClick(x, y) { const p = pins.hit(x, y); if (p) select(p.id); },
  onInteract() { stopTour(); hint.classList.add('gone'); },
});
const pins = pinLayer(g, places);
g.overlays.push(pins.draw);
canvas.classList.add('ready');

const chips = [...document.querySelectorAll('.chip[data-id]')];
function setChipHover(id) { chips.forEach((c) => c.classList.toggle('hover', c.dataset.id === id)); }

function select(id, { fly = true } = {}) {
  const p = byId[id];
  pins.st.selected = id;
  g.animated = !!id;
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === id)));
  if (!p) { card.classList.remove('on'); g.wake(); return 0; }
  const i = places.indexOf(p);
  $('#card-k').textContent = p.country;
  $('#card-name').textContent = p.name;
  const [lon, lat] = p.ll;
  $('#card-meta').textContent = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'} · ${i + 1} of ${places.length}`;
  card.classList.add('on'); hint.classList.add('gone');
  // Zoom depends on how close the nearest neighbour is, so clusters separate.
  const near = Math.min(...places.filter((q) => q !== p).map((q) => Math.hypot(q.ll[0] - p.ll[0], q.ll[1] - p.ll[1])));
  const k = Math.min(30, Math.max(4.5, 9 / Math.max(near, 0.1)));
  return fly ? g.flyTo(p.ll, k) : 0;
}

chips.forEach((c) => {
  c.addEventListener('click', () => { stopTour(); showStage(); select(c.dataset.id); });
  c.addEventListener('pointerenter', () => { pins.st.hover = c.dataset.id; g.wake(); });
  c.addEventListener('pointerleave', () => { pins.st.hover = null; g.wake(); });
});
document.querySelectorAll('[data-country]').forEach((b) => b.addEventListener('click', () => {
  stopTour(); showStage(); select(null);
  g.fit(places.filter((p) => p.country === b.dataset.country).map((p) => p.ll), { single: 6 });
}));

const step = (d) => {
  const i = places.findIndex((p) => p.id === pins.st.selected);
  return places[(i + d + places.length) % places.length].id;
};
$('#prev').addEventListener('click', () => { stopTour(); select(step(-1)); });
$('#next').addEventListener('click', () => { stopTour(); select(step(1)); });
$('#zin').addEventListener('click', () => g.zoomBy(1.6));
$('#zout').addEventListener('click', () => g.zoomBy(1 / 1.6));
$('#reset').addEventListener('click', () => { stopTour(); select(null); g.flyTo([-30, 30], 1); });

function stopTour() {
  if (!tour) return;
  clearTimeout(tour); tour = null;
  tourBtn.setAttribute('aria-pressed', 'false');
}
tourBtn.addEventListener('click', () => {
  if (tour) return stopTour();
  tourBtn.setAttribute('aria-pressed', 'true');
  let id = pins.st.selected ? step(1) : places[0].id;
  const go = () => { const dur = select(id); id = step(1); tour = setTimeout(go, dur + 2200); };
  tour = 1; go();
});
addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') { stopTour(); select(step(1)); }
  if (e.key === 'ArrowLeft') { stopTour(); select(step(-1)); }
  if (e.key === 'Escape') { stopTour(); select(null); }
});
