/* ---------- Части «Дневника» ---------- */
/* Шапка: цикл, неделя и меню */
function CycleHeader({ closeMenu, menu, setMenu, setSt, st, wk }) {
  return (
    <div className="relative z-30">
        <button onClick={() => (menu ? closeMenu() : setMenu(true))} aria-haspopup="true" aria-expanded={menu} className="w-full h-11 rounded-[var(--radius-control)] px-2 flex items-center gap-2.5 text-start">
          <LoadBars type={wk.type} />
          <span className="min-w-0 truncate text-[16px] font-semibold">{i18t("Cycle")}{' '}{st.cycle} {' '}{i18t("· Week")}{' '}{st.week}</span>
          <span className="text-[14px] font-medium shrink-0" style={{ color: 'var(--accent)' }}>{wk.name}</span>
          <span className="ml-auto t-sec shrink-0"><Icon n="chevd" size={18} /></span>
        </button>
        {menu && (
          <>
            <button aria-label={i18t("Close menu")} className="fixed inset-0 z-20 cursor-default" onClick={closeMenu} />
            <div className="absolute left-0 right-0 top-14 z-30 rounded-[var(--radius-card)] glass ring-1 ring-[color:var(--border-subtle)] p-2 shadow-[0_20px_50px_var(--shadow)]">
              {st.maxCycle > 1 && <div className="flex items-center gap-2 p-1">
                <button aria-label={i18t("Previous cycle")} disabled={st.cycle <= 1} onClick={() => setSt(p => ({ ...p, cycle: p.cycle - 1 }))} className="w-11 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center"><Icon n="left" size={20} /></button>
                <div className="flex-1 text-center leading-tight">
                  <div className="text-[12px] font-medium t-sec">{i18t("Cycle")}</div>
                  <div className="num text-[20px] font-bold">{st.cycle}<span className="t-mut text-[14px] font-medium"> / {st.maxCycle}</span></div>
                </div>
                <button aria-label={i18t("Next cycle")} disabled={st.cycle >= st.maxCycle} onClick={() => setSt(p => ({ ...p, cycle: p.cycle + 1 }))} className="w-11 h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center"><Icon n="right" size={20} /></button>
              </div>}
              <div className="space-y-1">
                {WEEKS.map(w => {
                  const on = w.n === st.week, ses = cycleSessions(st, st.cycle).filter(x => x.w === w.n), dn = ses.filter(x => x.done).length, all = ses.length > 0 && dn === ses.length;
                  return (
                    <button key={w.n} aria-pressed={on} onClick={() => { setSt(p => ({ ...p, week: w.n })); closeMenu(); }} className="w-full min-h-[52px] py-1.5 rounded-[var(--radius-control)] px-3 flex items-center gap-3 text-start" style={{ background: on ? 'var(--accent-soft)' : 'transparent' }}>
                      <LoadBars type={w.type} />
                      <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold leading-snug break-words">{i18t("Week")}{' '}{w.n} · {w.name}</span><span className="block num text-[14px] t-sec leading-snug">{w.lo}–{w.hi} {i18t("reps")}{dn > 0 && !all ? ' · ' + tpl(RQ('сделано {a} из {b}', '{a} of {b} done'), { a: dn, b: ses.length }) : ''}</span></span>
                      {all && <span className="shrink-0 inline-flex items-center gap-1 text-[13px] font-semibold" style={{ color: 'var(--accent)' }}><Icon n="check" size={14} sw={3} />{i18t("done")}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
  );
}
/* Выбор тренировки */
function DayTabs({ day, setSt, st }) {
  return (
    <div className="seg p-1 flex gap-1">
        {(() => { const lab = daySplit(st.program.map(d => d.name)), line = st.program.length <= 3 && window.innerWidth >= 375 && st.program.every(d => d.name.length <= 12); return st.program.map((d, k) => (
          <button key={d.id} title={d.name} aria-label={d.name} aria-pressed={d.id === day.id} onClick={() => setSt(p => ({ ...p, day: d.id, mkActive: null }))} className={'flex-1 min-w-0 h-10 rounded-[var(--radius-control)] font-semibold px-1 flex flex-col items-center justify-center leading-tight ' + (d.id === day.id ? 'seg-on' : 'seg-off')}>
            {lab && !line ? <><span className="block max-w-full truncate text-[12px] font-medium t-sec">{lab.pre}</span><span className="block max-w-full truncate text-[14px]">{lab.suf[k]}</span></> : <span className="block max-w-full truncate text-[14px]">{d.name}</span>}
          </button>
        )); })()}
      </div>
  );
}
/* Подпись нижней кнопки: сверху упражнение, под ним вес и повторы крупно и всегда целиком, рядом номер подхода.
   Не хватает места — подпись подхода короче, а если и она не помещается, уходит за край строки (число важнее) */
function DockInfo({ name, w, r, wu, n, of, working, onClick }) {
  const full = wu ? i18t("Warm-up {{n}}", { n }) : tpl(RQ('{a} из {b}', '{a} of {b}'), { a: n, b: of }), nums = (w > 0 ? fW(w) + ' ' + wLab() + ' × ' : '') + (r > 0 ? fmtN(r) + (w > 0 ? '' : ' ' + i18t("reps")) : '');
  return (
    <button onClick={onClick} className="flex-1 min-w-0 text-start" style={tapStyle} aria-label={i18t("Show current set") + ': ' + [name, nums, wu ? full : i18t("Set {{n}} of {{t}}", { n, t: of })].filter(Boolean).join(', ')}>
      <span className="block text-[13px] leading-[18px] truncate" style={{ color: working ? 'var(--accent)' : 'var(--text-secondary)', fontWeight: working ? 600 : 500 }}>{name}</span>
      <span className="num flex flex-wrap items-baseline gap-x-2 overflow-hidden" style={{ height: 24, lineHeight: '24px' }}>
        {(w > 0 || r > 0) && <span data-dockw="" className="text-[18px] font-bold whitespace-nowrap" style={{ letterSpacing: '-0.01em' }}>{w > 0 && <>{fW(w)}<span className="text-[14px] font-medium t-sec"><span className="wide-only">{' ' + wLab()}</span>{r > 0 ? ' × ' : ''}</span></>}{r > 0 && fmtN(r)}{r > 0 && !(w > 0) && <span className="text-[14px] font-medium t-sec">{' ' + i18t("reps")}</span>}</span>}
        <span className="text-[13px] font-medium t-sec whitespace-nowrap">{wu ? <><span className="dock-l">{full}</span><span className="dock-s">{i18t("W") + n}</span></> : full}</span>
      </span>
    </button>
  );
}
/* Прогресс дня */
function DayProgress({ ci, done, mk, on, pctDone, setSummary, st, total, wk, time }) {
  const sk = weekStreak(st), streak = sk.n >= 2 && !(on && !ci);
  return (
    <div className="px-2 pt-1 pb-1">
        {/* слева счёт подходов, под ним серия (до тренировки) или цель недели; справа время, ниже полоса */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="num text-[15px] leading-snug"><span className="font-bold">{tpl(RQ('{a} из {b}', '{a} of {b}'), { a: done, b: total })}</span><span className="t-sec">{' ' + RQ('подходов', 'sets')}</span></div>
            {!streak && <div className="mt-0.5 text-[13px] t-sec num leading-snug">{i18t("Goal")}{' '}{wk.lo}–{wk.hi} {' '}{i18t("reps")}{(() => { const pd = st.sched && st.sched[schedKey(st.cycle, st.week, st.day)]; if (!pd || mk || isSimple(st)) return null; return ' · ' + (pd === today() ? i18t("planned for today") : i18t("planned: {{d}}", { d: shortDate(pd) })); })()}</div>}
            {streak && <div className="mt-0.5 flex items-center gap-1 text-[13px] leading-snug font-semibold" style={{ color: 'var(--accent)' }}><span className="shrink-0 flex"><Icon n="flame" size={14} /></span><span className="min-w-0">{i18t("{{n}} weeks in a row", { n: sk.n })}</span></div>}
          </div>
          {time && <div className="shrink-0">{time}</div>}
        </div>
        <div className="mt-2.5">
          <div className="h-1.5 min-w-0 rounded-full bg-[var(--border-subtle)] overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={i18t("Working sets completed")}>
            <div className="h-full rounded-full" style={{ width: pctDone + '%', background: ACCENT, transition: 'width var(--t-data) var(--ease)' }} />
          </div>
        </div>
        {ci && <button onClick={() => setSummary(true)} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={{ ...tapStyle, background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}><Icon n="check" size={15} sw={2.6} />{i18t("Summary")}</button>}
      </div>
  );
}
