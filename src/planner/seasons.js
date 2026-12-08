// Season warnings for a plan: one line per thing that applies to THIS
// section in THIS month, each linking to the full note. Nothing else.
import { hazards } from '../data/content/hazards.js';
import { monthName } from '../lib/format.js';

export function seasonNotes(sec, month) {
  const out = [];
  for (const h of hazards) {
    if (!h.months.includes(month) || !h.stages.some((n) => n >= sec.from && n <= sec.to)) continue;
    if (h.id === 'dogs' || h.id === 'cliff') continue; // year-round common sense, on the stage pages
    out.push({ href: `/safety#${h.id}`, text: `${h.title}: ${h.short}` });
  }
  const huts = sec.beds.filter((b) => b.kind === 'hut' && b.season);
  const staffed = month === 7 || month === 8; // every hut is staffed only in July and August
  if (huts.length && !staffed) {
    out.push({ href: '/stay', text: `In ${monthName(month)} some huts on this section are unstaffed or only partly open: ${huts.map((h) => h.name).join(', ')}. Check each one's dates.` });
  }
  return out;
}
