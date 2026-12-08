# TRAIL.md – The Cordal Way

**Everything here is invented.** The trail, its villages, huts, people, phone
numbers and the association do not exist. The coordinates sit in the
Cantabrian Mountains of northern Spain so the projection and distance maths
are real, but the route and terrain are **synthetic** (see ASSETS.md).

## The trail
- **Name:** The Cordal Way (Senda del Cordal)
- **Region:** the Cantabrian range, west to east along the main crest ("the
  Cordal"), then north to the Bay of Biscay coast.
- **Length:** 371.4 km (computed from the track, see MAP.md). **Ascent:** 18,670 m. **Descent:** 19,340 m.
- **Stages:** 20, from the railway station at Valdeorna to the harbour wall at Porto Llanavar. Both ends are on a railway on purpose: the hardest practical problem of any long trail is getting to the start and home from the end.
- **Season:** mid-June to mid-October for the whole route. Stages 9–12 (the high section, 1,500–2,100 m) are a winter route from November to May.

## Who it is for – decided
**Through-walkers first** (18–22 days), with every stage usable alone.
Reason: the trail is defined by its high section, which only makes sense as
part of a crossing, and the hut/bed spacing is designed around consecutive
days. Day-walkers are served by a list of stages with a bus at both ends
(stages 3, 14, 15, 16, 19, 20) and by the stage pages being complete on their own.

## The twenty stages
Content per stage (start/end, difficulty, surface, water, exits, named points,
the "what the walking is like" text) is in `src/data/content/stages-a.js`
and `stages-b.js`. **Distances, ascents, descents and times are never typed by
hand**: they come from the track via the pipeline (`src/data/generated/route.js`).

| # | From → To | km | ↑ m | ↓ m | Grade |
|---|---|---:|---:|---:|---|
| 1 | Valdeorna → Brañavieja | 17.4 | 863 | 853 | Moderate |
| 2 | Brañavieja → Cuetu Llano | 16.7 | 1,062 | 872 | Moderate |
| 3 | Cuetu Llano → Santolaya | 18.0 | 984 | 1,121 | Moderate |
| 4 | Santolaya → Llamas del Puerto | 17.5 | 975 | 860 | Moderate |
| 5 | Llamas del Puerto → Pandiello | 17.7 | 1,026 | 959 | Moderate |
| 6 | Pandiello → Vegaredonda hut | 16.7 | 986 | 744 | Hard |
| 7 | Vegaredonda hut → Collada Fonte | 16.9 | 1,046 | 907 | Hard |
| 8 | Collada Fonte → Rubiales | 17.7 | 1,167 | 845 | Hard |
| 9 | Rubiales → Peñaxuntas hut | 17.0 | 1,174 | 1,272 | Serious |
| 10 | Peñaxuntas hut → Cordal hut | 16.2 | 1,026 | 698 | Serious |
| 11 | Cordal hut → Majada Brava | 16.6 | 1,069 | 928 | Serious |
| 12 | Majada Brava → Corigos | 17.8 | 782 | 1,098 | Hard |
| 13 | Corigos → Viadangos | 17.0 | 1,119 | 1,189 | Hard |
| 14 | Viadangos → Ribadosa | 16.7 | 720 | 894 | Moderate |
| 15 | Ribadosa → Les Bories | 17.3 | 691 | 1,094 | Hard |
| 16 | Les Bories → Pontigo | 17.1 | 509 | 646 | Moderate |
| 17 | Pontigo → Tresvada | 18.6 | 757 | 1,128 | Moderate |
| 18 | Tresvada → Arenalba | 23.8 | 1,183 | 1,293 | Hard |
| 19 | Arenalba → Sellanes | 25.3 | 1,183 | 1,282 | Moderate |
| 20 | Sellanes → Porto Llanavar | 29.3 | 348 | 657 | Moderate |


(Generated from the data on 8 Dec 2026; the live table is on /stages.)

## Accommodation
21 places (`stays.js`): guesthouses, hostels, three staffed huts, an
unstaffed bivouac hut, two campsites and a camping area. Each has kind,
price, booking, meals, drying room, camping, phone, and a **verified date and
source**. Two deliberate awkward spots, which the planner must handle honestly:
- **Majada Brava** (end of stage 11): camping only.
- **Corigos** (end of stage 12): no beds since the guesthouse closed. With the
  bivouac hut at km 8.9 of stage 12, this leaves a **25.9 km gap** to Viadangos.

## Transport
Rail at both ends; ten bus villages, most weekday-only and not in August;
three taxi areas. `transport.js`.

## Hazards (honestly)
River Nora ford (stage 15) – what "after heavy rain" means in numbers and
where to cross instead; thunderstorms on the ridge (be off by 13:00); rotten
late-spring snow; livestock guardian dogs; the Canal de Ruayo scree; an
unfenced cliff path. `hazards.js`.

## The association
The Cordal Way Association: 64 volunteers, founded 2009, ~€38,000 a year from
410 members at €25, a regional waymarking grant and donations. One volunteer
per stage walks it at least twice a year – those walks produce the verified dates.

## Voice
Plain, numerical, no adjectives that do not carry information.
"Steep, loose scree for 300 m of descent" not "a thrilling descent".
