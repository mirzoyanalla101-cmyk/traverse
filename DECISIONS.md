# DECISIONS.md – architecture decision records

1. **Synthetic data, said plainly.** No GPS tracks of my own for a 370 km route
   and no licence-clean data for an invented trail, so a generator produces
   GPS-like tracks. The pipeline treats them exactly as real GPX (parse →
   measure → simplify → round → pack), so real tracks can replace them.
2. **Store geographic coordinates; project at render time.** One data format
   for the map, the profile, the planner, the prerender and the share images.
3. **5 decimal places.** 1.1 m, below GPS error. See MAP.md.
4. **Own text encoding (delta + zig-zag + 5-bit ASCII) inside JSON** rather than
   binary: 2 KB per stage, no decoder dependency, gzip still helps.
5. **Canvas for geometry, DOM for anything interactive.** MAP.md 3.2.
6. **Uniform grid, not an R-tree,** for hit testing and label/route collision.
7. **The map lives above the router** and is moved between page slots.
8. **Stage numbers are canonical URLs**; slugs and renamed slugs redirect.
9. **Twenty stage pages, not one.** IA.md.
10. **Freshness rule: 12 / 24 months.** Older facts are withheld, not shown.
11. **No web fonts.** System UI with tabular figures: zero bytes, good hinting.
12. **No forecast embed.** Links to mountain forecasts; ours would be worse
    and would be the only third-party script on the site.
13. **Prerender by template, not React SSR.** A small Node script writes real
    HTML for 50 pages from the same data and the same `describeStage` function.
    The app replaces (does not hydrate) that HTML. Cheaper and simpler than
    SSR; the cost is two templates for the stage page (kept short).
14. **Problem reports are moderated.** `/api/report` stores (Neon, optional) or
    logs; only volunteer-checked reports appear on /conditions. A report that
    fails to send is queued on the phone and sent when back online.
15. **Neon over HTTP without a driver**, so the functions have no dependencies.
16. **Days by effort, not distance.** Naismith hours; DP over the fixed set of beds.
17. **Hillshade is one raster** in the map's projection rather than tiles: 157 KB,
    loaded after the route.
18. **No photographs** (ASSETS.md) and **no second language yet**: the practical
    and safety pages would need translating first, and a half-translated safety
    page is worse than none. Spanish is the first candidate.
19. **The planner counts campsites only if you say you carry a tent.**
20. **Cooperative wheel zoom** (needs focus or ctrl/⌘) so the page always scrolls.
