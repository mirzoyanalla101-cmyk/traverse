import Page, { Sec } from '../components/Page.jsx';

export default function Conduct() {
  return (
    <Page title="Code of conduct" lede="The trail crosses working farmland, common grazing and two protected areas. These are the rules the landowners agreed to when they let the path through.">
      <Sec id="land" title="On the land">
        <ul>
          <li>Close every gate behind you, including ones you found open, unless a sign says otherwise.</li>
          <li>Keep dogs on a lead from May to October, when the herds are on the pasture.</li>
          <li>Do not light fires. Stoves only, and not on peat or dry grass.</li>
          <li>Wild camping is not allowed except at Majada Brava, for one night.</li>
          <li>Take all rubbish away, including food waste and paper.</li>
          <li>Toilets: at least 50 m from water and paths; bury or carry out paper.</li>
        </ul>
      </Sec>
      <Sec id="protected" title="Protected areas">
        <p>Stages 9 to 12 are in the Cordal nature reserve. Stay on the path, do not collect plants, and do not fly drones. Capercaillie breed in the forest on stage 13 from March to June: keep to the path and keep quiet.</p>
      </Sec>
      <Sec id="huts" title="In the huts and villages">
        <p>Book and turn up, or cancel: the huts cook for the number booked. Leave the winter rooms as you found them. In the villages, the path often runs through farmyards: greet people, and ask before taking photographs of them.</p>
      </Sec>
    </Page>
  );
}
