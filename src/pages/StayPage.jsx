import { useParams, Link } from 'react-router-dom';
import Page, { Sec } from '../components/Page.jsx';
import { stays } from '../data/content/stays.js';
import { Fact } from '../components/Fact.jsx';
import NotFound from './NotFound.jsx';

export default function StayPage() {
  const { id } = useParams();
  const s = stays.find((x) => x.id === id);
  if (!s) return <NotFound />;
  return (
    <Page title={s.name} lede={`${s.kind[0].toUpperCase() + s.kind.slice(1)} in ${s.place}, ${s.at === 'end' ? 'at the end of' : `km ${s.km} of`} stage ${s.stage}.`}>
      <dl className="facts">
        <div><dt>Price</dt><dd className="num">{s.price ? `about €${s.price} per person` : 'free'}</dd></div>
        <div><dt>Booking</dt><dd>{s.booking === 'no' ? 'not needed' : s.booking}</dd></div>
        <div><dt>Food</dt><dd>{s.meals}</dd></div>
        <div><dt>Drying room</dt><dd>{s.drying ? 'yes' : 'no'}</dd></div>
        <div><dt>Camping</dt><dd>{s.camping ? 'yes' : 'no'}</dd></div>
        <div><dt>Phone</dt><dd>{s.phone ? <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a> : 'none'}</dd></div>
      </dl>
      <Sec id="check" title="Last checked">
        <p><Fact verified={s.verified} by={s.by} ask={s.place}>Details above as confirmed.</Fact></p>
        {s.season && <p>{s.season}</p>}
        {s.note && <p>{s.note}</p>}
      </Sec>
      <p><Link to={`/stages/${s.stage}`}>Stage {s.stage}</Link> · <Link to="/stay">All places to sleep</Link></p>
    </Page>
  );
}
