function PlanSummary({ st, onOpen }) {
  const ses = cycleSessions(st, st.cycle);
  const planned = ses.filter(x => x.date).length;
  const warn = planHints(st, st.cycle).filter(h => h.lvl === 'warn').length;
  return (
    <section className={cardCls + ' tl'} data-w="half">
      <h2 className="h-full"><button onClick={onOpen} className={TILE_BTN} style={tapStyle}>
        <TileFace icon="cal" title={i18t("Cycle plan")} sub={planned ? tpl(RQ('С датой: {n} из {t}', 'Dated: {n} of {t}'), { n: planned, t: ses.length }) + (warn > 0 ? ' · ' + i18t("{{n}} tips", { n: warn }) : '') : RQ('Без дат', 'No dates')} />
      </button></h2>
    </section>
  );
}
/* Выбор тренировки для даты в «Плане цикла»: нажали на день — выбрали тренировку */
function PlanDaySheet({ date, ses, here, past, canOpen, onOpen, onSet, onClear, onClose }) {
  useDialogFocus(onClose);
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const onDay = here || [];
  const open = past ? [] : ses.filter(x => !x.done && !onDay.some(y => y.key === x.key));
  return (
    <div className="veil fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.55)' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={longDate(date)} className="enter w-full max-w-md flex flex-col" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card) var(--radius-card) 0 0', maxHeight: '86vh', padding: '10px 16px calc(16px + env(safe-area-inset-bottom, 0px))' }} onClick={e => e.stopPropagation()}>
        <div className="shrink-0 mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: 'var(--border-subtle)' }} aria-hidden="true" />
        <div className="shrink-0 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[20px] font-semibold leading-tight" style={{ letterSpacing: '-0.01em' }}>{longDate(date)}</h2>
            <div className="text-[13px] t-sec mt-0.5">{onDay.length ? (past ? RQ('Тренировки этого дня', 'Workouts on this day') : RQ('Откройте тренировку или поставьте другую', 'Open a workout or add another one')) : RQ('Выберите тренировку на этот день', 'Pick a workout for this day')}</div>
          </div>
          <button aria-label={i18t("Close")} onClick={onClose} className="shrink-0 h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={18} /></button>
        </div>
        <div className="mt-3 overflow-y-auto -mx-1 px-1 space-y-3">
          {onDay.length > 0 && (
            <div>
              <div className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 mb-1.5">{RQ('На этот день', 'On this day')}</div>
              <div className="space-y-1.5">
                {onDay.map(x => (
                  <div key={x.key} className="min-h-14 ps-3 pe-2 py-2 rounded-[var(--radius-control)] flex items-center gap-2.5" style={{ background: 'var(--accent-soft)', boxShadow: 'inset 0 0 0 1.5px var(--border-accent)' }}>
                    <span className="shrink-0 w-8 h-6 rounded-[6px] text-[12px] font-bold num flex items-center justify-center" style={x.mk ? mkTagSt(!!x.done) : x.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--bg-card)', color: 'var(--accent)' }}>{sesTag(x)}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] font-semibold leading-snug break-words">{x.name}</span>
                      <span className="block text-[14px] t-sec leading-snug">{x.mk ? x.items + ' · ' : ''}{x.done ? RQ('выполнена', 'done') : x.started ? RQ('начата', 'started') : RQ('запланирована', 'planned')}</span>
                    </span>
                    {!x.mk && !x.done && !x.started && !past && <button aria-label={RQ('Убрать с этой даты', 'Remove from this date') + ': ' + x.name} onClick={() => onClear(x)} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center t-sec" style={{ ...tapStyle, background: 'var(--bg-card)' }}><Icon n="x" size={15} /></button>}
                    {canOpen && <button onClick={() => onOpen(x)} className="shrink-0 h-9 px-3.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={btnPri}>{RQ('Открыть', 'Open')}<Icon n="right" size={14} /></button>}
                  </div>
                ))}
              </div>
              {!canOpen && <p className="text-[13px] t-mut mt-1.5 px-1">{RQ('Открыть в дневнике можно тренировки текущего цикла.', 'Only workouts of the current cycle can be opened in the diary.')}</p>}
            </div>
          )}
          {!past && open.length > 0 && onDay.length > 0 && <div className="text-[13px] font-semibold px-1 pt-1">{RQ('Поставить другую тренировку', 'Add another workout')}</div>}
          {!past && !open.length && !onDay.length && <p className="text-[14px] t-sec py-4 text-center">{RQ('Все тренировки этого цикла уже выполнены.', 'All workouts of this cycle are done.')}</p>}
          {weekNums().map(w => { const list = open.filter(x => x.w === w); if (!list.length) return null; return (
            <div key={w}>
              <div className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 mb-1.5">{i18t("Week {{w}}", { w })} · {WEEKS[w - 1].name}</div>
              <div className="space-y-1.5">
                {list.map(x => { const here = x.planned === date; return (
                  <button key={x.key} onClick={() => here ? onClear(x) : onSet(x)} aria-pressed={here} className="w-full min-h-12 px-3 py-2 rounded-[var(--radius-control)] flex items-center gap-2.5 text-start" style={{ ...tapStyle, background: here ? 'var(--accent-soft)' : 'var(--bg-control)', boxShadow: here ? 'inset 0 0 0 1.5px var(--border-accent)' : 'none', transition: 'background var(--dur) var(--ease), box-shadow var(--dur) var(--ease)' }}>
                    <span className="shrink-0 w-8 h-6 rounded-[6px] text-[12px] font-bold num flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{weekShort(x.w)}{x.idx}</span>
                    <span className="flex-1 min-w-0 text-[15px] font-medium leading-snug break-words">{x.name}</span>
                    <span className="shrink-0 text-[13px] num" style={{ color: here ? 'var(--accent)' : 'var(--text-muted)' }}>{here ? RQ('убрать', 'remove') : x.planned ? shortDate(x.planned) : i18t("no date")}</span>
                  </button>
                ); })}
              </div>
            </div>
          ); })}
        </div>
      </div>
    </div>
  );
}

function PlannerView({ st, setSt, onBack }) {
  const [c, setC] = useState(st.cycle);
  const [pick, setPick] = useState(null);
  const [off, setOff] = useState(0);
  const [dl, setDl] = useState(null);
  const [msg, setMsg] = useState('');
  const [wOpen, setWOpen] = useState({});
  const [qOpen, setQOpen] = useState(false);
  const [hOpen, setHOpen] = useState({});
  useEffect(() => { let o = false; try { getDownloads().then(d => { if (!o) setDl(d || null); }).catch(() => {}); } catch (e) { quiet(e); } return () => { o = true; }; }, []);
  const ses = cycleSessions(st, c), mks = cycleMakeups(st, c), items = ses.concat(mks);
  const hints = planHints(st, c);
  const T = today();
  const setDate = (key, d) => setSt(p => { if (key.indexOf('mk:') === 0) return d ? { ...p, makeups: (p.makeups || []).map(m => 'mk:' + m.id === key ? { ...m, date: d } : m) } : p; const sc = { ...(p.sched || {}) }; if (d) sc[key] = d; else delete sc[key]; return { ...p, sched: sc }; });
  const base0 = mondayOf(planStart(st, c, 1)), tMon = mondayOf(T);
  /* прошлый цикл — только просмотр, календарь открывается с его первой недели */
  const ro = c < st.cycle;
  const start = addDays(ro ? base0 : (dayDiff(base0, tMon) > 14 ? addDays(tMon, -7) : base0), off * 7);
  const weeks = [0, 1, 2, 3].map(i => addDays(start, i * 7));
  const byDate = {};
  items.forEach(x => { if (x.date) (byDate[x.date] = byDate[x.date] || []).push(x); });
  const fillPattern = offs => { undoable(i18t("Plan filled")); setSt(p => {
    const sc = { ...(p.sched || {}) };
    const all = cycleSessions(p, c);
    const busy = new Set(all.filter(x => x.started).map(x => x.date));
    let d = today();
    all.filter(x => !x.started).forEach(x => {
      let guard = 0;
      while (guard++ < 400 && (offs.indexOf(weekdayIdx(d)) < 0 || busy.has(d))) d = addDays(d, 1);
      sc[x.key] = d; busy.add(d); d = addDays(d, 1);
    });
    return { ...p, sched: sc };
  }); };
  const clearAll = () => { undoable(i18t("Plan cleared")); setSt(p => { const sc = { ...(p.sched || {}) }; Object.keys(sc).forEach(k => { if (k.indexOf(c + '|') === 0) delete sc[k]; }); return { ...p, sched: sc }; }); };
  const exportIcs = async () => {
    const text = buildPlanIcs(st, c);
    if (!/BEGIN:VEVENT/.test(text)) { setMsg(i18t("Put at least one upcoming workout on a date first")); return; }
    const name = 'training-plan-cycle-' + c + '.ics';
    if (dl) { try { await dl.save({ filename: name, data: text }); setMsg(i18t("Calendar file saved. Open it to add the workouts to your calendar.")); return; } catch (e) { if (e && e.code === 'declined') { setMsg(i18t("Save cancelled")); return; } } }
    try { const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); setMsg(i18t("Calendar file saved. Open it to add the workouts to your calendar.")); } catch (e) { setMsg(i18t("Couldn't save the file here")); }
  };
  const tapDay = d => {
    if (!pick) return;
    const s0 = items.find(x => x.key === pick);
    if (s0 && s0.done) return;
    if (s0) undoable(tpl(RQ('{n} → {d}', '{n} → {d}'), { n: sesTag(s0) + ' ' + s0.name, d: shortDate(d) }));
    setDate(pick, d); setPick(null);
  };
  const pickSes = pick ? items.find(x => x.key === pick) : null;
  useBack(() => setPick(null), !!pickSes);
  /* Нажатие на день без выбранной тренировки открывает выбор тренировок */
  const [daySheet, setDaySheet] = useState(null);
  /* Удержание тренировки (в списке недели или метки в календаре) и перенос пальцем на дату */
  const [ghost, setGhost] = useState(null);
  const [hover, setHover] = useState(null);
  const lpd = useRef(null);
  const dateAt = (x, y) => { try { const el = document.elementFromPoint(x, y); const c = el && el.closest ? el.closest('[data-date]') : null; const d = c ? c.getAttribute('data-date') : null; return d && d >= T ? d : null; } catch (e) { return null; } };
  const lpdStop = () => { const L = lpd.current; if (!L) return; clearTimeout(L.t); cancelAnimationFrame(L.raf); window.removeEventListener('pointermove', L.mv, true); window.removeEventListener('pointerup', L.up, true); window.removeEventListener('pointercancel', L.up, true); window.removeEventListener('touchmove', L.tm, { capture: true, passive: false }); lpd.current = null; };
  useEffect(() => () => lpdStop(), []);
  const holdSes = x => (x.done || ro) ? {} : {
    onPointerDown: ev => {
      if (ev.button > 0 || lpd.current) return;
      const L = { x: ev.clientX, y: ev.clientY, on: false, hv: null };
      const label = sesTag(x) + ' · ' + x.name;
      L.mv = e => {
        if (!L.on) { if (Math.abs(e.clientX - L.x) > 8 || Math.abs(e.clientY - L.y) > 8) lpdStop(); return; }
        L.x = e.clientX; L.y = e.clientY; L.hv = dateAt(L.x, L.y);
        setGhost({ key: x.key, label, x: L.x, y: L.y }); setHover(L.hv);
      };
      L.up = () => {
        const was = L.on, hv = L.hv; lpdStop(); setGhost(null); setHover(null);
        if (!was) return;
        if (hv && hv !== x.planned) { undoable(tpl(RQ('{n} → {d}', '{n} → {d}'), { n: sesTag(x) + ' ' + x.name, d: shortDate(hv) })); setDate(x.key, hv); try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { quiet(e); } }
        setPick(null);
        const kill = e => { e.stopPropagation(); e.preventDefault(); };
        window.addEventListener('click', kill, true); setTimeout(() => window.removeEventListener('click', kill, true), 400);
      };
      L.tm = e => { if (L.on && e.cancelable) e.preventDefault(); };
      L.t = setTimeout(() => {
        L.on = true; try { if (navigator.vibrate) navigator.vibrate(8); if (window.getSelection) window.getSelection().removeAllRanges(); } catch (e) { quiet(e); }
        setGhost({ key: x.key, label, x: L.x, y: L.y });
        const y0 = L.y; const tick = () => { if (!lpd.current || !L.on) return; if (Math.abs(L.y - y0) > 12) L.moved = true; if (L.moved && L.y < 90 && L.y < y0) window.scrollBy(0, -12); else if (L.moved && L.y > window.innerHeight - 150 && L.y > y0) window.scrollBy(0, 12); const hv = dateAt(L.x, L.y); if (hv !== L.hv) { L.hv = hv; setHover(hv); } L.raf = requestAnimationFrame(tick); };
        L.raf = requestAnimationFrame(tick);
      }, 420);
      lpd.current = L;
      window.addEventListener('pointermove', L.mv, true); window.addEventListener('pointerup', L.up, true); window.addEventListener('pointercancel', L.up, true); window.addEventListener('touchmove', L.tm, { capture: true, passive: false });
    },
    onContextMenu: ev => { if (lpd.current) ev.preventDefault(); },
    style: { WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' },
  };
  return (
    <div className="space-y-3">
      <BackLink onClick={onBack} label={i18t("Program")} />
      <h1 className="h1">{i18t("Cycle plan")}</h1>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Cycle")}>
        {[st.cycle - 1, st.cycle, st.cycle + 1].filter(k => k >= 1).map(k => <button key={k} role="radio" aria-checked={c === k} onClick={() => { setC(k); setPick(null); setOff(0); }} className={'flex-1 min-w-0 h-10 px-2 rounded-[var(--radius-control)] text-[14px] font-semibold num whitespace-nowrap flex flex-col items-center justify-center leading-tight ' + (c === k ? 'seg-on' : 't-sec')} style={tapStyle}><span>{i18t("Cycle {{c}}", { c: k })}</span><span className="text-[12px] font-medium opacity-80">{k < st.cycle ? RQ('прошлый', 'previous') : k === st.cycle ? RQ('текущий', 'current') : RQ('следующий', 'next')}</span></button>)}
      </div>
      {ro && <p className="text-[13px] leading-snug px-3 py-2.5 rounded-[var(--radius-control)]" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{tpl(RQ('Цикл {c} уже завершён: здесь можно посмотреть, когда были тренировки. Менять даты можно в текущем цикле.', 'Cycle {c} is finished: here you can see when the workouts took place. Dates can be changed in the current cycle.'), { c })}</p>}
      {c > (st.maxCycle || 1) && cycleState(st).started && (
        <section className={cardCls + " p-4"}>
          <h2 className="text-[15px] font-semibold">{RQ('Начнётся сам', 'Starts by itself')}</h2>
          <p className="text-[14px] t-sec leading-snug mt-0.5">{tpl(RQ('Цикл {c} включится после последней тренировки текущего. Был перерыв и хотите начать заново — перейдите сейчас.', 'Cycle {c} starts after the last workout of the current one. If you had a break and want to start over, switch now.'), { c })}</p>
          <button onClick={() => { undoable(tpl(RQ('Начат цикл {c}', 'Cycle {c} started'), { c })); setSt(p => ({ ...p, cycle: c, maxCycle: Math.max(p.maxCycle || 1, c), week: 1, day: p.program[0].id, mkActive: null })); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{tpl(RQ('Начать цикл {c} сейчас', 'Start cycle {c} now'), { c })}</button>
        </section>
      )}
      {!ro && <p className="text-[14px] t-sec leading-snug">{RQ('Даты необязательны. Нажмите на день, чтобы выбрать тренировку, или удерживайте тренировку в неделе и перетащите её на нужную дату. Менять можно в любой момент.', 'Dates are optional. Tap a day to pick a workout, or press and hold a workout in a week and drag it onto a date. Change it any time.')}</p>}

      <section className={cardCls + " p-3"}>
        <div className="flex items-center justify-between mb-2">
          <button onClick={() => setOff(o => o - 1)} aria-label={i18t("Previous week")} className="w-9 h-9 rounded-full bg-[var(--bg-control)] flex items-center justify-center t-sec" style={tapStyle}><Icon n="left" size={16} /></button>
          <div className="text-[14px] font-semibold num">{shortDate(weeks[0])} – {shortDate(addDays(weeks[3], 6))}</div>
          <button onClick={() => setOff(o => o + 1)} aria-label={i18t("Next week")} className="w-9 h-9 rounded-full bg-[var(--bg-control)] flex items-center justify-center t-sec" style={tapStyle}><Icon n="right" size={16} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-1">{[0, 1, 2, 3, 4, 5, 6].map(i => <div key={i} className="text-center text-[11px] t-mut">{weekdayShort(i)}</div>)}</div>
        {weeks.map(ws => (
          <div key={ws} className="grid grid-cols-7 gap-1 mb-1">
            {[0, 1, 2, 3, 4, 5, 6].map(i => {
              const d = addDays(ws, i), list = byDate[d] || [], isT = d === T, past = d < T;
              const canDrop = (!!pick || !!ghost) && !past, hv = hover === d;
              return (
                <button key={d} data-date={d} {...(() => { const mv = list.filter(x => !x.done); if (!mv.length || past || ro) return {}; return { onPointerDown: ev => { let x = mv[0]; try { const els = ev.currentTarget.querySelectorAll('[data-skey]'); els.forEach(el => { const r = el.getBoundingClientRect(); if (ev.clientY >= r.top - 2 && ev.clientY <= r.bottom + 2) { const f = mv.find(m => m.key === el.getAttribute('data-skey')); if (f) x = f; } }); } catch (e) { quiet(e); } holdSes(x).onPointerDown(ev); }, onContextMenu: ev => { if (lpd.current) ev.preventDefault(); } }; })()} onClick={() => { if (pick) { if (!past) tapDay(d); } else if (!past || list.length) setDaySheet(d); }} disabled={ro || (past && !list.length)} aria-label={shortDate(d) + (list.length ? ': ' + list.map(x => x.name).join(', ') : '')} className="relative rounded-[10px] min-h-[52px] p-1 flex flex-col items-center gap-0.5" style={{ ...tapStyle, background: hv ? 'var(--accent)' : canDrop ? 'var(--accent-soft)' : 'var(--bg-control)', opacity: past && !list.length ? 0.45 : 1, outline: isT ? '2px solid var(--accent)' : 'none', outlineOffset: -2, WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none', scale: hv ? '1.06' : '1', zIndex: hv ? 2 : undefined, transition: 'background var(--dur) var(--ease), scale var(--t-press) var(--ease)' }}>
                  <span className="text-[13px] num" style={{ color: hv ? 'var(--on-accent)' : 'var(--text-secondary)' }}>{Number(d.slice(8))}</span>
                  {list.slice(0, 2).map(x => <span key={x.key} data-skey={x.key} className="w-full rounded-[6px] text-[11px] font-bold num leading-[16px] text-center" style={{ ...(x.mk ? mkTagSt(!!x.done) : x.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }), opacity: ghost && ghost.key === x.key ? 0.35 : 1, transition: 'opacity var(--dur) var(--ease)' }}>{sesTag(x)}</span>)}
                  {list.length > 2 && <span className="text-[12px] t-sec">+{list.length - 2}</span>}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] t-sec mt-2"><span>{Array.from(new Set(weekNums().map(w => weekShort(w) + ' — ' + WEEKS[w - 1].name.toLowerCase()))).join(', ')}{RQ('; цифра — номер тренировки', '; number — workout')}</span><span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent)' }} />{i18t("done")}</span>{mks.length > 0 && <span className="inline-flex items-center gap-1"><span className="px-1 rounded-[4px] font-bold leading-[14px]" style={mkTagSt(false)}>{RQ('Д', 'U')}</span>{RQ('доработка: перенесённые упражнения', 'make-up: moved exercises')}</span>}</div>
      </section>

      {ghost && <div className="pop fixed z-[60] pointer-events-none rounded-full px-3.5 h-9 flex items-center gap-1.5 text-[13px] font-semibold num" style={{ left: Math.max(8, Math.min(ghost.x - 80, (typeof window !== 'undefined' ? window.innerWidth : 400) - 168)), top: ghost.y - 54, maxWidth: 160, background: 'var(--accent)', color: 'var(--on-accent)', boxShadow: '0 12px 30px var(--shadow)' }}><Icon n="cal" size={14} /><span className="truncate">{ghost.label}</span></div>}
      {daySheet && <PlanDaySheet date={daySheet} ses={ses} here={byDate[daySheet] || []} past={daySheet < T} canOpen={c === st.cycle} onOpen={x => { setDaySheet(null); setSt(p => ({ ...p, week: x.w, day: x.d, mkActive: x.mk && !x.done ? x.mk : null })); if (navBus.go) navBus.go('log'); }} onClose={() => setDaySheet(null)} onSet={x => { undoable(tpl(RQ('{n} → {d}', '{n} → {d}'), { n: weekShort(x.w) + x.idx + ' ' + x.name, d: shortDate(daySheet) })); setDate(x.key, daySheet); setDaySheet(null); }} onClear={x => { undoable(RQ('Дата снята', 'Date removed')); setDate(x.key, ''); setDaySheet(null); }} />}
      {pickSes && <div className="sticky z-20 glass rounded-full px-4 py-2 text-[13px] font-semibold flex items-center justify-between gap-2" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)', border: '1px solid var(--border-accent)' }} role="status"><span className="truncate">{i18t("Choose a day for: {{n}}", { n: pickSes.mk ? pickSes.name : pickSes.name + ' · ' + sesTag(pickSes) })}</span><button onClick={() => setPick(null)} className="shrink-0 t-sec" style={tapStyle}>{i18t("Cancel")}</button></div>}

      {weekNums().map(w => {
        const list = ses.filter(x => x.w === w), open = !!wOpen[w];
        const dated = list.filter(x => x.date).map(x => x.date).sort();
        const doneN = list.filter(x => x.done).length, canClear = list.some(x => x.planned && !x.done); /* место под крестик держим, только если в неделе есть что снять */
        return (
        <section key={w} className={cardCls + " overflow-hidden"}>
          <h2><button onClick={() => setWOpen(o => ({ ...o, [w]: !o[w] }))} aria-expanded={open} aria-controls={'pw-' + w} className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
            <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[14px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{weekShort(w)}</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[16px] font-semibold leading-tight">{i18t("Week {{w}}", { w })} · {WEEKS[w - 1].name}</span>
              <span className="block text-[14px] t-sec leading-snug mt-0.5 num">{WEEKS[w - 1].lo}–{WEEKS[w - 1].hi} {i18t("reps")} · {doneN === list.length && list.length ? i18t("all done") : dated.length ? (dated.length === 1 ? shortDate(dated[0]) : shortDate(dated[0]) + ' – ' + shortDate(dated[dated.length - 1])) + (dated.length < list.length ? ' · ' + i18t("{{n}} without a date", { n: list.length - dated.length }) : '') : i18t("no dates")}</span>
            </span>
            <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
          </button></h2>
          <div id={'pw-' + w} className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-3 pb-3 space-y-1">
            {list.concat(mks.filter(x => x.w === w)).map(x => (
              <div key={x.key} className="flex items-center gap-1.5">
                <button {...(() => { const hp = holdSes(x); return { onPointerDown: hp.onPointerDown, onContextMenu: hp.onContextMenu }; })()} onClick={() => !x.done && !ro && setPick(p => (p === x.key ? null : x.key))} disabled={x.done || ro} aria-pressed={pick === x.key} className="flex-1 min-w-0 min-h-10 py-1 px-2.5 rounded-[var(--radius-control)] flex items-center gap-2 text-start" style={{ ...(x.done ? {} : { WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' }), opacity: ghost && ghost.key === x.key ? 0.4 : undefined, ...tapStyle, background: pick === x.key ? 'var(--accent-soft)' : 'var(--bg-control)', border: '1px solid ' + (pick === x.key ? 'var(--border-accent)' : 'transparent') }}>
                  <span className="shrink-0 w-7 h-6 rounded-[6px] text-[12px] font-bold num flex items-center justify-center" style={x.mk ? mkTagSt(!!x.done) : x.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--accent-soft)', color: 'var(--accent)' }}>{sesTag(x)}</span>
                  {/* не помещаются рядом — дата уходит под название, а не сжимает его */}
                  <span className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-2">
                  <span className="min-w-0 max-w-full leading-snug break-words text-[14px] font-medium">{x.name}{x.mk && <span className="block text-[13px] t-sec font-normal">{x.items}</span>}</span>
                  <span className="shrink-0 text-[13px] leading-snug num" style={{ color: x.done ? 'var(--accent)' : x.begun ? 'var(--accent)' : x.planned ? 'var(--text-primary)' : 'var(--text-muted)' }}>{x.done ? i18t("done {{d}}", { d: shortDate(x.done) }) : x.begun ? tpl(RQ('начата {d}', 'started {d}'), { d: shortDate(x.begun) }) : x.planned ? shortDate(x.planned) : i18t("no date")}</span>
                  </span>
                </button>
                {!x.done && <span className="relative shrink-0 w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center t-sec"><Icon n="cal" size={16} /><input type="date" id={'sd-' + x.key.replace(/\|/g, '-')} aria-label={i18t("Date for {{n}}", { n: x.name })} value={x.planned} onClick={ev => { try { ev.currentTarget.showPicker(); } catch (e) { quiet(e); } }} onChange={ev => setDate(x.key, ev.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" style={tapStyle} /></span>}
                {!x.mk && !x.done && canClear && <button onClick={() => setDate(x.key, '')} disabled={!x.planned} aria-label={i18t("Remove date")} className="shrink-0 w-8 h-10 flex items-center justify-center t-mut" style={{ ...tapStyle, visibility: x.planned ? 'visible' : 'hidden' }}><Icon n="x" size={15} /></button>}
              </div>
            ))}
          </div></div></div>
        </section>
        );
      })}

      {!ro && (
      <section className={cardCls + " p-4"}>
        <div className="flex items-center gap-2"><span className="flex" style={{ color: ACCENT }}><Icon n="activity" size={18} /></span><h2 className="text-[17px] font-semibold">{i18t("Schedule review")}</h2></div>
        {!hints.length && <p className="text-[14px] t-sec mt-1">{i18t("Put at least two workouts on dates and tips about the order and rest will appear here.")}</p>}
        <div className="mt-2 space-y-2.5">
          {hints.map(h => (
            <div key={h.id} className="rounded-[var(--radius-control)] overflow-hidden" style={{ background: 'var(--bg-control)', borderLeft: '3px solid ' + (h.lvl === 'warn' ? 'var(--accent)' : h.lvl === 'ok' ? 'var(--accent-mid)' : 'var(--border-subtle)') }}>
              <button onClick={() => setHOpen(o => ({ ...o, [h.id]: !o[h.id] }))} aria-expanded={!!hOpen[h.id]} className="w-full px-3 py-2.5 flex items-center gap-2 text-start" style={tapStyle}>
                <span className="flex-1 min-w-0 text-[14px] font-semibold leading-snug">{h.title}</span>
                <span className="shrink-0 flex t-mut" style={{ transform: hOpen[h.id] ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span>
              </button>
              <div className={'fold' + (hOpen[h.id] ? ' open' : '')} aria-hidden={!hOpen[h.id]}><div className="fold-in"><div className="px-3 pb-2.5">
                <p className="text-[14px] t-sec leading-snug">{h.why}</p>
                {h.alt.length > 0 && <ul className="mt-1.5 space-y-1">{h.alt.map((a, i) => <li key={i} className="text-[13px] leading-snug flex gap-2"><span className="t-mut">•</span><span>{a}</span></li>)}</ul>}
              </div></div></div>
              {h.move && <div className="px-3 pb-2.5"><button onClick={() => { undoable(i18t("Moved {{n}} to {{d}}", { n: h.move.label, d: shortDate(h.move.to) })); setDate(h.move.key, h.move.to); }} className="h-8 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Move {{n}} to {{d}}", { n: h.move.label, d: shortDate(h.move.to) })}</button></div>}
            </div>
          ))}
          {hints.some(h => h.lvl !== 'ok') && <p className="text-[13px] t-mut">{i18t("These are tips, not rules. If your plan works for you, keep it.")}</p>}
        </div>
      </section>
      )}

      {!ro && <>
      <section className={cardCls + " overflow-hidden"}>
        <h2><button onClick={() => setQOpen(o => !o)} aria-expanded={qOpen} aria-controls="pq" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
          <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="list" size={17} /></span>
          <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-tight">{i18t("Quick fill")}</span><span className="block text-[13px] t-sec truncate">{i18t("Mon Wed Fri")} · {i18t("Tue Thu Sat")} · {i18t("Mon Thu Sat")}</span></span>
          <span className="shrink-0 flex t-mut" style={{ transform: qOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
        </button></h2>
        <div id="pq" className={'fold' + (qOpen ? ' open' : '')} aria-hidden={!qOpen}><div className="fold-in"><div className="px-4 pb-4">
          <p className="text-[14px] t-sec">{i18t("Places all remaining workouts from today on the chosen weekdays. Done ones stay as they are.")}</p>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {[[[0, 2, 4], i18t("Mon Wed Fri")], [[1, 3, 5], i18t("Tue Thu Sat")], [[0, 3, 5], i18t("Mon Thu Sat")]].map(([o, l]) => <button key={l} onClick={() => fillPattern(o)} className="h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold" style={tapStyle}>{l}</button>)}
          </div>
          <button onClick={clearAll} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Clear plan")}</button>
        </div></div></div>
      </section>

      <button onClick={exportIcs} className="w-full h-12 rounded-[var(--radius-control)] text-[15px] font-semibold flex items-center justify-center gap-2" style={btnPri}><Icon n="cal" size={17} />{i18t("Add to calendar")}</button>
      {msg && <div className="text-[13px] t-sec" role="status">{msg}</div>}
      <p className="text-[14px] t-mut leading-snug">{i18t("Time and duration come from Reminders in More. After changes, add the file again: most calendars update the same events.")}</p>
      </>}
    </div>
  );
}

const PROG_UP = { plan: 'edit', catalog: 'edit', detail: 'catalog', compare: 'catalog', build: 'catalog', editp: 'detail' }, progDeep = v => (PROG_UP[v] ? 1 + progDeep(PROG_UP[v]) : 0);
function ProgramTab({ st, setSt, onMode }) {
  const [view, setView] = useState('edit');
  const [sel, setSel] = useState('main');
  const top = () => { try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  usePopToRoot(view !== 'edit', () => setView('edit'));
  /* вложенные экраны: по записи на каждый уровень, «Назад» идёт туда же, куда ссылка со стрелкой на экране */
  const deep = progDeep(view), goUp = () => { setView(v => PROG_UP[v] || 'edit'); top(); };
  useBack(goUp, deep > 0); useBack(goUp, deep > 1); useBack(goUp, deep > 2);
  if (view === 'editp') {
    if (sel === (st.progId || 'main')) return <ProgramEditor st={st} setSt={setSt} onMode={onMode} onPlan={() => { setView('plan'); top(); }} onCatalog={() => { setView('catalog'); top(); }} onBuild={() => { setView('build'); top(); }} />;
    return <ProgramEditor st={st} setSt={setSt} pid={sel} onBack={() => { setView('detail'); top(); }} onActivate={() => { setSt(p => switchProgram(p, sel)); notify(i18t("Active program: {{name}}", { name: progInfo(sel, st).name })); setView('edit'); top(); }} />;
  }
  if (view === 'plan') return <PlannerView st={st} setSt={setSt} onBack={() => { setView('edit'); top(); }} />;
  if (view === 'edit') return <ProgramEditor st={st} setSt={setSt} onMode={onMode} onPlan={() => { setView('plan'); top(); }} onCatalog={() => { setView('catalog'); top(); }} onBuild={() => { setView('build'); top(); }} />;
  if (view === 'build') return <BuilderView st={st} setSt={setSt} onBack={() => { setView('catalog'); top(); }} onCreated={id => { setSel(id); setView('detail'); top(); }} />;
  return <CatalogView st={st} setSt={setSt} view={view} setView={setView} sel={sel} setSel={setSel} />;
}


function BackLink({ onClick, label }) {
  return <button onClick={onClick} className="h-9 -ms-1 px-1 inline-flex items-center gap-1 text-[14px] font-medium" style={{ ...btnBack, color: 'var(--accent)' }}><Icon n="arrowl" size={16} />{label}</button>;
}
