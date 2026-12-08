import { Link } from 'react-router-dom';
import { date } from '../lib/format.js';

const LABEL = { warning: 'Warning', unknown: 'We do not know', info: 'Note' };

export default function Notice({ notice, compact = false }) {
  return (
    <div className={`notice notice-${notice.level}`} role={notice.level === 'warning' ? 'note' : undefined}>
      <p className="notice-head"><span className="notice-kind">{LABEL[notice.level]}</span> {notice.title}</p>
      {!compact && <p>{notice.text}</p>}
      <p className="notice-meta">Posted {date(notice.date)} {notice.by === 'association' ? 'by the association' : `from a ${notice.by}`}. {compact && <Link to="/conditions">Details</Link>}</p>
    </div>
  );
}
