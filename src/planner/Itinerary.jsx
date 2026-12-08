import { Link } from 'react-router-dom';
import { kmNum, num, hours } from '../lib/format.js';

const kmIn = (c, from, to) => c >= from - 1 && c <= to + 1;

export default function Itinerary({ result, sec, startName, endName, pace }) {
  return (
    <ol className="itinerary">
      {result.days.map((d, i) => {
        const from = i === 0 ? startName : result.days[i - 1].sleep.name;
        const to = d.sleep ? d.sleep.name : endName;
        const water = sec.water.filter((w) => kmIn(w.c, d.from, d.to) && w.c > d.from + 50);
        const exits = sec.exits.filter((x) => kmIn(x.c, d.from, d.to));
        return (
          <li key={d.day} className="day">
            <h3><span className="day-n">Day {d.day}</span> {from} → {to}</h3>
            <p className="num day-figs"><b>{kmNum(d.distance)} km</b> · ↑ {num(d.ascent)} m · <b>{hours(d.hours)}</b> walking
              <small className="workings"> ({kmNum(d.distance)} ÷ {pace.kmh} + {num(d.ascent)} ÷ {num(pace.mph)})</small></p>
            {d.sleep && <p>Sleep: <Link to={d.sleep.large ? `/stay/${d.sleep.id}` : `/stay#${d.sleep.id}`}>{d.sleep.name}</Link>, {d.sleep.kind}, booking {d.sleep.booking === 'no' ? 'not needed' : d.sleep.booking}{d.sleep.meals ? `; ${d.sleep.meals.toLowerCase()}` : ''}.</p>}
            <p>Water: {water.length ? water.map((w) => `${w.name} (stage ${w.stage}, ${w.km === 'end' ? 'end' : `km ${w.km}`})`).join('; ') : 'none on the way. Carry it all.'}</p>
            {exits.length > 0 && <p>Exits: {exits.map((x) => `stage ${x.stage} km ${x.km}`).join('; ')}.</p>}
          </li>
        );
      })}
    </ol>
  );
}
