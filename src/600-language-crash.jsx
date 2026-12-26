function LangModal({ onClose }) {
  const [q, setQ] = useState('');
  useLang();
  const nq = norm(q.trim());
  const list = LANGS.filter(l => !nq || norm(l.native).includes(nq) || norm(l.en).includes(nq) || norm(l.code).includes(nq));
  useDialogFocus(onClose);
  const pick = code => { setLanguage(code).then(onClose, onClose); };
  return ReactDOM.createPortal(
    <div className="veil fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.55)' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={i18t("Language")} className="enter w-full max-w-md" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card) var(--radius-card) 0 0', padding: 16, paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))', maxHeight: '82%', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[17px] font-semibold">{i18t("Language")}</h2>
          <button aria-label={i18t("Close")} onClick={onClose} className="h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={18} /></button>
        </div>
        <input id="lang-search" type="search" enterKeyHint="search" autoCorrect="off" value={q} onChange={e => setQ(e.target.value)} placeholder={i18t("Search language")} aria-label={i18t("Search language")} autoComplete="off" autoCapitalize="off" spellCheck={false} className="h-11 w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 t-pri mb-2" />
        <div role="listbox" aria-label={i18t("Language")} className="overflow-y-auto" style={{ minHeight: 0, flex: 1 }}>
          {list.length === 0 && <div className="py-6 text-center text-[14px] t-mut">{i18t("No languages found")}</div>}
          {list.map(l => {
            const on = l.code === CUR.code;
            return (
              <button key={l.code} role="option" aria-selected={on} lang={l.code} onClick={() => pick(l.code)} className="w-full min-h-[52px] py-2 px-3 rounded-[var(--radius-control)] flex items-center justify-between gap-3 text-start" style={{ background: on ? 'var(--accent-soft)' : 'transparent', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
                <span className="min-w-0">
                  <span className="block text-[16px] font-semibold truncate" style={{ color: on ? 'var(--accent)' : 'var(--text-primary)' }}>{l.native}</span>
                  <span className="block text-[13px] t-mut truncate">{l.en}{READY_RES.has(l.res) ? '' : ' · ' + i18t("Translation in progress")}</span>
                </span>
                {on && <span style={{ color: 'var(--accent)' }}><Icon n="check" size={20} /></span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>, document.body);
}
function LangRow() {
  useLang();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} aria-haspopup="dialog" className="w-full h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 flex items-center justify-between text-[15px] font-semibold t-pri" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
        <span lang={CUR.code}>{CUR.native}</span>
        <span className="t-sec flex items-center gap-1 text-[13px] font-medium num">{CUR.code}<Icon n="right" size={16} /></span>
      </button>
      {open && <LangModal onClose={() => setOpen(false)} />}
    </>
  );
}

/* ---------- Приложение ---------- */
function Crash({ error }) {
  const [armed, setArmed] = useState(false);
  const [copied, setCopied] = useState('');
  const text = String(error && (error.stack || error.message || error)).slice(0, 1200);
  const [rep2, setRep2] = useState('');
  return (
    <div className="gutter mx-auto max-w-md" style={{ paddingTop: 48 }}>
      <h1 className="h1">{i18t("The diary failed to start")}</h1>
      <p className="t-sec mt-2 text-[15px]">{i18t("Your records in the browser are untouched. Error text:")}</p>
      <pre className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 text-[13px] t-sec" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</pre>
      <div className="mt-3 flex flex-col gap-2">
        <a href={tgUrl(errReport(null, '', text))} target="_blank" rel="noopener noreferrer" role="button" data-crtg="1" onClick={() => { copyText(errReport(null, '', text).slice(0, 4000)).then(ok => setRep2(tgNote(ok) + ' ' + RQ('Или напишите на ', 'Or write to ') + APP.email)); }} className="h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold flex items-center justify-center gap-1.5 t-pri" style={{ textDecoration: 'none' }}><Icon n="send" size={16} />{RQ('Отправить отчёт в Telegram', 'Send the report via Telegram')}</a>
        {rep2 && <div className="text-[13px] t-sec select-text leading-snug" role="status" style={{ overflowWrap: 'anywhere' }}>{rep2}</div>}
        <button onClick={() => window.__recover && window.__recover('cache')} className="h-12 rounded-[var(--radius-control)] font-semibold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>{i18t("Clear cache and reload")}</button>
        <button onClick={() => { if (window.__copyData) window.__copyData().then(ok => setCopied(ok ? i18t("Data copied") : i18t("Couldn't copy"))); }} className="h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold">{copied || i18t("Copy data")}</button>
        <button onClick={() => { if (!armed) { setArmed(true); return; } window.__recover && window.__recover('data'); }} className="h-12 rounded-[var(--radius-control)] font-semibold" style={armed ? { background: 'var(--danger)', color: 'var(--on-accent)' } : { background: 'var(--danger-soft)', color: 'var(--danger)' }}>{armed ? i18t("Tap again: delete diary") : i18t("Reset diary data")}</button>
      </div>
    </div>
  );
}
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(e, info) { window.__booted = true; logErr('crash', e, info && info.componentStack ? info.componentStack.trim().split('\n').slice(0, 4).map(x => x.trim().replace(/^at /, '').split(' ')[0]).join(' < ') : ''); }
  render() { return this.state.err ? <Crash error={this.state.err} /> : this.props.children; }
}

