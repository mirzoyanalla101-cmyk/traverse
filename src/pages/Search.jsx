import { useSearchParams, Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { search } from '../lib/search.js';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const results = search(q);
  return (
    <Page title="Search" lede="Type a place, even if you only half remember how it is spelt.">
      <form role="search" className="search-form" onSubmit={(e) => e.preventDefault()} action="/search">
        <label htmlFor="q" className="sr-only">Place, stage or topic</label>
        <input id="q" name="q" type="search" value={q} autoComplete="off" autoCorrect="off" spellCheck="false"
          placeholder="e.g. Branavieja, river, hut" onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
      </form>
      <p className="sr-only" aria-live="polite">{q ? `${results.length} results` : ''}</p>
      {q && !results.length && <p>Nothing found for “{q}”. Try the first few letters, or browse the <Link to="/stages">stages</Link>.</p>}
      <ul className="results">
        {results.map((r) => <li key={r.kind + r.name + r.href}><Link to={r.href}><b>{r.name}</b></Link> <span className="kind">{r.kind}</span>{r.detail && <span className="muted"> · {r.detail}</span>}</li>)}
      </ul>
    </Page>
  );
}
