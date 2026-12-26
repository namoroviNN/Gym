/* ---------- После тренировки: переход к следующей и её дата ---------- */
function nextPos(state) {
  const days = (state.program || []).filter(d => d.exercises.length);
  if (!days.length) return null;
  let i = days.findIndex(d => d.id === state.day), w = state.week, c = state.cycle;
  if (i < 0) i = days.length - 1;
  /* уже законченные тренировки пропускаем */
  for (let g = 0; g < 500; g++) {
    if (i < days.length - 1) i++; else { i = 0; if (w < NW()) w++; else { w = 1; c++; } }
    if (!(state.checkins && state.checkins[c + '|' + w + '|' + days[i].id])) break;
  }
  return { cycle: c, week: w, day: days[i].id, newCycle: c > state.cycle };
}
function advanceTo(p, nx) { return { ...p, cycle: nx.cycle, maxCycle: Math.max(p.maxCycle || 1, nx.cycle), week: nx.week, day: nx.day }; }
const relDay = ds => { const n = dayDiff(today(), ds); return n === 0 ? i18t("today") : n === 1 ? i18t("tomorrow") : n === 2 ? i18t("the day after tomorrow") : ''; };
function NextSheet({ st, setSt, info, onClose }) {
  useDialogFocus(onClose);
  const day = st.program.find(d => d.id === info.day) || st.program[0];
  const key = schedKey(info.cycle, info.week, info.day);
  const planned = (st.sched && st.sched[key]) || '';
  const [picked, setPicked] = useState('');
  const wk = WEEKS[info.week - 1] || WEEKS[0];
  const adv = !isSimple(st);
  const setDate = d => { setPicked(d); setSt(p => ({ ...p, sched: { ...(p.sched || {}), [key]: d } })); };
  const date = picked || planned;
  const warns = date && adv ? planHints({ ...st, sched: { ...(st.sched || {}), [key]: date } }, info.cycle).filter(h => h.lvl === 'warn').slice(0, 1) : [];
  const chips = [1, 2, 3].map(k => addDays(today(), k));
  return (
    <div className="veil fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={i18t("Next workout")}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4" style={{ border: '1px solid var(--border-accent)' }}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[13px] t-sec">{info.newCycle ? i18t("Cycle {{c}} complete. Next up", { c: info.cycle - 1 }) : i18t("Next up")}</div>
              <h2 className="text-[20px] font-bold leading-snug break-words" style={{ letterSpacing: '-0.02em' }}>{day.name}</h2>
              <div className="text-[13px] t-sec num">{i18t("Cycle {{c}}", { c: info.cycle })} · {i18t("Week {{w}}", { w: info.week })} · {wk.name} · {wk.lo}–{wk.hi} {i18t("reps")}</div>
            </div>
            <button aria-label={i18t("Close")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0"><Icon n="x" size={17} /></button>
          </div>
          {date ? (
            <div className="mt-3 rounded-[var(--radius-control)] p-3 flex items-center gap-3" style={{ background: 'var(--accent-soft)' }}>
              <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="cal" size={20} /></span>
              <div className="min-w-0"><div className="text-[15px] font-semibold num">{longDate(date)}{relDay(date) ? ' · ' + relDay(date) : ''}</div><div className="text-[13px] t-sec">{picked ? i18t("Added to the cycle plan") : i18t("Planned in the cycle plan")}</div></div>
            </div>
          ) : (
            <div className="mt-3 text-[14px] t-sec">{adv ? i18t("No date yet. Plan it?") : i18t("The diary has already switched to it.")}</div>
          )}
          {adv && (!planned || picked) && (
            <div className="mt-2">
              <div className="grid grid-cols-4 gap-1.5">
                {chips.map(d => <button key={d} onClick={() => setDate(d)} aria-pressed={date === d} className={'h-11 rounded-[var(--radius-control)] text-[12px] font-semibold leading-tight ' + (date === d ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>{d === chips[0] ? relDay(d) : shortDate(d)}<span className="block text-[11px] t-sec font-medium">{weekdayShort(weekdayIdx(d))}</span></button>)}
                <span className="relative h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-center t-sec text-[13px] font-semibold"><Icon n="cal" size={16} /><input type="date" id="next-date" aria-label={i18t("Pick a date")} min={today()} value={date} onClick={ev => { try { ev.currentTarget.showPicker(); } catch (e) { quiet(e); } }} onChange={ev => ev.target.value && setDate(ev.target.value)} className="absolute inset-0 w-full h-full opacity-0" /></span>
              </div>
              {warns.map(h => <div key={h.id} className="mt-2 text-[13px] leading-snug rounded-[10px] px-3 py-2" style={{ background: 'var(--bg-control)', borderLeft: '3px solid var(--accent)' }}><span className="font-semibold">{h.title}.</span> <span className="t-sec">{i18t("See the tips in the cycle plan.")}</span></div>)}
            </div>
          )}
          <button onClick={onClose} className="mt-3 w-full h-12 rounded-[var(--radius-control)] text-[15px] font-semibold" style={btnPri}>{i18t("Got it")}</button>
        </div>
      </div>
    </div>
  );
}

/* Нагрузка недели тремя столбиками: лёгкая — 1, средняя — 2, тяжёлая — 3, разгрузочная — пустые */
function LoadBars({ type }) {
  const k = { light: 1, medium: 2, hard: 3 }[type] || 0;
  return <span className="shrink-0 inline-flex items-end gap-[2px]" style={{ height: 14 }} aria-hidden="true">{[6, 10, 14].map((h, i) => <span key={i} style={{ width: 4, height: h, borderRadius: 2, background: i < k ? 'var(--accent)' : 'var(--accent-low)', boxShadow: i < k ? 'none' : 'inset 0 0 0 1px var(--border-accent)' }} />)}</span>;
}
/* Что ещё случилось: первая ли тренировка, закрыта ли неделя, и сравнение с прошлой неделей этого же дня (в первом цикле другого сравнения нет; ton = 0 — не нужно) */
function summaryFacts(st, day, mk, ton) {
  const done = k => (((st.logs[k] || {}).sets) || []).filter(x => x.done);
  let prev = 0, prevWeek = 0;
  for (let w = st.week - 1; w >= 1 && !prev && !mk && ton > 0; w--) {
    if (isShortAt(st, st.cycle, w, day.id)) continue;
    day.exercises.forEach(q => done(lk(st.cycle, w, q.id)).forEach(x => { if (!isWarmupSet(x)) prev += num(x.w) * num(x.r); }));
    if (prev) prevWeek = w;
  }
  const cur = new Set(day.exercises.map(q => lk(st.cycle, st.week, q.id)));
  const closed = new Set(completedWorkouts(st).map(x => x.key)), pre = st.cycle + '|' + st.week + '|';
  return {
    mk: !!mk, cycle: st.cycle, type: (WEEKS[st.week - 1] || {}).type, prevWeek, weekDelta: prev > 0 ? ton - prev : null,
    first: !Object.keys(st.logs).some(k => !cur.has(k) && done(k).length > 0),
    weekClosed: !mk && st.program.length > 1 && st.program.every(q => !q.exercises.length || q.id === day.id || closed.has(pre + q.id)),
  };
}
/* Фраза итога: только то, что случилось на самом деле; снижение веса — без упрёка */
function summaryTitle(d) {
  if (d.mk) return RQ('Перенос закрыт', 'Make-up done');
  if (d.first) return RQ('Начало положено', 'You have started');
  if (d.type === 'deload') return RQ('Лёгкая неделя по плану', 'Easy week, as planned');
  if (d.prs.length) return RQ('Сильнее, чем в прошлый раз', 'Stronger than last time');
  if (d.short) return RQ('Успели главное', 'You got the main work done');
  if (d.weekClosed) return RQ('Неделя закрыта', 'Week complete');
  if ((d.past && d.past.whole && d.past.delta > 0) || d.weekDelta > 0) return RQ('Больше, чем в прошлый раз', 'More than last time');
  if (d.type === 'light') return RQ('Лёгкая тренировка по плану', 'Light workout, as planned');
  return RQ('Тренировка в копилке', 'One more in the bank');
}
/* Число набегает от нуля один раз, при включённом «Уменьшении движения» показывается сразу */
function useCountUp(to, run) {
  const still = !run || !(to > 0) || typeof requestAnimationFrame !== 'function' || (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } })();
  const [k, setK] = useState(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    let id = 0; const t0 = Date.now(), step = () => { const x = Math.min(1, (Date.now() - t0) / 700); setK(1 - Math.pow(1 - x, 3)); if (x < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, []);
  return k >= 1 ? to : to * k;
}
function SummarySheet({ d, ci, onClose, onCopy, onSave, onSkip }) {
  useDialogFocus(onClose);
  const [water, setWater] = useState(ci && ci.waterIntake ? ci.waterIntake : 0);
  const [rating, setRating] = useState(ci && ci.workoutRating ? ci.workoutRating : null);
  const [well, setWell] = useState(ci && ci.wellbeing ? ci.wellbeing : null);
  const [ask, setAsk] = useState(false), [recs, setRecs] = useState(false);
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' };
  const dur = d.mins <= 0 ? '' : d.mins >= 60 ? i18t("{{h}} h {{m}} min", { h: Math.floor(d.mins / 60), m: pad(d.mins % 60) }) : i18t("{{m}} min", { m: d.mins });
  const ton = useCountUp(d.ton, !ci), setsTxt = i18p("plural.sets", d.sets || 0), hasTon = d.ton > 0;
  const filled = !!(water > 0 || rating || well);
  const chip = 'inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold num', chipSt = { background: 'var(--accent-soft)', color: 'var(--accent)' };
  /* сделали не всё — сравниваем те же подходы; минус не показываем, когда нагрузку убавили намеренно */
  const diff = d.past ? d.past.delta : 0, vs = !d.past ? '' : !d.past.whole ? RQ('за те же подходы', 'for the same sets') : d.past.c === d.cycle - 1 ? RQ('к прошлому циклу', 'vs last cycle') : tpl(RQ('к циклу {n}', 'vs cycle {n}'), { n: d.past.c });
  const up = diff > 0 ? '+' + fmtKg(diff) + ' ' + wLab() + ' ' + vs : !d.past && d.weekDelta > 0 ? tpl(RQ('+{n} {u} к неделе {w}', '+{n} {u} vs week {w}'), { n: fmtKg(d.weekDelta), u: wLab(), w: d.prevWeek }) : '';
  const down = diff < 0 && d.type !== 'deload' && !d.short ? '−' + fmtKg(-diff) + ' ' + wLab() + ' ' + vs : '';
  const chev = on => <span className="flex shrink-0" style={{ transform: on ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>;
  return (
    <div className="veil fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={i18t("Workout summary")}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4 overflow-y-auto relative" style={{ border: '1px solid var(--border-accent)', maxHeight: '86vh' }}>
          <button aria-label={i18t("Close summary")} onClick={onClose} className="absolute w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center" style={{ top: 12, right: 12 }}><Icon n="x" size={17} /></button>
          <div className="text-center">
            <div className="text-[13px] t-sec leading-snug px-9 pt-1 break-words">{d.name}</div>
            <h2 className="text-[20px] font-bold leading-snug mt-2" style={{ letterSpacing: '-0.02em', textWrap: 'balance' }}>{summaryTitle(d)}</h2>
            <div className="num font-bold mt-3" style={{ fontSize: 48, lineHeight: 1.1, letterSpacing: '-0.03em' }} aria-label={hasTon ? fmtKg(d.ton) + ' ' + wLab() : setsTxt}>
              <span aria-hidden="true">{hasTon ? fmtKg(ton) : d.sets || 0}<span className="t-sec font-semibold" style={{ fontSize: 20, letterSpacing: 0, marginInlineStart: 6 }}>{hasTon ? wLab() : setsTxt.replace(/^[\d\s.,]+/, '')}</span></span>
            </div>
            <div className="num text-[14px] t-sec mt-1">{(hasTon ? [dur ? tpl(RQ('поднято за {t}', 'lifted in {t}'), { t: dur }) : RQ('поднято за тренировку', 'lifted in this workout'), setsTxt] : [dur ? tpl(RQ('за {t}', 'in {t}'), { t: dur }) : '']).filter(Boolean).join(' · ')}</div>
            {(up || d.prs.length > 0) && <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {up && <span className={chip} style={{ ...chipSt, minHeight: 40 }}><Icon n="trend" size={16} />{up}</span>}
              {d.prs.length > 0 && <button onClick={() => setRecs(o => !o)} aria-expanded={recs} className={chip} style={{ ...tapStyle, ...chipSt, minHeight: 40 }}><Icon n="trophy" size={16} />{tpl(RQ('Рекорды: {n}', 'Records: {n}'), { n: d.prs.length })}{chev(recs)}</button>}
            </div>}
            {down && <div className="num text-[14px] t-sec mt-2">{down}</div>}
            {d.first && <div className="text-[14px] t-sec mt-2 leading-snug">{RQ('В следующий раз будет с чем сравнить', 'Next time you will have something to compare with')}</div>}
            {d.split && <div className="text-[13px] t-mut mt-2 leading-snug">{RQ('Большой перерыв между подходами в длительность не вошёл', 'The long break between sets is not counted')}</div>}
          </div>
          <Reveal open={recs}><div className="mt-3 px-3.5 py-1 rounded-[var(--radius-control)] bg-[var(--bg-control)] divide-y divide-[color:var(--border-subtle)]" onClick={ev => tapClose(ev, () => setRecs(false))}>
            {d.prs.map(r => (
              <div key={r.name} className="py-2.5 flex items-center justify-between gap-3 text-[14px]">
                <span className="min-w-0 leading-snug break-words">{r.name}</span>
                <span className="num shrink-0 font-semibold" style={{ color: 'var(--accent)' }}>{fE(r.e1)}<span className="u">{wLab()}</span><span className="t-sec text-[13px] font-normal"> {' '}{i18t("was")}{' '}{fE(r.prev)}</span></span>
              </div>
            ))}
            <div className="py-2 text-[13px] t-mut leading-snug">{RQ('Расчётный максимум на одно повторение', 'Estimated one-rep max')}</div>
          </div></Reveal>
          <div className="mt-4 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
            <button onClick={() => setAsk(o => !o)} aria-expanded={ask} className="w-full min-h-12 px-3.5 flex items-center gap-2 text-[15px] font-semibold text-start" style={tapStyle}>
              <span className="flex-1 min-w-0">{i18t("How did it go?")}</span>
              {filled && !ask ? <span className="flex" style={{ color: 'var(--accent)' }}><Icon n="check" size={16} sw={2.6} /></span> : !ask && <span className="text-[13px] t-mut font-normal">{RQ('по желанию', 'optional')}</span>}{chev(ask)}
            </button>
          </div>
          <Reveal open={ask}><div onClick={ev => tapClose(ev, () => setAsk(false))}>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] t-sec">{i18t("Water")}</span>
                <span className="num text-[13px]" style={{ color: water > 0 ? 'var(--accent)' : 'var(--text-muted)' }}>{water > 0 ? fmtWater(water) : i18t("not set")}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(UNIT.sys === 'imperial' ? [8, 16] : [250, 500]).map(n => <button key={n} onClick={() => setWater(x => Math.min(20000, x + (UNIT.sys === 'imperial' ? Math.round(n * ML_FLOZ) : n)))} className="h-10 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold num t-pri shrink-0">+{n}<span className="wide-only"> {vLab()}</span></button>)}
                <input id="ci-water" aria-label={i18t("Water, ") + vLab()} inputMode="numeric" placeholder={vLab()} value={water > 0 ? String(UNIT.sys === 'imperial' ? Math.round(water / ML_FLOZ) : water) : ''} onFocus={selAll} onChange={e => { const n = parseInt(String(e.target.value).replace(/\D/g, '').slice(0, 5), 10); setWater(isFinite(n) ? Math.min(20000, UNIT.sys === 'imperial' ? Math.round(n * ML_FLOZ) : n) : 0); }} style={{ flex: '999 1 48px' }} className="min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-center num" />
                <button aria-label={i18t("Reset water")} disabled={!water} onClick={() => setWater(0)} className="w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0" style={{ opacity: water ? 1 : 0.4 }}><Icon n="x" size={15} /></button>
              </div>
            </div>
            <div className="mt-3">
              <div className="text-[13px] t-sec">{i18t("Workout rating")}</div>
              <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label={i18t("Workout rating from 1 to 5")}>
                {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={rating === n} aria-label={i18t("{{n}} of 5", { n })} onClick={() => setRating(rating === n ? null : n)} className="flex-1 h-11 rounded-[var(--radius-control)] flex items-center justify-center" style={rating != null && n <= rating ? segOn : segOff}><StarGlyph on={rating != null && n <= rating} /></button>)}
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] t-sec">{i18t("Well-being")}</span>
                <span className="text-[13px]" style={{ color: well ? 'var(--accent)' : 'var(--text-muted)' }}>{well ? WELL[well - 1] : i18t("not set")}</span>
              </div>
              <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label={i18t("Well-being from 1 to 5")}>
                {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={well === n} aria-label={WELL[n - 1]} onClick={() => setWell(well === n ? null : n)} className="flex-1 h-11 rounded-[var(--radius-control)] flex items-center justify-center" style={well === n ? segOn : segOff}><Face v={n} /></button>)}
              </div>
            </div>
          </div></Reveal>
          <button onClick={() => (filled ? onSave({ waterIntake: water > 0 ? water : null, workoutRating: rating, wellbeing: well }) : onSkip())} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={{ ...tapStyle, ...btnPri }}>{RQ('Готово', 'Finish')}</button>
          <button onClick={onCopy} className="mt-1 w-full h-11 text-[14px] font-semibold t-sec flex items-center justify-center gap-1.5" style={tapStyle}><Icon n="copy" size={15} />{i18t("For AI coach")}</button>
        </div>
      </div>
    </div>
  );
}

