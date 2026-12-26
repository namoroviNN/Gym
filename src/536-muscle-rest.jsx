/* ---------- Отдых мышц ----------
   Примерная оценка по дням: сколько рабочих подходов получила мышца и сколько дней прошло. Помогающая работа считается частично.
   До 3 подходов — день отдыха, до 8 — два, больше — три. Если мышцу нагрузили раньше срока, недоотдохнувшая часть прибавляется к новой. */
const restDays = v => v < 3 ? 1 : v <= 8 ? 2 : 3;
/* sets — все подходы дневника, weightsOf — доли мышц упражнения. Ответ по мышце: через сколько дней готова (left) и что было в последний раз */
function muscleRest(sets, weightsOf, T) {
  const from = addDays(T, -60), by = {}, out = {};
  sets.forEach(s => {
    if (s.wu || !s.d || s.d < from || s.d > T) return;
    const w = weightsOf(s.id); if (!w) return;
    Object.keys(w).forEach(m => {
      const days = by[m] || (by[m] = {}), o = days[s.d] || (days[s.d] = { v: 0, ids: [] });
      o.v += w[m] / 100; if (!o.ids.includes(s.id)) o.ids.push(s.id);
    });
  });
  Object.keys(by).forEach(m => {
    let load = 0, need = 0, last = null;
    Object.keys(by[m]).sort().forEach(d => {
      const o = by[m][d]; if (o.v < 0.95) return; /* меньше подхода отдых не сдвигает */
      const gone = last ? dayDiff(last.d, d) : 0, rest = last && gone < need ? load * (need - gone) / need : 0;
      load = rest + o.v; need = restDays(load); last = { d, v: o.v, ids: o.ids };
    });
    if (last) out[m] = { left: Math.max(0, need - dayDiff(last.d, T)), ago: dayDiff(last.d, T), last };
  });
  return out;
}
/* Подходы мышцы по календарным неделям, от старых к новым. mon — понедельник текущей недели, n — сколько недель показать.
   Возвращает null, если тренировки были меньше чем в двух неделях: сравнивать ещё не с чем */
function muscleWeeks(sets, weightsOf, m, mon, n) {
  const weeks = Array.from({ length: n }, (_, i) => ({ mon: addDays(mon, (i - n + 1) * 7), v: 0 })), used = new Set();
  sets.forEach(s => {
    if (s.wu || !s.d || s.d < weeks[0].mon) return;
    const i = Math.floor(dayDiff(weeks[0].mon, s.d) / 7); if (i >= n) return;
    used.add(i);
    weeks[i].v += ((weightsOf(s.id) || {})[m] || 0) / 100;
  });
  return used.size < 2 ? null : weeks.map(w => ({ ...w, v: Math.round(w.v * 10) / 10 }));
}
