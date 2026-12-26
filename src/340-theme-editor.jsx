function ColorRow({ label, value, onChange, withAlpha }) {
  const c = parseCol(value);
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex-1 min-w-0 text-[14px]">{label}</div>
      {withAlpha && <input type="range" min="0" max="100" value={Math.round(c.a * 100)} aria-label={label + ' ' + i18t("opacity")} onChange={e => onChange(fmtCol(c.hex, e.target.value / 100))} style={{ width: 84, accentColor: 'var(--accent)' }} />}
      <input type="color" aria-label={label} value={c.hex} onChange={e => onChange(fmtCol(e.target.value, c.a))} style={{ width: 40, height: 32, padding: 0, border: '1px solid var(--border-subtle)', borderRadius: 8, background: 'transparent', flex: 'none' }} />
    </div>
  );
}

function ThemeTile({ name, base, on, onPick }) {
  return (
    <button role="radio" aria-checked={on} onClick={onPick} className="rounded-[var(--radius-control)] p-2 text-start" style={{ ...tapStyle, background: 'var(--bg-control)', border: '1.5px solid ' + (on ? 'var(--accent)' : 'transparent') }}>
      <div style={{ background: base.bg, borderRadius: 10, padding: 8, border: '1px solid ' + rgbaOf(base.text, 0.12) }}>
        <div style={{ background: base.card, borderRadius: 6, height: 26, display: 'flex', alignItems: 'center', gap: 5, padding: '0 6px' }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: base.accent, flex: 'none' }} />
          <span style={{ flex: 1, height: 4, borderRadius: 2, background: rgbaOf(base.text, 0.35) }} />
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 5 }}>{[base.accent, base.accent2, base.control, base.danger].map((c, i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: c }} />)}</div>
      </div>
      <div className="mt-2 text-[13px] font-semibold flex items-center justify-between gap-1">{name}{on && <Icon n="check" size={14} />}</div>
    </button>
  );
}

function ThemeEditor({ ui, setUi }) {
  const [more, setMore] = useState(false);
  const [share, setShare] = useState(false);
  const [txt, setTxt] = useState('');
  const vars = themeVars(ui) || deriveTokens(ui.custom.base);
  const exportJson = () => JSON.stringify({ app: 'smart-training-diary-theme', base: ui.custom.base, over: ui.custom.over, radius: ui.radius, zoom: ui.zoom });
  const setBase = (k, v) => setUi(u => { const over = { ...u.custom.over }; BASE_DEPS[k].forEach(t => { delete over[t]; }); return { ...u, theme: 'custom', custom: { base: { ...u.custom.base, [k]: v }, over } }; });
  const setOver = (t, v) => setUi(u => ({ ...u, theme: 'custom', custom: { ...u.custom, over: { ...u.custom.over, [t]: v } } }));
  const from = id => setUi(u => ({ ...u, theme: 'custom', custom: { base: { ...THEME_BASES[id] }, over: {} } }));
  const apply = () => {
    try {
      const j = JSON.parse(txt);
      if (!j || typeof j !== 'object' || !j.base) throw new Error('bad');
      setUi(u => ({ ...u, theme: 'custom', custom: { base: j.base, over: j.over || {} }, radius: j.radius || u.radius, zoom: j.zoom || u.zoom }));
      setTxt(''); notify(i18t("Theme applied"));
    } catch (e) { notify(i18t("Couldn't read the theme text")); }
  };
  const copy = async () => { const t = exportJson(); setTxt(t); try { await navigator.clipboard.writeText(t); notify(i18t("Theme copied")); } catch (e) { notify(i18t("Copy the text below")); } };
  return (
    <div className="mt-4 pt-4 border-t border-[color:var(--border-subtle)]">
      <div className="text-[13px] font-semibold">{i18t("Start from")}</div>
      <div className="flex gap-1.5 mt-2 flex-wrap">
        {[['main', i18t("Main theme")], ['dark', i18t("Dark theme")], ['light', i18t("Light theme")]].map(([id, nm]) => <button key={id} onClick={() => from(id)} className="h-9 px-3.5 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, background: 'var(--bg-control)' }}>{nm}</button>)}
      </div>
      <div className="mt-4 text-[13px] font-semibold">{i18t("Main colors")}</div>
      <div className="divide-y divide-[color:var(--border-subtle)]">
        {BASE_ROWS.map(r => <ColorRow key={r[0]} label={i18t(r[1])} value={ui.custom.base[r[0]]} onChange={v => setBase(r[0], parseCol(v).hex)} />)}
      </div>
      <div className="mt-3 text-[13px] t-sec mb-2">{i18t("Quick accent")}</div>
      <div className="flex gap-2 flex-wrap">
        {ACCENT_SWATCHES.map(c => <button key={c} aria-label={c} onClick={() => setBase('accent', c)} className="rounded-full" style={{ ...tapStyle, width: 32, height: 32, background: c, border: ui.custom.base.accent === c ? '2px solid var(--text-primary)' : '2px solid transparent', boxShadow: '0 0 0 1px var(--border-subtle)' }} />)}
      </div>
      <button onClick={() => setMore(m => !m)} aria-expanded={more} className="mt-4 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold flex items-center justify-between px-3" style={tapStyle}>{i18t("Every color in detail")}<span style={{ display: 'flex', transform: more ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
      <Reveal open={more}>{(
        <div className="mt-2">
          <div className="text-[13px] t-mut">{i18t("Changing a main color resets the fine settings that depend on it.")}</div>
          <div className="divide-y divide-[color:var(--border-subtle)]">
            {TOKEN_ROWS.map(r => <ColorRow key={r[0]} withAlpha label={i18t(r[1])} value={vars[r[0]]} onChange={v => setOver(r[0], v)} />)}
          </div>
          {Object.keys(ui.custom.over).length > 0 && <button onClick={() => setUi(u => ({ ...u, custom: { ...u.custom, over: {} } }))} className="mt-2 text-[13px] font-semibold" style={{ color: 'var(--accent)', ...tapStyle }}>{i18t("Reset fine settings")}</button>}
        </div>
      )}</Reveal>
      <button onClick={() => setShare(s => !s)} className="mt-3 text-[13px] font-semibold" style={{ color: 'var(--accent)', ...tapStyle }}>{share ? i18t("Hide theme text") : i18t("Share or import theme text")}</button>
      {share && (
        <div className="mt-2 space-y-2">
          <textarea id="theme-text" aria-label={i18t("Theme text")} value={txt} onChange={e => setTxt(e.target.value)} placeholder={i18t("Paste theme text here")} className="w-full h-24 bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3 resize-none" />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={copy} className="h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{i18t("Copy my theme")}</button>
            <button onClick={apply} disabled={!txt.trim()} className="h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={btnPri}>{i18t("Apply text")}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Напоминания: календарный файл .ics ---------- */
const ICS_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
