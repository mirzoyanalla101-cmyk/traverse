// Reduced motion, read once and kept current.
const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const listeners = new Set();
export const motion = { reduced: !!mq?.matches };
mq?.addEventListener?.('change', (e) => { motion.reduced = e.matches; listeners.forEach((f) => f(motion.reduced)); });
export const onMotionChange = (f) => (listeners.add(f), () => listeners.delete(f));
