function WeightTab({ st, setSt }) {
  const [val, setVal] = useState('');
  const [date, setDate] = useState(today());
  const [range, setRange] = useState('30');
  const [tg, setTg] = useState('');
  const [delId, setDelId] = useState(null);
  useEffect(() => { if (!delId) return; const t = setTimeout(() => setDelId(null), 4000); return () => clearTimeout(t); }, [delId]);
  const body = st.body || [];
  const g = st.cGoals || normGoals(null);
  const cv = kg => kg * (UNIT.sys === 'imperial' ? KG_LBS : 1);
  const disp = kg => fmtN(Math.round(cv(kg) * 10) / 10);
  const save = () => {
    const kg = UNIT.sys === 'imperial' ? parseWeightInput(val, 'lbs') : num(val);
    if (!(kg >= 20 && kg <= 400)) { notify(i18t("Enter a realistic weight")); return; }
    const d = isoDate(date) ? date : today();
    setSt(p => ({ ...p, body: normBody([...(p.body || []).filter(x => x.date !== d), { date: d, kg }]) }));
    setVal(''); notify(i18t("Weight saved"));
  };
  const saveTarget = () => {
    const kg = UNIT.sys === 'imperial' ? parseWeightInput(tg, 'lbs') : num(tg);
    if (!(kg >= 20 && kg <= 400)) { notify(i18t("Enter a realistic weight")); return; }
    setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), target: kg } })); setTg(''); notify(i18t("Target saved"));
  };
  const first = body[0], latest = body[body.length - 1];
  const weekAgo = latest ? [...body].reverse().find(x => dayNum(x.date) <= dayNum(latest.date) - 7) : null;
  const chg = (a, b) => { const d = Math.round(cv(a - b) * 10) / 10; return (d > 0 ? '+' : '') + fmtN(d); };
  const cut = range === 'all' ? '' : addDays(today(), -Number(range));
  const pts = body.filter(x => !cut || x.date >= cut).map(x => ({ date: x.date, v: cv(x.kg) }));
  const target = g.target;
  let prog = null;
  if (target > 0 && first && latest) { const tot = first.kg - target; prog = Math.abs(tot) < 0.05 ? 1 : clampN((first.kg - latest.kg) / tot, 0, 1); }
  const reached = target > 0 && latest && first && (first.kg >= target ? latest.kg <= target : latest.kg >= target);
  const stat = (label, v, sub) => <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[13px] t-sec">{label}</div><div className="num text-[20px] font-bold mt-0.5">{v}</div>{sub && <div className="text-[12px] t-mut num">{sub}</div>}</div>;
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Body weight")}</div>
        <h1 className="h1">{i18t("Weight")}</h1>
      </div>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Weigh-in")}</h2>
        <div className="grid gap-3 mt-3" style={DATE_ROW}>
          <label className="block"><span className="text-[13px] font-medium t-sec">{i18t("Weight, {{u}}", { u: wLab() })}</span><input id="w-val" inputMode="decimal" value={val} onFocus={selAll} onChange={e => setVal(cleanW(e.target.value).slice(0, 6))} placeholder={latest ? disp(latest.kg) : '70'} className={fieldCls + " mt-1 num"} /></label>
          <label className="block"><span className="text-[13px] font-medium t-sec">{i18t("Date")}</span><input id="w-date" type="date" max={today()} value={date} onChange={e => setDate(e.target.value)} className={fieldCls + " mt-1 num"} /></label>
        </div>
        <button onClick={save} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={btnPri}>{i18t("Save weight")}</button>
      </section>
      <section className={cardCls + " p-4"}>
        {latest ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              {stat(i18t("Now"), <>{disp(latest.kg)}<span className="u">{wLab()}</span></>, shortDay(latest.date))}
              {stat(i18t("Since start"), first === latest ? '—' : chg(latest.kg, first.kg), first === latest ? '' : i18t("from {{w}}", { w: disp(first.kg) }))}
              {stat(i18t("Last 7 days"), weekAgo ? chg(latest.kg, weekAgo.kg) : '—', weekAgo ? '' : i18t("need more data"))}
            </div>
            {target > 0 && prog != null && (
              <div className="mt-3">
                <div className="flex justify-between text-[13px]"><span className="font-semibold">{reached ? i18t("Target reached") : i18t("To go: {{n}} {{u}}", { n: fmtN(Math.round(Math.abs(cv(latest.kg - target)) * 10) / 10), u: wLab() })}</span><span className="t-sec num">{i18t("Target")} {disp(target)}</span></div>
                <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: 'var(--accent-soft)' }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(prog * 100)}><div style={{ width: Math.round(prog * 100) + '%', height: '100%', background: 'var(--accent)', borderRadius: 999, transition: 'width var(--t-data) var(--ease)' }} /></div>
              </div>
            )}
          </>
        ) : <div className="py-3"><EmptyState ghost="trend" title={i18t("Your weight trend starts here")} text={i18t("Weigh in at the same time of day. After two entries you will see a smoothed trend.")} /></div>}
      </section>
      {(st.body || []).length > 0 && <section className={cardCls + " p-4"}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold">{i18t("Trend")}</h2>
          <div className="seg p-0.5 flex gap-0.5" role="radiogroup" aria-label={i18t("Period")}>
            {[['30', i18t("30 days")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={range === k} onClick={() => setRange(k)} className={'h-8 px-2.5 rounded-[12px] text-[13px] font-semibold ' + (range === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>)}
          </div>
        </div>
        <div className="mt-2">{pts.length >= 2 ? <WeightChart pts={pts} target={cv(target)} /> : <div className="text-[14px] t-sec py-8 text-center">{i18t("Add at least two weigh-ins to see the chart.")}</div>}</div>
        {pts.length >= 2 && <div className="text-[13px] t-mut">{i18t("The line is a smoothed trend; dots are single weigh-ins.")}</div>}
      </section>}
      <BodyMeasures st={st} setSt={setSt} noKg />
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Target weight")}</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          <input id="w-target" style={NUM_ROW} aria-label={i18t("Target weight")} inputMode="decimal" value={tg} onFocus={selAll} onChange={e => setTg(cleanW(e.target.value).slice(0, 6))} placeholder={target > 0 ? disp(target) + ' ' + wLab() : wLab()} className={fieldCls + " num min-w-0"} />
          <button onClick={saveTarget} className="grow shrink-0 h-12 px-5 rounded-[var(--radius-control)] font-semibold" style={btnPri}>{i18t("Set target")}</button>
        </div>
        {target > 0 && <button onClick={() => setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), target: 0 } }))} className="mt-2 text-[13px] font-semibold" style={{ color: 'var(--text-secondary)', ...tapStyle }}>{i18t("Clear target")}</button>}
      </section>
      {body.length > 0 && (
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold">{i18t("Weigh-ins")}</h2>
          <div className="mt-2">
            {[...body].reverse().slice(0, 10).map(x => {
              const arm = delId === x.date;
              return (
                <div key={x.date} className="flex items-center justify-between gap-3 py-2 border-t border-[color:var(--border-subtle)] first:border-t-0">
                  <span className="text-[14px] t-sec">{dayLbl(x.date)}</span>
                  <span className="flex items-center gap-3"><b className="num text-[16px]">{disp(x.kg)}<span className="u">{wLab()}</span></b>
                    <button aria-label={arm ? i18t("Tap again to delete") : i18t("Delete weigh-in")} onClick={() => { undoable(i18t("Weigh-in deleted")); setSt(p => ({ ...p, body: (p.body || []).filter(y => y.date !== x.date) })); setDelId(null); }} className="h-9 rounded-[var(--radius-control)] flex items-center justify-center gap-1.5 text-[13px] font-semibold" style={{ ...tapStyle, minWidth: 36, padding: arm ? '0 10px' : 0, background: arm ? 'var(--danger-soft)' : 'transparent', color: arm ? 'var(--danger)' : 'var(--text-muted)' }}><Icon n="trash" size={15} />{arm && i18t("Delete")}</button></span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function Stepper({ label, sub, value, step, max, fmt, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0"><div className="text-[15px] font-semibold">{label}</div>{sub && <div className="text-[13px] t-mut mt-0.5">{sub}</div>}</div>
      <div className="shrink-0 flex items-center gap-2">
        <button aria-label={i18t("Decrease")} onClick={() => onChange(Math.max(0, value - step))} disabled={value <= 0} className="w-10 h-10 rounded-full bg-[var(--bg-control)] flex items-center justify-center" style={{ ...tapStyle, opacity: value <= 0 ? 0.35 : 1 }}><Icon n="minus" size={16} /></button>
        <div className="num w-[68px] text-center text-[17px] font-bold">{value > 0 ? fmt(value) : i18t("Off")}</div>
        <button aria-label={i18t("Increase")} onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} className="w-10 h-10 rounded-full bg-[var(--bg-control)] flex items-center justify-center" style={{ ...tapStyle, opacity: value >= max ? 0.35 : 1 }}><Icon n="plus" size={16} /></button>
      </div>
    </div>
  );
}

function WeeksChart({ weeks, goal }) {
  const W = 320, H = 150, base = 120, top = 18, n = weeks.length, gw = W / n;
  const mx = Math.max(1, goal, ...weeks.map(w => w.min));
  const Y = v => base - (base - top) * v / mx;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("Minutes per week, last 8 weeks")}>
      <line x1="0" x2={W} y1={base} y2={base} style={{ stroke: 'var(--border-subtle)' }} />
      {goal > 0 && <line x1="0" x2={W} y1={Y(goal)} y2={Y(goal)} strokeDasharray="4 4" strokeWidth="1.5" style={{ stroke: 'var(--accent-mid)' }} />}
      {weeks.map((w, i) => {
        const cx = gw * i + gw / 2, h = base - Y(w.min);
        return (
          <g key={w.mon}>
            <rect x={cx - 13} y={base - Math.max(h, w.min > 0 ? 3 : 0)} width="26" height={Math.max(h, w.min > 0 ? 3 : 0)} rx="6" style={{ fill: w.hit ? 'var(--accent)' : 'var(--accent-mid)', opacity: i === n - 1 ? 1 : 0.85 }} />
            {w.min > 0 && <text x={cx} y={Y(w.min) - 5} textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{w.min}</text>}
            {fmtDM(w.mon).split(' ').map((t, k) => <text key={k} x={cx} y={H - 16 + k * 12} textAnchor="middle" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{t}</text>)}
          </g>
        );
      })}
    </svg>
  );
}

function GoalsTab({ st, setSt, onMode }) {
  const g = st.cGoals || normGoals(null);
  const set = patch => setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), ...patch } }));
  const mon = mondayOf(today());
  const wk = weekStats(st, mon);
  const weeks = [];
  for (let i = 7; i >= 0; i--) { const m = addDays(mon, -7 * i); const s = weekStats(st, m); weeks.push({ mon: m, min: s.min, hit: goalHit(g, s) }); }
  const streak = cardioStreak(st, mon);
  const dow = (new Date().getDay() + 6) % 7;
  const left = Math.max(0, g.min - wk.min), daysLeft = 7 - dow;
  const hits = weeks.filter(w => w.hit).length;
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Week")}{' '}{shortDay(mon)} – {shortDay(addDays(mon, 6))}</div>
        <h1 className="h1">{i18t("Cardio goals")}</h1>
      </div>
      <section className={cardCls + " px-4 pt-4 pb-1"}>
        <h2 className="text-[17px] font-semibold">{i18t("Weekly goals")}</h2>
        <div className="divide-y divide-[color:var(--border-subtle)]">
          <Stepper label={i18t("Minutes per week")} sub={i18t("WHO suggests 150 or more")} value={g.min} step={10} max={3000} fmt={v => String(v)} onChange={v => set({ min: v })} />
          <Stepper label={i18t("Sessions per week")} value={g.sessions} step={1} max={14} fmt={v => String(v)} onChange={v => set({ sessions: v })} />
          <Stepper label={i18t("Calories per week")} sub={i18t("Optional, from estimates")} value={g.kcal} step={100} max={20000} fmt={v => fmtN(v)} onChange={v => set({ kcal: v })} />
        </div>
        <p className="text-[13px] t-mut py-3">{i18t("A week counts when every goal that is on is reached.")}</p>
      </section>
      <section className={cardCls + " p-4"}>
        <div className="flex items-baseline justify-between"><h2 className="text-[17px] font-semibold">{i18t("This week")}</h2><span className="num text-[13px] t-sec">{fmtN(wk.min)} {i18t("min")} · {wk.n} · {fmtN(wk.kcal)} {i18t("kcal")}</span></div>
        <div className="mt-2 text-[14px]" role="status">{goalHit(g, wk) ? i18t("Weekly goal met. Nice work!") : g.min > 0 && left > 0 ? i18t("Left this week: {{n}} min. About {{d}} min a day.", { n: left, d: Math.ceil(left / daysLeft) }) : i18t("Keep going to reach the other goals.")}</div>
      </section>
      <section className={cardCls + " p-4"}>
        <div className="flex items-baseline justify-between flex-wrap gap-x-3 gap-y-0.5"><h2 className="text-[17px] font-semibold">{i18t("Last 8 weeks")}</h2><span className="num text-[13px] t-sec">{i18t("Goal met: {{n}} of 8", { n: hits })}</span></div>
        <div className="mt-2"><WeeksChart weeks={weeks} goal={g.min} /></div>
        <div className="text-[13px] t-mut mt-1">{i18t("Bright bars are weeks with the goal met. The dashed line is your minutes goal.")}{streak > 1 ? ' ' + i18t("Weeks in a row: {{n}}", { n: streak }) : ''}</div>
      </section>
    </div>
  );
}

