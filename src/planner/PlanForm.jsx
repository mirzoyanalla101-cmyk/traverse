import { ends } from '../data/places.js';
import { monthName } from '../lib/format.js';

const N = Array.from({ length: 20 }, (_, i) => i + 1);

export default function PlanForm({ plan, update, reset }) {
  const num = (k) => (e) => update({ [k]: Number(e.target.value) });
  return (
    <form className="plan-form no-print" onSubmit={(e) => e.preventDefault()} aria-label="Your plan">
      <div className="field">
        <label htmlFor="pf-from">Start of stage</label>
        <select id="pf-from" value={plan.from} onChange={num('from')}>
          {N.map((n) => <option key={n} value={n}>{n}: {ends[n - 1].name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="pf-to">End of stage</label>
        <select id="pf-to" value={plan.to} onChange={num('to')}>
          {N.map((n) => <option key={n} value={n} disabled={n < plan.from}>{n}: {ends[n].name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="pf-days">Days</label>
        <div className="stepper">
          <button type="button" aria-label="One day fewer" onClick={() => update({ days: plan.days - 1 })}>−</button>
          <input id="pf-days" type="number" inputMode="numeric" min="1" max="40" value={plan.days} onChange={num('days')} />
          <button type="button" aria-label="One day more" onClick={() => update({ days: plan.days + 1 })}>+</button>
        </div>
      </div>
      <div className="field">
        <label htmlFor="pf-month">Month</label>
        <select id="pf-month" value={plan.month} onChange={num('month')}>
          {N.slice(0, 12).map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
        </select>
      </div>
      <fieldset className="field pace">
        <legend>Your pace</legend>
        <label htmlFor="pf-kmh">km per hour on the flat</label>
        <input id="pf-kmh" type="number" step="0.5" min="2" max="7" value={plan.kmh} onChange={num('kmh')} />
        <label htmlFor="pf-mph">metres of ascent per hour</label>
        <input id="pf-mph" type="number" step="50" min="200" max="900" value={plan.mph} onChange={num('mph')} />
      </fieldset>
      <label className="check"><input type="checkbox" checked={plan.tent} onChange={(e) => update({ tent: e.target.checked })} /> I am carrying a tent (campsites count as stops)</label>
      <button type="button" className="btn btn-quiet" onClick={reset}>Start again</button>
    </form>
  );
}
