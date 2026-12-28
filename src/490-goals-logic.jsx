function normSGoals(a) {
  const out = [], seen = {};
  (Array.isArray(a) ? a : []).slice(0, 60).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const name = String(x.name || '').trim().slice(0, 90);
    const target = num(x.target);
    if (!name || !(target > 0) || target > 1000) return;
    let id = typeof x.id === 'string' && x.id && x.id.length <= 24 ? x.id : uid();
    if (seen[id]) id = uid();
    seen[id] = 1;
    out.push({
      id, name, key: goalKey(name), kind: x.kind === 'weight' ? 'weight' : 'e1rm', target: rd1(target),
      start: clampN(rd1(num(x.start)), 0, 1000), created: isoDate(x.created) ? x.created : today(), due: isoDate(x.due) ? x.due : '',
      done: x.done === true, doneAt: isoDate(x.doneAt) ? x.doneAt : '',
    });
  });
  return out.slice(0, GOAL_MAX);
}
/* Рабочие подходы упражнения по имени (учитывает разовые замены): точки по датам и лучшие значения за всё время */
function goalPoints(st, key) {
  const names = {};
  allDays(st).forEach(d => d.exercises.forEach(e => { names[e.id] = e.name; }));
  const byDate = {}, best = { e1: 0, wt: 0 };
  Object.keys(st.logs).forEach(k => {
    const p = k.split('|'), id = p[2], lg = st.logs[k];
    if (!lg || !Array.isArray(lg.sets)) return;
    const nm = lg.sub && lg.sub.name ? lg.sub.name : gripName(names[id], names[id] ? logGrip(lg) : '');
    if (!nm || goalKey(nm) !== key) return;
    const ws = lg.sets.filter(x => x && x.done && !isWarmupSet(x));
    const sameW = Math.max(0, ...ws.filter(x => num(x.w) > 0).map(x => num(x.w)));
    ws.forEach(s => {
      const wt = num(s.w) || sameW || lastWorkW(st.logs, id), r = num(s.r) || (WEEKS[+p[1] - 1] ? WEEKS[+p[1] - 1].hi : 0);
      if (!(wt > 0 && r > 0)) return;
      const e1 = e1rm(wt, r);
      best.e1 = Math.max(best.e1, e1); best.wt = Math.max(best.wt, wt);
      if (s.d) { const o = byDate[s.d] || { d: s.d, e1: 0, wt: 0 }; o.e1 = Math.max(o.e1, e1); o.wt = Math.max(o.wt, wt); byDate[s.d] = o; }
    });
  });
  return { pts: Object.keys(byDate).sort().map(d => byDate[d]), best };
}
function goalCalc(st, g, T) {
  const f = g.kind === 'weight' ? 'wt' : 'e1';
  const gp = goalPoints(st, g.key);
  let run = 0;
  const rp = gp.pts.map(p => { run = Math.max(run, p[f]); return { d: p.d, v: run, raw: p[f] }; });
  const cur = rd1(Math.max(gp.best[f], run));
  const base = Math.min(g.start || 0, cur);
  const reached = cur >= g.target - 1e-6 && cur > 0;
  const hit = rp.find(p => p.v >= g.target - 1e-6);
  const progress = reached ? 1 : g.target > base ? clampN((cur - base) / (g.target - base), 0, 1) : 0;
  const winStart = addDays(T, -120);
  const inW = rp.filter(p => p.d >= winStart && p.d <= T);
  let slope = 0, hasPace = false;
  if (inW.length >= 3) {
    const first = inW[0], last = inW[inW.length - 1];
    if (dayDiff(first.d, last.d) >= 21) {
      const before = rp.filter(p => p.d < winStart);
      const baseV = before.length ? before[before.length - 1].v : first.v;
      const baseD = before.length ? winStart : first.d;
      slope = Math.max(0, (last.v - baseV) / Math.max(21, dayDiff(baseD, last.d)));
      hasPace = true;
    }
  }
  const slopeWk = slope * 7, remaining = Math.max(0, g.target - cur);
  let forecast = null, far = false;
  if (!reached && hasPace && slope > 1e-9) {
    const days = Math.ceil(remaining / slope);
    if (days <= 1095) forecast = addDays(T, Math.max(1, days)); else far = true;
  }
  const daysLeft = g.due ? dayDiff(T, g.due) : null;
  const needWk = g.due && daysLeft > 0 && !reached ? remaining / daysLeft * 7 : null;
  let status;
  if (reached) status = 'done';
  else if (g.due && g.due < T) status = 'overdue';
  else if (!hasPace) status = 'nodata';
  else if (slope <= 1e-9) status = 'stalled';
  else if (!g.due) status = 'pace';
  else if (forecast && forecast <= g.due) status = 'ontrack';
  else if (needWk != null && slopeWk >= 0.7 * needWk) status = 'close';
  else status = 'behind';
  return { cur, base, progress, reached, reachedAt: hit ? hit.d : '', hasPace, slopeWk, forecast, far, daysLeft, needWk, status, hist: rp.slice(-12).map(p => rd1(p.raw)), sessions: gp.pts.length };
}
const goalCur = (st, key, kind) => rd1(goalPoints(st, key).best[kind === 'weight' ? 'wt' : 'e1']);
/* Достигнутые цели, которые держались на исправленном или убранном подходе: с прежними записями (was) цель выполнена, с нынешними — нет.
   Если такая же цель уже поставлена заново, старую не возвращаем */
const goalsLost = (st, was) => (st.sGoals || []).filter((g, _, all) => g.done && goalCur(st, g.key, g.kind) < g.target - 1e-6 && goalCur({ ...st, logs: was }, g.key, g.kind) >= g.target - 1e-6 && !all.some(x => !x.done && x.key === g.key && x.kind === g.kind)).map(g => g.id);
function goalExercises(st) {
  const seen = {}, out = [];
  const add = n => { const k = goalKey(n); if (n && !seen[k]) { seen[k] = 1; out.push(n); } };
  st.program.forEach(d => d.exercises.forEach(e => add(e.name)));
  allDays(st).forEach(d => d.exercises.forEach(e => add(e.name)));
  const nmOf = {}; allDays(st).forEach(d => d.exercises.forEach(e => { nmOf[e.id] = e.name; }));
  Object.keys(st.logs).forEach(k => { const lg = st.logs[k], g = logGrip(lg), n = nmOf[k.split('|')[2]]; if (lg && lg.sub && lg.sub.name) add(lg.sub.name); else if (g && n) add(gripName(n, g)); });
  return out;
}
const gDate = s => (s ? fmtD(s) : '');
/* вес в цели: расч. максимум до десятых, рабочий вес как записан */
const gW = (g, v) => (g.kind === 'e1rm' ? fE(v) : fW(v));
const paceStr = kgWk => fmtN(Math.round((UNIT.sys === 'imperial' ? kgWk * KG_LBS : kgWk) * 10) / 10);
const kindLab = k => k === 'weight' ? i18t("Working weight") : E1();
function statusLab(s) {
  return s === 'done' ? i18t("Reached") : s === 'ontrack' ? i18t("On track") : s === 'close' ? i18t("Almost on pace") : s === 'behind' ? i18t("Needs a faster pace")
    : s === 'stalled' ? i18t("Progress has stalled") : s === 'overdue' ? i18t("Deadline passed") : s === 'pace' ? i18t("Forecast ready") : i18t("Not enough data");
}
const statusStyle = s => (s === 'done' || s === 'ontrack' || s === 'pace') ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'var(--border-subtle)', color: 'var(--text-secondary)' };
const goalTapStyle = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };


/* ---------- Авто-разгрузка ---------- */
const DL_PCT = 0.85, DL_SETS = 2, DL_MAX = 40;
