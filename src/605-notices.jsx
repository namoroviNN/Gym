/* ---------- Сообщения приложения: нет сети, вышла новая версия ----------
   Правило: сообщения не лежат поверх управления тренировкой. Короткие встают над нижней кнопкой «Старт» (место задаёт .toast-wrap в стилях),
   в пошаговой тренировке и при открытом окне — сверху. Плашка обновления стоит в потоке страницы и во время тренировки не показывается */
const OFF_SHOW = 4500, OFF_GAP = 3 * 3600e3;
/* Сеть пропала: один раз за тренировку коротко говорим, что записи на месте. Дальше молчим: дневнику сеть не нужна.
   busy — на экране другое сообщение: оно важнее, двух сразу не показываем */
function useOffNote(busy) {
  const [on, setOn] = useState(false);
  useEffect(() => { if (busy) setOn(false); }, [busy]);
  useEffect(() => {
    let t = 0, at = 0;
    const hide = () => { clearTimeout(t); setOn(false); };
    const check = () => {
      let off = false; try { off = navigator.onLine === false && document.visibilityState !== 'hidden'; } catch (e) { quiet(e); }
      if (!off || Date.now() - at < OFF_GAP) return;
      at = Date.now(); setOn(true); clearTimeout(t); t = setTimeout(hide, OFF_SHOW);
    };
    check();
    window.addEventListener('offline', check); window.addEventListener('online', hide); document.addEventListener('visibilitychange', check);
    return () => { clearTimeout(t); window.removeEventListener('offline', check); window.removeEventListener('online', hide); document.removeEventListener('visibilitychange', check); };
  }, []);
  return on && !busy;
}
/* «Новая версия»: стоит на своём месте вверху страницы и прокручивается вместе с ней, поэтому ничего не закрывает */
function UpdatePill({ onHide }) {
  const ref = useRef(null);
  /* появилась, когда страница прокручена: Safari до iOS 27 сдвинул бы всё под пальцем на её высоту — возвращаем прокрутку на место */
  useLayoutEffect(() => { try { if (window.scrollY > 4 && !(window.CSS && window.CSS.supports && window.CSS.supports('overflow-anchor', 'auto'))) window.scrollBy(0, ref.current.offsetHeight + 12); } catch (e) { quiet(e); } }, []);
  return (
    <div ref={ref} data-update="1" className="mb-3">
      <div className="enter glass rounded-full flex items-center gap-2 ps-4 pe-1.5 py-1.5" style={{ border: '1px solid var(--border-accent)' }} role="status">
        <span className="flex shrink-0" style={{ color: 'var(--accent)' }}><Icon n="download" size={16} /></span>
        <span className="flex-1 min-w-0 text-[14px] font-medium leading-snug">{RQ('Новая версия', 'New version')}</span>
        <button onClick={() => { try { window.location.reload(); } catch (e) { quiet(e); } }} className="shrink-0 h-9 px-4 rounded-full text-[14px] font-semibold" style={btnPri}>{RQ('Обновить', 'Reload')}</button>
        <button aria-label={i18t("Close")} onClick={onHide} className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center t-sec" style={tapStyle}><Icon n="x" size={14} /></button>
      </div>
    </div>
  );
}
