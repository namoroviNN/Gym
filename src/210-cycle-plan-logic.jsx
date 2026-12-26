function doneDateOf(state, c, w, d) {
  const day = state.program.find(x => x.id === d);
  if (!day) return '';
  let min = '', all = day.exercises.length > 0;
  exsAt(state.logs, day, c, w).forEach(e => {
    const ws = ((state.logs[lk(c, w, e.id)] || {}).sets || []).filter(x => x && !isWarmupSet(x));
    if (!ws.length || !ws.every(x => x.done)) all = false;
    ws.forEach(x => { if (x.done && x.d && (!min || x.d < min)) min = x.d; });
  });
  /* закончена кнопкой «Закончить тренировку» — сделана, даже если часть подходов пропущена или перенесена */
  return min ? (all || (state.checkins && state.checkins[schedKey(c, w, d)]) ? min : '~' + min) : '';
}
/* Доработки цикла как записи календаря: на дату переноса, после выполнения — на день, когда сделаны */
function cycleMakeups(state, c) {
  const days = state.program.filter(d => d.exercises.length);
  return (Array.isArray(state.makeups) ? state.makeups : []).filter(m => m.c === c).map(m => {
    const i = days.findIndex(d => d.id === m.dayId); if (i < 0) return null;
    const done = m.done ? (m.doneAt || m.date) : '';
    return { key: 'mk:' + m.id, mk: m.id, c, w: m.w, d: m.dayId, idx: i + 1, name: tpl(RQ('Доработка: {n}', 'Make-up: {n}'), { n: days[i].name.replace(/ (?=\d+$)/, '\u00a0') }), items: m.items.map(x => x.name + '\u00a0×' + x.left).join(', '), planned: m.date, done, started: false, date: done || m.date };
  }).filter(Boolean);
}
const sesTag = x => x.mk ? tpl(RQ('Д{n}', 'U{n}'), { n: x.idx }) : weekShort(x.w) + x.idx;
const mkTagSt = done => done ? { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent)' } : { background: 'transparent', color: 'var(--accent)', border: '1px dashed var(--accent)' };
function cycleSessions(state, c) {
  const out = [];
  const days = state.program.filter(d => d.exercises.length);
  weekNums().forEach(w => days.forEach((d, i) => {
    const dd = doneDateOf(state, c, w, d.id);
    const planned = (state.sched && state.sched[schedKey(c, w, d.id)]) || '';
    const done = dd && dd[0] !== '~' ? dd : '';
    /* начатая, но не законченная: стоит на дне, когда начали; если её запланировали доделать позже — на той дате */
    const begun = dd && !done ? dd.slice(1) : '', later = planned > begun;
    out.push({ key: schedKey(c, w, d.id), c, w, d: d.id, idx: i + 1, name: d.name, planned, done, started: !!dd, begun: later ? '' : begun, date: done || (later ? planned : begun) || planned });
  }));
  return out;
}
const sessMuscles = (state, dayId) => {
  const day = state.program.find(x => x.id === dayId); const m = {};
  (day ? day.exercises : []).forEach(e => { const w = exWeights(e.id, e.name) || {}; Object.keys(w).forEach(k => { if (w[k] >= 60 || !EXTRA_M.includes(k)) m[k] = (m[k] || 0) + w[k]; }); });
  return m;
};
const overlapOf = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); let mn = 0, mx = 0; const both = []; ks.forEach(k => { const x = a[k] || 0, y = b[k] || 0; mn += Math.min(x, y); mx += Math.max(x, y); if (x >= 100 && y >= 100) both.push(k); }); return { r: mx ? mn / mx : 0, both }; };
function freeDateNear(taken, from, avoid) {
  for (let i = 1; i <= 4; i++) for (const sgn of [1, -1]) {
    const d = addDays(from, sgn * i);
    if (d < today()) continue;
    if (taken.has(d) || taken.has(addDays(d, -1)) || taken.has(addDays(d, 1))) continue;
    if (avoid && avoid(d)) continue;
    return d;
  }
  return null;
}
function planHints(state, c) {
  const ses = cycleSessions(state, c).filter(x => x.date);
  if (ses.length < 2) return [];
  const H = [];
  const byDate = {};
  ses.forEach(x => { (byDate[x.date] = byDate[x.date] || []).push(x); });
  const dates = Object.keys(byDate).sort();
  const taken = new Set(dates);
  const lab = x => x.name + ' · ' + tpl(RQ('неделя {w}', 'week {w}'), { w: x.w });
  // 1. две тренировки в один день
  dates.forEach(d => { if (byDate[d].length > 1) { const mv = byDate[d].filter(x => !x.done).pop(); const to = mv && freeDateNear(taken, d); H.push({ id: 'same' + d, lvl: 'warn', title: i18t("Two workouts on {{d}}", { d: shortDate(d) }), why: i18t("A second full session the same day mostly adds fatigue: the weights in it are usually 10–15% lower and technique gets worse."), alt: [i18t("Move one of them to another day."), i18t("If you really want two sessions, split them by at least 6 hours and keep the second one light.")], move: mv && to ? { key: mv.key, to, label: lab(mv) } : null }); } });
  // 2. три и больше дней подряд
  let run = [dates[0]];
  const flush = () => {
    if (run.length >= 3) {
      const last = byDate[run[run.length - 1]].filter(x => !x.done)[0] || null;
      const to = last ? freeDateNear(taken, run[run.length - 1]) : null;
      H.push({ id: 'run' + run[0], lvl: 'warn', title: i18t("{{n}} days in a row: {{a}} – {{b}}", { n: run.length, a: shortDate(run[0]), b: shortDate(run[run.length - 1]) }), why: i18t("The nervous system and joints need about 48 hours between hard sessions. By the third day in a row working weights usually drop 5–10% and form slips, so the last workout gives less than it costs."), alt: [i18t("Put a rest or light cardio day in between."), i18t("If the days train different muscles (upper/lower), back-to-back is acceptable: watch how you feel."), i18t("Or keep the plan and make the third workout lighter (−10% weight).")], move: last && to ? { key: last.key, to, label: lab(last) } : null });
    }
  };
  for (let i = 1; i < dates.length; i++) { if (dayDiff(dates[i - 1], dates[i]) === 1) run.push(dates[i]); else { flush(); run = [dates[i]]; } }
  flush();
  // 3. одни и те же мышцы два дня подряд
  for (let i = 1; i < dates.length; i++) {
    if (dayDiff(dates[i - 1], dates[i]) !== 1) continue;
    const a = byDate[dates[i - 1]][0], b = byDate[dates[i]][0];
    if (a.d === b.d) continue;
    const o = overlapOf(sessMuscles(state, a.d), sessMuscles(state, b.d));
    if (o.r >= 0.35 && o.both.length) {
      const to = !b.done ? freeDateNear(taken, dates[i]) : null;
      H.push({ id: 'mus' + dates[i], lvl: 'info', title: i18t("Same muscles two days in a row: {{m}}", { m: o.both.slice(0, 3).map(k => MUSCLES[k]).join(', ') }), why: i18t("{{a}} and {{b}} hit the same main muscles. Big muscle groups recover in 48–72 hours, so the second day starts tired.", { a: a.name, b: b.name }), alt: [i18t("Leave a day between them or put the other workout in the middle.")], move: to ? { key: b.key, to, label: lab(b) } : null });
    }
  }
  // 4. тяжёлая неделя с перерывом меньше 48 ч
  const hard = ses.filter(x => WEEKS[x.w - 1] && WEEKS[x.w - 1].type === 'hard').sort((p, q) => (p.date < q.date ? -1 : 1));
  for (let i = 1; i < hard.length; i++) if (dayDiff(hard[i - 1].date, hard[i].date) < 2 && hard[i - 1].date !== hard[i].date) { H.push({ id: 'hard', lvl: 'info', title: i18t("Hard week with little rest"), why: i18t("In the hard week (4–6 reps) heavy sets tax the nervous system the most. 48 hours between sessions keeps the weights up."), alt: [i18t("Spread the hard-week workouts every other day if your schedule allows.")], move: null }); break; }
  // 5. длинный перерыв
  for (let i = 1; i < dates.length; i++) { const g = dayDiff(dates[i - 1], dates[i]); if (g >= 5) H.push({ id: 'gap' + dates[i], lvl: 'info', title: i18t("{{n}} days without training: {{a}} – {{b}}", { n: g - 1, a: shortDate(addDays(dates[i - 1], 1)), b: shortDate(addDays(dates[i], -1)) }), why: i18t("You won't lose strength in that time, but progress per week slows down. If it's a holiday or a busy week, that's fine."), alt: [i18t("If you can, move one workout into the gap.")], move: null }); }
  // 6. порядок недель
  for (const x of ses) { const prev = ses.find(y => y.w === x.w - 1 && !y.done && y.date && y.date > x.date); if (prev && !x.done) { H.push({ id: 'order', lvl: 'info', title: i18t("Weeks overlap"), why: i18t("{{a}} is planned after {{b}}. Progression goes light → medium → hard, so the weights may feel off.", { a: prev.name + ' · ' + tpl(RQ('неделя {w}', 'week {w}'), { w: prev.w }), b: x.name + ' · ' + tpl(RQ('неделя {w}', 'week {w}'), { w: x.w }) }), alt: [i18t("Swap the dates or finish the previous week first.")], move: null }); break; } }
  if (!H.length && ses.length >= 3) H.push({ id: 'ok', lvl: 'ok', title: i18t("Looks well balanced"), why: i18t("There is at least one day between workouts and the weeks go in order. That's an even load for recovery."), alt: [], move: null });
  return H;
}
function buildPlanIcs(state, c) {
  const pad2 = n => String(n).padStart(2, '0');
  const r = normRem(state.rem);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GymOtrYAd//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  cycleSessions(state, c).concat(cycleMakeups(state, c)).filter(x => x.planned && !x.done).forEach(x => {
    const [y, m, d] = x.planned.split('-').map(Number), [h, mi] = r.time.split(':').map(Number);
    const a = new Date(y, m - 1, d, h, mi), b = new Date(a.getTime() + r.mins * 60000);
    const f = t => t.getFullYear() + pad2(t.getMonth() + 1) + pad2(t.getDate()) + 'T' + pad2(t.getHours()) + pad2(t.getMinutes()) + '00';
    L.push('BEGIN:VEVENT', 'UID:plan-' + x.key.replace(/[|:]/g, '-') + '@smart-training-diary', 'SEQUENCE:' + Math.floor(Date.now() / 60000), 'DTSTAMP:' + stamp, 'DTSTART:' + f(a), 'DTEND:' + f(b), 'SUMMARY:' + esc(x.name + (x.mk ? ' (' + x.items + ')' : '') + ' · ' + i18t("Cycle {{c}}, week {{w}}", { c: x.c, w: x.w })), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(i18t("Time to train")), 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
