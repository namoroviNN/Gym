import test from 'node:test';
import assert from 'node:assert/strict';
import { findCopies } from './load-app.mjs';

const T = '2026-12-26';
const log = (d, sets, more) => ({ sets: sets.map(([w, r]) => ({ w: String(w), r: String(r), done: true, d, ...more })) });
const three = [[15, 10], [15, 8], [15, 8]];
const names = { a: 'Молотковые сгибания', b: 'молотковые сгибания', c: 'Подъём на бицепс', gone: '' };
const mus = { a: 'biceps', b: 'biceps', c: 'biceps', gone: 'biceps' };
const find = (logs, now = ['a', 'b', 'c'], ok) => findCopies(logs, new Set(now), id => names[id], id => mus[id], T, ok).map(p => p.map(x => x.id).sort().join());

test('одинаковая запись того же дня под другим номером', () => {
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|b': log(T, three) }), ['a,b']);
});

test('у убранного упражнения допускаются соседний день и одно отличие', () => {
  const near = [[15, 10], [15, 8], [15, 7]];
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|gone': log('2026-12-23', near) }), ['a,gone']);
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|gone': log('2026-12-10', near) }), []);
});

test('настоящие тренировки не подозрительны', () => {
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|b': log('2026-12-23', three) }), [], 'дважды в неделю по программе');
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|c': log(T, three) }), [], 'разные упражнения одного дня');
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|2|a': log(T, three) }), [], 'то же упражнение на другой неделе цикла');
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|b': log(T, [[20, 10], [20, 8], [15, 8]]) }), [], 'другие веса');
});

test('одно и то же время отметок выдаёт копию в любой день', () => {
  assert.deepEqual(find({ '1|1|a': log(T, three, { t: 5 }), '1|1|c': log('2026-12-20', three, { t: 5 }) }), ['a,c']);
});

test('ответ «обе верны» запоминается', () => {
  assert.deepEqual(find({ '1|1|a': log(T, three), '1|1|b': log(T, three) }, ['a', 'b'], ['1|1|a~1|1|b']), []);
});
