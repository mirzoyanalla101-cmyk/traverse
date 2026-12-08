# IA.md – information architecture

## 1.1 The four readers, ranked
1. **The walker, tonight, reading tomorrow's stage.** Ranked first because the
   cost of failing them is highest (a closed bed, a dry spring, a storm on the
   ridge) and because they are the reader trail sites serve worst. They are
   tired, on a phone, maybe on hut wifi. They need numbers and warnings at the
   top of the stage page, previous/next, and nothing that loads slowly.
2. **The planner, at home in February.** Highest number of visits per person
   (they come back ten times). Needs the planner, the stage table, transport,
   the season. Can tolerate depth.
3. **The day-walker choosing a Sunday stage.** Needs: which stages have a bus at
   both ends, and a stage page that stands alone.
4. **The volunteer or donor.** Needs one page that says what the association
   does, what money buys, and how to join. Important but not time-critical.

## 1.2 Inventory

| URL | Job | Primary action | Status |
|---|---|---|---|
| `/` | Say what this is; route people by reader | Find a stage / plan | page |
| `/trail` | Show where the trail goes (scroll-drawn map) + table | Open a stage | page |
| `/stages` | Compare all 20; day walks | Open a stage | page |
| `/stages/:n` | Decide whether and how to walk tomorrow | Read numbers, prev/next | 20 pages |
| `/planner` | Split a section into days | Print / share plan | page |
| `/plan` | When, how long, fitness, kit | Go to planner | page |
| `/stay`, `/stay/:id` | Beds, dated | Phone / book | index + 7 large places |
| `/transport` | Get to the start, home from the end | – | page |
| `/water` | Every water point, dated; resupply | – | page |
| `/safety` | Hazards with what to do | – | page |
| `/conditions` | What we know now; weather links; reports | Report | page |
| `/navigation` | Maps, waymarks, *and what to do if you lose them* | – | **merged** two pages |
| `/report` | Keep the site true | Send | page |
| `/conduct` | Gates, dogs, fires; protected areas | – | page |
| `/journal`, `/journal/:slug` | Association news | – | 5 posts |
| `/association` | Who, money, volunteer, donate, newsletter | Volunteer / donate | **merged** three into one page with anchors |
| `/faq`, `/search`, `/accessibility`, 404 | | | pages |

Cuts and merges: "the waymarking" folded into **maps and navigation** (the same
reader, the same moment). "Weather and conditions" are one page: weather is a
link out (see 7.9), conditions are ours. "Volunteering" and "donate" are
sections of the association page: each is three sentences, not a page.

## One page or twenty?
*For one long page:* the through-walker wants everything offline-able in one
place; one URL to save. *For twenty:* people bookmark tomorrow's stage, print
one, send one to a friend; a share card can show *that* stage; each loads only
its own geometry (~2 KB instead of 40); and previous/next is the natural way
the walk is read. **Decision: twenty pages**, plus the planner's printable
itinerary as the "everything in one place" view for a chosen section.

## 1.3 The stage-page order (first screen on a phone)
1. Stage number and *from → to* (orientation).
2. **Live notices for this stage** (winter conditions, a bridge we know nothing
   about). Anything that might stop you walking comes before anything else.
3. Seasonal hazards that apply *this month*, one line each.
4. **The numbers**: distance; up/down; walking time (method named); grade and
   surface; water count and *longest stretch without water*; exits (km); beds at
   the end (with freshness applied – a stale bed is flagged, an unknown one is
   not presented as a bed).
5. Previous / next.
6. Map + elevation profile (linked).
7. The route in words (generated).
8. What the walking is like (prose).
9. Water, exits, where to sleep, hazards – each dated.

Defence: the decision "do I walk tomorrow, and with how much water" is made
from 2–4. The map is for understanding and comes after the decision data;
the prose is for the evening and comes after that.

## 1.4 URLs
`/stages/7` is canonical: unambiguous, sortable, short to type on a phone.
Slugs (`/stages/vegaredonda-collada-fonte`) redirect to the number, and old
slugs live in `src/data/content/redirects.js`. **If the route is rerouted and
stage 7 changes**, the number stays (it is a position in the sequence); its
slug changes and the old slug is added to the redirect map; the journal
explains the change. If a stage is *added*, numbers shift — the one case where
we would add a one-season notice on the affected stage pages.

## 1.5 Navigation
Header: Stages, Conditions (with a count of live notices), Planner, Search, Menu.
On a phone, Stages and Conditions stay visible. Previous/next stage at the top
and bottom of every stage page, 64 px tall.

## 1.6 The freshness rule (implemented in `src/lib/freshness.js`)
Every practical fact (water, beds, buses, trains) carries `verified` (date) and
`by` (who). Shown as a small stamp: "✓ checked 12 Jun 2026, volunteer".
- **≤ 12 months:** shown normally with the stamp.
- **12–24 months:** shown, with an amber "not checked since …: may have changed".
- **> 24 months:** *the fact is withheld*. In its place: "We have no recent
  information: ask in <place>." A blank with a direction is safer than a
  confident sentence that may be two summers out of date.
Notices on /conditions are dated and attributed; one notice type is explicitly
**"We do not know"** (the Les Bories footbridge).

## 1.7 Search
What people type is a half-remembered place name ("branaveja", "penajuntas").
The index holds every stage end, named point, water source, bed, hazard and
main page. Names are folded (case, accents, ñ→n); scoring is exact → prefix →
word prefix → substring → **trigram similarity** for misspellings
(`src/lib/search.js`). No server.

## 1.8 Ten-second prediction
"A website for a long-distance walk in the mountains; it wants me to look at a
stage or plan my days." Risk: without a photograph some may read it as a
government/info site. Not tested with people yet (see README).
