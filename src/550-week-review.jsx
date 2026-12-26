function collectSets(st) {
    const out = [];
    Object.keys(st.logs || {}).forEach(k => {
      if (!st.logs[k] || typeof st.logs[k] !== 'object') return;
      const [c, w, id0] = k.split('|');
      const sub = st.logs[k] && st.logs[k].sub && st.logs[k].sub.name ? st.logs[k].sub : null;
      const id = sub ? 'sub|' + sub.name : gripId(id0, logGrip(st.logs[k]));
      if (sub) subMus[id] = sub.mus || null;
      const sameW = Math.max(0, ...(Array.isArray(st.logs[k].sets) ? st.logs[k].sets : []).filter(x => x && typeof x === 'object' && !isWarmupSet(x) && x.done && num(x.w) > 0).map(x => num(x.w)));
      let wuSeen = 0;
      (Array.isArray(st.logs[k].sets) ? st.logs[k].sets : []).forEach(s => {
        if (!s || typeof s !== 'object') return;
        const wuF = isWarmupSet(s);
        const wuK = wuF ? wuSeen++ : 0;
        const wt = num(s.w) || (!wuF && s.done ? (sameW || lastWorkW(st.logs, id0)) : (wuF && s.done && (sameW || lastWorkW(st.logs, id0)) ? Math.round((sameW || lastWorkW(st.logs, id0)) * (wuK === 0 ? 0.5 : 0.75) * 2) / 2 : 0)), r = num(s.r) || (!wuF && WEEKS[+w - 1] ? WEEKS[+w - 1].hi : 0);
        if (s.done && ((wt > 0 && r > 0) || (!wuF && wt <= 0))) out.push({ z: wt <= 0, c: +c, w: +w, id, id0, wt, r, rir: s.rir, d: s.d || '', e1: e1rm(wt, r), rest: s.rest > 0 ? s.rest : 0, tr: s.trans > 0 ? s.trans : 0, wd: s.workDuration > 0 ? s.workDuration : 0, wu: wuF });
      });
    });
    return out;
}

/* ---------- Недельный разбор: сводка недели по тренировкам, кардио, самочувствию и телу ---------- */
const exNames = st => { const m = {}; allDays(st).forEach(d => d.exercises.forEach(e => { m[e.id] = e.name; })); return m; };
const sgn = d => (d > 0 ? '+' : d < 0 ? '−' : '') + fmtN(Math.abs(d));
function weekReview(st, mon, T) {
  const end = addDays(mon, 6), pm = addDays(mon, -7), pe = addDays(mon, -1);
  const inR = (d, a, b) => !!d && d >= a && d <= b;
  const sets = setsBook(st).all, names = exNames(st);
  const nameOf = id => String(id).indexOf('sub|') === 0 ? String(id).slice(4) : (names[baseId(id)] ? gripName(names[baseId(id)], idGrip(id)) : i18t("Deleted exercise"));
  const agg = (a, b) => {
    const ws = sets.filter(s => inR(s.d, a, b)), work = ws.filter(s => !s.wu), rirs = work.filter(s => typeof s.rir === 'number');
    return { sets: work.length, ton: Math.round(work.reduce((t, s) => t + s.wt * s.r, 0)), days: new Set(ws.map(s => s.d)).size, rir: rirs.length ? rirs.reduce((t, s) => t + s.rir, 0) / rirs.length : null };
  };
  const cur = agg(mon, end), prev = agg(pm, pe);
  const best = {}, wkBest = {};
  sets.forEach(s => {
    if (s.wu || s.z || !s.d || !(s.e1 > 0)) return;
    if (s.d < mon) best[s.id] = Math.max(best[s.id] || 0, s.e1);
    else if (s.d <= end) wkBest[s.id] = Math.max(wkBest[s.id] || 0, s.e1);
  });
  const records = Object.keys(wkBest).filter(id => best[id] > 0 && wkBest[id] > best[id] + 0.04).map(id => ({ id, name: nameOf(id), e1: wkBest[id], was: best[id], pct: (wkBest[id] / best[id] - 1) * 100 })).sort((a, b) => b.pct - a.pct).slice(0, 3);
  const cw = completedWorkouts(st), wo = cw.filter(w => inR(w.date, mon, end)), wp = cw.filter(w => inR(w.date, pm, pe));
  const plan = (st.program || []).filter(d => d.exercises && d.exercises.length).length;
  const cks = Object.keys(st.checkins || {}).map(k => st.checkins[k]).filter(x => x && inR(x.date, mon, end));
  const avgOf = f => { const v = cks.map(f).filter(x => x > 0); return v.length ? { a: v.reduce((t, x) => t + x, 0) / v.length, n: v.length } : null; };
  const disc = [];
  Object.keys(st.logs || {}).forEach(k => {
    const lg = st.logs[k];
    if (!lg || !lg.discomfort || !(lg.sets || []).some(s => s && s.done && inR(s.d, mon, end))) return;
    disc.push({ name: lg.sub && lg.sub.name ? lg.sub.name : (names[k.split('|')[2]] || ''), note: typeof lg.sessionNote === 'string' ? lg.sessionNote : '' });
  });
  const g = st.cGoals || normGoals(null), cs = weekStats(st, mon), cp = weekStats(st, pm);
  const notes = {};
  (st.notes || []).forEach(n => { if (n && inR(n.date, mon, end)) notes[n.tag] = (notes[n.tag] || 0) + 1; });
  const lastIn = arr => { const a = (arr || []).filter(x => inR(x.date, mon, end)); return a.length ? a[a.length - 1] : null; };
  const kgN = lastIn(st.body), kgP = (st.body || []).filter(x => x.date < mon).pop() || null;
  const wsN = lastIn((st.girth || []).filter(x => x.waist > 0)), wsP = (st.girth || []).filter(x => x.waist > 0 && x.date < mon).pop() || null;
  const rec = T >= mon && T <= addDays(end, 7) ? deloadCheck(st, T) : null;
  return { mon, end, ended: T > end, isCur: T >= mon && T <= end, plan, wo, wpN: wp.length, cur, prev, same: fairWeek(st, mon, end), records, rating: avgOf(x => x.workoutRating), well: avgOf(x => x.wellbeing), disc, g, cs, cp,
    cardioHit: goalHit(g, cs), notes, kg: kgN ? { now: kgN.kg, was: kgP ? kgP.kg : null } : null, waist: wsN ? { now: wsN.waist, was: wsP ? wsP.waist : null } : null, rec: rec && rec.enough ? rec : null };
}
const reviewHas = r => r.wo.length > 0 || r.cur.sets > 0 || r.cs.n > 0 || !!r.kg || !!r.waist || Object.keys(r.notes).length > 0;
const pctD = (a, b) => b > 0 ? Math.round((a / b - 1) * 100) : null, pctS = p => (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%';
/* Подписи к неделе. Тоннаж — только против тех же тренировок в прошлый раз: соседняя неделя по плану легче или тяжелее.
   Подходы и кардио с прошлой неделей сравниваем, когда неделя закончилась, а пока она идёт — просто напоминаем, сколько было */
const volNote = (r, full) => { const p = pctD(r.same.now, r.same.was); return p == null ? '' : pctS(p) + ' ' + (r.same.cyc ? RQ('к прошлому циклу', 'vs last cycle') : RQ('к прошлому разу', 'vs last time')) + (full ? ' ' + sameTxt() : ''); };
const setsNote = r => (!(r.prev.sets > 0) ? '' : r.ended ? sgn(r.cur.sets - r.prev.sets) + ' ' + i18t("vs last week") : i18t("last week: {{n}}", { n: r.prev.sets }));
const cardioNote = r => { const p = pctD(r.cs.min, r.cp.min); return p == null ? '' : r.ended ? pctS(p) + ' ' + i18t("vs last week") : i18t("last week: {{n}}", { n: i18t("{{n}} min", { n: r.cp.min }) }); };
function weekFocus(r) {
  const o = [];
  if (r.rec && !r.rec.suppress && (r.rec.level === 'high' || r.rec.level === 'suggest')) o.push(i18t("Fatigue signals are building: consider a deload week (see Recovery)."));
  if (r.rec && !r.rec.suppress && r.rec.level === 'watch') o.push(RQ('Появились первые признаки усталости (см. «Восстановление»). Пока продолжайте по плану.', 'First fatigue signals have appeared (see Recovery). Keep going to plan for now.'));
  if (r.ended && r.plan > 0 && r.wo.length + r.wpN > 0 && r.wo.length < r.plan) o.push(i18t("{{n}} of {{m}} planned workouts were done. Pick fixed days for the missing ones.", { n: r.wo.length, m: r.plan }));
  if (r.ended && r.cs.n + r.cp.n > 0 && (r.g.min > 0 || r.g.sessions > 0) && !r.cardioHit) {
    o.push(r.g.min > 0 && r.cs.min < r.g.min ? i18t("Cardio goal missed by {{n}} min: plan the sessions in advance.", { n: r.g.min - r.cs.min }) : i18t("Cardio goal missed: plan the sessions in advance."));
  }
  if (r.disc.length) o.push(i18t("Discomfort was marked ({{names}}): watch the technique and hold off on adding weight there. If pain persists, see a doctor.", { names: r.disc.map(d => d.name).filter(Boolean).join(', ') || '—' }));
  if (r.well && r.well.n >= 2 && r.well.a <= 2.5) o.push(i18t("Wellbeing after workouts averages {{a}} out of 5: check your sleep and rest days.", { a: fmtN(Math.round(r.well.a * 10) / 10) }));
  if (r.records.length && o.length < 3) o.push(i18t("Progression is working: keep the plan and don't rush the weights."));
  if (!o.length) o.push(i18t("No changes needed: keep going to plan."));
  return o.slice(0, 3);
}
function reviewLines(r) {
  const L = [], range = shortDay(r.mon) + ' – ' + shortDay(r.end);
  L.push(i18t("Weekly review") + ': ' + range + (r.ended ? '' : ' (' + i18t("in progress") + ')'));
  if (r.wo.length > 0 || r.cur.sets > 0 || r.wpN > 0) {
    L.push(i18t("Workouts") + ': ' + (r.plan > 0 ? i18t("{{n}} of {{m}}", { n: r.wo.length, m: r.plan }) : String(r.wo.length)));
    L.push(i18t("Sets") + ': ' + r.cur.sets + ' · ' + i18t("Volume") + ': ' + fmtKg(r.cur.ton) + ' ' + wLab() + (volNote(r) ? ' (' + volNote(r, true) + ')' : ''));
    if (r.cur.rir != null) L.push(i18t("Average RIR") + ': ' + fmtN(Math.round(r.cur.rir * 10) / 10));
  }
  if (r.records.length) L.push(i18t("New e1RM records") + ': ' + r.records.map(x => x.name + ' ' + fW(x.was) + ' → ' + fW(x.e1) + ' ' + wLab()).join('; '));
  if (r.cs.n > 0 || r.cp.n > 0) L.push(i18t("Cardio") + ': ' + i18t("{{n}} min", { n: r.cs.min }) + ', ' + i18t("sessions: {{n}}", { n: r.cs.n }) + (r.cs.km > 0 ? ', ' + fDist(r.cs.km) + ' ' + dLab() : '') + (r.cs.kcal > 0 ? ', ' + fmtN(r.cs.kcal) + ' ' + i18t("kcal") : '') + ((r.g.min > 0 || r.g.sessions > 0) ? ' · ' + (r.cardioHit ? i18t("goal met") : r.ended ? i18t("goal not met") : RQ('цель пока не выполнена', 'goal not met yet')) : ''));
  if (r.rating) L.push(i18t("Workout rating") + ': ' + fmtN(Math.round(r.rating.a * 10) / 10) + '/5');
  if (r.well) L.push(i18t("Well-being") + ': ' + fmtN(Math.round(r.well.a * 10) / 10) + '/5');
  if (r.disc.length) L.push(i18t("Discomfort") + ': ' + r.disc.map(d => (d.name || '—') + (d.note ? ' (' + d.note + ')' : '')).join('; '));
  if (r.kg) L.push(i18t("Weight") + ': ' + fW(r.kg.now) + ' ' + wLab() + (r.kg.was ? ' (' + sgn(Math.round((r.kg.now - r.kg.was) * (UNIT.sys === 'imperial' ? KG_LBS : 1) * 10) / 10) + ')' : ''));
  if (r.waist) L.push(i18t("Waist") + ': ' + fmtN(r1(cvId('waist', r.waist.now))) + ' ' + lenLab() + (r.waist.was ? ' (' + sgn(r1(cvId('waist', r.waist.now) - cvId('waist', r.waist.was))) + ')' : ''));
  const nt = Object.keys(r.notes);
  if (nt.length) L.push(i18t("Off-gym") + ': ' + nt.map(t => { const tg = TAGS.find(x => x.id === t); return (tg ? tg.name : t) + ' ×' + r.notes[t]; }).join(', '));
  if (r.rec) L.push(i18t("Recovery") + ': ' + levelLab(r.rec.level));
  if (reviewHas(r)) L.push(i18t("For next week") + ': ' + weekFocus(r).join(' '));
  else L.push(i18t("No entries for this week."));
  return L;
}
function WeeklyReview({ st }) {
  const T = today();
  const [off, setOff] = useState(() => { const m = mondayOf(T); return !reviewHas(weekReview(st, m, T)) && reviewHas(weekReview(st, addDays(m, -7), T)) ? -1 : 0; });
  const mon = addDays(mondayOf(T), off * 7);
  const r = useMemo(() => weekReview(st, mon, T), [st.logs, st.cardio, st.body, st.girth, st.notes, st.checkins, st.makeups, st.program, st.programs, st.per, st.cGoals, st.deloads, st.lightDay, st.short, mon, T]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(reviewLines(r).join('\n')); notify(i18t("Review copied")); } catch (e) { notify(i18t("Couldn't copy")); }
  };
  const tile = (label, v, u, sub) => <div key={label} className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[13px] t-sec">{label}</div><div className="num text-[20px] font-bold mt-0.5">{v}{u && <span className="u">{u}</span>}</div>{sub ? <div className="text-[12px] t-mut num">{sub}</div> : null}</div>;
  const strong = r.wo.length > 0 || r.cur.sets > 0 || r.wpN > 0, cardio = r.cs.n > 0 || r.cp.n > 0;
  const T1 = r.plan > 0 && r.wo.length <= r.plan ? i18t("{{n}} of {{m}}", { n: r.wo.length, m: r.plan }) : String(r.wo.length);
  const tiles = [];
  if (strong) {
    tiles.push(tile(i18t("Workouts"), T1, '', r.plan > 0 && r.wo.length > r.plan ? i18t("plan: {{n}}, above plan", { n: r.plan }) : r.wpN > 0 ? i18t("last week: {{n}}", { n: r.wpN }) : ''));
    if (cardio) tiles.push(tile(i18t("Volume"), fmtKg(r.cur.ton), wLab(), volNote(r)));
    else tiles.push(tile(i18t("Sets"), String(r.cur.sets), '', setsNote(r)));
    if (!cardio) tiles.push(tile(i18t("Volume"), fmtKg(r.cur.ton), wLab(), volNote(r)));
    if (!cardio && r.cur.rir != null) tiles.push(tile(i18t("Average RIR"), fmtN(Math.round(r.cur.rir * 10) / 10), '', ''));
    if (cardio) tiles.push(tile(i18t("Sets"), String(r.cur.sets), '', setsNote(r)));
  }
  if (cardio) {
    tiles.push(tile(i18t("Cardio"), String(r.cs.min), i18t("min"), [i18t("sessions: {{n}}", { n: r.cs.n }), cardioNote(r)].filter(Boolean).join(' · ')));
    if (!strong || tiles.length < 4) tiles.push(r.cs.km > 0 ? tile(i18t("Distance"), fDist(r.cs.km), dLab(), '') : tile(i18t("Calories"), fmtN(r.cs.kcal), i18t("kcal"), ''));
  }
  const shownTiles = tiles.slice(0, 4);
  const nt = Object.keys(r.notes), focus = reviewHas(r) ? weekFocus(r) : [];
  const sec = (title, children) => <div className="mt-4"><div className="text-[13px] font-semibold t-sec mb-1.5">{title}</div>{children}</div>;
  const arrow = (dir, dis, label) => <button onClick={() => setOff(o => o + dir)} disabled={dis} aria-label={label} className="shrink-0 w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center t-sec" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', opacity: dis ? 0.35 : 1 }}><Icon n={dir < 0 ? 'arrowl' : 'arrowr'} size={18} /></button>;
  return (
    <section className={cardCls + " p-4"}>
      <h2 className="text-[17px] font-semibold">{i18t("Weekly review")}</h2>
      <div className="flex items-center gap-2 mt-3">
        {arrow(-1, off <= -52, i18t("Previous week"))}
        <div className="flex-1 min-w-0 text-center"><div className="num text-[15px] font-semibold">{shortDay(r.mon)} – {shortDay(r.end)}</div>{!r.ended && <div className="text-[13px]" style={{ color: 'var(--accent)' }}>{i18t("in progress")}</div>}</div>
        {arrow(1, off >= 0, i18t("Next week"))}
      </div>
      {!reviewHas(r) ? <div className="text-[14px] t-sec py-6 text-center">{i18t("No entries for this week.")}</div> : (
        <>
          {shownTiles.length > 0 && <div className="grid grid-cols-2 gap-2 mt-3">{shownTiles}</div>}
          {r.records.length > 0 && sec(i18t("New records"), <p data-wrec="" className="text-[14px] leading-snug">{r.records.map(x => x.name).join(' · ')}</p>)}
          {(r.rating || r.well || r.disc.length > 0) && sec(i18t("How it went"), (
            <div className="space-y-1.5 text-[14px]">
              {r.rating && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Workout rating")}</span><span className="num font-semibold">{fmtN(Math.round(r.rating.a * 10) / 10)}/5</span></div>}
              {r.well && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Well-being")}</span><span className="num font-semibold">{fmtN(Math.round(r.well.a * 10) / 10)}/5</span></div>}
              {r.disc.length > 0 && <div className="flex justify-between gap-3"><span className="t-sec shrink-0">{i18t("Discomfort")}</span><span className="text-end min-w-0" style={{ overflowWrap: 'anywhere' }}>{r.disc.map(d => (d.name || '—') + (d.note ? ' (' + d.note + ')' : '')).join('; ')}</span></div>}
            </div>
          ))}
          {(r.kg || r.waist) && sec(i18t("Body"), (
            <div className="space-y-1.5 text-[14px]">
              {r.kg && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Weight")}</span><span className="num font-semibold">{fW(r.kg.now)} {wLab()}{r.kg.was ? <span className="t-sec font-normal"> · {sgn(Math.round((r.kg.now - r.kg.was) * (UNIT.sys === 'imperial' ? KG_LBS : 1) * 10) / 10)}</span> : null}</span></div>}
              {r.waist && <div className="flex justify-between gap-3"><span className="t-sec">{i18t("Waist")}</span><span className="num font-semibold">{fmtN(r1(cvId('waist', r.waist.now)))} {lenLab()}{r.waist.was ? <span className="t-sec font-normal"> · {sgn(r1(cvId('waist', r.waist.now) - cvId('waist', r.waist.was)))}</span> : null}</span></div>}
            </div>
          ))}
          {(nt.length > 0 || r.rec) && sec(i18t("Recovery"), (
            <div className="flex flex-wrap gap-1.5">
              {nt.map(t => { const tg = TAGS.find(x => x.id === t); return <span key={t} className="num text-[13px] font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-control)] t-sec">{(tg ? tg.name : t) + ' ×' + r.notes[t]}</span>; })}
              {r.rec && <span className="text-[13px] font-semibold px-2.5 py-1 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{levelLab(r.rec.level)}</span>}
            </div>
          ))}
          {focus.length > 0 && sec(i18t("For next week"), <ul className="space-y-2 text-[14px]">{focus.map((f, i) => <li key={i} className="flex gap-2"><span className="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent)' }} /><span className="min-w-0">{f}</span></li>)}</ul>)}
          <button onClick={copy} className="mt-4 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px] t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>{i18t("Copy review")}</button>
        </>
      )}
    </section>
  );
}

