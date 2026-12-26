/* ---------- Карточка упражнения в «Дневнике» ---------- */
const SetsLabel = ({ children }) => <div className="flex items-center gap-2 py-0.5"><div className="h-px flex-1 bg-[var(--border-subtle)]" /><span className="text-[13px] font-medium t-sec">{children}</span><div className="h-px flex-1 bg-[var(--border-subtle)]" /></div>;
/* Упражнение, до которого ещё не дошли, одной строкой: схема, название, план или сколько уже сделано. Нажатие разворачивает */
function PlanRow({ c, lib, name, onOpen }) {
  const ws = c.sets.map((s, i) => ({ s, i })).filter(x => !x.s.wu), dn = ws.filter(x => x.s.done).length, f = ws[0];
  const w = f ? num(f.s.w) || num(c.phWkg(f.s, f.i)) : 0, r = f ? num(f.s.r) || num(c.phR(f.s, f.i)) : 0;
  const txt = dn > 0 ? tpl(RQ('Сделано {a} из {b}', '{a} of {b} done'), { a: dn, b: ws.length }) : i18p("plural.sets", ws.length) + (r > 0 ? ' × ' + fmtN(r) : '') + (w > 0 ? ', ' + fW(w) + '\u00a0' + wLab() : '');
  return <h2><button onClick={onOpen} aria-expanded={false} aria-label={i18t("Expand exercise") + ': ' + name + ', ' + txt} className="w-full flex items-center gap-3 p-3 text-start" style={{ ...tapStyle, minHeight: 72 }}>
    {lib && <span className="shrink-0 rounded-[14px] bg-[var(--bg-control)] flex items-center justify-center" style={{ width: 52, height: 52 }} aria-hidden="true"><ExPose lib={lib} size={48} /></span>}
    <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-snug break-words" lang={LOC()}>{name}</span><span className="num block text-[14px] t-sec leading-snug mt-0.5">{txt}</span></span>
    <span className="shrink-0 flex t-mut pe-1"><Icon n="chevd" size={18} /></span>
  </button></h2>;
}
function ExerciseCard({ askNow, busy, grip, gName, gripOpen, noLast, toggleGrip, addSet, allDone, applySub, cardRefs, cyc, day, delSet, dispName, dsX, canFold, e, ec, editNote, fillStart, forgetSub, histOpen, isCol, last, metaOf, moreOpen, moveX, noteOpen, planOpen, restoreSub, saveSub, setAct, setCol, setFocus, setMeta, setMoreOpen, setNoteOpen, setPlanOpen, setSt, setStartSkip, setSubOpen, setTechOpen, sets, ssEditable, ssHasNext, ssLinkHere, ssPos, ssRun, ssTrans, ssUnlinkHere, st, startSkip, sub, subOpen, sug, sw, techOpen, toggleDisc, toggleHist }) {
  useBack(() => setMoreOpen(o => ({ ...o, [e.id]: false })), !!moreOpen[e.id]);
  /* подсказка о застое нужна до первого рабочего подхода; в переносе и у законченного её нет */
  const fold = () => { setCol(c => ({ ...c, [e.id]: true })); setMoreOpen(o => ({ ...o, [e.id]: false })); glideTo(() => cardRefs.current[e.id], Math.max(84, cardRefs.current[e.id] ? cardRefs.current[e.id].getBoundingClientRect().top : 84)); };
  const canStall = !sub && ssEditable && !sets.some(x => !x.wu && (x.done || x.was));
  const bk = barKey(e, ec), [plOpen, setPlOpen] = useState(false);
  const light = !!ec.light, lone = day.exercises.length > 1 ? dsX.press(e.id) : {};
  const lb0 = sub ? null : libFor(e), pose = !!(lb0 && POSE_OF[lb0.name]), unfold = () => setCol(c => ({ ...c, [e.id]: false }));
  if (isCol) return (
    <section key={e.id} data-donerow={e.id} data-sec={day.exercises[0] && day.exercises[0].id === e.id ? 'workout' : undefined} ref={el => { cardRefs.current[e.id] = el; dsX.itemRef(e.id)(el); }} {...lone} className={cardCls + " relative overflow-hidden"} style={{ ...dsX.pressStyle, ...(allDone ? { borderColor: 'var(--border-accent)' } : {}), ...(ssRun ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : {}), ...(dsX.drag ? dsX.itemStyle(e.id) : {}) }}>
      {allDone ? <DoneRow sets={sets} sug={sub || light ? null : sug} name={gName || dispName} next={e.next} onOpen={unfold} /> : <PlanRow c={ec} lib={pose ? lb0 : null} name={gName || dispName} onOpen={unfold} />}
    </section>
  );
  return (
    <section key={e.id} onClick={canFold ? ev => tapClose(ev, fold) : undefined} data-sec={day.exercises[0] && day.exercises[0].id === e.id ? 'workout' : undefined} ref={el => { cardRefs.current[e.id] = el; dsX.itemRef(e.id)(el); }} {...lone} className={cardCls + " p-4 relative"} style={{ ...dsX.pressStyle, ...(allDone ? { borderColor: 'var(--border-accent)', backgroundImage: 'linear-gradient(180deg, var(--accent-soft), transparent 140px)' } : {}), ...(ssRun ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : {}), transition: 'border-color var(--dur) var(--ease)', ...(dsX.drag ? dsX.itemStyle(e.id) : {}) }}>
            {/* слева схема (нажатие — техника), справа «⋯»; у готового и у раскрытого наперёд упражнения рядом кнопка «свернуть» */}
            <div className="flex items-center gap-3">
              {pose && <button onClick={() => setTechOpen(o => ({ ...o, [e.id]: !o[e.id] }))} aria-expanded={!!techOpen[e.id]} aria-label={i18t("How to perform") + ': ' + dispName} className="shrink-0 rounded-[18px] flex items-center justify-center" style={{ ...tapStyle, width: 72, height: 72, background: 'radial-gradient(circle at 50% 35%, var(--accent-soft), var(--bg-control))' }}><ExPose lib={lb0} size={66} /></button>}
              <div className="flex-1 min-w-0">
                <h2 className="text-[18px] font-semibold leading-snug"><button role="button" aria-expanded={!!histOpen[e.id]} aria-label={i18t("Exercise history: ") + dispName} onClick={() => toggleHist(e.id)} className="w-full" style={{ ...histBtnStyle, textAlign: 'start' }}><span className="block min-w-0" lang={LOC()} style={{ display: '-webkit-box', WebkitLineClamp: String(dispName).length > 26 ? 4 : 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'break-word', hyphens: /^de/.test(LOC()) ? 'auto' : 'manual', textWrap: 'balance', fontSize: String(dispName).length > 26 ? 16 : undefined }}>{String(dispName).replace(/из-за/g, 'из-\u2060за')}</span></button></h2>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 self-start">
              {canFold && <button aria-label={i18t("Collapse exercise")} aria-expanded={true} onClick={fold} className="shrink-0 w-10 h-10 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><span style={{ display: 'flex', transform: 'rotate(180deg)' }}><Icon n="chevd" size={18} /></span></button>}
              <button aria-label={i18t("Exercise options")} aria-haspopup="menu" aria-expanded={!!moreOpen[e.id]} onClick={() => setMoreOpen(o => ({ ...o, [e.id]: !o[e.id] }))} className="shrink-0 w-10 h-10 rounded-full t-sec flex items-center justify-center" style={{ background: moreOpen[e.id] ? 'var(--accent-soft)' : 'var(--bg-control)', color: moreOpen[e.id] ? 'var(--accent)' : undefined, touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="dots" size={19} sw={2.6} /></button>
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              {allDone && <span className="pop h-7 flex items-center gap-1.5 text-[13px] font-bold ps-1 pe-3 rounded-full" role="status" style={{ background: 'var(--accent)', color: 'var(--on-accent)', boxShadow: '0 4px 14px var(--glow-accent)' }}><span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,.18)' }}><Icon n="check" size={12} sw={3.2} /></span>{i18t("Completed")}</span>}
              {<button data-hist="1" onClick={() => toggleHist(e.id)} aria-hidden="true" tabIndex={-1} className="tap h-10 flex items-center gap-1.5 text-[13px] font-semibold px-3 rounded-full t-sec" style={{ ...tapStyle, background: histOpen[e.id] ? 'var(--accent-soft)' : 'var(--bg-control)', color: histOpen[e.id] ? 'var(--accent)' : undefined }}><Icon n="history" size={13} />{i18t("History")}</button>}
              {!sub && <GripPill st={st} e={e} open={!!gripOpen[e.id]} onToggle={() => toggleGrip(e.id)} />}
              {sug && <PlanChip st={st} sug={sug} light={light} open={!!planOpen[e.id]} onToggle={() => setPlanOpen(o => ({ ...o, [e.id]: !o[e.id] }))} />}
            </div>
            {sug && <PlanInfo e={e} sug={sug} light={light} open={!!planOpen[e.id]} onClose={() => setPlanOpen(o => ({ ...o, [e.id]: false }))} />}
            {busy && <BusyPanel e={e} exs={day.exercises} open={busy.open} next={busy.next} onLater={busy.later} onSub={busy.sub} />}
            <HistPanel items={histOpen[e.id] !== undefined ? exHistory(st, e, dispName, !!sub, grip) : []} open={!!histOpen[e.id]} onClose={() => toggleHist(e.id)} name={gName} extra={histOpen[e.id] ? <GoalSlot st={st} setSt={setSt} name={gName} /> : null} />
            {!sub && <GripPanel st={st} setSt={setSt} e={e} open={!!gripOpen[e.id]} onClose={() => toggleGrip(e.id)} />}
            {bk && <PlatesPanel st={st} setSt={setSt} k={bk} e={e} c={ec} setField={setAct.setField} open={plOpen} onClose={() => setPlOpen(false)} />}
            <GoalLine st={st} name={gName} />
            <Reveal open={!!(techOpen[e.id] && libFor(e))}>{libFor(e) && (() => { const lb = libFor(e); return (
              <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex gap-3">
                {POSE_OF[lb.name] && <div className="shrink-0 rounded-[12px] bg-[var(--bg-card)] p-1 self-start"><ExPose lib={lb} size={96} label={i18t("Diagram: {{n}}", { n: i18t(lb.name) })} /></div>}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2"><div className="text-[14px] font-semibold">{i18t("How to perform")}</div><button aria-label={i18t("Close")} onClick={() => setTechOpen(o => ({ ...o, [e.id]: false }))} className="tap shrink-0 -mt-2 -me-2 w-10 h-10 rounded-full flex items-center justify-center t-sec" style={tapStyle}><Icon n="x" size={15} /></button></div>
                  <p className="text-[14px] t-sec leading-snug mt-1">{i18t(lb.d)}</p>
                  <p className="text-[13px] leading-snug mt-1.5"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(lb.t)}</p>
                </div>
              </div>
            ); })()}</Reveal>
            <Reveal open={!!moreOpen[e.id]}>{(
              <div role="menu" aria-label={i18t("Exercise options")} onKeyDown={ev => { if (ev.key === 'Escape') setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="mt-3 overflow-hidden rounded-[var(--radius-control)] bg-[var(--bg-control)] divide-y divide-[color:var(--border-subtle)]">
                {libFor(e) && <button role="menuitem" onClick={() => { setTechOpen(o => ({ ...o, [e.id]: !o[e.id] })); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="eye" size={18} /></span>{i18t("How to perform")}</button>}
                {busy && <button role="menuitem" onClick={() => { busy.toggle(); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={tapStyle}><span className="flex t-sec"><Icon n="hourglass" size={18} /></span>{RQ('Тренажёр занят', 'Machine is taken')}</button>}
                {bk && <button role="menuitem" onClick={() => { setPlOpen(true); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={tapStyle}><span className="flex t-sec"><Icon n="dumbbell" size={18} /></span>{RQ('Блины на гриф', 'Plates on the bar')}</button>}
                <button role="menuitem" onClick={() => { setFocus(e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="expand" size={18} /></span>{i18t("Single-exercise mode")}</button>
                {!sub && <button role="menuitem" onClick={() => { setSubOpen(o => o === e.id ? null : e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="swap" size={18} /></span>{i18t("Swap for today")}</button>}
                {!isSimple(st) && ssEditable && !ssRun && ssHasNext && <button role="menuitem" onClick={() => { ssLinkHere(e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="link" size={18} /></span>{i18t("Superset with next")}</button>}
                {!(e.note || noteOpen[e.id]) && <button role="menuitem" onClick={() => { setNoteOpen(o => ({ ...o, [e.id]: true })); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="plus" size={18} sw={2.4} /></span>{i18t("Note / machine setup")}</button>}
                {day.exercises.length > 1 && <MoveBtns ids={day.exercises.map(x => x.id)} id={e.id} onMove={dir => { moveX(e.id, dir); setMoreOpen(o => ({ ...o, [e.id]: false })); }} />}
                {!isSimple(st) && !metaOf(e.id).on && <button role="menuitem" onClick={() => { toggleDisc(e.id); setMoreOpen(o => ({ ...o, [e.id]: false })); }} className="w-full h-12 px-4 text-start text-[15px] font-medium flex items-center gap-3 t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span className="flex t-sec"><Icon n="warn" size={18} /></span>{i18t("Discomfort")}</button>}
              </div>
            )}</Reveal>
            {e.next && <div className="mt-2 text-[14px] t-sec text-center leading-snug">{RQ('Уже начато. Со следующей тренировки: ', 'Already started. From the next workout: ') + e.next}</div>}
            {(sub || ssRun) && <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
              {sub ? (
                <>
                  <span className="text-[13px] font-semibold px-2.5 py-1 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i18t("Swapped for today")}</span>
                  <button onClick={() => restoreSub(e)} className="tap h-10 px-3 rounded-full text-[13px] font-semibold bg-[var(--bg-control)] t-sec min-w-0 max-w-full truncate">{i18t("Restore original:")}{' '}{e.name}</button>
                  {ssEditable && !normSubs(e.subs).some(s => s.name.toLowerCase() === String(sub.name).toLowerCase()) && <button onClick={() => saveSub(e, sub.name, sub.mus)} className="tap h-10 px-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="plus" size={13} />{i18t("Remember this swap")}</button>}
                </>
              ) : null}
              {ssEditable && (ssRun
                ? <button onClick={() => ssUnlinkHere(e.id)} aria-label={i18t("Remove from superset")} className="tap num h-10 px-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="link" size={13} />{i18t("Superset") + ' ' + (ssPos + 1) + '/' + ssRun.length}<Icon n="x" size={12} /></button>
                : null)}
              {!ssEditable && ssRun && <span className="num h-8 px-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="link" size={13} />{i18t("Superset") + ' ' + (ssPos + 1) + '/' + ssRun.length}</span>}
            </div>}
            {subOpen === e.id && !sub && <SubPanel ex={e} onPick={(n, m) => applySub(e, n, m)} onClose={() => setSubOpen(null)} onSave={ssEditable ? (n, m) => saveSub(e, n, m, true) : undefined} onForget={ssEditable ? n => forgetSub(e, n) : undefined} />}
            {(e.note || noteOpen[e.id] || metaOf(e.id).on) && <div className="mt-1.5 flex items-center gap-2">
            {(e.note || noteOpen[e.id]) ? (
              <input enterKeyHint="done" autoFocus={!e.note} aria-label={i18t("Machine setup note")} id={`note-${e.id}`} className="flex-1 min-w-0 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 t-pri border border-transparent focus:border-[color:var(--border-subtle)]" placeholder={i18t("Add a setup note…")} value={e.note || ''} onChange={ev => editNote(e.id, ev.target.value)} onBlur={() => { if (!e.note) setNoteOpen(o => ({ ...o, [e.id]: false })); }} />
            ) : null}
            <span className="flex-1" style={{ display: (e.note || noteOpen[e.id]) ? 'none' : 'block' }} />
            {metaOf(e.id).on && <DiscChip on onToggle={() => toggleDisc(e.id)} />}
            </div>}
            {metaOf(e.id).on && <DiscField id={`disc-${e.id}`} autoFocus={!metaOf(e.id).text} text={metaOf(e.id).text} onText={t => setMeta(e.id, { sessionNote: t })} />}
            {!sug && !sub && !startSkip[e.id] && !sets.some(x => num(x.w) > 0) && noLast && <div data-sw={e.id}><StartWeight key={grip || 'std'} now={askNow} step={e.step} initial={grip ? 0 : impLastWork(st, dispName)} eq={(libFor(e) || {}).eq} onFill={kg => fillStart(e, kg)} onSkip={() => setStartSkip(o => ({ ...o, [e.id]: true }))} /></div>}
            {canStall && <StallNote st={st} setSt={setSt} e={e} day={day} />}
            <div className="sets grid gap-2 mt-2 items-center text-[13px] font-medium t-sec px-1" style={{ gridTemplateColumns: SET_COLS }}>
              <span>№</span><span className="text-center">{i18t("Weight, ") + wLab()}</span><span className="text-center">{i18t("Reps")}</span><span className="text-center"><TermTip id="rir" className="tap h-8 w-full" label={RQ('Запас', 'RIR')} /></span><span />
            </div>
            <div className="sets space-y-2 mt-1">
              {sets.map((s, i) => (
                <React.Fragment key={i}>
                  {s.wu && i === 0 && <SetsLabel>{RQ('Разминка', 'Warm-up')}</SetsLabel>}
                  {!s.wu && i > 0 && sets[i - 1].wu && <SetsLabel>{i18t("Working sets")}</SetsLabel>}
                  {i === 0 && (s.done ? s.rest : s.was && s.was.rest) > 0 && <RestChip sec={s.done ? s.rest : s.was.rest} label={i18t("Rest before exercise")} />}
                  <SetLine e={e} c={ec} s={s} i={i} {...setAct} />
                  {(() => {
                    const nxt = sets[i + 1];
                    const nr = !nxt ? 0 : nxt.done ? nxt.rest : nxt.was ? nxt.was.rest : 0, sd = s.done || s.was, nd = nxt && (nxt.done || nxt.was);
                    if (nr > 0) return <RestChip sec={nr} />;
                    if (last && last.id === e.id && last.i === i && sd && cyc.phase === 'work' && cyc.restSoFar > 0 && !nd) return <RestChip sec={cyc.restSoFar} label={cyc.ex && ssTrans(cyc.ex, cyc.i) ? i18t("Switch") : i < sets.length - 1 ? i18t("Rest") : i18t("Rest until next")} />;
                    if (last && last.id === e.id && last.i === i && sd && cyc.phase !== 'work' && (sw.sec > 0 || sw.running) && !nd) return <RestLive sw={sw} label={cyc.trans ? i18t("Switch") : i < sets.length - 1 ? i18t("Rest") : i18t("Rest until next")} />;
                    return null;
                  })()}
                </React.Fragment>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => addSet(e.id)} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[15px] font-semibold flex items-center justify-center gap-1.5"><Icon n="plus" size={17} />{i18t("Set")}</button>
              <button onClick={() => delSet(e.id)} disabled={sets.filter(x => !x.wu).length <= 1} aria-label={i18t("Remove last working set")} className="h-11 w-14 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center"><Icon n="minus" size={18} /></button>
            </div>
          </section>
  );
}
