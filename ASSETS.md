# ASSETS.md

## Route and terrain data – SYNTHETIC
All geometry and elevation on this site is **generated** by
`scripts/generate-tracks.mjs` from a seeded random generator (seed 20260612)
and an invented terrain function (`scripts/lib/terrain.mjs`: rotated value
noise, domain-warped, over a smooth "range" shape). It imitates a GPS log:
a fix every 5 m, a slowly drifting horizontal error and ±3 m elevation noise.
**It does not describe any real place and must not be used to navigate.**
The map says so in its own attribution line.

No third-party geographic data, tiles, elevation models or imagery are used,
so no licence attribution is required. If real data is substituted later
(e.g. OpenStreetMap, © OpenStreetMap contributors, ODbL; or a national DEM),
its licence and attribution go here and on the map.

## Places, people, organisations
Invented. Place names are in the style of the region; any match with a real
place name is coincidental. Phone numbers are in a fictional range;
email addresses use `.example`.

## Images
- `public/route/hillshade.png` – rendered by the generator from the synthetic terrain.
- `public/og/*.png` – share cards rendered by `scripts/og.mjs`.
- `public/favicon.svg` – drawn by hand.
- **No photographs.** We had no honest source for photographs of an invented
  trail, and stock "hiker on a summit" would contradict DESIGN.md. If
  photographs are added they go on Vercel Blob or Cloudinary, with several widths.

## Fonts
None downloaded: the system UI font stack.

## External links (not embeds)
AEMET mountain forecast; mountain-forecast.com. No third-party JavaScript.
