// Единственное место, которое знает, где лежит код приложения.
// Тесты берут функции только отсюда: если код переедет, меняется один этот файл.
//
// Приложение целиком в Node не запустить: там JSX и обращения к браузеру. Поэтому отсюда
// берутся только нужные объявления верхнего уровня, без изменений, прямо из текста файлов src/.
import { readFileSync, readdirSync } from 'node:fs';

// Части склеиваются по порядку имён, так же как при сборке.
const SRC = new URL('../src/', import.meta.url);

const NAMES = [
  // числа и единицы веса
  'num', 'fmtN', 'UNIT', 'KG_LBS', 'wUnit', 'wLab', 'r3', 'formatWeight', 'fW',
  // подписи: дата и рассчитанный вес
  'fmtD', 'fE',
  // доли мышц на карте
  'bodyParts',
  // отдых мышц
  'pad', 'toStr', 'addDays', 'dayDiff', 'restDays', 'muscleRest', 'muscleWeeks',
  // одно упражнение под разными номерами
  'mergeByName',
  // что было в каждый день
  'programSets', 'allDays', 'homeDone', 'dayWorkouts', 'outDays',
  // похожие записи
  'isWarmupSet', 'COPY_DAYS', 'copyKey', 'findCopies',
  // недели цикла
  'PER_MAXW', 'PER_TYPES', 'PER_PRESETS', 'cloneW', 'normPer', 'PER', 'perFlat', 'WEEKS', 'applyPer', 'NW',
  // подсказка веса
  'tpl', 'e1rm', 'lk', 'prevInfo', 'lastInfo', 'EST_RIR', 'estWeight', 'roundStep', 'stepDown', 'suggestion',
  // стартовый вес по похожим упражнениям
  'START_KG', 'START', 'isoLift', 'topMus', 'liftMax', 'startFrom',
  // обновление старых данных
  'renameOld', 'migrate',
  // блины на штангу
  'PLATES', 'BAR_MAX', 'platesFor', 'normPlates',
  // снятая галочка
  'BACK_MS', 'markOf', 'laterDone', 'unmarked', 'unmarkSets', 'canRetick', 'healSets', 'lastMark',
  // сон из заметок
  'sleepHours', 'noteSleep', 'sleepAvg',
  // убранное и снова добавленное упражнение
  'anyDoneLog', 'prevOf', 'exsAll', 'sameEx', 'reviveEx',
  // импорт CSV
  'parseCsvText', 'MON', 'SLASH_DATE', 'monthFirst', 'impDate', 'parseWorkoutCsv',
];

// Объявление верхнего уровня: от строки с именем до следующей строки без отступа.
// Строки, начинающиеся с закрывающей скобки, ещё относятся к нему.
function declaration(lines, name) {
  const re = new RegExp(`^(?:const|let|function) ${name}\\b`);
  const start = lines.findIndex(l => re.test(l));
  if (start < 0) throw new Error(`В src/ не найдено объявление ${name}: обновите tests/load-app.mjs`);
  let end = start + 1;
  while (end < lines.length && (lines[end] === '' || /^[\s})\]]/.test(lines[end]))) end++;
  return lines.slice(start, end).join('\n');
}

const lines = readdirSync(SRC).filter(f => f.endsWith('.jsx')).sort()
  .flatMap(f => readFileSync(new URL(f, SRC), 'utf8').split(/\r?\n/));
const code = [
  "'use strict';",
  // Вместо словарей: английский текст с подстановкой значений.
  "const i18t = (key, v) => key.replace(/\\{\\{\\s*(\\w+)\\s*\\}\\}/g, (m, k) => v && v[k] != null ? String(v[k]) : m);",
  "const LOC = () => 'en-US';",
  'const RQ = (ru, en) => en;',
  ...NAMES.map(n => declaration(lines, n)),
  'applyPer(null);',
  'return { suggestion, stepDown, renameOld, migrate, parseWorkoutCsv, applyPer, WEEKS, platesFor, normPlates, unmarkSets, canRetick, healSets, lastMark, sleepHours, sleepAvg, fmtD, fE, bodyParts, muscleRest, muscleWeeks, mergeByName, findCopies, reviveEx, dayWorkouts, outDays, UNIT, START_KG, startFrom };',
].join('\n');

export const { suggestion, stepDown, renameOld, migrate, parseWorkoutCsv, applyPer, WEEKS, platesFor, normPlates, unmarkSets, canRetick, healSets, lastMark, sleepHours, sleepAvg, fmtD, fE, bodyParts, muscleRest, muscleWeeks, mergeByName, findCopies, reviveEx, dayWorkouts, outDays, UNIT, START_KG, startFrom } = new Function(code)();
