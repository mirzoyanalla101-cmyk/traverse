import test from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../src/data/generated/route.js';
import { section } from '../src/planner/section.js';
import { splitDays } from '../src/planner/splitter.js';
import { walkingHours, NAISMITH } from '../src/planner/time.js';
import { encodePlan, decodePlan } from '../src/planner/plancode.js';
import { freshness } from '../src/lib/freshness.js';

const S = route.stages;
const sum = (a, b, k) => S.slice(a - 1, b).reduce((t, s) => t + s[k], 0);

test('section totals match a hand sum of stage figures (three sections)', () => {
  for (const [a, b] of [[1, 20], [5, 9], [14, 17]]) {
    const sec = section(a, b);
    assert.equal(Math.round(sec.distance), sum(a, b, 'distance'));
    assert.ok(Math.abs(sec.ascent - sum(a, b, 'ascent')) <= 1, `ascent ${sec.ascent} vs ${sum(a, b, 'ascent')}`);
    assert.ok(Math.abs(sec.descent - sum(a, b, 'descent')) <= 1);
  }
});

test('Naismith: 20 km and 600 m is 5 hours', () => {
  assert.equal(walkingHours(20000, 600, NAISMITH), 5);
});

test('splitter: whole stages when days equals stages', () => {
  const r = splitDays(section(1, 5), 5, NAISMITH);
  assert.equal(r.days.length, 5);
  assert.ok(r.days.every((d) => d.hours < 9));
});

test('splitter: more days than beds gives an honest message', () => {
  const r = splitDays(section(9, 11), 6, NAISMITH);
  assert.equal(r.days.length, 3);
  assert.ok(r.notes.some((n) => n.kind === 'beds'));
});

test('splitter: a 26 km gap with nothing in it is reported', () => {
  const r = splitDays(section(12, 13), 2, NAISMITH);
  const gap = r.notes.find((n) => n.kind === 'gap');
  assert.ok(gap && /25\.\d km|26\.\d km/.test(gap.text), gap?.text);
});

test('splitter: a section with only two places to sleep', () => {
  const r = splitDays(section(9, 11), 3, NAISMITH);
  assert.equal(r.stops.length, 2);
  assert.equal(r.days.length, 3);
});

test('plan code round trips exactly', () => {
  const p = { from: 3, to: 17, days: 11, kmh: 4.5, mph: 450, month: 4, tent: true };
  const code = encodePlan(p);
  assert.ok(code.length <= 12);
  assert.deepEqual(decodePlan(code), p);
  assert.equal(decodePlan('garbage'), null);
});

test('freshness rule thresholds', () => {
  const now = new Date(2026, 11, 8);
  assert.equal(freshness('2026-06-12', now), 'fresh');
  assert.equal(freshness('2025-06-12', now), 'stale');
  assert.equal(freshness('2024-06-12', now), 'unknown');
});

test('published ascent is never max minus min for any stage', () => {
  for (const s of S) assert.ok(s.ascent >= s.maxEle - s.startEle - 5, `stage ${s.n}`);
  // and the naive sum of raw GPS steps is wildly more
  for (const s of S) assert.ok(s.naiveAscent > s.ascent * 2);
});
