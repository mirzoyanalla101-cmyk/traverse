import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';

const QA = [
  ['Can I walk it in the other direction?', 'Yes. The waymarks are painted both ways. Stage pages are written west to east; the climbs and descents swap over.'],
  ['Do I need to book?', 'The huts, yes, always. Village rooms in July and August, yes. Hostels and campsites usually not. Each place says.'],
  ['Is there phone signal?', 'In the villages, mostly. On stages 6, 7 and 9 to 12, mostly not. Do not rely on it.'],
  ['Can I do it in winter?', 'The lower stages, yes. The high section (9 to 12) is a winter mountaineering route from November to May. Take the bus from Rubiales to Viadangos.'],
  ['Is there luggage transfer?', 'Not along the whole trail. Taxis in each area will carry bags between villages with road access; not to the huts.'],
  ['Can I bring my dog?', 'Yes, on a lead from May to October. Not in the huts. Guardian dogs on the pastures do not welcome other dogs.'],
  ['Why is the time on the stage page shorter than it took me?', 'It is walking time with no stops, by Naismith’s rule. Add a quarter for breaks, more with a heavy pack.'],
  ['Where can I get a GPX file?', 'Not yet. It is on our list. Each stage page has the route in words, which you can print.'],
  ['How old is the information here?', 'Each fact shows the date it was last checked. After a year it is marked; after two years we stop showing it and say we do not know.'],
];

export default function Faq() {
  return (
    <Page title="Questions" lede="The questions walkers ask us most.">
      <dl className="faq">{QA.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
      <p>Not here? <Link to="/search">Search</Link> or write to <a href="mailto:info@cordalway.example">info@cordalway.example</a>.</p>
    </Page>
  );
}
