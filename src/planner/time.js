// Walking time. Naismith's rule (W. W. Naismith, 1892): one hour for every
// 5 km of distance plus one hour for every 600 m of ascent. Its assumptions:
// a fit walker with a day pack, good paths, no stops, descent costs nothing.
// The visitor can change both rates; the page states them.
export const NAISMITH = { kmh: 5, mph: 600 };

export function walkingHours(distanceM, ascentM, pace = NAISMITH) {
  return distanceM / 1000 / pace.kmh + ascentM / pace.mph;
}
