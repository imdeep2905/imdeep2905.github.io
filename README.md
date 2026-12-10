# imdeep2905.github.io

Personal site: a home page plus two tabs, **Places** (an interactive globe of everywhere I've been)
and **Flights** (every flight I've taken, drawn as arcs).

## Updating content

- **Places:** `tools/data/places.mjs`, one row per place: `['Name', 'Country', lat, lng]`
  (paste coordinates straight from Google Maps). New countries are highlighted automatically.
- **Flights and airports:** `tools/data/flights.mjs`, one `f('FROM', 'TO', 'Airline')` per flight.
- Page copy and layout: `tools/src/pages.mjs`; styles: `tools/src/styles.css`; globe code: `tools/src/js/`

Push to `master` and the **Deploy site** workflow builds the site and publishes it to `gh-pages`.

## Building locally

```sh
cd tools
npm ci
npm run build                      # writes ../dist
python3 -m http.server -d ../dist  # then open http://localhost:8000
```

Map data: [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth) and Natural Earth
lakes (public domain, pre-extracted into `tools/data/lakes.json`). Fonts: Inter and Instrument
Serif (SIL Open Font License), self-hosted.

`Legacy/` holds the old site.
