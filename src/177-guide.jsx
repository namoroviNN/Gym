/* ---------- Пошаговая тренировка: план дня, затем один подход на экране ----------
   Для новичков: st.guide === true ставит первый запуск. Записи те же, что в полном дневнике: подходы отмечает общий toggleDone.
   st.gRun — какая тренировка сейчас открыта по шагам (цикл|неделя|день|перенос) */
const guideKey = st => [st.cycle, st.week, st.day, st.mkActive || ''].join('|');
const guideLive = st => st.guide === true && st.gRun === guideKey(st);
const isBodyEq = e => { const l = libFor(e); return !!l && l.eq === 'body'; };
/* какой подход показать: правка прошлого → выбранное упражнение → следующий в суперсете → дальше по порядку. Пропущенная разминка очередь не занимает */
function guideCell(exs, setsOf, { edit, pick, last, noWu, ssNext }) {
  if (edit) { const s = (exs.some(x => x.id === edit.id) ? setsOf(edit.id) : [])[edit.i]; if (s && !s.done) return edit; }
  const open = id => { const ss = setsOf(id), past = noWu[id] || ss.some(x => !x.wu && x.done), ok = x => !x.done && !(x.wu && past); const i = ss.findIndex(x => ok(x) && !x.was); return i >= 0 ? i : ss.findIndex(x => ok(x) && !x.wu); };
  if (pick && exs.some(x => x.id === pick) && open(pick) >= 0) return { id: pick, i: open(pick) };
  const at = last ? exs.findIndex(x => x.id === last.id) : -1;
  if (at >= 0) { const t = ssNext(exs[at], last.i); if (t && !(setsOf(t.id)[t.i].wu && noWu[t.id])) return t; }
  for (let k = 0; k < exs.length; k++) { const x = exs[(Math.max(0, at) + k) % exs.length], i = open(x.id); if (i >= 0) return { id: x.id, i }; }
  return null;
}
function GuideStep({ label, unit, value, ph, onMinus, onPlus, down, up, children }) {
  const btn = 'flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] num text-[22px] leading-none font-semibold';
  return (
    <div className="flex-1 min-w-0">
      <div className="text-[13px] t-sec text-center">{label}</div>
      <div className="mt-1.5">{children}</div>
      <div className="flex gap-2 mt-2"><button onClick={onMinus} aria-label={down} className={btn} style={tapStyle}>−</button><button onClick={onPlus} aria-label={up} className={btn} style={tapStyle}>+</button></div>
    </div>
  );
}
function GuideView({ odd, busyFor, restoreSub, st, setSt, day, wk, ci, last, setsOf, ctxOf, ssNext, sw, setField, adjust, toggleDone, notDone, finishPress, fillStart, startSkip, setStartSkip, working, action, aimRest, onSummary, pendingMk, openMk, safety }) {
  const live = guideLive(st);
  const [pick, setPick] = useState(null), [edit, setEdit] = useState(null), [noWu, setNoWu] = useState({}), [how, setHow] = useState(false), [other, setOther] = useState(false), [addW, setAddW] = useState({});
  const exs = day.exercises, key = guideKey(st);
  const run = on => { setSt(p => ({ ...p, gRun: on ? guideKey(p) : '' })); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  useEffect(() => { setPick(null); setEdit(null); setNoWu({}); setHow(false); }, [key]);
  const cell = working || guideCell(exs, setsOf, { edit, pick, last, noWu, ssNext });
  /* разминку пропустили или выбрали другое упражнение: кольцо отдыха считает паузу перед тем подходом, который на экране */
  useEffect(() => { if (live && cell && !working && !edit) aimRest(cell); }, [cell && cell.id + '|' + cell.i, !!working, !!edit, live]);
  const toPlan = () => { setPick(null); run(false); };
  useBack(toPlan, live && !!cell, 1, 'set');
  useEffect(() => { setHow(false); }, [cell && cell.id]);
  const work = id => setsOf(id).filter(x => !x.wu), full = id => { const w = work(id); return w.length > 0 && w.every(x => x.done); };
  const some = exs.some(e => setsOf(e.id).some(x => x.done));
  const linkCls = 'min-h-11 px-3 text-[14px] font-semibold t-sec';
  const toFull = () => { setSt(p => ({ ...p, guide: false, gRun: '' })); notify(RQ('Открыт полный дневник. Вернуться: «Прочее» → «Пошаговая тренировка»', 'Full diary is on. To go back: More → Step-by-step workout')); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };

  if (!live || !cell) {
    return (
      <div className="enter space-y-3" data-guide="plan" data-msgtop="">
        {safety}
        <section className={cardCls + ' p-4'}>
          <div className="text-[13px] t-sec">{ci ? RQ('Тренировка записана', 'Workout saved') : some ? RQ('Тренировка начата', 'Workout in progress') : RQ('Следующая тренировка', 'Next workout')}</div>
          <h1 className="h1 mt-0.5">{day.name}</h1>
          {exs.length > 0 && <div className="num text-[14px] t-sec mt-1">{i18p("plural.exercises", exs.length)}{' · ' + tpl(RQ('по {a}–{b} повторений', '{a}–{b} reps per set'), { a: wk.lo, b: wk.hi })}</div>}
          {!ci && cell && !day.isMk && !st.mkActive && <div className="mt-2"><TimePill st={st} setSt={setSt} busy={working ? { ex: working.id, i: working.i } : null} onStart={() => { setPick(null); run(true); }} /></div>}
          <div className="mt-3 divide-y divide-[color:var(--border-subtle)]">
            {exs.map((e, k) => { const c = ctxOf(e), w = work(e.id), dn = w.filter(x => x.done).length, ok = full(e.id), l = c.sub ? null : libFor(e); return (
              <button key={e.id} data-gx={e.id} disabled={!!ci || ok} onClick={() => { setPick(e.id); setEdit(null); run(true); }} aria-label={c.dispName + ': ' + (ok ? RQ('выполнено', 'done') : RQ('начать', 'start'))} className="w-full py-2.5 flex items-center gap-3 text-start" style={{ ...tapStyle, opacity: 1 }}>
                <span className="shrink-0 rounded-[12px] bg-[var(--bg-control)] flex items-center justify-center" style={{ width: 48, height: 48 }} aria-hidden="true">{l && POSE_OF[l.name] ? <ExPose lib={l} size={48} /> : <span className="num text-[15px] font-semibold t-sec">{k + 1}</span>}</span>
                <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold leading-snug break-words">{c.gName}</span><span className="block num text-[13px] t-sec">{dn > 0 && !ok ? tpl(RQ('{a} из {b} подходов', '{a} of {b} sets'), { a: dn, b: w.length }) : i18p("plural.sets", w.length)}</span></span>
                {ok ? <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="check" size={20} sw={2.8} /></span> : !ci && <span className="shrink-0 flex t-mut"><Icon n="right" size={16} /></span>}
              </button>); })}
          </div>
          {exs.length === 0 ? <p className="mt-3 text-[14px] t-sec leading-snug">{i18t("No exercises in this day yet. Add them in the \"Program\" tab.")}</p>
            : ci ? <button onClick={onSummary} className="mt-3 w-full h-12 rounded-[var(--radius-control)] text-[16px] font-semibold" style={{ ...tapStyle, ...btnSoft }}>{i18t("Summary")}</button>
              : cell ? <button onClick={() => { setPick(null); run(true); }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] text-[16px] font-semibold flex items-center justify-center gap-2" style={{ ...tapStyle, ...btnPri }}><Icon n="play" size={17} />{some ? RQ('Продолжить тренировку', 'Continue workout') : RQ('Начать тренировку', 'Start workout')}</button>
                : <button onClick={finishPress} className="mt-3 w-full h-12 rounded-[var(--radius-control)] text-[16px] font-semibold" style={{ ...tapStyle, ...btnPri }}>{i18t("End workout")}</button>}
          {some && !ci && cell && <button onClick={finishPress} className={linkCls + ' w-full mt-1'} style={tapStyle}>{i18t("End workout")}</button>}
        </section>
        {pendingMk.map(m => <button key={m.id} onClick={() => openMk(m)} className={cardCls + ' w-full px-4 py-3 text-start flex items-center gap-3'} style={tapStyle}><span className="flex-1 min-w-0"><span className="block text-[13px] t-sec">{i18t("Make-ups")}</span><span className="block text-[15px] font-semibold break-words">{m.title}</span></span><span className="shrink-0 flex t-mut"><Icon n="right" size={16} /></span></button>)}
        {st.program.length > 1 && <Reveal open={other}><DayTabs day={day} setSt={setSt} st={st} /></Reveal>}
        <div className="flex flex-wrap justify-center">
          {st.program.length > 1 && <button onClick={() => setOther(o => !o)} aria-expanded={other} className={linkCls} style={tapStyle}>{RQ('Другая тренировка', 'Another workout')}</button>}
          <button onClick={toFull} className={linkCls} style={tapStyle}>{RQ('Полный дневник', 'Full diary')}</button>
        </div>
      </div>
    );
  }

  const e = exs.find(x => x.id === cell.id), c = ctxOf(e), i = cell.i, s = c.sets[i], n = exs.length, k = exs.findIndex(x => x.id === e.id);
  const l = c.sub ? null : libFor(e), body = !c.sub && isBodyEq(e), kinds = c.sets.filter(x => !!x.wu === !!s.wu), pos = s.wu ? c.wuIdx(i) : c.wIdx(i);
  const ask = !c.sub && !body && !startSkip[e.id] && c.noLast && !c.sug && !c.sets.some(x => num(x.w) > 0);
  const showW = !body || addW[e.id] || c.sets.some(x => num(x.w) > 0) || num(c.phWkg(s, i)) > 0;
  const inp = 'w-full h-14 rounded-[var(--radius-control)] bg-[var(--bg-card)] text-center num font-bold';
  const busy = edit || working ? null : busyFor(e);
  const lastEx = last && exs.find(x => x.id === last.id), lastSet = lastEx && setsOf(last.id)[last.i], canFix = !edit && !working && !!(lastSet && lastSet.done);
  const small = typeof window !== 'undefined' && window.innerHeight < 620, resting = canFix && (sw.running || sw.sec > 0) && sw.sec <= REST_MAX;
  const inSt = { fontSize: 'max(var(--fld),var(--step,30px))', border: '1px solid var(--border-accent)' };
  const ask1 = odd.of(e, i, c.sets);
  /* как в полном дневнике: «Старт» включает время подхода, вторая кнопка записывает подход и включает отдых */
  const press = () => { if (!edit) action(e, i); else { if (odd.gate(e)) return; toggleDone(e, i); setEdit(null); } if (!edit && !working) return; setPick(null); try { window.scrollTo(0, 0); } catch (err) { quiet(err); } };
  return (
    <div className="space-y-3" data-guide="set" data-msgtop="">
      <div className="flex items-center gap-2">
        <button onClick={toPlan} className="shrink-0 h-10 ps-2.5 pe-3.5 rounded-full bg-[var(--bg-control)] text-[14px] font-semibold flex items-center gap-1 t-sec" style={tapStyle}><span className="flex" style={{ transform: 'rotate(180deg)' }}><Icon n="right" size={15} /></span>{RQ('План', 'Plan')}</button>
        <div className="flex-1 num text-[14px] t-sec text-end">{tpl(RQ('Упражнение {a} из {b}', 'Exercise {a} of {b}'), { a: k + 1, b: n })}</div>
      </div>
      <section key={e.id} className={cardCls + ' enter p-4'}>
        {l && !small && POSE_OF[l.name] && <div className="flex justify-center"><PoseButton lib={l} size={104} title={i18t(l.name)} about={i18t(l.d)} tip={i18t(l.t)} /></div>}
        <h1 className="text-[20px] font-bold leading-snug text-center mt-1 break-words" lang={LOC()} style={{ textWrap: 'balance', letterSpacing: '-0.01em' }}>{c.gName}</h1>
        {l && <button onClick={() => setHow(h => !h)} aria-expanded={how} className="mx-auto h-10 px-3 text-[14px] font-semibold flex items-center gap-1" style={{ ...tapStyle, color: 'var(--accent)' }}>{i18t("How to perform")}<span className="flex" style={{ transform: how ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={15} /></span></button>}
        {l && <Reveal open={how}><div className="p-3 mb-2 rounded-[var(--radius-control)] bg-[var(--bg-control)]" onClick={ev => tapClose(ev, () => setHow(false))}><p className="text-[14px] t-sec leading-snug">{i18t(l.d)}</p><p className="text-[14px] leading-snug mt-1.5"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(l.t)}</p></div></Reveal>}
        {ask ? <StartWeight key={c.grip || 'std'} now step={e.step} initial={c.grip ? 0 : impLastWork(st, c.dispName)} eq={l && l.eq} onFill={kg => fillStart(e, kg, true)} onSkip={() => setStartSkip(o => ({ ...o, [e.id]: true }))} /> : (<>
          {!edit && !st.mkActive && !c.sub && !c.sets.some(x => !x.wu && (x.done || x.was)) && <StallNote st={st} setSt={setSt} e={e} day={day} />}
          <div className="flex justify-center gap-1.5 mt-2" aria-hidden="true">{kinds.map((x, j) => <span key={j} style={{ width: 28, height: 5, borderRadius: 9, background: x.done ? 'var(--accent)' : j === pos ? 'var(--accent-mid)' : 'var(--accent-low)', transition: 'background var(--dur) var(--ease)' }} />)}</div>
          <div className="num text-[15px] font-semibold text-center mt-2" aria-live="polite">{edit ? RQ('Исправьте и сохраните', 'Correct it and save') : tpl(s.wu ? RQ('Разминка {a} из {b}', 'Warm-up {a} of {b}') : RQ('Подход {a} из {b}', 'Set {a} of {b}'), { a: pos + 1, b: kinds.length })}</div>
          <div className="flex gap-4 mt-3">
            {showW && <GuideStep label={i18t("Weight, ") + wLab()} onMinus={() => adjust(e, i, 'w', -1)} onPlus={() => adjust(e, i, 'w', 1)} down={i18t("Decrease weight by one step")} up={i18t("Increase weight by one step")}>
              <WInput id="g-w" aria-label={i18t("Weight, ") + wLab()} className={inp} style={inSt} placeholder={c.phW(s, i)} kg={s.w} onKg={v => setField(e.id, i, { w: v })} onLeave={() => odd.check(e, i, 'w')} /></GuideStep>}
            <GuideStep label={i18t("Repetitions")} onMinus={() => adjust(e, i, 'r', -1)} onPlus={() => adjust(e, i, 'r', 1)} down={i18t("Minus one rep")} up={i18t("Plus one rep")}>
              <input id="g-r" aria-label={i18t("Repetitions")} inputMode="numeric" className={inp} style={inSt} placeholder={c.phR(s, i)} value={s.r} onFocus={selAll} onBlur={() => odd.check(e, i, 'r')} onChange={ev => setField(e.id, i, { r: ev.target.value.replace(/[^0-9]/g, '').slice(0, 3) })} /></GuideStep>
          </div>
          {showW && <PlatesLine key={e.id} st={st} setSt={setSt} e={e} c={c} i={i} setField={setField} />}
          <div className={ask1 ? 'mt-3' : ''}><OddAsk q={ask1} onFix={odd.fix} onOk={odd.ok} /></div>
          {!showW && <button onClick={() => setAddW(o => ({ ...o, [e.id]: true }))} className="mx-auto mt-2 h-10 px-3 text-[14px] font-semibold flex items-center gap-1 t-sec" style={tapStyle}><Icon n="plus" size={14} />{RQ('Добавить вес', 'Add weight')}</button>}
          <button onClick={press} data-gdone={edit ? 'edit' : working ? 'done' : 'start'} className="mt-4 w-full h-14 rounded-[var(--radius-control)] text-[17px] font-bold flex items-center justify-center gap-2" style={{ ...tapStyle, ...btnPri }}>{edit || working ? <Icon n="check" size={20} sw={2.8} /> : <Icon n="play" size={18} />}{edit ? RQ('Сохранить', 'Save') : !working ? i18t("Start") : s.wu ? RQ('Разминка сделана', 'Warm-up done') : RQ('Подход сделан', 'Set done')}</button>
          {!edit && <p className={"mt-3 text-[14px] t-sec text-center leading-snug"}>{working ? RQ('Сделайте подход и нажмите кнопку', 'Do the set, then press the button') : resting ? (s.wu ? RQ('Отдохните около минуты и продолжайте', 'Rest about a minute, then go on') : RQ('Отдохните 2 минуты и делайте этот подход', 'Rest 2 minutes, then do this set')) : RQ('Нажмите «Старт» и делайте подход', 'Press Start and do the set')}</p>}
        </>)}
      </section>
      {busy && busy.open && <div className={cardCls + ' px-1 pb-1'}><BusyPanel e={e} exs={exs} open next={busy.next} onLater={() => { setPick(null); busy.later(); }} onSub={busy.sub} /></div>}
      <div className="flex flex-wrap justify-center">
        {busy && <button data-busy="1" onClick={busy.toggle} aria-expanded={busy.open} className={linkCls} style={{ ...tapStyle, color: busy.open ? 'var(--accent)' : undefined }}>{RQ('Тренажёр занят', 'Machine in use')}</button>}
        {c.sub && !c.sets.some(x => x.done) && !edit && !working && <button onClick={() => restoreSub(e)} className={linkCls} style={tapStyle}>{RQ('Вернуть: ', 'Back to: ') + e.name}</button>}
        {s.wu && !ask && !edit && !working && <button onClick={() => setNoWu(o => ({ ...o, [e.id]: true }))} className={linkCls} style={tapStyle}>{RQ('Пропустить разминку', 'Skip warm-up')}</button>}
        {edit && !ci && <button data-notdone="1" onClick={() => { notDone(e, i); setEdit(null); }} className={linkCls} style={tapStyle}>{RQ('Этот подход я не делал', 'I didn\'t do this set')}</button>}
        {canFix && <button onClick={() => { toggleDone(lastEx, last.i, { edit: true }); setEdit({ id: last.id, i: last.i }); }} className={linkCls} style={tapStyle}>{RQ('Исправить прошлый подход', 'Fix the last set')}</button>}
      </div>
    </div>
  );
}
