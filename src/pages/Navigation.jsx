import Page, { Sec } from '../components/Page.jsx';
import { Link } from 'react-router-dom';

export default function Navigation() {
  return (
    <Page title="Maps and waymarks" lede="The trail is waymarked in both directions, but carry a paper map and a compass. Your phone will run out, get wet, or lose signal on the high section.">
      <Sec id="waymarks" title="The waymarks">
        <p>Red and white bars painted on rocks, posts and walls, about every 200 m and at every junction. A red and white cross means “not this way”. Yellow and white bars mark the official variants (the Vega variant on stage 10 and the road bridge on stage 15).</p>
        <p>Wooden signposts stand at every village and pass, with the next place and the time to it.</p>
      </Sec>
      <Sec id="lost" title="If you lose the waymarks">
        <ol>
          <li>Stop. Do not carry on hoping the next one will appear.</li>
          <li>Go back to the last waymark you are sure of. It is almost always less than 200 m.</li>
          <li>Look along the line from there for the next one, including behind you: they are painted for both directions.</li>
          <li>In mist on open ground (stages 3, 7, 9 to 11), check your direction with the compass against the map before you move.</li>
          <li>If you cannot find the line, use the stage's exit route, listed on each <Link to="/stages">stage page</Link>.</li>
        </ol>
        <p>Missing waymark? <Link to="/report">Tell us</Link>; a volunteer fixes most within a month.</p>
      </Sec>
      <Sec id="maps" title="What to carry">
        <p>The association sells a 1:40,000 map in three sheets (West, Cordal, East). Each stage page has the route in words, which you can print. GPX files for each stage are planned but not available yet.</p>
        <p>The map on this site is drawn from synthetic data for a design project and must not be used to navigate.</p>
      </Sec>
    </Page>
  );
}
