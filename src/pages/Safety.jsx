import Page from '../components/Page.jsx';
import { hazards } from '../data/content/hazards.js';
import { Link } from 'react-router-dom';
import { monthName } from '../lib/format.js';

const when = (months) => (months.length === 12 ? 'All year' : `${monthName(months[0])} to ${monthName(months[months.length - 1])}`);

export default function Safety() {
  return (
    <Page title="Hazards" lede="What can go wrong on this trail, when, and what to do about it. Read these before you set out, not when you arrive. For what is happening this week, see conditions.">
      <p><Link to="/conditions">Current conditions and notices</Link> · Emergency: <a href="tel:112">112</a> (works with any network, and by text message if you have registered).</p>
      {hazards.map((h) => (
        <section key={h.id} id={h.id} className={`sec hazard ${h.id === 'river' ? 'hazard-key' : ''}`} aria-labelledby={`${h.id}-h`}>
          <h2 id={`${h.id}-h`}>{h.title}</h2>
          <p className="hazard-short"><b>{h.short}</b></p>
          <p className="muted">{when(h.months)} · stages {h.stages.join(', ')}</p>
          {h.body.map((p, i) => <p key={i}>{p}</p>)}
        </section>
      ))}
      <section className="sec" aria-labelledby="general-h">
        <h2 id="general-h">In any emergency</h2>
        <p>Call 112. Say which stage you are on and the last km marker or named place you passed: every stage page lists them. If you have no signal, the exits on each stage page lead to the nearest road. Leave your plan with someone at home: the planner link holds it in one line.</p>
      </section>
    </Page>
  );
}
