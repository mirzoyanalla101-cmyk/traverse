// THE ONE INTERSECTION OBSERVER, for the ordinary reveals. Content is in the
// DOM and visible without JavaScript: the hidden state is only applied once
// this script has run (html.js-reveal), and only if motion is allowed.
import { motion } from './prefs.js';

let io = null;
const count = { targets: 0 };

function get() {
  if (io || typeof IntersectionObserver === 'undefined') return io;
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); count.targets--; }
  }, { rootMargin: '0px 0px -10% 0px' });
  return io;
}

export function reveal(el) {
  if (!el || motion.reduced) return () => {};
  const o = get();
  if (!o) return () => {};
  el.classList.add('reveal');
  o.observe(el);
  count.targets++;
  return () => { o.unobserve(el); };
}
export const revealStats = () => ({ targets: count.targets });
