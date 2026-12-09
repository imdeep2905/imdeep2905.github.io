import { Globe, loadWorld, data, countUp } from './globe.js';
import { pinLayer, flightLayer } from './layers.js';

countUp();

// Tiles: soft spotlight that follows the cursor.
document.querySelectorAll('.tile').forEach((t) => t.addEventListener('pointermove', (e) => {
  const r = t.getBoundingClientRect();
  t.style.setProperty('--mx', `${e.clientX - r.left}px`);
  t.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

const world = await loadWorld();
const canvas = document.getElementById('globe');
const g = new Globe(canvas, world, { rotate: [45, -28], autoRotate: 0.008, idle: 1500, showVisited: true, wheel: false, fit: 0.8 });
const fl = flightLayer(g, data, { dim: 0.75, airportsOn: false });
const pins = pinLayer(g, data.places, { labels: false, scale: 0.85 });
g.overlays.push(fl.draw, pins.draw);
g.animated = !fl.st.comets ? false : true;
g.wake();
canvas.classList.add('ready');
