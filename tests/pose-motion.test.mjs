import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POSE, poseAt, poseTime } from './load-app.mjs';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pair = P => [P.a, { ...P.a, ...P.b }], moving = Object.entries(POSE).filter(([, P]) => P.b);

test('в начале и в конце поза та же, что на схеме, а между ними все точки на месте', () => {
  for (const [name, P] of moving) {
    const [A, B] = pair(P);
    assert.equal(poseAt(A, B, 0), A); assert.equal(poseAt(A, B, 1), B);
    for (const t of [0.01, 0.25, 0.5, 0.75, 0.99]) for (const [k, v] of Object.entries(poseAt(A, B, t))) assert.ok([v].flat().every(Number.isFinite), `${name}: ${k}`);
  }
});
test('фигура не прыгает у начала и конца движения', () => {
  for (const [name, P] of moving) {
    const [A, B] = pair(P), a = poseAt(A, B, 0.001), b = poseAt(A, B, 0.999);
    for (const k of Object.keys(A)) if (Array.isArray(A[k])) { assert.ok(dist(a[k], A[k]) < 3, `${name}: ${k} в начале`); assert.ok(dist(b[k], B[k]) < 3, `${name}: ${k} в конце`); }
  }
});
test('руки и ноги, которые стоят на месте, не скользят', () => {
  for (const [name, k] of [['squat', 'a'], ['pushUp', 'w'], ['pullup', 'wl'], ['pullup', 'wr'], ['deadlift', 'a'], ['rdl', 'a']]) {
    const [A, B] = pair(POSE[name]);
    for (const t of [0.25, 0.5, 0.75]) assert.ok(dist(poseAt(A, B, t)[k], A[k]) < 5, `${name}: ${k}`);
  }
});
test('движение идёт туда и обратно по кругу', () => {
  assert.equal(poseTime(0), 0); assert.equal(poseTime(2000), 1); assert.equal(poseTime(3800), 0);
  assert.ok(Math.abs(poseTime(1250) - 0.5) < 0.01);
});
