import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useHead } from '../components/useHead.js';
import { usePlan } from '../planner/usePlan.js';
import { section } from '../planner/section.js';
import { splitDays } from '../planner/splitter.js';
import { seasonNotes } from '../planner/seasons.js';
import { walkingHours } from '../planner/time.js';
import Itinerary from '../planner/Itinerary.jsx';
import PlanForm from '../planner/PlanForm.jsx';
import { ends } from '../data/places.js';
import { kmNum, num, hours, monthName } from '../lib/format.js';

export default function Planner() {
  useHead('Planner', 'Choose a start and end stage and a number of days: totals, a day-by-day plan with beds and water, and what to know for the month you go.');
  const { plan, update, reset, code } = usePlan();
  const pace = { kmh: plan.kmh, mph: plan.mph };
  const sec = useMemo(() => section(plan.from, plan.to), [plan.from, plan.to]);
  const result = useMemo(() => splitDays(sec, plan.days, pace, { tent: plan.tent }), [sec, plan.days, plan.kmh, plan.mph, plan.tent]); // eslint-disable-line
  const season = seasonNotes(sec, plan.month);
  const total = walkingHours(sec.distance, sec.ascent, pace);
  const startName = ends[plan.from - 1].name, endName = ends[plan.to].name;
  const summary = `${startName} to ${endName}: ${kmNum(sec.distance)} km, ${num(sec.ascent)} m up, ${num(sec.descent)} m down, about ${hours(total)} of walking, in ${result.days.length} day${result.days.length > 1 ? 's' : ''}.`;
  const url = typeof location !== 'undefined' ? `${location.origin}/planner?p=${code}` : '';
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: 'Our Cordal Way plan', url }); else await navigator.clipboard.writeText(url); } catch { /* cancelled */ }
  };
  return (
    <>
      <header className="wrap page-head no-print">
        <h1>Planner</h1>
        <p className="lede">Choose where you start and finish and how many days you have. Everything below is worked out from the route data.</p>
      </header>
      <div className="wrap planner">
        <PlanForm plan={plan} update={update} reset={reset} />
        <section className="plan-out" aria-labelledby="plan-h">
          <h2 id="plan-h" className="print-title">Cordal Way: {startName} to {endName}</h2>
          <p className="plan-summary num" aria-live="polite" aria-atomic="true">{summary}</p>
          <dl className="facts num">
            <div><dt>Distance</dt><dd><b>{kmNum(sec.distance)}</b> km</dd></div>
            <div><dt>Ascent / descent</dt><dd><b>↑ {num(sec.ascent)}</b> <b>↓ {num(sec.descent)}</b> m</dd></div>
            <div><dt>Walking time</dt><dd><b>{hours(total)}</b> <small>plus stops</small></dd></div>
            <div><dt>Beds / water</dt><dd><b>{sec.beds.length}</b> places · <b>{sec.water.length}</b> water points</dd></div>
          </dl>
          <p className="method"><b>How the times are worked out.</b> Naismith's rule: one hour for every {plan.kmh} km, plus one hour for every {num(plan.mph)} m of ascent. It assumes a fit walker with a pack on good paths, and no stops; descent is free. Add a quarter for breaks, more for a heavy pack or bad weather. Change the rates in the form to match your own pace.</p>
          {(result.notes.length > 0 || season.length > 0) && (
            <div className="plan-notes" role="status">
              <h3>Things to know{season.length ? ` for ${monthName(plan.month)}` : ''}</h3>
              <ul>
                {result.notes.map((n, i) => <li key={'n' + i}>{n.text}</li>)}
                {season.map((s, i) => <li key={'s' + i}><Link to={s.href}>{s.text}</Link></li>)}
              </ul>
            </div>
          )}
          <h3 className="sr-only">Day by day</h3>
          <Itinerary result={result} sec={sec} startName={startName} endName={endName} pace={pace} />
          <div className="actions no-print">
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print this plan</button>
            <button type="button" className="btn" onClick={share}>Share the link</button>
          </div>
          <p className="print-only">Plan link: {url}. Times by Naismith's rule ({plan.kmh} km/h, {plan.mph} m/h of ascent), no stops. Check current conditions before you go: cordalway.example/conditions</p>
        </section>
      </div>
    </>
  );
}
