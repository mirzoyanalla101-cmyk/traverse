// Contrast, tested in code against the tokens file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a, b) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const pairs = [
  // [foreground, background, minimum, why]
  ['ink', 'paper', 4.5, 'body text'],
  ['ink-2', 'paper', 4.5, 'secondary text'],
  ['ink', 'paper-2', 4.5, 'text on panels'],
  ['ink-2', 'paper-2', 4.5, 'secondary text on panels'],
  ['ink', 'warn-bg', 4.5, 'warning notice text'],
  ['stale-ink', 'stale-bg', 4.5, 'stale fact text'],
  ['ink', 'unknown-bg', 4.5, 'unknown fact text'],
  ['ok-ink', 'paper', 4.5, 'fresh stamp text'],
  ['water', 'paper', 4.5, 'water labels are text on the map'],
  ['route', 'paper', 4.5, 'route colour is also used for text'],
  ['paper', 'ink', 4.5, 'primary button'],
  ['line-strong', 'paper', 3, 'input and control boundaries'],
  ['focus', 'paper', 3, 'focus ring'],
  ['route', 'sea', 3, 'route against the sea'],
  ['water', 'water-fill', 3, 'water symbol on its fill'],
  ['hazard-ink', 'hazard-fill', 4.5, 'hazard symbol'],
  ['route', 'water-fill', 3, 'route crossing a river fill'],
];

for (const [fg, bg, min, why] of pairs) {
  test(`contrast ${fg} on ${bg} >= ${min} (${why})`, () => {
    assert.ok(tokens[fg] && tokens[bg], `missing token ${fg} or ${bg}`);
    const r = ratio(tokens[fg], tokens[bg]);
    assert.ok(r >= min, `${fg} on ${bg} is ${r.toFixed(2)}:1`);
  });
}

test('route and water stay distinct for red-green colour blindness (deuteranopia)', () => {
  // Machado et al. 2009 deuteranopia matrix, severity 1, in linear RGB.
  const M = [[0.367, 0.861, -0.228], [0.28, 0.673, 0.047], [-0.012, 0.043, 0.969]];
  const sim = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return M.map((row) => row.reduce((s, v, i) => s + v * c[i], 0));
  };
  const a = sim(tokens.route), b = sim(tokens.water);
  const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  assert.ok(dist > 0.25, `simulated distance ${dist.toFixed(2)}`);
});
