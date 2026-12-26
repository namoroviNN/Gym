function DeloadBanner({ st, setSt }) {
  const chk = deloadCheck(st, today());
  const box = { background: 'var(--accent-soft)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-card)' };
  if (chk.current) {
    return (
      <div className="enter p-4" style={box} role="status">
        <div className="flex items-center gap-2"><span style={{ color: 'var(--accent)', display: 'flex' }}><Icon n="moon" size={18} /></span><span className="text-[15px] font-semibold">{i18t("Deload week")}</span></div>
        <div className="text-[13px] t-sec mt-1.5">{i18t("Weights about 15% lower, 2 working sets per exercise. Keep 3–4 reps in reserve.")}</div>
        <button onClick={() => { setSt(p => cancelDeload(p)); notify(i18t("Normal week restored")); }} className="mt-3 h-10 px-4 rounded-full text-[13px] font-semibold" style={{ ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Back to a normal week")}</button>
      </div>
    );
  }
  if (!(chk.level === 'suggest' || chk.level === 'high') || chk.suppress || chk.skipped) return null;
  const top = chk.signals.slice().sort((a, b) => b.pts - a.pts).slice(0, 2);
  return (
    <div className="enter p-4" style={box} role="region" aria-label={i18t("Deload")}>
      <div className="flex items-center gap-2"><span style={{ color: 'var(--accent)', display: 'flex' }}><Icon n="moon" size={18} /></span><span className="text-[15px] font-semibold">{chk.level === 'high' ? i18t("Your body needs a lighter week") : i18t("Time to think about a deload")}</span></div>
      <ul className="mt-2 space-y-1">{top.map(s => <li key={s.id} className="text-[13px] t-sec">{sigText(s)}</li>)}</ul>
      {WEEKS[st.week - 1] && WEEKS[st.week - 1].type === 'light' && <div className="text-[13px] t-mut mt-2">{i18t("This week is already light in your plan: add no weight and keep 3–4 reps in reserve.")}</div>}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button onClick={() => { setSt(p => applyDeload(p)); notify(i18t("Deload week on: 2 working sets, weights −15%")); }} className="h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Make this a deload week")}</button>
        <button onClick={() => setSt(p => ({ ...p, dlSkip: dlWeekKey(p) }))} className="h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Not now")}</button>
      </div>
    </div>
  );
}

function RecoveryCard({ st, setSt }) {
  const [info, setInfo] = useState(false);
  const chk = deloadCheck(st, today());
  const mine = (st.deloads || []).filter(x => x.p === st.progId).slice(-5).reverse();
  const chip = chk.level === 'ok' || !chk.enough && chk.level === 'ok' ? { background: 'var(--border-subtle)', color: 'var(--text-secondary)' } : { background: 'var(--accent-soft)', color: 'var(--accent)' };
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0"><span style={{ color: ACCENT }}><Icon n="moon" size={20} /></span><h2 className="text-[17px] font-semibold">{i18t("Recovery")}</h2></div>
        <span className="shrink-0 text-[13px] font-semibold px-2.5 py-1 rounded-full" style={chip}>{chk.level === 'ok' && !chk.enough ? i18t("Not enough data") : levelLab(chk.level)}</span>
      </div>
      <div className="text-[13px] t-sec mt-0.5">{i18t("Fatigue signals from your recent training")}</div>
      {chk.signals.length === 0 && (
        <div className="mt-3 text-[13px] t-sec rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
          {chk.enough ? i18t("No signs of overload. Strength and reps in reserve look normal.") : i18t("At least 3 workout days in the last 5 weeks and 2 in the last 10 days are needed for an assessment.")}
        </div>
      )}
      {chk.signals.length > 0 && (
        <ul className="mt-3 space-y-2">
          {chk.signals.map(s => (
            <li key={s.id} className="flex items-start gap-2.5 rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
              <span className="mt-1.5 shrink-0" style={{ width: 8, height: 8, borderRadius: 99, background: s.lvl === 'strong' ? 'var(--accent)' : 'var(--accent-mid)' }} />
              <span className="text-[13px]">{sigText(s)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="num text-[13px] t-sec mt-3">{chk.signals.some(s => s.id === 'streak') ? '' : i18t("Weeks in a row without a deload: {{n}}", { n: chk.streak }) + ' · '}{chk.lastAt ? i18t("Last deload: {{d}}", { d: gDate(chk.lastAt) }) : i18t("No deloads yet")}</div>
      {chk.recent && !chk.current && <div className="text-[13px] t-mut mt-1">{i18t("A deload was done recently, so no new suggestions for now.")}</div>}
      {chk.current
        ? <button onClick={() => { setSt(p => cancelDeload(p)); notify(i18t("Normal week restored")); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Back to a normal week")}</button>
        : <button onClick={() => { setSt(p => applyDeload(p)); notify(i18t("Deload week on: 2 working sets, weights −15%")); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={(chk.level === 'suggest' || chk.level === 'high') ? btnPri : { ...goalTapStyle, background: 'var(--bg-control)' }}>{i18t("Make this a deload week")}</button>}
      {mine.length > 0 && (
        <div className="mt-3">
          <div className="text-[13px] t-sec mb-1">{i18t("Deload weeks")}</div>
          {mine.map(x => { const q = x.k.split('|'); return <div key={x.k} className="num text-[13px] flex justify-between py-1 border-t border-[color:var(--border-subtle)] first:border-t-0"><span>{i18t("Cycle {{c}} · week {{w}}", { c: q[0], w: q[1] })}</span><span className="t-sec">{x.at ? gDate(x.at) : ''}</span></div>; })}
        </div>
      )}
      <button onClick={() => setInfo(o => !o)} aria-expanded={info} className="mt-3 text-[13px] font-semibold flex items-center gap-1" style={{ ...goalTapStyle, color: 'var(--accent)', background: 'none', border: 0, padding: 0 }}>{i18t("How it works")}<span style={{ display: 'flex', transform: info ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={14} /></span></button>
      <div className={'fold' + (info ? ' open' : '')} aria-hidden={!info}><div className="fold-in"><p className="text-[13px] t-sec mt-2">{i18t("The app compares your last 10 days with the previous 4 weeks: e1RM, reps in reserve, missed reps, discomfort marks, wellbeing and how many weeks in a row you have trained. A deload week keeps the exercises but cuts working sets to 2 and weights by about 15%. Deload weeks are skipped when the next cycle's weights are planned and in these comparisons.")}</p></div></div>
    </section>
  );
}

/* ---------- Домашний минимум: короткий ежедневный список, отметка одним нажатием, нагрузка растёт сама ---------- */
const HOME_GROW_DAYS = 5;
const homeDefaults = () => [
  { id: 'h1', name: RQ('Подтягивания на турнике', 'Pull-ups on a bar'), kind: 'reps', sets: 1, reps: 5, cap: 12 },
  { id: 'h2', name: RQ('Брусья', 'Dips'), kind: 'reps', sets: 1, reps: 8, cap: 15 },
  { id: 'h3', name: RQ('Махи гантелями в стороны', 'Dumbbell lateral raises'), kind: 'reps', sets: 1, reps: 12, cap: 20 },
  { id: 'h4', name: RQ('Растяжка и мобилити', 'Stretching and mobility'), kind: 'min', min: 10, cap: 20 },
];
const homeNew = () => ({ items: [], log: {}, wk: mondayOf(today()), ups: null, v1: true, v2: true });
/* Один раз: нетронутый старый стартовый список (набор автора) без единой отметки очищается — человек выбирает свой набор */
const homeV2 = h => {
  if (!h || h.v2) return h;
  const def = homeDefaults(), its = h.items || [];
  const same = its.length === def.length && its.every((it, i) => it.id === def[i].id && it.kind === def[i].kind && (it.reps || 0) === (def[i].reps || 0) && (it.min || 0) === (def[i].min || 0) && (it.sets || 1) === (def[i].sets || 1));
  const empty = !Object.keys(h.log || {}).length;
  return { ...h, v2: true, items: same && empty ? [] : its };
};
/* Один раз: стандартные упражнения переходят на 1 подход по умолчанию (как в новых списках) */
const homeV1 = h => h.v1 ? h : { ...h, v1: true, items: h.items.map(it => (['h1', 'h2', 'h3'].includes(it.id) && it.kind === 'reps' && it.sets === 3) ? { ...it, sets: 1 } : it) };
const homeTarget = it => it.kind === 'min' ? it.min + '\u00a0' + RQ('мин', 'min') : it.kind === 'sec' ? it.sec + '\u00a0' + RQ('с', 's') : it.sets + '\u00a0×\u00a0' + it.reps;
const homeDone = (h, date) => (h && h.log && h.log[date]) || [];
const homeWeekCount = (h, id, wk) => { let n = 0; for (let i = 0; i < 7; i++) if (homeDone(h, addDays(wk, i)).includes(id)) n++; return n; };
/* Следующая ступень: +1 повторение до потолка, затем +1 подход и меньше повторений; для минут — +1 мин до потолка */
const homeBump = it => {
  if (it.kind === 'min') return it.min < (it.cap || 20) ? { ...it, min: it.min + 1 } : it;
  if (it.kind === 'sec') return it.sec < (it.cap || 90) ? { ...it, sec: Math.min(it.cap || 90, it.sec + 5) } : it;
  if (it.reps < (it.cap || 12)) return { ...it, reps: it.reps + 1 };
  if (it.sets < 5) return { ...it, sets: it.sets + 1, reps: Math.max(1, (it.cap || 12) - 4) };
  return it;
};
