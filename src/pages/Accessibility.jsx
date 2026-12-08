import Page, { Sec } from '../components/Page.jsx';
import { Link } from 'react-router-dom';

export default function Accessibility() {
  return (
    <Page title="Accessibility" lede="This site aims to meet WCAG 2.2 AA. Here is what works, and what the map cannot do.">
      <Sec id="works" title="What works">
        <ul>
          <li>Every page reads and works without the map, and without JavaScript for reading.</li>
          <li>Every stage has the route in words, generated from the same data as the map, with distances, climbs and named places.</li>
          <li>The map can be used from the keyboard: Tab to the map, arrow keys pan, plus and minus zoom, Home resets, then Tab moves through the stages and places in route order and on out of the map.</li>
          <li>The elevation profile is a slider: arrow keys move along the stage, and the height at each point is announced.</li>
          <li>The planner is an ordinary form; its totals are announced when they change.</li>
          <li>Motion follows your system setting: with reduced motion the route is drawn whole and the map moves instantly.</li>
        </ul>
      </Sec>
      <Sec id="cannot" title="What the map cannot do">
        <ul>
          <li>It cannot describe the shape of the land around the route: the hillshade is a picture only. The route in words describes the climbs and descents instead.</li>
          <li>The place names drawn on the map are not read out; the same places are reachable as buttons in route order, and listed on the stage pages.</li>
          <li>Panning the map does not announce what has come into view.</li>
          <li>Colour is not the only signal, but the route and the rivers are distinguished by colour and line width; water and stays use different shapes.</li>
        </ul>
      </Sec>
      <p>Something does not work for you? <Link to="/report">Tell us</Link>, choosing “Something else”.</p>
    </Page>
  );
}
