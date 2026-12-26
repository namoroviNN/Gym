import test from 'node:test';
import assert from 'node:assert/strict';
import { platesFor, normPlates } from './load-app.mjs';

const KG = [25, 20, 15, 10, 5, 2.5, 1.25], LBS = [45, 35, 25, 10, 5, 2.5];

test('50 кг: гриф 20 и по 15 на сторону', () => {
  const r = platesFor(50, 20, KG);
  assert.equal(r.side, 15);
  assert.deepEqual(r.list, [15]);
});

test('дробный вес набирается мелкими блинами, тяжёлые первыми', () => {
  assert.deepEqual(platesFor(62.5, 20, KG).list, [20, 1.25]);
  assert.deepEqual(platesFor(142.5, 20, KG).list, [25, 25, 10, 1.25]);
});

test('пустой гриф: блинов нет, но вес собран', () => {
  assert.deepEqual(platesFor(20, 20, KG).list, []);
});

test('без нужного блина берётся другой набор, а не «не собрать»', () => {
  // жадный подбор взял бы 20 и застрял: 30 = 15 + 15
  assert.deepEqual(platesFor(80, 20, [20, 15]).list, [15, 15]);
});

test('вес не собирается: ближайшие снизу и сверху', () => {
  const r = platesFor(52, 20, KG);
  assert.equal(r.list, null);
  assert.deepEqual([r.low, r.high], [50, 52.5]);
});

test('подсказанные ближайшие веса действительно собираются', () => {
  for (let w = 20; w <= 200; w += 0.5) {
    const r = platesFor(w, 20, [20, 15, 5]);
    if (r.list) { assert.equal(20 + 2 * r.list.reduce((a, b) => a + b, 0), w); continue; }
    assert.ok(r.low < w && r.high > w);
    assert.ok(platesFor(r.low, 20, [20, 15, 5]).list && platesFor(r.high, 20, [20, 15, 5]).list);
  }
});

test('вес меньше грифа', () => {
  const r = platesFor(15, 20, KG);
  assert.equal(r.list, null);
  assert.ok(r.side < 0);
});

test('фунты: 135 = 45 и по 45', () => {
  assert.deepEqual(platesFor(135, 45, LBS).list, [45]);
  assert.deepEqual(platesFor(185, 45, LBS).list, [45, 25]);
});

test('настройки: мусор отбрасывается, пустой набор блинов заменяется обычным', () => {
  assert.deepEqual(normPlates(null), {});
  assert.deepEqual(normPlates({ kg: { bar: { a: 15, b: -1, c: 'x', d: 500 }, own: [20, 7, 5] }, zz: 1 }), { kg: { bar: { a: 15 }, own: [20, 5] } });
  assert.deepEqual(normPlates({ kg: { own: [] } }), { kg: { bar: {} } });
});
