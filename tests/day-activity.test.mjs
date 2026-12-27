import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayWorkouts, outDays } from './load-app.mjs';

const ex = id => ({ id, name: id }), set = (d, w = 50, r = 10, more) => ({ done: true, d, w: String(w), r: String(r), ...more });
const base = {
  program: [{ id: 'd1', name: 'Грудь', exercises: [ex('a'), ex('b')] }, { id: 'd2', name: 'Спина', exercises: [ex('c')] }],
  programs: { old: { program: [{ id: 'x1', name: 'Старая', exercises: [ex('z')] }] } },
};

test('в каждый день видно, какая тренировка была', () => {
  const m = dayWorkouts({ ...base, logs: { '1|1|a': { sets: [set('2026-12-21', 20, 10, { wu: true }), set('2026-12-21')] }, '1|1|b': { sets: [set('2026-12-21')] }, '1|1|c': { sets: [set('2026-12-22'), { w: '50', r: '10' }] }, '1|1|z': { sets: [set('2026-12-23')] } } });
  assert.deepEqual(m['2026-12-21'], [{ c: 1, w: 1, name: 'Грудь', n: 1, sets: 2, ton: 1000, ex: ['a', 'b'] }]);
  assert.deepEqual([m['2026-12-22'][0].name, m['2026-12-22'][0].n, m['2026-12-22'][0].sets], ['Спина', 2, 1]);
  assert.deepEqual([m['2026-12-23'][0].name, m['2026-12-23'][0].n], ['Старая', 0]);
});
test('удалённое упражнение не выглядит второй тренировкой, а две настоящие видны обе', () => {
  const m = dayWorkouts({ ...base, logs: { '1|1|gone': { sets: [set('2026-12-21')] }, '1|1|c': { sets: [set('2026-12-21')] }, '1|1|a': { sets: [set('2026-12-21')] } } });
  assert.deepEqual(m['2026-12-21'].map(o => o.n), [1, 2]);
  assert.equal(m['2026-12-21'].reduce((t, o) => t + o.sets, 0), 3);
});
test('«Вне зала» считает и домашние упражнения, и заметки', () => {
  const m = outDays({ notes: [{ id: 1, tag: 'sauna', date: '2026-12-23' }], home: { log: { '2026-12-21': ['p'], '2026-12-23': ['p', 'q'], '2026-12-24': [] } } });
  assert.deepEqual(Object.keys(m).sort(), ['2026-12-21', '2026-12-23']);
  assert.deepEqual([m['2026-12-23'].notes.length, m['2026-12-23'].home], [1, 2]);
});
