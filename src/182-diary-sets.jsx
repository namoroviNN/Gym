/* ---------- «Дневник»: действия с подходами ----------
   Правка веса и повторов, отметка подхода, отдых до него и следующий подход. Экран (обычный, одного упражнения, пошаговый) только вызывает их */
function useSetActions({ st, setSt, sw, cyc, last, setLast, day, wk, ci, odd, focus, setCol, setSummary, setHintTick, cardRefs, startSkip, moveSets }) {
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
  const lockMsg = () => notify(RQ('Чтобы удалить, снимите галочку', 'Untick the set to delete it'));
  /* правка сделанного подхода: меняются только эти числа. Неделя — та, что была на экране, даже если её уже переключили */
  const editDone = (id, i, patch, quietly) => {
    const k = lk(st.cycle, st.week, id);
    if (!quietly) undoable(RQ('Подход изменён', 'Set changed'));
    setSt(p => { const lg = p.logs[k]; return lg && lg.sets && lg.sets[i] ? { ...p, logs: { ...p.logs, [k]: { ...lg, sets: lg.sets.map((x, j) => (j === i ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)) } } } : p; });
  };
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
  const notDone = (exercise, i) => { const s = setsNow(exercise.id)[i]; if (!s) return; updateSets(exercise.id, arr => unmarkSets(arr, i, true, 0)); if (!laterDone(setsNow(exercise.id), i)) rewind(exercise.id, i, s.was ? s.was.t : s.t); };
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
      const live = !ci && s.d === today();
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
  /* суперсет разъединили во время перехода: это уже обычный отдых, и ведёт он к следующему подходу по порядку */
  useLayoutEffect(() => {
    const t = cyc.target;
    if (!cyc.trans || !t || cyc.phase === 'work' || !day.exercises.some(x => x.id === t.id)) return;
    const p = last || lastMark(day.exercises, setsNow, today()), run = ssRunOf(day.exercises, t.id);
    if (!p || (run && run.some(x => x.id === p.id))) return;
    const q = nextTarget(p, p.i);
    if (q) cyc.aim(q);
  });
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
  return { updateSets, setMeta, metaOf, toggleDisc, editDone, setField, ssTrans, ssNext, notDone, toggleDone, mainAction, isNow, doneSt, mainBtn, addSet, delSetAt, swipeBusy, delSet };
}
/* Всё, что нужно для показа упражнения: подходы, рекомендация, поля, текущая строка. activeId — упражнение, которое сейчас выполняют */
function setsView({ st, cyc, wk, isNow, activeId }, e) {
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
}
