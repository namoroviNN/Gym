function Reveal({ open, children }) {
  const [shown, setShown] = useState(!!open);
  const [on, setOn] = useState(!!open);
  useEffect(() => {
    if (open) {
      setShown(true);
      let r2 = 0; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setOn(true)); });
      return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
    }
    setOn(false);
    const t = setTimeout(() => setShown(false), 280);
    return () => clearTimeout(t);
  }, [open]);
  if (!open && !shown) return null;
  const vis = open ? on : false;
  return <div className={'fold' + (vis ? ' open' : '')} aria-hidden={vis ? undefined : true}><div className="fold-in">{children}</div></div>;
}

/* Общее правило для всех раскрывающихся окон: нажатие на само окно (текст, пустое место) сворачивает его,
   нажатия на кнопки, поля и другие элементы управления внутри — нет */
function tapClose(ev, close) {
  try {
    if (window.getSelection && String(window.getSelection()).length) return;
    const root = ev.currentTarget;
    if (!root || !root.contains(ev.target)) return; /* клик из всплывающего окна (портал) не сворачивает */
    if (ev.target.closest && ev.target.closest('[role=dialog]') && !root.closest('[role=dialog]')) return;
    for (let el = ev.target; el && el !== root; el = el.parentElement) {
      const tag = el.tagName;
      if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|OPTION|DETAILS|CANVAS)$/.test(tag)) return;
      const role = el.getAttribute && el.getAttribute('role');
      if (role && /^(button|radio|tab|slider|switch|checkbox|link|menuitem|option|dialog|textbox|listbox|combobox)$/.test(role)) return;
      if (el.isContentEditable) return;
      if (el.hasAttribute && el.hasAttribute('data-keep')) return; /* рисунок или карта: промах мимо цели окно не сворачивает */
      if (el.hasAttribute && el.hasAttribute('tabindex') && el.tabIndex >= 0) return;
      if (window.getComputedStyle && window.getComputedStyle(el).cursor === 'pointer') return;
    }
    ev.stopPropagation(); /* вложенное окно сворачивается само, внешнее остаётся */
    close();
  } catch (e) { quiet(e); }
}

function FoldCard({ id, icon, title, sub, accent, defaultOpen, tile, tileSub, children }) {
  const [open, setOpen] = useState(!!defaultOpen), face = tile && !open;
  return (
    <section className={cardCls + " overflow-hidden" + (face ? ' tl' : '')} data-w={tile ? (open ? 'open' : 'half') : undefined} style={accent && !open ? { borderColor: 'var(--border-accent)' } : undefined}>
      <h2 className={face ? 'h-full' : undefined}><button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={id} className={face ? TILE_BTN : "w-full px-4 py-3 flex items-center gap-3 text-start"} style={tapStyle}>
        {face ? <TileFace icon={icon} title={title} sub={tileSub || sub} /> : <>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={icon} size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-tight">{title}</span>{sub && <span className="block text-[13px] leading-snug mt-0.5 num" style={{ color: accent ? 'var(--accent)' : 'var(--text-secondary)' }}>{sub}</span>}</span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span></>}
      </button></h2>
      <div id={id} className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-4 pb-4" onClick={open ? (ev => tapClose(ev, () => setOpen(false))) : undefined}>{children}</div></div></div>
    </section>
  );
}

