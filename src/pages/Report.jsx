// The easiest form on the site: completed on a phone, outdoors, with one
// bar of signal, in under a minute. Only "what" is required.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { ends } from '../data/places.js';
import { sendReport, shrinkPhoto, flushQueue, queued } from '../lib/reportQueue.js';

const KINDS = [['waymark', 'Waymark or sign'], ['path', 'Path damaged or blocked'], ['water', 'Water source'], ['bed', 'Place to sleep'], ['hazard', 'Something dangerous'], ['other', 'Something else']];
const today = () => new Date().toISOString().slice(0, 10);

export default function Report() {
  const [state, setState] = useState('idle');
  const [waiting, setWaiting] = useState(0);
  useEffect(() => { setWaiting(queued()); flushQueue().then(() => setWaiting(queued())); }, []);
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    const file = f.get('photo');
    let photo = null;
    if (file && file.size) { try { photo = await shrinkPhoto(file); } catch { photo = null; } }
    const report = { stage: f.get('stage'), km: f.get('km'), kind: f.get('kind'), text: f.get('text'), date: f.get('date'), email: f.get('email'), photo };
    setState(await sendReport(report));
    setWaiting(queued());
  }
  if (state === 'sent' || state === 'queued') {
    return (
      <Page title="Thank you" lede={state === 'sent' ? 'Your report has reached the association. A volunteer will check it, usually within a week.' : 'You have no connection just now. Your report is saved on this phone and will send itself when you have signal; you can close this page.'}>
        <p><Link to="/conditions">See recent reports</Link> · <button type="button" className="linklike" onClick={() => setState('idle')}>Report something else</button></p>
      </Page>
    );
  }
  return (
    <Page title="Report a problem" lede="A missing waymark, a dry spring, a fallen tree, a closed guesthouse. Tell us what and roughly where; everything else is optional.">
      {waiting > 0 && <p className="notice notice-info">{waiting} report{waiting > 1 ? 's' : ''} waiting on this phone to send.</p>}
      <form className="report" onSubmit={submit}>
        <fieldset className="field">
          <legend>What is it? <span className="req">required</span></legend>
          <div className="choices">{KINDS.map(([v, l], i) => <label key={v} className="choice"><input type="radio" name="kind" value={v} required defaultChecked={i === 0} /> {l}</label>)}</div>
        </fieldset>
        <div className="field">
          <label htmlFor="r-stage">Which stage?</label>
          <select id="r-stage" name="stage" defaultValue="">
            <option value="">I am not sure</option>
            {ends.slice(1).map((e, i) => <option key={i} value={i + 1}>{i + 1}: {ends[i].name} to {e.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="r-km">About how far into the stage, or the nearest place? <span className="hint">e.g. “km 7” or “after the bridge”</span></label>
          <input id="r-km" name="km" type="text" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="r-text">What did you find?</label>
          <textarea id="r-text" name="text" rows="3" />
        </div>
        <div className="field">
          <label htmlFor="r-date">When?</label>
          <input id="r-date" name="date" type="date" defaultValue={today()} max={today()} />
        </div>
        <div className="field">
          <label htmlFor="r-photo">Photo <span className="hint">optional; made smaller before sending</span></label>
          <input id="r-photo" name="photo" type="file" accept="image/*" capture="environment" />
        </div>
        <div className="field">
          <label htmlFor="r-email">Your email <span className="hint">optional, only if you want a reply</span></label>
          <input id="r-email" name="email" type="email" autoComplete="email" />
        </div>
        <button className="btn btn-primary btn-big" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send report'}</button>
      </form>
    </Page>
  );
}
