function GoalBar({ p }) {
  const v = Math.round(p * 100);
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} style={{ height: 6, borderRadius: 99, background: 'var(--bg-control)', overflow: 'hidden' }}>
      <div style={{ width: v + '%', height: '100%', borderRadius: 99, background: 'var(--accent)', transition: 'width var(--t-data) var(--ease)' }} />
    </div>
  );
}

function DelGoalBtn({ onDelete }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 4000); return () => clearTimeout(t); }, [ask]);
  return (
    <button onClick={() => { if (!ask) { setAsk(true); return; } setAsk(false); onDelete(); }} className="flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={{ ...goalTapStyle, background: ask ? 'var(--danger)' : 'var(--danger-soft)', color: ask ? 'var(--on-accent)' : 'var(--danger)' }}>
      <Icon n="trash" size={16} />{ask ? i18t("Tap again: delete goal") : i18t("Delete goal")}
    </button>
  );
}

function GoalForm({ st, setSt, goal, fixedName, onDone }) {
  useBack(onDone, !!onDone);
  const list = goalExercises(st);
  const [name, setName] = useState(goal ? goal.name : (fixedName || list[0] || ''));
  const [kind, setKind] = useState(goal ? goal.kind : 'e1rm');
  const [tgt, setTgt] = useState(goal ? fW(goal.target) : '');
  const [due, setDue] = useState(goal ? goal.due : '');
  const [err, setErr] = useState('');
  const key = goalKey(name);
  const cur = name ? goalCur(st, key, kind) : 0;
  const sugKg = cur > 0 ? (UNIT.sys === 'imperial' ? parseWeightInput(Math.ceil(cur * KG_LBS * 1.05 / 5) * 5, 'lbs') : Math.ceil(cur * 1.05 / 2.5) * 2.5) : 0;
  const T = today();
  const chip = 'h-9 px-3.5 rounded-full text-[13px] font-semibold';
  const save = () => {
    const kg = parseWeightInput(tgt, wUnit());
    if (!(kg > 0)) { setErr(i18t("Enter a target weight")); return; }
    if (cur > 0 && kg <= cur + 1e-6) { setErr(i18t("The goal must be above your current result ({{v}} {{u}})", { v: fW(cur), u: wLab() })); return; }
    if (due && due <= T) { setErr(i18t("Pick a future date")); return; }
    const gl = st.sGoals || [];
    if (gl.some(x => !x.done && (!goal || x.id !== goal.id) && x.key === key && x.kind === kind)) { setErr(i18t("You already have this goal")); return; }
    if (!goal && gl.length >= GOAL_MAX) { setErr(i18t("Goal limit reached (24)")); return; }
    const keep = goal && goal.key === key && goal.kind === kind;
    const item = { id: goal ? goal.id : uid(), name, key, kind, target: rd1(kg), start: keep ? goal.start : cur, created: goal ? goal.created : T, due: due || '', done: false, doneAt: '' };
    setSt(p => { const a = (p.sGoals || []).slice(), i = a.findIndex(x => x.id === item.id); if (i >= 0) a[i] = item; else a.push(item); return { ...p, sGoals: normSGoals(a) }; });
    notify(i18t("Goal saved"));
    if (onDone) onDone();
  };
  return (
    <div className="enter mt-3 rounded-[var(--radius-control)] p-3 space-y-3" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-subtle)' }}>
      <div className="text-[14px] font-semibold">{goal ? i18t("Edit goal") : i18t("New goal")}</div>
      {!fixedName && !goal && (
        <label className="block">
          <span className="text-[13px] t-sec">{i18t("Exercise")}</span>
          <select id="goal-ex" value={name} onChange={e => { setName(e.target.value); setErr(''); }} className="mt-1 w-full h-11 rounded-[var(--radius-control)] px-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
            {list.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
      {(fixedName || goal) && <div className="text-[15px] font-medium">{name}</div>}
      <div>
        <div className="text-[13px] t-sec mb-1">{i18t("Target type")}</div>
        <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Target type")}>
          {[['e1rm', E1()], ['weight', i18t("Working weight")]].map(([k, lb]) => (
            <button key={k} role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setErr(''); }} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (kind === k ? 'seg-on' : 'seg-off')} style={goalTapStyle}>{lb}</button>
          ))}
        </div>
        <div className="text-[13px] t-mut mt-1.5">{kind === 'e1rm' ? i18t("e1RM is the estimated one-rep max from your working sets.") : i18t("The heaviest weight you lifted in a working set.")}</div>
      </div>
      <div>
        <label className="flex items-baseline justify-between"><span className="text-[13px] t-sec">{i18t("Target, {{u}}", { u: wLab() })}</span>
          <span className="num text-[13px] t-sec">{cur > 0 ? i18t("Now: {{v}} {{u}}", { v: fW(cur), u: wLab() }) : i18t("No data for this exercise yet")}</span></label>
        <input id="goal-target" inputMode="decimal" value={tgt} onFocus={selAll} onChange={e => { setTgt(cleanW(e.target.value)); setErr(''); }} placeholder={sugKg > 0 ? fW(sugKg) : ''} className="num mt-1 w-full h-11 rounded-[var(--radius-control)] px-3 text-[length:max(var(--fld),17px)] font-semibold" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }} />
        {sugKg > 0 && !tgt && <button onClick={() => setTgt(fW(sugKg))} className="mt-1.5 text-[13px] font-semibold" style={{ ...goalTapStyle, color: 'var(--accent)' }}>{i18t("Use {{v}} {{u}}", { v: fW(sugKg), u: wLab() })}</button>}
      </div>
      <div>
        <label className="text-[13px] t-sec" htmlFor="goal-due">{i18t("Deadline (optional)")}</label>
        <input id="goal-due" type="date" value={due} min={addDays(T, 1)} onChange={e => { setDue(isoDate(e.target.value) ? e.target.value : ''); setErr(''); }} className="num mt-1 w-full h-11 rounded-[var(--radius-control)] px-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }} />
        <div className="flex gap-1.5 mt-2 flex-wrap">
          <button onClick={() => setDue(addDays(T, 42))} className={chip} style={{ ...goalTapStyle, background: 'var(--bg-card)' }}>{i18t("In 6 weeks")}</button>
          <button onClick={() => setDue(addDays(T, 84))} className={chip} style={{ ...goalTapStyle, background: 'var(--bg-card)' }}>{i18t("In 12 weeks")}</button>
          <button onClick={() => setDue('')} className={chip} style={{ ...goalTapStyle, background: due ? 'var(--bg-card)' : 'var(--accent-soft)', color: due ? 'var(--text-primary)' : 'var(--accent)' }}>{i18t("No deadline")}</button>
        </div>
      </div>
      {err && <div role="alert" className="text-[13px] font-medium" style={{ color: 'var(--text-primary)', background: 'var(--accent-soft)', borderRadius: 'var(--radius-control)', padding: '8px 12px', border: '1px solid var(--border-accent)' }}>{err}</div>}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => onDone && onDone()} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={{ ...goalTapStyle, background: 'var(--bg-card)' }}>{i18t("Cancel")}</button>
        <button onClick={save} disabled={!name} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={btnPri}>{i18t("Save goal")}</button>
      </div>
    </div>
  );
}

function GoalRow({ st, setSt, g, c, onEdit }) {
  const [open, setOpen] = useState(false);
  const p = Math.round(c.progress * 100);
  const fc = c.forecast ? i18t("Forecast: {{d}}", { d: gDate(c.forecast) }) : c.far ? i18t("Forecast is more than 3 years away") : '';
  const del = () => { undoable(i18t("Goal deleted")); setSt(prev => ({ ...prev, sGoals: (prev.sGoals || []).filter(x => x.id !== g.id) })); };
  return (
    <div className="py-3 border-t border-[color:var(--border-subtle)] first:border-t-0">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={g.name} className="w-full text-start" style={{ ...goalTapStyle, background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[15px] font-medium leading-snug break-words">{g.name}</div>
            <div className="num text-[13px] t-sec">{kindLab(g.kind)}{' · '}{g.due ? i18t("until {{d}}", { d: gDate(g.due) }) : i18t("no deadline")}</div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0"><Spark v={c.hist} />
            <div className="text-end"><div className="num text-[20px] font-bold leading-none">{gW(g, c.cur)}</div><div className="num text-[12px] t-sec mt-1">{i18t("of {{v}} {{u}}", { v: fW(g.target), u: wLab() })}</div></div>
          </div>
        </div>
        <div className="mt-2.5"><GoalBar p={c.progress} /></div>
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <span className="text-[13px] font-semibold px-2.5 py-1 rounded-full" style={statusStyle(c.status)}>{statusLab(c.status)}</span>
          <span className="num text-[13px] t-sec">{p}%{fc ? ' · ' + fc : ''}</span>
          <span className="ms-auto flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
        </div>
      </button>
      <div className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in">
        <div className="mt-3 rounded-[var(--radius-control)] p-3 space-y-1.5" style={{ background: 'var(--bg-control)' }}>
          <div className="num text-[13px] t-sec">{c.hasPace ? i18t("Pace: +{{v}} {{u}}/wk", { v: paceStr(c.slopeWk), u: wLab() }) : i18t("At least 3 sessions over 3 weeks are needed for a forecast")}</div>
          {c.needWk != null && <div className="num text-[13px] t-sec">{i18t("Needs +{{v}} {{u}}/wk to make the deadline", { v: paceStr(c.needWk), u: wLab() })}</div>}
          {c.daysLeft != null && c.daysLeft > 0 && <div className="num text-[13px] t-sec">{i18t("{{n}} d left", { n: c.daysLeft })}</div>}
          <div className="num text-[13px] t-mut">{i18t("Started at {{v}} {{u}}", { v: gW(g, c.base), u: wLab() })}{' · '}{i18t("created {{d}}", { d: gDate(g.created) })}</div>
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={onEdit} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold" style={goalTapStyle}>{i18t("Edit goal")}</button>
          <DelGoalBtn onDelete={del} />
        </div>
      </div></div>
    </div>
  );
}

function GoalsCard({ st, setSt }) {
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showDone, setShowDone] = useState(false);
  const T = today();
  const all = st.sGoals || [];
  const act = all.filter(g => !g.done), dn = all.filter(g => g.done);
  const calc = g => goalCalc(st, g, T);
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0"><span style={{ color: ACCENT }}><Icon n="trend" size={20} /></span><h2 className="text-[17px] font-semibold">{i18t("Goals")}</h2></div>
        <button onClick={() => { setEditId(null); setAdding(a => !a); }} aria-expanded={adding} className="shrink-0 h-9 px-3.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={{ ...goalTapStyle, background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={adding ? 'x' : 'plus'} size={15} />{adding ? i18t("Close") : i18t("Add goal")}</button>
      </div>
      <div className="text-[13px] t-sec mt-0.5">{i18t("Strength targets with a forecast from your pace")}</div>
      {adding && <GoalForm st={st} setSt={setSt} onDone={() => setAdding(false)} />}
      {act.length === 0 && !adding && (
        <div className="mt-3 rounded-[var(--radius-control)] p-4" style={{ background: 'var(--bg-control)' }}>
          <div className="text-[15px] font-semibold">{i18t("No goals yet")}</div>
          <div className="text-[13px] t-sec mt-1">{i18t("Pick an exercise, set a target for e1RM or working weight and a date. The app tracks progress and forecasts when you will get there.")}</div>
        </div>
      )}
      {act.length > 0 && (
        <div className="mt-2">
          {act.map(g => editId === g.id
            ? <GoalForm key={g.id} st={st} setSt={setSt} goal={g} onDone={() => setEditId(null)} />
            : <GoalRow key={g.id} st={st} setSt={setSt} g={g} c={calc(g)} onEdit={() => { setAdding(false); setEditId(g.id); }} />)}
        </div>
      )}
      {dn.length > 0 && (
        <>
          <button onClick={() => setShowDone(s => !s)} aria-expanded={showDone} className="w-full h-11 mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold t-sec flex items-center justify-center gap-1.5" style={goalTapStyle}>
            {i18t("Reached goals: {{n}}", { n: dn.length })}
            <span style={{ display: 'flex', transform: showDone ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
          </button>
          <div className={'fold' + (showDone ? ' open' : '')} aria-hidden={!showDone}><div className="fold-in">
            {dn.map(g => (
              <div key={g.id} className="py-3 flex items-center justify-between gap-3 border-t border-[color:var(--border-subtle)] first:border-t-0">
                <div className="min-w-0">
                  <div className="text-[15px] font-medium leading-snug break-words">{g.name}</div>
                  <div className="num text-[13px] t-sec">{kindLab(g.kind)}{' · '}{g.doneAt ? i18t("Reached {{d}}", { d: gDate(g.doneAt) }) : i18t("Reached")}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="num text-[17px] font-bold" style={{ color: 'var(--accent)' }}>{fW(g.target)}<span className="u">{wLab()}</span></div>
                  <button aria-label={i18t("Delete goal")} onClick={() => { undoable(i18t("Goal deleted")); setSt(p => ({ ...p, sGoals: (p.sGoals || []).filter(x => x.id !== g.id) })); }} className="w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center" style={{ ...goalTapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div></div>
        </>
      )}
    </section>
  );
}

/* Компактная строка цели в карточке упражнения («Дневник» и режим одного упражнения) */
function GoalLine({ st, name }) {
  const key = goalKey(name);
  const gs = (st.sGoals || []).filter(g => !g.done && g.key === key);
  if (!gs.length) return null;
  const T = today();
  return (
    <div className="mt-2 space-y-1.5">
      {gs.map(g => {
        const c = goalCalc(st, g, T);
        return (
          <div key={g.id} className="rounded-[var(--radius-control)] px-3 py-2" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between gap-2">
              <span className="num text-[13px] t-sec flex items-center gap-1.5 min-w-0"><span style={{ color: 'var(--accent)', display: 'flex' }}><Icon n="trend" size={13} /></span><span className="truncate">{i18t("Goal: {{k}} {{v}} / {{t}} {{u}}", { k: kindLab(g.kind), v: gW(g, c.cur), t: fW(g.target), u: wLab() })}</span></span>
              <span className="num text-[13px] font-semibold shrink-0" style={{ color: 'var(--accent)' }}>{Math.round(c.progress * 100)}%</span>
            </div>
            <div className="mt-1.5"><GoalBar p={c.progress} /></div>
            <div className="num text-[12px] t-mut mt-1">{statusLab(c.status)}{c.forecast ? ' · ' + i18t("Forecast: {{d}}", { d: gDate(c.forecast) }) : ''}</div>
          </div>
        );
      })}
    </div>
  );
}

/* Внутри раскрывающейся истории: быстро поставить цель по этому упражнению */
function GoalSlot({ st, setSt, name }) {
  const [form, setForm] = useState(false);
  const has = (st.sGoals || []).some(g => !g.done && g.key === goalKey(name));
  return (
    <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
      {!form && <button onClick={() => setForm(true)} className="h-10 text-[13px] font-semibold flex items-center gap-1.5" style={{ ...goalTapStyle, color: 'var(--accent)', background: 'none', border: 0, padding: 0 }}><Icon n="plus" size={15} />{has ? i18t("Add another goal") : i18t("Set a goal")}</button>}
      {form && <GoalForm st={st} setSt={setSt} fixedName={name} onDone={() => setForm(false)} />}
    </div>
  );
}


