/* ---------- Что добавить мышце ----------
   Подходы в неделю по программе, если сделать все тренировки. Доли те же, что на карте */
const planSets = (st, m) => st.program.reduce((t, d) => t + d.exercises.reduce((n, e) => n + editSets(st, e) * ((mapWeights(e.id, e.name) || {})[m] || 0) / 100, 0), 0);
/* Что добавят тренировки, которых на этой неделе ещё не было: подходы по мышцам и названия дней.
   doneDays — id сделанных дней, doneSets — сколько рабочих подходов уже есть у упражнения. Начатая тренировка даёт только остаток */
const weekAhead = (st, doneDays, doneSets) => {
  const add = {}, days = [];
  st.program.forEach(d => {
    if (!d.exercises.length || doneDays.has(d.id)) return;
    days.push(d.name);
    d.exercises.forEach(e => {
      const w = mapWeights(e.id, e.name), n = Math.max(0, editSets(st, e) - (doneSets[e.id] || 0)); if (!w || !n) return;
      Object.keys(w).forEach(m => { add[m] = (add[m] || 0) + n * w[m] / 100; });
    });
  });
  return { add, days };
};
/* Подходящие упражнения из библиотеки: мышца в них главная, в программе их ещё нет. Выше те, что меньше нагружают остальное
   и делаются на оборудовании, которое уже есть в программе. Тяжёлое со штангой и трудное для новичка — ниже или совсем не предлагаем */
const muscleIdeas = (st, m, n = 3) => {
  const mine = st.program.flatMap(d => d.exercises).map(libFor).filter(Boolean), have = new Set(mine.map(l => l.id)), eqs = new Set(mine.map(l => l.eq));
  const list = LIB.filter(l => l.w && !have.has(l.id) && !HARD_RE.test(l.id)).map(l => {
    const w = mapWeights(null, i18t(l.name)) || {}, side = Object.keys(w).filter(k => k !== m && !CHEST_PARTS.includes(k) && w[k] >= 50 && !(CHEST_PARTS.includes(m) && k === 'chest')).length;
    return { l, p: w[m] || 0, s: (w[m] || 0) / 100 - side * 0.1 + (eqs.has(l.eq) ? 0.15 : 0) - (HEAVY_RE.test(l.id) ? 0.4 : 0) };
  }).filter(x => x.p >= 100).sort((a, b) => b.s - a.s).map(x => x.l);
  const out = [];
  list.forEach(l => { if (out.length < n && !HEAVY_RE.test(l.id) && !out.some(x => x.eq === l.eq)) out.push(l); });
  list.forEach(l => { if (out.length < n && !out.includes(l)) out.push(l); });
  return out;
};
/* В какой день: туда, где эта мышца уже работает больше всего, чтобы не ломать разделение по дням. Нигде не работает — в самый короткий */
const muscleDay = (st, m) => {
  const v = d => d.exercises.reduce((n, e) => n + ((mapWeights(e.id, e.name) || {})[m] || 0), 0);
  const ds = st.program.map((d, i) => ({ d, i, v: v(d), n: d.exercises.length })), best = ds.slice().sort((a, b) => b.v - a.v || a.n - b.n || a.i - b.i)[0];
  return best ? best.d.id : null;
};
/* Добавить в конец дня. Если тренировка этого дня на текущей неделе уже закончена, упражнение появится со следующей */
const addToDay = (p, dayId, nx) => editProgState(p, p.progId || 'main', pr => pr.map(d => {
  if (d.id !== dayId) return d;
  const last = lastFinished(p, d);
  return { ...d, exercises: [...d.exercises, { ...nx, ...(last ? { from: last + 1 } : {}) }] };
}));
