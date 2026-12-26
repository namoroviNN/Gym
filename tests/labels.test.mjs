import test from 'node:test';
import assert from 'node:assert/strict';
import { fmtD, fE, UNIT } from './load-app.mjs';

const Y = new Date().getFullYear();

test('дата: день и месяц словом, год только у прошлых и будущих лет', () => {
  assert.equal(fmtD(`${Y}-03-05`), 'Mar 5');
  assert.equal(fmtD(`${Y - 1}-03-05`), `Mar 5, ${Y - 1}`);
  assert.equal(fmtD(''), '—');
});

test('рассчитанный вес округляется до десятых, в фунтах до половины', () => {
  assert.equal(fE(66.6667), '66.7');
  assert.equal(fE(60), '60');
  assert.equal(fE(NaN), '—');
  UNIT.sys = 'imperial';
  assert.equal(fE(66.6667), '147');
  UNIT.sys = 'metric';
});
