// Page markup. Each page function returns the <main> content; layout() wraps it.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = (n) => Math.round(n).toLocaleString('en-US');

const icon = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  play: '<svg class="off" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="on" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
};

const TABS = [['home', '/', 'Home'], ['places', '/places/', 'Places'], ['flights', '/flights/', 'Flights']];

export function layout({ page, title, desc, body, data, v }) {
  const tabs = TABS.map(([id, href, name]) => id === page
    ? `<a href="${href}" aria-current="page"><span class="pill"></span>${name}</a>`
    : `<a href="${href}">${name}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#07090f">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1'%3E%3Cstop stop-color='%23ffb36b'/%3E%3Cstop offset='1' stop-color='%23ff7a66'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='16' cy='16' r='12' fill='url(%23g)'/%3E%3C/svg%3E">
  <link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/site.css?v=${v}">
</head>
<body class="page-${page}">
  <header class="nav">
    <a class="brand" href="/"><span class="dot"></span><span>Deep Raval</span></a>
    <nav class="tabs" aria-label="Sections">${tabs}</nav>
    <div class="social">
      <a href="https://github.com/imdeep2905" aria-label="GitHub">${icon.github}</a>
      <a href="https://www.linkedin.com/in/deep-raval" aria-label="LinkedIn">${icon.linkedin}</a>
    </div>
  </header>
${body}
  <script id="site-data" type="application/json">${JSON.stringify({ v, ...data }).replace(/</g, '\\u003c')}</script>
  <script type="module" src="/assets/${page}.js?v=${v}"></script>
</body>
</html>
`;
}

const stat = (value, labelText, { suffix = '', dec = 0 } = {}) =>
  `<div class="stat"><b data-count="${value}" data-dec="${dec}" data-suffix="${suffix}">${Number(value).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}${suffix}</b><span>${labelText}</span></div>`;

export function home(s) {
  return `  <main>
    <section class="hero">
      <div>
        <p class="kicker rise">Software Engineer · Stripe</p>
        <h1 class="rise" style="--d:1">Deep <em class="grad">Raval</em></h1>
        <p class="lede rise" style="--d:2">Software engineer at <strong>Stripe</strong>. Away from the keyboard I collect places and flights: <strong>${s.places} places</strong> across <strong>${s.countries} countries</strong> and <strong>${s.flights} flights</strong> so far.</p>
        <div class="cta rise" style="--d:3">
          <a class="btn primary" href="/places/">Explore the globe <span class="arrow">→</span></a>
          <a class="btn" href="https://github.com/imdeep2905">GitHub</a>
          <a class="btn" href="https://www.linkedin.com/in/deep-raval">LinkedIn</a>
        </div>
      </div>
      <div class="hero-globe"><canvas id="globe" role="img" aria-label="A spinning globe showing the places I've been and the flights I've taken"></canvas></div>
    </section>
    <section class="tiles" aria-label="Sections">
      <a class="tile rise" style="--d:4" href="/places/">
        <span class="go">${icon.arrow}</span>
        <p class="kicker">Places</p>
        <h2>Where I've <em class="grad">been</em></h2>
        <p>An interactive globe of every city and town I've spent time in. Spin it, zoom in, or take the tour.</p>
        <div class="nums"><div><b data-count="${s.places}">${s.places}</b><span>places</span></div><div><b data-count="${s.countries}">${s.countries}</b><span>countries</span></div></div>
      </a>
      <a class="tile rise" style="--d:5" href="/flights/">
        <span class="go">${icon.arrow}</span>
        <p class="kicker">Flights</p>
        <h2>Every <em class="grad">flight</em></h2>
        <p>All ${s.flights} flights, traced as arcs across the globe, filterable by airline and airport.</p>
        <div class="nums"><div><b data-count="${s.flights}">${s.flights}</b><span>flights</span></div><div><b data-count="${Math.round(s.km / 1000)}" data-suffix="k">${Math.round(s.km / 1000)}k</b><span>km flown</span></div></div>
      </a>
    </section>
  </main>
  <footer class="foot"><span>© ${new Date().getFullYear()} Deep Raval</span><span>Toronto · Built by hand, rendered on a canvas globe</span></footer>`;
}

export function places(s, { places: list }) {
  const countries = [...new Set(list.map((p) => p.country))];
  const groups = countries.map((c) => {
    const ps = list.filter((p) => p.country === c);
    return `<div class="country">
          <button type="button" class="head" data-country="${esc(c)}">${esc(c)} <span class="n">${ps.length}</span><span class="fly">Fly there →</span></button>
          <div class="chips">${ps.map((p) => `<button type="button" class="chip" data-id="${p.id}" aria-pressed="false">${esc(p.name)}</button>`).join('')}</div>
        </div>`;
  }).join('\n        ');
  return `  <main class="explorer">
    <section class="stage" aria-label="Globe">
      <canvas id="globe" role="img" aria-label="Interactive globe of the places I've been. Use the list to fly to each place."></canvas>
      <div class="tip" id="tip"></div>
      <div class="controls">
        <button type="button" class="ctl" id="tour" aria-pressed="false" aria-label="Take the tour" title="Take the tour">${icon.play}</button>
        <button type="button" class="ctl" id="zin" aria-label="Zoom in" title="Zoom in">${icon.plus}</button>
        <button type="button" class="ctl" id="zout" aria-label="Zoom out" title="Zoom out">${icon.minus}</button>
        <button type="button" class="ctl" id="reset" aria-label="Reset view" title="Reset view">${icon.reset}</button>
      </div>
      <p class="hint" id="hint">Drag to spin · Scroll to zoom · Tap a pin · ▶ for the tour</p>
      <div class="card" id="card" aria-live="polite">
        <p class="kicker" id="card-k"></p>
        <h3 id="card-name"></h3>
        <p class="meta" id="card-meta"></p>
        <div class="row">
          <button type="button" class="ctl" id="prev" aria-label="Previous place">${icon.prev}</button>
          <button type="button" class="ctl" id="next" aria-label="Next place">${icon.next}</button>
        </div>
      </div>
    </section>
    <aside class="panel">
      <div class="rise">
        <p class="kicker">Travel log</p>
        <h1>Places I've <em class="grad">been</em></h1>
        <p class="intro">Every city and town I've spent time in, with the countries lit up in amber. Pick a country or a place to fly there.</p>
      </div>
      <div class="stats rise" style="--d:1">
        ${stat(s.places, 'places')}
        ${stat(s.countries, 'countries')}
        ${stat(s.spread, 'km farthest apart')}
      </div>
      <div class="block rise" style="--d:2">
        <h2>By country</h2>
        ${groups}
      </div>
    </aside>
  </main>`;
}

export function flights(s, { airports, flights: list }) {
  const bars = s.airlines.map(([name, n]) => `<li><button type="button" data-airline="${esc(name)}" aria-pressed="false"><span>${esc(name)}</span><i style="--v:${(n / s.airlines[0][1]).toFixed(3)}"></i><b>${n}</b></button></li>`).join('\n          ');
  const log = list.map((f, i) => `<li><button type="button" data-flight="${i}" aria-pressed="false">
            <span class="i">${String(i + 1).padStart(2, '0')}</span>
            <span class="r">${f.from}<span class="to">→</span>${f.to}${f.cabin ? ` <span class="badge">${esc(f.cabin)}</span>` : ''}</span>
            <span class="al">${esc(f.airline)}</span>
            <span class="c">${esc(airports[f.from].city)} → ${esc(airports[f.to].city)}</span>
          </button></li>`).join('\n          ');
  return `  <main class="explorer">
    <section class="stage" aria-label="Globe">
      <canvas id="globe" role="img" aria-label="Globe with every flight I've taken drawn as arcs. Use the airline list and flight log to explore."></canvas>
      <div class="tip" id="tip"></div>
      <div class="controls">
        <button type="button" class="ctl" id="play" aria-pressed="true" aria-label="Animate flights" title="Animate flights">${icon.play}</button>
        <button type="button" class="ctl" id="zin" aria-label="Zoom in" title="Zoom in">${icon.plus}</button>
        <button type="button" class="ctl" id="zout" aria-label="Zoom out" title="Zoom out">${icon.minus}</button>
        <button type="button" class="ctl" id="reset" aria-label="Reset view" title="Reset view">${icon.reset}</button>
      </div>
      <p class="hint" id="hint">Drag to spin · Scroll to zoom · Tap an airport</p>
    </section>
    <aside class="panel">
      <div class="rise">
        <p class="kicker">Logbook</p>
        <h1>Every <em class="grad">flight</em></h1>
        <p class="intro">${s.flights} flights, each drawn along the shortest path over the globe. Filter by airline, tap an airport, or pick a flight from the log.</p>
      </div>
      <div class="stats rise" style="--d:1">
        ${stat(s.flights, 'flights')}
        ${stat(s.airports, 'airports')}
        ${stat(s.airlineCount, 'airlines')}
        ${stat(s.flightCountries, 'countries')}
        ${stat(Math.round(s.km), 'km flown')}
        ${stat(s.km / 40075, 'times round Earth', { dec: 1, suffix: '×' })}
      </div>
      <ul class="facts rise" style="--d:2">
        <li><span class="k">Longest flight</span><span class="v">${esc(s.longest.label)}</span><span class="x">${fmt(s.longest.km)} km</span></li>
        <li><span class="k">Most flown route</span><span class="v">${esc(s.top.label)}</span><span class="x">×${s.top.n}</span></li>
        <li><span class="k">Busiest airport</span><span class="v">${esc(s.hub.label)}</span><span class="x">${s.hub.n} flights</span></li>
      </ul>
      <div class="block rise" style="--d:3">
        <h2>Airlines <small>tap to filter</small></h2>
        <p class="caption" id="caption">Showing all ${s.flights} flights.</p>
        <ul class="bars">
          ${bars}
        </ul>
      </div>
      <div class="block rise" style="--d:4">
        <h2>Flight log <small>hover or tap a flight</small></h2>
        <ol class="log">
          ${log}
        </ol>
      </div>
    </aside>
  </main>`;
}
