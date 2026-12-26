/* Встроенная панель, которая раскрывается и сворачивается одинаково (как карточки): высота + прозрачность, затем размонтирование */
/* Пояснение термина по нажатию: подчёркнутое слово открывает короткую подсказку, любой тап мимо или прокрутка её закрывают */
const E1 = () => RQ('Расч. максимум', 'e1RM');
const TERMS = {
  rir: () => [RQ('Запас повторений', 'Reps in reserve (RIR)'), RQ('Сколько ещё повторений вы могли бы сделать после подхода. 0 — до отказа, 1–2 — тяжело, но с запасом. Если все подходы на верхней границе повторов с запасом 1 и больше, приложение предложит прибавить вес.', 'How many more reps you could have done after the set. 0 means to failure, 1–2 means hard with a little left. When all sets reach the top of the rep range with 1 or more in reserve, the app suggests adding weight.')],
  e1: () => [RQ('Расчётный максимум', 'Estimated one-rep max (e1RM)'), RQ('Вес, который вы подняли бы на 1 раз. Считается по рабочему подходу: вес × (1 + повторы / 30). Так можно сравнивать подходы с разным весом и повторами.', 'The weight you could lift for a single rep, estimated from a working set: weight × (1 + reps / 30). It lets you compare sets with different weights and reps.')],
};
function TermTip({ id, label, className }) {
  const [pos, setPos] = useState(null);
  useBack(() => setPos(null), !!pos, 3);
  const ref = useRef(null);
  useEffect(() => {
    if (!pos) return;
    const close = e => { if (ref.current && ref.current.contains(e.target)) return; setPos(null); };
    const off = () => setPos(null);
    document.addEventListener('pointerdown', close, true); window.addEventListener('scroll', off, true); window.addEventListener('resize', off);
    return () => { document.removeEventListener('pointerdown', close, true); window.removeEventListener('scroll', off, true); window.removeEventListener('resize', off); };
  }, [pos]);
  const toggle = e => {
    e.stopPropagation();
    if (pos) { setPos(null); return; }
    try {
      const r = ref.current.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
      const w = Math.min(300, vw - 32), left = Math.max(16, Math.min(r.left + r.width / 2 - w / 2, vw - 16 - w));
      const up = vh - r.bottom < 200;
      setPos(up ? { left, w, bottom: vh - r.top + 8 } : { left, w, top: r.bottom + 8 });
    } catch (err) { quiet(err); }
  };
  const [title, text] = TERMS[id]();
  return (
    <>
      <button ref={ref} type="button" onClick={toggle} aria-expanded={!!pos} aria-label={title} className={className || ''} style={{ textDecorationLine: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: 3, textDecorationThickness: 1.5, touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>{label}</button>
      {pos && ReactDOM.createPortal(
        <div role="tooltip" className="pop fixed z-50 p-3.5 rounded-[var(--radius-control)] text-start" style={{ left: pos.left, width: pos.w, top: pos.top, bottom: pos.bottom, background: 'var(--bg-card)', border: '1px solid var(--border-accent)', boxShadow: '0 10px 30px var(--shadow)' }}>
          <div className="text-[14px] font-semibold t-pri">{title}</div>
          <div className="text-[14px] t-sec leading-snug mt-1 font-normal normal-case tracking-normal">{text}</div>
        </div>, document.body)}
    </>
  );
}

/* Перетаскивание пальцем за ручку ≡ — тот же жест и вид, что у упражнений в дневнике.
   Работает и на странице, и внутри прокручиваемого окна (ищет ближайший прокручиваемый блок). */
/* Новый порядок для части упражнений дня (в дневнике виден не всегда весь день): остальные остаются на своих местах */
/* Сдвиг элемента на одну позицию (для кнопок «Выше / Ниже» — альтернатива жестам) */
const swapOrder = (ids, id, dir) => { const a = ids.slice(), i = a.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= a.length) return null; [a[i], a[j]] = [a[j], a[i]]; return a; };
const MoveBtns = ({ ids, id, onMove, size }) => { const i = ids.indexOf(id), last = ids.length - 1, b = (dir, dis, lab) => <button type="button" role="menuitem" aria-label={lab} disabled={dis} onClick={() => onMove(dir)} className={'flex-1 flex items-center justify-center gap-1.5 font-medium t-pri ' + (size === 'sm' ? 'h-10 text-[13px]' : 'h-12 text-[15px]')} style={{ ...tapStyle, opacity: dis ? 0.35 : 1 }}><span className="flex" style={{ transform: dir < 0 ? 'none' : 'rotate(180deg)' }}><Icon n="arrowup" size={16} /></span>{lab}</button>; return <div className="flex divide-x divide-[color:var(--border-subtle)]">{b(-1, i <= 0, RQ('Выше', 'Move up'))}{b(1, i < 0 || i >= last, RQ('Ниже', 'Move down'))}</div>; };
/* Невидимые «Выше / Ниже»: появляются только при управлении с клавиатуры и доступны экранному диктору */
const SrMove = ({ ids, id, onMove, label }) => { const i = ids.indexOf(id); if (ids.length < 2) return null; const b = (dir, dis, lab) => dis ? null : <button type="button" onClick={e => { e.stopPropagation(); onMove(dir); }} className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:top-2 focus:h-9 focus:px-3 focus:rounded-full focus:text-[13px] focus:font-semibold" style={{ insetInlineEnd: dir < 0 ? 110 : 8, background: 'var(--accent)', color: 'var(--on-accent)' }}>{lab + (label ? ': ' + label : '')}</button>; return <>{b(-1, i <= 0, RQ('Выше', 'Move up'))}{b(1, i < 0 || i >= ids.length - 1, RQ('Ниже', 'Move down'))}</>; };
const reorderSub = (list, order) => { const inSub = new Set(order); let k = 0; return list.map(y => { if (!inSub.has(y.id)) return y; const want = order[k++]; return list.find(z => z.id === want) || y; }); };
const HOLD_KEY = 'diary-hold-hint', SWIPE_KEY = 'diary-swipe-hint', TIPS_OFF = 'diary-gesture-tips-off';
const swipeHint = () => { try { return !localStorage.getItem(SWIPE_KEY); } catch (e) { return false; } };
const tipsOff = () => { try { return !!localStorage.getItem(TIPS_OFF); } catch (e) { return true; } };
/* Подсказка о жестах: показывается, пока жест ни разу не использован; закрывается крестиком навсегда */
function GestureTip({ hold, swipe }) {
  const [off, setOff] = useState(tipsOff);
  const h = hold && holdHint(), sw = swipe && swipeHint();
  if (off || (!h && !sw)) return null;
  const close = () => { setOff(true); try { localStorage.setItem(TIPS_OFF, '1'); } catch (e) { quiet(e); } };
  return (
    <div className="enter flex items-start gap-2.5 rounded-[var(--radius-control)] ps-3 pe-1.5 py-2" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-accent)' }} role="note">
      <span className="shrink-0 mt-0.5 flex" style={{ color: 'var(--accent)' }}><Icon n="hand" size={16} /></span>
      <span className="flex-1 min-w-0 text-[13px] leading-snug">
        {h && <span className="block">{RQ('Удерживайте упражнение, чтобы поменять порядок.', 'Press and hold an exercise to reorder.')}</span>}
        {sw && <span className="block">{RQ('Смахните подход влево, чтобы удалить его.', 'Swipe a set left to delete it.')}</span>}
      </span>
      <button aria-label={i18t("Close")} onClick={close} className="tap shrink-0 w-10 h-10 -my-1 rounded-full flex items-center justify-center t-sec" style={tapStyle}><Icon n="x" size={14} /></button>
    </div>
  );
}
const holdHint = () => { try { return !localStorage.getItem(HOLD_KEY); } catch (e) { return false; } };
