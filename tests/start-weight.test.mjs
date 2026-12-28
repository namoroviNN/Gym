import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { START_KG, startFrom } from './load-app.mjs';

const NOW = '2026-12-28';
const lib = (id, name, eq, w) => ({ id, name, eq, w });
const SQUAT = lib('squat', 'Squat', 'barbell', { quads: 100, glutes: 50, add: 30 });
const PRESS = lib('leg-press', 'Leg press', 'machine', { quads: 100, glutes: 50, add: 30 });
const EXT = lib('leg-extension', 'Leg extension', 'machine', { quads: 100 });
const CURL = lib('barbell-curl', 'Barbell curl', 'barbell', { biceps: 100 });
const set = (w, r, rir = 2, more = {}) => ({ w, r, rir, done: true, wu: false, ...more });
const past = (l, sets, d = '2026-12-27', more = {}) => ({ key: l.id, name: l.name, lib: l, grip: '', d, sets, ...more });
const goal = (l, more = {}) => ({ key: l.id, lib: l, grip: '', step: 2.5, ...more });
const guess = (list, l, more) => startFrom(list, goal(l, more), 10, 12, NOW);

describe('стартовый вес по похожим упражнениям', () => {
  test('разгибания ног после приседа: осторожно, кратно шагу, с указанием источника', () => {
    const g = guess([past(SQUAT, [set('100', '8'), set('100', '8')])], EXT);
    // 100 × (8 + 2 в запасе) — максимум 133,3; × 95/131 × 0,75 = 72,5; под 11 повторов и запас 2 — 50,6
    assert.deepEqual(g, { kg: 50, reps: 11, same: false, from: [{ name: 'Squat', w: 100, r: 8 }] });
  });

  test('нет записей на эту мышцу — нет и подсказки', () => {
    assert.equal(guess([], EXT), null);
    assert.equal(guess([past(CURL, [set(40, 10)])], EXT), null);
    assert.equal(guess([past(SQUAT, [set(60, 10, 2, { wu: true })])], EXT), null, 'разминка не в счёт');
    assert.equal(guess([past(SQUAT, [set(100, 8)], '2025-06-01')], EXT), null, 'слишком давно');
  });

  test('то же упражнение в другом дне важнее похожих', () => {
    const g = guess([past(SQUAT, [set(200, 8)]), past(EXT, [set(40, 11)])], EXT);
    assert.deepEqual([g.kg, g.same, g.from.length], [40, true, 1]);
  });

  test('своё упражнение не из библиотеки узнаётся только по названию', () => {
    const own = { key: 'n|мой станок', lib: null, grip: '', step: 2.5 };
    assert.equal(startFrom([past(SQUAT, [set(100, 8)])], own, 10, 12, NOW), null);
    assert.equal(startFrom([{ key: own.key, name: 'Мой станок', lib: null, grip: '', d: NOW, sets: [set(30, 11)] }], own, 10, 12, NOW).kg, 30);
  });

  test('лёгкая тренировка не занижает силу', () => {
    const heavy = past(SQUAT, [set(100, 8)], '2026-12-20');
    assert.equal(guess([heavy, past(SQUAT, [set(60, 8)])], EXT).kg, guess([heavy], EXT).kg);
  });

  test('движение того же типа весит больше, источников не больше трёх', () => {
    const g = guess([past(SQUAT, [set(100, 8)]), past(EXT, [set(50, 10)])], PRESS);
    assert.deepEqual(g.from.map(x => x.name), ['Squat', 'Leg extension']);
    assert.ok(g.kg > 0 && g.kg % 2.5 === 0);
  });

  test('с весом тела, с противовесом и одной рукой не считаем', () => {
    const l = lib('lat-pulldown', 'Lat pulldown', 'cable', { lats: 100, biceps: 50, upback: 40 }), list = [past(l, [set(60, 10)])];
    assert.equal(guess(list, lib('pull-ups', 'Pull-ups', 'body', l.w)), null);
    assert.equal(guess(list, lib('a', 'Assisted pull-up machine', 'machine', l.w)), null);
    assert.equal(guess(list, l, { grip: 'single' }), null);
    assert.ok(guess(list, l, { grip: 'wide' }).kg < guess(list, l).kg, 'другой хват — с запасом');
  });

  test('все названия в таблице есть в библиотеке', () => {
    const src = readFileSync(new URL('../src/500-deload-logic.jsx', import.meta.url), 'utf8');
    for (const n of Object.keys(START_KG)) assert.ok(src.includes(`L(i18k("${n}"), `), n);
  });
});
