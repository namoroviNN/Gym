
/* ---------- Оценка правки: карточка над вкладками и четыре шкалы программы ---------- */
function AimPick({ st, setSt, ask }) {
  const cur = aimOf(st);
  return (
    <div onClick={ev => ev.stopPropagation()}>
      <div className="text-[13px] t-sec mb-1.5">{ask ? RQ('Ради чего тренируетесь? От этого зависит оценка', 'What do you train for? The rating depends on it') : RQ('Оценка под вашу цель', 'Rated for your goal')}</div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }} role="radiogroup" aria-label={RQ('Цель', 'Goal')}>
        {AIMS.map(a => <button key={a} role="radio" aria-checked={cur === a} onClick={() => setSt(p => ({ ...p, aim: a }))} className="h-10 px-1 rounded-[var(--radius-control)] text-[14px] font-semibold truncate" style={{ ...tapStyle, background: cur === a ? 'var(--accent-soft)' : 'var(--bg-control)', color: cur === a ? 'var(--accent)' : 'var(--text-secondary)' }}>{aimName(a)}</button>)}
      </div>
    </div>
  );
}
function ScaleList({ prog, st }) {
  const [help, setHelp] = useState('');
  return (
    <ul className="space-y-1" data-scales="1" onClick={ev => ev.stopPropagation()}>
      {progScales(prog, st).map(x => { const on = help === x.k; return (
        <li key={x.k}>
          <button onClick={() => setHelp(on ? '' : x.k)} aria-expanded={on} className="w-full py-1.5 block text-start" style={tapStyle}>
            <span className="flex items-baseline justify-between gap-3 text-[14px]"><span className="min-w-0 font-semibold">{x.name}<span className="inline-flex ms-1.5 t-mut" style={{ verticalAlign: '-2px' }} aria-hidden="true"><Icon n="info" size={14} /></span></span><span className="shrink-0 text-[13px]" style={{ color: x.ok ? 'var(--accent)' : 'var(--text-secondary)' }}>{x.word}</span></span>
            <span className="block mt-1.5 rounded-full overflow-hidden" style={{ height: 5, background: 'var(--bg-control)' }} aria-hidden="true"><span className="block h-full rounded-full" style={{ width: Math.round(x.v * 100) + '%', background: 'var(--accent)', opacity: x.ok ? 1 : 0.55, transition: 'width var(--t-open) var(--ease)' }} /></span>
            <span className="block mt-1 text-[13px] t-sec leading-snug break-words">{x.t}</span>
          </button>
          <Reveal open={on}><p data-help={x.k} onClick={() => setHelp('')} className="mb-1.5 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] leading-snug">{scaleHelp(x.k)}</p></Reveal>
        </li>); })}
    </ul>
  );
}
const VERDICT_ICON = { up: 'trend', down: 'warn', same: 'check', na: 'info' };
function EditVerdict({ st, setSt, tab }) {
  const [card, setCard] = useState(null), [open, setOpen] = useState(false);
  const live = useRef(st), pend = useRef(null), y0 = useRef(0);
  const shown = useRef(null); shown.current = card;
  live.current = st;
  const show = () => {
    const p = pend.current, s = live.current; pend.current = null; if (!p) return;
    const now = progOf(s, p.pid); if (editSig(p.base) === editSig(now)) return;
    y0.current = window.scrollY || 0; setOpen(false);
    setCard({ k: Date.now(), pid: p.pid, base: p.base, now, prev: p.prev, aft: s, note: p.note });
  };
  useEffect(() => {
    rateBus.fn = (pid, o) => {
      const s = live.current, old = pend.current;
      if (old && old.hold && o.hold && old.pid === pid) return;
      pend.current = { pid, hold: !!o.hold, note: o.note || '', prev: s, base: o.fix ? o.fix(progOf(s, pid)) : progOf(s, pid) };
      setCard(null);
    };
    /* открыли библиотеку: карточка закрыла бы поиск. Прячем и покажем после закрытия одной оценкой со всем, что поменяют там */
    rateBus.hide = () => { const c = shown.current; if (!c || pend.current) return; pend.current = { pid: c.pid, hold: true, note: c.note, prev: c.prev, base: c.base }; setCard(null); };
    rateBus.flush = () => { if (pend.current && pend.current.hold) show(); };
    return () => { rateBus.fn = null; rateBus.hide = null; rateBus.flush = null; };
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (pend.current) { if (!pend.current.hold) show(); } else setCard(null); /* поменяли что-то ещё: «Вернуть» уже вернул бы и это */
  }, [st.program, st.programs, st.progId]);
  useEffect(() => { setCard(null); if (pend.current && pend.current.hold) pend.current = null; }, [tab]);
  const k = card && card.k, diary = tab === 'log';
  useEffect(() => {
    if (!k || open) return;
    const onS = () => { if (Math.abs((window.scrollY || 0) - y0.current) > 240) setCard(null); };
    window.addEventListener('scroll', onS, { passive: true });
    const t = diary ? setTimeout(() => setCard(null), 14000) : 0;
    return () => { window.removeEventListener('scroll', onS); clearTimeout(t); };
  }, [k, open]);
  /* на низком экране шкалы раскрываются ниже видимого — подводим к ним */
  const box = useRef(null), more = useRef(null);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => { const b = box.current, m = more.current; if (b && m && b.scrollHeight > b.clientHeight + 8) b.scrollTo({ top: Math.max(0, m.offsetTop - b.offsetTop - 8), behavior: reduceMotion() ? 'auto' : 'smooth' }); }, 260);
    return () => clearTimeout(t);
  }, [open]);
  const r = card ? rateEdit(card.base, card.now, st) : null;
  if (!r) return null;
  /* уходит только эта правка: подходы и заметки, записанные после неё, остаются */
  const back = () => { const c = card; setCard(null); if (toastBus.back) toastBus.back(editProgState(c.prev, c.pid, () => c.base), c.aft); };
  const facts = diary && !open ? r.facts.slice(0, r.tie ? 2 : 1) : r.facts;
  return (
    <section key={card.k} data-exit="" data-verdict={r.v} aria-label={RQ('Оценка правки', 'Change rating')} onClick={() => setOpen(o => !o)} className="enter glass pointer-events-auto w-full flex flex-col overflow-hidden shadow-[0_8px_30px_var(--shadow)]" style={{ border: '1px solid var(--border-accent)', maxWidth: '28rem', borderRadius: 24, maxHeight: 'min(70vh, 34rem, calc(100vh - var(--toast-b, 88px) - 84px - env(safe-area-inset-top, 0px)))' }}>
      <div ref={box} className="min-h-0 overflow-y-auto p-4 pb-0">
      <button aria-expanded={open} className="w-full flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: r.v === 'up' ? 'var(--accent-soft)' : 'var(--bg-control)', color: r.v === 'up' ? 'var(--accent)' : 'var(--text-secondary)' }}><Icon n={r.tie ? 'swap' : VERDICT_ICON[r.v]} size={19} /></span>
        <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-snug">{r.title}</span><span className="block text-[13px] t-sec leading-snug mt-0.5" style={{ overflowWrap: 'anywhere' }}>{r.did}</span></span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span>
      </button>
      <ul className="mt-3 space-y-2">
        {r.sum && <li className="text-[14px] leading-snug num"><span className="t-sec">{RQ('Подходов в неделю:', 'Sets a week:')}</span> <span className="font-semibold">{r.sum}</span></li>}
        {facts.map((f, i) => <li key={i} className="flex items-start gap-2.5 text-[14px] leading-snug"><span className="mt-0.5 shrink-0 flex" style={{ color: f.s > 0 ? 'var(--accent)' : 'var(--text-muted)' }}><Icon n={f.s > 0 ? 'plus' : f.s < 0 ? 'minus' : 'dot'} size={15} /></span><span className="min-w-0 break-words">{f.t}</span></li>)}
        {r.tip && (!diary || open) && <li className="text-[14px] leading-snug break-words"><span className="font-semibold">{RQ('Что можно сделать:', 'What you can do:')}</span> {r.tip}</li>}
        {card.note && <li className="text-[13px] t-sec leading-snug break-words">{card.note}</li>}
      </ul>
      {!aimOf(st) && !diary && !open && <div className="mt-3"><AimPick st={st} setSt={setSt} ask /></div>}
      <div ref={more}><Reveal open={open}><div className="pt-4 space-y-4"><div className="text-[14px] font-semibold">{RQ('Вся программа теперь', 'The whole program now')}</div><ScaleList prog={card.now} st={st} /><AimPick st={st} setSt={setSt} ask={!aimOf(st)} /></div></Reveal></div>
      </div>
      <div className="shrink-0 px-4 pt-3 pb-4 grid grid-cols-2 gap-2" onClick={ev => ev.stopPropagation()}>
        <button onClick={back} className="h-11 px-2 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-pri" style={btnBack}>{RQ('Вернуть', 'Undo')}</button>
        <button onClick={() => setCard(null)} className="h-11 px-2 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{RQ('Оставить', 'Keep')}</button>
      </div>
    </section>
  );
}
