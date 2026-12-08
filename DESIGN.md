# DESIGN.md

## 2.1 Genre rejection pass (outdoor sites)
- **Full-bleed silhouetted hiker at golden hour** – rejected. Says nothing about
  this trail, costs 300 KB above the fold, pushes the numbers down. No photo at all.
- **Thin white sans over a photo** – rejected: unreadable in sunlight.
- **"Adventure", "escape", "journey"** – banned words. The hero says what it is.
- **Sage and clay palette** – rejected: low contrast outdoors and it is the cliché.
- **Topographic contours as wallpaper** – rejected. On this site terrain is
  *data*; decorative contours would compete with the real map. Terrain appears
  once, in the map, as hillshade.
- **Stamp/badge logo** – rejected. The mark is the route line itself, in the route colour.

## 2.2 General pass
No hero carousel, no cookie banner (no cookies), no newsletter pop-up, no
"scroll to explore" chevron, no icons where a word works, no cards for the sake of cards.

## 2.3 Cartographic decision
**A survey sheet.** Warm paper, black ink, one signal colour for the path and
a blue for water, with relief as grey shading rather than colour. It is the
language people trust for navigation, it prints, and it is legible in sun.
The palette of the whole site is the map's: paper background, ink text and
rules, vermilion only where the route or a warning is.

## 2.4 Typography
One family: the system UI face (San Francisco / Segoe / Roboto). Reason: zero
font bytes on a weak connection, excellent hinting at small sizes, and it has
**tabular lining figures**, which are switched on site-wide
(`font-variant-numeric: tabular-nums`). Numbers are set in the body face, at
weight 650 and larger in the "facts" grid; units are smaller and lighter
("16.9 km"). Tested on the 20-row stage table: columns line up, the 5th row
rule (darker every five rows) helps the eye track across.

## 2.5 Sunlight and gloves – NOT YET DONE OUTDOORS
Changes made in anticipation (to be verified outdoors): no grey-on-grey text
(minimum ink-2 at 7.6:1 on paper); borders 2 px; tap targets 48 px (not 44)
for anything used on the trail; zoom buttons 48 px; previous/next 64 px tall;
radio choices on the report form are full-width 48 px rows. **The outdoor
test has not been done** – see README.

## 2.6 Palette (tokens in `src/styles/tokens.css`, contrast tested in `npm test`)
| Token | Job | Check |
|---|---|---|
| `--paper` #f5f2ea | background, map paper | – |
| `--ink` #1c1e1b | text, rules, settlements, beds | 15.0:1 on paper |
| `--ink-2` #4a4e47 | secondary text | ≥ 4.5:1 on paper and panels |
| `--route` #c0391d | the route; warning accents | 4.9:1 on paper (also used as text) |
| `--route-dim` | other stages in a stage view | – |
| `--water` #1b5aa3 | rivers, water points, focus | 6.2:1 on paper |
| `--sea` #d7e4ec | sea | route ≥ 3:1 on it |
| `--hazard-fill` / ink | hazard triangle | ≥ 4.5:1 |
| `--warn-bg`, `--stale-bg`, `--unknown-bg` | notices, freshness | text ≥ 4.5:1 |
Colour-blindness: route (vermilion) vs water (blue) is tested with a
deuteranopia simulation in `tests/contrast.test.mjs`; symbols also differ in
shape (drop, square, triangle, arrow) and the alternative route is dashed.

## 2.7 Boldness, spent once
The whole-route map drawing itself on `/trail`. Everything else is quiet.

## 2.8 Copy in the association's voice
- **Hero:** "The Cordal Way crosses the mountains in twenty stages, from a
  railway station to a harbour wall."
- **A stage opening (6):** "The first big climb: about 1,000 m of ascent, most
  of it after km 9 on a rough, rocky path with no shade."
- **River warning (short form):** "Do not cross after rain. Use the road bridge
  variant." Long form gives the test a stranger can apply: more than 20 mm in
  24 h upstream, brown water, or water above the white band at knee height on
  the post; "after heavy rain" means 24–48 h after it stops; the variant adds
  3.4 km and no climbing, and how to find it. The design gives it a heavy border
  and its own anchor (`/safety#river`).
