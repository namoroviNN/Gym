function RemindersCard({ st, setSt }) {
  const r = normRem(st.rem);
  const set = patch => setSt(p => ({ ...p, rem: normRem({ ...normRem(p.rem), ics: '', ...patch }) }));
  const saved = () => { set({ ics: today() }); setMsg(i18t("Calendar file saved. Open it to add the reminders to your calendar.")); };
  const [dl, setDl] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) { quiet(e); }
    return () => { off = true; };
  }, []);
  const save = async () => {
    if (!r.days.length && !r.weigh) { setMsg(i18t("Pick at least one workout day or turn on the weigh-in reminder")); return; }
    const text = buildIcs(r, i18t("Workout · GymOtrYAd"), i18t("Weigh-in · GymOtrYAd"), i18t("Time to train"), today());
    const name = 'training-reminders.ics';
    if (dl) {
      try { await dl.save({ filename: name, data: text }); saved(); return; }
      catch (e) { if (e && e.code === 'declined') { setMsg(i18t("Save cancelled")); return; } }
    }
    try {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      saved();
    } catch (e) { setMsg(i18t("Couldn't save the file here")); }
  };
  const [open, setOpen] = useState(false);
  const timeFix = { WebkitAppearance: 'none', appearance: 'none', display: 'block', width: '100%', minWidth: 0, maxWidth: '100%', boxSizing: 'border-box' };
  const daysTxt = r.days.length ? [...r.days].sort((x, y) => x - y).map(d => weekdayShort(d)).join(' ') + ' · ' + r.time : i18t("no workout days");
  const summary = !st.rem || (!r.days.length && !r.weigh) ? RQ('Не настроены', 'Not set up') : r.ics === '' ? RQ('Осталось добавить в календарь', 'Not added to the calendar yet') : daysTxt + (r.weigh ? ' · ' + i18t("weigh-in {{d}} {{t}}", { d: weekdayShort(r.wDay), t: r.wTime }).replace(/ (?=\S*$)/, '\u00a0') : '');
  const dayBtn = (on, label, onClick, key) => <button key={key} role="checkbox" aria-checked={on} onClick={onClick} className={'h-10 rounded-full text-[13px] font-semibold ' + (on ? 'seg-on' : 'bg-[var(--bg-control)] t-sec')} style={tapStyle}>{label}</button>;
  return (
    <section className={cardCls + " overflow-hidden"}>
      <h2><button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="rem-body" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="cal" size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-tight">{i18t("Reminders")}</span><span className="block text-[14px] t-sec leading-snug mt-0.5 num">{summary}</span></span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
      </button></h2>
      <div id="rem-body" className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-4 pb-4">
      <p className="text-[14px] t-sec">{i18t("Reminders go to your phone's calendar: it notifies you even when the app is closed.")}</p>
      <div className="grid grid-cols-7 gap-1.5 mt-3" role="group" aria-label={i18t("Workout days")}>
        {[0, 1, 2, 3, 4, 5, 6].map(d => dayBtn(r.days.includes(d), weekdayShort(d), () => set({ days: r.days.includes(d) ? r.days.filter(x => x !== d) : [...r.days, d] }), d))}
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        <label className="block min-w-0"><span className="text-[13px] font-medium t-sec">{i18t("Time")}</span><input id="rem-time" type="time" value={r.time} onChange={e => set({ time: e.target.value })} className={fieldCls + " mt-0.5 num min-w-0"} style={timeFix} /></label>
        <label className="block min-w-0"><span className="text-[13px] font-medium t-sec">{i18t("Duration, min")}</span>
          <select id="rem-mins" value={r.mins} onChange={e => set({ mins: Number(e.target.value) })} className={fieldCls + " mt-0.5 num min-w-0"}>{[30, 45, 60, 75, 90, 120].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
      </div>
      <button role="switch" aria-checked={r.weigh} onClick={() => set({ weigh: !r.weigh })} className="mt-3 w-full flex items-center justify-between gap-3 text-start" style={tapStyle}>
        <span className="min-w-0"><span className="block text-[14px] font-semibold">{i18t("Weekly weigh-in")}</span><span className="block text-[13px] t-sec">{i18t("Same day and time each week gives a cleaner trend")}</span></span>
        <span className="relative shrink-0 w-11 h-6 rounded-full" style={{ background: r.weigh ? 'var(--accent)' : 'var(--bg-control)', transition: 'background var(--dur) var(--ease)' }} aria-hidden="true"><span className="absolute top-0.5 w-5 h-5 rounded-full" style={{ left: r.weigh ? 22 : 2, background: r.weigh ? 'var(--on-accent)' : 'var(--text-muted)', transition: 'left var(--dur) var(--ease)' }} /></span>
      </button>
      <div className={'fold' + (r.weigh ? ' open' : '')} aria-hidden={!r.weigh}><div className="fold-in">
        <div className="grid grid-cols-7 gap-1.5 mt-2" role="radiogroup" aria-label={i18t("Weigh-in day")}>
          {[0, 1, 2, 3, 4, 5, 6].map(d => <button key={d} role="radio" aria-checked={r.wDay === d} onClick={() => set({ wDay: d })} className={'h-10 rounded-full text-[13px] font-semibold ' + (r.wDay === d ? 'seg-on' : 'bg-[var(--bg-control)] t-sec')} style={tapStyle}>{weekdayShort(d)}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2"><label className="block min-w-0"><span className="text-[13px] font-medium t-sec">{i18t("Weigh-in time")}</span><input id="rem-wtime" type="time" value={r.wTime} onChange={e => set({ wTime: e.target.value })} className={fieldCls + " mt-0.5 num min-w-0"} style={timeFix} /></label></div>
      </div></div>
      <button onClick={save} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnPri}><Icon n="cal" size={18} />{i18t("Add to calendar")}</button>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
      <p className="text-[14px] t-mut mt-2 leading-snug">{i18t("The file repeats every week. If you change the days, add the new file and delete the old events in the calendar.")}</p>
      </div></div></div>
    </section>
  );
}

function OtherTab({ st, setSt, onMode, onArrange }) {
  const ui = st.ui || normUi(null);
  const setUi = f => setSt(p => ({ ...p, ui: normUi(f(normUi(p.ui))) }));
  const [resetAsk, setResetAsk] = useState(false);
  const [apOpen, setApOpen] = useState(false);
  const [adv, setAdv] = useState(() => ui.theme === 'custom' || Object.keys(ui.layout).length > 0);
  useEffect(() => { if (!resetAsk) return; const t = setTimeout(() => setResetAsk(false), 4000); return () => clearTimeout(t); }, [resetAsk]);
  const cardio = st.mode === 'cardio', both = st.mode === 'both';
  const screens = cardio
    ? [['c-log', i18t("Cardio")], ['c-weight', i18t("Weight")], ['c-prog', i18t("Cardio goals")], ['out', i18t("Off-gym")]]
    : both
      ? [['program', i18t("Program")], ['stats', i18t("Analytics")], ['c-weight', i18t("Weight")], ['c-prog', i18t("Cardio goals")], ['out', i18t("Off-gym")]]
      : [['program', i18t("Program")], ['out', i18t("Off-gym")], ['stats', i18t("Analytics")]];
  const customized = Object.keys(ui.layout).length > 0;
  const slider = (label, val, min, max, unit, onCh) => (
    <label className="block py-2"><span className="flex justify-between text-[14px]"><span>{label}</span><span className="num t-sec">{val}{unit}</span></span>
      <input type="range" min={min} max={max} value={val} onChange={e => onCh(Number(e.target.value))} className="w-full mt-1" style={{ accentColor: 'var(--accent)' }} /></label>
  );
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Settings, appearance and data")}</div>
        <h1 className="h1">{i18t("More")}</h1>
      </div>
      <h2 className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 pt-2">{RQ('Настройки', 'Settings')}</h2>
      <section className={cardCls + " p-4"} aria-label={RQ('Основное', 'General')}>
        <h3 className="text-[15px] font-semibold">{i18t("App mode")}</h3>
        <div className="text-[13px] t-sec mb-3">{i18t("Simple shows the essentials. Advanced adds planning, periodization, recovery and deep analytics.")}</div>
        <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("App mode")}>
          {[['simple', RQ('Простой', 'Simple'), i18t("diary, program, records")], ['pro', RQ('Продвинутый', 'Advanced'), i18t("all features")]].map(([k, l, d]) => { const on = k === 'simple' ? isSimple(st) : !isSimple(st); return <button key={k} role="radio" aria-checked={on} onClick={() => { setSt(p => ({ ...p, level: k })); notify(k === 'simple' ? i18t("Simple mode on") : i18t("Advanced mode on")); }} className={'flex-1 h-14 rounded-[var(--radius-control)] ' + (on ? 'seg-on' : 'seg-off')} style={tapStyle}><span className="block text-[14px] font-semibold">{l}</span><span className="block text-[12px] t-sec">{d}</span></button>; })}
        </div>
        <button role="switch" aria-checked={st.guide === true} onClick={() => setSt(p => ({ ...p, guide: p.guide !== true, gRun: '' }))} className="mt-3 w-full min-h-12 flex items-center gap-3 text-start" style={tapStyle}>
          <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold">{RQ('Пошаговая тренировка', 'Step-by-step workout')}</span><span className="block text-[13px] t-sec leading-snug">{RQ('На экране один подход и одна кнопка', 'One set and one button on the screen')}</span></span>
          <span aria-hidden="true" className="shrink-0 w-12 h-7 rounded-full relative" style={{ background: st.guide === true ? 'var(--accent)' : 'var(--bg-control)', transition: 'background var(--dur) var(--ease)' }}><span className="absolute w-5 h-5 rounded-full" style={{ top: 4, left: st.guide === true ? 24 : 4, background: st.guide === true ? 'var(--on-accent)' : 'var(--text-muted)', transition: 'left var(--dur) var(--ease)' }} /></span>
        </button>
        {canAwake() && <button role="switch" aria-checked={st.awake !== false} onClick={() => setSt(p => ({ ...p, awake: p.awake === false }))} className="mt-1 w-full min-h-12 flex items-center gap-3 text-start" style={tapStyle}>
          <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold">{RQ('Экран не гаснет', 'Keep the screen on')}</span><span className="block text-[13px] t-sec leading-snug">{RQ('Пока идёт подход или отдых', 'During sets and rest')}</span></span>
          <span aria-hidden="true" className="shrink-0 w-12 h-7 rounded-full relative" style={{ background: st.awake !== false ? 'var(--accent)' : 'var(--bg-control)', transition: 'background var(--dur) var(--ease)' }}><span className="absolute w-5 h-5 rounded-full" style={{ top: 4, left: st.awake !== false ? 24 : 4, background: st.awake !== false ? 'var(--on-accent)' : 'var(--text-muted)', transition: 'left var(--dur) var(--ease)' }} /></span>
        </button>}
        <div className="mt-4 pt-4 border-t border-[color:var(--border-subtle)]">
        <h3 className="text-[15px] font-semibold">{i18t("Language")}</h3>
        <div className="text-[13px] t-sec mb-3">{i18t("Interface language. Exports and the AI coach report follow it too.")}</div>
        <LangRow />
        {(() => {
          const target = CUR.res;
          const n = countUntranslated(st, target);
          if (!n) return null;
          return (
            <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
              <div className="text-[14px] t-sec leading-snug">{i18t("{{n}} workout and exercise names are still in another language.", { n })}</div>
              <button onClick={() => { undoable(i18t("Program names translated")); setSt(p => translateNames(p, target)); }} className="mt-2.5 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{i18t("Translate program names")}</button>
            </div>
          );
        })()}
        </div>
        <div className="mt-4 pt-4 border-t border-[color:var(--border-subtle)]">
        <h3 className="text-[15px] font-semibold">{i18t("Measurement units")}</h3>
        <div className="text-[13px] t-sec mb-3">{i18t("Data is always stored in kg and ml; the switch only changes display and input.")}</div>
        <UnitsSwitch st={st} setSt={setSt} />
        </div>
      </section>
      <section className={cardCls + " overflow-hidden"}>
        <h2><button onClick={() => setApOpen(o => !o)} aria-expanded={apOpen} aria-controls="ap-body" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
          <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)' }}><span className="w-4 h-4 rounded-full" style={{ background: 'var(--accent)' }} /></span>
          <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-tight">{i18t("Appearance")}</span><span className="block text-[14px] t-sec leading-snug mt-0.5 num">{(ui.theme === 'main' ? i18t("Main theme") : ui.theme === 'dark' ? i18t("Dark theme") : ui.theme === 'light' ? i18t("Light theme") : i18t("Custom theme")) + ' · ' + i18t("scale {{n}}%", { n: ui.zoom })}</span></span>
          <span className="shrink-0 flex t-mut" style={{ transform: apOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
        </button></h2>
        <div id="ap-body" className={'fold' + (apOpen ? ' open' : '')} aria-hidden={!apOpen}><div className="fold-in"><div className="px-4 pb-4">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={i18t("Theme")}>
          <ThemeTile name={i18t("Main theme")} base={baseOfUi({ ...ui, theme: 'main' })} on={ui.theme === 'main'} onPick={() => setUi(u => ({ ...u, theme: 'main' }))} />
          <ThemeTile name={i18t("Dark theme")} base={baseOfUi({ ...ui, theme: 'dark' })} on={ui.theme === 'dark'} onPick={() => setUi(u => ({ ...u, theme: 'dark' }))} />
          <ThemeTile name={i18t("Light theme")} base={baseOfUi({ ...ui, theme: 'light' })} on={ui.theme === 'light'} onPick={() => setUi(u => ({ ...u, theme: 'light' }))} />
        </div>
        {ui.theme !== 'custom' ? (
          <div className="mt-4">
            <div className="text-[13px] font-semibold mb-2">{i18t("Accent color")}</div>
            <div className="grid grid-cols-8 gap-2" role="radiogroup" aria-label={i18t("Accent color")}>
              {ACCENTS8.map(([c, nm]) => {
                const def = THEME_BASES[ui.theme].accent, on = (ui.accent || def) === c;
                return (
                  <button key={c} role="radio" aria-checked={on} aria-label={i18t(nm)} onClick={() => setUi(u => ({ ...u, accent: c === THEME_BASES[u.theme === 'custom' ? 'main' : u.theme].accent ? null : c }))} className="rounded-full flex items-center justify-center w-full aspect-square" style={{ ...tapStyle, maxWidth: 40, justifySelf: 'center', background: c, border: on ? '2px solid var(--text-primary)' : '2px solid transparent', color: lumOf(c) > 0.6 ? '#0e0b16' : '#ffffff' }}>
                    {on && <Icon n="check" size={16} sw={3} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : <div className="mt-3 text-[13px] t-sec">{i18t("A custom theme is active. Its colors are in Advanced.")}</div>}
        <div className="mt-3">
          {slider(i18t("Interface scale"), ui.zoom, 85, 150, '%', v => setUi(u => ({ ...u, zoom: v })))}
        </div>
        <button onClick={() => setUi(u => ({ ...u, theme: 'main', accent: null, radius: { card: 24, control: 14 }, zoom: 100 }))} className="text-[13px] font-semibold" style={{ color: 'var(--accent)', ...tapStyle }}>{i18t("Reset appearance")}</button>
        <button onClick={() => setAdv(a => !a)} aria-expanded={adv} className="mt-4 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold flex items-center justify-between px-3" style={tapStyle}>{i18t("Advanced")}<span style={{ display: 'flex', transform: adv ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
        <Reveal open={adv}>{(
          <div className="mt-3">
            <div className="text-[13px] t-sec mb-3">{i18t("Your own palette, corner radius and the layout of the screens.")}</div>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={i18t("Custom theme")}>
              <ThemeTile name={RQ('Своя', 'Custom')} base={ui.custom.base} on={ui.theme === 'custom'} onPick={() => setUi(u => ({ ...u, theme: 'custom' }))} />
            </div>
            {ui.theme === 'custom' && <ThemeEditor ui={ui} setUi={setUi} />}
            <div className="mt-4 pt-3 border-t border-[color:var(--border-subtle)]">
              {slider(i18t("Card corner radius"), ui.radius.card, 6, 36, ' px', v => setUi(u => ({ ...u, radius: { ...u.radius, card: v } })))}
              {slider(i18t("Control corner radius"), ui.radius.control, 4, 24, ' px', v => setUi(u => ({ ...u, radius: { ...u.radius, control: v } })))}
            </div>
            <div className="mt-4 pt-3 border-t border-[color:var(--border-subtle)]">
              <h3 className="text-[15px] font-semibold">{i18t("Workspace")}</h3>
              <div className="text-[13px] t-sec mb-3">{i18t("Move blocks up and down, set their width and size, or hide them. Open a screen in layout mode:")}</div>
              <div className="grid grid-cols-2 gap-2">
                {screens.map(([id, nm]) => <button key={id} onClick={() => onArrange(id)} className="h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px] flex items-center justify-center gap-2" style={tapStyle}><Icon n="grip" size={16} />{nm}</button>)}
              </div>
              <p className="text-[13px] t-mut mt-3">{i18t("The Diary and this screen keep a fixed layout. Block names are saved per language.")}</p>
              {customized && <button onClick={() => { if (!resetAsk) { setResetAsk(true); return; } setUi(u => ({ ...u, layout: {} })); setResetAsk(false); notify(i18t("Layouts reset")); }} className="mt-3 w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={{ ...tapStyle, background: resetAsk ? 'var(--danger)' : 'var(--danger-soft)', color: resetAsk ? 'var(--on-accent)' : 'var(--danger)' }}>{resetAsk ? i18t("Tap again: reset all layouts") : i18t("Reset all layouts")}</button>}
            </div>
          </div>
        )}</Reveal>
        </div></div></div>
      </section>
      <RemindersCard st={st} setSt={setSt} />
      <h2 className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 pt-2">{RQ('Данные', 'Data')}</h2>
      <CardioData st={st} setSt={setSt} />
      <FeedbackCard st={st} />
      <AboutCard />
      <DataReset setSt={setSt} />
    </div>
  );
}

/* Счётчик посещений есть только на сайте (window.__stat ставит index.html). Выбор хранится на устройстве */
function StatSwitch() {
  const [off, setOff] = useState(() => { try { return localStorage.getItem('va-disable') === '1'; } catch (e) { return false; } });
  if (!window.__stat) return null;
  const flip = () => { const nx = !off; try { if (nx) localStorage.setItem('va-disable', '1'); else localStorage.removeItem('va-disable'); } catch (e) { quiet(e); } setOff(nx); };
  return (
    <button data-stat="1" role="switch" aria-checked={!off} onClick={flip} className="mt-2 p-3 w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-between gap-3 text-start" style={tapStyle}>
      <span className="min-w-0"><span className="block text-[14px] font-semibold">{RQ('Статистика посещений', 'Visit statistics')}</span><span className="block text-[13px] t-sec leading-snug">{RQ('Обезличенно: сколько раз открыли сайт. Записи дневника туда не попадают', 'Anonymous: how often the site is opened. Diary records are never included')}</span></span>
      <span className="relative shrink-0 w-11 h-6 rounded-full" style={{ background: off ? 'var(--bg-card)' : 'var(--accent)', transition: 'background var(--dur) var(--ease)' }} aria-hidden="true"><span className="absolute top-0.5 w-5 h-5 rounded-full" style={{ left: off ? 2 : 22, background: off ? 'var(--text-muted)' : 'var(--on-accent)', transition: 'left var(--dur) var(--ease)' }} /></span>
    </button>
  );
}
function AboutCard() {
  const pages = hostedPages();
  const lnk = 'h-11 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[14px] font-semibold flex items-center justify-between';
  return (
    <FoldCard id="about-body" icon="dumbbell" title={i18t("About the app")} sub={"GymOtrYAd · " + APP.version + " · " + APP.dev.replace(/ /g, '\u00a0')}>
      <p className="text-[14px] t-sec leading-snug">{RQ('Все записи остаются на этом устройстве. Аккаунтов и рекламы нет.', 'All your records stay on this device. No accounts, no ads.')}</p>
      <StatSwitch />
      {pages && (
        <div className="mt-2 grid gap-2">
          <a href="/privacy.html" target="_blank" rel="noopener" className={lnk}>{i18t("Privacy policy")}<Icon n="right" size={16} /></a>
          <a href="/terms.html" target="_blank" rel="noopener" className={lnk}>{i18t("Terms of use")}<Icon n="right" size={16} /></a>
        </div>
      )}
      <p className="text-[14px] t-mut mt-3 leading-snug">{i18t("The app gives general training guidance and is not medical advice. If you have health conditions, pain or injuries, talk to a doctor before training.")}</p>
    </FoldCard>
  );
}

