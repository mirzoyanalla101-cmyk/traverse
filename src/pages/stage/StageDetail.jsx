import { Link } from 'react-router-dom';
import { stages } from '../../data/content/index.js';
import { ends } from '../../data/places.js';
import { hazards } from '../../data/content/hazards.js';
import { Fact } from '../../components/Fact.jsx';

const kmLabel = (k) => (k === 'end' ? 'end' : k === 0 ? 'start' : `km ${k}`);

export default function StageDetail({ n, stays }) {
  const c = stages[n - 1];
  const hz = hazards.filter((h) => h.stages.includes(n));
  return (
    <>
      <section id="water" className="sec" aria-labelledby="water-h">
        <h2 id="water-h">Water</h2>
        <ul className="itemlist">
          {c.water.map(([k, name, kind, note, verified, by]) => (
            <li key={name}><span className="at num">{kmLabel(k)}</span>
              <div><b>{name}</b> <span className="muted">({kind})</span><br />
                <Fact verified={verified} by={by} ask={ends[k === 'end' ? n : n - 1].name}>{note}</Fact></div></li>
          ))}
        </ul>
      </section>
      <section id="exits" className="sec" aria-labelledby="exits-h">
        <h2 id="exits-h">If the weather turns: exits</h2>
        {c.exits.length ? <ul className="itemlist">{c.exits.map(([k, t]) => <li key={k}><span className="at num">{kmLabel(k)}</span><div>{t}</div></li>)}</ul> : <p>No exits. Continue or turn back.</p>}
      </section>
      <section id="sleep" className="sec" aria-labelledby="sleep-h">
        <h2 id="sleep-h">Where to sleep</h2>
        {stays.length ? (
          <ul className="itemlist">
            {stays.map((s) => (
              <li key={s.id}><span className="at num">{s.at === 'end' ? 'end' : kmLabel(s.km)}</span>
                <div><Link to={s.large ? `/stay/${s.id}` : `/stay#${s.id}`}><b>{s.name}</b></Link> · {s.kind} · {s.price ? `about €${s.price}` : 'free'} · booking {s.booking === 'no' ? 'not needed' : s.booking}<br />
                  <Fact verified={s.verified} by={s.by} ask={s.place}>{s.meals}{s.season ? `. ${s.season}` : ''}</Fact></div></li>
            ))}
          </ul>
        ) : <p>Nowhere to sleep on this stage. See the stages either side, or <Link to="/transport">transport</Link>.</p>}
      </section>
      {hz.length > 0 && (
        <section className="sec" aria-labelledby="hz-h">
          <h2 id="hz-h">Hazards on this stage</h2>
          <ul>{hz.map((h) => <li key={h.id}><Link to={`/safety#${h.id}`}>{h.title}</Link>: {h.short}</li>)}</ul>
        </section>
      )}
    </>
  );
}
