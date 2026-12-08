# TRAVERSE – The Cordal Way

A site for an invented 371 km waymarked trail: twenty stage pages, a map drawn
from scratch on canvas (no map, chart or animation library), a planner that
splits a section into days by effort, and a freshness model that dates every
practical fact and says "we do not know" when it does not.

React 18 + Vite + react-router-dom. Plain CSS. One Vercel project with two
optional functions in `/api`.

> **The trail, places and all route data are invented and synthetic.** See ASSETS.md.

## Run it
```bash
npm install
npm run dev          # http://localhost:5173
npm test             # geometry, planner, freshness and contrast tests (node:test)
npm run build        # vite build + prerender of 50 pages + sitemap + robots
npm run data         # regenerate tracks, route data and share images (not needed to build)
```

## Deploy (Vercel, free)
Import the repo in Vercel; framework "Vite" is detected; build command
`npm run build`, output `dist`. Optional environment variables:
- `SITE_URL` – the deployed origin, used in canonical URLs, share cards and the sitemap.
- `DATABASE_URL` – a Neon connection string to store problem reports and
  newsletter sign-ups (tables in `docs/schema.sql`). Without it the functions log.

## Where things are
| | |
|---|---|
| `scripts/` | the data pipeline, share images, prerender |
| `src/geo/` | Mercator, haversine, viewport, simplification, codec, ascent, grid index, labels, text description |
| `src/map/` | the map engine: data loading, render, labels, markers, input, camera, profile |
| `src/motion/` | one loop, one scroll listener, one observer, easing |
| `src/planner/` | sections, Naismith time, the day splitter, plan URL codec |
| `src/data/content/` | everything written by hand (stages, beds, hazards, transport, notices, journal) |
| `src/data/generated/` | what the pipeline computed (never edit) |
| `TRAIL.md IA.md MAP.md DESIGN.md MOTION.md ASSETS.md DECISIONS.md` | the thinking |

## Review answers, short
1. **Web Mercator / areas** – MAP.md: areas grow by 1/cos²φ; ×4 at 60°N.
2. **Points and bytes** – 74,322 points / 3.57 MB as JSON → 5,668 / 2,628 / 1,346 / 700 points at four levels; a stage page loads ~2 KB of its own geometry plus an 11 KB (gzip) overview.
3. **Simplification** – Ramer–Douglas–Peucker, `src/geo/simplify.js`.
4. **Which stage was tapped** – a uniform grid index over segments, `src/geo/grid.js`.
5. **Labels** – priority, four candidates, reject overlaps/route/edge; placed in world units so panning never moves them.
6. **Log zoom** – MOTION.md 4.2.
7. **Cumulative ascent** – sum of climbs after smoothing and a dead band; not max − min, not the raw sum (76,474 m vs 18,670 m).
8. **Map hidden** – the stage page leads with the numbers and has the route in words; with JS off the prerendered page has all of it.
9. **The bridge** – "Footbridge at Les Bories: no recent report … ask at the Hotel Ribadosa" (a notice of type *We do not know*), and facts older than two years are withheld.
10. **The hill** – not done yet. See below.

## Tests and what has NOT been done
Done here:
- `npm test`: 39 tests – projection round trips and hand-worked values, haversine,
  simplification, codec, ascent hand check, viewport zoom-at-pointer exactness,
  grid index vs brute force, label non-overlap and stability, section totals vs
  hand sums for three sections, Naismith, the splitter's three awkward cases,
  plan URL round trip, freshness thresholds, and 17 contrast pairs + a
  colour-blindness check on the tokens.
- The app was built and driven in headless Chrome at 390 px and 1280 px:
  stage pages, the scroll-drawn trail, the planner, JavaScript disabled
  (prerendered stage page readable), and a stage page requesting only
  `overview.json`, `stage-NN.json` and the hillshade.
- Frame times panning in headless Chrome without a GPU: MAP.md 3.10.

Not done (the tests that matter most, and they need a person, a phone and a hill):
- **The outdoor test**, the **planner test** with a walker, the **trust test**
  (river crossing this week) and the **ten-second test** with five people.
- Lighthouse / Core Web Vitals on the deployed site, and frame times on a real slow phone.
- A real print on paper of the planner's itinerary (the print stylesheet exists).
- Structured data run through a validator (written by hand to schema.org).
- Stretch goals: none started; GPX export and offline stages would come first.
