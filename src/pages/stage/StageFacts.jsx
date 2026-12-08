// The first screenful of a stage page: the numbers that decide whether
// someone walks tomorrow. Read in a hurry, in bad light, by someone tired.
import { route } from '../../data/generated/route.js';
import { stages } from '../../data/content/index.js';
import { stays } from '../../data/content/stays.js';
import { kmNum, num, hours, DIFFICULTY } from '../../lib/format.js';
import { walkingHours } from '../../planner/time.js';
import { longestDry } from '../../geo/describe.js';
import { freshness } from '../../lib/freshness.js';
import { date } from '../../lib/format.js';

// a bed we have not heard about for two years is not listed as a bed
function bed(b) {
  const f = freshness(b.verified);
  if (f === 'fresh') return b.name;
  if (f === 'stale') return `${b.name} (not checked since ${date(b.verified)})`;
  return `${b.name}: no report since ${date(b.verified)}, may be closed; ask in ${b.place}`;
}

export default function StageFacts({ n }) {
  const s = route.stages[n - 1], c = stages[n - 1];
  const dry = longestDry(c, s.distance);
  const beds = stays.filter((x) => x.stage === n && x.at === 'end');
  const surfaces = [...new Set(c.surface.map((x) => x[1]))].join(', ');
  return (
    <dl className="facts num">
      <div><dt>Distance</dt><dd><b>{kmNum(s.distance)}</b> km</dd></div>
      <div><dt>Up / down</dt><dd><b>↑{num(s.ascent)}</b> <b>↓{num(s.descent)}</b> <small>metres</small></dd></div>
      <div><dt>Walking time</dt><dd><b>{hours(walkingHours(s.distance, s.ascent))}</b> <small>no stops, Naismith</small></dd></div>
      <div><dt>Grade</dt><dd><b className={`grade grade-${c.difficulty}`}>{DIFFICULTY[c.difficulty]}</b> <small>{surfaces}</small></dd></div>
      <div><dt><a href="#water">Water</a></dt><dd><b>{c.water.length}</b> sources <small>longest without: {dry.km.toFixed(1)} km</small></dd></div>
      <div><dt><a href="#exits">Exits</a></dt><dd>{c.exits.length ? <><b>{c.exits.length}</b> <small>at km {c.exits.map((x) => x[0]).join(', ')}</small></> : <b>None</b>}</dd></div>
      <div className="wide"><dt>Beds at the end</dt><dd>{beds.length ? beds.map(bed).join('; ') : <b>None. Read “Where to sleep” below.</b>}</dd></div>
      <div className="wide"><dt>Height</dt><dd>{num(s.startEle)} m at the start, {num(s.maxEle)} m highest, {num(s.endEle)} m at the end</dd></div>
    </dl>
  );
}
