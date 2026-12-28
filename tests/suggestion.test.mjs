import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { suggestion, stepDown, applyPer } from './load-app.mjs';

// Цикл по умолчанию: неделя 1 — 10–12 повторов, неделя 2 — 7–9, неделя 3 — 4–6.
const EX = { id: 'e1', name: 'Bench', step: 2.5 };
const set = (w, r, rir = 2, more = {}) => ({ w, r, rir, done: true, d: null, wu: false, ...more });
const log = (sets, more = {}) => ({ ...more, sets });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} вместо ${b}`);

beforeEach(() => applyPer(null));

describe('suggestion: прогрессия', () => {
  // Неделя 2, поэтому правило «старт цикла» не вмешивается.
  const next = (sets, ex = EX) => suggestion({ '1|2|e1': log(sets) }, 2, 2, ex);

  test('без истории подсказки нет', () => {
    assert.equal(suggestion({}, 1, 1, EX), null);
    assert.equal(suggestion({}, 2, 2, EX), null);
  });

  test('все подходы на верхней границе с запасом: вес + шаг, повторы с нижней границы', () => {
    const s = next([set(60, 9), set(60, 9, 1), set(60, 10)]);
    assert.equal(s.kind, 'up');
    assert.equal(s.hit, true);
    assert.equal(s.base, 60);
    assert.equal(s.next, 62.5);
    assert.equal(s.reps, 7);
    assert.equal(s.cycle, 1);
  });

  test('шаг берётся из упражнения', () => {
    near(next([set(60, 9)], { ...EX, step: 1.5 }).next, 61.5);
  });

  test('верхняя граница не во всех подходах: тот же вес, +1 повтор к худшему', () => {
    const s = next([set(60, 9), set(60, 8), set(60, 7)]);
    assert.equal(s.kind, 'rep');
    assert.equal(s.next, 60);
    assert.equal(s.reps, 8);
  });

  test('верхняя граница, но один подход до отказа: вес не растёт', () => {
    const s = next([set(60, 9, 2), set(60, 9, 0)]);
    assert.equal(s.kind, 'hold');
    assert.equal(s.next, 60);
    assert.equal(s.reps, 9);
  });

  test('все подходы до отказа: вес не растёт', () => {
    const s = next([set(60, 9, 0), set(60, 9, 0)]);
    assert.equal(s.kind, 'hold');
    assert.equal(s.next, 60);
  });

  test('повторы ниже диапазона: вес держим, цель не ниже нижней границы', () => {
    const s = next([set(60, 8), set(60, 5)]);
    assert.equal(s.kind, 'hold');
    assert.equal(s.next, 60);
    assert.equal(s.reps, 7);
  });

  test('без отметки RIR считается, что запас был 2', () => {
    assert.equal(next([set(60, 9, null), set(60, 9, null)]).kind, 'up');
  });

  test('вес и повторы строкой, в том числе с запятой', () => {
    assert.equal(next([set('62,5', '9')]).next, 65);
  });
});

describe('suggestion: какая история учитывается', () => {
  test('берётся та же неделя ближайшего прошлого цикла', () => {
    const logs = { '1|2|e1': log([set(50, 9)]), '2|2|e1': log([set(60, 9)]), '3|1|e1': log([set(99, 9)]) };
    const s = suggestion(logs, 3, 2, EX);
    assert.equal(s.cycle, 2);
    assert.equal(s.base, 60);
  });

  test('пропущенный цикл перешагивается', () => {
    assert.equal(suggestion({ '1|2|e1': log([set(50, 9)]) }, 4, 2, EX).cycle, 1);
  });

  test('разминка, невыполненные и пустые подходы не учитываются', () => {
    const s = suggestion({ '1|2|e1': log([
      set(100, 9, 2, { wu: true }), set(90, 9, 2, { done: false }), set('', 9), set(80, 0), set(60, 9),
    ]) }, 2, 2, EX);
    assert.equal(s.base, 60);
    assert.equal(s.sets.length, 1);
  });

  test('замены, облегчённые тренировки и разгрузки пропускаются', () => {
    const logs = {
      '1|2|e1': log([set(50, 9)]),
      '2|2|e1': log([set(20, 9)], { sub: 'x' }),
      '3|2|e1': log([set(30, 9)], { light: true }),
      '4|2|e1': log([set(40, 9)]),
    };
    assert.equal(suggestion(logs, 5, 2, EX, new Set(['4|2'])).base, 50);
  });

  test('чужие упражнения не влияют', () => {
    assert.equal(suggestion({ '1|2|e2': log([set(60, 9)]) }, 2, 2, EX), null);
  });
});

describe('suggestion: такой недели цикла ещё не было', () => {
  const w1 = { '1|1|e1': log([set(60, 12), set(60, 12)]) };

  test('записана только первая неделя: дальше вес растёт под меньшие повторы', () => {
    const s2 = suggestion(w1, 1, 2, EX), s3 = suggestion(w1, 1, 3, EX);
    assert.deepEqual([s2.kind, s2.next, s2.reps], ['est', 65, 8]);
    assert.deepEqual([s3.kind, s3.next, s3.reps], ['est', 70, 5]);
  });

  test('недели 2 и 3 пропущены целиком: в следующем цикле вес есть на каждой неделе', () => {
    assert.deepEqual([1, 2, 3].map(w => suggestion(w1, 2, w, EX).next), [62.5, 65, 70]);
  });

  test('расчёт идёт от последней записи, а замены, облегчённые и разгрузки не считаются', () => {
    const logs = { ...w1, '2|1|e1': log([set(70, 12)]), '2|2|e1': log([set(20, 9)], { light: true }) };
    assert.equal(suggestion(logs, 2, 3, EX).base, 70);
    assert.equal(suggestion(logs, 2, 3, EX, new Set(['2|1'])).base, 60);
  });

  test('записи более поздних недель не учитываются', () => {
    assert.equal(suggestion({ '2|2|e1': log([set(60, 8)]) }, 1, 2, EX), null);
  });

  test('тяжёлая первая неделя: повторов меньше, но вес всё равно прибавляется', () => {
    const plan = (rir, ex = EX) => { const s = suggestion({ '1|1|e1': log(Array(4).fill(set(50, 10, rir))) }, 1, 2, ex); return [s.next, s.reps]; };
    assert.deepEqual(plan(2), [52.5, 8]);
    assert.deepEqual(plan(1), [52.5, 8]);
    assert.deepEqual(plan(0), [52.5, 7]);
    // шаг слишком крупный: вес прежний, зато повторов столько, чтобы не стало легче
    assert.deepEqual(plan(1, { ...EX, step: 10 }), [50, 9]);
  });

  test('когда повторов на неделе меньше, план никогда не легче прошлой тренировки', () => {
    for (const w of [8, 20, 50, 100]) for (const r of [9, 10, 12]) for (const rir of [0, 1, 2, 3]) for (const step of [1.25, 2.5, 5, 10]) {
      const s = suggestion({ '1|1|e1': log([set(w, r, rir)]) }, 1, 3, { ...EX, step });
      assert.ok(s.next > w || s.reps === 6, `${w}×${r}, запас ${rir}, шаг ${step}: ${s.next}×${s.reps}`);
    }
  });

  test('повторов стало больше: вес ниже, но не ноль', () => {
    assert.equal(suggestion({ '1|2|e1': log([set(100, 8)]) }, 2, 1, EX).next, 92.5);
    assert.equal(suggestion({ '1|2|e1': log([set(1, 8)]) }, 2, 1, EX).next, 1);
  });

  test('одинаковый диапазон каждую неделю: обычная прогрессия от прошлой недели', () => {
    applyPer({ preset: 'flat' });
    const s = suggestion({ '1|1|e1': log([set(60, 12), set(60, 12)]) }, 1, 2, EX);
    assert.deepEqual([s.kind, s.next, s.reps, s.week], ['up', 62.5, 8, 1]);
  });
});

describe('suggestion: старт нового цикла', () => {
  test('без истории недели 1: 92,5% от пика последней недели с округлением до шага', () => {
    const s = suggestion({ '1|3|e1': log([set(100, 5), set(95, 5)]) }, 2, 1, EX);
    assert.equal(s.kind, 'start');
    assert.equal(s.base, 100);
    assert.equal(s.next, 92.5);
    assert.equal(s.reps, 10);
  });

  test('с историей недели 1: не выше 95% пика', () => {
    const s = suggestion({ '1|1|e1': log([set(95, 12)]), '1|3|e1': log([set(100, 5)]) }, 2, 1, EX);
    assert.equal(s.kind, 'start');
    assert.equal(s.next, 95);
  });

  test('обычная прогрессия ниже потолка не меняется', () => {
    const s = suggestion({ '1|1|e1': log([set(80, 12)]), '1|3|e1': log([set(100, 5)]) }, 2, 1, EX);
    assert.equal(s.kind, 'up');
    assert.equal(s.next, 82.5);
  });

  test('последняя неделя с заменой или разгрузкой пиком не считается', () => {
    assert.equal(suggestion({ '1|3|e1': log([set(100, 5)], { sub: 'x' }) }, 2, 1, EX), null);
    assert.equal(suggestion({ '1|3|e1': log([set(100, 5)]) }, 2, 1, EX, new Set(['1|3'])), null);
  });

  test('облегчённая тренировка на последней неделе не занижает старт', () => {
    // Обычный вес недели 1 — 80 кг, на последней неделе была облегчённая тренировка с 40 кг.
    const light = log([set(40, 5)], { light: true });
    const s = suggestion({ '1|1|e1': log([set(80, 12)]), '1|3|e1': light }, 2, 1, EX);
    assert.equal(s.kind, 'up');
    assert.equal(s.next, 82.5);
    // Другой истории нет: подсказки нет, как после замены или разгрузки.
    assert.equal(suggestion({ '1|3|e1': light }, 2, 1, EX), null);
  });

  test('плановая разгрузочная неделя пропускается: пик берётся с недели перед ней', () => {
    applyPer({ preset: 'wave4' });
    const s = suggestion({ '1|3|e1': log([set(100, 5)]), '1|4|e1': log([set(50, 10)]) }, 2, 1, EX);
    assert.equal(s.base, 100);
  });
});

describe('малый вес при крупном шаге', () => {
  test('старт цикла без истории недели 1: вес не 0 и не выше пика', () => {
    assert.equal(suggestion({ '1|3|e1': log([set(1, 5)]) }, 2, 1, EX).next, 1);
  });

  test('старт цикла с историей недели 1: вес не 0 и не выше пика', () => {
    assert.equal(suggestion({ '1|1|e1': log([set(1, 12)]), '1|3|e1': log([set(1, 5)]) }, 2, 1, EX).next, 1);
  });

  test('stepDown: обычный вес снижается до шага, малый остаётся прежним', () => {
    assert.equal(stepDown(100, 0.85, 2.5), 85);
    assert.equal(stepDown(10, 0.85, 2.5), 7.5);
    assert.equal(stepDown(1, 0.85, 2.5), 1);
    assert.equal(stepDown(1.36, 0.85, 5), 1.36);
  });
});
