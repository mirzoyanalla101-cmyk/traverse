// The freshness model on screen. A fact carries its date and source; the
// rule in lib/freshness.js decides how it is shown.
import { freshness } from '../lib/freshness.js';
import { date } from '../lib/format.js';

export function Stamp({ verified, by }) {
  const f = freshness(verified);
  if (f === 'fresh') return <span className="stamp stamp-fresh">checked {date(verified)}{by ? `, ${by}` : ''}</span>;
  if (f === 'stale') return <span className="stamp stamp-stale">not checked since {date(verified)}: may have changed</span>;
  return <span className="stamp stamp-unknown">no report since {verified ? date(verified) : 'ever'}</span>;
}

// Shows children with their stamp, or, if the fact is too old to trust,
// says so plainly instead of showing it.
export function Fact({ verified, by, ask, children, as: Tag = 'span' }) {
  const f = freshness(verified);
  if (f === 'unknown') {
    return (
      <Tag className="fact fact-unknown">
        We have no recent information{ask ? `: ask in ${ask}` : ''}. <Stamp verified={verified} by={by} />
      </Tag>
    );
  }
  return <Tag className={`fact fact-${f}`}>{children} <Stamp verified={verified} by={by} /></Tag>;
}
