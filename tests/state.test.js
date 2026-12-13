import { test } from 'node:test';
import assert from 'node:assert/strict';
import { todayKey, loadState, saveState, toggle, progress } from '../state.js';

const mem = (init = {}) => {
  const d = { ...init };
  return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, d };
};
const day = new Date(2026, 11, 13, 23, 59);

test('todayKey bruker lokal dato', () => {
  assert.equal(todayKey(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
});

test('tom lagring gir tom tilstand for i dag', () => {
  assert.deepEqual(loadState(mem(), day), { day: '2026-12-13', done: [], hidden: [] });
});

test('haker fra i går nullstilles, skjulte beholdes', () => {
  const s = mem({ dagens: JSON.stringify({ day: '2026-12-12', done: ['a'], hidden: ['b'] }) });
  assert.deepEqual(loadState(s, day), { day: '2026-12-13', done: [], hidden: ['b'] });
});

test('haker fra i dag beholdes', () => {
  const s = mem({ dagens: JSON.stringify({ day: '2026-12-13', done: ['a'], hidden: [] }) });
  assert.deepEqual(loadState(s, day).done, ['a']);
});

test('ødelagt JSON gir tom tilstand', () => {
  assert.deepEqual(loadState(mem({ dagens: '{oops' }), day).done, []);
});

test('feil form på data gir tom tilstand', () => {
  assert.deepEqual(loadState(mem({ dagens: '{"done":"x","hidden":5}' }), day), { day: '2026-12-13', done: [], hidden: [] });
});

test('storage som kaster krasjer ikke', () => {
  const bad = { getItem() { throw new Error('nei'); }, setItem() { throw new Error('nei'); } };
  assert.deepEqual(loadState(bad, day).done, []);
  assert.doesNotThrow(() => saveState(bad, { day: 'x', done: [], hidden: [] }));
  assert.deepEqual(loadState(null, day).done, []);
});

test('saveState kan leses igjen', () => {
  const s = mem();
  saveState(s, { day: '2026-12-13', done: ['a'], hidden: [] });
  assert.deepEqual(loadState(s, day).done, ['a']);
});

test('toggle legger til og fjerner uten å endre original', () => {
  const l = ['a'];
  assert.deepEqual(toggle(l, 'b'), ['a', 'b']);
  assert.deepEqual(toggle(l, 'a'), []);
  assert.deepEqual(l, ['a']);
});

test('progress teller bare synlige spill', () => {
  const games = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(progress(games, { done: ['a', 'c'], hidden: ['c'] }), { done: 1, total: 2 });
  assert.deepEqual(progress(games, { done: [], hidden: ['a', 'b', 'c'] }), { done: 0, total: 0 });
});

import { grouped } from '../state.js';

test('grouped følger gruppe-rekkefølgen og dropper tomme grupper', () => {
  const games = [{ id: 'a', group: 'Y' }, { id: 'b', group: 'X' }, { id: 'c', group: 'Y' }];
  const res = grouped(games, ['X', 'Y', 'Z'], g => g.id !== 'b');
  assert.deepEqual(res.map(r => [r.group, r.games.map(g => g.id)]), [['Y', ['a', 'c']]]);
});
