import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { notices } from '../data/content/conditions.js';

const PRIMARY = [['/stages', 'Stages'], ['/conditions', 'Conditions'], ['/planner', 'Planner']];
const ALL = [
  ['Walk', [['/trail', 'The trail'], ['/stages', 'Stages'], ['/plan', 'Plan your walk'], ['/planner', 'Planner'], ['/stay', 'Where to sleep'], ['/transport', 'Getting there and back'], ['/water', 'Water and food']]],
  ['Stay safe', [['/conditions', 'Conditions now'], ['/safety', 'Hazards'], ['/navigation', 'Maps and waymarks'], ['/report', 'Report a problem']]],
  ['About', [['/association', 'The association'], ['/conduct', 'Code of conduct'], ['/journal', 'Journal'], ['/faq', 'Questions'], ['/accessibility', 'Accessibility']]],
];

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  const menu = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (menu.current) menu.current.open = false;
    if (first.current) { first.current = false; return; }
    if (hash) { document.getElementById(hash.slice(1))?.scrollIntoView(); return; }
    window.scrollTo(0, 0);
    // tell screen readers the page changed by moving focus to its heading
    const h1 = document.querySelector('main h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }, [pathname, hash]);
  const urgent = notices.filter((n) => n.level !== 'info').length;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <Link to="/" className="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 24 L11 12 L16 18 L21 8 L28 22" /></svg>The Cordal Way</Link>
        <nav aria-label="Main" className="nav-primary">
          {PRIMARY.map(([to, label]) => (
            <NavLink key={to} to={to}>{label}{to === '/conditions' && urgent > 0 && <span className="badge" aria-label={`${urgent} current notices`}>{urgent}</span>}</NavLink>
          ))}
          <NavLink to="/search" aria-label="Search">Search</NavLink>
        </nav>
        <details className="menu" ref={menu}>
          <summary>Menu</summary>
          <div className="menu-panel">
            {ALL.map(([title, links]) => (
              <div key={title}><p className="menu-title">{title}</p><ul>{links.map(([to, l]) => <li key={to}><NavLink to={to}>{l}</NavLink></li>)}</ul></div>
            ))}
          </div>
        </details>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          {ALL.map(([title, links]) => (
            <nav key={title} aria-label={title}><p className="menu-title">{title}</p><ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></nav>
          ))}
          <div>
            <p className="menu-title">The Cordal Way Association</p>
            <p>Volunteers maintain the waymarks and this site. The trail, its places and its data are invented for a design project; the route data is synthetic.</p>
            <p><Link to="/report">Report a problem on the trail</Link></p>
          </div>
        </div>
      </footer>
    </>
  );
}
