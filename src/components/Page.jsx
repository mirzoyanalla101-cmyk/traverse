import { useHead } from './useHead.js';
// The page frame every content page uses: heading, lede, body sections.
export default function Page({ title, description, lede, children }) {
  useHead(title, description ?? lede);
  return (
    <>
      <header className="wrap page-head"><h1>{title}</h1>{lede && <p className="lede">{lede}</p>}</header>
      <div className="wrap page-body">{children}</div>
    </>
  );
}
export function Sec({ id, title, children }) {
  return <section id={id} className="sec" aria-labelledby={id ? `${id}-h` : undefined}><h2 id={id ? `${id}-h` : undefined}>{title}</h2>{children}</section>;
}
