import test from 'node:test';
import assert from 'node:assert/strict';
import { unmarkSets, canRetick, healSets, lastMark } from './load-app.mjs';

const T = 1_800_000_000_000, D = '2026-12-26';
const done = (w, r, t, rest, more) => ({ w, r, rir: 2, wu: false, done: true, d: D, t, rest, ...more });
const open = (w = '', r = '') => ({ w, r, rir: 2, wu: false, done: false, d: null, rest: null });
const filled = { pre: { w: '', r: '', fw: '55', fr: '9' } };

test('снятая случайная отметка возвращает подход к прежнему виду', () => {
  const [x] = unmarkSets([done('55', '9', T, 3, filled), open()], 0, true, T + 5000);
  assert.equal(x.done, false);
  assert.deepEqual([x.w, x.r, x.d, x.rest, x.was, x.t, x.pre], ['', '', null, null, undefined, undefined, undefined]);
});

test('вписанные руками вес и повторы не стираются', () => {
  const [x] = unmarkSets([done('60', '8', T, 90)], 0, true, T + 5000);
  assert.deepEqual([x.w, x.r], ['60', '8']);
});

test('подход перед сделанным: это правка, он остаётся на месте с прежним отдыхом', () => {
  const a = unmarkSets([done('55', '9', T, 60), done('55', '9', T + 1e5, 90)], 0, true, T + 2e5);
  assert.equal(a[0].was.rest, 60);
  assert.equal(a[0].done, false);
});

test('сняли все по одному в любом порядке: следов отдыха не остаётся', () => {
  for (const order of [[0, 1, 2], [2, 1, 0], [1, 2, 0]]) {
    let a = [done('55', '9', T, null, filled), done('55', '9', T + 1000, 1, filled), done('55', '9', T + 2000, 1, filled), open()];
    order.forEach(i => { a = unmarkSets(a, i, true, T + 9000); });
    a.forEach(x => assert.deepEqual([x.done, x.was, x.w, x.rest], [false, undefined, '', null]));
  }
});

test('законченная или прошлая тренировка: только правка', () => {
  const [x] = unmarkSets([done('55', '9', T, 60)], 0, false, T);
  assert.equal(x.was.t, T);
});

test('вернуть галочку с прежним отдыхом можно две минуты и только если это был подход, а не касание', () => {
  const back = rest => unmarkSets([done('55', '9', T, rest)], 0, true, T + 5000)[0];
  assert.equal(canRetick(back(90), T + 60000), true);
  assert.equal(canRetick(back(90), T + 200000), false);
  assert.equal(canRetick(back(3), T + 6000), false);
});

test('запись прежней версии, где сняты все галочки, очищается; частично снятая не меняется', () => {
  const was = { d: D, t: T, rest: 3 }, a = healSets([{ ...open('55', '9'), was }, open()]);
  assert.equal(a[0].was, undefined);
  const b = [{ ...open('55', '9'), was }, done('55', '9', T, 60)];
  assert.equal(healSets(b), b);
});

test('отдых идёт от последнего сделанного сегодня подхода', () => {
  const s = { a: [done('55', '9', T, 0), open()], b: [done('20', '9', T + 5, 0), done('20', '9', T + 9, 0, { d: '2026-12-25' })] };
  assert.deepEqual(lastMark([{ id: 'a' }, { id: 'b' }], id => s[id], D), { id: 'b', i: 0, t: T + 5 });
  assert.equal(lastMark([{ id: 'c' }], () => [open()], D), null);
});
