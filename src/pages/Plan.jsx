import { Link } from 'react-router-dom';
import Page, { Sec } from '../components/Page.jsx';
import { route } from '../data/generated/route.js';
import { num, kmNum } from '../lib/format.js';

export default function Plan() {
  const t = route.total;
  return (
    <Page title="Plan your walk" lede="When to go, how long it takes, how fit you need to be and what to carry. For the day-by-day arithmetic, use the planner.">
      <Sec id="when" title="When to go">
        <p>Mid-June to mid-October for the whole trail. The high section (stages 9 to 12) holds snow until late May in most years and the huts are staffed only in July and August (Vegaredonda and Peñaxuntas from 15 June to 30 September).</p>
        <p>July and August are the busiest months: book huts and village rooms a week ahead. September is quieter and usually settled, with shorter days. The lower stages (1 to 8 and 13 to 20) can be walked from April to November.</p>
      </Sec>
      <Sec id="how-long" title="How long">
        <p>{num(t.distance / 1000)} km and {num(t.ascent)} m of ascent. Most people take 18 to 22 days including one or two rest days. The twenty stages are designed as one day each, ending where there is a bed, except stage 11 (camping only) and stage 12 (no beds in Corigos).</p>
        <p><Link to="/planner">The planner</Link> splits any section into the number of days you have, stopping only where there is somewhere to sleep.</p>
      </Sec>
      <Sec id="fitness" title="How fit you need to be">
        <p>An average stage is {kmNum(t.distance / 20)} km with {num(t.ascent / 20)} m of ascent: five to six hours of walking. You should be able to do that on consecutive days with a pack. The high section adds exposure: a narrow ridge path with drops on one side for most of stage 10.</p>
      </Sec>
      <Sec id="carry" title="What to carry">
        <ul>
          <li>Water capacity for two litres; three on stages 10 and 19.</li>
          <li>Waterproof jacket and trousers, a warm layer and a hat and gloves, in every month. It snows on the Cordal in July some years.</li>
          <li>A paper map (see <Link to="/navigation">maps and waymarks</Link>) and a compass. A phone is not enough on its own: there is no signal on most of the high section.</li>
          <li>Cash. Huts and several village rooms do not take cards. The cash machines are in Valdeorna, Pandiello, Ribadosa, Arenalba and Porto Llanavar.</li>
          <li>Food for two days from Rubiales (stage 8) and from Pontigo (stage 16).</li>
          <li>A sleeping-bag liner for the huts; a tent only if you plan to use Majada Brava.</li>
        </ul>
      </Sec>
    </Page>
  );
}
