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
