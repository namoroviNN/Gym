function readinessSignals(st, T) {
  const out = [];
  const y = addDays(T, -1);
  const rd = st.ready && st.ready[T];
  if (rd && rd.sleep === 'bad') out.push({ id: 'sleep', strong: true, text: i18t("You marked poor sleep today") });
  if (rd && rd.energy === 'low') out.push({ id: 'energy', strong: true, text: i18t("You marked high fatigue today") });
  (st.notes || []).filter(n => n && (n.date === T || n.date === y)).forEach(n => {
    const v = n.tag === 'sleep' ? noteSleep(n) : firstNum(n.amount || n.text);
    if (n.tag === 'sleep' && v != null && v > 0 && v < 6 && !out.some(o => o.id === 'sleepNote')) out.push({ id: 'sleepNote', strong: v < 5, text: i18t("Short sleep in Off-gym: {{h}} h", { h: fmtN(Math.round(v * 10) / 10) }) });
    if (n.tag === 'feel' && v != null && v >= 1 && v <= 4 && !out.some(o => o.id === 'feelNote')) out.push({ id: 'feelNote', strong: v <= 3, text: i18t("Low well-being in Off-gym: {{v}}/10", { v: fmtN(v) }) });
  });
  const ck = Object.values(st.checkins || {}).filter(c => c && c.date && c.date >= addDays(T, -2) && c.date <= T && typeof c.wellbeing === 'number').sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  if (ck && ck.wellbeing <= 2) out.push({ id: 'checkin', strong: false, text: i18t("You felt drained after the last workout") });
  try { const dc = deloadCheck(st, T); if (dc && dc.level === 'high' && !dc.current) out.push({ id: 'fatigue', strong: false, text: i18t("Fatigue has been building up in recent workouts") }); } catch (e) { quiet(e); }
  return out;
}
const lightKey = st => st.cycle + '|' + st.week + '|' + st.day;
const lightOf = st => (st.lightDay && st.lightDay[lightKey(st)]) || null;
/* облегчение: −10% к рабочим весам или −1 рабочий подход; логи помечаются, чтобы прогрессия не считала этот день ориентиром */
function applyLight(p, mode, why) {
  const day = p.program.find(d => d.id === p.day);
  if (!day) return p;
  const logs = { ...p.logs };
  exsAt(p.logs, day, p.cycle, p.week).forEach(e => {
    const k = lk(p.cycle, p.week, e.id);
    const lg = logs[k] || {};
    let sets = getSets(p.logs, p.cycle, p.week, e.id);
    if (mode === 'w') sets = sets.map(x => (!x.wu && !x.done && num(x.w) > 0 ? { ...x, w: kgStr(Math.max(e.step || 2.5, roundStep(num(x.w) * 0.9, e.step))) } : x));
    if (mode === 's') {
      const work = sets.map((x, i) => ({ x, i })).filter(o => !o.x.wu);
      const lastOpen = work.filter(o => !o.x.done).pop();
      if (work.length >= 2 && lastOpen) sets = sets.filter((_, i) => i !== lastOpen.i);
    }
    logs[k] = { ...lg, sets, light: mode };
  });
  return { ...p, logs, lightDay: { ...(p.lightDay || {}), [lightKey(p)]: { mode, date: today(), why: (why || []).slice(0, 4) } } };
}
function clearLight(p) {
  const day = p.program.find(d => d.id === p.day);
  const logs = { ...p.logs };
  (day ? exsAt(p.logs, day, p.cycle, p.week) : []).forEach(e => { const k = lk(p.cycle, p.week, e.id); if (logs[k] && logs[k].light) { const { light, ...rest } = logs[k]; logs[k] = rest; } });
  const ld = { ...(p.lightDay || {}) }; delete ld[lightKey(p)];
  return { ...p, logs, lightDay: ld };
}
function ReadinessCard({ st, setSt, started }) {
  const [open, setOpen] = useState(false);
  const T = today();
  const rd = (st.ready && st.ready[T]) || null;
  const light = lightOf(st);
  const sig = readinessSignals(st, T);
  const skipped = st.lightSkip === T + '|' + lightKey(st);
  const setRd = patch => setSt(p => ({ ...p, ready: { ...Object.fromEntries(Object.entries(p.ready || {}).filter(([d]) => d >= addDays(T, -30))), [T]: { ...((p.ready || {})[T] || {}), ...patch } } }));
  const chip = (on, label, onClick) => <button role="radio" aria-checked={on} onClick={onClick} className={'flex-1 h-10 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (on ? 'seg-on' : 't-sec')} style={tapStyle}>{label}</button>;
  if (light) return (
    <section className={cardCls + " p-4"} style={{ borderColor: 'var(--border-accent)' }} role="status">
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="moon" size={18} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-semibold">{i18t("Light workout today")}</h2>
          <p className="text-[14px] t-sec leading-snug mt-0.5">{light.mode === 'w' ? i18t("Working weights are 10% lower. Keep the technique clean and stop 2–3 reps short of failure.") : i18t("One working set less in each exercise. Keep the weights and leave 2–3 reps in reserve.")}</p>
          <p className="text-[14px] t-mut leading-snug mt-1">{i18t("This workout won't lower your progression: next time suggestions are based on your normal sessions.")}</p>
        </div>
      </div>
      {!started && <button onClick={() => { undoable(i18t("Normal workout restored")); setSt(p => clearLight(p)); }} className="mt-3 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Back to the normal workout")}</button>}
    </section>
  );
  if (started) return null;
  if (sig.length && !skipped) return (
    <section className={cardCls + " p-4"} style={{ borderColor: 'var(--border-accent)', backgroundImage: 'linear-gradient(180deg, var(--accent-soft), transparent 150px)' }}>
      <div className="text-[13px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>{i18t("Smart adaptation")}</div>
      <h2 className="text-[17px] font-semibold mt-0.5">{i18t("Go lighter today?")}</h2>
      <ul className="mt-2 space-y-1">{sig.map(x => <li key={x.id} className="flex items-start gap-2 text-[13px] t-sec"><span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: x.strong ? 'var(--accent)' : 'var(--accent-mid)' }} />{x.text}</li>)}</ul>
      <p className="text-[13px] leading-snug mt-2">{i18t("A lighter session keeps the habit and the training stimulus without loading your nervous system further.")}</p>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button onClick={() => { setSt(p => applyLight(p, 'w', sig.map(x => x.id))); notify(i18t("Light mode: weights −10%")); }} className="h-12 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("−10% weight")}</button>
        <button onClick={() => { setSt(p => applyLight(p, 's', sig.map(x => x.id))); notify(i18t("Light mode: one set less")); }} className="h-12 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{i18t("−1 set")}</button>
      </div>
      <button onClick={() => setSt(p => ({ ...p, lightSkip: T + '|' + lightKey(p) }))} className="mt-2 w-full h-10 text-[14px] font-semibold t-sec" style={tapStyle}>{i18t("Train as planned")}</button>
    </section>
  );
  if (rd && rd.sleep && rd.energy) return null;
  return (
    <section className={cardCls} onClick={open ? ev => tapClose(ev, () => setOpen(false)) : undefined}>
      <h2><button onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full min-h-12 px-4 py-2 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="moon" size={18} /></span>
        <span className="flex-1 min-w-0 text-[15px] font-semibold">{i18t("How are you today?")}</span>
        {!open && <span className="wide-only text-[13px] t-sec">{RQ('Сон и энергия', 'Sleep and energy')}</span>}
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
      </button></h2>
      <Reveal open={open}><div className="px-4 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div className="text-[13px] t-sec">{i18t("Two taps. If you're tired, the app will offer a lighter session.")}</div>
        <button onClick={() => setRd({ sleep: (rd && rd.sleep) || 'ok', energy: (rd && rd.energy) || 'ok' })} aria-label={i18t("Skip")} className="shrink-0 w-8 h-8 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={14} /></button>
      </div>
      <div className="mt-3 text-[13px] font-medium t-sec mb-1">{i18t("Sleep")}</div>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Sleep")}>
        {chip(rd && rd.sleep === 'bad', i18t("Poor"), () => setRd({ sleep: 'bad' }))}{chip(rd && rd.sleep === 'ok', i18t("Normal"), () => setRd({ sleep: 'ok' }))}{chip(rd && rd.sleep === 'good', i18t("Good"), () => setRd({ sleep: 'good' }))}
      </div>
      <div className="mt-2.5 text-[13px] font-medium t-sec mb-1">{i18t("Energy")}</div>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Energy")}>
        {chip(rd && rd.energy === 'low', i18t("Tired"), () => setRd({ energy: 'low' }))}{chip(rd && rd.energy === 'ok', i18t("Normal"), () => setRd({ energy: 'ok' }))}{chip(rd && rd.energy === 'high', i18t("Fresh"), () => setRd({ energy: 'high' }))}
      </div>
      </div></Reveal>
    </section>
  );
}

