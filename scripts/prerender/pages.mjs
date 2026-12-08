// The static version of every page: the same data, plain HTML.
import { readFileSync } from 'node:fs';
import { route } from '../../src/data/generated/route.js';
import { stages } from '../../src/data/content/index.js';
import { ends } from '../../src/data/places.js';
import { stays } from '../../src/data/content/stays.js';
import { hazards } from '../../src/data/content/hazards.js';
import { notices, reports } from '../../src/data/content/conditions.js';
import { posts } from '../../src/data/content/journal.js';
import { makeTrack } from '../../src/geo/track.js';
import { describeStage, longestDry } from '../../src/geo/describe.js';
import { walkingHours } from '../../src/planner/time.js';
import { freshness } from '../../src/lib/freshness.js';
import { km, kmNum, m, num, hours, date, DIFFICULTY } from '../../src/lib/format.js';
import { stageLd, trailLd, orgLd, crumbs, articleLd } from './ld.mjs';

const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fact = (text, verified, by, ask) => {
  const f = freshness(verified);
  if (f === 'unknown') return `We have no recent information: ask in ${e(ask)}. (No report since ${date(verified)}.)`;
  return `${e(text)} <small>${f === 'fresh' ? 'checked' : 'NOT checked since'} ${date(verified)}${by ? `, ${e(by)}` : ''}</small>`;
};
const table = () => `<table><caption>The twenty stages</caption><thead><tr><th>Stage</th><th>km</th><th>Up m</th><th>Down m</th><th>Time</th><th>Grade</th></tr></thead><tbody>${route.stages.map((s) => `<tr><th><a href="/stages/${s.n}">${s.n} ${e(ends[s.n - 1].name)} – ${e(ends[s.n].name)}</a></th><td>${kmNum(s.distance)}</td><td>${num(s.ascent)}</td><td>${num(s.descent)}</td><td>${hours(walkingHours(s.distance, s.ascent))}</td><td>${DIFFICULTY[stages[s.n - 1].difficulty]}</td></tr>`).join('')}</tbody></table>`;
const simple = (path, title, description, body = '') => ({ path, title, description, body: `<h1>${e(title)}</h1><p>${e(description)}</p>${body}`, jsonld: [crumbs([[title, path]])] });

function stagePage(n) {
  const s = route.stages[n - 1], c = stages[n - 1];
  const from = ends[n - 1].name, to = ends[n].name;
  const raw = JSON.parse(readFileSync(`public/route/stage-${String(n).padStart(2, '0')}.json`, 'utf8'));
  const words = describeStage(makeTrack(raw.l0), c, from, to);
  const dry = longestDry(c, s.distance);
  const live = notices.filter((x) => x.stages.includes(n));
  const body = `<p>Stage ${n} of 20</p><h1>${e(from)} to ${e(to)}</h1>
${live.map((x) => `<p><strong>${e(x.title)}</strong> (${date(x.date)}): ${e(x.text)}</p>`).join('')}
<dl><dt>Distance</dt><dd>${km(s.distance)}</dd><dt>Ascent / descent</dt><dd>${m(s.ascent)} / ${m(s.descent)}</dd><dt>Walking time</dt><dd>${hours(walkingHours(s.distance, s.ascent))} (Naismith, no stops)</dd><dt>Grade</dt><dd>${DIFFICULTY[c.difficulty]}</dd><dt>Water</dt><dd>${c.water.length} sources; longest without ${dry.km.toFixed(1)} km</dd><dt>Exits</dt><dd>${c.exits.length ? c.exits.map((x) => `km ${x[0]}`).join(', ') : 'none'}</dd></dl>
<p>${n > 1 ? `<a href="/stages/${n - 1}" rel="prev">Stage ${n - 1}</a>` : ''} ${n < 20 ? `<a href="/stages/${n + 1}" rel="next">Stage ${n + 1}</a>` : ''}</p>
<h2>The route in words</h2><ol>${words.map((w) => `<li>${e(w.text)}</li>`).join('')}</ol>
<h2>What the walking is like</h2><p>${e(c.text)}</p>
<h2 id="water">Water</h2><ul>${c.water.map(([k, name, kind, note, v, by]) => `<li>${k === 'end' ? 'End' : `km ${k}`}: ${e(name)} (${kind}). ${fact(note, v, by, ends[k === 'end' ? n : n - 1].name)}</li>`).join('')}</ul>
<h2 id="exits">Exits</h2><ul>${c.exits.map(([k, t]) => `<li>km ${k}: ${e(t)}</li>`).join('') || '<li>None.</li>'}</ul>
<h2 id="sleep">Where to sleep</h2><ul>${stays.filter((x) => x.stage === n).map((x) => `<li>${e(x.name)} (${x.kind}, ${x.at === 'end' ? 'end' : `km ${x.km}`}): ${fact(x.meals, x.verified, x.by, x.place)}</li>`).join('') || '<li>None on this stage.</li>'}</ul>`;
  return { path: `/stages/${n}`, title: `Stage ${n}: ${from} to ${to}`, type: 'article', image: `stage-${String(n).padStart(2, '0')}.png`,
    description: `${km(s.distance)}, ${m(s.ascent)} up, ${m(s.descent)} down, about ${hours(walkingHours(s.distance, s.ascent))} walking. Water, exits, beds and conditions for stage ${n} of the Cordal Way.`,
    body, jsonld: [stageLd(n), crumbs([['Stages', '/stages'], [`Stage ${n}`, `/stages/${n}`]])] };
}

export function pages() {
  const t = route.total;
  return [
    { path: '/', title: null, description: `The Cordal Way: ${num(t.distance / 1000)} km in twenty stages across the Cordal, from the station at Valdeorna to the harbour at Porto Llanavar.`,
      body: `<h1>The Cordal Way crosses the mountains in twenty stages, from a railway station to a harbour wall.</h1><p>${km(t.distance)}, ${m(t.ascent)} of ascent, mid-June to mid-October.</p><p><a href="/stages">Find a stage</a> · <a href="/planner">Plan your days</a></p><h2>On the trail now</h2>${notices.map((x) => `<p><strong>${e(x.title)}</strong> (${date(x.date)})</p>`).join('')}`,
      jsonld: [orgLd(), trailLd()] },
    { path: '/trail', title: 'The trail', description: `The whole Cordal Way: ${km(t.distance)}, ${m(t.ascent)} of ascent, twenty stages.`, body: `<h1>The trail</h1>${table()}`, jsonld: [trailLd(), crumbs([['The trail', '/trail']])] },
    { path: '/stages', title: 'Stages', description: 'All twenty stages with distance, ascent, descent, walking time and grade.', body: `<h1>Stages</h1>${table()}`, jsonld: [crumbs([['Stages', '/stages']])] },
    ...route.stages.map((s) => stagePage(s.n)),
    simple('/safety', 'Hazards', 'What can go wrong on this trail, when, and what to do about it.', hazards.map((h) => `<h2 id="${h.id}">${e(h.title)}</h2><p><strong>${e(h.short)}</strong></p>${h.body.map((p) => `<p>${e(p)}</p>`).join('')}`).join('')),
    simple('/conditions', 'Conditions now', 'What the association knows about the trail this week, dated.', notices.map((x) => `<h2>${e(x.title)}</h2><p>${date(x.date)}: ${e(x.text)}</p>`).join('') + `<h2>Recent reports</h2><ul>${reports.map((r) => `<li>${date(r.date)}, stage ${r.stage} km ${r.km}: ${e(r.text)}</li>`).join('')}</ul>`),
    simple('/stay', 'Where to sleep', `${stays.length} places along the route, each with the date it was last checked.`, `<ul>${stays.map((x) => `<li id="${x.id}"><strong>${e(x.name)}</strong>, ${e(x.place)}, stage ${x.stage}: ${x.kind}, booking ${x.booking}. ${fact(x.meals, x.verified, x.by, x.place)}</li>`).join('')}</ul>`),
    ...stays.filter((x) => x.large).map((x) => simple(`/stay/${x.id}`, x.name, `${x.kind} in ${x.place}, stage ${x.stage}.`, `<p>${fact(`${x.meals}. Booking ${x.booking}.`, x.verified, x.by, x.place)}</p>`)),
    simple('/planner', 'Planner', 'Choose a start and end stage and a number of days: a day-by-day plan with beds and water. Needs JavaScript; the stage table below has the same figures.', table()),
    simple('/plan', 'Plan your walk', 'When to go, how long it takes, how fit you need to be and what to carry.'),
    simple('/transport', 'Getting there and back', 'Both ends of the trail are on a railway. Buses in between are few.'),
    simple('/water', 'Water and food', 'Every water point on the route, by stage, with when it was last checked.'),
    simple('/navigation', 'Maps and waymarks', 'Red and white waymarks in both directions, and what to do if you lose them.'),
    simple('/report', 'Report a problem', 'Tell the association about a missing waymark, a dry spring or a closed bed.'),
    simple('/conduct', 'Code of conduct', 'Gates, dogs, fires, camping and the protected areas.'),
    simple('/association', 'The association', 'The volunteers who waymark and check the trail, and how to help.', '', ),
    simple('/faq', 'Questions', 'The questions walkers ask most.'),
    simple('/accessibility', 'Accessibility', 'What works without the map, and what the map cannot do.'),
    simple('/search', 'Search', 'Search for a place, even half-remembered.'),
    simple('/journal', 'Journal', 'News from the association.', `<ul>${posts.map((p) => `<li><a href="/journal/${p.slug}">${e(p.title)}</a> (${date(p.date)})</li>`).join('')}</ul>`),
    ...posts.map((p) => ({ ...simple(`/journal/${p.slug}`, p.title, p.body[0].slice(0, 155), p.body.map((b) => `<p>${e(b)}</p>`).join('')), type: 'article', jsonld: [articleLd(p), crumbs([['Journal', '/journal'], [p.title, `/journal/${p.slug}`]])] })),
    simple('/404', 'Page not found', 'There is no page at this address.'),
  ];
}
