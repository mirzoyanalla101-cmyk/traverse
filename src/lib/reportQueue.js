// Problem reports from walkers with one bar of signal. Send now if we can;
// if the request fails, keep it on the phone and send it when the
// connection comes back.
const KEY = 'cordal-report-queue';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = (q) => { try { localStorage.setItem(KEY, JSON.stringify(q)); } catch { /* full or private */ } };

async function post(report) {
  const r = await fetch('/api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(report) });
  if (!r.ok) throw new Error('status ' + r.status);
}

export async function sendReport(report) {
  try { await post(report); return 'sent'; } catch {
    write([...read(), report]);
    return 'queued';
  }
}

export async function flushQueue() {
  const q = read();
  if (!q.length) return 0;
  const left = [];
  for (const r of q) { try { await post(r); } catch { left.push(r); } }
  write(left);
  return q.length - left.length;
}
export const queued = () => read().length;

if (typeof window !== 'undefined') window.addEventListener('online', () => { flushQueue(); });

// Shrink a photo to at most 1200 px on its long side, JPEG quality 0.6:
// a few hundred kilobytes rather than several megabytes over one bar.
export function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.6));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
