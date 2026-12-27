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

test('у каждого домашнего упражнения есть схема и немецкий перевод', () => {
  const text = part(read('src/420-home-library.jsx'), 'const HOME_LIB = [', '\n];'), str = "'((?:[^'\\\\]|\\\\.)*)'";
  const rows = [...text.matchAll(new RegExp(`^ {2}HX\\('(\\w+)', '\\w+', ${str}, ${str}, (?:${str}|"([^"]*)"), '\\w+', '\\w+', \\d+, \\d+, ${str}, ${str}(?:, '(\\w*)')?\\)`, 'gm'))];
  assert.equal(rows.length, text.split('\n').filter(l => l.startsWith('  HX(')).length);
  assert.equal(new Set(rows.map(m => m[1])).size, rows.length);
  assert.equal(new Set(rows.map(m => m[2])).size, rows.length);
  const src = read('src/230-exercise-pictures.jsx'), of = part(src, 'const POSE_OF = {', '\n');
  const poses = new Set([...part(src, 'const POSE = {', '\n};').matchAll(/^ {2}(\w+): \{a:/gm)].map(m => m[1]));
  for (const [, , name, en, lib, lib2, , tip, pose] of rows) {
    assert.ok(pose ? poses.has(pose) : of.includes(`"${lib || lib2}": '`), `${name}: нет схемы`);
    for (const k of [en, tip]) assert.ok(de[k.replace(/\\'/g, "'")], `${name}: нет перевода «${k}»`);
  }
});

test('подписи под схемами: упражнение есть в библиотеке, текст переведён', () => {
  const src = read('src/230-exercise-pictures.jsx'), pairs = s => [...s.matchAll(/\['([^']+)', '([^']+)'\]/g)].map(m => m[2]);
  const note = part(src, 'const POSE_NOTE = {', '\n};'), view = part(src, 'const VIEW_NOTE = {', '\n');
  for (const [, n] of note.matchAll(/"([^"]+)": \[/g)) assert.ok(LIB.some(l => l.name === n), `нет упражнения ${n}`);
  for (const k of [...pairs(note), ...pairs(view)]) assert.ok(de[k], `нет перевода «${k}»`);
});

test('схема показывает то, что обещает название', () => {
  const of = part(read('src/230-exercise-pictures.jsx'), 'const POSE_OF = {', '\n'), pose = n => of.split(`"${n}": '`)[1].split("'")[0];
  assert.notEqual(pose('Incline dumbbell flyes'), pose('Dumbbell flyes'));
  assert.notEqual(pose('Dumbbell squeeze press'), pose('Close-grip bench press'));
  assert.notEqual(pose('Suitcase carry'), pose("Farmer's walk"));
  assert.notEqual(pose('Cross-body hammer curl'), pose('Hammer curl'));
});

test('второй вид в крупном окне: обе позы нарисованы, виды разные и переведены', () => {
  const src = read('src/230-exercise-pictures.jsx'), names = part(src, 'const VIEW_NAME = {', '\n'), of = part(src, 'const POSE_OF = {', '\n');
  const rows = [...part(src, 'const POSE_VIEW2 = {', '\n};').matchAll(/(?:(\w+)|"([^"]+)"): \['(\w+)', '(\w+)', '(\w+)'\]/g)];
  assert.ok(rows.length > 40);
  for (const [, pose, name, view, second, view2] of rows) {
    if (name) assert.ok(LIB.some(l => l.name === name), `нет упражнения ${name}`);
    for (const p of [pose || of.split(`"${name}": '`)[1].split("'")[0], second]) assert.match(src, new RegExp(`\\n  ${p}: \\{a:.*b:\\{`), `${p}: нет начала и конца`);
    assert.notEqual(view, view2, `${pose || name}: оба вида одинаковые`);
    for (const v of [view, view2]) assert.ok(names.includes(`${v}: [`), `${second}: неизвестный вид ${v}`);
  }
  for (const [, en] of names.matchAll(/', '([^']+)'\]/g)) assert.ok(de[en], `нет перевода «${en}»`);
});

test('четыре схемы везде: у каждого упражнения зала и «Вне зала» два вида, в каждом начало и конец', () => {
  const src = read('src/230-exercise-pictures.jsx'), code = `${part(src, 'const POSE = {', '\n};')}\n};\n${part(src, 'const POSE_OF = {', '\n')}\n${part(src, 'const POSE_VIEW2 = {', '\n};')}\n};`;
  const { POSE, POSE_OF, POSE_VIEW2 } = Function(`${code}; return { POSE, POSE_OF, POSE_VIEW2 }`)();
  const home = [...read('src/420-home-library.jsx').matchAll(/ {2}HX\([^\n]*, '(\w+)'\),?\n/g)].map(m => m[1]).filter(k => POSE[k]);
  assert.ok(home.length >= 20);
  for (const k of new Set([...LIB.map(l => POSE_OF[l.name]), ...home])) {
    const v = POSE_VIEW2[k];
    assert.ok(v, `${k}: нет второго вида`);
    for (const p of [k, v[1]]) assert.ok(POSE[p] && POSE[p].b && Object.keys(POSE[p].b).length, `${p}: нет начала и конца`);
  }
});

test('схема не спорит с советом: наклон корпуса и противоположные рука с ногой', () => {
  const src = read('src/230-exercise-pictures.jsx'), of = part(src, 'const POSE_OF = {', '\n'), pose = n => of.split(`"${n}": '`)[1].split("'")[0];
  const get = n => Function(`return {${src.split(`\n  ${n}: {`)[1].split('\n')[0].replace(/^/, `${n}: {`)}}`)()[n];
  const lean = n => { const { s, p } = get(pose(n)).a; return s[0] - p[0]; };
  assert.ok(lean('Dip machine press') >= 7, '«Брусья» в тренажёре: корпус наклонён вперёд');
  assert.ok(Math.abs(lean('Triceps dip machine')) <= 3, 'разгибания на трицепс: корпус прямо');
  const dog = get('birdDog'), bike = get('bicycle');
  assert.ok(dog.b.w && dog.b.a2 && !dog.b.a, 'птица-собака: ближняя рука и дальняя нога');
  assert.ok(bike.b.a[0] > bike.b.a2[0], 'велосипед: локоть тянется к дальнему колену');
});

test('станки нарисованы как станки: Смит с рамой, рычаги с осью, у жима ногами каретка', () => {
  const src = read('src/230-exercise-pictures.jsx'), poses = part(src, 'const POSE = {', '\n};').split('\n');
  for (const l of poses.filter(l => /^ {2}\w*Smith\w*: \{a:/.test(l))) assert.match(l, /\['smithf?',/, `${l.trim().split(':')[0]}: нет рамы Смита`);
  for (const n of ['chestMach', 'incMach', 'dipMach', 'dipMachLean', 'rowLever', 'pulldownMach', 'legExt', 'legCurlLie', 'legCurlSeat']) assert.match(poses.find(l => l.startsWith(`  ${n}: {`)), /rig:\[\[/, `${n}: нет рычага с осью`);
  for (const n of ['legPress', 'legPress1', 'calfPress', 'hack']) assert.match(poses.find(l => l.startsWith(`  ${n}: {`)), /load:\[/, `${n}: нет каретки`);
});

test('анатомия: ни один сустав не выгнут в обратную сторону', () => {
  const src = read('src/230-exercise-pictures.jsx'), code = `${part(src, 'const POSE = {', '\n};')}\n};\n${part(src, 'const poseTurn = ', '\nfunction ExPose')}`;
  const { POSE, poseTurn, poseFace } = Function(`${code}; return { POSE, poseTurn, poseFace }`)();
  /* на виде сбоку рука, отведённая вбок или сложенная, выглядит иначе: гриф на спине, руки у головы или скрещены */
  const folded = new Set(['nordicRev', 'backExt', 'facePull', 'bicycle', 'shoulderTap', 'door', 'uprightCableSide']);
  const bad = [];
  for (const [n, P] of Object.entries(POSE)) for (const [st, q] of [['начало', P.a], ['конец', { ...P.a, ...P.b }]]) {
    if (!q.s || !q.p || P.nn) continue;
    const face = q.f || poseFace(P);
    for (const i of ['', '2']) {
      const e = q['e' + i], w = q['w' + i], k = q['k' + i], a = q['a' + i];
      if (e && w && P.at !== 's' && !folded.has(n) && poseTurn(q.s, e, w) * face < -2) bad.push(`${n}, ${st}: локоть${i}`);
      if (k && a && n !== 'figure4' && poseTurn(q.p, k, a) * face > 4.5) bad.push(`${n}, ${st}: колено${i}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('анатомия: руки, ноги и корпус не длиннее настоящих', () => {
  const POSE = Function(`${part(read('src/230-exercise-pictures.jsx'), 'const POSE = {', '\n};')}\n}; return POSE`)();
  /* наклон к зрителю укорачивает часть тела на рисунке, а длиннее своей кости она быть не может */
  const max = { torso: 38.5, upper: 19.5, fore: 19.2, thigh: 26.2, shin: 25.4 };
  const arm = (s, e, w) => [['upper', s, e], ['fore', e, w]], leg = (p, k, a) => [['thigh', p, k], ['shin', k, a]];
  const side = [['torso', 's', 'p'], ...arm('s', 'e', 'w'), ...arm('s', 'e2', 'w2'), ...leg('p', 'k', 'a'), ...leg('p', 'k2', 'a2')];
  const front = [...arm('sl', 'el', 'wl'), ...arm('sr', 'er', 'wr'), ...leg('pl', 'kl', 'al'), ...leg('pr', 'kr', 'ar')];
  const bad = [];
  for (const [n, P] of Object.entries(POSE)) for (const [st, q] of [['начало', P.a], ['конец', { ...P.a, ...P.b }]]) {
    for (const [bone, i, j] of q.sl ? front : side) {
      if (!q[i] || !q[j]) continue;
      const d = Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1]);
      if (d > max[bone]) bad.push(`${n}, ${st}: ${i}–${j} ${d.toFixed(1)}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('виды внутри группы мышц: каждое упражнение попадает в раздел, Смит в тренажёрах, гири отдельно', () => {
  const src = read('src/510-exercise-library.jsx'), ids = [...part(src, 'const KIND_KEYS = [', '\n').matchAll(/\['(\w+)',/g)].map(m => m[1]);
  assert.deepEqual(ids.slice(0, 3), ['barbell', 'dumbbell', 'kettle']);
  const kind = Function(`${src.match(/const libKind = .*;/)[0]} return libKind`)();
  assert.equal(kind({ name: 'Incline Smith machine press', eq: 'barbell' }), 'machine');
  assert.equal(kind({ name: 'Kettlebell swing', eq: 'kettle' }), 'kettle');
  const eqs = new Set([...read('src/500-deload-logic.jsx').matchAll(/ {2}L\(i18k\("[^"]+"\), "\w+", "(\w+)"/g)].map(m => m[1]));
  assert.ok(eqs.size >= 5);
  for (const e of eqs) assert.ok(ids.includes(e), `нет раздела для ${e}`);
});

test('мышцы на схемах: у каждой позы «Вне зала» без упражнения из библиотеки они заданы и есть на фигуре', () => {
  const fig = read('src/229-pose-figure.jsx'), map = read('src/540-body-map.jsx'), MUS = Function(`${part(fig, 'const POSE_MUS = {', '\n};')}\n}; return POSE_MUS`)();
  const poses = [...read('src/420-home-library.jsx').matchAll(/ {2}HX\([^\n]*?(?:, null|, ''), '\w+', '\w+', [^\n]*'(\w+)'\),?\n/g)].map(m => m[1]);
  assert.ok(poses.length >= 20);
  for (const p of poses) assert.ok(MUS[p] && Object.values(MUS[p]).some(v => v >= 80), `${p}: не заданы мышцы`);
  for (const w of Object.values(MUS)) for (const m of Object.keys(w)) assert.ok(new RegExp(`^ {4}${m}: ['"]M`, 'm').test(fig + map), `${m}: нет на фигуре`);
});
