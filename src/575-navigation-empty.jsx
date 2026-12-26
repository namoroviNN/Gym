/* повторное нажатие на открытую вкладку внизу закрывает вложенный экран и возвращает на главный экран вкладки (как в iOS); если вложенного нет — работает smartTop */
function usePopToRoot(nested, back) {
  const ref = useRef(back); ref.current = back;
  useEffect(() => {
    if (!nested) return;
    const f = () => ref.current();
    navBus.pop = f;
    return () => { if (navBus.pop === f) navBus.pop = null; };
  }, [nested]);
}
/* Повторное нажатие на активную вкладку: сначала к началу текущего раздела (тренировки, блока, дня), затем в самый верх */
function smartTop() {
  try {
    const y = window.scrollY || 0;
    if (y < 4) return;
    const main = document.getElementById('main');
    if (!main) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    let els = [...main.querySelectorAll('[data-sec]')];
    if (!els.length) els = [...main.querySelectorAll('section')].filter(e => !(e.parentElement && e.parentElement.closest('section')));
    const off = 12;
    let target = null;
    els.forEach(e => { const top = e.getBoundingClientRect().top + y; if (top <= y + off + 2 && (target === null || top > target)) target = top; });
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = top => window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    if (target !== null && y - (target - off) > 24) go(target - off); else go(0);
  } catch (e) { try { window.scrollTo(0, 0); } catch (x) {} }
}
function Ghost({ kind }) {
  const c = 'var(--accent)', m = 'var(--text-muted)';
  if (kind === 'trend') return (
    <svg viewBox="0 0 240 90" width="100%" height="90" aria-hidden="true" style={{ display: 'block' }}>
      {[20, 45, 70].map(y => <line key={y} x1="0" x2="240" y1={y} y2={y} stroke={m} strokeWidth="1" opacity=".25" />)}
      <path d="M6 30 C40 34 60 28 90 42 S150 52 180 58 S220 66 234 70" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" opacity=".55" />
      {[[6, 26], [48, 36], [92, 40], [130, 50], [176, 56], [234, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={c} opacity=".35" />)}
    </svg>
  );
  if (kind === 'bars') return (
    <svg viewBox="0 0 240 90" width="100%" height="90" aria-hidden="true" style={{ display: 'block' }}>
      {[28, 40, 34, 52, 46, 62, 58, 74].map((h, i) => <rect key={i} x={8 + i * 29} y={86 - h} width="20" height={h} rx="5" fill={c} opacity={0.18 + i * 0.06} />)}
    </svg>
  );
  return (
    <svg viewBox="0 0 240 90" width="100%" height="90" aria-hidden="true" style={{ display: 'block' }}>
      {[8, 38, 68].map((y, i) => <g key={y} opacity={0.5 - i * 0.12}><rect x="0" y={y} width="240" height="22" rx="8" fill={m} opacity=".25" /><rect x="10" y={y + 7} width={90 - i * 14} height="8" rx="4" fill={c} opacity=".6" /><rect x="190" y={y + 7} width="38" height="8" rx="4" fill={m} opacity=".6" /></g>)}
    </svg>
  );
}
function EmptyState({ icon, ghost, title, text, action, onAction, card }) {
  const body = (
    <div className="text-center py-2">
      {ghost && <div className="px-2 mb-4" style={{ maskImage: 'linear-gradient(180deg,#000 55%,transparent)', WebkitMaskImage: 'linear-gradient(180deg,#000 55%,transparent)' }}><Ghost kind={ghost} /></div>}
      {!ghost && icon && <span className="mx-auto mb-3 w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={icon} size={22} /></span>}
      <div className="text-[16px] font-semibold">{title}</div>
      {text && <p className="text-[14px] t-sec mt-1 leading-snug max-w-[320px] mx-auto">{text}</p>}
      {action && <button onClick={onAction} className="mt-4 h-11 px-5 rounded-full text-[15px] font-semibold inline-flex items-center gap-2" style={btnPri}>{action}</button>}
    </div>
  );
  return card ? <section className={cardCls + " p-5"}>{body}</section> : body;
}

