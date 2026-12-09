// Builds ../index.html from template.html: projects world-atlas to SVG paths at build time,
// so the shipped site has zero runtime dependencies.
import fs from 'fs';
import { geoEqualEarth, geoPath, geoGraticule10, geoInterpolate, geoDistance } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import { visited, places, views } from './places.mjs';
import { airports, flights } from './flights.mjs';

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
// Low-res versions of the visited countries, for maps that don't highlight them (flights).
let landLow = '';
for (const f of f110) { if (visited[+f.id]) { const d = path(f); if (d) landLow += `<path d="${d}"/>`; } }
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

const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <path id="sphere-shape" d="${sphere}"/>
    <path id="grat-shape" d="${grat}" vector-effect="non-scaling-stroke"/>
    <g id="land-shapes">${land}</g>
    <g id="land-visited-lowres">${landLow}</g>
    <path id="border-lines" d="${borders}" vector-effect="non-scaling-stroke"/>
  </defs></svg>`;

const map = `<svg id="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map highlighting the countries and cities I have visited">
    <defs>
      <linearGradient id="vis" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-2)"/>
      </linearGradient>
    </defs>
    <use class="sphere" href="#sphere-shape"/>
    <use class="grat" href="#grat-shape"/>
    <use class="land" href="#land-shapes"/>
    <g class="visited">${hit}</g>
    <use class="borders" href="#border-lines"/>
    <g class="pins">
    ${markers}
    </g>
  </svg>`;

// ---- Flights ----
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const KM = 6371;
const routes = new Map();
let totalKm = 0;
for (const fl of flights) {
  const a = airports[fl.from], c = airports[fl.to];
  if (!a || !c) throw new Error(`unknown airport in ${fl.from}-${fl.to}`);
  const km = geoDistance(a.ll, c.ll) * KM;
  totalKm += km;
  const key = [fl.from, fl.to].sort().join('-');
  const r = routes.get(key) ?? { a: key.split('-')[0], b: key.split('-')[1], n: 0, airlines: new Set(), km };
  r.n++; r.airlines.add(fl.airline);
  routes.set(key, r);
}
function arcPath(p, q) {
  const interp = geoInterpolate(p, q);
  let d = '', prev = null;
  for (let i = 0; i <= 64; i++) {
    const [x, y] = proj(interp(i / 64));
    d += (prev === null || Math.abs(x - prev) > W / 2 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
    prev = x;
  }
  return d;
}
const arcs = [...routes.values()].sort((x, y) => x.n - y.n).map((r, i) => {
  const A = airports[r.a], B = airports[r.b];
  const al = [...r.airlines];
  return `<path class="arc" pathLength="1" d="${arcPath(A.ll, B.ll)}" data-from="${r.a}" data-to="${r.b}" data-a="${al.map(slug).join(' ')}" style="--w:${(1 + Math.min(r.n, 4) * 0.55).toFixed(2)};--i:${i}"><title>${A.city} ⇄ ${B.city} · ${al.join(', ')} · ${r.n} flight${r.n > 1 ? 's' : ''}</title></path>`;
}).join('\n      ');
const used = [...new Set(flights.flatMap((x) => [x.from, x.to]))];
const nodes = used.map((code) => {
  const [x, y] = proj(airports[code].ll);
  return `<g class="node" data-code="${code}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="3.2"/><text y="-7">${airports[code].city}</text></g>`;
}).join('\n      ');
const flightMap = `<svg id="flights-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map of every flight I have taken, drawn as arcs between airports">
    <use class="sphere" href="#sphere-shape"/>
    <use class="grat" href="#grat-shape"/>
    <use class="land" href="#land-shapes"/>
    <use class="land" href="#land-visited-lowres"/>
    <use class="borders" href="#border-lines"/>
    <g class="arcs">
      ${arcs}
    </g>
    <g class="nodes">
      ${nodes}
    </g>
  </svg>`;
const byAirline = new Map();
for (const fl of flights) byAirline.set(fl.airline, (byAirline.get(fl.airline) ?? 0) + 1);
const ranked = [...byAirline].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
const maxN = ranked[0][1];
const airlineChips = ranked.map(([n, c]) => `<button type="button" class="chip" data-airline="${slug(n)}" data-name="${n}" data-n="${c}" aria-pressed="false">${n} <span class="count">${c}</span></button>`).join('\n        ');
const airlineBars = ranked.map(([n, c]) => `<li style="--v:${(c / maxN).toFixed(3)}"><span>${n}</span><i></i><b>${c}</b></li>`).join('\n          ');
const countries2 = new Set(used.map((c) => airports[c].country));
const bizCount = flights.filter((x) => x.cabin === 'Business').length;
const flightStats = [
  [flights.length, 'flights'],
  [used.length, 'airports'],
  [byAirline.size, 'airlines'],
  [countries2.size, 'countries'],
  [Math.round(totalKm / 100) * 100 >= 1000 ? (Math.round(totalKm / 1000)).toLocaleString('en-US') + 'k' : Math.round(totalKm), 'km flown (approx.)'],
  [(totalKm / 40075).toFixed(1) + '×', 'around the Earth'],
].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('\n        ');

let html = fs.readFileSync(new URL('./template.html', import.meta.url), 'utf8');
const sub = {
  DEFS: defs, MAP: map, VIEWS: viewBtns, GROUPS: groups,
  FLIGHT_MAP: flightMap, AIRLINE_CHIPS: airlineChips, AIRLINE_BARS: airlineBars, FLIGHT_STATS: flightStats, FLIGHT_TOTAL: flights.length,
  COUNTRY_COUNT: Object.keys(visited).length, PLACE_COUNT: places.length,
};
for (const [k, v] of Object.entries(sub)) html = html.replaceAll(`{{${k}}}`, v);
fs.writeFileSync(new URL('../index.html', import.meta.url), html);
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
