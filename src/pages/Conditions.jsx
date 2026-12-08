import { Link } from 'react-router-dom';
import Page, { Sec } from '../components/Page.jsx';
import Notice from '../components/Notice.jsx';
import { notices, reports } from '../data/content/conditions.js';
import { date } from '../lib/format.js';

export default function Conditions() {
  return (
    <Page title="Conditions now" lede="What the association knows about the trail this week, with the date we learned it. Where we do not know something, we say so.">
      <Sec id="notices" title="Notices">
        {notices.map((n) => <Notice key={n.id} notice={n} />)}
      </Sec>
      <Sec id="weather" title="Weather">
        <p>We do not show a forecast here: a forecast copied onto this page is out of date by the time you read it. Use a mountain forecast, which gives the summit and valley separately:</p>
        <ul>
          <li><a href="https://www.aemet.es/es/eltiempo/prediccion/montana" rel="noopener">AEMET mountain forecast</a>: the Spanish state service, “Cordillera Cantábrica” area.</li>
          <li><a href="https://www.mountain-forecast.com/" rel="noopener">Mountain-forecast.com</a>: hourly winds and freezing level by summit.</li>
        </ul>
        <p>On the high section, a forecast of thunderstorms after midday means be off the ridge by 13:00. See <Link to="/safety#storm">storms</Link>.</p>
      </Sec>
      <Sec id="reports" title="Recent reports from walkers">
        <p>Checked by a volunteer before they appear here. <Link to="/report">Report a problem</Link>.</p>
        <ul className="itemlist">
          {reports.map((r, i) => (
            <li key={i}><span className="at num">{r.stage}·{r.km}</span>
              <div><span className={`status status-${r.status}`}>{r.status === 'fixed' ? 'Fixed' : 'Open'}</span> {r.text} <span className="muted">Reported {date(r.date)}, stage {r.stage} km {r.km}.</span></div></li>
          ))}
        </ul>
      </Sec>
    </Page>
  );
}
