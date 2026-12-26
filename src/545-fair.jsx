/* ---------- Сравнение с прошлым разом на равных ----------
   Начатую неделю или цикл нельзя сравнивать с целыми прошлыми: посреди недели всегда вышло бы «−50%», хотя всё идёт по плану.
   Берём только тренировки, которые есть и сейчас, и в прошлый раз, а из незаконченной — те же по счёту подходы, что уже сделаны.
   «Прошлый раз» — последняя неделя с теми же повторениями: в обычном цикле это та же неделя прошлого цикла */

/* Все сделанные подходы считаем один раз на каждое изменение записей: ими пользуются разбор недели, аналитика, итоги и отчёт.
   ix — рабочие подходы по ключу «цикл|неделя|упражнение» в том порядке, как их делали */
const _setsMemo = new WeakMap();
function setsBook(st) {
  const lg = st.logs && typeof st.logs === 'object' ? st.logs : {}, key = JSON.stringify(PER.w), m = _setsMemo.get(lg);
  if (m && m.key === key) return m;
  const all = collectSets(st), ix = new Map(), b = { key, all, ix };
  all.forEach(s => { if (s.wu) return; const k = lk(s.c, s.w, s.id0), a = ix.get(k); if (a) a.push(s); else ix.set(k, [s]); });
  _setsMemo.set(lg, b);
  return b;
}
const tonOf = a => a.reduce((t, s) => t + s.wt * s.r, 0), topE1 = a => a.reduce((m, s) => (s.z ? m : Math.max(m, s.e1)), 0);
/* Все рабочие подходы сделаны; тренировка закончена: сделаны все или её завершили раньше и остаток никуда не перенесли */
const daySets = (st, d, c, w) => exsAt(st.logs, d, c, w).map(e => { const q = (st.logs[lk(c, w, e.id)] || {}).sets; return Array.isArray(q) ? q.filter(x => x && !isWarmupSet(x)) : []; });
const dayAll = (st, d, c, w) => { const a = daySets(st, d, c, w); return a.length > 0 && a.every(q => q.length > 0 && q.every(x => x.done)); };
const dayClosed = (st, d, c, w) => dayAll(st, d, c, w) || (!!(st.checkins || {})[c + '|' + w + '|' + d.id] && daySets(st, d, c, w).some(q => q.some(x => x.done))
  && !(st.makeups || []).some(m => m && !m.done && m.c === c && m.w === w && m.dayId === d.id));
/* Нагрузку снизили намеренно (разгрузка, лёгкий день): такую тренировку сравниваем только с такой же */
const easyAt = (st, pid, d, c, w) => (st.deloads || []).some(x => x.p === pid && x.k === c + '|' + w) || !!(st.lightDay || {})[c + '|' + w + '|' + d.id];
/* Одна тренировка сейчас [c, w] и тогда [pc, pw]. Обе закончены — сравниваем целиком (whole), иначе по каждому упражнению берём те же по счёту
   подходы. own — какие подходы считать своими (например, только этой недели), end — что считать законченной. null — сравнивать не с чем */
function fairDay(st, pid, d, [c, w], [pc, pw], { own = s => !!s, end = dayClosed } = {}) {
  if (easyAt(st, pid, d, c, w) !== easyAt(st, pid, d, pc, pw)) return null;
  const ix = setsBook(st).ix, of = (x, y) => exsAt(st.logs, d, x, y).map(e => ix.get(lk(x, y, e.id)) || []).filter(q => q.length);
  const a = of(c, w), b = of(pc, pw), mine = a.flat().filter(own); if (!mine.length || !b.length) return null;
  const whole = mine.length === a.flat().length && end(st, d, c, w) && end(st, d, pc, pw) && !isShortAt(st, c, w, d.id) && !isShortAt(st, pc, pw, d.id);
  const r = { now: whole ? tonOf(mine) : 0, was: whole ? tonOf(b.flat()) : 0, whole, e1: [] }; let n = 0;
  a.forEach(xs => {
    const ys = b.find(q => q[0].id === xs[0].id); if (!ys) return; /* другое упражнение или другой хват */
    const at = xs.map((_, i) => i).filter(i => i < ys.length && own(xs[i])), x1 = whole ? xs : at.map(i => xs[i]), y1 = whole ? ys : at.map(i => ys[i]), p = topE1(x1), q = topE1(y1);
    if (!whole) { r.now += tonOf(x1); r.was += tonOf(y1); n += at.length; }
    if (p > 0 && q > 0) r.e1.push({ id: xs[0].id, now: p, was: q });
  });
  /* общего меньше половины — в прошлый раз тренировку бросили в начале или она была другой */
  return r.now > 0 && r.was > 0 && (whole || n * 2 >= mine.length) ? r : null;
}
/* Цикл c к прошлому. weeks — по неделям: n — сколько тренировок сравнили, done — сколько закончено из days; e1 — лучший расчётный максимум
   в тех же тренировках */
function fairCycle(st, c) {
  const pid = st.progId || 'main', days = (st.program || []).filter(d => d.exercises && d.exercises.length), best = {};
  const weeks = weekNums().map(w => {
    const o = { now: 0, was: 0, n: 0, done: days.filter(d => dayClosed(st, d, c, w)).length, days: days.length };
    if (c > 1) days.forEach(d => {
      const f = fairDay(st, pid, d, [c, w], [c - 1, w]); if (!f) return;
      o.now += f.now; o.was += f.was; o.n += 1;
      f.e1.forEach(x => { const q = best[x.id] || (best[x.id] = { id: x.id, now: 0, was: 0 }); q.now = Math.max(q.now, x.now); q.was = Math.max(q.was, x.was); });
    });
    return o;
  });
  const sum = k => weeks.reduce((t, x) => t + x[k], 0);
  return { weeks, now: sum('now'), was: sum('was'), e1: Object.values(best).map(x => ({ ...x, p: pct(x.now, x.was) })) };
}
/* Календарная неделя: каждая её тренировка против самой себя в прошлый раз. cyc — все «прошлые разы» пришлись на ту же неделю прошлого цикла */
function fairWeek(st, from, to) {
  const own = s => s.d >= from && s.d <= to, at = new Map(), out = { now: 0, was: 0, n: 0, cyc: true }, cur = st.progId || 'main';
  setsBook(st).ix.forEach((a, k) => { if (!a.some(own)) return; const [c, w, id] = k.split('|'), q = at.get(id); if (q) q.push(c + '|' + w); else at.set(id, [c + '|' + w]); });
  if (!at.size) return out;
  const like = (x, y) => { const p = WEEKS[x - 1], q = WEEKS[y - 1]; return !!p && !!q && p.lo === q.lo && p.hi === q.hi && p.type === q.type; };
  const past = (pid, d, c, w) => {
    if (pid !== cur) return [c > 1 ? fairDay(st, pid, d, [c, w], [c - 1, w], { own }) : null, true]; /* схема недель другой программы здесь неизвестна */
    for (let i = 0, pc = c, pw = w - 1; i < NW(); i++, pw--) {
      if (pw < 1) { pc -= 1; pw = NW(); } if (pc < 1) break;
      const f = like(w, pw) ? fairDay(st, pid, d, [c, w], [pc, pw], { own }) : null; if (f) return [f, pc === c - 1 && pw === w];
    }
    return [null, true];
  };
  [[cur, st.program], ...Object.keys(st.programs || {}).map(id => [id, (st.programs[id] || {}).program])].forEach(([pid, prog]) => (Array.isArray(prog) ? prog : []).forEach(d => {
    new Set(exsAll(d).flatMap(e => at.get(e.id) || [])).forEach(k => {
      const [c, w] = k.split('|').map(Number), [f, same] = past(pid, d, c, w);
      if (f) { out.now += f.now; out.was += f.was; out.n += 1; out.cyc = out.cyc && same; }
    });
  }));
  return out;
}
/* Итог тренировки: ближайший прошлый цикл, где есть с чем сравнить. Целиком — только если оба раза сделали всё, иначе «за те же подходы» */
function fairPast(st, d) {
  for (let pc = st.cycle - 1; pc >= 1; pc--) {
    const f = fairDay(st, st.progId || 'main', d, [st.cycle, st.week], [pc, st.week], { end: dayAll });
    if (f) return { delta: Math.round(f.now - f.was), whole: f.whole, c: pc };
  }
  return null;
}
const sameTxt = () => RQ('за те же тренировки', 'for the same workouts');
