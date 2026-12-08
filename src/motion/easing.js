// Easing by hand. Decelerating curves for things arriving; none for things
// that follow a finger.
export const linear = (t) => t;
export const easeOutCubic = (t) => 1 - (1 - t) ** 3;
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const clamp01 = (t) => Math.max(0, Math.min(1, t));
// progress of a value through a range, clamped
export const progress = (v, start, end) => clamp01((v - start) / (end - start || 1));
