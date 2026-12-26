/* ---------- «Дневник»: итог тренировки ---------- */
function workoutSummary({ st, day, dayRaw, mk }) {
  let ton = 0, sets = 0; const marks = [];
  const prs = [];
  day.exercises.forEach(ex => {
    const k = lk(st.cycle, st.week, ex.id), ent = st.logs[k] || {}, ss = (ent.sets || []).filter(x => x.done);
    ss.forEach(x => { if (!isWarmupSet(x)) { ton += num(x.w) * num(x.r); sets += 1; } if (x.t) marks.push(x); });
    const curBest = Math.max(0, ...ss.filter(x => !x.wu && num(x.w) > 0 && num(x.r) > 0).map(x => e1rm(num(x.w), num(x.r))));
    if (ent.sub || curBest <= 0) return;
    let hist = 0;
    Object.keys(st.logs).forEach(k2 => { if (k2 === k) return; if (k2.split('|')[2] !== ex.id) return; const e2 = st.logs[k2]; if (!e2 || e2.sub || logGrip(e2) !== logGrip(ent)) return; (e2.sets || []).forEach(x => { if (x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0) hist = Math.max(hist, e1rm(num(x.w), num(x.r))); }); });
    if (hist > 0 && curBest > hist) prs.push({ name: gripName(ex.name, logGrip(ent)), e1: Math.round(curBest * 10) / 10, prev: Math.round(hist * 10) / 10 });
  });
  const past = mk ? null : fairPast(st, dayRaw), sp = sessionSpan(marks), mins = sp.mins;
  return { ...summaryFacts(st, day, mk, past || shortOf(st) ? 0 : ton), short: !mk && !!shortOf(st), sets, name: day.name, ton, past, mins, split: sp.split, prs };
}
/* Итог текстом, в буфер обмена */
function copyWorkoutSummary(d, { st, day, ci }) {
  const L = [RQ('Итог тренировки: ', 'Workout summary: ') + d.name + RQ(' (цикл ' + st.cycle + ', неделя ' + st.week + ')', ' (cycle ' + st.cycle + ', week ' + st.week + ')')];
  L.push(RQ('Длительность: ', 'Duration: ') + (d.mins > 0 ? d.mins + RQ(' мин', ' min') : RQ('нет данных', 'no data')) + RQ(' · тоннаж: ', ' · volume: ') + fmtKg(d.ton) + ' ' + wLab() + '');
  if (d.short) L.push(RQ('Короткая тренировка: времени было мало, часть подходов убрана намеренно', 'Short workout: little time, some sets were cut on purpose'));
  const dKg = n => ': ' + (n >= 0 ? '+' : '−') + fmtKg(Math.abs(n)) + ' ' + wLab();
  if (d.past) L.push(RQ('К циклу ', 'Vs cycle ') + d.past.c + (d.past.whole ? '' : RQ(' за те же подходы', ' for the same sets')) + dKg(d.past.delta));
  else if (d.weekDelta != null) L.push(RQ('К неделе ', 'Vs week ') + d.prevWeek + dKg(d.weekDelta));
  else if (!d.short && !d.mk && st.cycle === 1) L.push(RQ('Сравнение: первая запись такой тренировки', 'Comparison: first record of this workout'));
  day.exercises.forEach(ex => {
    const ent = st.logs[lk(st.cycle, st.week, ex.id)] || {};
    const ss = (ent.sets || []).filter(x => x.done && !x.wu);
    if (ss.length) L.push('- ' + (ent.sub ? ent.sub.name + RQ(' (замена вместо ', ' (swap for ') + ex.name + ')' : gripName(ex.name, logGrip(ent))) + ': ' + ss.map(x => fW(num(x.w)) + '×' + fmtN(num(x.r)) + (typeof x.rir === 'number' ? ' (RIR ' + x.rir + ')' : '')).join(', '));
  });
  if (ci && !ci.skipped) {
    const parts = [];
    if (ci.waterIntake) parts.push(RQ('вода: ', 'water: ') + fmtWater(ci.waterIntake));
    if (ci.workoutRating) parts.push(RQ('оценка тренировки: ', 'workout rating: ') + ci.workoutRating + '/5');
    if (ci.wellbeing) parts.push(RQ('самочувствие: ', 'well-being: ') + ci.wellbeing + '/5 (' + WELL[ci.wellbeing - 1] + ')');
    if (parts.length) L.push(RQ('Опрос после тренировки: ', 'Post-workout survey: ') + parts.join(', '));
  }
  L.push(d.prs.length ? RQ('Новые рекорды (расч. максимум): ', 'New e1RM records: ') + d.prs.map(r => r.name + ' ' + fE(r.e1) + ' ' + wLab() + RQ(' (было ', ' (was ') + fE(r.prev) + ')').join('; ') : RQ('Новых рекордов нет', 'No new e1RM records'));
  const text = L.join('\n');
  try { navigator.clipboard.writeText(text).then(() => notify(i18t("Summary copied")), () => notify(i18t("Couldn't copy the summary"))); } catch (err) { notify(i18t("Couldn't copy the summary")); }
}
