/* Сборка GymOtrYAd.
   node build.mjs          — собрать из частей src/*.jsx (app.jsx при этом перезаписывается)
   node build.mjs app.jsx  — собрать из одного файла app.jsx (папка src не участвует)
   Результат — готовый сайт в корне репозитория, откуда его берёт Vercel: app.<hash>.js, de.<hash>.json, app.css, index.html, sw.js */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), need = createRequire(import.meta.url);
const at = (...p) => path.join(ROOT, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8').replace(/\r\n/g, '\n');
const json = f => JSON.parse(read('i18n', f)), save = (p, s) => fs.writeFileSync(at(...p), s);
const sha = s => crypto.createHash('sha1').update(s, 'utf8').digest('hex').slice(0, 10);
const must = (ok, msg) => { if (!ok) { console.error('Ошибка сборки: ' + msg); process.exit(1); } };
/* Замена первого вхождения буквально, без особых символов $ */
const sub1 = (s, a, b) => { const i = s.indexOf(a); must(i >= 0, 'не найдено: ' + a.slice(0, 80)); return s.slice(0, i) + b + s.slice(i + a.length); };

/* 1. Исходник */
const single = process.argv[2];
const raw = single ? fs.readFileSync(path.resolve(single), 'utf8').replace(/\r\n/g, '\n')
  : fs.readdirSync(at('src')).filter(f => f.endsWith('.jsx')).sort().map(f => read('src', f)).join('');
if (!single) save(['app.jsx'], raw);

/* 2. Словари: русский, английские формы числа, немецкий */
const ru = Object.fromEntries(json('master.json')), enPl = {};
ru['Lateral raise machine'] = 'Махи на плечи в тренажёре';
Object.assign(ru, json('manual_ru.json'));
for (const [k, v] of Object.entries(json('plurals.json'))) {
  enPl[k + '_one'] = v.en[0]; enPl[k + '_other'] = v.en[1];
  ['one', 'few', 'many', 'other'].forEach((c, i) => { ru[k + '_' + c] = v.ru[[0, 1, 2, 3][i]]; });
}
const dump = o => JSON.stringify(o).replaceAll('</', '<\\/');
let src = raw;
for (const [mark, val] of [['/*__RES_RU__*/{}', ru], ['/*__RES_EN__*/{}', enPl], ['/*__READY__*/[]', json('ready.json')], ['/*__RES_DE__*/{}', json('de.json')]]) src = sub1(src, mark, dump(val));

/* 3. JSX → обычный JavaScript */
const ts = need('typescript');
const r = ts.transpileModule(src, { compilerOptions: { jsx: 'react', target: 'es2019' }, reportDiagnostics: true });
must(!(r.diagnostics || []).length, 'синтаксис JSX: ' + (r.diagnostics || []).slice(0, 3).map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ') + ' (строка ' + (ts.getLineAndCharacterOfPosition(d.file, d.start).line + 1) + ')').join('; '));
let code = '\n' + r.outputText.replace(/<\/script/gi, '<\\/script').replace(/\n+$/, '') + '\n';
must(code.startsWith('\n"use strict";'), 'неожиданное начало кода');

/* 4. Немецкий словарь — отдельным файлом: грузится, только когда выбран немецкий */
{
  const i = code.indexOf('const RES = { ru: '), j = code.indexOf(' de: ', i) + 5; must(i >= 0 && j > 4, 'словарь не найден');
  let k = j, depth = 0, str = false;
  for (; k < code.length; k++) { const c = code[k]; if (str) { if (c === '\\') k++; else if (c === '"') str = false; } else if (c === '"') str = true; else if (c === '{') depth++; else if (c === '}' && !--depth) { k++; break; } }
  var de = JSON.stringify(JSON.parse(code.slice(j, k)));
  code = code.slice(0, j) + '{}' + code.slice(k);
}

/* 5. Сжатие */
const esbuild = need('esbuild');
const min = esbuild.transformSync(code, { minify: true, target: 'es2018', charset: 'utf8', legalComments: 'none' }).code;
const deName = 'de.' + sha(de) + '.json', appName = 'app.' + sha(min) + '.js';
for (const f of fs.readdirSync(ROOT)) if (/^(app\.[0-9a-f]{10}\.js|de\.[0-9a-f]{10}\.json)$/.test(f) && f !== deName && f !== appName) fs.unlinkSync(at(f));
save([deName], de); save([appName], min);

/* 6. Стили Tailwind: только те классы, что встречаются в коде */
{
  const tw = path.dirname(need.resolve('tailwindcss/package.json'));
  const { compile } = await import(pathToFileURL(path.join(tw, 'dist', 'lib.mjs')).href);
  const c = await compile('@import "tailwindcss";', { base: tw, loadStylesheet: async id => { const f = path.join(tw, id === 'tailwindcss' ? 'index.css' : id); return { content: fs.readFileSync(f, 'utf8'), base: tw, path: f }; } });
  const cands = new Set(src.match(/[A-Za-z0-9_\-:[\]/.%#(),'!@>&*=+]+/g));
  for (const x of [...cands]) for (const y of x.split(/['`]/)) if (y) cands.add(y); /* класс вплотную к кавычке не теряем */
  save(['app.css'], c.build([...cands]));
}

/* 7. index.html: собственные стили и скрипт запуска — из template.html, шапка и регистрация Service Worker — из текущего index.html */
{
  let h = read('template.html');
  const boot = "if (t && t.tagName === 'SCRIPT') msg = ";
  h = sub1(h, boot, "if (t && t.tagName === 'SCRIPT' && /i18next/.test(t.src || '')) return;\n    " + boot);
  h = h.replaceAll('.u{margin-left:4px;', '.u{margin-inline-start:4px;');
  h = sub1(h, '</style>', "\n[dir=rtl] .rtl-flip{transform:scaleX(-1)}\n[dir=rtl] .num,[dir=rtl] .tm{direction:ltr;unicode-bidi:isolate}\n[dir=rtl] input[inputmode],[dir=rtl] input[type=number]{direction:ltr}\n[dir=rtl] svg{direction:ltr}\n</style>");
  h = h.replace(" + (typeof Babel === 'undefined' ? 'Babel не загрузился. ' : '')", '');
  /* сайт ничего не берёт с чужих адресов */
  h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/g, '').replace(/<script src="https:\/\/(?:cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)[^"]*"><\/script>\s*/g, '').replace(/<meta name="claude:[^>]*>\s*/g, '');
  const a = h.indexOf('<script type="text/babel">\n'), b = h.lastIndexOf('</script>'); must(a > 0 && b > a, 'в template.html нет места для кода');
  h = h.slice(0, a) + '<script src="/vendor.js"></script>\n<script>window.__LOCALE_URL={de:"/' + deName + '"};</script><script src="/' + appName + '"></script>' + h.slice(b + 9);
  must(!h.includes('https://cdn'), 'остался внешний скрипт');

  const css = '<link rel="stylesheet" href="/inter.css" />\n<link rel="stylesheet" href="/app.css" />\n';
  const lang = `<script>
/* Язык первого экрана */
(function () {
  try {
    var l = localStorage.getItem('smart-training-diary-lang') || (localStorage.getItem('smart-training-diary-v1') ? 'ru' : (navigator.languages && navigator.languages[0]) || navigator.language || '');
    window.__bootLang = l = String(l).slice(0, 2).toLowerCase();
  } catch (e) {}
})();
</script>
`;
  h = sub1(h, '<title>', lang + css + '<title>');
  const old = read('index.html');
  const pre = old.slice(0, old.indexOf('<title>')).replace(/<link rel="stylesheet" href="\/(?:app|fonts\/inter|inter)\.css" \/>\s*/g, '').replace(/<script>\n\/\* Язык первого экрана[\s\S]*?<\/script>\s*/, '');
  const reg = old.slice(old.indexOf('<script>\n/* Регистрация'), old.indexOf('</head>'));
  const root = h.indexOf('<div id="root"');
  h = pre + h.slice(0, root) + reg + '</head>\n<body>\n' + h.slice(root) + '\n';
  const wait = 'Загружаю дневник…</div></div>';
  h = sub1(h, wait, wait + "\n<script>(function (l) { if (l && !/^(ru|uk|be|kk)$/.test(l)) document.getElementById('root').firstChild.textContent = l === 'de' ? 'Tagebuch wird geladen…' : 'Loading your diary…'; })(window.__bootLang);</script>");
  h += `<script>
/* Статистика посещений Vercel: только счётчик открытий, без записей дневника. Грузится после запуска приложения, чтобы ничему не мешать */
(function () {
  if (location.protocol !== 'https:' || /^(localhost|127\\.|192\\.168\\.)/.test(location.hostname)) return;
  var off = function () { try { return localStorage.getItem('va-disable') === '1'; } catch (e) { return false; } };
  window.__stat = true;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function (e) { if (off()) return null; e.url = String(e.url).split(/[?#]/)[0]; return e; });
  var n = 0;
  function go() {
    if (!window.__booted) { if (n++ < 40) setTimeout(go, 500); return; }
    if (off()) return;
    var s = document.createElement('script'); s.id = 'va-js'; s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s);
  }
  window.addEventListener('load', function () { setTimeout(go, 300); });
})();
</script>
</body>
</html>
`;
  /* Запрет чужого кода (CSP): выполняются только файлы сайта и встроенные скрипты с этими отпечатками, запросы уходят только на свой адрес.
     Метка стоит до первого скрипта; отпечатки считаются от готовой страницы, поэтому это последний шаг. */
  h = h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/g, '');
  const inline = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => "'sha256-" + crypto.createHash('sha256').update(m[1], 'utf8').digest('base64') + "'");
  const csp = ["default-src 'none'", "script-src 'self' " + [...new Set(inline)].join(' '), "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'"].join('; ');
  h = sub1(h, '<meta charset="utf-8" />\n', '<meta charset="utf-8" />\n<meta http-equiv="Content-Security-Policy" content="' + csp + '" />\n');
  save(['index.html'], h);
}

/* 8. Service Worker: имя кэша и список файлов */
{
  let s = read('sw.js');
  s = s.replace(/const CACHE_NAME = '[^']*';/, "const CACHE_NAME = 'gym-diary-" + sha(min) + "';").replace(/'\/app\.[0-9a-f]+\.js', /g, '').replace(/'\/(?:locales\/)?de\.[0-9a-f]+\.json', /g, '');
  s = sub1(s, "'/vendor.js', ", "'/vendor.js', '/" + appName + "', '/" + deName + "', ");
  save(['sw.js'], s);
}
console.log('Готово: ' + appName + ', ' + deName + ', версия ' + ((raw.match(/version: '([\d.]+)'/) || [])[1] || '?'));
