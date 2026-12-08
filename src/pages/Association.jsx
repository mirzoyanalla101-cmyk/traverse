import { useState } from 'react';
import { Link } from 'react-router-dom';
import Page, { Sec } from '../components/Page.jsx';

export default function Association() {
  const [news, setNews] = useState('idle');
  async function subscribe(e) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    setNews('sending');
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
      setNews(r.ok ? 'done' : 'error');
    } catch { setNews('error'); }
  }
  return (
    <Page title="The association" lede="The Cordal Way Association is a volunteer group of 64 people who waymark, clear and check the trail, and keep this site true.">
      <Sec id="who" title="Who we are">
        <p>Founded in 2009 by walkers and the councils of the villages on the route. Each of the twenty stages has a volunteer who walks it at least twice a year and checks every water point and bed on it: those are the dates you see on this site.</p>
      </Sec>
      <Sec id="money" title="How it is paid for">
        <p>About €38,000 a year: membership (410 members at €25), a grant from the regional government for waymarking materials, and donations. Paint, signposts and the bivouac hut roof are the big costs. Nobody is paid. The accounts are published each March.</p>
      </Sec>
      <Sec id="volunteer" title="Volunteer">
        <p>Come to a waymarking weekend (May and September), adopt a stage, or check water points when you walk. You do not need experience. Write to <a href="mailto:volunteers@cordalway.example">volunteers@cordalway.example</a>.</p>
      </Sec>
      <Sec id="donate" title="Donate">
        <p>€25 buys paint for about 150 waymarks. €120 buys a signpost. Bank transfer details are on request from <a href="mailto:treasurer@cordalway.example">treasurer@cordalway.example</a>; we do not take card payments on this site.</p>
      </Sec>
      <Sec id="news" title="Newsletter">
        <p>Four emails a year: the season opening, the huts, the waymarking weekends, and closures. Nothing else.</p>
        {news === 'done' ? <p role="status">Thank you. You will get the next one in March.</p> : (
          <form className="inline-form" onSubmit={subscribe}>
            <label htmlFor="nl-email">Email</label>
            <input id="nl-email" name="email" type="email" required autoComplete="email" />
            <button className="btn" disabled={news === 'sending'}>Subscribe</button>
            {news === 'error' && <p role="alert">That did not work. Please try again later.</p>}
          </form>
        )}
      </Sec>
      <p><Link to="/report">Report a problem on the trail</Link></p>
    </Page>
  );
}
