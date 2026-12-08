import { Link } from 'react-router-dom';
import Page, { Sec } from '../components/Page.jsx';
import { stages } from '../data/content/index.js';
import { route } from '../data/generated/route.js';
import { ends } from '../data/places.js';
import { Fact } from '../components/Fact.jsx';
import { longestDry } from '../geo/describe.js';

export default function Water() {
  return (
    <Page title="Water and food" lede="Every water point on the route, by stage, with when it was last checked. Treat or filter all stream water: cattle and sheep graze above almost every source.">
      <Sec id="resupply" title="Shops and cash">
        <p>Food shops: Valdeorna, Santolaya, Pandiello, Rubiales (mornings, closed Mondays), Viadangos, Ribadosa, Pontigo, Arenalba, Porto Llanavar. Cash machines: Valdeorna, Pandiello, Ribadosa, Arenalba, Porto Llanavar.</p>
        <p>The long gaps: Rubiales to Viadangos (stages 9 to 13, five days, huts sell meals in summer only) and Pontigo to Arenalba (stages 17 and 18).</p>
      </Sec>
      {stages.map((c) => {
        const s = route.stages[c.n - 1];
        const dry = longestDry(c, s.distance);
        return (
          <Sec key={c.n} id={`stage-${c.n}`} title={`Stage ${c.n}: ${ends[c.n - 1].name} to ${ends[c.n].name}`}>
            <p className="num">Longest stretch without water: <b>{dry.km.toFixed(1)} km</b> (km {dry.from.toFixed(1)} to {dry.to.toFixed(1)}).</p>
            <ul className="itemlist">
              {c.water.map(([k, name, kind, note, verified, by]) => (
                <li key={name}><span className="at num">{k === 'end' ? 'end' : `km ${k}`}</span>
                  <div><b>{name}</b> ({kind}). <Fact verified={verified} by={by} ask={ends[k === 'end' ? c.n : c.n - 1].name}>{note}</Fact></div></li>
              ))}
            </ul>
            <p><Link to={`/stages/${c.n}`}>Stage {c.n}</Link></p>
          </Sec>
        );
      })}
    </Page>
  );
}
