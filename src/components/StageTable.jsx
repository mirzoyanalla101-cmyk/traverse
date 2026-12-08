import { Link } from 'react-router-dom';
import { route } from '../data/generated/route.js';
import { ends } from '../data/places.js';
import { stages } from '../data/content/index.js';
import { stays } from '../data/content/stays.js';
import { kmNum, num, hours, DIFFICULTY } from '../lib/format.js';
import { walkingHours } from '../planner/time.js';

export default function StageTable({ from = 1, to = 20, caption = 'The twenty stages' }) {
  const rows = route.stages.slice(from - 1, to);
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table className="stage-table num">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Stage</th><th scope="col" className="r">km</th><th scope="col" className="r">Up&nbsp;m</th><th scope="col" className="r">Down&nbsp;m</th><th scope="col" className="r">Time</th><th scope="col">Grade</th><th scope="col">Beds at end</th></tr></thead>
        <tbody>
          {rows.map((s) => {
            const c = stages[s.n - 1];
            const beds = stays.filter((x) => x.stage === s.n && x.at === 'end').length;
            return (
              <tr key={s.n}>
                <th scope="row"><Link to={`/stages/${s.n}`}><span className="sn">{s.n}</span> {ends[s.n - 1].name} – {ends[s.n].name}</Link></th>
                <td className="r">{kmNum(s.distance)}</td>
                <td className="r">{num(s.ascent)}</td>
                <td className="r">{num(s.descent)}</td>
                <td className="r">{hours(walkingHours(s.distance, s.ascent))}</td>
                <td><span className={`grade grade-${c.difficulty}`}>{DIFFICULTY[c.difficulty]}</span></td>
                <td>{beds ? beds : <span className="none">None</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
