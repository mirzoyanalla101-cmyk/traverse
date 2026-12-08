// One place for units, so every number on the site looks the same.
const nf0 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const km = (metres) => `${nf1.format(metres / 1000)} km`;
export const kmNum = (metres) => nf1.format(metres / 1000);
export const m = (metres) => `${nf0.format(Math.round(metres))} m`;
export const num = (n) => nf0.format(n);

export function hours(h) {
  const total = Math.round(h * 12) * 5; // nearest 5 minutes: more is false precision
  const hh = Math.floor(total / 60), mm = total % 60;
  return mm ? `${hh} h ${String(mm).padStart(2, '0')}` : `${hh} h`;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (i) => MONTHS[i - 1];

export function date(iso) {
  const [y, mo, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[mo - 1].slice(0, 3)} ${y}`;
}

export const DIFFICULTY = { 1: 'Easy', 2: 'Moderate', 3: 'Hard', 4: 'Serious' };
