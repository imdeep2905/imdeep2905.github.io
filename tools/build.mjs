// Builds ../index.html from template.html: projects world-atlas to SVG paths at build time,
// so the shipped site has zero runtime dependencies.
import fs from 'fs';
import { geoEqualEarth, geoPath, geoGraticule10 } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import { visited, places, views } from './places.mjs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(`./node_modules/world-atlas/${p}`, import.meta.url), 'utf8'));
const topo = read('countries-110m.json');
const topo50 = read('countries-50m.json'); // detailed shapes only for visited countries
const W = 960, H = 500;
const proj = geoEqualEarth().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' });
const path = geoPath(proj).digits(1);
const f110 = feature(topo, topo.objects.countries).features;
const f50 = feature(topo50, topo50.objects.countries).features;

let land = '', hit = '';
for (const f of f110) {
  if (visited[+f.id]) continue;
  const d = path(f);
  if (d) land += `<path d="${d}"/>`;
}
// Visited countries use the detailed 50m shapes (this also catches tiny ones like Singapore).
for (const f of f50) {
  const v = visited[+f.id];
  if (!v) continue;
  hit += `<path d="${path(f)}"><title>${v}</title></path>`;
}
const borders = path(mesh(topo, topo.objects.countries, (a, b) => a !== b));
const sphere = path({ type: 'Sphere' });
const grat = path(geoGraticule10());

for (const p of places) p.xy = proj(p.ll).map((n) => +n.toFixed(2));
const byId = Object.fromEntries(places.map((p) => [p.id, p]));

function frame(v) {
  if (!v.fit) return [0, 0, W, H];
  const pts = v.fit.map((id) => byId[id].xy);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  let w = (Math.max(...xs) - Math.min(...xs)) * (1 + v.pad * 2);
  let h = (Math.max(...ys) - Math.min(...ys)) * (1 + v.pad * 2);
  w = Math.max(w, v.minW); h = Math.max(h, (v.minW * H) / W);
  const r = W / H; if (w / h < r) w = h * r; else h = w / r;
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return [cx - w / 2, cy - h / 2, w, h].map((n) => +n.toFixed(1));
}

const markers = places.map((p, i) => {
  const L = { l: ['end', -11, 4], r: ['start', 11, 4], t: ['middle', 0, -11], b: ['middle', 0, 19] }[p.side];
  const [anchor, dx, dy] = L;
  return `<g class="pin" data-id="${p.id}" data-x="${p.xy[0]}" data-y="${p.xy[1]}" data-zoom="${p.zoom}" style="--i:${i}">
      <circle class="ring" r="9"/><circle class="dot" r="4.5"/>
      <text x="${dx}" y="${dy}" text-anchor="${anchor}">${p.name}</text></g>`;
}).join('\n    ');

const viewBtns = views.map((v, i) =>
  `<button type="button" class="chip" data-view="${frame(v).join(' ')}"${i === 0 ? ' aria-pressed="true"' : ''}>${v.label}</button>`).join('\n        ');

const countries = [...new Set(places.map((p) => p.country))];
const groups = countries.map((c) => `<div class="group">
          <h3>${c}</h3>
          <ul>${places.filter((p) => p.country === c).map((p) => `<li><button type="button" class="chip place" data-id="${p.id}">${p.name}</button></li>`).join('')}</ul>
        </div>`).join('\n        ');

const map = `<svg id="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map highlighting the countries and cities I have visited">
    <defs>
      <linearGradient id="vis" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-2)"/>
      </linearGradient>
    </defs>
    <path class="sphere" d="${sphere}"/>
    <path class="grat" d="${grat}"/>
    <g class="land">${land}</g>
    <g class="visited">${hit}</g>
    <path class="borders" d="${borders}"/>
    <g class="pins">
    ${markers}
    </g>
  </svg>`;

let html = fs.readFileSync(new URL('./template.html', import.meta.url), 'utf8');
const sub = {
  MAP: map, VIEWS: viewBtns, GROUPS: groups,
  COUNTRY_COUNT: Object.keys(visited).length, PLACE_COUNT: places.length,
};
for (const [k, v] of Object.entries(sub)) html = html.replaceAll(`{{${k}}}`, v);
fs.writeFileSync(new URL('../index.html', import.meta.url), html);
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
