import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeByName } from './load-app.mjs';

const names = { e12: 'Молотковые сгибания', x1: 'молотковые  сгибания', 'sub|a': 'Молотковые сгибания', 'e12#wide': 'Молотковые сгибания · широкий', x2: '', x3: '' };

test('одинаковые упражнения показываются под первым номером', () => {
  const m = mergeByName(['e12', 'x1', 'sub|a', 'e12#wide'], id => names[id]);
  assert.equal(m.x1, 'e12');
  assert.equal(m['sub|a'], 'e12');
  assert.equal(m['e12#wide'], 'e12#wide');
});

test('упражнения без имени не объединяются', () => {
  const m = mergeByName(['x2', 'x3'], id => names[id]);
  assert.deepEqual(m, { x2: 'x2', x3: 'x3' });
});
