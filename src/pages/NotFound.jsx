import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';

export default function NotFound() {
  return (
    <Page title="Page not found" lede="There is no page at this address. If you followed a link to a stage, stages are numbered 1 to 20.">
      <ul>
        <li><Link to="/stages">All stages</Link></li>
        <li><Link to="/search">Search for a place</Link></li>
        <li><Link to="/">Home</Link></li>
      </ul>
    </Page>
  );
}
