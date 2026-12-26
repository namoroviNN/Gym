/* ---------- Мало времени: короткая тренировка на сегодня ----------
   Программа не меняется. В записи этой тренировки: log.cut — убранные подходы (вернутся по кнопке), log.off — упражнение пропущено сегодня
   (exsAt его не показывает, поэтому календарь и итоги не считают тренировку незаконченной). st.short — что и на сколько минут сокращено. */
const SHORT_MIN = [20, 30, 45, 60];
const shortOf = st => (st.short && st.short[lightKey(st)]) || null;
const isShortAt = (st, c, w, day) => !!(st.short && st.short[c + '|' + w + '|' + day]);
/* Состояние дня без сокращения: сколько подходов сделано и сколько осталось. busy — подход, который идёт сейчас: его не убираем */
const shortItems = (st, exs, busy, asIs) => exs.map((e, i) => {
  const lg = (st.logs || {})[lk(st.cycle, st.week, e.id)] || {}, ss = [...getSets(st.logs || {}, st.cycle, st.week, e.id), ...(!asIs && Array.isArray(lg.cut) ? lg.cut : [])], run = ssRunOf(exs, e.id);
  const b = busy && busy.ex === e.id ? busy.i : -1, held = (x, j) => x.done || !!x.was || j === b, it = orderItem(e);
  const wk = ss.map((x, j) => [x, j]).filter(([x]) => !x.wu), wu = ss.map((x, j) => [x, j]).filter(([x]) => x.wu), touched = ss.some(held);
  return { id: e.id, name: lg.sub ? lg.sub.name : e.name, i, multi: !!it.multi, rest: pauseSec(e, !!it.multi, run ? run.length : 1), w: it.w, main: it.main, touched, held: wk.filter(([x, j]) => held(x, j)).length, all: wk.length, n: wk.length, wuAll: wu.filter(([x, j]) => !held(x, j)).length, wu: wu.filter(([x, j]) => !held(x, j)).length, off: false };
});
/* Минут до конца. pace — темп человека (paceOf().k); старт в 5 минут считается, только пока ничего не начато */
const shortEst = (xs, pace) => { const t = listSec(xs.filter(x => !x.off).map(x => ({ rest: x.rest, n: x.n - x.held, wu: x.touched && x.held ? 0 : x.wu, fresh: !x.touched }))); return t ? ((xs.some(x => x.touched) ? 0 : DUR.lead) + pace * t) / 60 : 0; };
/* Сначала подходы изолирующих, потом базовых; упражнение целиком — только если иначе не успеть */
const shortPlan = (items, min, pace) => {
  const xs = items.map(x => ({ ...x })), fits = () => shortEst(xs, pace) <= min + 2, live = () => xs.filter(x => !x.off);
  /* кого сокращать раньше: изолирующие, стоящие ближе к концу; из них — те, чьи мышцы сегодня работают ещё где-то. Первое упражнение дня — последним */
  const spare = x => x.main.length && x.main.every(m => xs.some(y => y !== x && !y.off && y.w && y.w[m] >= 60)) ? 1 : 0;
  const line = multi => live().filter(x => x.multi === multi).sort((a, b) => (a.i === 0) - (b.i === 0) || spare(b) - spare(a) || b.i - a.i);
  const trim = (multi, lo) => { for (let g = 0; g < 12 && !fits(); g++) { const c = line(multi).filter(x => x.n > Math.max(lo, x.held)).sort((a, b) => b.n - a.n)[0]; if (!c) return; c.n--; } };
  const warm = (multi, lo) => line(multi).forEach(x => { if (!fits() && !x.touched && x.wu > lo) x.wu = lo; });
  const drop = (multi, left) => { for (let g = 0; g < 20 && !fits(); g++) { if (live().length <= left) return; const c = line(multi).find(x => !x.touched); if (!c) return; c.off = true; } };
  warm(false, 1); trim(false, 2); trim(true, 3); warm(false, 0); drop(false, 2);
  /* осталось базовое и одно изолирующее: лучше одной разминкой меньше, чем вся тренировка из одного упражнения */
  if (live().some(x => !x.multi)) { warm(true, 1); drop(false, 1); }
  trim(true, 2); warm(true, 1); drop(true, 1); trim(false, 1); trim(true, 1);
  /* пропуск мог освободить лишнее время: возвращаем подходы, начиная с базовых */
  [true, false].forEach(m => { for (let g = 0; g < 20; g++) { const c = live().filter(x => x.multi === m && x.n < x.all).sort((a, b) => a.n - b.n || a.i - b.i)[0]; if (!c) return; c.n++; if (!fits()) { c.n--; return; } } });
  return xs;
};
/* Вернуть всё, что сократили: сделанные подходы остаются как есть */
function clearShort(p) {
  const day = p.program.find(d => d.id === p.day), logs = { ...p.logs };
  (day ? exsAll(day) : []).forEach(e => {
    const k = lk(p.cycle, p.week, e.id), lg = logs[k]; if (!lg || (!lg.off && !lg.cut)) return;
    const { off, cut, ...r } = lg, c = Array.isArray(cut) ? cut : [], ss = r.sets || getSets(p.logs, p.cycle, p.week, e.id), n = ss.filter(x => x.wu).length;
    /* вес первого рабочего подхода мог измениться — возвращённые подходы берут его же */
    const w = (ss.filter(x => !x.wu).pop() || {}).w || '';
    logs[k] = { ...r, sets: [...ss.slice(0, n), ...c.filter(x => x.wu), ...ss.slice(n), ...c.filter(x => !x.wu).map(x => (w ? { ...x, w } : x))] };
  });
  const sh = { ...(p.short || {}) }; delete sh[lightKey(p)];
  return { ...p, logs, short: sh };
}
function applyShort(p0, min, busy) {
  const p = clearShort(p0), day = p.program.find(d => d.id === p.day); if (!day) return p0;
  const exs = exsAt(p.logs, day, p.cycle, p.week), pace = paceOf(p).k, plan = shortPlan(shortItems(p, exs, busy), min, pace), logs = { ...p.logs };
  plan.forEach(x => {
    if (!x.off && x.n === x.all && x.wu === x.wuAll) return;
    const k = lk(p.cycle, p.week, x.id), lg = logs[k] || {}, ss = getSets(p.logs, p.cycle, p.week, x.id);
    if (x.off) { logs[k] = { ...lg, sets: ss, off: true }; return; }
    let a = x.all - x.n, b = x.wuAll - x.wu; const cut = [], keep = [];
    for (let j = ss.length - 1; j >= 0; j--) { const s = ss[j], hold = s.done || s.was || (busy && busy.ex === x.id && busy.i === j); if (!hold && (s.wu ? b > 0 : a > 0)) { if (s.wu) b--; else a--; cut.unshift(s); } else keep.unshift(s); }
    logs[k] = { ...lg, sets: keep, cut };
  });
  const old = Object.entries(p.short || {}).slice(-60);
  return { ...p, logs, short: { ...Object.fromEntries(old), [lightKey(p)]: { min, date: today() } } };
}
/* Сколько осталось сейчас, с учётом сокращения */
const leftMins = (st, busy) => { const day = st.program.find(d => d.id === st.day); if (!day || !day.exercises.length) return null; const xs = shortItems(st, exsAt(st.logs, day, st.cycle, st.week), busy, true); return { m: shortEst(xs, paceOf(st).k), started: xs.some(x => x.touched) }; };
/* Полный план дня без сокращения и сколько он займёт; opts — какие варианты времени короче него */
const shortInfo = (st, busy) => {
  const p = shortOf(st) ? clearShort(st) : st, day = p.program.find(d => d.id === p.day); if (!day || !day.exercises.length) return null;
  const items = shortItems(p, exsAt(p.logs, day, p.cycle, p.week), busy), pace = paceOf(p).k, full = shortEst(items, pace);
  return { items, pace, full, own: paceOf(p).n > 0, started: items.some(x => x.touched), opts: SHORT_MIN.filter(m => m < full - 4) };
};
function ShortSheet({ st, setSt, busy, onClose, onStart }) {
  useDialogFocus(onClose);
  const [f] = useState(() => shortInfo(st, busy)), was = shortOf(st);
  const [min, setMin] = useState(() => was && f && f.opts.includes(was.min) ? was.min : f && f.opts.includes(30) ? 30 : f ? f.opts[f.opts.length - 1] || 0 : 0);
  if (!f) return null;
  const plan = min ? shortPlan(f.items, min, f.pace) : [], est = min ? shortEst(plan, f.pace) : 0, over = est > min + 4, same = !!was && was.min === min;
  const go = () => { if (same) { onClose(); return; } setSt(p => applyShort(p, min, busy)); onClose(); if (onStart && !f.started) onStart(); else notify(RQ('Готово. Программа не изменилась', 'Done. Your program stays the same')); };
  const back = () => { setSt(clearShort); onClose(); notify(RQ('Полная тренировка возвращена', 'Full workout restored')); };
  const basis = f.own ? RQ('Считаем по вашим последним тренировкам.', 'Based on your recent workouts.') : RQ('Считаем отдых 2–2,5 минуты. После двух тренировок подстроимся под ваш темп.', 'Assuming 2–2.5 minutes of rest. After two workouts it adapts to your pace.');
  return ReactDOM.createPortal(
    <div className="veil fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={RQ('Время тренировки', 'Workout time')}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] flex flex-col overflow-hidden" style={{ border: '1px solid var(--border-accent)', maxHeight: '88vh' }}>
          <div className="min-h-0 overflow-y-auto p-4 pb-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><h2 className="text-[20px] font-bold leading-snug" style={{ letterSpacing: '-0.02em' }}>{!min ? RQ('Короткая тренировка', 'Short workout') : f.started ? RQ('Сколько минут осталось?', 'How many minutes left?') : RQ('Сколько у вас минут?', 'How many minutes do you have?')}</h2>
              <div className="num text-[13px] t-sec mt-0.5 leading-snug">{tpl(f.started ? RQ('До конца полной тренировки около {m} мин.', 'The full workout needs about {m} more min.') : RQ('Полная тренировка — около {m} мин.', 'The full workout takes about {m} min.'), { m: round5(f.full) })}</div></div>
            <button aria-label={i18t("Close")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0" style={tapStyle}><Icon n="x" size={17} /></button>
          </div>
          {min > 0 && <>
          <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${f.opts.length},minmax(0,1fr))` }} role="radiogroup" aria-label={RQ('Минуты', 'Minutes')}>
            {f.opts.map(m => <button key={m} role="radio" aria-checked={m === min} onClick={() => setMin(m)} className="h-12 num rounded-[var(--radius-control)] text-[17px] font-semibold" style={{ ...tapStyle, background: m === min ? 'var(--accent-soft)' : 'var(--bg-control)', color: m === min ? 'var(--accent)' : 'var(--text-secondary)' }}>{m}</button>)}
          </div>
          <ul className="mt-2 divide-y divide-[color:var(--border-subtle)]">
            {plan.map(x => (
              <li key={x.id} data-sx={x.off ? 'off' : x.n} className="py-2.5 flex items-baseline justify-between gap-3 text-[15px]">
                <span className="min-w-0 leading-snug break-words" style={x.off ? { color: 'var(--text-muted)', textDecoration: 'line-through' } : undefined}>{x.name}</span>
                <span className="num shrink-0 text-[14px] t-sec">{x.off ? RQ('не сегодня', 'not today') : x.n < x.all ? x.all + '\u00a0→\u00a0' + i18p("plural.sets", x.n) : i18p("plural.sets", x.n)}</span>
              </li>))}
          </ul></>}
          <p className="num mt-1 text-[13px] t-sec leading-snug">{over ? tpl(RQ('Короче не получится: около {m} мин.', 'It can\'t get shorter: about {m} min.'), { m: round5(est) }) + ' ' : ''}{RQ('Программа не изменится, в следующий раз всё будет как обычно.', 'Your program stays the same, next time everything is back to normal.')} <span data-basis={f.own ? 'own' : 'std'}>{basis}</span></p>
          </div>
          <div className="shrink-0 px-4 pt-3 pb-4">
          {min > 0 && <button data-sgo="1" onClick={go} className="w-full h-12 rounded-[var(--radius-control)] text-[16px] font-semibold num" style={{ ...tapStyle, ...btnPri }}>{same ? RQ('Оставить как есть', 'Keep as is') : onStart && !f.started ? tpl(RQ('Начать на {m} минут', 'Start for {m} minutes'), { m: min }) : tpl(RQ('Сократить до {m} минут', 'Shorten to {m} minutes'), { m: min })}</button>}
          {was && <button data-sback="1" onClick={back} className="mt-2 w-full h-11 rounded-[var(--radius-control)] text-[15px] font-semibold bg-[var(--bg-control)] t-pri" style={btnBack}>{RQ('Вернуть полную', 'Restore full')}</button>}
          </div>
        </div>
      </div>
    </div>, document.body);
}
/* Время тренировки в карточке дня. Нажатие — сократить или вернуть полную; если сокращать нечего, это просто число */
function TimePill({ st, setSt, busy, onStart }) {
  const [open, setOpen] = useState(false), bx = busy ? busy.ex : '', bi = busy ? busy.i : -1;
  const [f, l] = useMemo(() => [shortInfo(st, busy), leftMins(st, busy)], [st, bx, bi]), s = shortOf(st);
  if (!f || !l || (!s && !(l.m > 0))) return null;
  const can = !!s || f.opts.length > 0, t = l.m > 0 ? tpl(l.started ? RQ('ещё ~{m}\u00a0мин', '~{m}\u00a0min left') : RQ('~{m}\u00a0мин', '~{m}\u00a0min'), { m: round5(l.m) }) : '';
  const txt = s ? [RQ('Короткая', 'Short'), t].filter(Boolean).join(', ') : t, cls = 'num inline-flex items-center gap-1.5 text-[13px] font-semibold';
  if (!can) return <span data-time="1" className={cls + ' h-10 t-sec'}><Icon n="timer" size={14} />{txt}</span>;
  return (<>
    <button data-shortbtn="1" data-short={s ? '1' : undefined} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={RQ('Время тренировки', 'Workout time') + ': ' + txt} className={cls + ' tap h-10 ps-3 pe-2.5 rounded-full' + (s ? '' : ' t-sec')} style={{ ...tapStyle, background: s ? 'var(--accent-soft)' : 'var(--bg-control)', color: s ? 'var(--accent)' : undefined }}><Icon n="timer" size={14} />{txt}<Icon n="chevd" size={14} /></button>
    {open && <ShortSheet st={st} setSt={setSt} busy={busy} onClose={() => setOpen(false)} onStart={onStart} />}
  </>);
}

/* ---------- Экран не гаснет во время тренировки ----------
   Держим, пока идёт подход или отдых. Четверть часа без касаний — отпускаем, чтобы не разряжать забытый телефон */
const canAwake = () => typeof navigator !== 'undefined' && 'wakeLock' in navigator;
function useAwake(on) {
  useEffect(() => {
    if (!on || !canAwake()) return;
    let lock = null, off = false, busy = false, t = 0;
    const drop = () => { const l = lock; lock = null; if (l) { try { Promise.resolve(l.release()).catch(quiet); } catch (e) { quiet(e); } } };
    const take = () => {
      if (off || lock || busy || document.visibilityState !== 'visible') return; busy = true;
      try { navigator.wakeLock.request('screen').then(l => { busy = false; if (off) { l.release().catch(quiet); return; } lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); }, () => { busy = false; }); } catch (e) { busy = false; quiet(e); }
    };
    const idle = () => { clearTimeout(t); t = setTimeout(drop, 15 * 60000); take(); }, vis = () => { if (document.visibilityState === 'visible') idle(); };
    idle(); document.addEventListener('pointerdown', idle, { passive: true }); document.addEventListener('visibilitychange', vis);
    return () => { off = true; clearTimeout(t); document.removeEventListener('pointerdown', idle); document.removeEventListener('visibilitychange', vis); drop(); };
  }, [on]);
}

