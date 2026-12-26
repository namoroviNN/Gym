/* ---------- Подсказки на главном экране: одна за раз, по важности ---------- */
function safetyShown(state) {
  if (state.demo) return false; /* выдуманные записи беречь незачем */
  try {
    const env = { ios: isIOS(), standalone: isStandalone(), top: topLevel(), bk: readBk(), snooze: readSafe() };
    if (safetyNeed(state, env)) return true;
    return !!installBus.ev && !env.standalone && !(env.snooze.install > Date.now()) && entriesTotal(state) > 0;
  } catch (e) { return false; }
}
/* Тренировка идёт: выполняется подход, идёт отдых или сегодня уже есть отметки, а «Закончить» ещё не нажали. Смотрим все дни недели: человек мог
   переключиться на соседний. Вчерашняя незаконченная не считается, иначе напоминание о копии пропало бы насовсем */
function workoutOn(state, { working, resting } = {}) {
  if (working || resting) return true;
  const T = today(), k = state.cycle + '|' + state.week + '|';
  return (state.program || []).some(d => !(state.checkins || {})[k + d.id] && d.exercises.some(e => getSets(state.logs, state.cycle, state.week, e.id).some(x => (x.done || x.was) && x.d === T)));
}
function todayHints(state, ctx) {
  const out = [];
  const coach = (state.coach && typeof state.coach === 'object') ? state.coach : {};
  if (!coach.first && !state.demo && (!anyDoneEver(state) || COACH.seen)) out.push('coach');
  if (!ctx.mk && !lightOf(state) && !ctx.started && !isSimple(state)) {
    const T = today(), rd = (state.ready && state.ready[T]) || null;
    const sig = readinessSignals(state, T), skipped = state.lightSkip === T + '|' + lightKey(state);
    if ((sig.length && !skipped) || !(rd && rd.sleep && rd.energy)) out.push('ready');
  }
  const chk = (ctx.started || isSimple(state)) ? { current: true } : deloadCheck(state, today());
  if (!isSimple(state) && !chk.current && !(WEEKS[state.week - 1] && WEEKS[state.week - 1].type === 'deload') && (chk.level === 'suggest' || chk.level === 'high') && !chk.suppress && !chk.skipped) out.push('deload');
  if (!ctx.mk && !ctx.on && safetyShown(state)) out.push('safety');
  return out;
}

/* Память дневника между переключениями вкладок: свёрнутые упражнения и режим одного упражнения */
const REST_AUTO = 'diary-rest-auto';
const DIARY_MEM = { key: '', col: null, focus: null, seen: false };
/* Где человек сейчас: идущий подход → следующий в суперсете → упражнение последнего подхода → первое незаконченное */
/* следующий подход: сначала ещё не начатые; подход, с которого сняли галочку для правки, очередь не занимает */
/* рабочие подходы сделаны — пропущенная разминка упражнение открытым не держит */
const worksDone = sets => sets.some(x => !x.wu) && sets.every(x => x.wu || x.done);
const openIx = sets => { if (worksDone(sets)) return -1; const i = sets.findIndex(x => !x.done && !x.was); return i >= 0 ? i : sets.findIndex(x => !x.done); };
const resumeCell = (exs, setsOf, cyc, last) => {
  const cur = id => exs.some(x => x.id === id) ? openIx(setsOf(id)) : -1;
  if (cyc.phase === 'work' && exs.some(x => x.id === cyc.ex)) return { id: cyc.ex, i: cyc.i };
  const tg = cyc.target, run = last ? ssRunOf(exs, last.id) : null;
  if (tg && cur(tg.id) >= 0 && (!last || tg.id === last.id || (run && run.some(x => x.id === tg.id)))) return { id: tg.id, i: cur(tg.id) };
  if (last && cur(last.id) >= 0) return { id: last.id, i: cur(last.id) };
  const x = exs.find(y => cur(y.id) >= 0);
  return x ? { id: x.id, i: cur(x.id) } : null;
};
function LogTab({ st, setSt, sw, cyc, last, setLast, moveSets }) {
  const wk = WEEKS[st.week - 1];
  const dayRaw = st.program.find(d => d.id === st.day) || st.program[0];
  const exsNow = byToday(st, exsAt(st.logs, dayRaw, st.cycle, st.week)), dayFull = exsNow === dayRaw.exercises ? dayRaw : { ...dayRaw, exercises: exsNow };
  const slotId = id => (dayRaw.exercises.find(x => x.id === id || prevOf(x).some(y => y.id === id)) || { id }).id;
  const onEx = (exs, id, f) => exs.map(x => x.id === id ? f(x) : prevOf(x).some(y => y.id === id) ? { ...x, prev: x.prev.map(y => y.id === id ? f(y) : y) } : x);
  const mkCand = st.mkActive && Array.isArray(st.makeups) ? st.makeups.find(m => m.id === st.mkActive && !m.done) : null;
  const mk = mkCand && mkCand.c === st.cycle && mkCand.w === st.week && mkCand.dayId === dayFull.id ? mkCand : null;
  const day = mk ? { ...dayFull, exercises: dayFull.exercises.filter(e => mk.items.some(it => it.id === e.id)), name: mk.title } : dayFull;
  const [menu, setMenu] = useState(false);
  const [nextInfo, setNextInfo] = useState(null);
  const [, setHintTick] = useState(0);
  const [noteOpen, setNoteOpen] = useState({});
  const [moreOpen, setMoreOpen] = useState({});
  const [startSkip, setStartSkip] = useState({});
  const [techOpen, setTechOpen] = useState({});
  const fillStart = (e, kg, mute) => { let wi = 0; updateSets(e.id, a => a.map(x => { if (x.done || num(x.w) > 0) { if (x.wu) wi++; return x; } if (x.wu) { const f = wi++ === 0 ? 0.5 : 0.75; return { ...x, w: kgStr(Math.max(e.step || 2.5, roundStep(kg * f, e.step))) }; } return { ...x, w: kgStr(kg) }; })); if (!mute) notify(i18t("Weights filled in. Adjust any set if needed.")); };
  const memKey = [st.cycle, st.week, st.day, st.mkActive || ''].join('|'), mem0 = DIARY_MEM.key === memKey ? DIARY_MEM : null;
  const [col, setCol] = useState(() => (mem0 && mem0.col) || {});
  const beenOpen = useRef({ key: '', ids: new Set() });
  const [planOpen, setPlanOpen] = useState({}), [gripOpen, setGripOpen] = useState({});
  const toggleGrip = id => setGripOpen(o => ({ ...o, [id]: !o[id] }));
  const odd = useOdd({ st, k0: memKey, ctxOf: e => ctxOf(e), setField: (...a) => setField(...a) });
  const [focus, setFocus] = useState(() => (mem0 && mem0.focus && day.exercises.some(x => x.id === mem0.focus) ? mem0.focus : null));
  usePopToRoot(!!focus, () => setFocus(null));
  useBack(() => setFocus(null), !!focus && st.guide !== true && day.exercises.some(x => x.id === focus), 1, 'focus');
  useEffect(() => { DIARY_MEM.key = memKey; DIARY_MEM.col = col; DIARY_MEM.focus = focus; });
  const cardRefs = useRef({});
  useDiaryScroll({ st, sw, cyc, last, day, focus, setFocus, cardRefs });
  const [histOpen, setHistOpen] = useState({});
  const toggleHist = id => setHistOpen(o => ({ ...o, [id]: !o[id] }));
  const [subOpen, setSubOpen] = useState(null);
  const [summary, setSummary] = useState(false);
  const stopRest = useRestRules({ st, sw, cyc, setLast, day, memKey, summary });
  const [fin, setFin] = useState(null);
  const ckKey = mk ? 'mk:' + mk.id : st.cycle + '|' + st.week + '|' + day.id;
  const ci = (st.checkins && st.checkins[ckKey]) || null;
  const acts = useSetActions({ st, setSt, sw, cyc, last, setLast, day, wk, ci, odd, focus, setCol, setSummary, setHintTick, cardRefs, startSkip, moveSets });
  const { updateSets, setMeta, metaOf, toggleDisc, lockProps, setField, ssTrans, ssNext, notDone, toggleDone, mainAction, isNow, doneSt, mainBtn, addSet, delSetAt, swipeBusy, delSet } = acts;
  /* суперсеты: круг подходов, переход внутри круга пишется отдельно от отдыха между кругами */
  const ssEditable = !mkCand;
  const ssEdit = fn => setSt(p => ({ ...p, program: p.program.map(d => d.id !== day.id ? d : { ...d, exercises: fn(d.exercises) }) }));
  const saveSub = (e, name, mus, mute) => {
    const r = subAdd(e.subs, name, mus);
    if (!r.ok) { if (r.why === 'max') notify(i18t("Up to {{n}} saved swaps per exercise", { n: SUB_MAX })); else if (r.why === 'dup' && !mute) notify(i18t("Already saved")); return; }
    ssEdit(exs => onEx(exs, e.id, x => ({ ...x, subs: r.subs })));
    if (!mute) notify(i18t("Swap saved: {{name}}", { name: String(name).trim() }));
  };
  const forgetSub = (e, name) => { ssEdit(exs => onEx(exs, e.id, x => { const ns = subDel(x.subs, name), { subs: _s, ...r } = x; return ns.length ? { ...r, subs: ns } : r; })); notify(i18t("Swap removed: {{name}}", { name })); };
  const ssLinkHere = id => {
    const r = ssLinkNext(dayRaw.exercises, slotId(id));
    if (!r.ok) { notify(r.why === 'max' ? i18t("A superset holds up to 3 exercises") : i18t("Nothing to link with")); return; }
    ssEdit(() => r.exs); notify(i18t("Superset created: sets alternate"));
  };
  const ssUnlinkHere = id => { ssEdit(a => ssUnlink(a, slotId(id))); notify(i18t("Superset removed")); };
  const editNote = (id, note) => setSt(p => ({ ...p, program: p.program.map(d => ({ ...d, exercises: onEx(d.exercises, id, x => ({ ...x, note })) })) }));

  /* Перетаскивание упражнений за иконку ≡ — общий механизм с анимацией (как в Программе и домашнем минимуме) */
  const commitX = order => { if (todayOrder(st)) { setSt(p => setToday(p, order)); notify(RQ('Порядок изменён только на сегодня', 'Order changed for today only')); return; } rateNext(st.progId || 'main'); setSt(p => ({ ...p, program: p.program.map(x => x.id !== day.id ? x : { ...x, exercises: reorderSub(x.exercises, order.map(slotId)) }) })); };
  const dsX = useDragSort(day.exercises.map(x => x.id), commitX);
  const moveX = (id, dir) => { const o = swapOrder(day.exercises.map(x => x.id), id, dir); if (o) commitX(o); };

  const applySub = (e, name, mus) => { setSt(p => { const k = lk(p.cycle, p.week, e.id); const cur = p.logs[k] || {}; return { ...p, logs: { ...p.logs, [k]: { ...cur, sets: cur.sets || getSets(p.logs, p.cycle, p.week, e.id), sub: { name, mus: mus || null } } } }; }); setSubOpen(null); notify(i18t("Swapped for today only: ") + name); };
  const restoreSub = e => { setSt(p => { const k = lk(p.cycle, p.week, e.id); const cur = { ...(p.logs[k] || {}) }; delete cur.sub; return { ...p, logs: { ...p.logs, [k]: cur } }; }); notify(i18t("Restored: ") + e.name); };
  const incompleteOf = () => {
    const out = [];
    day.exercises.forEach(e => {
      const ent = st.logs[lk(st.cycle, st.week, e.id)] || {};
      const ws = getSets(st.logs, st.cycle, st.week, e.id).filter(x => !x.wu);
      const pl = ws.length, dn = ws.filter(x => x.done).length;
      if (dn >= Math.min(pl, 4)) return;
      out.push({ id: e.id, name: ent.sub ? ent.sub.name : e.name, pl, dn, left: pl - dn });
    });
    return out;
  };
  const finishPress = () => { if (!day.exercises.some(e => getSets(st.logs, st.cycle, st.week, e.id).some(x => x.done))) { notify(i18t("Tick off at least one set to finish the workout")); return; } const l = incompleteOf(); if (l.length === 0) setSummary(true); else setFin(l); };
  const createMk = (list, date) => {
    const m = { id: uid(), date, c: st.cycle, w: st.week, dayId: dayFull.id, title: i18t("Make-up: ") + dayFull.name, items: list.map(x => ({ id: x.id, name: x.name, left: x.left })), created: Date.now(), done: false, doneAt: '' };
    setSt(p => ({ ...p, makeups: [...(Array.isArray(p.makeups) ? p.makeups : []), m] }));
    setFin(null); setSummary(true);
    notify(i18t("Make-up moved to ") + longDate(date));
  };
  const openMk = m => setSt(p => ({ ...p, cycle: m.c, week: m.w, day: m.dayId, mkActive: m.id }));
  const removeMk = id => { setSt(p => ({ ...p, makeups: (p.makeups || []).filter(m => m.id !== id), mkActive: p.mkActive === id ? null : p.mkActive })); undoable(i18t("Make-up deleted")); };
  const pendingMk = (Array.isArray(st.makeups) ? st.makeups : []).filter(m => !m.done && st.program.some(d => d.id === m.dayId)).sort((a, b) => a.date.localeCompare(b.date));
  const saveCheckin = (vals, skipped) => {
    setSt(p => {
      const nx = { ...p, checkins: { ...(p.checkins || {}), [ckKey]: { waterIntake: vals.waterIntake, workoutRating: vals.workoutRating, wellbeing: vals.wellbeing, skipped: !!skipped, date: today(), savedAt: Date.now() } } };
      if (mk) { nx.makeups = (p.makeups || []).map(m => m.id === mk.id ? { ...m, done: true, doneAt: today() } : m); nx.mkActive = null; }
      return nx;
    });
    setSummary(false);
    stopRest();
    notify(i18t("Workout saved"));
    /* правка итогов уже законченной тренировки не переключает дневник */
    if (!mk && !ci) { const nx = nextPos(st); if (nx) { setSt(p => advanceTo(p, nx)); setNextInfo(nx); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } } }
  };
  const buildSummary = () => workoutSummary({ st, day, dayRaw, mk }), copySummary = d => copyWorkoutSummary(d, { st, day, ci });
  /* тренажёр занят: упражнение (или весь суперсет) — за следующим незаконченным, либо похожее вместо него; и то и другое только сегодня */
  const [busyId, setBusyId] = useState('');
  useBack(() => setBusyId(''), !!busyId);
  const canBusy = e => !mk && !ci && !(((st.logs[lk(st.cycle, st.week, e.id)] || {}).sub)) && !getSets(st.logs, st.cycle, st.week, e.id).some(x => !x.wu && (x.done || x.was)) && !(cyc.phase === 'work' && cyc.ex === e.id);
  const isOpen = id => getSets(st.logs, st.cycle, st.week, id).some(x => !x.wu && !x.done && !x.was);
  const busyOff = e => { setBusyId(''); if (last && last.id === e.id) setLast(null); if (cyc.target && cyc.target.id === e.id) cyc.clear(); };
  const busyFor = e => {
    const plan = laterPlan(day.exercises, e.id, isOpen);
    return { open: busyId === e.id, toggle: () => setBusyId(v => v === e.id ? '' : e.id), next: plan ? ctxOf(plan.next).gName : '',
      later: () => { undoable(tpl(RQ('Сейчас: {n}. Порядок изменён только на сегодня', 'Now: {n}. The order is changed for today only'), { n: ctxOf(plan.next).gName })); setSt(p => setToday(p, plan.order)); busyOff(e); setTimeout(() => { try { const el = cardRefs.current[plan.next.id]; if (el) el.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (err) { quiet(err); } }, 120); },
      sub: (name, mus) => { undoable(tpl(RQ('Сегодня вместо него: {n}', 'Today instead: {n}'), { n: name })); setSt(p => subToday(p, e.id, name, mus)); busyOff(e); } };
  };
  let activeId = null;
  /* всё, что нужно строке подхода: одинаково для обычного режима и режима одного упражнения */
  const setAct = { isNow, delSetAt, swipeBusy, setField, lockProps, toggleDone, mainBtn, doneSt, odd };
  const ctxOf = e => setsView({ st, cyc, wk, isNow, activeId }, e);

  let total = 0, done = 0;
  day.exercises.forEach(e => { const s = getSets(st.logs, st.cycle, st.week, e.id); const wsets = s.filter(x => !x.wu); total += wsets.length; done += wsets.filter(x => x.done).length; });
  const pctDone = total ? Math.round(done / total * 100) : 0;
  const closeMenu = () => { setMenu(false); };
  useBack(closeMenu, menu, 2);
  useEffect(() => {
    if (!menu) return;
    const k = ev => { if (ev.key === 'Escape') { setMenu(false); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [menu]);

  /* шаг веса и повторов кнопками − и +: для режима одного упражнения и пошаговой тренировки */
  const adjust = (e, i, what, dir) => {
    const c = ctxOf(e), s = c.sets[i]; if (!s || s.done) return;
    if (what === 'r') { setField(e.id, i, { r: String(Math.max(0, (num(s.r) || num(c.phR(s, i))) + dir)) }); return; }
    const b = num(s.w) || c.phWkg(s, i);
    if (wUnit() === 'lbs') { const nl = Math.max(0, Math.round(b * KG_LBS * 2) / 2 + dir * lbsStep(e.step)); setField(e.id, i, { w: nl > 0 ? kgStr(nl / KG_LBS) : '' }); return; }
    const v = Math.max(0, Math.round((b + dir * e.step) * 100) / 100); setField(e.id, i, { w: v > 0 ? String(v).replace('.', ',') : '' });
  };
  const on = workoutOn(st, { working: cyc.phase === 'work', resting: sw.running && sw.sec <= REST_MAX });
  const sheets = (<>
    {fin && <FinishDialog list={fin} busy={pendingMk.map(m => m.date)} onClose={() => setFin(null)} onNoTransfer={() => { setFin(null); setSummary(true); }} onPick={d => createMk(fin, d)} />}
    {nextInfo && <NextSheet st={st} setSt={setSt} info={nextInfo} onClose={() => setNextInfo(null)} />}
    {summary && <SummarySheet d={buildSummary()} ci={ci} onClose={() => setSummary(false)} onCopy={() => copySummary(buildSummary())} onSave={v => saveCheckin(v, false)} onSkip={() => saveCheckin({ waterIntake: null, workoutRating: null, wellbeing: null }, true)} />}
  </>);
  if (st.guide === true) return (
    <div>
      <GuideView odd={odd} busyFor={e => (canBusy(e) ? busyFor(e) : null)} restoreSub={restoreSub} st={st} setSt={setSt} day={day} wk={wk} ci={ci} last={last} setsOf={id => getSets(st.logs, st.cycle, st.week, id)} ctxOf={ctxOf} ssNext={ssNext} sw={sw} setField={setField} adjust={adjust} toggleDone={toggleDone} notDone={notDone} finishPress={finishPress} fillStart={fillStart} startSkip={startSkip} setStartSkip={setStartSkip}
        working={cyc.phase === 'work' && day.exercises.some(x => x.id === cyc.ex) ? { id: cyc.ex, i: cyc.i } : null} action={mainAction} aimRest={t => { if (cyc.target && cyc.phase !== 'work' && (cyc.target.id !== t.id || cyc.target.i !== t.i)) cyc.aim(t); }} onSummary={() => setSummary(true)} pendingMk={mk ? [] : pendingMk} openMk={openMk} safety={!mk && !on && safetyShown(st) ? <SafetyCard st={st} onChange={() => setHintTick(t => t + 1)} /> : null} />
      {sheets}
    </div>
  );

  const focusEx = focus ? day.exercises.find(x => x.id === focus) : null;
  if (focusEx) return <FocusView st={st} setSt={setSt} day={day} focusEx={focusEx} setFocus={setFocus} ctxOf={ctxOf} adjust={adjust} setField={setField} setAct={setAct} histOpen={histOpen} toggleHist={toggleHist} gripOpen={gripOpen} toggleGrip={toggleGrip} planOpen={planOpen} setPlanOpen={setPlanOpen} metaOf={metaOf} setMeta={setMeta} toggleDisc={toggleDisc}>{sheets}</FocusView>;

  /* упражнение, которое сейчас выполняют: до этого места его ещё нет, поэтому пошаговый режим и режим одного упражнения его не видят */
  const open = id => { const x = day.exercises.find(y => y.id === id); return !!x && ctxOf(x).curIdx >= 0; };
  activeId = (cyc.phase === 'work' && cyc.ex && open(cyc.ex)) ? cyc.ex : (last && open(last.id)) ? last.id : ((day.exercises.find(x => ctxOf(x).curIdx >= 0) || {}).id || null);

  /* раскрыто то, что делают сейчас, остальное строкой. Начатое и брошенное само не сворачивается, иначе страница прыгнет под пальцем */
  if (beenOpen.current.key !== memKey) beenOpen.current = { key: memKey, ids: new Set() };
  if (activeId) beenOpen.current.ids.add(activeId);

  return (
    <div className="space-y-3">
      {/* Шапка одной карточкой: цикл и неделя, выбор тренировки, сколько сделано */}
      <section className={cardCls + ' p-2 space-y-2 relative z-30'}>
      <CycleHeader closeMenu={closeMenu} menu={menu} setMenu={setMenu} setSt={setSt} st={st} wk={wk} />

      <DayTabs day={day} setSt={setSt} st={st} />

      <DayProgress ci={ci} done={done} mk={mk} on={on} pctDone={pctDone} setSummary={setSummary} st={st} total={total} wk={wk} time={!mk && !ci ? <TimePill st={st} setSt={setSt} busy={cyc.phase === 'work' ? { ex: cyc.ex, i: cyc.i } : null} /> : null} />
      </section>
      <MakeupBlock mk={mk} dayFull={dayFull} pendingMk={pendingMk} setSt={setSt} openMk={openMk} removeMk={removeMk} />
      <DiaryHints st={st} setSt={setSt} cyc={cyc} day={day} mk={mk} on={on} />

      {/* Упражнения */}
      {day.exercises.length === 0 && <div className={cardCls + " p-6 text-center t-sec"}>{i18t("No exercises in this day yet. Add them in the \"Program\" tab.")}</div>}
      {day.exercises.map(e => {
        const ec = ctxOf(e), { sets, sug, allDone, sub, dispName } = ec;
        const ssRun = ssRunOf(day.exercises, e.id), live = (ssRun || [e]).some(x => x.id === activeId || (cyc.target && x.id === cyc.target.id));
        const isCol = allDone ? col[e.id] !== false : !live && (col[e.id] === true || (col[e.id] !== false && !beenOpen.current.ids.has(e.id)));
        const ssPos = ssRun ? ssRun.findIndex(x => x.id === e.id) : -1, ssHasNext = day.exercises.findIndex(x => x.id === e.id) < day.exercises.length - 1;
        return (
          <ExerciseCard key={e.id} askNow={e.id === activeId} grip={ec.grip} gName={ec.gName} noLast={ec.noLast} gripOpen={gripOpen} toggleGrip={toggleGrip} addSet={addSet} allDone={allDone} applySub={applySub} cardRefs={cardRefs} cyc={cyc} day={day} delSet={delSet} dispName={dispName} dsX={dsX} e={e} ec={ec} editNote={editNote} fillStart={fillStart} forgetSub={forgetSub} histOpen={histOpen} isCol={isCol} canFold={allDone || !live} last={last} busy={e.id === activeId && !allDone && canBusy(e) ? busyFor(e) : null} metaOf={metaOf} moreOpen={moreOpen} moveX={moveX} noteOpen={noteOpen} planOpen={planOpen} restoreSub={restoreSub} saveSub={saveSub} setAct={setAct} setCol={setCol} setFocus={setFocus} setMeta={setMeta} setMoreOpen={setMoreOpen} setNoteOpen={setNoteOpen} setPlanOpen={setPlanOpen} setSt={setSt} setStartSkip={setStartSkip} setSubOpen={setSubOpen} setTechOpen={setTechOpen} sets={sets} ssEditable={ssEditable} ssHasNext={ssHasNext} ssLinkHere={ssLinkHere} ssPos={ssPos} ssRun={ssRun} ssTrans={ssTrans} ssUnlinkHere={ssUnlinkHere} st={st} startSkip={startSkip} sub={sub} subOpen={subOpen} sug={sug} sw={sw} techOpen={techOpen} toggleDisc={toggleDisc} toggleHist={toggleHist} />
        );
      })}
      {todayHints(st, { mk, started: done > 0, on }).includes('safety') && <SafetyCard st={st} onChange={() => setHintTick(t => t + 1)} />}
      {/* подсказка о жестах — под упражнениями, чтобы не отодвигать первый подход */}
      {day.exercises.length > 0 && countWorkouts(st) > 0 && <GestureTip hold={day.exercises.length > 1} swipe />}
      {day.exercises.length > 0 && !ci && <button onClick={finishPress} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-card)]" style={{ border: '1px solid var(--border-accent)', color: 'var(--accent)' }}>{i18t("End workout")}</button>}
      {st.guide === false && isSimple(st) && <button onClick={() => { setSt(p => ({ ...p, guide: true })); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} className="w-full h-11 text-[14px] font-semibold t-sec" style={tapStyle}>{RQ('Вернуться к пошаговой тренировке', 'Back to step-by-step workout')}</button>}
      {sheets}
      <StartDock day={day} cyc={cyc} activeId={activeId} ctxOf={ctxOf} mainAction={mainAction} />
      <h1 className="sr-only">{i18t("Workout diary")}</h1>
    </div>
  );
}

