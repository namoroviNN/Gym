import test from 'node:test';
import assert from 'node:assert/strict';
import { muscleRest } from './load-app.mjs';

const T = '2026-03-10';
const sets = (d, n, id = 'a') => Array.from({ length: n }, () => ({ id, d }));
const W = { a: { chest: 100, triceps: 50 }, b: { chest: 30 } };
const left = (list, m = 'chest') => muscleRest(list, id => W[id], T)[m]?.left;

test('отдых зависит от числа подходов', () => {
  assert.equal(left(sets(T, 2)), 1);
  assert.equal(left(sets(T, 6)), 2);
  assert.equal(left(sets(T, 10)), 3);
});

test('с каждым днём отдых уменьшается и не уходит ниже нуля', () => {
  assert.equal(left(sets('2026-03-09', 6)), 1);
  assert.equal(left(sets('2026-03-08', 6)), 0);
  assert.equal(left(sets('2026-02-20', 6)), 0);
});

test('помогающая мышца считается частично', () => {
  assert.equal(left(sets(T, 4), 'triceps'), 1);
  assert.equal(left(sets(T, 2, 'b')), undefined);
});

test('повторная нагрузка раньше срока продлевает отдых', () => {
  assert.equal(left(sets(T, 5)), 2);
  assert.equal(left([...sets('2026-03-09', 10), ...sets(T, 5)]), 3);
});

test('разминка, подходы без даты и завтрашние не считаются', () => {
  assert.equal(left([{ id: 'a', d: T, wu: true }, { id: 'a' }, { id: 'a', d: '2026-03-11' }]), undefined);
});
