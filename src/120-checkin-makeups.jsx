/* Чек-ин после тренировки: хранится отдельно в st.checkins["цикл|неделя|день"] */
const WELL = new Proxy(["Wrecked", "Poor", "Okay", "Good", "Full of energy"], { get: (t, k) => (typeof k === 'string' && /^\d+$/.test(k) && typeof t[k] === 'string') ? i18t(t[k]) : t[k] });
const fmtWater = ml => UNIT.sys === 'imperial' ? Math.round(ml / ML_FLOZ) + ' fl oz' : ml >= 1000 ? (Math.round(ml / 10) / 100).toLocaleString(LOC()) + ' ' + i18t("l") : Math.round(ml) + ' ' + i18t("ml");
function normCheckin(x) {
  if (!x || typeof x !== 'object') return null;
  const wn = Number(x.waterIntake), r1 = Math.round(Number(x.workoutRating)), r2 = Math.round(Number(x.wellbeing));
  return {
    waterIntake: isFinite(wn) && wn > 0 ? Math.min(20000, Math.round(wn)) : null,
    workoutRating: r1 >= 1 && r1 <= 5 ? r1 : null,
    wellbeing: r2 >= 1 && r2 <= 5 ? r2 : null,
    skipped: x.skipped === true,
    date: typeof x.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : '',
    savedAt: isFinite(Number(x.savedAt)) ? Number(x.savedAt) : 0,
  };
}
function normCheckins(m) {
  const out = {};
  if (m && typeof m === 'object' && !Array.isArray(m)) Object.keys(m).forEach(k => { const v = normCheckin(m[k]); if (v) out[k] = v; });
  return out;
}
function Face({ v, size = 22 }) {
  const c = [12.5, 14, 15.5, 17.5, 19.5][Math.max(0, Math.min(4, v - 1))];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9 10h.01M15 10h.01" />
      <path d={'M8 15.5Q12 ' + c + ' 16 15.5'} />
    </svg>
  );
}
function StarGlyph({ on, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8z" />
    </svg>
  );
}
/* Доработки: перенос невыполненных упражнений на другой день (st.makeups) */
function normMakeups(a) {
  const out = [];
  (Array.isArray(a) ? a : []).forEach(m => {
    if (!m || typeof m !== 'object' || m.id == null) return;
    const items = (Array.isArray(m.items) ? m.items : []).filter(it => it && it.id != null).map(it => ({ id: String(it.id), name: String(it.name == null ? '' : it.name), left: Math.max(1, Math.round(Number(it.left)) || 1) }));
    const c = Math.max(1, Math.round(Number(m.c)) || 1), w = Number(m.w) >= 1 && Number(m.w) <= PER_MAXW ? Math.round(Number(m.w)) : 1;
    if (!items.length || typeof m.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.date)) return;
    out.push({ id: String(m.id), date: m.date, c, w, dayId: String(m.dayId == null ? '' : m.dayId), title: String(m.title == null ? 'Доработка' : m.title), items, created: isFinite(Number(m.created)) ? Number(m.created) : 0, done: m.done === true, doneAt: typeof m.doneAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.doneAt) ? m.doneAt : '' });
  });
  return out;
}
const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return (m > 10 && m < 15) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
const longDate = s => { try { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return s; } };
function FinishDialog({ list, busy, onClose, onNoTransfer, onPick }) {
  const [step, setStep] = useState('ask');
  useDialogFocus(onClose);
  useBack(() => setStep('ask'), step === 'day', 2);
  const [sel, setSel] = useState(null);
  const t0 = today();
  const days = [1, 2, 3, 4, 5, 6, 7].map(n => addDays(t0, n));
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-primary)', border: '1px solid transparent' };
  return (
    <div className="veil fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={i18t("Unfinished exercises")}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4 overflow-y-auto" style={{ border: '1px solid var(--border-accent)', maxHeight: '85vh' }}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[18px] font-bold" style={{ letterSpacing: '-0.02em' }}>{step === 'ask' ? i18t("Some exercises and sets are unfinished") : i18t("When to make it up?")}</h2>
            <button aria-label={i18t("Back to workout")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0"><Icon n="x" size={17} /></button>
          </div>
          <div className="mt-2 divide-y divide-[color:var(--border-subtle)]">
            {list.map(x => (
              <div key={x.id} className="py-2 flex items-center justify-between gap-3 text-[14px]">
                <span className="min-w-0 leading-snug break-words">{x.name}</span>
                <span className="num shrink-0 t-sec text-[13px]">{x.dn === 0 ? i18t("not started · {{n}} sets", { n: x.left }) : i18t("{{done}} of {{plan}} · {{left}} left", { done: x.dn, plan: x.pl, left: x.left })}</span>
              </div>
            ))}
          </div>
          {step === 'ask' ? (
            <>
              <div className="text-[14px] t-sec mt-3">{i18t("Move them to another day?")}</div>
              <button onClick={() => setStep('day')} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("Pick a day to make up")}</button>
              <button onClick={onNoTransfer} className="mt-2 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-control)] t-pri">{i18t("Finish without moving")}</button>
            </>
          ) : (
            <>
              <div className="text-[13px] t-sec mt-3">{i18t("Only these exercises and the remaining sets will be moved, with the same target weights and reps.")}</div>
              <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={i18t("Make-up day")}>
                {days.map(d => <button key={d} role="radio" aria-checked={sel === d} onClick={() => setSel(d)} className="h-11 rounded-[var(--radius-control)] text-[14px] font-semibold px-2 truncate" style={sel === d ? segOn : segOff}>{d === days[0] ? i18t("Tomorrow · {{d}}", { d: longDate(d) }) : longDate(d)}</button>)}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label htmlFor="mk-date" className="text-[13px] t-sec shrink-0">{i18t("Another date")}</label>
                <input id="mk-date" style={{ flex: '1 1 ' + DATE_W }} type="date" min={days[0]} value={sel && !days.includes(sel) ? sel : ''} onChange={e => { const v = e.target.value; if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v >= days[0]) setSel(v); }} className="min-w-0 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 num" />
              </div>
              {sel && busy.includes(sel) && <div className="text-[13px] t-mut mt-2">{i18t("There is already a make-up on this day: the exercises will be added as a separate block.")}</div>}
              <button disabled={!sel} onClick={() => onPick(sel)} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ background: 'var(--accent)', color: 'var(--on-accent)', opacity: sel ? 1 : 0.4 }}>{sel ? i18t("Move to {{d}}", { d: longDate(sel) }) : i18t("Choose a day")}</button>
              <button onClick={() => setStep('ask')} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-sec">{i18t("Back")}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
function completedWorkouts(state) {
  const out = [], ck = state.checkins || {};
  try {
    programSets(state).forEach(ps => { for (let c = 1; c <= ps.maxCycle; c++) for (let w = 1; w <= PER_MAXW; w++) ps.program.forEach(d => {
      if (!d.exercises.length) return;
      let ok = true, ton = 0, sets = 0, date = '', anyDone = false; const marks = [];
      exsAt(state.logs, d, c, w).forEach(e => {
        const lg = state.logs[lk(c, w, e.id)], all = (lg && lg.sets) || [], ws = all.filter(x => !isWarmupSet(x));
        if (!(ws.length > 0 && ws.every(x => x.done))) ok = false;
        all.forEach(x => { if (!x.done) return; anyDone = true; if (!isWarmupSet(x)) { sets += 1; ton += num(x.w) * num(x.r); /* тоннаж везде — только рабочие подходы */ } if (x.d && x.d > date) date = x.d; if (x.t) marks.push(x); });
      });
      const key = c + '|' + w + '|' + d.id;
      if (!ok && !(ck[key] && anyDone)) return;
      const sp = sessionSpan(marks); if (sp.split && sp.date) date = sp.date;
      const mks = (state.makeups || []).filter(m => m.done && m.c === c && m.w === w && m.dayId === d.id).map(m => ({ id: m.id, date: m.doneAt || m.date, items: m.items.length, ci: ck['mk:' + m.id] || null }));
      out.push({ key, c, w, name: d.name, date, ton, sets, partial: !ok, mks, mins: sp.mins, ci: ck[key] || null });
    }); });
  } catch (e) { quiet(e); }
  out.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.c - a.c || b.w - a.w);
  return out;
}

