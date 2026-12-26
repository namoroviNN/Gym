import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from './load-app.mjs';

const set = (w, r, more = {}) => ({ w, r, rir: 2, done: true, d: '2025-01-10', ...more });
const EMPTY_WU = { w: '', r: '', rir: null, done: false, d: null, wu: true };
const EMPTY_WORK = { w: '', r: '', rir: 2, done: false, d: null, wu: false };

describe('migrate: старые данные (v1)', () => {
  test('добавляются 2 разминочных подхода, рабочие дополняются до 4', () => {
    const a = set(60, 10), b = set(60, 9);
    const out = migrate({ v: 1, logs: { '1|1|e1': { sets: [a, b] } } });
    assert.equal(out.v, 2);
    assert.deepEqual(out.logs['1|1|e1'].sets, [EMPTY_WU, EMPTY_WU, a, b, EMPTY_WORK, EMPTY_WORK]);
  });

  test('ни один записанный подход не теряется, даже если их больше 4', () => {
    const sets = [1, 2, 3, 4, 5, 6].map(i => set(60 + i, 10));
    const out = migrate({ v: 1, logs: { k: { sets } } }).logs.k.sets;
    assert.equal(out.length, 8);
    assert.deepEqual(out.slice(2), sets);
  });

  test('запись, где разминка уже есть, не меняется', () => {
    const e = { sets: [set(30, 10, { wu: true }), set(60, 10)] };
    assert.deepEqual(migrate({ v: 1, logs: { k: e } }).logs.k, e);
  });

  test('пустые записи не меняются', () => {
    const logs = { a: { sets: [] }, b: null, c: { note: 'x' } };
    assert.deepEqual(migrate({ v: 1, logs }).logs, logs);
  });

  test('остальные поля записи и дневника сохраняются', () => {
    const out = migrate({ v: 1, cycle: 3, notes: [{ t: 'x' }], logs: { k: { sub: 'y', note: 'n', sets: [set(60, 10)] } } });
    assert.equal(out.cycle, 3);
    assert.deepEqual(out.notes, [{ t: 'x' }]);
    assert.equal(out.logs.k.sub, 'y');
    assert.equal(out.logs.k.note, 'n');
  });

  test('исходные данные не изменяются', () => {
    const src = { v: 1, logs: { k: { sets: [set(60, 10)] } } };
    const copy = structuredClone(src);
    migrate(src);
    assert.deepEqual(src, copy);
  });

  test('данные без номера версии считаются старыми', () => {
    assert.equal(migrate({ logs: {} }).v, 2);
  });
});

describe('migrate: новые данные', () => {
  test('v2 возвращается как есть', () => {
    const s = { v: 2, logs: { k: { sets: [set(60, 10)] } } };
    assert.equal(migrate(s), s);
  });

  test('повторный запуск ничего не добавляет', () => {
    const once = migrate({ v: 1, logs: { k: { sets: [set(60, 10)] } } });
    assert.deepEqual(migrate(once), once);
  });
});

describe('migrate: найденные ошибки', () => {
  test('один повреждённый подход не должен ронять обновление', { todo: 'ОШИБКА 1: TypeError, после которого load() открывает пустой дневник' }, () => {
    const out = migrate({ v: 1, logs: { bad: { sets: [null, set(60, 10)] }, ok: { sets: [set(50, 10)] } } });
    assert.ok(out.logs.ok.sets.some(x => x.w === 50));
  });
});
