import test from 'node:test';
import assert from 'node:assert/strict';
import { reviveEx } from './load-app.mjs';

const LIB = { hammer: {}, row: {} };
const libOf = e => LIB[e.lib] || null;
const done = { sets: [{ w: '15', r: '10', done: true }] }, blank = { sets: [{ w: '15', r: '10', done: false }] };
const hammer = { id: 'e12', name: 'Молотковые сгибания', step: 1.5, note: 'медленно', lib: 'hammer' };
const row = { id: 'e1', name: 'Тяга', step: 2.5, note: '', lib: 'row' };
const day = (id, ...exercises) => ({ id, name: id, exercises });
const fresh = { id: 'xnew', name: 'Молотковые сгибания', step: 2, note: '', lib: 'hammer' };
const past = [[day('d1', row), day('d2', hammer)]], now = [day('d1', row), day('d2')];
const add = (o = {}) => reviveEx(o.logs || { '1|2|e12': done }, o.now || now, o.day || 'd2', o.nx || fresh, o.past || past, libOf);

test('вернувшееся упражнение получает прежний номер, шаг и заметку', () => {
  assert.deepEqual(add(), hammer);
});

test('начинается со следующей тренировки, если так решила программа', () => {
  assert.equal(add({ nx: { ...fresh, from: 14 }, past: [[day('d2', { ...hammer, from: 3 })]] }).from, 14);
  assert.equal('from' in add({ past: [[day('d2', { ...hammer, from: 3 })]] }), false);
});

test('своё упражнение находится по имени без учёта регистра и ё', () => {
  const own = { id: 'x1', name: 'Подъём гири', step: 2, note: '' };
  assert.equal(add({ logs: { '1|1|x1': done }, past: [[day('d2', own)]], nx: { id: 'x2', name: ' подъем  Гири', step: 2.5, note: '' } }).id, 'x1');
});

test('новое остаётся новым: другой день, нет записей, ещё в программе, другое упражнение', () => {
  assert.equal(add({ day: 'd1' }).id, 'xnew');
  assert.equal(add({ logs: { '1|2|e12': blank } }).id, 'xnew');
  assert.equal(add({ now: [day('d1', row), day('d2', hammer)] }).id, 'xnew');
  assert.equal(add({ now: [day('d1', row), day('d2', { ...row, id: 'e9', prev: [hammer] })] }).id, 'xnew', 'история уже у замены');
  assert.equal(add({ nx: { ...fresh, lib: 'row', name: 'Тяга' } }).id, 'xnew');
});

test('из нескольких прежних берётся то, что делали последним, в самой новой версии', () => {
  const b = { ...hammer, id: 'x7' };
  const logs = { '1|2|e12': done, '2|1|x7': done };
  const got = add({ logs, past: [[day('d2', { ...b, step: 3 })], [day('d2', b)], ...past] });
  assert.equal(got.id, 'x7');
  assert.equal(got.step, 3);
});
