/* ---------- Вкладка «Программа» ---------- */
function ProgramEditor({ st, setSt, onCatalog, onBuild, onMode, onPlan, pid, onBack, onActivate }) {
  const curId = st.progId || 'main';
  const tid = pid || curId;
  const isAct = tid === curId;
  const prog = progOf(st, tid);
  const tplProg = PROG_TPL.find(x => x.id === tid);
  const upd = fn => setSt(p => editProgState(p, tid, fn));
  const [confirm, setConfirm] = useState(false);
  const [edOpen, setEdOpen] = useState({});
  const [dayOpen, setDayOpen] = useState({});
  const [libDay, setLibDay] = useState(null);
  useEffect(() => { if (!confirm) return; const t = setTimeout(() => setConfirm(false), 4000); return () => clearTimeout(t); }, [confirm]);
  const editEx = (dayId, id, patch) => upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: d.exercises.map(e => e.id === id ? { ...e, ...patch } : e) }));
  const ssSet = (dayId, fn) => upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: fn(d.exercises) }));
  const ssToggle = (dayId, exs, id) => {
    if (ssRunOf(exs, id)) { ssSet(dayId, a => ssUnlink(a, id)); notify(i18t("Superset removed")); return; }
    const r = ssLinkNext(exs, id);
    if (!r.ok) { notify(r.why === 'max' ? i18t("A superset holds up to 3 exercises") : i18t("Nothing to link with")); return; }
    ssSet(dayId, () => r.exs); notify(i18t("Superset created: sets alternate"));
  };
  const rate = o => rateNext(tid, o);
  const delEx = (dayId, id) => rate() || upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: d.exercises.filter(e => e.id !== id) }));
  const commitP = (order, grp) => { rate(); upd(pr => pr.map(d => { if (!d.exercises.length || d.exercises.map(x => x.id).join('|') !== grp.join('|')) return d; return { ...d, exercises: order.map(id => d.exercises.find(x => x.id === id)).filter(Boolean) }; })); };
  const dsP = useDragSort([], commitP);
  const addDay = () => { const nid = 'd' + uid(); upd(pr => pr.length >= 7 ? pr : [...pr, { id: nid, name: i18t("Day {{n}}", { n: pr.length + 1 }), exercises: [] }]); setDayOpen(o => ({ ...o, [nid]: true })); };
  const delDay = dayId => { if (prog.length <= 1) return; rate(); upd(pr => pr.length <= 1 ? pr : pr.filter(d => d.id !== dayId)); };
  const commitD = order => { rate(); upd(pr => order.map(id => pr.find(d => d.id === id)).filter(Boolean).concat(pr.filter(d => !order.includes(d.id)))); };
  const dsD = useDragSort(prog.map(d => d.id), commitD);
  navBus.arrD = commitD;
  /* новое упражнение появляется со следующей незаконченной тренировки этого дня */
  const born = (dayId, id) => {
    const d = prog.find(x => x.id === dayId), last = d ? lastFinished(st, d) : 0;
    if (!last) return {};
    if (isAct && last >= st.cycle * 10 + st.week && !anyDoneLog(st.logs[lk(st.cycle, st.week, id)])) notify(RQ('Тренировка уже закончена: упражнение появится в следующей', 'This workout is finished: the exercise will appear in the next one'));
    return { from: last + 1 };
  };
  const addEx = (dayId, bx = born(dayId)) => upd(pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: [...d.exercises, { ...ex('x' + uid(), i18t("New exercise"), 2.5), ...bx }] }));
  const removeLib = (dayId, lib) => rate({ hold: true }) || upd(pr => pr.map(d => { if (d.id !== dayId) return d; const i = d.exercises.map(x => libFor(x)).lastIndexOf(lib); return i < 0 ? d : { ...d, exercises: d.exercises.filter((_, k) => k !== i) }; }));
  /* уже стояло в этом дне — возвращается со своей историей (reviveEx) */
  const addKnown = (dayId, e0) => {
    const e = reviveIn(st, tid, dayId, e0), nx = { ...e, ...born(dayId, e.id) };
    registerLib([{ exercises: [nx] }]); rate({ hold: true });
    upd(pr => pr.map(d => d.id !== dayId || d.exercises.some(x => x.id === nx.id) ? d : { ...d, exercises: [...d.exercises, nx] }));
  };
  const addLib = (dayId, lib) => addKnown(dayId, { id: 'x' + uid(), name: i18t(lib.name), step: lib.step, note: '', lib: lib.id });
  /* замена: сразу попадает в дневник; если прежнее в текущей тренировке уже начато, сегодня остаётся оно */
  const [repl, setRepl] = useState(null);
  const nameRef = useRef(null);
  const doReplace = (dayId, id, nx, oldName, was) => {
    const probe = replaceEx(st, tid, dayId, id, nx, oldName);
    const msg = tpl(probe.kept ? RQ('«{a}» сегодня уже начато и останется до конца тренировки. «{b}» — со следующей', '“{a}” is already started and stays for today. “{b}” starts next time') : RQ('«{a}» заменено на «{b}»', '“{a}” replaced with “{b}”'), { a: was, b: nx.name });
    rate({ note: probe.kept ? msg : '', fix: oldName ? pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: d.exercises.map(e => e.id === id ? { ...e, name: oldName } : e) }) : null });
    const nid = probe.id;
    setSt(p => p === st ? probe.state : replaceEx(p, tid, dayId, id, nx, oldName).state);
    if (isAct && !probe.kept && navBus.remap) navBus.remap(id, nid);
  };
  /* название стёрли и вписали другое упражнение из библиотеки — это тоже замена, иначе старая история прилипла бы к новому */
  const nameBlur = (dayId, e) => {
    const o = nameRef.current; nameRef.current = null;
    if (!o || o.id !== e.id || !o.lib || o.name === e.name) return;
    const nm = String(e.name).trim().toLowerCase(), l = LIB.find(x => x.name.toLowerCase() === nm || i18t(x.name).toLowerCase() === nm);
    if (l && l !== o.lib) doReplace(dayId, e.id, { name: i18t(l.name), step: l.step, lib: l.id }, o.name, o.name);
  };
  const editDay = (dayId, name) => upd(pr => pr.map(d => d.id === dayId ? { ...d, name } : d));
  return (
    <div className="tg" data-arr="1">
      <div className="pt-2">
        {!isAct && onBack && <BackLink onClick={onBack} label={i18t("Back")} />}
        <div className="text-[13px] t-sec">{i18t("{{n}}-day split", { n: prog.length })}</div>
        <h1 className="h1">{isAct ? i18t("Program") : progInfo(tid, st).name}</h1>
      </div>
      {!isAct && (
        <section className={cardCls + " p-4"}>
          <p className="text-[14px] leading-snug">{RQ('Изменения сохраняются в этой программе. Ваша активная программа не меняется, пока вы не переключитесь.', 'Changes are saved to this program. Your active program stays the same until you switch.')}</p>
          {onActivate && <button onClick={onActivate} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{i18t("Choose this program")}</button>}
        </section>
      )}
      {isAct && (() => {
        const ai = progInfo(st.progId || 'main', st);
        return (
          <section data-wid="active" className={cardCls + " p-4"} style={{ border: '1px solid var(--border-accent)' }}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium t-sec">{i18t("Active program")}</div>
                <div className="text-[17px] font-semibold mt-0.5" style={{ overflowWrap: 'anywhere' }}>{ai.custom && st.progName ? st.progName : ai.name}</div>
                <div className="text-[13px] t-mut mt-0.5 num">{i18t("{{d}} d/wk", { d: ai.days })} · {i18t("~{{m}} min", { m: ai.mins })}</div>
              </div>
              {ai.custom && <CatBadge on>{i18t("Custom")}</CatBadge>}
              <ShareBtn st={st} id={tid} />
            </div>
            {ai.custom && <input id="prog-name" enterKeyHint="done" aria-label={i18t("Program name")} maxLength={60} value={st.progName || ''} placeholder={i18t("My program")} onChange={e => setSt(p => ({ ...p, progName: e.target.value }))} className="mt-3 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 font-semibold t-pri" />}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={onCatalog} className="h-12 px-2 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnSoft}>{RQ('Каталог', 'Catalog')}</button>
              <button onClick={onBuild} className="h-12 px-2 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-control)] t-pri flex items-center justify-center gap-1.5" style={btnBack}><Icon n="plus" size={16} />{RQ('Собрать свою', 'Build your own')}</button>
            </div>
            {(st.progId || 'main') !== 'main' && <button onClick={() => { setSt(p => switchProgram(p, 'main')); notify(i18t("Active program: {{name}}", { name: i18t("From the author (for the lazy)") })); }} className="mt-2 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px] bg-[var(--bg-control)] t-pri" style={btnBack}>{i18t("Back to «{{name}}»", { name: i18t("From the author (for the lazy)") })}</button>}
          </section>
        );
      })()}
      {isAct && onPlan && !isSimple(st) && <PlanSummary st={st} onOpen={onPlan} />}
      {isAct && !isSimple(st) && <PeriodCard st={st} setSt={setSt} />}
      <p className="text-[14px] t-sec px-1">{RQ('Откройте тренировку, чтобы добавить, убрать или переставить упражнения. Удерживайте тренировку, чтобы поменять порядок дней.', 'Open a workout to add, remove or reorder exercises. Press and hold a workout to reorder the days.')}</p>
      {prog.map(d => (
        <section key={d.id} data-wid={d.id} data-grp="days" ref={dsD.itemRef(d.id)} className={cardCls + " overflow-hidden"} style={dsD.itemStyle(d.id)}>
          <h2 className="flex items-center" {...(prog.length > 1 ? dsD.press(d.id) : {})} style={dsD.pressStyle}><button onClick={() => setDayOpen(o => ({ ...o, [d.id]: !o[d.id] }))} aria-expanded={!!dayOpen[d.id]} aria-controls={`day-${d.id}`} className="flex-1 min-w-0 px-4 py-3.5 flex items-center gap-3 text-start" style={tapStyle}>
            <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center num text-[15px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{prog.indexOf(d) + 1}</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[17px] font-semibold truncate">{d.name || i18t("Workout")}</span>
              <span className="block text-[14px] t-sec num leading-snug mt-0.5" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{d.exercises.length ? i18p("plural.exercises", d.exercises.length) + ' · ' + d.exercises.map(x => x.name).join(', ') : i18t("No exercises yet")}</span>
            </span>
            <span className="shrink-0 flex t-mut" style={{ transform: dayOpen[d.id] ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
          </button></h2>
          <div id={`day-${d.id}`} className={'fold' + (dayOpen[d.id] ? ' open' : '')} aria-hidden={!dayOpen[d.id]}><div className="fold-in"><div className="px-4 pb-4 pt-1 space-y-3">
          <label className="block"><span className="text-[13px] font-medium t-sec">{i18t("Day name")}</span>
          <input enterKeyHint="done" aria-label={i18t("Day name")} id={`dn-${d.id}`} className="mt-1 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 font-semibold" value={d.name} onChange={e => editDay(d.id, e.target.value)} /></label>
          {d.exercises.length > 1 && countWorkouts(st) > 0 && <GestureTip hold />}
          {d.exercises.map(e => (
            <div key={e.id} ref={dsP.itemRef(e.id)} {...(d.exercises.length > 1 ? dsP.press(e.id, d.exercises.map(x => x.id)) : {})} className="bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3" style={{ ...dsP.pressStyle, ...dsP.itemStyle(e.id) }}>
              {(() => {
                const op = !!edOpen[e.id];
                const run = ssRunOf(d.exercises, e.id), nSubs = normSubs(e.subs).length;
                return (<>
              <div className="flex items-start gap-2">
                <textarea rows={1} enterKeyHint="done" aria-label={i18t("Exercise name")} id={`en-${e.id}`} className="bg-transparent flex-1 min-w-0 font-semibold leading-snug resize-none pt-1.5" style={{ fieldSizing: 'content' }} value={e.name} onFocus={() => { nameRef.current = { id: e.id, name: e.name, lib: libFor(e) }; }} onBlur={() => nameBlur(d.id, e)} onChange={ev => editEx(d.id, e.id, { name: ev.target.value.replace(/\n/g, ' ') })} />
                <button aria-label={i18t("Exercise settings")} aria-expanded={op} onClick={() => setEdOpen(o => ({ ...o, [e.id]: !o[e.id] }))} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center t-sec" style={{ ...tapStyle, background: op ? 'var(--accent-soft)' : 'var(--bg-card)', color: op ? 'var(--accent)' : undefined }}><Icon n="sliders" size={16} /></button>
                <button aria-label={i18t("Delete exercise")} onClick={() => delEx(d.id, e.id)} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ ...tapStyle, background: 'var(--bg-card)', color: 'var(--text-secondary)' }}><Icon n="x" size={15} /></button>
              </div>
              <div className="mt-0.5"><ExHint lib={libFor(e)} side={<button aria-label={RQ('Заменить упражнение', 'Replace the exercise') + ': ' + e.name} onClick={() => setRepl({ day: d.id, id: e.id })} className="h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-[13px] font-semibold bg-[var(--bg-card)] t-pri" style={tapStyle}><Icon n="swap" size={14} />{RQ('Заменить', 'Replace')}</button>} /></div>
              <div className="flex items-center gap-2 mt-2">
                <span className="min-w-0 break-words text-[13px] font-medium t-sec me-auto" style={{ hyphens: 'auto' }}>{i18t("Progression step")}</span>
                <button aria-label={i18t("Decrease step")} onClick={() => editEx(d.id, e.id, { step: stepAdj(e.step, -1) })} className="shrink-0 w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center" style={tapStyle}><Icon n="minus" size={16} /></button>
                <span className="num min-w-[64px] text-center text-[16px] font-semibold">+{fW(e.step)}<span className="u">{wLab()}</span></span>
                <button aria-label={i18t("Increase step")} onClick={() => editEx(d.id, e.id, { step: stepAdj(e.step, 1) })} className="shrink-0 w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center" style={tapStyle}><Icon n="plus" size={16} /></button>
              </div>
              {!op && (e.note || run || nSubs > 0) && (
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {e.note && <span className="h-7 max-w-full min-w-0 px-2.5 rounded-full inline-flex items-center text-[13px] t-sec bg-[var(--bg-card)]"><span className="truncate">{e.note}</span></span>}
                  {run && <span className="h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[13px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="link" size={13} />{i18t("Superset")}</span>}
                  {nSubs > 0 && <span className="h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[13px] t-sec bg-[var(--bg-card)] num"><Icon n="swap" size={13} />{i18t("Swaps: {{n}}", { n: nSubs })}</span>}
                </div>
              )}
              <div className={'fold' + (op ? ' open' : '')} aria-hidden={!op}><div className="fold-in space-y-2.5 pt-3">
                {d.exercises.length > 1 && <div className="rounded-[var(--radius-control)] bg-[var(--bg-card)] overflow-hidden"><MoveBtns size="sm" ids={d.exercises.map(x => x.id)} id={e.id} onMove={dir => { const g = d.exercises.map(x => x.id), o = swapOrder(g, e.id, dir); if (o) commitP(o, g); }} /></div>}
                <input enterKeyHint="done" aria-label={i18t("Machine setup note")} id={`pn-${e.id}`} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3 t-pri" placeholder={i18t("Add a setup note…")} value={e.note || ''} onChange={ev => editEx(d.id, e.id, { note: ev.target.value })} />
                {(() => {
                  const run = ssRunOf(d.exercises, e.id), has = d.exercises.findIndex(x => x.id === e.id) < d.exercises.length - 1;
                  if (!run && !has) return null;
                  return (
                    <div>
                      <button onClick={() => ssToggle(d.id, d.exercises, e.id)} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] text-[14px] font-semibold flex items-center justify-center gap-2" style={{ color: run ? 'var(--accent)' : 'var(--text-secondary)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="link" size={15} />{run ? i18t("Superset") + ' ' + (run.findIndex(x => x.id === e.id) + 1) + '/' + run.length + ' · ' + i18t("Remove from superset") : i18t("Superset with next")}</button>
                      {run && <div className="text-[13px] t-mut mt-1.5 px-1">{i18t("Sets alternate between the exercises; rest is timed after each round.")}</div>}
                    </div>
                  );
                })()}
                <SubsEditor ex={e} onChange={arr => ssSet(d.id, exs => exs.map(x => { if (x.id !== e.id) return x; const { subs: _s, ...r } = x; return arr.length ? { ...r, subs: arr } : r; }))} />
              </div></div>
                </>);
              })()}
            </div>
          ))}
          <button onClick={() => setLibDay(d.id)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="plus" size={18} />{RQ('Добавить упражнение', 'Add an exercise')}</button>
          <OrderBox exs={d.exercises} />
          {prog.length > 1 && (() => { const di = prog.indexOf(d); return (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="w-40 shrink-0 rounded-[var(--radius-control)] bg-[var(--bg-control)] overflow-hidden"><MoveBtns size="sm" ids={prog.map(x => x.id)} id={d.id} onMove={dir => { const o = swapOrder(prog.map(x => x.id), d.id, dir); if (o) commitD(o); }} /></div>
              <button onClick={() => delDay(d.id)} className="ms-auto h-10 px-3 whitespace-nowrap rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center gap-1.5" style={{ ...tapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="trash" size={15} />{RQ('Удалить день', 'Delete day')}</button>
            </div>
          ); })()}
          </div></div></div>
        </section>
      ))}
      <ProgBox key={tid} prog={prog} st={st} setSt={setSt} mx={isAct ? (st.maxCycle || 1) : 1} main={tid === 'main'} />
      <div className="grid gap-2">
        {prog.length < 7 && <button onClick={addDay} className="w-full h-12 rounded-[var(--radius-control)] border border-dashed border-[color:var(--border-subtle)] text-[15px] font-semibold t-pri flex items-center justify-center gap-2"><Icon n="plus" size={18} />{RQ('Добавить тренировочный день', 'Add a workout day')}</button>}
        {isAct && <ProgHistory st={st} setSt={setSt} />}
        {tplProg && tplEdited(st, tid) && <button onClick={() => { undoable(RQ('Программа восстановлена', 'Program restored')); upd(() => buildTplProgram(tplProg)); }} className="w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={btnBack}>{RQ('Вернуть исходные упражнения', 'Restore the original exercises')}</button>}
      </div>
      {repl && (() => { const dd = prog.find(x => x.id === repl.day), ce = dd && dd.exercises.find(x => x.id === repl.id); if (!ce) return null; const pick = nx => { setRepl(null); doReplace(repl.day, repl.id, nx, null, ce.name); }; return <LibPanel pick={ce} onClose={() => setRepl(null)} onAdd={l => pick({ name: i18t(l.name), step: l.step, lib: l.id })} onAddOwn={nm => pick({ name: nm, step: 2.5 })} has={l => dd.exercises.filter(x => libFor(x) === l).length} />; })()}
      {libDay && <LibPanel onClose={() => { setLibDay(null); if (rateBus.flush) rateBus.flush(); }} onAdd={lib => addLib(libDay, lib)} onRemove={lib => removeLib(libDay, lib)} onAddOwn={nm => addKnown(libDay, ex('x' + uid(), nm, 2.5))} has={l => { const dd = prog.find(x => x.id === libDay); return dd ? dd.exercises.filter(x => libFor(x) === l).length : 0; }} />}
    </div>
  );
}


