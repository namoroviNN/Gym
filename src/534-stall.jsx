/* ---------- Вес стоит на месте ----------
   Сравниваются тренировки одинаковой недели (тяжёлая с тяжёлой), по весу вместе с повторениями. Разгрузка, облегчённые и короткие тренировки,
   замены на день и дни с дискомфортом не в счёт. Рост в любой другой неделе снимает подсказку. st.stall[id]:
   from — с какой тренировки считать заново, tried — что уже пробовали, cut и xset — действующие изменения, hide — когда строку закрыли, g — хват. */
const STX = { m: null };
const stallRec = (st, id) => { const r = st && st.stall && typeof st.stall === 'object' ? st.stall[id] : null; return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; };
const curOrd = st => st.cycle * 10 + st.week;
const stallSession = lg => {
  const ss = ((lg && lg.sets) || []).filter(x => x && x.done && !isWarmupSet(x) && num(x.w) > 0 && num(x.r) > 0); if (ss.length < 2) return null;
  const w = Math.max(...ss.map(x => num(x.w))), b = ss.reduce((a, x) => e1rm(num(x.w), num(x.r)) > e1rm(num(a.w), num(a.r)) ? x : a);
  return { w, e1: e1rm(num(b.w), num(b.r)), bw: num(b.w), br: num(b.r), reps: ss.filter(x => num(x.w) === w).map(x => num(x.r)), all: ss.map(x => num(x.r)), rir: ss.map(x => typeof x.rir === 'number' ? x.rir : 2), d: ss[ss.length - 1].d || '' };
};
/* Рост: больше расчётный максимум или, при не меньшем весе, больше повторений в тех же подходах */
const grewFrom = (b, a) => { const n = Math.min(a.reps.length, b.reps.length), sum = x => x.reps.slice(0, n).reduce((t, r) => t + r, 0); return b.e1 > a.e1 * 1.005 || b.w > a.w && sum(b) >= sum(a) || b.w === a.w && b.reps.length >= a.reps.length && sum(b) > sum(a); };
const weekKind = w => { const k = WEEKS[w - 1]; return k && k.type !== 'deload' ? k.type + ':' + k.lo + '-' + k.hi : ''; };
/* Карточка перерисовывается с секундомером, поэтому разбор хранится, пока записи и настройки те же */
const _stMemo = new WeakMap();
function stallOf(st, e) {
  let m = _stMemo.get(st.logs); if (!m) { m = new Map(); _stMemo.set(st.logs, m); }
  const k = [e.id, st.cycle, st.week].join('|'), dep = [st.stall, st.program, st.deloads, st.grips, st.aim, st.per, CUR.code, today()], c = m.get(k);
  if (c && c.dep.every((x, i) => x === dep[i])) return c.r;
  const r = stallCalc(st, e); m.set(k, { dep, r }); return r;
}
function stallCalc(st, e) {
  const kind = weekKind(st.week), rec = stallRec(st, e.id), now = curOrd(st), T = today(), ent = st.logs[lk(st.cycle, st.week, e.id)] || {};
  if (!kind || isDl(st, st.cycle, st.week) || ent.sub || ent.light || st.demo) return null;
  if (rec.hide && T < addDays(rec.hide, 28)) return null;
  const g = gripOf(st, e), logs = gripSt(st, e).logs, dl = dlKeys(st), from = (rec.g || '') === g && rec.from > 0 ? rec.from : 0, by = {};
  Object.keys(logs).forEach(k => {
    const p = k.split('|'); if (p[2] !== e.id) return;
    const o = +p[0] * 10 + +p[1], lg = logs[k], kk = weekKind(+p[1]);
    if (!kk || !(o < now) || o < from || !lg || lg.sub || lg.light || lg.cut || lg.off || lg.discomfort || dl.has(p[0] + '|' + p[1])) return;
    const s = stallSession(lg); if (s) (by[kk] = by[kk] || []).push({ ...s, o });
  });
  Object.values(by).forEach(a => a.sort((x, y) => x.o - y.o));
  const a = (by[kind] || []).slice(-3); if (a.length < 3) return null;
  if (grewFrom(a[1], a[0]) || grewFrom(a[2], a[0]) || grewFrom(a[2], a[1])) return null;
  if (Object.keys(by).some(k => { const x = by[k]; return k !== kind && x.length > 1 && grewFrom(x[x.length - 1], x[x.length - 2]); })) return null;
  const last = a[2]; if (last.d && dayDiff(last.d, T) > 60) return null;
  /* верх диапазона взят и план уже советует прибавить: это не застой, а повод поднять вес */
  const sg = sugFor(gripSt(st, e), e); if (sg && sg.kind === 'up') return null;
  const lo = WEEKS[st.week - 1].lo, avg = last.rir.reduce((t, x) => t + x, 0) / last.rir.length, below = last.all.some(r => r < lo), hard = avg <= 1 || below;
  const it = orderItem(e), vol = it.w ? progLoad(st.program, st).vol : {}, sets = it.main.length ? Math.round(vol[it.main[0]] || 0) : 0, few = sets > 0 && sets < VOL.good;
  const tried = Array.isArray(rec.tried) ? rec.tried : [], can = { cut: !tried.includes('cut'), set: !tried.includes('set') && !rec.xset };
  const first = !hard && few && can.set ? 'set' : can.cut ? 'cut' : can.set && !hard ? 'set' : 'swap';
  const base = Math.max(...a.map(x => x.w)), next = cutWeight(last.w, e.step), top = a.reduce((x, y) => y.e1 > x.e1 ? y : x);
  return { top, first, next, base, avg, below, lo, sets, main: it.main[0] || '', can, type: WEEKS[st.week - 1].type };
}
const cutWeight = (w, step) => { const s = step > 0 ? step : 2.5; return Math.max(s, Math.min(roundStep(w * 0.9, s), Math.round((w - s) * 100) / 100)); };
/* Действующее снижение: один полный цикл с момента нажатия, дальше приложение прибавляет от нового веса само */
const cutNow = (st, e) => { const r = stallRec(st, e.id), o = curOrd(st); return r.cut > 0 && (r.g || '') === gripOf(st, e) && o >= r.cut && o < r.cut + 10; };
const setStall = (p, id, patch) => ({ ...p, stall: { ...(p.stall || {}), [id]: { ...stallRec(p, id), ...patch } } });
const triedPlus = (p, id, k) => { const t = stallRec(p, id).tried; return [...new Set([...(Array.isArray(t) ? t : []), k])]; };
const stallCut = (p, e) => {
  const k = lk(p.cycle, p.week, e.id), lg = p.logs[k];
  /* набранные заранее веса несделанных подходов убираем: вместо них встанет новая подсказка */
  const logs = lg && Array.isArray(lg.sets) ? { ...p.logs, [k]: { ...lg, sets: lg.sets.map(x => x.done || x.was ? x : { ...x, w: '', r: '' }) } } : p.logs;
  return setStall({ ...p, logs }, e.id, { from: curOrd(p), cut: curOrd(p), g: gripOf(p, e), tried: triedPlus(p, e.id, 'cut'), hide: '' });
};
const stallAdd = (p, e) => {
  const k = lk(p.cycle, p.week, e.id), lg = p.logs[k];
  const logs = lg && Array.isArray(lg.sets) ? { ...p.logs, [k]: { ...lg, sets: [...lg.sets, { w: (lg.sets[lg.sets.length - 1] || {}).w || '', r: '', rir: 2, done: false, d: null, wu: false }] } } : p.logs;
  return setStall({ ...p, logs }, e.id, { from: curOrd(p), xset: curOrd(p), g: gripOf(p, e), tried: triedPlus(p, e.id, 'set'), hide: '' });
};
function StallNote({ st, setSt, e, day, onNew }) {
  const [open, setOpen] = useState(false), [lib, setLib] = useState(false);
  const r = stallOf(st, e); if (!r) return null;
  const pid = st.progId || 'main', dd = st.program.find(d => d.id === day.id), inProg = !!dd && dd.exercises.some(x => x.id === e.id);
  const kg = v => fW(v) + '\u00a0' + wLab();
  const pick = nx => { setLib(false); setOpen(false); const probe = replaceEx(st, pid, day.id, e.id, nx, null); rateNext(pid); setSt(p => p === st ? probe.state : replaceEx(p, pid, day.id, e.id, nx, null).state); if (navBus.remap) navBus.remap(e.id, probe.id); };
  const rows = {
    cut: { t: tpl(RQ('Сбавить до {w} и расти снова', 'Drop to {w} and build up again'), { w: kg(r.next) }), s: r.avg <= 1 ? RQ('В последних подходах почти не было запаса', 'The last sets had almost nothing in reserve') : r.below ? tpl(RQ('Повторений стало меньше {n}', 'Reps fell below {n}'), { n: r.lo }) : RQ('Шаг назад на один цикл, потом вес снова пойдёт вверх', 'One step back for a cycle, then the weight goes up again'), b: RQ('Взять', 'Do it'), go: () => { undoable(tpl(RQ('Сегодня {w}. Дальше приложение будет прибавлять само', 'Today {w}. The app will build it up from there'), { w: kg(r.next) })); setSt(p => stallCut(p, e)); } },
    set: { t: RQ('Добавить один подход', 'Add one set'), s: r.sets > 0 && r.sets < VOL.good ? tpl(RQ('Сейчас {n} в неделю: {m}', 'Now {n} a week: {m}'), { n: i18p("plural.sets", r.sets), m: lowCase(MUSCLES[r.main]) }) : RQ('Если сил хватает', 'If you have the energy'), b: RQ('Взять', 'Do it'), go: () => { undoable(RQ('Подход добавлен и в следующие тренировки', 'Set added for the next workouts too')); setSt(p => stallAdd(p, e)); } },
    swap: { t: RQ('Сменить упражнение', 'Change the exercise'), s: RQ('На похожее, для тех же мышц. Старые записи останутся', 'To a similar one for the same muscles. Old records stay'), b: RQ('Выбрать', 'Choose'), go: () => setLib(true) },
  };
  const list = [r.first, ...['cut', 'set', 'swap'].filter(k => k !== r.first && (k === 'swap' || r.can[k]))].filter(k => k !== 'swap' || inProg);
  if (!list.length) return null;
  return (
    <div data-stall={r.first} className="mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)]" onClick={ev => { ev.stopPropagation(); if (open) tapClose(ev, () => setOpen(false)); }}>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full p-3 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="equal" size={18} /></span>
        <span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold leading-snug">{RQ('Вес стоит на месте', 'The weight has stalled')}</span><span className="block num text-[13px] t-sec leading-snug">{tpl(RQ('За 3 похожие тренировки не больше {w} × {r}', 'No more than {w} × {r} in 3 similar workouts'), { w: kg(r.top.bw), r: fmtN(r.top.br) })}</span></span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
      </button>
      <Reveal open={open}><div className="px-3 pb-2">
        <ul className="divide-y divide-[color:var(--border-subtle)] border-t border-[color:var(--border-subtle)]">{list.map((k, i) => (
          <li key={k} className="py-2.5 flex items-center gap-3"><span className="min-w-0 flex-1">{i === 0 && <span className="block text-[13px] font-semibold" style={{ color: 'var(--accent)' }}>{RQ('Советуем', 'Suggested')}</span>}<span className="block num text-[14px] font-semibold leading-snug">{rows[k].t}</span><span className="block num text-[13px] t-sec leading-snug">{rows[k].s}</span></span>
            <button data-sact={k} onClick={() => { if (k !== 'swap') setOpen(false); rows[k].go(); }} className="shrink-0 h-10 px-4 rounded-full text-[14px] font-semibold" style={i === 0 ? btnPri : btnSoft}>{rows[k].b}</button></li>))}</ul>
        <button data-shide="1" onClick={() => { setOpen(false); undoable(RQ('Напомним не раньше чем через месяц', 'We won\'t remind you for a month')); setSt(p => setStall(p, e.id, { hide: today() })); }} className="w-full min-h-10 text-[13px] font-semibold t-sec" style={tapStyle}>{RQ('Не сейчас', 'Not now')}</button>
      </div></Reveal>
      {lib && <LibPanel pick={e} onClose={() => setLib(false)} onAdd={l => pick({ name: i18t(l.name), step: l.step, lib: l.id })} onAddOwn={nm => pick({ name: nm, step: 2.5 })} has={l => day.exercises.filter(x => libFor(x) === l).length} />}
    </div>
  );
}

