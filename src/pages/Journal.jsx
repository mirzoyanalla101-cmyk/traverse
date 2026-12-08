import { Link, useParams } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { posts } from '../data/content/journal.js';
import { date } from '../lib/format.js';
import NotFound from './NotFound.jsx';

export function JournalIndex() {
  return (
    <Page title="Journal" lede="News from the association and the volunteers who keep the trail.">
      <ul className="post-list">
        {posts.map((p) => <li key={p.slug}><p className="muted num">{date(p.date)}</p><h2><Link to={`/journal/${p.slug}`}>{p.title}</Link></h2><p>{p.body[0].slice(0, 140)}…</p></li>)}
      </ul>
    </Page>
  );
}

export function JournalPost() {
  const { slug } = useParams();
  const p = posts.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  return (
    <Page title={p.title} description={p.body[0].slice(0, 155)}>
      <p className="muted">{date(p.date)} · {p.author}</p>
      <div className="prose">{p.body.map((b, i) => <p key={i}>{b}</p>)}</div>
      <p><Link to="/journal">All posts</Link></p>
    </Page>
  );
}
