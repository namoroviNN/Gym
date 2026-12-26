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
  const [hintI, setHintI] = useState(0);
  const [nextInfo, setNextInfo] = useState(null);
  const [, setHintTick] = useState(0);
  const [noteOpen, setNoteOpen] = useState({});
  const [moreOpen, setMoreOpen] = useState({});
  const [startSkip, setStartSkip] = useState({});
  const [techOpen, setTechOpen] = useState({});
  const fillStart = (e, kg, mute) => { let wi = 0; updateSets(e.id, a => a.map(x => { if (x.done || num(x.w) > 0) { if (x.wu) wi++; return x; } if (x.wu) { const f = wi++ === 0 ? 0.5 : 0.75; return { ...x, w: kgStr(Math.max(e.step || 2.5, roundStep(kg * f, e.step))) }; } return { ...x, w: kgStr(kg) }; })); if (!mute) notify(i18t("Weights filled in. Adjust any set if needed.")); };
  const memKey = [st.cycle, st.week, st.day, st.mkActive || ''].join('|'), mem0 = DIARY_MEM.key === memKey ? DIARY_MEM : null;
  const [col, setCol] = useState(() => (mem0 && mem0.col) || {});
  const [planOpen, setPlanOpen] = useState({}), [gripOpen, setGripOpen] = useState({});
  const toggleGrip = id => setGripOpen(o => ({ ...o, [id]: !o[id] }));
  const odd = useOdd({ st, k0: memKey, ctxOf: e => ctxOf(e), setField: (...a) => setField(...a) });
  const [focus, setFocus] = useState(() => (mem0 && mem0.focus && day.exercises.some(x => x.id === mem0.focus) ? mem0.focus : null));
  usePopToRoot(!!focus, () => setFocus(null));
  useBack(() => setFocus(null), !!focus && st.guide !== true && day.exercises.some(x => x.id === focus), 1, 'focus');
  useEffect(() => { DIARY_MEM.key = memKey; DIARY_MEM.col = col; DIARY_MEM.focus = focus; });
  /* возврат в дневник с другой вкладки посреди тренировки: сразу к текущему подходу. При запуске приложения — только если идёт подход или отдых */
  useLayoutEffect(() => {
    const first = !DIARY_MEM.seen; DIARY_MEM.seen = true;
    try {
      const setsOf = id => getSets(st.logs, st.cycle, st.week, id);
      const live = cyc.phase === 'work' || (!!cyc.target && sw.sec > 0 && sw.sec <= REST_MAX);
      if (first ? !live : !(live || day.exercises.some(x => setsOf(x.id).some(y => y.done)))) return;
      const c = resumeCell(day.exercises, setsOf, cyc, last);
      if (!c) return;
      let i = c.i;
      if (focus && focus !== c.id) i = openIx(setsOf(focus));
      const el = document.getElementById(focus ? 'fmain-' + i : 'main-' + c.id + '-' + i);
      if (el) el.scrollIntoView({ block: 'center', behavior: 'auto' });
    } catch (e) { quiet(e); }
  }, []);
  /* вошли в режим одного упражнения или сменили его — с начала экрана, но текущий подход должен быть виден; вышли — к карточке этого упражнения */
  const focWas = useRef(focus);
  useLayoutEffect(() => {
    const was = focWas.current; focWas.current = focus;
    if (was === focus) return;
    try {
      if (!focus) { const el = cardRefs.current[was]; if (el) window.scrollBy({ top: el.getBoundingClientRect().top - 84, behavior: 'instant' }); return; }
      window.scrollTo({ top: 0, behavior: 'instant' });
      const i = openIx(getSets(st.logs, st.cycle, st.week, focus)), el = i >= 0 && document.getElementById('fmain-' + i);
      if (el && el.getBoundingClientRect().bottom > window.innerHeight - 100) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    } catch (e) { quiet(e); }
  }, [focus]);
  const [histOpen, setHistOpen] = useState({});
  const seenTick = useRef(cyc.tick);
  useEffect(() => {
    if (cyc.tick === seenTick.current) return;
    seenTick.current = cyc.tick;
    const t = cyc.target;
    if (!t) return;
    if (focus && focus !== t.id) setFocus(t.id);
    setTimeout(() => {
      if (Date.now() - GLIDE.t < 600) return; /* экран уже едет туда */
      try {
        const el = document.getElementById(focus ? 'fmain-' + t.i : 'main-' + t.id + '-' + t.i);
        const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      } catch (e) { quiet(e); }
    }, 90);
  }, [cyc.tick]);
  /* подход начали нижней кнопкой, а его строка за краем экрана — показываем её. Уже на виду — экран не двигаем */
  const nowKey = cyc.phase === 'work' ? cyc.ex + '|' + cyc.i : '', nowSeen = useRef(nowKey);
  useEffect(() => {
    if (nowKey === nowSeen.current) return;
    nowSeen.current = nowKey;
    if (!nowKey || focus) return;
    const t = setTimeout(() => {
      try {
        const el = document.getElementById('main-' + cyc.ex + '-' + cyc.i), r = el && el.getBoundingClientRect(), dock = document.querySelector('[data-dock] > div');
        if (r && (r.top < 90 || r.bottom > (dock ? dock.getBoundingClientRect().top : window.innerHeight - 90) - 12)) el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
      } catch (e) { quiet(e); }
    }, 90);
    return () => clearTimeout(t);
  }, [nowKey]);
  const toggleHist = id => setHistOpen(o => ({ ...o, [id]: !o[id] }));
  const [subOpen, setSubOpen] = useState(null);
  const [summary, setSummary] = useState(false);
  /* Тренировка закончена: отдых больше не считается */
  const stopRest = () => { try { sw.reset(); cyc.clear(); } catch (e) { quiet(e); } setLast(null); };
  useEffect(() => { if (summary) stopRest(); }, [summary]);
  /* Последний оставшийся подход тренировки удалили во время отдыха: отдыхать не перед чем, секундомер встаёт на паузу.
     Подход появился снова (добавили, отменили удаление) — отдых идёт дальше; тренировку закончили — stopRest его сбрасывает. Ручную паузу не трогаем */
  const pend = day.exercises.some(x => { const ws = getSets(st.logs, st.cycle, st.week, x.id).filter(y => !y.wu); return !ws.length || ws.some(y => !y.done && !y.was); });
  useEffect(() => {
    const was = DIARY_MEM.pendKey === memKey ? DIARY_MEM.pend : null;
    DIARY_MEM.pendKey = memKey; DIARY_MEM.pend = pend;
    let auto = ''; try { auto = localStorage.getItem(REST_AUTO) || ''; } catch (e) { quiet(e); }
    const mark = v => { try { if (v) localStorage.setItem(REST_AUTO, v); else localStorage.removeItem(REST_AUTO); } catch (e) { quiet(e); } };
    if (!pend && was === true && sw.running && cyc.phase !== 'work') { sw.toggle(); mark(memKey); }
    else if (auto && (sw.running || sw.sec <= 0)) mark('');
    else if (auto && pend && auto === memKey) { if (cyc.phase !== 'work') sw.toggle(); mark(''); }
  }, [pend, memKey, sw.running]);
  const [fin, setFin] = useState(null);
  const cardRefs = useRef({});

  const updateSets = (id, fn) => setSt(p => {
    const k = lk(p.cycle, p.week, id);
    const cur = getSets(p.logs, p.cycle, p.week, id);
    return { ...p, logs: { ...p.logs, [k]: stampGrip(p, day.exercises.find(x => x.id === id), p.logs[k], { ...(p.logs[k] || {}), sets: fn(cur) }) } };
  });
  const setMeta = (id, patch) => setSt(p => {
    const k = lk(p.cycle, p.week, id), cur = p.logs[k] || { sets: getSets(p.logs, p.cycle, p.week, id) };
    return { ...p, logs: { ...p.logs, [k]: { ...cur, sets: cur.sets || getSets(p.logs, p.cycle, p.week, id), ...patch } } };
  });
  const metaOf = id => { const lg = st.logs[lk(st.cycle, st.week, id)] || {}; return { on: lg.discomfort === true, text: typeof lg.sessionNote === 'string' ? lg.sessionNote : '' }; };
  const toggleDisc = id => { const m = metaOf(id); setMeta(id, m.on ? { discomfort: false, sessionNote: '' } : { discomfort: true }); };
  /* смена веса рабочего подхода пересчитывает несделанную разминку, если она стоит по прошлой рекомендации (ручной ввод не трогаем) */
  /* законченный подход закрыт для правок: чтобы исправить, снимают галочку */
  const lockMsg = () => notify(RQ('Чтобы изменить, снимите галочку', 'Untick the set to change it'));
  const lockProps = s => s.done ? { readOnly: true, onMouseDown: ev => ev.preventDefault(), onClick: lockMsg } : {};
  const setField = (id, i, patch) => updateSets(id, sets => {
    if (sets[i] && sets[i].done) return sets;
    let next = sets.map((s, j) => j === i ? { ...s, ...patch } : s);
    if (!('w' in patch) || !sets[i] || sets[i].wu || sets[i].was) return next; /* правка уже сделанного подхода остальные не меняет */
    /* вес первого рабочего подхода переносится на остальные несделанные рабочие, если там пусто или стоял тот же вес; изменённые вручную не трогаем */
    if (sets.findIndex(x => !x.wu) === i) {
      const old = String(sets[i].w == null ? '' : sets[i].w).trim(), same = v => { const t = String(v == null ? '' : v).trim(); return t === '' || (old !== '' && num(t) === num(old)); };
      next = next.map((s, j) => j > i && !s.wu && !s.done && !s.was && same(s.w) ? { ...s, w: patch.w } : s);
    }
    const ex = day.exercises.find(x => x.id === id);
    if (!ex) return next;
    const ent0 = st.logs[lk(st.cycle, st.week, id)];
    const gst = gripSt(st, ex), sug = ent0 && ent0.sub ? null : sugFor(gst, ex), lw = lastWorkW(gst.logs, id);
    if (workBase(sets, sug, lw) === workBase(next, sug, lw)) return next;
    const oldB = workBase(sets, sug, lw);
    return next.map((s, j) => {
      if (!s.wu || s.done || s.was || num(s.w) <= 0) return s;
      const k = sets.slice(0, j).filter(x => x.wu).length, f = k === 0 ? 0.5 : 0.75;
      const was = [warmRec(sets, sug, j, ex.step, lw, lastWarm(gst.logs, ex.id, st.cycle, st.week)).w, Math.max(ex.step || 2.5, roundStep(oldB * f, ex.step))];
      if (!was.some(v => Math.abs(v - num(s.w)) < 0.01)) return s;
      const nw = warmRec(next, sug, j, ex.step, lw, lastWarm(gst.logs, ex.id, st.cycle, st.week)).w;
      return { ...s, w: nw > 0 ? kgStr(nw) : '' };
    });
  });
  /* отдых до подхода: секундомер с конца прошлого подхода этой тренировки; у первого подхода дня и при простое больше часа отдыха нет */
  const restFor = () => {
    const any = day.exercises.some(x2 => getSets(st.logs, st.cycle, st.week, x2.id).some(x => x.done || x.was));
    return any && sw.sec > 0 && sw.sec <= REST_MAX ? sw.sec : null;
  };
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
  const ssTrans = (id, i) => {
    const run = ssRunOf(day.exercises, id);
    if (!run) return false;
    const p = run.findIndex(x => x.id === id);
    if (p < 1) return false;
    const ps = getSets(st.logs, st.cycle, st.week, run[p - 1].id);
    return !!(ps[i] && ps[i].done);
  };
  const ssNext = (exercise, i) => {
    const run = ssRunOf(day.exercises, exercise.id);
    return run ? ssNextCell(run, exercise.id, i, x => getSets(st.logs, st.cycle, st.week, x.id)) : null;
  };
  const setsNow = id => getSets(st.logs, st.cycle, st.week, id);
  /* сняли галочку с подхода (t — когда его отметили): отдых снова идёт от предыдущего сделанного, а если сделанных нет — не идёт */
  const rewind = (id, i, t) => {
    const p = lastMark(day.exercises, x => setsNow(x).map((s, j) => (x === id && j === i ? { ...s, done: false } : s)), today());
    if (p && p.t > (t || 0)) return;
    setLast(p ? { id: p.id, i: p.i } : null);
    if (cyc.phase === 'work') return;
    if (p && Date.now() - p.t <= REST_MAX * 1000) { sw.startFrom(p.t); cyc.aim({ id, i }); } else { sw.reset(); cyc.clear(); }
  };
  /* вернули её обратно: отдых идёт с того же момента, что и до снятия */
  const resumeRest = (exercise, i, t) => {
    const p = lastMark(day.exercises, setsNow, today()), q = nextTarget(exercise, i);
    if (cyc.phase === 'work' || !(t > 0) || (p && p.t > t) || !q || Date.now() - t > REST_MAX * 1000) return;
    sw.startFrom(t); cyc.aim(q); setLast({ id: exercise.id, i });
  };
  /* пошаговая тренировка: открыли прошлый подход и сказали, что его не было */
  const notDone = (exercise, i) => { const s = setsNow(exercise.id)[i]; if (!s || s.done) return; updateSets(exercise.id, arr => unmarkSets(arr, i, true, 0)); if (!laterDone(setsNow(exercise.id), i)) rewind(exercise.id, i, s.was && s.was.t); };
  /* отдых есть, а сделанных подходов в тренировке не осталось (отменили действие, открыли запись прежней версии): отдыхать не после чего */
  useEffect(() => {
    if (cyc.phase === 'work' || !cyc.target || !(sw.running || sw.sec > 0) || !day.exercises.some(x => x.id === cyc.target.id)) return;
    if (!day.exercises.some(x => setsNow(x.id).some(y => y.done || y.was))) stopRest();
  }, [st.logs, st.day]);
  const toggleDone = (exercise, i, extra) => {
    const sets = getSets(st.logs, st.cycle, st.week, exercise.id);
    const s = sets[i];
    const becoming = !s.done;
    if (becoming && !extra && needW(exercise)) { askW(exercise); return; }
    if (becoming && !extra && odd.gate(exercise)) return;
    /* вернули галочку после правки — это исправление, а не новый подход: дата, отдых и секундомер не трогаются.
       Новым он считается, только если его заново начали кнопкой «Старт» */
    const tk = becoming && !extra && canRetick(s, Date.now()) ? s.tk : null, was = becoming && s.was ? s.was : tk;
    const fix = !!was && (!!ci || was.d !== today() || !extra);
    const ent0 = st.logs[lk(st.cycle, st.week, exercise.id)];
    const gst = gripSt(st, exercise), sug = ent0 && ent0.sub ? null : sugFor(gst, exercise);
    const prevWork = sets.slice(0, i).filter(x => !x.wu && x.w !== '').pop();
    const rc = warmRec(sets, sug, i, exercise.step, lastWorkW(gst.logs, exercise.id), lastWarm(gst.logs, exercise.id, st.cycle, st.week));
    const adj = lowRepAdjust(sets, i, exercise.step, wk.lo, wUnit());
    const fill = num(s.w) > 0 ? s.w : tk && num(tk.w) > 0 ? tk.w : (s.wu ? (rc.w > 0 ? String(rc.w).replace('.', ',') : '') : adj != null ? String(adj).replace('.', ',') : (prevWork ? prevWork.w : (sug ? String(sug.next).replace('.', ',') : (lastWorkW(gst.logs, exercise.id) > 0 ? String(dlW(st, exercise, lastWorkW(gst.logs, exercise.id))).replace('.', ',') : ''))));
    const rest = extra && 'restSoFar' in extra ? extra.restSoFar : restFor();
    const tr = becoming && ssTrans(exercise.id, i);
    const wdPatch = extra && extra.workDuration != null ? { workDuration: extra.workDuration } : {};
    if (becoming && !s.wu) {
      try {
        const w0 = num(fill), r0 = num(s.r === '' ? (sug ? sug.reps : wk.hi) : s.r);
        if (w0 > 0 && r0 > 0) {
          const key0 = lk(st.cycle, st.week, exercise.id);
          let prev = Math.max(bestE1Before(gst.logs, exercise.id, key0), gripOf(st, exercise) ? 0 : impBestE1(st, exercise.name));
          sets.forEach((x, j) => { if (j !== i && x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0) prev = Math.max(prev, e1rm(num(x.w), num(x.r))); });
          const e0 = e1rm(w0, r0);
          if (prev > 0 && e0 > prev + 0.01) setTimeout(() => { notify(i18t("New record! e1RM {{v}} {{u}} (+{{d}} {{u}})", { v: fW(e0), u: wLab(), d: fW(e0 - prev) })); try { if (navigator.vibrate) navigator.vibrate([20, 60, 20, 60, 40]); } catch (err) { quiet(err); } }, 250);
        }
      } catch (err) { quiet(err); }
    }
    if (!becoming) {
      /* в пошаговой тренировке «Исправить прошлый подход» — всегда правка: отдых идёт дальше */
      const live = !ci && s.d === today() && !(extra && extra.edit);
      updateSets(exercise.id, arr => unmarkSets(arr, i, live, Date.now()));
      if (live && !laterDone(sets, i)) { rewind(exercise.id, i, s.t); setTimeout(() => setHintTick(n => n + 1), BACK_MS + 50); }
      return;
    }
    const mark = x => { const r = tk && x.r === '' && tk.r ? tk.r : (x.wu && x.r === '' && fill !== '') ? String(rc.r) : (!x.wu && x.r === '') ? String(sug ? sug.reps : wk.hi) : x.r; return { ...x, ...wdPatch, was: undefined, tk: undefined, pre: was && x.pre ? x.pre : x.w !== fill || x.r !== r ? { w: x.w, r: x.r, fw: fill, fr: r } : undefined, done: true, w: fill, r, d: today(), t: Date.now(), rest: tr ? null : rest, trans: tr ? rest : undefined, ...(fix ? { d: was.d, t: was.t, rest: was.rest, trans: was.trans, workDuration: was.workDuration } : {}) }; };
    updateSets(exercise.id, arr => arr.map((x, j) => (j === i ? mark(x) : x)));
    if (tk && fix) resumeRest(exercise, i, tk.t);
    if (fix) return;
    /* последний рабочий подход упражнения: карточка сворачивается, а экран едет к следующему подходу */
    if (!focus && st.guide !== true && !s.wu && sets.every((x, j) => x.wu || j === i || x.done)) {
      setCol(c => ({ ...c, [exercise.id]: true }));
      const q = nextTarget(exercise, i);
      if (q) glideTo(() => document.getElementById('main-' + q.id + '-' + q.i) || cardRefs.current[q.id], 0.5);
    }
    let ended = false;
    if (becoming) {
      const will = day.exercises.every(x2 => { const ss0 = x2.id === exercise.id ? sets.map((x, j) => j === i ? { ...x, done: true } : x) : getSets(st.logs, st.cycle, st.week, x2.id); const w2 = ss0.filter(x => !x.wu); return w2.length > 0 && w2.every(x => x.done); });
      if (will) { ended = true; setTimeout(() => setSummary(true), 350); }
    }
    if (ended) { sw.reset(); setLast(null); } else { sw.restart(); setLast({ id: exercise.id, i }); }
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { quiet(err); }
  };
  const nextTarget = (exercise, i) => {
    const ssT = ssNext(exercise, i);
    if (ssT) return ssT;
    const exs = day.exercises, start = Math.max(0, exs.findIndex(x => x.id === exercise.id));
    for (let k = 0; k < exs.length; k++) {
      const ex2 = exs[(start + k) % exs.length], ss = getSets(st.logs, st.cycle, st.week, ex2.id);
      if (worksDone(ex2.id === exercise.id ? ss.map((x, j) => (j === i ? { ...x, done: true } : x)) : ss)) continue;
      for (let j = 0; j < ss.length; j++) if (!(ex2.id === exercise.id && j === i) && !ss[j].done && !ss[j].was) return { id: ex2.id, i: j };
    }
    return null;
  };
  const buzz = pat => { try { if (navigator.vibrate) navigator.vibrate(pat); } catch (e) { quiet(e); } };
  /* новое упражнение с весом нельзя записать пустым: сначала вес (или «Пропустить» в вопросе о весе) */
  const needW = e => { const l = libFor(e), ent = st.logs[lk(st.cycle, st.week, e.id)]; return !!l && l.eq !== 'body' && !(ent && ent.sub) && !startSkip[e.id] && !getSets(st.logs, st.cycle, st.week, e.id).some(x => num(x.w) > 0) && !Object.keys(st.logs).some(k => k.split('|')[2] === e.id && anyDoneLog(st.logs[k])); };
  const askW = e => { notify(RQ('Сначала укажите вес', 'Enter the weight first')); try { const sec = document.querySelector('[data-sw="' + e.id + '"]') || document.getElementById('w-' + e.id + '-0'); if (sec) sec.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { quiet(err); } };
  const mainAction = (exercise, i) => {
    if (odd.gate(exercise)) return;
    if (cyc.phase === 'work' && cyc.ex === exercise.id && cyc.i === i) {
      buzz([14, 60, 14]);
      const tgt = nextTarget(exercise, i), run = ssRunOf(day.exercises, exercise.id);
      const trans = !!(tgt && run && tgt.id !== exercise.id && tgt.i === i && run.findIndex(x => x.id === tgt.id) > run.findIndex(x => x.id === exercise.id));
      const dur = cyc.finishWork(tgt, trans);
      toggleDone(exercise, i, { workDuration: dur, restSoFar: cyc.restSoFar });
    } else {
      if (needW(exercise)) { askW(exercise); return; }
      buzz(10);
      const rs = restFor();
      if (rs == null) sw.reset();
      cyc.startWork(exercise.id, i, rs);
    }
  };
  const isNow = (id, i) => cyc.phase === 'work' && cyc.ex === id && cyc.i === i;
  /* галочка сделанного подхода — мягкая, чтобы сплошной сиреневый круг был только у подхода, который идёт сейчас */
  const doneSt = (s, next) => ({ background: s.done ? (s.wu ? 'var(--bg-control)' : 'var(--accent-soft)') : 'transparent', borderColor: s.done ? 'transparent' : next ? 'var(--border-accent)' : 'var(--border-subtle)', color: s.wu ? 'var(--text-secondary)' : 'var(--accent)' });
  const mainBtn = (exercise, i, sz, fm) => {
    const working = cyc.phase === 'work' && cyc.ex === exercise.id && cyc.i === i;
    return (
      <button id={fm ? 'fmain-' + i : 'main-' + exercise.id + '-' + i} aria-label={working ? i18t("Finish set") : i18t("Start set")} onClick={() => mainAction(exercise, i)} className={sz + ' rounded-full flex items-center justify-center border-2' + (working ? ' now-btn' : '')} style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', background: 'transparent', borderColor: working ? 'transparent' : 'var(--border-accent)', color: ACCENT }}>
        {working ? <span className="now-wave" aria-hidden="true"><i /><i /><i /></span> : <Icon n="play" size={fm ? 22 : 19} />}
      </button>
    );
  };
  const addSet = id => updateSets(id, a => { FRESH.k = id + ':' + a.length; FRESH.t = Date.now(); return [...a, { w: a.length && !a[a.length - 1].wu ? a[a.length - 1].w : '', r: '', rir: 2, done: false, d: null, wu: false }]; });
  const delSetAt = (id, i) => { const ws = getSets(st.logs, st.cycle, st.week, id); if (!ws[i]) return; if (ws[i].done) { lockMsg(); return; } if (!ws[i].wu && ws.filter(x => !x.wu).length <= 1) { notify(RQ('Нужен хотя бы один рабочий подход', 'At least one working set is needed')); return; } if (!worksDone(ws) && worksDone(ws.filter((_, j) => j !== i)) && cardRefs.current[id]) { /* убрали последний несделанный — упражнение закончено и сворачивается */ setCol(c => ({ ...c, [id]: true })); glideTo(() => cardRefs.current[id], Math.max(84, cardRefs.current[id].getBoundingClientRect().top)); } undoable(i18t("Set removed")); moveSets(id, j => (j === i ? -1 : j > i ? j - 1 : j)); updateSets(id, a => a.filter((_, j) => j !== i)); };
  const swipeBusy = id => !!last && last.id === id && (sw.running || cyc.phase === 'work');
  /* убрали добавленный советом пятый подход — в следующие тренировки он тоже не переносится */
  const dropExtra = id => { if (stallRec(st, id).xset && getSets(st.logs, st.cycle, st.week, id).filter(x => !x.wu).length === 5) setSt(p => setStall(p, id, { xset: 0 })); };
  const delSet = id => { const ws = getSets(st.logs, st.cycle, st.week, id), i = ws.length - 1; if (i < 0 || ws[i].wu) return; delSetAt(id, i); if (!ws[i].done) dropExtra(id); };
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
  const ckKey = mk ? 'mk:' + mk.id : st.cycle + '|' + st.week + '|' + day.id;
  const ci = (st.checkins && st.checkins[ckKey]) || null;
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
  const buildSummary = () => {
    let ton = 0, sets = 0; const marks = [];
    const prs = [];
    day.exercises.forEach(ex => {
      const k = lk(st.cycle, st.week, ex.id), ent = st.logs[k] || {}, ss = (ent.sets || []).filter(x => x.done);
      ss.forEach(x => { if (!isWarmupSet(x)) { ton += num(x.w) * num(x.r); sets += 1; } if (x.t) marks.push(x); });
      const curBest = Math.max(0, ...ss.filter(x => !x.wu && num(x.w) > 0 && num(x.r) > 0).map(x => e1rm(num(x.w), num(x.r))));
      if (ent.sub || curBest <= 0) return;
      let hist = 0;
      Object.keys(st.logs).forEach(k2 => { if (k2 === k) return; if (k2.split('|')[2] !== ex.id) return; const e2 = st.logs[k2]; if (!e2 || e2.sub || logGrip(e2) !== logGrip(ent)) return; (e2.sets || []).forEach(x => { if (x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0) hist = Math.max(hist, e1rm(num(x.w), num(x.r))); }); });
      if (hist > 0 && curBest > hist) prs.push({ name: gripName(ex.name, logGrip(ent)), e1: Math.round(curBest * 10) / 10, prev: Math.round(hist * 10) / 10 });
    });
    const past = mk ? null : fairPast(st, dayRaw), sp = sessionSpan(marks), mins = sp.mins;
    return { ...summaryFacts(st, day, mk, past || shortOf(st) ? 0 : ton), short: !mk && !!shortOf(st), sets, name: day.name, ton, past, mins, split: sp.split, prs };
  };
  const copySummary = d => {
    const L = [RQ('Итог тренировки: ', 'Workout summary: ') + d.name + RQ(' (цикл ' + st.cycle + ', неделя ' + st.week + ')', ' (cycle ' + st.cycle + ', week ' + st.week + ')')];
    L.push(RQ('Длительность: ', 'Duration: ') + (d.mins > 0 ? d.mins + RQ(' мин', ' min') : RQ('нет данных', 'no data')) + RQ(' · тоннаж: ', ' · volume: ') + fmtKg(d.ton) + ' ' + wLab() + '');
    if (d.short) L.push(RQ('Короткая тренировка: времени было мало, часть подходов убрана намеренно', 'Short workout: little time, some sets were cut on purpose'));
    const dKg = n => ': ' + (n >= 0 ? '+' : '−') + fmtKg(Math.abs(n)) + ' ' + wLab();
    if (d.past) L.push(RQ('К циклу ', 'Vs cycle ') + d.past.c + (d.past.whole ? '' : RQ(' за те же подходы', ' for the same sets')) + dKg(d.past.delta));
    else if (d.weekDelta != null) L.push(RQ('К неделе ', 'Vs week ') + d.prevWeek + dKg(d.weekDelta));
    else if (!d.short && !d.mk && st.cycle === 1) L.push(RQ('Сравнение: первая запись такой тренировки', 'Comparison: first record of this workout'));
    day.exercises.forEach(ex => {
      const ent = st.logs[lk(st.cycle, st.week, ex.id)] || {};
      const ss = (ent.sets || []).filter(x => x.done && !x.wu);
      if (ss.length) L.push('- ' + (ent.sub ? ent.sub.name + RQ(' (замена вместо ', ' (swap for ') + ex.name + ')' : gripName(ex.name, logGrip(ent))) + ': ' + ss.map(x => fW(num(x.w)) + '×' + fmtN(num(x.r)) + (typeof x.rir === 'number' ? ' (RIR ' + x.rir + ')' : '')).join(', '));
    });
    if (ci && !ci.skipped) {
      const parts = [];
      if (ci.waterIntake) parts.push(RQ('вода: ', 'water: ') + fmtWater(ci.waterIntake));
      if (ci.workoutRating) parts.push(RQ('оценка тренировки: ', 'workout rating: ') + ci.workoutRating + '/5');
      if (ci.wellbeing) parts.push(RQ('самочувствие: ', 'well-being: ') + ci.wellbeing + '/5 (' + WELL[ci.wellbeing - 1] + ')');
      if (parts.length) L.push(RQ('Опрос после тренировки: ', 'Post-workout survey: ') + parts.join(', '));
    }
    L.push(d.prs.length ? RQ('Новые рекорды (расч. максимум): ', 'New e1RM records: ') + d.prs.map(r => r.name + ' ' + fE(r.e1) + ' ' + wLab() + RQ(' (было ', ' (was ') + fE(r.prev) + ')').join('; ') : RQ('Новых рекордов нет', 'No new e1RM records'));
    const text = L.join('\n');
    try { navigator.clipboard.writeText(text).then(() => notify(i18t("Summary copied")), () => notify(i18t("Couldn't copy the summary"))); } catch (err) { notify(i18t("Couldn't copy the summary")); }
  };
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
  const ctxOf = e => {
        const sets = getSets(st.logs, st.cycle, st.week, e.id);
        const ent = st.logs[lk(st.cycle, st.week, e.id)];
        const sub = ent && ent.sub && ent.sub.name ? ent.sub : null;
        const dispName = sub ? sub.name : e.name;
        const gst = sub ? st : gripSt(st, e), sug = sub ? null : sugFor(gst, e), grip = sub ? '' : gripOf(st, e);
        const wIdx = i => sets.slice(0, i).filter(x => !x.wu).length;
        const wuIdx = i => sets.slice(0, i).filter(x => x.wu).length;
        const phWkg0 = (s, i) => { if (s.wu) { const rc = warmRec(sets, sug, i, e.step, lastWorkW(gst.logs, e.id), lastWarm(gst.logs, e.id, st.cycle, st.week)); return rc.w > 0 ? rc.w : 0; } const adj = lowRepAdjust(sets, i, e.step, wk.lo, wUnit()); if (adj != null) return adj; if (!sug) { const pw = sets.slice(0, i).reverse().find(x => !x.wu && num(x.w) > 0); const lw = pw ? num(pw.w) : dlW(st, e, lastWorkW(gst.logs, e.id)); return lw > 0 ? lw : 0; } return sug.next > 0 ? sug.next : 0; };
        const phWkg = (s, i) => { const v = phWkg0(s, i); return ent && ent.light === 'w' && v > 0 ? Math.max(e.step || 2.5, roundStep(v * 0.9, e.step)) : v; };
        const phW = (s, i) => { const k = phWkg(s, i); return k > 0 ? fW(k) : '—'; };
        const phR = (s, i) => { if (s.wu) return String(warmRec(sets, sug, i, e.step, lastWorkW(gst.logs, e.id), lastWarm(gst.logs, e.id, st.cycle, st.week)).r); if (!sug) return String(wk.hi); return String(sug.reps); };
        const curIdx = cyc.phase === 'work' && cyc.ex === e.id && sets[cyc.i] && !sets[cyc.i].done ? cyc.i : openIx(sets);
        const curW = sets.findIndex(x => !x.wu && !x.done);
        /* четыре состояния строки: сделан — спокойный, без подложки; идёт сейчас — подсвечена вся строка; следующий — рамка; остальные — обычные поля */
        const fld = (s, i) => isNow(e.id, i) && !s.done ? 'bg-[var(--bg-card)] t-pri border border-transparent' : (s.wu || s.done ? 'bg-transparent border ' + (s.wu ? 't-mut ' : 't-pri ') : 'bg-[var(--bg-control)] t-pri border ') + (e.id === activeId && i === curIdx && !s.done ? 'cur-f' : 'border-transparent');
        const wk4 = sets.filter(x => !x.wu);
        const allDone = wk4.length > 0 && wk4.every(x => x.done);
        return { light: !!(ent && ent.light === 'w'), sets, sug, wIdx, wuIdx, phW, phWkg, phR, curIdx, curW, fld, allDone, sub, dispName, grip, gName: gripName(dispName, grip), noLast: !lastWorkW(gst.logs, e.id) };
  };

  let total = 0, done = 0;
  day.exercises.forEach(e => { const s = getSets(st.logs, st.cycle, st.week, e.id); const wsets = s.filter(x => !x.wu); total += wsets.length; done += wsets.filter(x => x.done).length; });
  const pctDone = total ? Math.round(done / total * 100) : 0;
  const dateLabel = new Date().toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' });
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
  if (focusEx) {
    const fi = day.exercises.indexOf(focusEx), n = day.exercises.length;
    const fc = ctxOf(focusEx), { sets, sug, curIdx, phW, phWkg, phR, fld, wIdx, wuIdx, dispName, gName } = fc;
    const cs = curIdx >= 0 ? sets[curIdx] : null;
    const adjW = dir => adjust(focusEx, curIdx, 'w', dir), adjR = dir => adjust(focusEx, curIdx, 'r', dir);
    const q = 'flex-1 h-12 rounded-[var(--radius-control)] bg-[var(--bg-card)] num text-[15px] font-semibold';
    const nav = 'flex-1 h-12 rounded-[var(--radius-control)] bg-[var(--bg-card)] border border-[color:var(--border-subtle)] text-[15px] font-semibold flex items-center justify-center gap-1.5';
    return (
      <div className="space-y-3" data-focus="" data-msgtop="">
        <div className="flex items-center gap-2">
          <button onClick={() => setFocus(null)} className="h-11 px-3.5 rounded-[var(--radius-control)] bg-[var(--bg-card)] border border-[color:var(--border-subtle)] flex items-center gap-1.5 text-[14px] font-semibold"><Icon n="x" size={17} />{i18t("Exit")}</button>
          <div className="flex-1 text-center text-[13px] t-sec num">{i18t("Exercise")}{' '}{fi + 1} {' '}{i18t("of")}{' '}{n}</div>
        </div>
        <section className={cardCls + " p-4"}>
          <h1 className="h1"><button role="button" aria-expanded={!!histOpen[focusEx.id]} aria-label={i18t("Exercise history: ") + dispName} onClick={() => toggleHist(focusEx.id)} className="w-full flex items-center justify-center gap-2" style={{ ...histBtnStyle, textAlign: 'center' }}><span aria-hidden="true" className="shrink-0" style={{ width: 18 }} /><span className="min-w-0">{dispName}</span><span style={{ color: 'var(--text-muted)', display: 'flex', flexShrink: 0 }}><Icon n="history" size={18} /></span></button></h1>
          <HistPanel items={histOpen[focusEx.id] !== undefined ? exHistory(st, focusEx, dispName, !!fc.sub, fc.grip) : []} open={!!histOpen[focusEx.id]} onClose={() => toggleHist(focusEx.id)} name={gName} extra={histOpen[focusEx.id] ? <GoalSlot st={st} setSt={setSt} name={gName} /> : null} />
          <GoalLine st={st} name={gName} />
          <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">{!fc.sub && <GripPill st={st} e={focusEx} open={!!gripOpen[focusEx.id]} onToggle={() => toggleGrip(focusEx.id)} />}<DiscChip on={metaOf(focusEx.id).on} onToggle={() => toggleDisc(focusEx.id)} /></div>
          {!fc.sub && <GripPanel st={st} setSt={setSt} e={focusEx} open={!!gripOpen[focusEx.id]} onClose={() => toggleGrip(focusEx.id)} />}
          {metaOf(focusEx.id).on && <DiscField id={`fdisc-${focusEx.id}`} autoFocus={!metaOf(focusEx.id).text} text={metaOf(focusEx.id).text} onText={t => setMeta(focusEx.id, { sessionNote: t })} />}
          {sug && <div className="mt-2 flex justify-center"><PlanChip st={st} sug={sug} light={fc.light} open={!!planOpen[focusEx.id]} onToggle={() => setPlanOpen(o => ({ ...o, [focusEx.id]: !o[focusEx.id] }))} /></div>}
          {sug && <PlanInfo e={focusEx} sug={sug} light={fc.light} open={!!planOpen[focusEx.id]} onClose={() => setPlanOpen(o => ({ ...o, [focusEx.id]: false }))} />}
          <div className="sets-f grid gap-2 mt-4 items-center text-[13px] font-medium t-sec px-1" style={{ gridTemplateColumns: SET_COLS_F }}>
            <span>№</span><span className="text-center">{i18t("Weight, ") + wLab()}</span><span className="text-center">{i18t("Reps")}</span><span className="text-center"><TermTip id="rir" label={RQ('Запас', 'RIR')} /></span><span />
          </div>
          <div className="sets-f space-y-2 mt-1.5">
            {sets.map((s, i) => (
              <React.Fragment key={i}>
                {!s.wu && i > 0 && sets[i - 1].wu && <div className="flex items-center gap-2 py-0.5"><div className="h-px flex-1 bg-[var(--border-subtle)]" /><span className="text-[13px] font-medium t-sec">{i18t("Working sets")}</span><div className="h-px flex-1 bg-[var(--border-subtle)]" /></div>}
                <SetLine e={focusEx} c={fc} s={s} i={i} big {...setAct} />
              </React.Fragment>
            ))}
          </div>
          <div className="mt-4 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[13px] t-sec text-center mb-1">{i18t("Weight")}{cs ? i18t(", set ") + (curIdx + 1) : ''}</div>
                <div className="flex gap-2"><button aria-label={i18t("Decrease weight by one step")} disabled={!cs} onClick={() => adjW(-1)} className={q}>−{stepDisp(focusEx.step)}</button><button aria-label={i18t("Increase weight by one step")} disabled={!cs} onClick={() => adjW(1)} className={q}>+{stepDisp(focusEx.step)}</button></div>
              </div>
              <div>
                <div className="text-[13px] t-sec text-center mb-1">{i18t("Repetitions")}</div>
                <div className="flex gap-2"><button aria-label={i18t("Minus one rep")} disabled={!cs} onClick={() => adjR(-1)} className={q}>−1</button><button aria-label={i18t("Plus one rep")} disabled={!cs} onClick={() => adjR(1)} className={q}>+1</button></div>
              </div>
            </div>
            {!cs && <div className="text-[13px] t-sec text-center mt-2">{i18t("All sets done")}</div>}
          </div>
          {cs && <PlatesLine key={focusEx.id} st={st} setSt={setSt} e={focusEx} c={fc} i={curIdx} setField={setField} />}
        </section>
        <div className="flex gap-2">
          <button disabled={fi <= 0} onClick={() => setFocus(day.exercises[fi - 1].id)} className={nav}><Icon n="arrowl" size={18} />{i18t("Prev")}</button>
          <button disabled={fi >= n - 1} onClick={() => setFocus(day.exercises[fi + 1].id)} className={nav}>{i18t("Next")}<Icon n="arrowr" size={18} /></button>
        </div>
        {sheets}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Шапка: цикл и неделя в одной строке */}
      <CycleHeader closeMenu={closeMenu} menu={menu} setMenu={setMenu} setSt={setSt} st={st} wk={wk} />

      {/* День */}
      <DayTabs day={day} setSt={setSt} st={st} />

      {mk && (
        <div className={cardCls + " px-4 py-3 flex items-center gap-3"} style={{ border: '1px solid var(--border-accent)' }}>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] t-sec">{i18t("Make-up") + ' · ' + i18t("Cycle {{c}}, week {{w}}", { c: mk.c, w: mk.w })}</div>
            <div className="text-[15px] font-semibold leading-snug break-words">{dayFull.name}: {i18p("plural.exercises", mk.items.length)}</div>
          </div>
          <button onClick={() => setSt(p => ({ ...p, mkActive: null }))} className="shrink-0 h-9 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec text-[13px] font-semibold">{i18t("Exit")}</button>
        </div>
      )}
      {!mk && pendingMk.length > 0 && (
        <div className={cardCls + " px-4 py-3"}>
          <div className="text-[13px] font-semibold">{i18t("Make-ups")}</div>
          <div className="divide-y divide-[color:var(--border-subtle)]">
            {pendingMk.map(m => {
              const t0 = today(), when = m.date === t0 ? i18t("today") : m.date === addDays(t0, 1) ? i18t("tomorrow") : m.date < t0 ? i18t("since ") + longDate(m.date) : longDate(m.date);
              return (
                <div key={m.id} className="py-2.5 flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium truncate">{m.title}</div>
                    <div className="text-[14px] t-sec leading-snug break-words"><span className="num">{when}</span> · {m.items.map(it => it.name + ' ×' + it.left).join(', ')}</div>
                  </div>
                  <button onClick={() => openMk(m)} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>{i18t("Open")}</button>
                  <button aria-label={i18t("Delete make-up")} onClick={() => removeMk(m.id)} className="shrink-0 w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center t-mut"><Icon n="trash" size={16} sw={1.75} /></button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Компактный прогресс */}
      <DayProgress ci={ci} dateLabel={dateLabel} done={done} mk={mk} pctDone={pctDone} setSummary={setSummary} st={st} total={total} wk={wk} time={!mk && !ci ? <TimePill st={st} setSt={setSt} busy={cyc.phase === 'work' ? { ex: cyc.ex, i: cyc.i } : null} /> : null} />


      {(() => {
        const started = day.exercises.some(e => getSets(st.logs, st.cycle, st.week, e.id).some(x => x.done));
        const hints = todayHints(st, { mk, started, on });
        const cur = hints.length ? hints[hintI % hints.length] : null;
        const deloadNow = isDl(st, st.cycle, st.week);
        return (<>
          {!mk && lightOf(st) && <ReadinessCard st={st} setSt={setSt} started={started} />}
          {deloadNow && <DeloadBanner st={st} setSt={setSt} />}
          {cur === 'coach' && <FirstSetCoach st={st} setSt={setSt} working={cyc.phase === 'work'} />}
          {cur === 'ready' && <ReadinessCard st={st} setSt={setSt} started={started} />}
          {cur === 'deload' && <DeloadBanner st={st} setSt={setSt} />}
          {cur === 'safety' && <SafetyCard st={st} onChange={() => setHintTick(t => t + 1)} />}
          {hints.length > 1 && <button onClick={() => setHintI(i => i + 1)} className="-mt-1 self-start h-8 px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 t-sec bg-[var(--bg-control)]" style={tapStyle} aria-label={i18t("Show the next tip")}><span className="min-w-[18px] h-[18px] px-1 rounded-full text-[12px] font-bold num inline-flex items-center justify-center" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{hints.length - 1}</span>{i18p("plural.moreTips", hints.length - 1)}<Icon n="right" size={13} /></button>}
        </>);
      })()}

      {/* Упражнения */}
      {day.exercises.length === 0 && <div className={cardCls + " p-6 text-center t-sec"}>{i18t("No exercises in this day yet. Add them in the \"Program\" tab.")}</div>}
      {(() => {
        const open = id => { const x = day.exercises.find(y => y.id === id); return !!x && ctxOf(x).curIdx >= 0; };
        activeId = (cyc.phase === 'work' && cyc.ex && open(cyc.ex)) ? cyc.ex : (last && open(last.id)) ? last.id : ((day.exercises.find(x => ctxOf(x).curIdx >= 0) || {}).id || null);
        return null;
      })()}
      {day.exercises.length > 0 && countWorkouts(st) > 0 && <GestureTip hold={day.exercises.length > 1} swipe />}
      {day.exercises.map(e => {
        const ec = ctxOf(e), { sets, sug, wIdx, wuIdx, phW, phR, curIdx, curW, fld, allDone, sub, dispName } = ec;
        const isCol = allDone && col[e.id] !== false;
        const ssRun = ssRunOf(day.exercises, e.id), ssPos = ssRun ? ssRun.findIndex(x => x.id === e.id) : -1, ssHasNext = day.exercises.findIndex(x => x.id === e.id) < day.exercises.length - 1;
        return (
          <ExerciseCard key={e.id} askNow={e.id === activeId} grip={ec.grip} gName={ec.gName} noLast={ec.noLast} gripOpen={gripOpen} toggleGrip={toggleGrip} addSet={addSet} allDone={allDone} applySub={applySub} cardRefs={cardRefs} cyc={cyc} day={day} delSet={delSet} dispName={dispName} dsX={dsX} e={e} ec={ec} editNote={editNote} fillStart={fillStart} forgetSub={forgetSub} histOpen={histOpen} isCol={isCol} last={last} busy={e.id === activeId && !allDone && canBusy(e) ? busyFor(e) : null} metaOf={metaOf} moreOpen={moreOpen} moveX={moveX} noteOpen={noteOpen} planOpen={planOpen} restoreSub={restoreSub} saveSub={saveSub} setAct={setAct} setCol={setCol} setFocus={setFocus} setMeta={setMeta} setMoreOpen={setMoreOpen} setNoteOpen={setNoteOpen} setPlanOpen={setPlanOpen} setSt={setSt} setStartSkip={setStartSkip} setSubOpen={setSubOpen} setTechOpen={setTechOpen} sets={sets} ssEditable={ssEditable} ssHasNext={ssHasNext} ssLinkHere={ssLinkHere} ssPos={ssPos} ssRun={ssRun} ssTrans={ssTrans} ssUnlinkHere={ssUnlinkHere} st={st} startSkip={startSkip} sub={sub} subOpen={subOpen} sug={sug} sw={sw} techOpen={techOpen} toggleDisc={toggleDisc} toggleHist={toggleHist} />
        );
      })}
      {day.exercises.length > 0 && !ci && <button onClick={finishPress} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-card)]" style={{ border: '1px solid var(--border-accent)', color: 'var(--accent)' }}>{i18t("End workout")}</button>}
      {st.guide === false && isSimple(st) && <button onClick={() => { setSt(p => ({ ...p, guide: true })); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} className="w-full h-11 text-[14px] font-semibold t-sec" style={tapStyle}>{RQ('Вернуться к пошаговой тренировке', 'Back to step-by-step workout')}</button>}
      {sheets}
      {(() => {
        const ex = day.exercises.find(x => x.id === activeId);
        if (!ex) return null;
        const c = ctxOf(ex);
        const i = cyc.phase === 'work' && cyc.ex === ex.id ? cyc.i : c.curIdx;
        if (i < 0 || !c.sets[i]) return null;
        const sset = c.sets[i], working = cyc.phase === 'work' && cyc.ex === ex.id && cyc.i === i;
        const w = num(sset.w) || num(c.phWkg(sset, i)), r = num(sset.r) || num(c.phR(sset, i));
        const go = () => { try { const el = document.getElementById('main-' + ex.id + '-' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { quiet(e); } };
        return (<>
          <div className="h-20" aria-hidden="true" />
          <div data-dock="" className="fixed left-0 right-0 z-30 gutter pointer-events-none" style={{ bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
            <div className="dock mx-auto max-w-md pointer-events-auto glass rounded-full flex items-center gap-3 ps-5 pe-1.5 py-1.5 shadow-[0_10px_34px_var(--shadow)]" style={{ border: '1px solid ' + (working ? 'var(--border-accent)' : 'var(--border-subtle)') }}>
              <DockInfo name={c.dispName} w={w} r={r} wu={!!sset.wu} n={(sset.wu ? c.wuIdx(i) : c.wIdx(i)) + 1} of={c.sets.filter(x => !x.wu).length} working={working} onClick={go} />
              <button onClick={() => mainAction(ex, i)} aria-label={working ? i18t("Finish set") : i18t("Start set")} className={'shrink-0 h-12 rounded-full flex items-center gap-2 text-[15px] font-bold ' + (working ? 'px-5' : 'ps-4 pe-5')} style={{ ...tapStyle, ...btnPri, boxShadow: '0 6px 18px var(--glow-accent)' }}>
                {working ? <>{i18t("Done")}</> : <><Icon n="play" size={16} />{i18t("Start")}</>}
              </button>
            </div>
          </div>
        </>);
      })()}
      <h1 className="sr-only">{i18t("Workout diary")}</h1>
    </div>
  );
}

