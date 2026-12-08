# MAP.md – the map, built without a map library

## Phase 0: projection, distance, viewport, budget

**Web Mercator** (`src/geo/mercator.js`, ten lines and an inverse):
`x = (lon + 180) / 360`, `y = ½ − ln((1 + sin φ)/(1 − sin φ)) / 4π`, both 0..1.
Tested round-trip at five points to 1e-9° and against a hand-worked value
(45°N → y = 0.359725) in `tests/geo.test.mjs`.

*Scale check with known distances:* 1° of latitude = 111.2 km (haversine
111,195 m); Madrid–Barcelona = 505 km (haversine 505.1 km). Mercator's linear
scale factor is 1/cos φ: 1.37 at 43°N, 2 at 60°N, so **areas at 60°N are drawn
4× too large** (tested). *Why Greenland looks absurd:* it sits at 60–83°N where
Mercator inflates areas 4 to 60 times, so a country the size of Mexico is drawn
the size of Africa.

**What a projection costs here:** the trail measured with haversine on its
points is **371.4 km**. The same line measured in projected units at equator
scale is **508.8 km** – 37% too long, exactly 1/cos(43.1°). Corrected by the
local scale it comes back to 371.5 km. Every distance on the site is haversine
on geographic coordinates; nothing is measured in pixels.

**Viewport** (`src/geo/viewport.js`): a centre in world units and a zoom;
`scale = 256 · 2^zoom`. `worldToScreen`, `screenToWorld`, `zoomAt` (keeps the
point under the pointer fixed – tested exact to 1e-6 px), `panBy`, `fit`,
`clampView`. Used by the map, the camera and the tests; the maths exists once.

**Data budget, worked out before building:** a GPS fix every ~5 m gives
~3,700 points per 18 km stage, **74,322 points** for the trail. As
`[{lat, lon, ele}]` JSON that is **3.57 MB**. Three decisions:
1. *Fewer points*: line simplification per zoom level.
2. *Fewer decimals*: 1° of latitude = 111 km, so 5 decimals = 1.1 m north–south
   (0.8 m east–west at 43°N). GPS is ±3–5 m; 6–7 decimals store noise. **5 chosen.**
3. *Compact encoding*: integer deltas, zig-zag, 5-bit ASCII chunks.

## 3.1 The pipeline (`scripts/`)
`npm run data` = `generate-tracks.mjs` (synthetic GPX, see ASSETS.md) →
`build-data.mjs` → `og.mjs`. The build script:
1. parses GPX; 2. smooths elevation (75 m moving window) and measures distance
(haversine) and ascent; 3. simplifies with **my own Ramer–Douglas–Peucker**
(`src/geo/simplify.js`, iterative) at 2, 8, 25 and 80 m; 4. rounds to 5 dp;
5. packs (`src/geo/codec.js`). It stores geographic coordinates – projection
happens at render time.

| Step (all 20 stages) | Points | Bytes | gzip |
|---|---:|---:|---:|
| Raw GPX | 74,322 | 4,944,655 | – |
| JSON objects, 7 dp | 74,322 | 3,572,983 | 731,872 |
| JSON objects, rounded 5 dp | 74,322 | 3,141,706 | – |
| Arrays, 5 dp | 74,322 | 1,803,910 | – |
| Integer deltas as JSON | 74,322 | 518,987 | 123,074 |
| Packed string, full resolution | 74,322 | 223,157 | 101,153 |
| **Level 0** (2 m) | 5,668 | 26,672 | 18,659 |
| **Level 1** (8 m) | 2,628 | 13,600 | 10,409 |
| **Level 2** (25 m) | 1,346 | 7,597 | 6,355 |
| **Level 3** (80 m) | 700 | 4,424 | 4,066 |

What the site loads: `overview.json` (levels 2+3 of every stage, alternative
route, rivers, coast) **17.6 KB, 11.1 KB gzipped**; one stage file (levels 0+1)
**~2.0 KB**. 3.57 MB → 13.6 KB for a stage page, a 260× reduction.

Length at each level (simplification shortens a line): raw 372.5 km (GPS
jitter adds ~1 km), L0 371.4 (published), L1 370.4, L2 368.0, L3 361.8.

**Cumulative ascent** (`src/geo/ascent.js`): the sum of every climb, not
max − min (a stage up 400, down 300, up 400 has 800 m of ascent and 500 m of
relief – tested). Summing raw GPS steps gives **76,474 m** for the trail
because ±3 m noise turns flat ground into hills; smoothing then a 3 m dead band
gives **18,670 m**. Checked against the noise-free synthetic terrain: published
figures are within ~8% (slightly under), which is the known bias of a dead band.

## 3.2 Renderer – ADR
Canvas for geometry (5,668 points as SVG paths is fine on a laptop; 74k is not,
and redrawing a canvas is cheaper than mutating SVG during a pan). **DOM above
it** for everything clickable or readable: stage numbers, water, beds, exits
and hazards are `<a>` elements, 44 px hit areas, in route order, positioned
with transforms each frame and `display:none` when off-screen (out of the tab
order). Labels are canvas text (decorative); the same places exist as DOM links.

## 3.3 Drawing order and zoom ranges
paper → sea (coastline closed to the top) → hillshade (multiply, fades from
0.75 to 0.28 alpha as it is enlarged past its 70 m pixels) → rivers (z ≥ 8.5) →
alternative route, dashed (stage 10 view or z ≥ 10.5) → route casing → route
(active stage thicker, others dimmed) → draw-head dot → labels. DOM: stage
numbers (all zooms, small below z 8.3), hazards z ≥ 10, beds z ≥ 10.8, water
z ≥ 11.5, exits z ≥ 12. Labels: start/end always; towns z ≥ 8.2; all stage
ends z ≥ 9.3; summits 9.6; villages 10; rivers 10.5; named points and water 12.
Level of detail by metres-per-pixel: L3 ≥ 70, L2 ≥ 20, L1 ≥ 6, else L0.

**Hillshade**: one 1,400×511 greyscale PNG (157 KB) rendered by the generator in
Web Mercator from the synthetic terrain: NW light at 45°, ×1.6 vertical,
quantised to steps of 8 with a 4×4 ordered dither (plain quantising made
visible bands). Loaded 300 ms after the route.

## 3.4 Labels (`src/geo/labels.js`, ~50 lines)
Priority order; up to four candidate positions (right, left, above, below);
rejected if it overlaps a placed label, a stage marker, the **route** (queried
through the grid index with Liang–Barsky box clipping) or the frame edge.
**No flicker:** placement is computed in world units and reused while panning;
it is recomputed only when the zoom moves by > 0.2 or the view moves more than
half a screen, and each label tries last time's winning position first.

## 3.5 Pan and zoom (`src/map/input.js`)
Pointer capture; inertia from the last 80 ms of movement with exponential
decay (τ = 325 ms); wheel zoom at the pointer (cooperative: needs the map
focused or ctrl/⌘, otherwise the page scrolls and a hint appears); pinch with
midpoint pan; double-tap zoom; keyboard; bounds = route box + 20%,
zoom = whole route − 1.2 to 16. Zoom buttons, 48 px, for gloves.

## 3.6 Hit testing (`src/geo/grid.js`)
A uniform grid of ~1.5 km cells over segments. A trail is a thin line, so
segments spread evenly over the cells it crosses: a tap checks ≤ 9 cells and a
few dozen segments, whatever the point count. Tested against brute force.
Tap on route → stage callout (overview) or the linked cursor (stage view).

## 3.7 Views
`fit(box, w, h, padding)` – overview: whole route; stage: the stage's box
+ 14% so the neighbours show. On narrow screens the scroll-drawn overview
follows the line's head at +1.3 zoom, then pulls back to the whole route.

## 3.8 Elevation profile
SVG, same 1,100 m height range on every stage (line centred), so stages
compare. Vertical exaggeration is computed from the rendered size and stated
under the chart (e.g. ×7 on a phone). Gradient shading over 200 m slices:
5–10%, 10–15%, >15%, in ink density (works without colour). **Linked
highlighting** both ways through `src/map/cursor.js` (pub/sub, no React state):
drag/hover the profile → marker on the map; hover/tap the route → line on the
profile. Keyboard: the profile is a `role="slider"` with value text "km 4.2 ·
1,240 m".

## 3.9 Accessibility
Keyboard path: Tab to the map; arrows pan; +/− zoom; Home resets; Tab walks the
markers in route order and leaves the map. **Text route description**,
generated (`src/geo/describe.js`): "From Vegaredonda hut (1,179 m), 3.1 km of
rough path, up 227 m and down 131 m, to Collado Ercoba, a pass." – also in the
prerendered HTML. What the map cannot do: /accessibility.

## 3.10 Performance – measured, honestly
Redraw only on request (one rAF loop), LOD by zoom, no drawing in handlers.
Measured in **headless Chrome on a server, no GPU**, 390×844 @2x, panning the
stage map and the whole route: unthrottled median 16.7 ms, p95 33 ms; with
4× CPU throttling median 16.7 ms, p95 67 ms, worst 283 ms (during zoom-button
flights). Heap 6.9 MB after the run. **Not yet measured on a real slow phone**
– that is the test that counts (README).
