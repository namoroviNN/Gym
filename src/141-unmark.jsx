/* ---------- Снятая галочка ----------
   Случайную отметку можно снять, и всё станет как до неё: вес и повторы, строки отдыха, очередь подходов, секундомер.
   Если же после снятого подхода есть сделанные, это правка уже выполненного: он остаётся на своём месте, а прежние дата и отдых ждут в was.
   tk — только что снятая отметка: вернули галочку в течение двух минут — значит, правили цифры, и дата с отдыхом восстанавливаются */
const BACK_MS = 120000;
const markOf = x => ({ d: x.d, t: x.t, rest: x.rest, trans: x.trans, workDuration: x.workDuration });
const laterDone = (sets, i) => sets.some((x, j) => j > i && x.done);
/* pre — что было в полях до отметки (w, r) и что она туда подставила (fw, fr); поменяли вручную — не трогаем */
const unmarked = (x, now) => {
  const { was, pre, tk, ...o } = x, p = pre || {};
  return { ...o, w: pre && x.w === p.fw ? p.w : x.w, r: pre && x.r === p.fr ? p.r : x.r, done: false, d: null, t: undefined, rest: null, trans: undefined, workDuration: undefined, ...(now ? { tk: { ...(was || markOf(x)), w: x.w, r: x.r, at: now } } : {}) };
};
/* live — тренировка сегодняшняя и не закончена. Заодно освобождаются снятые раньше подходы, после которых сделанных не осталось */
function unmarkSets(sets, i, live, now) {
  if (!live || laterDone(sets, i)) return sets.map((x, j) => (j === i && !x.was ? { ...x, was: markOf(x), done: false, rest: null, trans: undefined, workDuration: undefined } : x));
  const a = sets.map((x, j) => (j === i ? unmarked(x, now) : x));
  return a.map((x, j) => (x.was && !laterDone(a, j) ? unmarked(x, now) : x));
}
/* отметка на пару секунд — случайное касание, а не подход: прежние дату и отдых ей не возвращаем */
const canRetick = (x, now) => { const k = x && !x.done && !x.was && x.tk, few = (v, n) => v != null && v < n; return !!k && now - k.at < BACK_MS && !few(k.workDuration, 5) && !few(k.rest, 10) && !few(k.trans, 10); };
/* записи прежних версий: все галочки упражнения сняты, а строки отдыха остались */
const healSets = sets => (sets.some(x => x.was) && !sets.some(x => x.done) ? sets.map(x => (x.was ? unmarked(x) : x)) : sets);
/* последний сделанный сегодня подход тренировки: от него идёт отдых */
function lastMark(exs, setsOf, day) {
  let out = null;
  exs.forEach(e => setsOf(e.id).forEach((x, i) => { if (x.done && x.d === day && x.t > 0 && (!out || x.t > out.t)) out = { id: e.id, i, t: x.t }; }));
  return out;
}
