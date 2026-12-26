/* ---------- «Дневник»: режим одного упражнения ---------- */
function FocusView({ st, setSt, day, focusEx, setFocus, ctxOf, adjust, setField, setAct, histOpen, toggleHist, gripOpen, toggleGrip, planOpen, setPlanOpen, metaOf, setMeta, toggleDisc, children }) {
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
        <div className="sets-f grid gap-2 mt-3 items-center text-[13px] font-medium t-sec px-1" style={{ gridTemplateColumns: SET_COLS_F }}>
          <span>№</span><span className="text-center">{i18t("Weight, ") + wLab()}</span><span className="text-center">{i18t("Reps")}</span><span className="text-center"><TermTip id="rir" className="tap h-8 w-full" label={RQ('Запас', 'RIR')} /></span><span />
        </div>
        <div className="sets-f space-y-2 mt-1">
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
      {children}
    </div>
  );
}
