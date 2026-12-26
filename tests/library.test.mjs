import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Библиотека собрана из нескольких файлов: легко добавить упражнение и забыть картинку, мышцы или перевод.
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const part = (s, from, to) => s.slice(s.indexOf(from), s.indexOf(to, s.indexOf(from)));
const text = part(read('src/500-deload-logic.jsx'), 'const LIB = [', '\n];');
const LIB = [...text.matchAll(/ {2}L\(i18k\("(.*?)"\), "(\w+)", "(\w+)", [\d.]+, i18k\("(.*?)"\), i18k\("(.*?)"\)\)/g)].map(([, name, group, eq, about, tip]) => ({ name, group, eq, about, tip }));
const ru = { ...Object.fromEntries(JSON.parse(read('i18n/master.json'))), ...JSON.parse(read('i18n/manual_ru.json')) };
const de = JSON.parse(read('i18n/de.json'));

test('все строки библиотеки разобраны, названия не повторяются', () => {
  assert.equal(LIB.length, text.split('\n').filter(l => l.startsWith('  L(')).length);
  assert.equal(new Set(LIB.map(l => l.name.toLowerCase())).size, LIB.length);
  assert.equal(new Set(LIB.map(l => ru[l.name])).size, LIB.length);
});

test('у каждого упражнения есть перевод названия, описания и совета', () => {
  for (const l of LIB) for (const k of [l.name, l.about, l.tip]) assert.ok(ru[k] && de[k], `${l.name}: нет перевода «${k}»`);
});

test('у каждого упражнения есть схема, и она нарисована', () => {
  const src = read('src/230-exercise-pictures.jsx'), of = part(src, 'const POSE_OF = {', '\n');
  const poses = new Set([...part(src, 'const POSE = {', '\n};').matchAll(/^ {2}(\w+): \{a:/gm)].map(m => m[1]));
  for (const l of LIB) {
    const m = of.split(`"${l.name}": '`)[1];
    assert.ok(m && poses.has(m.split("'")[0]), `${l.name}: нет схемы`);
  }
});

test('у каждого упражнения записаны мышцы', () => {
  const src = read('src/450-charts-muscles.jsx');
  for (const l of LIB) assert.ok(src.includes(`"${l.name}": {`) || src.includes(`["${l.name}", {`), `${l.name}: нет мышц`);
});
