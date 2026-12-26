/* Свёрнутый блок-плитка: значок, название, одна цифра */
function TileFace({ icon, title, sub, wide }) {
  const ic = <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n={icon} size={20} /></span>;
  const tx = <><span className="block w-full text-[15px] font-semibold leading-tight" style={{ overflowWrap: 'break-word', hyphens: 'auto', WebkitHyphens: 'auto' }}>{title}</span>{sub ? <span className="mt-0.5 block w-full text-[14px] t-sec num leading-snug" style={{ overflowWrap: 'break-word' }}>{sub}</span> : null}</>;
  return wide ? <span className="w-full flex items-center gap-3">{ic}<span className="flex-1 min-w-0">{tx}</span><span className="shrink-0 flex t-mut"><Icon n="chevd" size={18} /></span></span> : <>{ic}<span className="mt-2 block w-full">{tx}</span></>;
}
const TILE_BTN = 'w-full h-full px-3.5 py-3 flex flex-col items-start text-start';
function Acc({ id, tile, title, icon, sum, open, onToggle, children }) {
  const rowRef = useRef(null), colRef = useRef(null), touched = useRef(false), boxRef = useRef(null), prevH = useRef(0);
  useEffect(() => {
    if (!touched.current) return;
    try { const el = open ? colRef.current : rowRef.current; if (el) el.focus({ preventScroll: true }); } catch (e) { quiet(e); }
  }, [open]);
  /* Высота блока плавно меняется между свёрнутым и раскрытым видом — так же, как у остальных раскрывающихся карточек */
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!touched.current || !box || reduceMotion()) return;
    animateHeight(box, prevH.current);
  }, [open]);
  const tog = () => { touched.current = true; try { prevH.current = boxRef.current ? boxRef.current.offsetHeight : 0; } catch (e) { quiet(e); } onToggle(); };
  if (!open && tile) return (
    <section ref={boxRef} className={cardCls + ' h-full' + (touched.current ? ' enter' : '')} data-acc={id}>
      <h2 className="h-full"><button ref={rowRef} onClick={tog} aria-expanded={false} className={TILE_BTN} style={tapStyle}><TileFace icon={icon} title={title} sub={sum} wide={tile === 'wide'} /></button></h2>
    </section>
  );
  if (!open) return (
    <section ref={boxRef} className={cardCls + (touched.current ? ' enter' : '')} data-acc={id}>
      <h2><button ref={rowRef} onClick={tog} aria-expanded={false} className="w-full min-h-14 px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        {icon && <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={icon} size={17} /></span>}
        <span className="flex-1 min-w-0 flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="text-[16px] font-semibold leading-tight" style={{ overflowWrap: 'anywhere' }}>{title}</span>
          {sum ? <span className="text-[13px] t-sec num">{sum}</span> : null}
        </span>
        <span className="shrink-0 flex t-mut"><Icon n="chevd" size={20} /></span>
      </button></h2>
    </section>
  );
  /* Открытый блок сворачивается нажатием на сам блок (заголовок, текст, пустое место), а не на элементы управления внутри */
  const onBlock = ev => tapClose(ev, tog);
  return (
    <div ref={boxRef} className="enter relative" data-acc={id} onClick={onBlock} style={{ cursor: 'default' }}>
      <button ref={colRef} onClick={tog} aria-expanded={true} aria-label={i18t("Collapse: {{t}}", { t: title })} className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:right-2 focus-visible:top-2 focus-visible:z-10 focus-visible:px-3 focus-visible:h-9 focus-visible:rounded-full focus-visible:bg-[var(--bg-control)] text-[13px] font-semibold">{i18t("Collapse: {{t}}", { t: title })}</button>
      {children}
      <div className="mt-1 h-6 flex items-center justify-center t-mut" aria-hidden="true"><span className="flex" style={{ transform: 'rotate(180deg)' }}><Icon n="chevd" size={16} /></span></div>
    </div>
  );
}

/* ---------- Мотивация: рекорды, серия недель, итоги месяца ---------- */
const bestE1Before = (logs, exId, skipKey) => {
  let b = 0;
  Object.keys(logs || {}).forEach(k => {
    if (k === skipKey || k.split('|')[2] !== exId) return;
    ((logs[k] && logs[k].sets) || []).forEach(x => { if (x && x.done && !isWarmupSet(x)) { const w = num(x.w), r = num(x.r); if (w > 0 && r > 0) b = Math.max(b, e1rm(w, r)); } });
  });
  return b;
};
const _wsMemo = { st: null, t: '', v: null };
