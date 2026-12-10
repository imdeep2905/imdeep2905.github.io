// Builds the site into ../dist: three pages (home, places, flights), bundled JS/CSS,
// self-hosted fonts and a compact world map. Run `npm run build`; the GitHub Action does this on push.
import fs from 'fs';
import crypto from 'crypto';
import { build } from 'esbuild';
import { geoDistance } from 'd3-geo';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import placeRows from './data/places.mjs';
import { airports, flights } from './data/flights.mjs';
import * as pages from './src/pages.mjs';

const at = (p) => new URL(p, import.meta.url).pathname;
const OUT = at('../dist/');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(`${OUT}assets/fonts`, { recursive: true });

// ---- World data: coarse 110m for the zoomed-out globe, simplified 50m for close-ups ----
const topo = (f, q) => {
  let t = JSON.parse(fs.readFileSync(at(`node_modules/world-atlas/${f}`), 'utf8'));
  delete t.objects.land;
  for (const g of t.objects.countries.geometries) delete g.properties;
  if (q) { t = presimplify(t); t = simplify(t, quantile(t, q)); }
  return t;
};
// Major lakes (Natural Earth, public domain), pre-extracted into data/lakes.json.
const lakes = JSON.parse(fs.readFileSync(at('data/lakes.json'), 'utf8'));
fs.writeFileSync(`${OUT}assets/world.json`, JSON.stringify({ lo: topo('countries-110m.json'), hi: topo('countries-50m.json', 0.04), lakes }));


// ---- Places: turn the simple rows into records, and work out which countries to highlight ----
const ALIASES = { 'United States': 'United States of America', USA: 'United States of America', US: 'United States of America', UK: 'United Kingdom', UAE: 'United Arab Emirates', 'Czech Republic': 'Czechia' };
const countryIds = new Map(JSON.parse(fs.readFileSync(at('node_modules/world-atlas/countries-50m.json'), 'utf8'))
  .objects.countries.geometries.map((g) => [g.properties.name.toLowerCase(), +g.id]));
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const places = placeRows.map(([name, country, lat, lon], i) => {
  if (typeof lat !== 'number' || typeof lon !== 'number' || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error(`data/places.mjs row ${i + 1} (${name}): expected [name, country, latitude, longitude]`);
  return { id: slug(name), name, country, ll: [lon, lat] };
});
const dup = places.find((p, i) => places.findIndex((q) => q.id === p.id) !== i);
if (dup) throw new Error(`data/places.mjs: "${dup.name}" is listed twice`);
const visitedIds = [...new Set(places.map((p) => {
  const id = countryIds.get((ALIASES[p.country] ?? p.country).toLowerCase());
  if (id === undefined) throw new Error(`data/places.mjs: unknown country "${p.country}" for ${p.name}. Use the English name, or add it to ALIASES in build.mjs.`);
  return id;
}))];

// ---- Fonts ----
const font = (pkg, file, name) => fs.copyFileSync(at(`node_modules/${pkg}/files/${file}`), `${OUT}assets/fonts/${name}`);
font('@fontsource-variable/inter', 'inter-latin-wght-normal.woff2', 'inter.woff2');
font('@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2', 'instrument-serif.woff2');
font('@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'instrument-serif-italic.woff2');

// ---- JS + CSS ----
await build({
  entryPoints: { home: at('src/js/home.js'), places: at('src/js/places.js'), flights: at('src/js/flights.js'), site: at('src/styles.css') },
  outdir: `${OUT}assets`, bundle: true, minify: true, splitting: true, format: 'esm', target: ['es2022'],
  chunkNames: 'chunk-[hash]', external: ['/assets/*'], legalComments: 'none', logLevel: 'warning',
});

// ---- Stats ----
const R = 6371;
const km = (a, b) => geoDistance(a, b) * R;
for (const f of flights) {
  if (!airports[f.from] || !airports[f.to]) throw new Error(`Unknown airport in ${f.from} → ${f.to}`);
  f.km = km(airports[f.from].ll, airports[f.to].ll);
}
let spread = 0;
for (const a of places) for (const b of places) spread = Math.max(spread, km(a.ll, b.ll));
const count = (arr) => arr.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map());
const airlines = [...count(flights.map((f) => f.airline))].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const routeN = [...count(flights.map((f) => [f.from, f.to].sort().join('-')))].sort((a, b) => b[1] - a[1]);
const visits = [...count(flights.flatMap((f) => [f.from, f.to]))].sort((a, b) => b[1] - a[1]);
const longest = flights.reduce((m, f) => (f.km > m.km ? f : m));
const [ra, rb] = routeN[0][0].split('-');
const usedAirports = [...new Set(flights.flatMap((f) => [f.from, f.to]))];
const s = {
  places: places.length,
  countries: visitedIds.length,
  spread: Math.round(spread),
  flights: flights.length,
  km: flights.reduce((t, f) => t + f.km, 0),
  airports: usedAirports.length,
  airlines,
  airlineCount: airlines.length,
  flightCountries: new Set(usedAirports.map((c) => airports[c].country)).size,
  longest: { label: `${airports[longest.from].city} → ${airports[longest.to].city}`, km: longest.km },
  top: { label: `${airports[ra].city} ⇄ ${airports[rb].city}`, n: routeN[0][1] },
  hub: { label: airports[visits[0][0]].city, n: visits[0][1] },
};

// ---- Pages ----
const hash = crypto.createHash('sha1');
for (const f of fs.readdirSync(`${OUT}assets`)) if (f.includes('.')) hash.update(fs.readFileSync(`${OUT}assets/${f}`));
const v = hash.digest('hex').slice(0, 8);
const placeData = places.map(({ id, name, country, ll }) => ({ id, name, country, ll }));
const ap = Object.fromEntries(usedAirports.map((c) => [c, airports[c]]));
const flightData = flights.map(({ from, to, airline, cabin, km: d }) => ({ from, to, airline, ...(cabin && { cabin }), km: Math.round(d) }));
const desc = 'Deep Raval, software engineer at Stripe. Places I\'ve been and every flight I\'ve taken, on an interactive globe.';
const write = (file, html) => { fs.mkdirSync(`${OUT}${file}`.replace(/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(`${OUT}${file}`, html); };
write('index.html', pages.layout({ page: 'home', title: 'Deep Raval', desc, v, body: pages.home(s), data: { visited: visitedIds, places: placeData, airports: ap, flights: flightData } }));
write('places/index.html', pages.layout({ page: 'places', title: 'Places · Deep Raval', desc: `${s.places} places across ${s.countries} countries, on an interactive globe.`, v, body: pages.places(s, { places: placeData }), data: { visited: visitedIds, places: placeData } }));
write('flights/index.html', pages.layout({ page: 'flights', title: 'Flights · Deep Raval', desc: `All ${s.flights} flights I've taken, traced across the globe.`, v, body: pages.flights(s, { airports: ap, flights: flightData }), data: { airports: ap, flights: flightData } }));
fs.writeFileSync(`${OUT}.nojekyll`, '');
fs.writeFileSync(`${OUT}404.html`, pages.layout({ page: 'home', title: 'Not found · Deep Raval', desc, v, body: '  <main class="hero"><div><p class="kicker">404</p><h1>Off the <em class="grad">map</em></h1><p class="lede">This page doesn\'t exist. <a href="/">Head home</a>.</p></div></main>', data: { places: placeData, airports: ap, flights: flightData } }).replace(/<script type="module".*<\/script>\n/, ''));

const size = (p) => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
console.log('built dist/ ·', ['index.html', 'places/index.html', 'flights/index.html', 'assets/world.json'].map((f) => `${f} ${size(OUT + f)}`).join(' · '));
