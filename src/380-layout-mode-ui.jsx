function ArrangeBlock({ info, on, onPick, press, children }) {
  const hd = Array.from(info.el.querySelectorAll('h2,h3,.font-semibold')).find(n => !info.host.contains(n)), nm = (hd && hd.textContent.trim().slice(0, 60)) || RQ('Блок', 'Block');
  return (<>
    <button type="button" className="arr-tap" aria-expanded={on} aria-label={nm + (info.h ? RQ(', скрыт', ', hidden') : '') + RQ('. Настроить блок', '. Adjust the block')} onClick={onPick} {...press} style={{ ...tapStyle, touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}>
      {info.h && <span className="absolute top-2 right-2 h-7 px-2.5 rounded-full inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ background: 'var(--bg-control)', color: 'var(--text-primary)' }}><Icon n="eyeoff" size={14} />{RQ('Скрыт', 'Hidden')}</span>}
    </button>
    {on && <div className="enter" style={{ position: 'relative', zIndex: 6, margin: 8 }}>{children}</div>}
  </>);
}
function ArrangeBar({ info, fm, onMove, onCfg }) {
  const i = fm.indexOf(info.key);
  const b = { ...tapStyle, width: 34, height: 34, borderRadius: 10, background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', color: 'var(--text-primary)' };
  const si = Math.max(0, ZOOMS.findIndex(z => Math.abs(z - info.s) < 0.011));
  return (
    <div role="toolbar" aria-label={i18t("Block layout")} onClick={e => e.stopPropagation()} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, padding: 6, borderRadius: 'var(--radius-control)', background: 'var(--accent-soft)', border: '1px dashed var(--border-accent)' }}>
      <button aria-label={i18t("Move up")} disabled={i <= 0} onClick={() => onMove(info.key, -1)} style={{ ...b, opacity: i <= 0 ? 0.35 : 1 }}><Icon n="chevu" size={16} /></button>
      <button aria-label={i18t("Move down")} disabled={i < 0 || i >= fm.length - 1} onClick={() => onMove(info.key, 1)} style={{ ...b, opacity: i >= fm.length - 1 ? 0.35 : 1 }}><Icon n="chevd" size={16} /></button>
      <div role="radiogroup" aria-label={i18t("Width")} style={{ display: 'flex', gap: 2, background: 'var(--bg-card)', borderRadius: 10, padding: 2 }}>
        {[['third', '⅓'], ['half', '½'], ['twothird', '⅔'], ['full', '1']].map(([w, lb]) => <button key={w} role="radio" aria-checked={info.w === w} onClick={() => onCfg(info.key, { w })} className="num" style={{ ...tapStyle, minWidth: 30, height: 30, borderRadius: 8, fontSize: 13, fontWeight: 700, background: info.w === w ? 'var(--accent)' : 'transparent', color: info.w === w ? 'var(--on-accent)' : 'var(--text-secondary)' }}>{lb}</button>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: 'var(--bg-card)', borderRadius: 10, padding: 2 }}>
        <button aria-label={i18t("Smaller")} disabled={si <= 0} onClick={() => onCfg(info.key, { s: ZOOMS[si - 1] })} style={{ ...tapStyle, width: 30, height: 30, borderRadius: 8, opacity: si <= 0 ? 0.35 : 1, fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>A−</button>
        <span className="num" style={{ fontSize: 12, minWidth: 34, textAlign: 'center', color: 'var(--text-secondary)' }}>{Math.round(info.s * 100)}%</span>
        <button aria-label={i18t("Larger")} disabled={si >= ZOOMS.length - 1} onClick={() => onCfg(info.key, { s: ZOOMS[si + 1] })} style={{ ...tapStyle, width: 30, height: 30, borderRadius: 8, opacity: si >= ZOOMS.length - 1 ? 0.35 : 1, fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>A+</button>
      </div>
      <button aria-label={info.h ? i18t("Show block") : i18t("Hide block")} aria-pressed={info.h} onClick={() => onCfg(info.key, { h: !info.h })} style={{ ...b, marginInlineStart: 'auto', color: info.h ? 'var(--danger)' : 'var(--text-primary)' }}><Icon n={info.h ? 'eyeoff' : 'eye'} size={16} /></button>
    </div>
  );
}


