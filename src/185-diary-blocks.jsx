/* ---------- «Дневник»: блоки экрана ---------- */
/* Доработки: открытая сейчас и отложенные на другой день */
function MakeupBlock({ mk, dayFull, pendingMk, setSt, openMk, removeMk }) {
  return (<>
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
  </>);
}
/* Подсказки над упражнениями: одна за раз */
function DiaryHints({ st, setSt, cyc, day, mk, on, hintI, setHintI, setHintTick }) {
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
    {hints.length > 1 && <button onClick={() => setHintI(i => i + 1)} className="tap -mt-1 self-start h-10 px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 t-sec bg-[var(--bg-control)]" style={tapStyle} aria-label={i18t("Show the next tip")}><span className="min-w-[18px] h-[18px] px-1 rounded-full text-[12px] font-bold num inline-flex items-center justify-center" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{hints.length - 1}</span>{i18p("plural.moreTips", hints.length - 1)}<Icon n="right" size={13} /></button>}
  </>);
}
/* Нижняя кнопка: текущий подход и «Старт» или «Готово» */
function StartDock({ day, cyc, activeId, ctxOf, mainAction }) {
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
}
