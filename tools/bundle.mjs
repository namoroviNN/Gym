/* Сборка приложения из ENTRY:
     app.<отпечаток>.js   код приложения без немецкого словаря
     de.<отпечаток>.json  немецкий словарь (RES.de), приложение скачивает его отдельно
   и ссылки на оба файла в index.html и sw.js. Отпечаток — первые 10 знаков SHA-1 содержимого.

   npm run bundle             собрать и обновить файлы
   npm run bundle -- --force  то же, даже если в исходнике нет многого из того, что есть в текущей сборке
   npm run bundle:check       ничего не менять, только проверить, что сборка соответствует исходнику */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'acorn';
import { build, transform } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = 'app.jsx';
const MODULES = false; /* включить, когда ENTRY начнёт подключать другие файлы через import */
const TARGET = 'es2018';
const LOST_LIMIT = 20; /* столько имён верхнего уровня может пропасть при обычной правке */

const APP_REF = /\/app\.[0-9a-f]{10}\.js/g;
const DE_REF = /\/de\.[0-9a-f]{10}\.json/g;
const CACHE_REF = /'gym-diary-[0-9a-f]{10}'/g;
const BUILT_FILE = /^(app\.[0-9a-f]{10}\.js|de\.[0-9a-f]{10}\.json)$/;

const file = name => join(ROOT, name);
const read = name => readFileSync(file(name), 'utf8');
const hashOf = data => createHash('sha1').update(data).digest('hex').slice(0, 10);
const parseJs = code => parse(code, { ecmaVersion: 'latest' }).body;

function fail(message) {
  console.error(message);
  process.exit(1);
}

/* Ровно одна замена: если разметка поменялась, лучше остановиться, чем выложить страницу со старой ссылкой */
function replaceOnce(name, text, pattern, value) {
  const found = (text.match(pattern) || []).length;
  if (found !== 1) fail(`${name}: ожидалась одна ссылка ${pattern}, найдено ${found}`);
  return text.replace(pattern, () => value);
}

function declarations(code) {
  return parseJs(code).flatMap(node => (node.type === 'VariableDeclaration' ? node.declarations : node.type === 'FunctionDeclaration' ? [node] : []));
}
const names = code => declarations(code).map(d => d.id.name).filter(Boolean);

/* Вырезает словарь RES.de из кода: в приложении остаётся de: {}, сам словарь уходит в JSON */
function splitGerman(code) {
  const res = declarations(code).find(d => d.id.name === 'RES');
  const de = res?.init?.properties?.find(p => (p.key?.name ?? p.key?.value) === 'de')?.value;
  if (de?.type !== 'ObjectExpression') fail(`${ENTRY}: не найден словарь RES.de`);
  const dict = new Function(`return ${code.slice(de.start, de.end)}`)();
  if (!Object.keys(dict).length) fail(`${ENTRY}: словарь RES.de пустой`);
  return { code: `${code.slice(0, de.start)}{}${code.slice(de.end)}`, json: JSON.stringify(dict) };
}

/* Шаг 1: JSX -> обычный скрипт. React и ReactDOM остаются глобальными, из vendor.js */
const joined = await build({
  entryPoints: [file(ENTRY)], absWorkingDir: ROOT, write: false, logLevel: 'warning',
  ...(MODULES ? { bundle: true, format: 'esm', treeShaking: false } : {}), charset: 'utf8', target: TARGET, jsx: 'transform',
});
/* Шаг 2: отделить немецкий. Шаг 3: сжать */
const { code: plain, json } = splitGerman(joined.outputFiles[0].text);
const { code } = await transform(`"use strict";\n${plain}`, { minify: true, charset: 'utf8', target: TARGET });

const version = hashOf(code);
const appName = `app.${version}.js`;
const deName = `de.${hashOf(json)}.json`;

let html = replaceOnce('index.html', read('index.html'), APP_REF, `/${appName}`);
html = replaceOnce('index.html', html, DE_REF, `/${deName}`);
let sw = replaceOnce('sw.js', read('sw.js'), APP_REF, `/${appName}`);
sw = replaceOnce('sw.js', sw, DE_REF, `/${deName}`);
sw = replaceOnce('sw.js', sw, CACHE_REF, `'gym-diary-${version}'`);

const output = new Map([[appName, code], [deName, json], ['index.html', html], ['sw.js', sw]]);
const old = readdirSync(ROOT).filter(name => BUILT_FILE.test(name) && !output.has(name));

/* Всё, что Service Worker кладёт в кэш, должно лежать рядом: сам он пропажу молча пропустит */
const precache = sw.match(/const PRECACHE = \[([^\]]*)\]/);
if (!precache) fail('sw.js: не найден список PRECACHE');
for (const [, path] of precache[1].matchAll(/'\/([^']+)'/g)) {
  if (!output.has(path) && !existsSync(file(path))) fail(`sw.js: в PRECACHE указан ${path}, но файла нет`);
}

if (process.argv.includes('--check')) {
  const stale = [...output].filter(([name, text]) => !existsSync(file(name)) || read(name) !== text).map(([name]) => name).concat(old);
  if (stale.length) fail(`Сборка не соответствует ${ENTRY}: ${stale.join(', ')}`);
  console.log(`${appName}, ${deName}: сборка соответствует ${ENTRY}`);
} else {
  /* Защита от отката: если исходник старее выложенной сборки, в нём не будет многих её функций */
  const has = new Set(names(code));
  const lost = old.filter(name => name.startsWith('app.')).flatMap(name => names(read(name))).filter(name => !has.has(name));
  if (lost.length > LOST_LIMIT && !process.argv.includes('--force')) {
    fail(`Остановлено, файлы не изменены: в ${ENTRY} нет ${lost.length} функций и констант из текущей сборки (${lost.slice(0, 8).join(', ')}…).\n`
      + `Похоже, ${ENTRY} старее выложенного приложения. Если так и задумано: npm run bundle -- --force`);
  }
  for (const [name, text] of output) writeFileSync(file(name), text);
  for (const name of old) unlinkSync(file(name));
  console.log(`${ENTRY} -> ${appName}, ${deName}` + (old.length ? `; удалены ${old.join(', ')}` : ''));
}
