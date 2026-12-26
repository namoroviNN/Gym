/* Диалоги: фокус внутрь, Esc закрывает верхний, Tab не выходит за пределы, фокус возвращается */
/* Клавиша «Готово» или «Найти» на клавиатуре телефона убирает клавиатуру: в однострочных полях она раньше ничего не делала.
   Поле со своим действием по Enter сначала выполняет его. Многострочных комментариев это не касается: у них нет enterKeyHint */
function useEnterDone() {
  useEffect(() => {
    const k = e => { const t = e.target; if (e.key !== 'Enter' || e.isComposing || !t || !t.getAttribute || !t.getAttribute('enterkeyhint')) return; if (t.tagName === 'TEXTAREA') e.preventDefault(); t.blur(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
}
function useDialogFocus(onClose) {
  useBack(onClose, !!onClose, 2);
  useEffect(() => {
    let el = null, prev = null;
    const top = () => { const a = document.querySelectorAll('[role="dialog"][aria-modal="true"]'); return a[a.length - 1] || null; };
    try {
      prev = document.activeElement; el = top();
      if (el) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    } catch (e) { quiet(e); }
    const key = e => {
      try {
        if (!el || !el.isConnected || top() !== el) return;
        if (e.key === 'Escape') { e.stopPropagation(); if (onClose) onClose(); return; }
        if (e.key !== 'Tab') return;
        const f = Array.from(el.querySelectorAll('button:not([disabled]),input:not([disabled]),select,textarea,a[href],[tabindex]:not([tabindex="-1"])')).filter(x => x.getClientRects().length > 0);
        if (!f.length) { e.preventDefault(); return; }
        const a = document.activeElement, first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (a === first || a === el)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (a === last || a === el)) { e.preventDefault(); first.focus(); }
      } catch (err) { quiet(err); }
    };
    /* Список, который помещается целиком, сам не прокручивается, и айфон отдаёт движение пальца странице под окном */
    const still = ev => {
      try {
        const t = ev.target, box = ev.touches.length === 1 && ev.cancelable && t.closest && t.closest('.overflow-y-auto');
        if (box && box.scrollHeight <= box.clientHeight + 1 && t !== document.activeElement && !t.closest('input[type=range],.overflow-x-auto')) ev.preventDefault();
      } catch (err) { quiet(err); }
    };
    if (el) el.addEventListener('touchmove', still, { passive: false });
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); if (el) el.removeEventListener('touchmove', still); try { if (prev && prev.isConnected && prev.focus) prev.focus({ preventScroll: true }); } catch (err) { quiet(err); } };
  }, []);
}
function SubPanel({ ex, onPick, onClose, onSave, onForget }) {
  useBack(onClose);
  const [name, setName] = useState('');
  const [rem, setRem] = useState(false);
  const boxRef = useRef(null);
  const w0 = exWeights(ex.id, ex.name) || {};
  const prim = Object.keys(w0).sort((a, b) => w0[b] - w0[a])[0] || null;
  const saved = normSubs(ex.subs), savedKeys = new Set(saved.map(s => s.name.toLowerCase()));
  const alts = (prim && ALTS[prim] ? ALTS[prim] : []).map(a => [i18t(a[0]), a[1]]).filter(a => a[0].toLowerCase() !== String(ex.name).toLowerCase() && !savedKeys.has(a[0].toLowerCase())).slice(0, 5);
  const pick = (n, m) => { if (rem && onSave) onSave(n, m); onPick(n, m); };
  const custom = () => { const n = name.trim(); if (!n) return; pick(n, subMusFor(ex, n)); };
  const chip = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
  return (
    <div ref={boxRef} className="enter mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3" style={{ scrollMarginTop: 'calc(env(safe-area-inset-top, 0px) + 76px)' }}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-[13px] font-semibold min-w-0 truncate">{i18t("Swap for today")}{prim ? ' · ' + MUSCLES[prim] : ''}</div>
        <button aria-label={i18t("Close swap panel")} onClick={onClose} className="w-8 h-8 flex items-center justify-center t-sec"><Icon n="x" size={16} /></button>
      </div>
      <div className="mt-2 flex gap-2">
        <input aria-label={i18t("Custom exercise name")} id={'sub-' + ex.id} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3" enterKeyHint="done" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={RQ('Найти или вписать своё', 'Find or type your own')} value={name} onFocus={() => setTimeout(() => { try { if (boxRef.current) boxRef.current.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { quiet(e); } }, 250)} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') custom(); }} />
        <button onClick={custom} disabled={!name.trim()} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("OK")}</button>
      </div>
      <LibSuggest q={name} ex={ex} skip={[ex.name]} onPick={l => pick(i18t(l.name), l.w || subMusFor(ex, i18t(l.name)))} />
      {!name.trim() && saved.length > 0 && (
        <div className="mt-2">
          <div className="text-[13px] t-mut mb-1.5">{i18t("My swaps")}</div>
          <div className="flex flex-wrap gap-2">{saved.map(s => (
            <span key={s.name} className="inline-flex items-center rounded-full max-w-full" style={chip}>
              <button onClick={() => onPick(s.name, s.mus || subMusFor(ex, s.name))} className="h-9 ps-3 pe-2 text-[13px] font-semibold min-w-0 truncate" style={{ touchAction: 'manipulation' }}>{s.name}</button>
              {onForget && <button aria-label={i18t("Remove saved swap") + ': ' + s.name} onClick={() => onForget(s.name)} className="w-8 h-9 flex items-center justify-center shrink-0" style={{ touchAction: 'manipulation' }}><Icon n="x" size={13} /></button>}
            </span>
          ))}</div>
        </div>
      )}
      {!name.trim() && alts.length > 0 && <div className="mt-2">{saved.length > 0 && <div className="text-[13px] t-mut mb-1.5">{i18t("Suggestions")}</div>}<div className="flex flex-wrap gap-2">{alts.map(a => <button key={a[0]} onClick={() => pick(a[0], a[1])} className="h-9 px-3 rounded-full text-[13px] font-semibold" style={chip}>{a[0]}</button>)}</div></div>}
      {onSave && (
        <button role="switch" aria-checked={rem} onClick={() => setRem(r => !r)} className="mt-2 h-9 flex items-center gap-2 text-[13px] font-semibold" style={{ color: rem ? 'var(--accent)' : 'var(--text-secondary)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
          <span className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: rem ? 'var(--accent)' : 'transparent', border: '1.5px solid ' + (rem ? 'var(--accent)' : 'var(--text-muted)'), color: 'var(--on-accent)' }}>{rem && <Icon n="check" size={13} sw={3} />}</span>
          {i18t("Remember this swap")}
        </button>
      )}
    </div>
  );
}
function SubsEditor({ ex, onChange }) {
  const [v, setV] = useState('');
  const saved = normSubs(ex.subs);
  const add = nm => {
    const n = typeof nm === 'string' ? nm : v, r = subAdd(ex.subs, n, subMusFor(ex, n));
    if (!r.ok) { if (r.why === 'max') notify(i18t("Up to {{n}} saved swaps per exercise", { n: SUB_MAX })); else if (r.why === 'dup') notify(i18t("Already saved")); return; }
    onChange(r.subs); setV('');
  };
  return (
    <div>
      <div className="text-[13px] t-mut px-1 mb-1.5">{i18t("Saved swaps")}</div>
      {saved.length > 0 && <div className="flex flex-wrap gap-2 mb-1.5">{saved.map(s => (
        <span key={s.name} className="inline-flex items-center rounded-full max-w-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>
          <span className="h-8 ps-3 pe-1.5 text-[13px] font-semibold flex items-center min-w-0 truncate">{s.name}</span>
          <button aria-label={i18t("Remove saved swap") + ': ' + s.name} onClick={() => onChange(subDel(ex.subs, s.name))} className="w-8 h-8 flex items-center justify-center shrink-0" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="x" size={13} /></button>
        </span>
      ))}</div>}
      <LibSuggest up q={v} ex={ex} limit={5} skip={[ex.name, ...saved.map(x => x.name)]} onPick={l => add(i18t(l.name))} />
      <div className="flex gap-2">
        <input id={'subadd-' + ex.id} aria-label={i18t("Add a swap")} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3" enterKeyHint="done" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={i18t("Swap name")} value={v} onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add(); }} />
        <button aria-label={i18t("Add a swap")} onClick={add} disabled={!v.trim()} className="w-10 h-10 rounded-[var(--radius-control)] flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="plus" size={16} /></button>
      </div>
      <div className="text-[13px] t-mut mt-1.5 px-1">{i18t("Saved swaps show up first in “Swap for today”.")}</div>
    </div>
  );
}

/* Поле веса: в стейте всегда кг; в lbs показывает и принимает фунты (черновик живёт, пока поле в фокусе) */
/* onLeave — вышли из поля, что-то в нём изменив */
function WInput({ kg, onKg, onLeave, ...rest }) {
  const [draft, setDraft] = useState(null);
  const imp = wUnit() === 'lbs';
  const shown = draft != null ? draft : (kg === '' || kg == null ? '' : (imp ? (num(kg) > 0 ? String(Math.round(num(kg) * KG_LBS * 2) / 2).replace('.', ',') : '') : kg));
  return <input {...rest} inputMode="decimal" value={shown} onFocus={selAll} onBlur={() => { if (draft != null && onLeave) onLeave(); setDraft(null); }} onChange={ev => {
    const t = cleanW(ev.target.value);
    setDraft(t);
    if (!imp) { onKg(t); return; }
    const k = parseWeightInput(t, 'lbs');
    onKg(t === '' || !(k > 0) ? '' : kgStr(k));
  }} />;
}
function UnitsSwitch({ st, setSt }) {
  const cur = st.units === 'imperial' ? 'imperial' : 'metric';
  return (
    <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Measurement system")}>
      {[['metric', i18t("Metric"), i18t("kg · ml")], ['imperial', i18t("Imperial"), 'lbs · fl oz']].map(([k, a, b]) => (
        <button key={k} role="radio" aria-checked={cur === k} onClick={() => setSt(p => ({ ...p, units: k }))} className={'flex-1 h-12 rounded-[var(--radius-control)] text-[13px] font-semibold px-1 leading-tight ' + (cur === k ? 'seg-on' : 'seg-off')}>{a}<span className="block text-[12px] font-medium num" style={{ opacity: 0.8 }}>{b}</span></button>
      ))}
    </div>
  );
}
