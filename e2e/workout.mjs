// Полная тренировка в настоящем браузере: нажимаем те же кнопки, что и человек.
// Запуск из корня: npm run e2e (один раз до этого: npx playwright install chromium).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const ROOT = new URL('../', import.meta.url), KEY = 'smart-training-diary-v1';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff' };
let server, browser, url;

before(async () => {
  server = createServer(async (q, r) => {
    let path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    try { const b = await readFile(new URL('.' + path, ROOT)); r.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' }); r.end(b); }
    catch { r.writeHead(404); r.end(); }
  }).listen(0, '127.0.0.1');
  await new Promise(ok => server.once('listening', ok));
  url = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });

/* новый человек на телефоне; любая ошибка на странице роняет тест */
async function open(t, options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU', serviceWorkers: 'block', ...options });
  t.after(() => context.close());
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(10_000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Content Security Policy/i.test(m.text())) errors.push(m.text()); });
  await page.goto(url);
  return { page, context, errors };
}
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
/* дневник пишется с задержкой 350 мс, поэтому ждём нужное состояние, а не время */
const waitSaved = async (page, check, arg) => {
  /* условие проверяем здесь, а не в странице: защита сайта запрещает ей собирать код из строк */
  for (const end = Date.now() + 10_000; ;) {
    const s = await saved(page);
    if (s && check(s, arg)) return;
    assert.ok(Date.now() < end, 'дневник не сохранился за 10 секунд');
    await page.waitForTimeout(50);
  }
};
const doneSets = state => Object.values(state.logs).flatMap(x => x.sets || []).filter(x => x.done && !x.wu);
const enoughDone = (s, n) => Object.values(s.logs).flatMap(x => x.sets || []).filter(x => x.done && !x.wu).length === n;

/* окно итога уже открыто: сохранить и дождаться записи */
async function finish(page) {
  const sheet = page.getByRole('dialog', { name: 'Итоги тренировки' });
  await sheet.getByRole('button', { name: 'Готово', exact: true }).click();
  await page.getByText('Тренировка сохранена').waitFor();
  await waitSaved(page, s => Object.keys(s.checkins || {}).length === 1);
}

test('пошаговая тренировка: от знакомства до итога', async t => {
  const { page, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Начать тренировку').click();
  const exercises = (await saved(page))?.program[0].exercises.length ?? 4;
  for (let n = 0; n < exercises; n++) {
    await page.getByText(`Упражнение ${n + 1} из ${exercises}`).waitFor();
    await page.getByLabel('Рабочий вес').fill('40');
    await button(page, 'Заполнить').click();
    for (let set = 0; set < 6; set++) { // две разминки и четыре рабочих подхода
      await button(page, 'Старт').click();
      await button(page, set < 2 ? 'Разминка сделана' : 'Подход сделан').click();
    }
  }
  await waitSaved(page, enoughDone, exercises * 4);
  await finish(page);
  const state = await saved(page);
  assert.equal(doneSets(state).length, exercises * 4);
  assert.ok(doneSets(state).every(x => Number(String(x.w).replace(',', '.')) === 40 && Number(x.r) > 0), 'у каждого подхода вес 40 и повторы');
  assert.equal(state.day, state.program[1].id, 'дневник переключился на следующий день');

  await page.reload();
  await page.getByRole('heading', { name: state.program[1].name }).waitFor();
  await button(page, 'Аналитика').click();
  await page.getByText('Эта неделя', { exact: true }).waitFor();
  await page.getByText(`1 из ${state.program.length}`).waitFor();

  await page.getByRole('radio', { name: 'Месяц' }).click(); // сводка вверху считает выбранный период
  await page.getByText('Последние 30 дней', { exact: true }).waitFor();
  await page.getByText('дни в зале', { exact: true }).waitFor();

  await button(page, 'Включить продвинутый режим').click(); // остаёмся в «Аналитике», новое видно сразу
  await page.getByText('Карта нагрузки', { exact: true }).waitFor();
  await waitSaved(page, s => s.level === 'pro');
  await button(page, 'Отменить').click();
  await button(page, 'Включить продвинутый режим').waitFor();
  await waitSaved(page, s => s.level === 'simple');
  assert.deepEqual(errors, []);
});

test('полный дневник: правка веса, снятая галочка, закрытие посреди тренировки', async t => {
  const { page, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Полный дневник').click();
  await page.getByLabel('Рабочий вес').first().fill('60');
  await button(page, 'Заполнить').first().click();
  const id = (await page.locator('input[id^="w-"]').first().getAttribute('id')).split('-')[1];
  await page.locator(`#w-${id}-2`).fill('62,5');
  await page.locator(`#r-${id}-2`).fill('9');
  const row = i => page.locator(`#w-${id}-${i}`).locator('xpath=..').getByRole('button', { name: 'Подход выполнен' });
  await row(2).click();
  await row(3).click();
  await waitSaved(page, enoughDone, 2);
  await row(3).click(); // передумали: галочку сняли
  await waitSaved(page, enoughDone, 1);
  await page.reload(); // приложение закрыли и открыли снова
  assert.equal(await page.locator(`#w-${id}-2`).inputValue(), '62,5');
  assert.equal(await row(2).getAttribute('aria-pressed'), 'true');
  const [set] = doneSets(await saved(page));
  assert.deepEqual([String(set.w).replace(',', '.'), String(set.r)], ['62.5', '9']);

  await button(page, 'Закончить тренировку').click(); // сделано не всё: сначала вопрос о пропущенном
  await button(page, /без переноса/i).click();
  await finish(page);
  assert.equal(doneSets(await saved(page)).length, 1);
  assert.deepEqual(errors, []);
});

test('сделанный подход правят прямо в строке: галочка, дата и отдых остаются', async t => {
  const { page, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Полный дневник').click();
  await page.getByLabel('Рабочий вес').first().fill('60');
  await button(page, 'Заполнить').first().click();
  const id = (await page.locator('input[id^="w-"]').first().getAttribute('id')).split('-')[1];
  const field = (k, i) => page.locator(`#${k}-${id}-${i}`), row = i => field('w', i).locator('xpath=..').getByRole('button', { name: 'Подход выполнен' });
  await field('r', 2).fill('9');
  await row(2).click();
  await row(3).click();
  await waitSaved(page, enoughDone, 2);
  const [before, next] = doneSets(await saved(page));

  await field('r', 2).fill('7');
  await field('rir', 2).fill('0');
  await field('w', 2).fill('57,5');
  await field('w', 2).blur();
  await waitSaved(page, s => doneSets(s)[0].w === '57,5');
  assert.deepEqual(doneSets(await saved(page)), [{ ...before, w: '57,5', r: '7', rir: 0 }, next]);

  await field('r', 2).fill(''); // стёрли и передумали: прежнее число на месте
  await field('r', 2).blur();
  assert.equal(await field('r', 2).inputValue(), '7');

  await field('r', 2).fill('8');
  await field('r', 2).blur();
  await waitSaved(page, s => doneSets(s)[0].r === '8');
  await button(page, 'Отменить').click();
  await waitSaved(page, s => doneSets(s)[0].r === '7');

  await field('r', 2).fill('70'); // лишний ноль: вопрос тот же, что и при обычном вводе
  await field('r', 2).blur();
  await button(page, 'Исправить на 7').click();
  await waitSaved(page, s => doneSets(s)[0].r === '7');

  await field('r', 2).fill('6'); // галочку сняли, не выходя из поля: число не потерялось
  await row(2).evaluate(b => b.click());
  await waitSaved(page, s => enoughDone(s, 1));
  assert.equal(await field('r', 2).inputValue(), '6');
  assert.deepEqual(errors, []);
});

test('новое упражнение: вес подставлен по записям на ту же мышцу', async t => {
  const { page: first, context, errors } = await open(t, { deviceScaleFactor: 2 });
  await button(first, 'Начать').click();
  await button(first, 'Полный дневник').click();
  await waitSaved(first, s => s.guide === false);
  const s = await saved(first), d = new Date().toLocaleDateString('sv');
  await first.close(); // два открытых окна подхватывают записи друг друга
  /* присед записан сегодня, разгибания ног ещё ни разу */
  s.program[0].exercises = [{ id: 'zz1', name: 'Приседания со штангой', lib: 'squat', step: 2.5, note: '' }, { id: 'zz2', name: 'Разгибания ног', lib: 'leg-extension', step: 2.5, note: '' }];
  s.day = s.program[0].id;
  const done = { w: '100', r: '8', rir: 2, wu: false, done: true, d };
  s.logs = { [`${s.cycle}|${s.week}|zz1`]: { sets: [done, done, done, done] } };
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(s)]);
  await page.goto(url);
  const card = page.locator('[data-sw="zz2"]');
  await card.getByText('Попробуйте начать с 50 кг').waitFor();
  await card.getByText('100 кг × 8').waitFor();
  assert.equal(await card.getByLabel('Рабочий вес').inputValue(), '50');
  await card.getByRole('button', { name: 'Как это посчитано' }).click();
  await card.getByText(/осторожная оценка/).waitFor();
  if (process.env.SHOT) { await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await page.screenshot({ path: process.env.SHOT }); }
  await card.getByRole('button', { name: 'Заполнить' }).click();
  await waitSaved(page, s => (Object.entries(s.logs).find(([k]) => k.endsWith('|zz2')) || [0, {}])[1].sets?.filter(x => !x.wu && x.w === '50').length === 4);
  assert.deepEqual(errors, []);
});

test('пошаговая тренировка: правка любого сделанного подхода вместе с запасом', async t => {
  const { page, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Начать тренировку').click();
  await page.getByLabel('Рабочий вес').fill('40');
  await button(page, 'Заполнить').click();
  const doSet = async name => { await button(page, 'Старт').click(); await button(page, name).click(); };
  for (const name of ['Разминка сделана', 'Разминка сделана', 'Подход сделан', 'Подход сделан']) await doSet(name);
  await waitSaved(page, enoughDone, 2);
  const [before, next] = doneSets(await saved(page));

  await button(page, 'Исправить сделанный подход').click();
  await page.locator('[data-fix="2"]').click(); // первый рабочий, а не последний
  await page.getByText('Подход 1 из 4: исправьте и сохраните').waitFor();
  await page.locator('#g-r').fill('7');
  await button(page, 'Плюс один повтор').click(); // шаг от только что вписанного числа
  await page.locator('#g-rir').fill('0');
  await button(page, 'Увеличить запас').click();
  await button(page, 'Сохранить').click();
  await page.getByText('Подход 3 из 4').waitFor();
  await waitSaved(page, s => doneSets(s)[0].rir === 1);
  assert.deepEqual(doneSets(await saved(page)), [{ ...before, r: '8', rir: 1 }, next]);

  await button(page, 'Исправить сделанный подход').click(); // последнего подхода на самом деле не было
  await page.locator('[data-fix="3"]').click();
  await button(page, 'Этот подход я не делал').click();
  await waitSaved(page, enoughDone, 1);
  await page.getByText('Подход 2 из 4').waitFor();

  for (let n = 0; n < 3; n++) await doSet('Подход сделан');
  await waitSaved(page, enoughDone, 4);
  await button(page, 'План').click(); // законченное упражнение открывается из плана
  await page.locator('[data-gx]').first().click();
  await page.locator('[data-fix="5"]').first().click();
  await page.locator('#g-r').fill('5');
  await button(page, 'Сохранить').click();
  await page.locator('[data-guide="plan"]').waitFor();
  await waitSaved(page, s => doneSets(s)[3].r === '5');
  assert.equal(doneSets(await saved(page)).length, 4);
  assert.deepEqual(errors, []);
});

test('правка сделанного подхода не меняет длительность: ни его, ни того, что идёт сейчас', async t => {
  const { page, errors } = await open(t);
  await page.clock.install();
  await page.reload();
  await button(page, 'Начать').click();
  await button(page, 'Начать тренировку').click();
  await page.getByLabel('Рабочий вес').fill('40');
  await button(page, 'Заполнить').click();
  const pass = s => page.clock.runFor(s * 1000), near = (v, n) => assert.ok(v >= n && v <= n + 3, `длительность ${v}, ожидали ${n}`);
  for (const name of ['Разминка сделана', 'Разминка сделана', 'Подход сделан']) {
    await button(page, 'Старт').click(); await pass(35);
    await button(page, name).click(); await pass(150); // правим позже двух минут после отметки
  }
  const first = async () => { await pass(1); return doneSets(await saved(page))[0]; };
  const before = await first();
  near(before.workDuration, 35);

  await button(page, 'Исправить сделанный подход').click(); await pass(1);
  await page.locator('[data-fix="2"]').click();
  await page.locator('#g-r').fill('7');
  await button(page, 'Увеличить запас').click(); await pass(60); // сколько ни держать правку открытой
  await button(page, 'Сохранить').click();
  assert.deepEqual(await first(), { ...before, r: '7', rir: 3 });

  await button(page, 'План').click();
  await button(page, 'Полный дневник').click(); await pass(1);
  const id = (await page.locator('input[id^="w-"]').first().getAttribute('id')).split('-')[1];
  await page.locator(`#main-${id}-3`).click(); await pass(20); // идёт второй подход, правим первый
  await page.locator(`#r-${id}-2`).fill('6');
  await page.locator(`#rir-${id}-2`).fill('1');
  await page.locator(`#rir-${id}-2`).blur(); await pass(20);
  await page.locator(`#main-${id}-3`).click();
  assert.deepEqual(await first(), { ...before, r: '6', rir: 1 });
  near(doneSets(await saved(page))[1].workDuration, 40);
  assert.deepEqual(errors, []);
});

test('записана только первая неделя: на следующих вес подставляется сам', async t => {
  const { page, context, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Полный дневник').click();
  await waitSaved(page, s => s.guide === false);
  const state = await saved(page), id = state.program[0].exercises[0].id;
  await page.close(); // два открытых окна подхватывают записи друг друга
  const at = async (cycle, week) => { // тот же дневник, но открыт на другой неделе
    const p = await context.newPage(), done = { w: '60', r: '12', rir: 2, wu: false, done: true, d: '2026-01-05', t: 1767600000000 };
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ ...state, cycle, week, logs: { [`1|1|${id}`]: { sets: [done, done, done, done] } } })]);
    await p.goto(url);
    const out = [];
    for (const k of ['w', 'r']) out.push(await p.locator(`#${k}-${id}-2`).getAttribute('placeholder'));
    if (week === 3) await p.locator('[data-plan="est"]').first().click();
    if (week === 3) await p.getByText('Записей за такую неделю ещё нет', { exact: false }).first().waitFor();
    await p.close();
    return out;
  };
  assert.deepEqual(await at(1, 2), ['65', '8']);
  assert.deepEqual(await at(1, 3), ['70', '5']);
  assert.deepEqual(await at(2, 2), ['65', '8']);
  assert.deepEqual(errors, []);
});

test('рекорд и цель пересчитываются после правки сделанного подхода', async t => {
  const { page, context, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Полный дневник').click();
  await waitSaved(page, s => s.guide === false);
  const state = await saved(page), { id, name } = state.program[0].exercises[0];
  await page.close();
  const old = { w: '50', r: '12', rir: 2, wu: false, done: true, d: '2026-01-05', t: 1767600000000 };
  const goal = (gid, target, done) => ({ id: gid, name, key: name.toLowerCase(), kind: 'e1rm', target, start: 60, created: '2026-01-01', due: '', done, doneAt: done ? '2026-01-05' : '' });
  const p = await context.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(([k, v]) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem(k, v); } }, [KEY, JSON.stringify({ ...state, week: 2, logs: { [`1|1|${id}`]: { sets: [old] } }, sGoals: [goal('old', 65, true), goal('new', 76, false)] })]);
  await p.goto(url);
  const done = s => Object.fromEntries(s.sGoals.map(g => [g.id, g.done])), field = k => p.locator(`#${k}-${id}-2`);
  const reps = async (v, reached) => { await field('r').fill(v); await field('r').blur(); await waitSaved(p, s => s.logs[`1|2|${id}`].sets[2].r === v && done(s).new === reached); };
  await field('w').fill('55');
  await field('r').fill('12');
  await field('w').locator('xpath=..').getByRole('button', { name: 'Подход выполнен' }).click(); // 77 кг на раз
  await waitSaved(p, s => done(s).new);
  await reps('11', false); // 75,2 кг: до цели 76 не хватает
  assert.equal(done(await saved(p)).old, true, 'цель, достигнутая раньше, остаётся');
  await button(p, 'Отменить').click(); // вернули 12 повторов — цель снова достигнута
  await waitSaved(p, s => done(s).new);
  await reps('11', false);
  await reps('13', true);
  await reps('11', false);
  await button(p, 'Аналитика').click();
  await p.getByText('75,2 кг').first().waitFor();
  assert.deepEqual(errors, []);
});

for (const reopened of [false, true]) test('суперсет убрали во время перехода: дальше обычный отдых в том же упражнении' + (reopened ? ', даже если приложение открыли заново' : ''), async t => {
  const { page: first, context, errors } = await open(t);
  await button(first, 'Начать').click();
  await button(first, 'Полный дневник').click();
  await waitSaved(first, s => s.guide === false);
  const s = await saved(first);
  await first.close(); // два открытых окна подхватывают записи друг друга
  const [a, b] = s.program[0].exercises, set = { w: '60', r: '9', rir: 2, wu: false, done: false, d: null };
  a.ss = b.ss = 'ss1';
  s.logs = Object.fromEntries([a, b].map(e => [`${s.cycle}|${s.week}|${e.id}`, { sets: [set, set, set] }]));
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(([k, v]) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem(k, v); } }, [KEY, JSON.stringify(s)]);
  await page.goto(url);
  const target = () => page.evaluate(() => { const c = JSON.parse(localStorage.getItem('smart-training-diary-cycle')); return [c.target.id, c.target.i, c.trans]; });
  await page.locator(`#main-${a.id}-0`).click();
  await page.locator(`#main-${a.id}-0`).click();
  const pill = page.locator('[data-rest]');
  await pill.getByText('переход', { exact: true }).waitFor();
  assert.deepEqual(await target(), [b.id, 0, true]);
  await waitSaved(page, enoughDone, 1);
  if (reopened) { await page.reload(); await pill.getByText('переход', { exact: true }).waitFor(); }

  await button(page, 'Убрать из суперсета').first().click();
  await pill.getByText('отдых', { exact: true }).waitFor();
  assert.equal(await page.getByText(/^переход/i).count(), 0, 'слова «Переход» на экране нет');
  assert.deepEqual(await target(), [a.id, 1, false]);
  await page.waitForTimeout(1100);
  if (process.env.SHOT_SS) await page.screenshot({ path: process.env.SHOT_SS });
  await page.locator(`#main-${a.id}-1`).click();
  await page.locator(`#main-${a.id}-1`).click();
  await waitSaved(page, enoughDone, 2);
  const x = doneSets(await saved(page))[1];
  assert.ok(x.rest > 0 && !x.trans, 'пауза записана как отдых');
  assert.deepEqual(errors, []);
});

test('без интернета приложение открывается с прежними записями', async t => {
  const { page, context, errors } = await open(t, { serviceWorkers: 'allow' });
  await button(page, 'Начать').click();
  await button(page, 'Начать тренировку').waitFor();
  await waitSaved(page, s => s.program.length > 0);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Начать тренировку').waitFor();
  assert.deepEqual(errors, []);
});

test('чужой код на сайте не выполняется', async t => {
  const { page } = await open(t);
  await button(page, 'Начать').waitFor();
  const got = await page.evaluate(async () => {
    const blocked = [], wait = ms => new Promise(ok => setTimeout(ok, ms));
    document.addEventListener('securitypolicyviolation', e => blocked.push(e.effectiveDirective));
    const inline = document.createElement('script'); inline.textContent = 'window.__evil = 1'; document.head.append(inline);
    const box = document.createElement('div'); box.innerHTML = '<img src="/нет.png" onerror="window.__evil = 2">'; document.body.append(box);
    const alien = document.createElement('script'); alien.src = 'https://example.com/x.js'; document.head.append(alien);
    const sent = await fetch('https://example.com/?d=1', { mode: 'no-cors' }).then(() => true, () => false);
    await wait(300);
    return { evil: window.__evil, sent, blocked: [...new Set(blocked)].sort() };
  });
  assert.deepEqual(got, { evil: undefined, sent: false, blocked: ['connect-src', 'script-src-attr', 'script-src-elem'] });
});

test('схема упражнения открывается крупно: начало и конец с двух сторон', async t => {
  const { page, errors } = await open(t);
  await button(page, 'Начать').click();
  await button(page, 'Начать тренировку').click();
  await page.getByText(/^Упражнение 1 из/).waitFor();
  await page.locator('[data-pose-open]').first().click();
  const sheet = page.locator('[role=dialog]:has([data-pose-pic])');
  await sheet.getByText(/^Вид /).first().waitFor();
  assert.equal(new Set(await sheet.getByText(/^Вид /).allTextContents()).size, 2, 'два разных вида');
  assert.equal(await sheet.getByText('Начало', { exact: true }).count(), 2, 'начало с двух сторон');
  assert.equal(await sheet.getByText('Конец', { exact: true }).count(), 2, 'конец с двух сторон');
  const pics = await sheet.locator('[data-pose-pic] svg').evaluateAll(x => x.map(s => ({ html: s.innerHTML, w: s.getBoundingClientRect().width })));
  assert.equal(new Set(pics.map(x => x.html)).size, 4, 'все картинки разные');
  assert.ok(pics.every(x => x.w > 120 && Math.abs(x.w - pics[0].w) < 1), 'картинки крупные и одинаковые по размеру');
  await page.keyboard.press('Escape');
  await sheet.waitFor({ state: 'detached' });
  await page.getByText(/^Упражнение 1 из/).waitFor();
  assert.deepEqual(errors, []);
});

/* дневник, начатый до 2.0.1: в программе от автора ещё стоят «Икры стоя» */
const oldDiary = (state, edit) => {
  const s = structuredClone(state), d2 = s.program[1];
  delete s.calfV;
  d2.exercises[2] = { ...d2.exercises[2], id: 'e6', name: 'Икры стоя' };
  s.logs = { '1|1|e6': { sets: [{ w: '50', r: '12', rir: 2, done: true, d: '2026-12-01', wu: false }] } };
  Object.assign(s, { week: 2, day: 'd2', guide: false });
  edit?.(s);
  return s;
};
for (const [name, edit, want] of [
  ['замена доходит до прежних пользователей, подходы остаются', null, ['e14', 'Икры в жиме ногами']],
  ['начатые сегодня икры стоя остаются до конца тренировки', s => { s.week = 1; }, ['e14', 'Икры в жиме ногами']],
  ['изменённую программу замена не трогает', s => { s.program[0].exercises.pop(); }, ['e6', 'Икры стоя']],
  ['вернувший икры стоя остаётся с ними', s => { s.calfV = 1; }, ['e6', 'Икры стоя']],
]) test('программа от автора: ' + name, async t => {
  const { page, errors } = await open(t);
  await button(page, 'Начать').click();
  await waitSaved(page, s => s.program.length === 3);
  const fresh = await saved(page);
  assert.equal(fresh.program[1].exercises[2].name, 'Икры в жиме ногами', 'новый человек сразу получает новое упражнение');
  const before = oldDiary(fresh, edit);
  /* запись при закрытии страницы затёрла бы подмену, поэтому подменяем до запуска приложения */
  await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('old')) { sessionStorage.setItem('old', '1'); localStorage.setItem(k, v); } }, [KEY, JSON.stringify(before)]);
  await page.reload();
  await waitSaved(page, s => s.calfV === 1);
  const state = await saved(page), calves = state.program[1].exercises[2];
  assert.deepEqual([calves.id, calves.name], want);
  assert.equal(state.logs['1|1|e6'].sets[0].w, '50', 'старые подходы на месте');
  if (want[0] === 'e14') assert.equal(calves.prev[0].id, 'e6');
  if (before.week === 1 || want[0] === 'e6') await page.getByText('Икры стоя').first().waitFor();
  else await page.getByText('Икры в жиме ногами').first().waitFor();
  assert.deepEqual(errors, []);
});
