import Page, { Sec } from '../components/Page.jsx';
import { rail, buses, taxis } from '../data/content/transport.js';
import { Fact } from '../components/Fact.jsx';
import { Link } from 'react-router-dom';

export default function Transport() {
  return (
    <Page title="Getting there and back" lede="Both ends of the trail are on a railway. In between, buses are few and most do not run on Sundays or in August: check the time before you plan around one.">
      <Sec id="rail" title="The start and the end by train">
        {rail.map((r) => <p key={r.id}><b>{r.place}</b>: {r.line}. <Fact verified={r.verified} by={r.by} ask={r.place}>{r.freq}</Fact></p>)}
        <p>Porto Llanavar to Valdeorna by train takes about five hours with a change in Oviedo, if you left a car at the start.</p>
      </Sec>
      <Sec id="buses" title="Buses along the way">
        <ul className="itemlist">
          {buses.map((b) => <li key={b.place}><span className="at num">{b.stage}</span><div><b>{b.place}</b> to {b.to}. <Fact verified={b.verified} by={b.by} ask={b.place}>{b.freq}</Fact></div></li>)}
        </ul>
        <p>The number is the stage that ends there.</p>
      </Sec>
      <Sec id="taxis" title="Taxis">
        <ul>{taxis.map((t) => <li key={t.area}>{t.area}: based in {t.base}, <a href={`tel:${t.phone.replace(/\s/g, '')}`}>{t.phone}</a>. Ring the evening before for an early pick-up.</li>)}</ul>
      </Sec>
      <Sec id="early" title="If you finish a day early">
        <p>Do not walk on into the next stage late in the day unless you know there is a bed: on stages 11 and 12 there may not be one. From a bus village, go back to the last town with beds and return in the morning. Huts will usually find you floor space in bad weather; do not rely on it in August.</p>
        <p>The <Link to="/planner">planner</Link> shows which places on your section have beds.</p>
      </Sec>
    </Page>
  );
}
