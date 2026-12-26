function loadTimer() {
  try {
    const p = JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
    const n = Date.now(), fin = v => typeof v === 'number' && isFinite(v);
    if (!p || typeof p !== 'object') return idleTimer();
    const t = { startAt: fin(p.startAt) && p.startAt <= n ? p.startAt : null, elapsedBase: fin(p.elapsedBase) && p.elapsedBase >= 0 ? p.elapsedBase : 0 };
    if (t.startAt != null && n - t.startAt + t.elapsedBase > 3 * 3600 * 1000) return idleTimer();
    return t;
  } catch (e) { return idleTimer(); }
}
/* Перерисовать раз в секунду только тот компонент, который показывает время. ms() — сколько прошло: ждём ровно до смены цифры.
   В App и LogTab не вызывать: вместе с ними пересчитывается весь экран, а это лишний расход батареи */
function useEachSecond(ms, on) {
  const [, redraw] = useState(0), get = useRef(ms);
  get.current = ms;
  useEffect(() => {
    if (!on) return;
    let id = 0;
    const next = () => { id = setTimeout(() => { redraw(n => n + 1); next(); }, 1005 - get.current() % 1000); };
    next();
    return () => clearTimeout(id);
  }, [on]);
}
const REST_MAX = 3600;
/* Свободный секундомер отдыха: считает вверх без потолка, время берётся из Date.now().
   sec и ms всегда точные на момент чтения, но сам секундомер экран не перерисовывает: для бегущих цифр есть useEachSecond */
function useStopwatch() {
  const [t, setT] = useState(loadTimer);
  const [, refresh] = useState(0);
  const ref = useRef(t);
  const seen = useShared(TIMER_KEY, () => { const nt = loadTimer(); ref.current = nt; setT(nt); });
  const commit = nt => {
    ref.current = nt;
    setT(nt);
    try { const s = JSON.stringify(nt); localStorage.setItem(TIMER_KEY, s); seen.current = s; } catch (e) { quiet(e); }
  };
  const running = t.startAt != null;
  const ms = () => { const c = ref.current; return c.elapsedBase + (c.startAt != null ? Math.max(0, Date.now() - c.startAt) : 0); };
  // через час отдых уже не считается тренировкой: один пересчёт экрана в этот момент
  useEffect(() => {
    if (!running) return;
    const left = (REST_MAX + 1) * 1000 - ms();
    if (left <= 0) return;
    const id = setTimeout(() => refresh(n => n + 1), left + 5);
    return () => clearTimeout(id);
  }, [t]);
  // возврат на вкладку и фокус окна: пересчёт сразу
  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible') refresh(n => n + 1); };
    document.addEventListener('visibilitychange', on);
    window.addEventListener('focus', on);
    window.addEventListener('pageshow', on);
    on();
    return () => { document.removeEventListener('visibilitychange', on); window.removeEventListener('focus', on); window.removeEventListener('pageshow', on); };
  }, []);
  return {
    ms, running,
    get sec() { return Math.floor(ms() / 1000); },
    toggle() {
      const c = ref.current, n = Date.now();
      if (c.startAt != null) commit({ startAt: null, elapsedBase: c.elapsedBase + Math.max(0, n - c.startAt) });
      else commit({ startAt: n, elapsedBase: c.elapsedBase });
    },
    reset() { commit(idleTimer()); },
    /* отдых идёт с момента at: сняли или вернули галочку */
    startFrom(at) { commit({ startAt: Math.min(at, Date.now()), elapsedBase: 0 }); },
    restart() { commit({ startAt: Date.now(), elapsedBase: 0 }); },
  };
}
/* Цикл подхода: ожидание → в работе (секундомер) → ожидание. Отдых ничем не ограничен: его просто засекает секундомер sw и записывает в подход */
const CYC_KEY = 'smart-training-diary-cycle';
const idleCycle = () => ({ phase: 'idle', ex: null, i: null, workStart: null, restSoFar: null, target: null, trans: false });
function loadCycle() {
  try {
    const p = JSON.parse(localStorage.getItem(CYC_KEY) || 'null'), n = Date.now(), fin = v => typeof v === 'number' && isFinite(v);
    if (!p || typeof p !== 'object') return idleCycle();
    const tg = p.target && typeof p.target.id === 'string' && Number.isInteger(p.target.i) ? { id: p.target.id, i: p.target.i } : null;
    if (p.phase === 'work' && fin(p.workStart) && p.workStart <= n && n - p.workStart < 3 * 3600 * 1000 && typeof p.ex === 'string' && Number.isInteger(p.i)) return { ...idleCycle(), phase: 'work', ex: p.ex, i: p.i, workStart: p.workStart, restSoFar: fin(p.restSoFar) ? p.restSoFar : null };
    // старая сохранённая фаза «rest» (обратный отсчёт) больше не существует: остаётся только цель следующего подхода
    return { ...idleCycle(), target: tg, trans: p.trans === true };
  } catch (e) { quiet(e); }
  return idleCycle();
}
function useSetCycle() {
  const [c, setC] = useState(loadCycle);
  const [tick, setTick] = useState(0);
  const ref = useRef(c);
  const seen = useShared(CYC_KEY, () => { const nc = loadCycle(); ref.current = nc; setC(nc); });
  const commit = nc => { ref.current = nc; setC(nc); try { const s = JSON.stringify(nc); localStorage.setItem(CYC_KEY, s); seen.current = s; } catch (e) { quiet(e); } };
  const workMs = () => { const w = ref.current; return w.phase === 'work' && w.workStart != null ? Math.max(0, Date.now() - w.workStart) : 0; };
  return {
    phase: c.phase, ex: c.ex, i: c.i, restSoFar: c.restSoFar, target: c.target, trans: !!c.trans, tick, workMs,
    get workSec() { return Math.floor(workMs() / 1000); },
    startWork(ex, i, restSoFar) { const n = Date.now(); commit({ ...idleCycle(), phase: 'work', ex, i, workStart: n, restSoFar }); },
    finishWork(target, trans) {
      const cur = ref.current, n = Date.now();
      const dur = cur.phase === 'work' && cur.workStart != null ? Math.max(0, Math.round((n - cur.workStart) / 1000)) : null;
      commit({ ...idleCycle(), target, trans: !!trans });
      setTick(t => t + 1);
      return dur;
    },
    /* упражнение заменили в программе: идущий по нему подход снимается, цель отдыха переходит на новое */
    remap(a, b) { const c0 = ref.current, tg = c0.target && c0.target.id === a ? { ...c0.target, id: b } : c0.target; if (c0.phase === 'work' && c0.ex === a) commit({ ...idleCycle(), target: tg, trans: !!c0.trans }); else if (tg !== c0.target) commit({ ...c0, target: tg }); },
    /* подход убрали или вернули — номера остальных сдвинулись: f даёт новый номер, -1 — этого подхода больше нет (идущий снимается) */
    move(id, f) {
      const c0 = ref.current, at = i => { const n = f(i); return n === undefined ? i : n; }, tn = c0.target && c0.target.id === id ? at(c0.target.i) : -1;
      const tg = tn >= 0 && tn !== c0.target.i ? { ...c0.target, i: tn } : c0.target, n = c0.phase === 'work' && c0.ex === id ? at(c0.i) : c0.i;
      if (n === -1) commit({ ...idleCycle(), target: tg, trans: !!c0.trans }); else if (n !== c0.i || tg !== c0.target) commit({ ...c0, i: n, target: tg });
    },
    cancel() { commit({ ...idleCycle(), target: ref.current.target, trans: !!ref.current.trans }); },
    aim(target) { if (ref.current.phase !== 'work') commit({ ...idleCycle(), target }); },
    clear() { commit(idleCycle()); },
  };
}
const fmtTime = s => pad(Math.floor(s / 60)) + ':' + pad(s % 60);

/* Виден ли секундомер сверху: идёт подход, отдых или отдых на паузе */
const restShown = (cyc, sw) => cyc.phase === 'work' || (!!cyc.target && (sw.running || sw.sec > 0));
/* Кольцо отдыха заполняется до обычной паузы usual, дальше остаётся полным, а время идёт. У подхода нормы по времени нет — кольцо стоит */
function RestPill({ cyc, sw, usual }) {
  const work = cyc.phase === 'work';
  useEachSecond(work ? cyc.workMs : sw.ms, work || sw.running);
  if (!restShown(cyc, sw)) return null;
  const resting = !work;
  const paused = resting && !sw.running;
  const R = 17, C = 2 * Math.PI * R;
  const sec = work ? cyc.workSec : sw.sec;
  const frac = work ? 0 : Math.min(1, sec / Math.max(10, usual || 120)), full = resting && frac >= 1;
  const ring = full ? 'var(--accent)' : 'var(--accent-mid)';
  return (
    <div data-rest={work ? 'work' : full ? 'full' : 'fill'} data-usual={work ? undefined : usual} className="sticky z-40 flex justify-center pointer-events-none mb-3" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
      <div className="enter pointer-events-auto flex items-center gap-3 rounded-full glass shadow-[0_8px_30px_var(--shadow)] ps-1.5 pe-2 py-1.5" style={{ transition: 'border-color .4s var(--ease)', border: '1px solid ' + (work || full ? 'var(--border-accent)' : 'var(--border-subtle)') }}>
        <div className="relative shrink-0" style={{ width: 42, height: 42 }} >
          <svg width="42" height="42" viewBox="0 0 42 42" style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
            <circle cx="21" cy="21" r={R} fill="none" strokeWidth="3.5" style={{ stroke: 'var(--accent-low)' }} />
            <circle cx="21" cy="21" r={R} fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} style={{ stroke: ring, opacity: frac > 0 ? 1 : 0, transition: reduceMotion() ? 'none' : 'stroke-dashoffset 1s linear, stroke .4s var(--ease)' }} />
          </svg>
          {work
            ? <span className="absolute inset-0 flex items-center justify-center" style={{ color: 'var(--accent)' }} aria-hidden="true"><Icon n="dumbbell" size={15} /></span>
            : <button onClick={() => { sw.toggle(); try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { quiet(e); } }} aria-pressed={paused} aria-label={(paused ? RQ('Продолжить отдых', 'Resume rest') : RQ('Поставить отдых на паузу', 'Pause rest')) + ' · ' + fmtTime(sec) + (full ? ', ' + RQ('обычная пауза прошла', 'your usual rest is over') : '')} className="absolute inset-0 rounded-full flex items-center justify-center" style={{ position: 'absolute', color: paused || full ? 'var(--accent)' : 'var(--text-secondary)', background: paused ? 'var(--accent-soft)' : 'transparent', transition: 'background-color .2s ease, color .2s ease', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><span key={paused ? 'p' : full ? 'f' : 'r'} className="pop flex"><Icon n={paused ? 'play' : full ? 'check' : 'pause'} size={full && !paused ? 18 : 15} sw={full && !paused ? 2.8 : undefined} /></span></button>}
        </div>
        <div className="flex flex-col leading-none pe-1" role="timer" aria-label={work ? i18t("Set {{t}}", { t: fmtTime(sec) }) : (paused ? RQ('Отдых на паузе, ', 'Rest paused, ') + fmtTime(sec) : i18t("Rest {{t}}", { t: fmtTime(sec) }))} onClick={resting ? () => sw.toggle() : undefined} style={{ cursor: resting ? 'pointer' : undefined }}>
          <span aria-hidden="true" className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: work || paused || full ? 'var(--accent)' : 'var(--text-secondary)' }}>{work ? i18t("set") : paused ? RQ('пауза', 'paused') : cyc.trans ? i18t("switch") : i18t("rest")}</span>
          <span className="num text-[20px] font-semibold tracking-tight mt-1" style={{ fontVariantNumeric: 'tabular-nums', color: work ? 'var(--accent-peak)' : paused ? 'var(--text-secondary)' : 'var(--text-primary)', transition: 'color .2s var(--ease, ease)' }} aria-live="off">{fmtTime(sec)}</span>
        </div>
        {work && <button onClick={cyc.cancel} aria-label={i18t("Cancel set")} className="w-9 h-9 rounded-full flex items-center justify-center t-mut" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="x" size={18} /></button>}
      </div>
    </div>
  );
}

function Spark({ v }) {
  if (!v || !v.length) return null;
  const W = 48, H = 18, p = 3;
  const mn = Math.min(...v), mx = Math.max(...v);
  const X = i => v.length === 1 ? W / 2 : p + (W - 2 * p) * i / (v.length - 1);
  const Y = x => mx === mn ? H / 2 : H - p - (H - 2 * p) * (x - mn) / (mx - mn);
  const d = v.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1)).join(' ');
  return (
    <svg width={W} height={H} viewBox={'0 0 ' + W + ' ' + H} role="img" aria-label={i18t("e1RM trend")} className="shrink-0">
      {v.length === 1
        ? <line x1={p} x2={W - p} y1={H / 2} y2={H / 2} strokeWidth="1.75" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
        : <path d={d} fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />}
      <circle cx={X(v.length - 1)} cy={Y(v[v.length - 1])} r="2.5" style={{ fill: 'var(--accent-peak)' }} />
    </svg>
  );
}

/* Сохранённые замены упражнения: ex.subs = [{name, mus}] (до SUB_MAX), показываются первыми в «Заменить сегодня» */
const SUB_MAX = 6;
const normSubs = a => {
  const out = [], seen = new Set();
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const name = String(x.name == null ? '' : x.name).trim().slice(0, 60), k = name.toLowerCase();
    if (!name || seen.has(k) || out.length >= SUB_MAX) return;
    seen.add(k);
    let mus = null;
    if (x.mus && typeof x.mus === 'object') { const m = {}; Object.keys(x.mus).forEach(id => { const v = Number(x.mus[id]); if (id in MUSCLES && isFinite(v) && v > 0 && v <= 200) m[id] = v; }); if (Object.keys(m).length) mus = m; }
    out.push({ name, mus });
  });
  return out;
};
const subAdd = (subs, name, mus) => {
  const n = String(name == null ? '' : name).trim().slice(0, 60), cur = normSubs(subs);
  if (!n) return { ok: false, why: 'empty', subs: cur };
  if (cur.some(s => s.name.toLowerCase() === n.toLowerCase())) return { ok: false, why: 'dup', subs: cur };
  if (cur.length >= SUB_MAX) return { ok: false, why: 'max', subs: cur };
  return { ok: true, subs: normSubs([...cur, { name: n, mus }]) };
};
const subDel = (subs, name) => normSubs(subs).filter(s => s.name.toLowerCase() !== String(name == null ? '' : name).trim().toLowerCase());
const subMusFor = (ex, name) => { const w0 = exWeights(ex.id, ex.name) || {}, prim = Object.keys(w0).sort((a, b) => w0[b] - w0[a])[0] || null; return exWeights(null, name) || (prim ? { [prim]: 100 } : null); };
