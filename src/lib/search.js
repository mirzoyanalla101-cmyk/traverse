// Search for half-remembered place names. "branavieja", "penajuntas",
// "rio nora", "cordal hut" should all find the right thing. Names are
// folded (lower case, no accents, ñ -> n), then scored by prefix and
// substring matches first, and by trigram similarity for misspellings.
import { ends, villages, peaks } from '../data/places.js';
import { stages } from '../data/content/index.js';
import { stays } from '../data/content/stays.js';
import { hazards } from '../data/content/hazards.js';

export const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

function grams(s) {
  const t = `  ${s} `;
  const g = new Set();
  for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
  return g;
}
function similarity(a, b) {
  const A = grams(a), B = grams(b);
  let common = 0;
  for (const g of A) if (B.has(g)) common++;
  return (2 * common) / (A.size + B.size);
}

let index = null;
function build() {
  const out = [];
  const add = (name, kind, href, detail) => out.push({ name, kind, href, detail, key: fold(name) });
  ends.forEach((e, i) => add(e.name, 'Stage end', `/stages/${Math.max(1, i)}`, i === 0 ? 'Start of stage 1' : `End of stage ${i}${i < 20 ? `, start of stage ${i + 1}` : ''}`));
  stages.forEach((s) => {
    add(`Stage ${s.n}`, 'Stage', `/stages/${s.n}`, `${ends[s.n - 1].name} to ${ends[s.n].name}`);
    s.points.forEach(([km, name, kind]) => add(name, kind, `/stages/${s.n}`, `Stage ${s.n}, km ${km}`));
    s.water.forEach(([km, name]) => add(name, 'Water', `/stages/${s.n}#water`, `Stage ${s.n}, ${km === 'end' ? 'end' : `km ${km}`}`));
  });
  villages.forEach((v) => add(v.name, 'Village', '/trail', 'Off the route'));
  peaks.forEach((p) => add(p.name, 'Summit', '/trail', 'On the map'));
  stays.forEach((s) => add(s.name, 'Sleep', s.large ? `/stay/${s.id}` : `/stay#${s.id}`, `${s.place}, stage ${s.stage}`));
  hazards.forEach((h) => add(h.title, 'Hazard', `/safety#${h.id}`, h.short));
  [['Planner', '/planner'], ['Transport', '/transport'], ['Conditions', '/conditions'], ['Report a problem', '/report'], ['Water and food', '/water'], ['Code of conduct', '/conduct'], ['Maps and waymarks', '/navigation'], ['Donate', '/association#donate'], ['Volunteer', '/association#volunteer']]
    .forEach(([n, h]) => add(n, 'Page', h, ''));
  return out;
}

export function search(q, limit = 12) {
  index ??= build();
  const f = fold(q);
  if (!f) return [];
  const scored = [];
  for (const it of index) {
    let score = 0;
    if (it.key === f) score = 3;
    else if (it.key.startsWith(f)) score = 2.5;
    else if (it.key.split(' ').some((w) => w.startsWith(f))) score = 2.2;
    else if (it.key.includes(f)) score = 2;
    else {
      // compare against the whole name and each word, keep the best
      const sims = [similarity(f, it.key), ...it.key.split(' ').filter((w) => w.length > 3).map((w) => similarity(f, w))];
      score = Math.max(...sims);
      if (score < 0.42) continue;
    }
    scored.push({ ...it, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.name.length - b.name.length).slice(0, limit);
}
