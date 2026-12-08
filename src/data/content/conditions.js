// Current notices: what the association knows now, dated. `unknown` marks
// something we explicitly do not know.
export const notices = [
  { id: 'winter-2026', date: '2026-11-20', by: 'association', stages: [9,10,11,12], level: 'warning',
    title: 'Winter conditions on the high section',
    text: 'Snow above 1,600 m since 14 November. The huts are unstaffed until June; winter rooms are open. Stages 9 to 12 are a winter route until spring. Without ice axe and crampons, take the bus from Rubiales to Viadangos.' },
  { id: 'bories-bridge', date: '2026-10-22', by: 'association', stages: [15], level: 'unknown',
    title: 'Footbridge at Les Bories: no recent report',
    text: 'The storm of 19 October damaged bridges in the Nora valley. We have no report of the footbridge at km 16.9 since then. It may be closed. Ask at the Hotel Ribadosa before you set out, and if you cross it, please tell us.' },
  { id: 'fonte-spring', date: '2026-08-02', by: 'walker report', stages: [7], level: 'info',
    title: 'Fuente Fonte: unreliable',
    text: 'The spring at km 12.7 on stage 7 was dry in late summer 2025 and we have no report this year. Carry enough water from the Lago Ercoba outflow.' },
];

// Problem reports from walkers, after a volunteer has checked them.
export const reports = [
  { date: '2026-11-28', stage: 13, km: 3.1, by: 'walker', status: 'fixed',
    text: 'Fallen beech across the path. Cleared by volunteers on 2 December.' },
  { date: '2026-11-09', stage: 4, km: 12.4, by: 'walker', status: 'open',
    text: 'Waymark post missing at the field gate. Go through the gate and follow the wall uphill.' },
  { date: '2026-10-30', stage: 18, km: 9.1, by: 'walker', status: 'fixed',
    text: 'Signpost at the Collado Pienzu turned by the wind. Reset.' },
  { date: '2026-10-15', stage: 2, km: 9.4, by: 'walker', status: 'open',
    text: 'Concrete footbridge over the Orna has a loose handrail. Safe to cross; repair planned.' },
];
