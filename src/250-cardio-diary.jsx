function ModeSwitch({ cur, onSet }) {
  return (
    <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Mode")}>
      {[['strength', i18t("Strength")], ['cardio', i18t("Cardio")]].map(([k, a]) => (
        <button key={k} role="radio" aria-checked={cur === k} onClick={() => cur !== k && onSet(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (cur === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>
      ))}
    </div>
  );
}

/* набранное, если форму закрыли кнопкой «Назад» */
const CARDIO_DRAFT = { v: null };
function CardioForm({ st, setSt, onDone }) {
  const [d0] = useState(() => { const v = CARDIO_DRAFT.v || {}; CARDIO_DRAFT.v = null; return v; });
  const [type, setType] = useState(d0.type || 'run');
  const [date, setDate] = useState(d0.date || today());
  const [min, setMin] = useState(d0.min || '');
  const [km, setKm] = useState(d0.km || '');
  const [hr, setHr] = useState(d0.hr || '');
  const [feel, setFeel] = useState(d0.feel || 0);
  const [kc, setKc] = useState(d0.kc || '');
  const [note, setNote] = useState(d0.note || '');
  useBack(() => { if (min || km || hr || feel || kc || note) CARDIO_DRAFT.v = { type, date, min, km, hr, feel, kc, note }; onDone(); });
  const m = Math.round(num(min)), k = parseDist(km), d = isoDate(date) ? date : today();
  const kg = bodyKgAt(st, d);
  const est = m > 0 ? estKcal(type, m, k, kg) : 0;
  const withDist = ['walk', 'run', 'bike', 'swim', 'row', 'elliptical'].includes(type);
  const save = () => {
    if (!(m > 0 && m <= 1440)) { notify(i18t("Enter the duration in minutes")); return; }
    const manual = num(kc) > 0;
    const rec = { id: uid(), date: d, type, min: m, km: withDist ? k : 0, hr: clampN(Math.round(num(hr)), 0, 260), feel, kcal: manual ? clampN(Math.round(num(kc)), 0, 20000) : est, ko: manual, note: note.trim().slice(0, 200), kg, t: Date.now() };
    setSt(p => ({ ...p, cardio: [...(p.cardio || []), rec].slice(-2000) }));
    notify(i18t("Cardio saved"));
    setMin(''); setKm(''); setHr(''); setFeel(0); setKc(''); setNote('');
    onDone();
  };
  const lab = "text-[12px] font-medium t-sec";
  return (
    <section className={cardCls + " p-4 space-y-4 enter"}>
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-semibold">{i18t("New cardio session")}</h2>
        <button aria-label={i18t("Close")} onClick={onDone} className="h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={18} /></button>
      </div>
      <div>
        <div className={lab + " mb-1.5"}>{i18t("Activity")}</div>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={i18t("Activity")}>
          {CT.map(x => <button key={x.id} role="radio" aria-checked={type === x.id} onClick={() => setType(x.id)} className={'h-10 px-3.5 rounded-full text-[14px] font-semibold ' + (type === x.id ? 'seg-on' : 'seg-off')} style={{ ...tapStyle, background: type === x.id ? undefined : 'var(--bg-control)' }}>{i18t(x.name)}</button>)}
        </div>
      </div>
      <div className="grid gap-3" style={DATE_ROW}>
        <label className="block"><span className={lab}>{i18t("Duration, min")}</span><input id="cf-min" inputMode="numeric" value={min} onFocus={selAll} onChange={e => setMin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} placeholder="30" className={fieldCls + " mt-1 num"} /></label>
        <label className="block"><span className={lab}>{i18t("Distance, {{u}}", { u: dLab() })}</span><input id="cf-km" inputMode="decimal" disabled={!withDist} value={withDist ? km : ''} onFocus={selAll} onChange={e => setKm(cleanW(e.target.value).slice(0, 7))} placeholder={withDist ? '5' : '—'} className={fieldCls + " mt-1 num"} style={{ opacity: withDist ? 1 : 0.45 }} /></label>
        <label className="block"><span className={lab}>{i18t("Average heart rate")}</span><input id="cf-hr" inputMode="numeric" value={hr} onFocus={selAll} onChange={e => setHr(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))} placeholder={i18t("bpm")} className={fieldCls + " mt-1 num"} /></label>
        <label className="block"><span className={lab}>{i18t("Date")}</span><input id="cf-date" type="date" max={today()} value={date} onChange={e => setDate(e.target.value)} className={fieldCls + " mt-1 num"} /></label>
      </div>
      <div>
        <div className={lab + " mb-1.5"}>{i18t("How did it feel?")}</div>
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={i18t("How did it feel?")}>
          {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={feel === n} onClick={() => setFeel(feel === n ? 0 : n)} className={'h-11 rounded-[var(--radius-control)] text-[16px] font-bold num ' + (feel === n ? 'seg-on' : 'seg-off')} style={{ ...tapStyle, background: feel === n ? undefined : 'var(--bg-control)' }}>{n}</button>)}
        </div>
        <div className="text-[13px] t-mut mt-1.5" style={{ minHeight: 16 }}>{feel > 0 ? i18t(FEEL_KEYS[feel - 1]) : i18t("1 is very easy, 5 is all-out")}</div>
      </div>
      <label className="block">
        <span className={lab}>{i18t("Calories, kcal")}</span>
        <input id="cf-kcal" inputMode="numeric" value={kc} onFocus={selAll} onChange={e => setKc(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))} placeholder={est > 0 ? '≈ ' + est : i18t("auto")} className={fieldCls + " mt-1 num"} />
        <span className="block text-[13px] t-mut mt-1.5">{est > 0 && !kc ? i18t("≈ {{n}} kcal by activity, time and weight {{w}} {{u}}. Enter your own number to replace it.", { n: fmtN(est), w: fW(kg), u: wLab() }) : i18t("Leave empty to use the automatic estimate (±20%).")}</span>
      </label>
      <label className="block"><span className={lab}>{i18t("Note")}</span><input id="cf-note" enterKeyHint="done" maxLength={200} value={note} onChange={e => setNote(e.target.value)} placeholder={i18t("Route, treadmill incline, how you felt")} className={fieldCls + " mt-1"} /></label>
      <button onClick={save} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={btnPri}>{i18t("Save session")}</button>
    </section>
  );
}

function CardioLog({ st, setSt }) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [delId, setDelId] = useState(null);
  useEffect(() => { if (!delId) return; const t = setTimeout(() => setDelId(null), 4000); return () => clearTimeout(t); }, [delId]);
  const mon = mondayOf(today());
  const g = st.cGoals || normGoals(null);
  const wk = weekStats(st, mon);
  const streak = cardioStreak(st, mon);
  const list = [...(st.cardio || [])].sort((a, b) => a.date === b.date ? (b.t || 0) - (a.t || 0) : (a.date < b.date ? 1 : -1));
  const shown = all ? list : list.slice(0, 8);
  const rings = [
    [i18t("Minutes"), wk.min, g.min, fmtN(wk.min)],
    [i18t("Sessions"), wk.n, g.sessions, String(wk.n)],
    [i18t("Calories"), wk.kcal, g.kcal, fmtN(wk.kcal)],
  ];
  const anyGoal = g.min > 0 || g.sessions > 0 || g.kcal > 0;
  const del = id => { undoable(i18t("Session deleted")); setSt(p => ({ ...p, cardio: (p.cardio || []).filter(x => x.id !== id) })); setDelId(null); };
  let prevDate = '';
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Week")}{' '}{shortDay(mon)} – {shortDay(addDays(mon, 6))}</div>
        <h1 className="h1">{i18t("Cardio")}</h1>
      </div>
      <section className={cardCls + " p-4"}>
        <div className="grid grid-cols-3 gap-2">
          {rings.map(([label, val, goal, txt]) => (
            <div key={label} className="flex flex-col items-center text-center min-w-0">
              <Ring value={goal > 0 ? val / goal : 0} color="var(--accent)" size={86} stroke={9}><span className="num text-[19px] font-bold">{txt}</span></Ring>
              <div className="text-[13px] font-semibold mt-2">{label}</div>
              <div className="text-[12px] t-mut num">{goal > 0 ? i18t("of {{n}}", { n: fmtN(goal) }) : i18t("no goal")}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[13px] t-sec text-center" role="status">{!anyGoal ? i18t("Set weekly goals in the Goals tab.") : goalHit(g, wk) ? i18t("Weekly goal met. Nice work!") : streak > 0 ? i18t("Weeks with the goal met in a row: {{n}}", { n: streak }) : i18t("Every session counts toward this week's goal.")}</div>
      </section>
      {open ? <CardioForm st={st} setSt={setSt} onDone={() => setOpen(false)} /> : (
        <button onClick={() => setOpen(true)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px] flex items-center justify-center gap-2" style={btnPri}><Icon n="plus" size={18} />{i18t("Add cardio session")}</button>
      )}
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("History")}</h2>
        {list.length === 0 && <div className="py-4"><EmptyState ghost="list" title={i18t("No cardio yet")} text={i18t("Walks, runs and rides appear here with minutes, distance and calories.")} /></div>}
        <div className="mt-1">
          {shown.map(x => {
            const head = x.date !== prevDate; prevDate = x.date;
            const meta = [i18t("{{n}} min", { n: x.min }), x.km > 0 ? fDist(x.km) + ' ' + dLab() : '', x.hr > 0 ? x.hr + ' ' + i18t("bpm") : '', x.kcal > 0 ? (x.ko ? '' : '≈ ') + fmtN(x.kcal) + ' ' + i18t("kcal") : ''].filter(Boolean).join(' · ');
            const arm = delId === x.id;
            return (
              <div key={x.id}>
                {head && <div className="text-[13px] font-semibold t-sec pt-4 pb-1">{dayLbl(x.date)}</div>}
                <div className="flex items-center gap-3 py-2.5 border-t border-[color:var(--border-subtle)]">
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold">{ctName(x.type)}{x.feel > 0 && <span className="ms-2 num text-[13px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{x.feel}/5</span>}</div>
                    <div className="text-[13px] t-sec num mt-0.5">{meta}</div>
                    {x.note && <div className="text-[13px] t-mut mt-0.5" style={{ overflowWrap: 'anywhere' }}>{x.note}</div>}
                  </div>
                  <button aria-label={arm ? i18t("Tap again to delete") : i18t("Delete session")} onClick={() => del(x.id)} className="shrink-0 h-10 rounded-[var(--radius-control)] flex items-center justify-center gap-1.5 text-[13px] font-semibold" style={{ ...tapStyle, minWidth: 40, padding: arm ? '0 12px' : 0, background: arm ? 'var(--danger-soft)' : 'transparent', color: arm ? 'var(--danger)' : 'var(--text-muted)' }}><Icon n="trash" size={16} />{arm && i18t("Delete")}</button>
                </div>
              </div>
            );
          })}
        </div>
        {list.length > 8 && <button onClick={() => setAll(a => !a)} className="mt-2 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{all ? i18t("Show less") : i18t("Show all ({{n}})", { n: list.length })}</button>}
        <p className="text-[13px] t-mut mt-3">{i18t("Calories are an estimate (±20%) from activity, time, speed and your latest weight.")}</p>
      </section>
      <CardioSummary st={st} />
    </div>
  );
}
/* Итоги кардио за период (бывшая вкладка «Аналитика» в режиме кардио): по видам активности и рекорды */
function CardioSummary({ st }) {
  const [per, setPer] = useState('month');
  if (!(st.cardio || []).length) return null;
  const T = today();
  const range = per === 'week' ? [addDays(T, -6), T] : per === 'month' ? [addDays(T, -29), T] : per === '90' ? [addDays(T, -89), T] : ['0000-01-01', '9999-12-31'];
  return (
    <FoldCard id="c-sum" icon="chart" title={RQ('Итоги и рекорды', 'Totals and records')} sub={RQ('по видам активности, самая длинная и дальняя', 'by activity, longest and farthest')}>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Period")}>
        {[['week', i18t("Week")], ['month', i18t("Month")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={per === k} onClick={() => setPer(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (per === k ? 'seg-on' : 'seg-off')}>{a}</button>)}
      </div>
      <CardioAnalytics st={st} range={range} bare />
    </FoldCard>
  );
}

function WeightChart({ pts, target }) {
  const W = 320, H = 176, L = 14, R = 14, T = 18, B = 26;
  const vals = pts.map(p => p.v).concat(target > 0 ? [target] : []);
  let mn = Math.min(...vals), mx = Math.max(...vals);
  const pd = (mx - mn || 2) * 0.25; mn -= pd; mx += pd;
  const d0 = dayNum(pts[0].date), span = Math.max(1, dayNum(pts[pts.length - 1].date) - d0);
  const X = p => L + (W - L - R) * (dayNum(p.date) - d0) / span;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  let e = pts[0].v;
  const tr = pts.map((p, i) => { e = i === 0 ? p.v : e + 0.3 * (p.v - e); return { x: X(p), y: Y(e), v: e }; });
  const path = tr.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
  const last = tr[tr.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("Weight trend chart")}>
      {[0, 1, 2].map(i => <line key={i} x1={L} x2={W - R} y1={T + (H - T - B) * i / 2} y2={T + (H - T - B) * i / 2} style={{ stroke: 'var(--border-subtle)' }} />)}
      {target > 0 && <g><line x1={L} x2={W - R} y1={Y(target)} y2={Y(target)} strokeDasharray="4 4" strokeWidth="1.5" style={{ stroke: 'var(--accent-mid)' }} /><text x={W - R} y={Y(target) - 5} textAnchor="end" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{i18t("Target")} {fmtN(Math.round(target * (UNIT.sys === 'imperial' ? KG_LBS : 1) * 10) / 10)}</text></g>}
      {pts.map((p, i) => <circle key={i} cx={X(p)} cy={Y(p.v)} r="3" style={{ fill: 'var(--accent-mid)' }} />)}
      <path d={path} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />
      <circle cx={last.x} cy={last.y} r="6" strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
      <text x={Math.min(W - R - 14, Math.max(L + 14, last.x))} y={last.y - 12} textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{fmtN(Math.round(last.v * 10) / 10)}</text>
      <text x={L} y={H - 8} fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{shortDay(pts[0].date)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{shortDay(pts[pts.length - 1].date)}</text>
    </svg>
  );
}

/* ---------- Замеры тела: обхваты (см, хранятся в сантиметрах), процент жира, динамика рядом с весом ---------- */
const GIRTH = [['height', 100, 250], ['neck', 20, 80], ['shoulders', 60, 200], ['chest', 50, 200], ['waist', 40, 250], ['hips', 50, 250], ['arm', 15, 80], ['thigh', 25, 120], ['calf', 15, 70]];
const BODY_IDS = ['kg', 'height', 'neck', 'shoulders', 'chest', 'waist', 'hips', 'arm', 'thigh', 'calf', 'fat'];
const BODY_MAIN = ['kg', 'height'];
const BODY_FORM = ['waist', 'height'];
