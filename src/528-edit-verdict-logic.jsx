
/* ---------- Оценка правки программы: лучше, без разницы или есть минус ----------
   Опора: недельный объём (мета-анализы Schoenfeld 2017 и Pelland 2024: больше подходов — больше рост, но прибавка убывает),
   порядок (Nunes 2021: важен для силы, для роста мышц разницы не нашли). Пороги 5, 10 и 20 — ориентиры, а не границы.
   Прямая работа — подход, косвенная — половина. Приложение только советует, программу само не меняет. */
const AIMS = ['mass', 'strength', 'fit'];
const aimOf = st => AIMS.includes(st && st.aim) ? st.aim : '';
const aimName = a => a === 'strength' ? RQ('Сила', 'Strength') : a === 'fit' ? RQ('Форма', 'Fitness') : RQ('Мышцы', 'Muscle');
const VOL = { low: 5, good: 10, max: 20, day: 11 };
/* Рабочих подходов у упражнения: как в последней записи (кроме облегчённых), у заменённого — как у прежнего, иначе по умолчанию */
const editSets = (st, e) => {
  const logs = (st && st.logs) || {};
  for (const x of [e, ...prevOf(e)]) {
    let best = 0, n = 0;
    Object.keys(logs).forEach(k => {
      const p = k.split('|'); if (p[2] !== x.id) return;
      const g = logs[k], o = +p[0] * 10 + +p[1]; if (!g || g.light || !Array.isArray(g.sets) || !anyDoneLog(g) || o < best) return;
      best = o; n = [...g.sets, ...(Array.isArray(g.cut) ? g.cut : [])].filter(y => !isWarmupSet(y)).length;
    });
    if (n) return Math.min(10, n);
  }
  return defaultSets().filter(x => !x.wu).length;
};
const progLoad = (prog, st) => {
  const o = { vol: {}, days: [], press: 0, row: 0, legs: 0, total: 0, n: 0 };
  prog.forEach(d => {
    const dv = {}, dir = {};
    d.exercises.forEach(e => {
      const w = exWeights(e.id, e.name), s = editSets(st, e); if (!w) return;
      o.total += s; o.n++;
      Object.keys(w).forEach(m => { const v = w[m] >= 60 ? s : w[m] >= 30 && !EXTRA_M.includes(m) ? s / 2 : 0; if (!v) return; o.vol[m] = (o.vol[m] || 0) + v; dv[m] = (dv[m] || 0) + v; if (w[m] >= 60) dir[m] = (dir[m] || 0) + s; });
      if (isPressW(w)) o.press += s; else if (isRowW(w)) o.row += s; else if (LEG_M.includes(Object.keys(w).sort((a, b) => w[b] - w[a])[0])) o.legs += s;
    });
    o.days.push({ id: d.id, name: d.name, vol: dv, dir, ex: d.exercises.length });
  });
  return o;
};
const lopside = ld => ld.press - ld.row >= 4 && ld.press > ld.row * 1.5 ? 'press' : ld.row - ld.press >= 4 && ld.row > ld.press * 1.5 ? 'row' : '';
const legsLow = ld => ld.total >= 20 && ld.legs / ld.total < 0.25;
/* Соседние дни с прямой работой на одну крупную мышцу: важно, когда тренировок от четырёх и дней отдыха между ними может не быть */
const backToBack = ld => {
  const out = [], D = ld.days; if (D.length < 4) return out;
  D.forEach((d, i) => { const e = D[i + 1] || (D.length === 7 ? D[0] : null); if (!e) return; MAJOR_M.forEach(m => { if ((d.dir[m] || 0) >= 3 && (e.dir[m] || 0) >= 3) out.push({ k: [d.id, e.id].sort().join('+') + ':' + m, m, a: d.name, b: e.name }); }); });
  return out;
};
const orderFlaws = exs => { const r = orderReview(exs); return r ? r.cons.filter(x => /^(pre|stab|late):/.test(x.k)) : []; };
/* Ушедший недочёт порядка — своими словами, а не прежним минусом */
const goodOrder = (x, exs) => {
  const [k, i, j] = x.k.split(':'), nm = id => exLbl(exs.find(e => e.id === id) || {});
  return k === 'late' ? tpl(RQ('Тяжёлое упражнение «{a}» теперь ближе к началу: легче держать технику', 'The heavy “{a}” is now nearer the start: easier to keep good form'), { a: nm(i) })
    : k === 'pre' ? tpl(RQ('«{a}» больше не утомляет мышцы перед «{b}»', '“{a}” no longer tires the muscles before “{b}”'), { a: nm(i), b: nm(j) })
    : tpl(RQ('«{b}» теперь раньше, чем «{a}»: корпус и хват ещё не устали', '“{b}” now comes before “{a}”: core and grip are still fresh'), { a: nm(i), b: nm(j) });
};
const lowCase = s => CUR.res === 'de' ? s : s.charAt(0).toLowerCase() + s.slice(1);
const musAll = (ms, n = 3) => ms.slice(0, n).map(m => lowCase(MUSCLES[m])).join(', ') + (ms.length > n ? '…' : '');
const setNum = v => csvDec(String(Math.round(v * 2) / 2));

/* Что значит каждая шкала — открывается нажатием на неё */
const scaleHelp = k => k === 'vol' ? RQ('Сколько рабочих подходов в неделю получает каждая мышца. До 5 — мало, от 10 — хорошо для роста. Подход, где мышца только помогает, считается за половину.', 'How many working sets a week each muscle gets. Under 5 is low, 10 or more is good for growth. A set where the muscle only assists counts as half.')
  : k === 'bal' ? RQ('Поровну ли работы у жимов и тяг и хватает ли её ногам. Если жимов намного больше, плечам не хватает работы на спину.', 'Whether presses and pulls get similar work and legs get enough. With far more pressing, the shoulders lack back work.')
  : k === 'ord' ? RQ('Удачно ли упражнения расставлены внутри тренировки. Первые делаются на свежие силы, поэтому вес в них растёт быстрее. Минус — если изолирующее стоит раньше базового на те же мышцы, тяжёлое стоит третьим или дальше либо пресс и хват устают заранее.', 'Whether exercises are well arranged within a workout. The first ones are done fresh, so their weight grows faster. It loses points if isolation comes before a compound for the same muscles, a heavy lift is third or later, or core and grip tire in advance.')
  : RQ('Успевают ли мышцы отдохнуть. Мешают одни и те же мышцы в соседних тренировках, больше 20 подходов на мышцу в неделю, шесть и больше тренировок и слишком длинные тренировки.', 'Whether muscles get time to rest. What gets in the way: the same muscles in back-to-back workouts, over 20 sets a week for a muscle, six or more workouts, and very long sessions.');
/* Вся программа по четырём признакам. v — длина полоски (0–1), ok — всё ли в порядке */
const progScales = (prog, st) => {
  const ld = progLoad(prog, st), aim = aimOf(st) || 'mass', need = aim === 'mass' ? VOL.good : VOL.low;
  const v = m => ld.vol[m] || 0, low = MAJOR_M.filter(m => v(m) < VOL.low).sort((a, b) => v(a) - v(b));
  const vol = MAJOR_M.reduce((t, m) => t + Math.min(1, v(m) / need), 0) / MAJOR_M.length;
  const side = lopside(ld), few = legsLow(ld), hi = Math.max(ld.press, ld.row), pr = hi ? Math.min(1, Math.min(ld.press, ld.row) * 1.5 / hi) : 1, lg = ld.total ? Math.min(1, ld.legs / ld.total / 0.25) : 1;
  const fl = prog.flatMap(d => orderFlaws(d.exercises)), days = prog.filter(d => d.exercises.length).length || 1;
  const b2 = backToBack(ld), over = Object.keys(ld.vol).filter(m => ld.vol[m] > VOL.max), long = ld.days.filter(d => d.ex >= 8);
  const rest = Math.max(0.15, 1 - 0.2 * Math.min(3, new Set(b2.map(x => x.k.split(':')[0])).size) - 0.2 * Math.min(2, over.length) - (ld.days.length >= 6 ? 0.2 : 0) - 0.15 * Math.min(2, long.length));
  return [
    { k: 'vol', name: RQ('Объём', 'Volume'), v: vol, ok: !low.length, word: low.length > 2 ? RQ('мало', 'low') : low.length ? RQ('есть пробел', 'has a gap') : vol > 0.95 ? RQ('отлично', 'great') : RQ('хватает', 'enough'),
      t: low.length ? tpl(RQ('Меньше 5 подходов в неделю: {m}', 'Under 5 sets a week: {m}'), { m: musAll(low) }) : RQ('Каждая крупная мышца получает от 5 подходов в неделю', 'Every major muscle gets at least 5 sets a week') },
    { k: 'bal', name: RQ('Баланс', 'Balance'), v: Math.max(0.1, Math.min(pr, lg)), ok: !side && !few, word: side || few ? RQ('есть перекос', 'uneven') : RQ('ровно', 'even'),
      t: side ? tpl(side === 'press' ? RQ('Жимов больше, чем тяг: {a} и {b} подходов', 'More pressing than pulling: {a} and {b} sets') : RQ('Тяг больше, чем жимов: {a} и {b} подходов', 'More pulling than pressing: {a} and {b} sets'), { a: hi, b: Math.min(ld.press, ld.row) }) : few ? RQ('На ноги меньше четверти всех подходов', 'Legs get less than a quarter of all sets') : RQ('Жимы, тяги и ноги получают сопоставимую работу', 'Presses, pulls and legs get comparable work') },
    { k: 'ord', name: RQ('Порядок упражнений', 'Exercise order'), v: Math.max(0.2, 1 - 0.3 * fl.length / days), ok: !fl.length, word: fl.length ? RQ('есть совет', 'one tip') : RQ('удачный', 'good'),
      t: fl.length ? fl[0].t : RQ('Тяжёлые упражнения не стоят после тех, что их ослабляют', 'Heavy lifts don\'t come after exercises that weaken them') },
    { k: 'rec', name: RQ('Восстановление', 'Recovery'), v: rest, ok: !b2.length && !over.length && !long.length && ld.days.length < 6, word: rest >= 0.75 ? RQ('хватает', 'enough') : RQ('впритык', 'tight'),
      t: over.length ? tpl(RQ('Больше 20 подходов в неделю: {m}', 'Over 20 sets a week: {m}'), { m: musAll(over) }) : b2.length ? tpl(RQ('В соседних тренировках: {m}. Если между ними нет дня отдыха, мышцы могут не успеть', 'In back-to-back workouts: {m}. Without a rest day in between, muscles may not recover'), { m: musAll([...new Set(b2.map(x => x.m))]) }) : long.length ? tpl(RQ('Длинная тренировка: «{d}»', 'Long workout: “{d}”'), { d: long[0].name }) : ld.days.length >= 6 ? RQ('Тренировок шесть и больше: дней отдыха почти нет', 'Six or more workouts: hardly any rest days') : RQ('Мышцам хватает времени между тренировками', 'Muscles get enough time between workouts') },
  ];
};

/* Подпись состава: названия дней и шаги веса сюда не входят, такие правки не оцениваются */
const editSig = pr => pr.map(d => d.id + ':' + d.exercises.map(e => e.id).join(',')).join('|');
/* s: 1 — плюс, −1 — минус, 0 — просто факт; p — вес факта в решении */
const rateEdit = (was, now, st) => {
  if (editSig(was) === editSig(now)) return null;
  const aim = aimOf(st) || 'mass', mass = aim === 'mass', str = aim === 'strength';
  const A = progLoad(was, st), B = progLoad(now, st), facts = [], tips = [];
  const add = (s, p, t) => { facts.push({ s, p, t }); }, tip = t => { if (!tips.length) tips.push(t); };
  const qt = s => tpl(RQ('«{a}»', '“{a}”'), { a: s }), list = xs => xs.slice(0, 2).map(x => qt(exLbl(x))).join(', ') + (xs.length > 2 ? '…' : '');
  const all = pr => pr.flatMap(d => d.exercises), ia = all(was), ib = all(now), has = (arr, id) => arr.some(e => e.id === id);
  const gone = ia.filter(e => !has(ib, e.id)), came = ib.filter(e => !has(ia, e.id));
  const dGone = was.filter(d => !now.some(x => x.id === d.id)), dCame = now.filter(d => !was.some(x => x.id === d.id));
  const pairs = now.map(d => [was.find(x => x.id === d.id), d]).filter(([a, b]) => a && a.exercises.map(e => e.id).join() !== b.exercises.map(e => e.id).join());
  const daysMoved = !dGone.length && !dCame.length && was.map(d => d.id).join() !== now.map(d => d.id).join();
  const swap = pairs.length === 1 && gone.length === 1 && came.length === 1 && pairs[0][0].exercises.length === pairs[0][1].exercises.length && pairs[0][0].exercises.findIndex(e => e.id === gone[0].id) === pairs[0][1].exercises.findIndex(e => e.id === came[0].id);
  const reord = pairs.length === 1 && pairs[0][0].exercises.length === pairs[0][1].exercises.length && pairs[0][0].exercises.every(e => has(pairs[0][1].exercises, e.id)) ? pairs[0] : null;
  let did, sum = '', na = false;
  if (dGone.length) did = tpl(RQ('Вы удалили день «{d}»', 'You deleted the day “{d}”'), { d: dGone[0].name });
  else if (daysMoved) did = RQ('Вы поменяли порядок дней', 'You changed the order of days');
  else if (swap) did = tpl(RQ('Вы заменили «{a}» на «{b}»', 'You replaced “{a}” with “{b}”'), { a: exLbl(gone[0]), b: exLbl(came[0]) });
  else if (came.length && gone.length) did = tpl(RQ('Вы добавили {a} и убрали {b}', 'You added {a} and removed {b}'), { a: list(came), b: list(gone) });
  else if (came.length) did = tpl(RQ('Вы добавили {a}', 'You added {a}'), { a: list(came) });
  else if (gone.length) did = tpl(RQ('Вы убрали {a}', 'You removed {a}'), { a: list(gone) });
  else if (dCame.length) return null;
  /* порядок внутри дня */
  if (reord) {
    const a = reord[0].exercises.map(e => e.id), b = reord[1].exercises.map(e => e.id), it = id => orderItem(reord[1].exercises.find(e => e.id === id));
    const cut = (arr, id) => arr.filter(x => x !== id).join(), c = a.filter(x => cut(a, x) === cut(b, x)), id = c.find(x => b.indexOf(x) < a.indexOf(x)) || c[0];
    const upX = b.filter(x => b.indexOf(x) < a.indexOf(x)).map(it), dnX = b.filter(x => b.indexOf(x) > a.indexOf(x)).map(it);
    if (id) did = tpl(b.indexOf(id) < a.indexOf(id) ? RQ('Вы подняли «{n}» с {x}-го места на {y}-е', 'You moved “{n}” up from place {x} to {y}') : RQ('Вы опустили «{n}» с {x}-го места на {y}-е', 'You moved “{n}” down from place {x} to {y}'), { n: it(id).name, x: a.indexOf(id) + 1, y: b.indexOf(id) + 1 });
    else did = RQ('Вы поменяли порядок упражнений', 'You changed the exercise order');
    const wt = xs => xs.some(x => x.multi) ? 2 : 1, main = xs => xs.slice().sort((x, y) => (y.multi ? 1 : 0) - (x.multi ? 1 : 0));
    add(1, str ? wt(upX) : 0, tpl(RQ('Больше сил на {a}: вес будет расти быстрее', 'More energy for {a}: the weight will grow faster'), { a: list(main(upX)) }));
    add(-1, str ? wt(dnX) : 0, tpl(RQ('Меньше сил на {a}', 'Less energy for {a}'), { a: list(main(dnX)) }));
    if (str && wt(dnX) > wt(upX)) tip(RQ('Для силы ставьте базовые упражнения раньше изолирующих', 'For strength, put compounds before isolation work'));
    if (!str) add(0, 9, RQ('На рост мышц порядок почти не влияет', 'Order hardly affects muscle growth'));
  } else if (!came.length && !gone.length && !daysMoved) did = did || RQ('Вы поменяли порядок упражнений', 'You changed the exercise order');
  /* новые и ушедшие недочёты порядка в изменённых днях */
  pairs.forEach(([a, b]) => {
    const fa = orderFlaws(a.exercises), fb = orderFlaws(b.exercises), nw = fb.filter(x => !fa.some(y => y.k === x.k)), gn = fa.filter(x => (reord || !x.k.startsWith('late:')) && !fb.some(y => y.k === x.k) && x.k.split(':').slice(1).every(id => has(b.exercises, id)));
    nw.slice(0, 1).forEach(x => { const pre = x.k.startsWith('pre:'); add(-1, pre ? (str ? 2 : 0) : 1, x.t); const r = orderReview(b.exercises); if (pre && str && r.alt) tip(r.alt); });
    gn.slice(0, 1).forEach(x => add(1, x.k.startsWith('pre:') ? (str ? 2 : 0) : 1, goodOrder(x, b.exercises)));
  });
  /* недельный объём */
  if (gone.length || came.length || dGone.length) {
    const va = m => A.vol[m] || 0, vb = m => B.vol[m] || 0, D = m => vb(m) - va(m), big = m => MAJOR_M.includes(m);
    const extra = m => EXTRA_M.includes(m), ch = [...MAJOR_M, ...MINOR_M, ...EXTRA_M].filter(m => Math.abs(D(m)) >= 1).sort((x, y) => Math.abs(D(y)) - Math.abs(D(x)) || (big(y) ? 1 : 0) - (big(x) ? 1 : 0));
    if (ch.length) sum = ch.slice(0, 3).map(m => lowCase(MUSCLES[m]) + ' ' + setNum(va(m)) + '\u00a0→\u00a0' + setNum(vb(m))).join(', ');
    const pick = f => ch.filter(f);
    const none = pick(m => big(m) && va(m) > 0 && !vb(m)), noneS = pick(m => !big(m) && va(m) >= 3 && !vb(m)), dropS = pick(m => !big(m) && !extra(m) && va(m) >= VOL.low && vb(m) > 0 && vb(m) < VOL.low);
    const drop = pick(m => big(m) && va(m) >= VOL.low && vb(m) > 0 && vb(m) < VOL.low), worse = pick(m => big(m) && va(m) < VOL.low && D(m) < 0 && vb(m) > 0);
    const fill = pick(m => !extra(m) && va(m) < VOL.low && vb(m) >= VOL.low), some = pick(m => !extra(m) && D(m) > 0 && vb(m) < VOL.low), more = pick(m => !extra(m) && va(m) >= VOL.low && va(m) < VOL.good && D(m) > 0), less = pick(m => big(m) && D(m) < 0 && vb(m) >= VOL.low && vb(m) < VOL.good), over = pick(m => va(m) <= VOL.max && vb(m) > VOL.max);
    const M = (s, p, xs, t) => { if (xs.length) add(s, p, tpl(t, { m: musAll(xs) })); };
    M(-1, 3, none, RQ('Совсем без работы остаётся: {m}', 'Left with no work at all: {m}'));
    M(-1, mass ? 2 : 1, drop, RQ('Станет маловато, меньше 5 подходов в неделю: {m}', 'Getting low, under 5 sets a week: {m}'));
    M(-1, 1, dropS, RQ('Меньше 5 подходов в неделю: {m}', 'Under 5 sets a week: {m}'));
    M(-1, 1, worse, RQ('Подходов и так было мало, стало ещё меньше: {m}', 'Sets were already low, now even lower: {m}'));
    M(-1, 1, noneS, RQ('Без отдельной работы остаётся: {m}', 'No direct work left for: {m}'));
    M(-1, 2, over, RQ('Больше 20 подходов в неделю: {m}. Прибавка уже небольшая, а восстанавливаться труднее', 'Over 20 sets a week: {m}. Little extra gain, harder to recover'));
    M(1, 1, pick(m => extra(m) && !va(m) && vb(m) > 0), RQ('Появилась отдельная работа: {m}', 'Now gets direct work: {m}'));
    M(1, 2, fill, RQ('Теперь подходов хватает: {m}', 'Now gets enough sets: {m}'));
    M(1, 1, some, RQ('Стало больше работы, но до 5 подходов в неделю ещё не хватает: {m}', 'More work, but still under 5 sets a week: {m}'));
    M(1, mass ? 1 : 0, more, RQ('Больше подходов, значит, и рост быстрее: {m}', 'More sets, so faster growth: {m}'));
    M(-1, mass ? 1 : 0, less, RQ('Расти будет чуть медленнее, для поддержания хватает: {m}', 'Slightly slower growth, enough to maintain: {m}'));
    const lack = [...none, ...drop, ...worse, ...noneS, ...dropS];
    if (lack.length) tip(tpl(RQ('Добавьте упражнение или пару подходов: {m}', 'Add an exercise or a couple of sets: {m}'), { m: musAll(lack) }));
    if (over.length) tip(tpl(RQ('Уберите пару подходов: {m}', 'Drop a couple of sets: {m}'), { m: musAll(over) }));
    const dayOver = z => new Set(z.days.flatMap(d => Object.keys(d.vol).filter(m => MAJOR_M.includes(m) && d.vol[m] > VOL.day))), oa = dayOver(A), nd = [...dayOver(B)].filter(m => !oa.has(m));
    if (nd.length) { add(-1, mass ? 1 : 0, tpl(RQ('За одну тренировку больше 11 подходов: {m}. Последние дают мало', 'Over 11 sets in one workout: {m}. The last ones add little'), { m: musAll(nd) })); tip(tpl(RQ('Разнесите по двум дням: {m}', 'Split across two days: {m}'), { m: musAll(nd) })); }
    if (swap) {
      const x = orderItem(gone[0]), y = orderItem(came[0]);
      if (x.w && y.w) {
        if (x.main.some(m => y.main.includes(m)) && !none.length) add(0, 5, tpl(RQ('Главные мышцы те же: {m}', 'Same main muscles: {m}'), { m: musAll(x.main.filter(m => y.main.includes(m))) }));
        if (x.multi && !y.multi) add(-1, str ? 2 : 0, RQ('Было базовое упражнение, стало изолирующее: для силы это слабее', 'A compound became an isolation exercise: weaker for strength'));
        if (!x.multi && y.multi) add(1, str ? 2 : 0, RQ('Было изолирующее упражнение, стало базовое: для силы это лучше', 'An isolation exercise became a compound: better for strength'));
      }
    }
    const un = came.filter(e => !exWeights(e.id, e.name)), ung = gone.filter(e => !exWeights(e.id, e.name));
    if (un.length) add(0, 9, tpl(RQ('Не связано с мышцами, поэтому в расчёт не входит: {a}', 'Not linked to muscles, so it isn\'t counted: {a}'), { a: list(un) }));
    na = un.length + ung.length > 0 && un.length === came.length && ung.length === gone.length;
    const longD = z => z.days.filter(d => d.ex >= 8).map(d => d.id), nl = longD(B).filter(x => !longD(A).includes(x));
    if (nl.length) add(-1, 1, tpl(RQ('Тренировка «{d}» станет длинной, около {m} мин', 'The workout “{d}” gets long, about {m} min'), { d: B.days.find(d => d.id === nl[0]).name, m: round5(dayMins(now.find(d => d.id === nl[0]))) }));
    else if (!dGone.length && came.length !== gone.length) add(0, 1, tpl(came.length > gone.length ? RQ('Тренировка дольше примерно на {m} мин', 'The workout is about {m} min longer') : RQ('Тренировка короче примерно на {m} мин', 'The workout is about {m} min shorter'), { m: round5(Math.abs(now.reduce((t, d) => t + dayMins(d), 0) - was.reduce((t, d) => t + dayMins(d), 0))) }));
    const sa = lopside(A), sb = lopside(B);
    if (sb && sb !== sa) { add(-1, 2, sb === 'press' ? RQ('Жимов стало заметно больше, чем тяг: плечам нужен баланс', 'Pressing now clearly outweighs pulling: shoulders need balance') : RQ('Тяг стало заметно больше, чем жимов', 'Pulling now clearly outweighs pressing')); tip(sb === 'press' ? RQ('Добавьте тягу', 'Add a row or pulldown') : RQ('Добавьте жим', 'Add a press')); }
    if (sa && !sb) add(1, 2, RQ('Жимы и тяги снова в балансе', 'Presses and pulls are balanced again'));
    if (legsLow(B) && !legsLow(A)) add(-1, 1, RQ('На ноги теперь меньше четверти всех подходов', 'Legs now get less than a quarter of all sets'));
    if (legsLow(A) && !legsLow(B)) add(1, 1, RQ('Ноги получают достаточную долю работы', 'Legs now get a fair share of the work'));
  }
  /* восстановление: одна мышца в соседних тренировках */
  const ba = backToBack(A), bb = backToBack(B), bn = bb.filter(x => !ba.some(y => y.k === x.k)), bg = ba.filter(x => !bb.some(y => y.k === x.k) && now.some(d => x.k.split(':')[0].split('+').includes(d.id)));
  if (bn.length) { const f = bn[0], ms = bn.filter(x => x.k.split(':')[0] === f.k.split(':')[0]).map(x => x.m); add(-1, 2, tpl(RQ('В соседних тренировках «{a}» и «{b}» работает одно и то же: {m}', 'Back-to-back workouts “{a}” and “{b}” train the same: {m}'), { a: f.a, b: f.b, m: musAll(ms) })); tip(RQ('Оставьте между этими тренировками день отдыха', 'Leave a rest day between these workouts')); }
  if (bg.length && (daysMoved || gone.length)) add(1, daysMoved ? 2 : 1, tpl(RQ('Больше времени на восстановление: {m}', 'More time to recover: {m}'), { m: musAll([...new Set(bg.map(x => x.m))]) }));
  if (daysMoved) add(0, 1, RQ('Подходов на каждую мышцу столько же', 'Each muscle gets the same number of sets'));
  const top = s => Math.max(0, ...facts.filter(f => f.s === s).map(f => f.p)), sumP = s => facts.filter(f => f.s === s).reduce((t, f) => t + f.p, 0);
  /* решает самый весомый факт, при равенстве — их сумма */
  const P = top(1) * 100 + sumP(1), M = top(-1) * 100 + sumP(-1);
  const v = na ? 'na' : P > M ? 'up' : M > P ? 'down' : 'same';
  const title = v === 'na' ? RQ('Оценить не получится', 'Can\'t be rated') : v === 'up' ? RQ('Хорошая правка', 'Good change') : v === 'down' ? RQ('Есть минус', 'There is a downside') : P ? RQ('Одно выиграло, другое проиграло', 'One gains, another loses') : RQ('Без разницы', 'No real difference');
  /* первым — то, что решило исход; потом остальное по важности; не больше трёх строк */
  const lead = v === 'down' ? -1 : 1;
  const rank = f => f.p + (v !== 'same' && f.s === lead && f.p ? 100 : 0) + (f.s === lead ? 0.5 : 0);
  facts.sort((a, b) => rank(b) - rank(a));
  if (!facts.length) add(0, 0, RQ('Нагрузка за неделю почти не изменилась', 'The weekly load is almost the same'));
  return { v, tie: v === 'same' && P > 0, title, did, sum, facts: facts.slice(0, sum ? 2 : 3), tip: v === 'up' || v === 'na' ? '' : tips[0] || '' };
};
/* Правка программы сообщает о себе сюда до изменения. hold — копить, пока открыта библиотека, и оценить всё сразу */
const rateBus = { fn: null, hide: null, flush: null };
const rateNext = (pid, o) => { if (rateBus.fn) rateBus.fn(pid, o || {}); };
