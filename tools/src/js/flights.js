import { Globe, loadWorld, data, countUp, tipAt, showStage } from './globe.js';
import { flightLayer } from './layers.js';

countUp();
const $ = (s) => document.querySelector(s);
const { airports, flights } = data;
const tip = $('#tip'), hint = $('#hint'), cap = $('#caption');

const world = await loadWorld();
const canvas = $('#globe');
const g = new Globe(canvas, world, {
  rotate: [20, -38], autoRotate: 0.005, maxZoom: 20,
  onHover(x, y) {
    const c = x == null ? null : fl.hit(x, y);
    if (fl.st.hover !== c) { fl.st.hover = c; g.wake(); }
    canvas.style.cursor = c ? 'pointer' : '';
    const s = c && airports[c]._s;
    tipAt(tip, s?.x, s?.y, c ? `<b>${airports[c].city}</b> <span>${c} · ${fl.visits[c]} flights</span>` : null);
  },
  onClick(x, y) { const c = fl.hit(x, y); setAirport(c && c !== fl.st.airport ? c : null); },
  onInteract() { hint.classList.add('gone'); },
});
const fl = flightLayer(g, data);
g.overlays.push(fl.draw);
g.animated = fl.st.comets;
g.wake();
canvas.classList.add('ready');

const airlineBtns = [...document.querySelectorAll('[data-airline]')];
const logBtns = [...document.querySelectorAll('[data-flight]')];
const idle = cap.innerHTML;

function fitActive() {
  const codes = [...fl.activeCodes()];
  if (!codes.length || (!fl.st.airline && !fl.st.airport && !fl.st.focus)) return g.flyTo([-25, 38], 1);
  g.fit(codes.map((c) => airports[c].ll));
}
function sync() {
  airlineBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.airline || null) === fl.st.airline && !fl.st.airport)));
  logBtns.forEach((b) => b.setAttribute('aria-pressed', String(flights[b.dataset.flight].route.key === fl.st.focus)));
  g.wake();
}
function setAirline(a) {
  Object.assign(fl.st, { airline: a || null, airport: null, focus: null });
  const n = a ? flights.filter((f) => f.airline === a).length : 0;
  cap.innerHTML = a ? `<b>${a}</b> · ${n} flight${n > 1 ? 's' : ''} · ${fl.activeCodes().size} airports` : idle;
  sync(); fitActive();
}
function setAirport(c) {
  Object.assign(fl.st, { airport: c, airline: null, focus: null });
  cap.innerHTML = c ? `<b>${airports[c].city}</b> (${c}) · ${fl.visits[c]} flights · ${fl.activeCodes().size - 1} destinations` : idle;
  sync(); fitActive();
}
airlineBtns.forEach((b) => b.addEventListener('click', () => (showStage(), setAirline(b.dataset.airline === fl.st.airline ? null : b.dataset.airline))));

let pinned = null;
logBtns.forEach((b) => {
  const f = flights[b.dataset.flight];
  b.addEventListener('pointerenter', () => { fl.st.focus = f.route.key; g.wake(); });
  b.addEventListener('pointerleave', () => { fl.st.focus = pinned; g.wake(); });
  b.addEventListener('click', () => {
    showStage();
    pinned = pinned === f.route.key ? null : f.route.key;
    Object.assign(fl.st, { focus: pinned, airline: null, airport: null });
    const A = airports[f.from], B = airports[f.to];
    cap.innerHTML = pinned ? `<b>${A.city} → ${B.city}</b> · ${f.airline}${f.cabin ? ` · ${f.cabin}` : ''} · ${Math.round(f.km).toLocaleString('en-US')} km` : idle;
    sync();
    if (pinned) g.fit([A.ll, B.ll]); else fitActive();
  });
});

$('#zin').addEventListener('click', () => g.zoomBy(1.6));
$('#zout').addEventListener('click', () => g.zoomBy(1 / 1.6));
$('#reset').addEventListener('click', () => { pinned = null; setAirline(null); });
const playBtn = $('#play');
playBtn.setAttribute('aria-pressed', String(fl.st.comets));
playBtn.addEventListener('click', () => {
  fl.st.comets = !fl.st.comets; g.animated = fl.st.comets;
  playBtn.setAttribute('aria-pressed', String(fl.st.comets)); g.wake();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') { pinned = null; setAirline(null); } });
