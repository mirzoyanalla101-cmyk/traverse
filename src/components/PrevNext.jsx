import { Link } from 'react-router-dom';
import { ends } from '../data/places.js';

export default function PrevNext({ n }) {
  return (
    <nav className="prevnext" aria-label="Stages">
      {n > 1 ? <Link to={`/stages/${n - 1}`} rel="prev" className="pn pn-prev"><span>← Stage {n - 1}</span><small>{ends[n - 2].name} to {ends[n - 1].name}</small></Link> : <span />}
      {n < 20 ? <Link to={`/stages/${n + 1}`} rel="next" className="pn pn-next"><span>Stage {n + 1} →</span><small>{ends[n].name} to {ends[n + 1].name}</small></Link> : <span />}
    </nav>
  );
}
