import test from 'node:test';
import assert from 'node:assert/strict';
import { bodyParts } from './load-app.mjs';

test('шраги идут в трапецию, а не в верх спины', () => {
  const o = bodyParts('шраги со штангой | barbell shrug', { upback: 100 });
  assert.equal(o.traps, 100);
  assert.ok(o.upback < 50);
});

test('сведение ног нагружает внутреннюю часть бедра, а не ягодицы', () => {
  assert.deepEqual(bodyParts('сведение ног в тренажере', { glutes: 30, hams: 30 }), { add: 100 });
});

test('отведение ног идёт в бок бедра, отведение назад остаётся ягодицам', () => {
  assert.equal(bodyParts('отведение ног в тренажере', { glutes: 100 }).abd, 100);
  assert.equal(bodyParts('отведение ноги назад в кроссовере | cable glute kickback', { glutes: 100 }).abd, undefined);
});

test('сведение рук не считается сведением ног', () => {
  assert.deepEqual(bodyParts('сведение рук в тренажере', { chest: 100, fdelt: 30 }), { chest: 100, fdelt: 30 });
});

test('косые: повороты и боковая планка прямые, обычные скручивания частично', () => {
  assert.equal(bodyParts('русские скручивания | russian twist', { abs: 100 }).obl, 100);
  assert.equal(bodyParts('боковая планка | side plank', { abs: 100, glutes: 30 }).obl, 100);
  const c = bodyParts('скручивания | crunches', { abs: 100 });
  assert.equal(c.abs, 100);
  assert.ok(c.obl < 50);
});

test('румынская тяга не считается тяжёлой работой трапеции, обычная становая считается частично', () => {
  assert.equal(bodyParts('румынская тяга | romanian deadlift', { hams: 100, glutes: 60, lback: 40 }).traps, undefined);
  assert.equal(bodyParts('становая тяга | deadlift', { hams: 100, glutes: 60, lback: 40 }).traps, 50);
});

test('отведения с гантелью в наклоне в сторону остаются плечам, а не косым', () => {
  assert.deepEqual(bodyParts('отведения с гантелью в наклоне в сторону | lean-away dumbbell lateral raise', { sdelt: 100 }), { sdelt: 100 });
});

test('уже поделённые доли при повторном проходе не меняются', () => {
  for (const [t, w] of [
    ['шраги | barbell shrug', { upback: 100 }], ['прогулка фермера', { upback: 100, abs: 60, fore: 70 }],
    ['сведение ног', { glutes: 30, hams: 30 }], ['отведение ноги на блоке', { glutes: 100 }],
    ['боковая планка | side plank', { abs: 100, glutes: 30 }], ['присед | squat', { quads: 100, glutes: 50 }],
    ['тяга к подбородку | upright row', { sdelt: 100, upback: 60 }], ['тяга сумо | sumo deadlift', { glutes: 100, quads: 60, upback: 40 }],
  ]) { const once = bodyParts(t, w); assert.deepEqual(bodyParts(t, once), once, t); }
});
