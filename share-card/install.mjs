// Картинки для установки приложения (01–04.png в корне, их показывает Android).
// Запуск из корня: node share-card/install.mjs. Нужен Playwright с Chromium, в package.json он не входит.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = new URL('../', import.meta.url), KEY = 'smart-training-diary-v1';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
const server = createServer(async (q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try { const b = await readFile(new URL('.' + (path === '/' ? '/index.html' : path), ROOT)); r.writeHead(200, { 'Content-Type': TYPES[extname(path === '/' ? '.html' : path)] || (path === '/' ? 'text/html' : 'application/octet-stream') }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
await new Promise(ok => server.once('listening', ok));
const URL0 = `http://localhost:${server.address().port}/`;

const tab = (p, name) => p.getByText(name, { exact: true }).last().click();
const SHOTS = [
  { file: '01-workout.png', simple: true, h: 'Вся тренировка под\nодним пальцем', s: 'Старт, отдых и подсказка веса в нижней кнопке', go: async p => {
    await p.getByRole('button', { name: /Старт/ }).last().click(); await p.waitForTimeout(1500); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1500);
  } },
  { file: '02-analytics.png', h: 'Неделя на\nодном экране', s: 'Тренировки, тоннаж, рекорды\nи совет на следующую неделю', go: async p => {
    await tab(p, 'Аналитика'); await p.waitForTimeout(600);
    const t = p.getByText('Недельный разбор', { exact: true }).last(); await t.click(); await p.waitForTimeout(900);
  } },
  { file: '03-program.png', h: 'Готовые программы\nили своя', s: 'Фулбади, Верх / Низ, PPL, PHUL и конструктор', go: async p => {
    await tab(p, 'Программа'); await p.waitForTimeout(600); await p.getByText('Каталог', { exact: true }).last().click(); await p.waitForTimeout(900);
  } },
  { file: '04-cardio.png', h: 'Кардио и цели недели', s: 'Минуты, тренировки и калории в кольцах', go: async p => {
    await p.getByText('Кардио', { exact: true }).first().click(); await p.waitForTimeout(1200);
  } },
];

const browser = await chromium.launch();
await Promise.all(SHOTS.map(async o => {
  const c = await browser.newContext({ viewport: { width: 370, height: 673 }, deviceScaleFactor: 2, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage();
  await p.goto(URL0); await p.getByText('Посмотреть пример', { exact: true }).click(); await p.waitForTimeout(900);
  if (!o.simple) { await tab(p, 'Прочее'); await p.getByText('Продвинутый', { exact: true }).click(); }
  await p.waitForTimeout(900);
  /* пример без пометки «Пример» и без подсказок для новичка, плюс несколько кардио */
  await p.evaluate(K => {
    const s = JSON.parse(localStorage[K]), day = n => { const d = new Date(Date.now() - n * 864e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
    s.demo = false;
    s.cardio = [[1, 'walk', 40, 3.9, 108, 2, 170], [3, 'elliptical', 35, 0, 135, 3, 290], [8, 'run', 32, 5.2, 149, 4, 350], [12, 'bike', 40, 14, 128, 3, 300]].map(([n, type, min, km, hr, feel, kcal], i) => ({ id: 'c' + i, date: day(n), type, min, km, hr, feel, kcal, ko: false, note: '', kg: 0, t: Date.now() - n * 864e5 }));
    localStorage['diary-gesture-tips-off'] = '1';
    const w = JSON.stringify(s); addEventListener('pagehide', () => { localStorage[K] = w; });
  }, KEY);
  await p.reload(); await p.waitForTimeout(1000);
  await o.go(p);
  const img = (await p.screenshot()).toString('base64');
  await c.close();
  const f = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await f.goto(URL0 + 'share-card/install.html');
  await f.evaluate(async ([h, s, b]) => {
    const H = document.querySelector('h1'), P = document.querySelector('p'), I = document.querySelector('img');
    H.textContent = h; P.textContent = s; P.style.top = 112 + H.offsetHeight + 28 + 'px'; I.src = 'data:image/png;base64,' + b;
    await I.decode(); await document.fonts.ready;
  }, [o.h, o.s, img]);
  await f.screenshot({ path: new URL(o.file, ROOT).pathname });
  await f.close();
}));
await browser.close(); server.close();
