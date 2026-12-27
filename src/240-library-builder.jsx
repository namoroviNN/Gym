function ExHint({ lib, side }) {
  const [open, setOpen] = useState(false);
  if (!lib) return side ? <div className="flex justify-end">{side}</div> : null;
  const mus = libMuscles(lib);
  return (
    <div>
      <div className="flex items-center justify-between gap-2"><button aria-expanded={open} onClick={() => setOpen(o => !o)} className="h-8 -ms-0.5 px-0.5 inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ ...btnBack, color: 'var(--accent)' }}>
        {i18t("How to perform")}
        <span style={{ display: 'flex', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={14} /></span>
      </button>{side}</div>
      <Reveal open={open}>{(
        <div className="pt-1 pb-1">
          {POSE_OF[lib.name] && <div className="float-end ms-3 mb-1 rounded-[var(--radius-control)] bg-[var(--bg-card)] p-1"><PoseButton lib={lib} size={104} title={i18t(lib.name)} about={i18t(lib.d)} tip={i18t(lib.t)} /></div>}
          <p className="text-[13px] leading-snug t-pri">{i18t(lib.d)}</p>
          <p className="mt-2 text-[13px] leading-snug rounded-[var(--radius-control)] px-3 py-2" style={{ background: 'var(--accent-soft)' }}><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(lib.t)}</p>
          {mus.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{mus.map(m => <CatChip key={m}>{m}</CatChip>)}</div>}
          <div style={{ clear: 'both' }} />
        </div>
      )}</Reveal>
    </div>
  );
}
function LibPanel({ onAdd, onRemove, onAddOwn, has, onClose, pick }) {
  const curLib = pick ? libFor(pick) : null, ttl = pick ? RQ('Заменить упражнение', 'Replace the exercise') : i18t("Exercise library");
  useDialogFocus(onClose);
  useEffect(() => { if (rateBus.hide) rateBus.hide(); return () => { if (rateBus.flush) rateBus.flush(); }; }, []);
  const [q, setQ] = useState('');
  const [g, setG] = useState(curLib ? curLib.g : 'chest');
  const [kind, setKind] = useState('');
  const [own, setOwn] = useState('');
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const ql = q.trim().toLowerCase();
  const inG = LIB.filter(l => inGroup(l, g)).sort((a, b) => (b.g === g) - (a.g === g));
  /* внутри группы мышц: сначала штанга, потом гантели, гири и дальше по KIND_KEYS; поиск идёт по всей библиотеке и сортируется по точности */
  const kinds = ql ? [] : KIND_KEYS.map(([id, key]) => ({ id, name: i18t(key), xs: inG.filter(l => libKind(l) === id) })).filter(x => x.xs.length);
  const kindOn = kinds.some(x => x.id === kind) ? kind : '';
  const list = ql ? libSearch(ql, pick ? primOf(pick) : null) : kinds.filter(x => !kindOn || x.id === kindOn).flatMap(x => x.xs);
  const headAt = new Map(kindOn ? [] : kinds.map(x => [x.xs[0], x]));
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' };
  return ReactDOM.createPortal(
    <div className="veil fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.55)' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={ttl} className="enter w-full max-w-md flex flex-col" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card) var(--radius-card) 0 0', padding: 16, paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', height: '88vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <div className="min-w-0 pe-3"><h2 className="text-[19px] font-semibold" style={{ letterSpacing: '-0.01em' }}>{ttl}</h2>{pick && <div className="text-[13px] t-sec mt-0.5 truncate">{RQ('Сейчас: ', 'Now: ') + pick.name}</div>}</div>
          <button aria-label={i18t("Close")} onClick={onClose} className="h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={18} /></button>
        </div>
        <input id="lib-search" type="search" enterKeyHint="search" autoCorrect="off" value={q} onChange={e => setQ(e.target.value)} placeholder={i18t("Search exercises")} aria-label={i18t("Search exercises")} autoComplete="off" spellCheck={false} className="h-11 w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 t-pri mb-1" />
        <div className="shrink-0 flex gap-1.5 overflow-x-auto py-1 -mx-4 px-4" style={{ scrollbarWidth: 'none' }} onClick={rowTap}>
          {GROUPS.map(([id, key]) => <button key={id} ref={el => { if (el && curLib && id === curLib.g && !el.dataset.s) { el.dataset.s = '1'; try { el.parentNode.scrollLeft = el.offsetLeft - el.parentNode.offsetLeft - 60; } catch (e) { quiet(e); } } }} aria-pressed={!ql && g === id} onClick={() => { setG(id); setQ(''); }} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...(!ql && g === id ? segOn : segOff), touchAction: 'manipulation' }}>{i18t(key)}</button>)}
        </div>
        {kinds.length > 1 && <div data-kinds="" role="group" aria-label={RQ('Чем делать', 'Equipment')} className="shrink-0 flex gap-1.5 overflow-x-auto py-1 -mx-4 px-4" style={{ scrollbarWidth: 'none' }} onClick={rowTap}>
          {[{ id: '', name: RQ('Все', 'All'), xs: inG }, ...kinds].map(x => <button key={x.id} aria-pressed={kindOn === x.id} onClick={() => setKind(x.id)} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5" style={{ ...(kindOn === x.id ? segOn : segOff), touchAction: 'manipulation' }}>{x.name}<span className="num text-[12px] opacity-70">{x.xs.length}</span></button>)}
        </div>}
        <div key={g + kindOn} className="overflow-y-auto flex-1 space-y-2 pt-2" style={{ minHeight: 0 }}>
          {list.length === 0 && <div className="py-6 text-center text-[14px] t-mut">{i18t("Nothing found")}{onAddOwn && ql && <div className="mt-3"><button onClick={() => { onAddOwn(q.trim()); setQ(''); }} className="h-10 px-4 max-w-full rounded-full text-[14px] font-semibold" style={btnSoft}><span className="block truncate">{tpl(RQ('Записать «{n}» как своё', 'Save “{n}” as your own'), { n: q.trim() })}</span></button></div>}</div>}
          {list.map(l => {
            const n = has(l);
            const mus = libMuscles(l), head = headAt.get(l);
            return (
              <React.Fragment key={l.id}>
              {head && <h3 data-kind={head.id} className="flex items-baseline gap-2 px-1 pt-2 text-[15px] font-semibold">{head.name}<span className="num text-[13px] font-normal t-sec">{head.xs.length}</span></h3>}
              <div className="rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
                <div className="flex items-start gap-3">
                  {POSE_OF[l.name] && <div className="shrink-0 rounded-[12px] bg-[var(--bg-card)]"><PoseButton lib={l} size={56} title={i18t(l.name)} about={i18t(l.d)} tip={i18t(l.t)} /></div>}
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold leading-snug" style={{ overflowWrap: 'anywhere' }}>{i18t(l.name)}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <span className="h-6 px-2 rounded-full inline-flex items-center text-[12px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{kindName(l)}</span>
                      {mus.slice(0, 2).map(m => <span key={m} className="h-6 px-2 rounded-full inline-flex items-center text-[12px] t-sec" style={{ background: 'var(--bg-card)' }}>{m}</span>)}
                    </div>
                  </div>
                  {pick ? (n > 0 ? <span className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold inline-flex items-center t-sec bg-[var(--bg-card)]">{l === curLib ? RQ('Сейчас', 'Current') : RQ('Уже в дне', 'In this day')}</span> : <button onClick={() => onAdd(l)} aria-label={RQ('Выбрать', 'Choose') + ': ' + i18t(l.name)} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1" style={btnPri}><Icon n="swap" size={14} /><span className="wide-only">{RQ('Выбрать', 'Choose')}</span></button>) : <button onClick={() => (n > 0 && onRemove ? onRemove(l) : onAdd(l))} aria-label={(n > 0 && onRemove ? i18t("Remove") : i18t("Add")) + ': ' + i18t(l.name)} className="shrink-0 h-9 min-w-[44px] px-3 rounded-full text-[13px] font-semibold inline-flex items-center justify-center gap-1" style={n > 0 ? { ...btnSoft, touchAction: 'manipulation' } : btnPri}>
                    {n > 0 ? <><Icon n="check" size={14} />{n > 1 ? '×' + n : ''}</> : <><Icon n="plus" size={14} /><span className="wide-only">{i18t("Add")}</span></>}
                  </button>}
                </div>
                <p className="mt-2 text-[14px] leading-snug t-sec">{i18t(l.d)}</p>
                <p className="mt-1.5 text-[14px] leading-snug t-mut"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{i18t(l.t)}</p>
              </div>
              </React.Fragment>
            );
          })}
          {onAddOwn && <div className="rounded-[var(--radius-control)] p-3" style={{ border: '1px dashed var(--border-subtle)' }}>
            <div className="text-[13px] font-semibold">{pick ? RQ('Своё упражнение', 'Your own exercise') : i18t("Add your own exercise")}</div>
            <div className="mt-2" /><LibSuggest up q={own} ex={pick || null} limit={5} skip={pick ? [pick.name] : []} onPick={l => { setOwn(''); onAdd(l); }} />
            <div className="flex gap-2">
              <input id="lib-own" enterKeyHint="done" onKeyDown={e => { if (e.key === 'Enter' && own.trim()) { onAddOwn(own.trim()); setOwn(''); } }} autoComplete="off" autoCorrect="off" spellCheck={false} value={own} maxLength={80} onChange={e => setOwn(e.target.value)} placeholder={i18t("Exercise name")} aria-label={i18t("Exercise name")} className="flex-1 min-w-0 h-10 rounded-[var(--radius-control)] bg-[var(--bg-card)] px-3 t-pri" />
              <button disabled={!own.trim()} onClick={() => { onAddOwn(own.trim()); setOwn(''); }} className="shrink-0 h-10 px-4 rounded-full text-[13px] font-semibold" style={{ ...btnPri, opacity: own.trim() ? 1 : 0.4 }}>{pick ? RQ('Выбрать', 'Choose') : i18t("Add")}</button>
            </div>
          </div>}
        </div>
        <button onClick={onClose} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={pick ? { ...btnBack, background: 'var(--bg-control)' } : btnPri}>{pick ? i18t("Cancel") : i18t("Done")}</button>
      </div>
    </div>, document.body);
}
function BuilderView({ st, setSt, onBack, onCreated }) {
  const [draft, setDraftS] = useState(loadDraft);
  const [open, setOpen] = useState(false);
  const setDraft = f => setDraftS(p => { const n = typeof f === 'function' ? f(p) : f; try { localStorage.setItem(BK, JSON.stringify(n)); } catch (e) { quiet(e); } return n; });
  const day = draft.days[draft.sel] || draft.days[0];
  const editDay = (i, patch) => setDraft(p => ({ ...p, days: p.days.map((d, j) => j === i ? { ...d, ...patch } : d) }));
  const addDay = () => setDraft(p => p.days.length >= 7 ? p : { ...p, days: [...p.days, { id: 'b' + uid(), name: '', ex: [] }], sel: p.days.length });
  const delDay = i => setDraft(p => p.days.length <= 1 ? p : { ...p, days: p.days.filter((_, j) => j !== i), sel: Math.max(0, Math.min(p.sel, p.days.length - 2)) });
  const addLib = lib => setDraft(p => ({ ...p, days: p.days.map((d, j) => j === p.sel && d.ex.length < 20 ? { ...d, ex: [...d.ex, { k: uid(), lib: lib.id, name: '', step: lib.step }] } : d) }));
  const addOwn = nm => setDraft(p => ({ ...p, days: p.days.map((d, j) => j === p.sel && d.ex.length < 20 ? { ...d, ex: [...d.ex, { k: uid(), lib: '', name: nm, step: 2.5 }] } : d) }));
  const commitB = order => editDay(draft.sel, { ex: order.map(k => day.ex.find(x => x.k === k)).filter(Boolean) });
  const dsB = useDragSort(day.ex.map(x => x.k), commitB);
  const removeLib = lib => setDraft(p => ({ ...p, days: p.days.map((d, j) => { if (j !== p.sel) return d; const i = d.ex.map(x => x.lib).lastIndexOf(lib.id); return i < 0 ? d : { ...d, ex: d.ex.filter((_, k) => k !== i) }; }) }));
  const removeEx = i => editDay(draft.sel, { ex: day.ex.filter((_, j) => j !== i) });
  const total = draft.days.reduce((t, d) => t + d.ex.length, 0);
  const prog = draftProgram(draft, 'dr', true);
  registerLib(prog);
  const live = total > 0 ? analyzeMain(prog, st, 1) : null;
  const generic = i18t("The split is yours alone and nobody checks it, so review it every few cycles");
  const customCount = customIds(st).length;
  const canCreate = total > 0 && customCount < 8;
  const create = () => {
    if (!canCreate) return;
    const id = 'my-' + uid();
    const program = draftProgram(draft, id, true);
    if (!program.length) return;
    registerLib(program);
    const name = draft.name.trim() || i18t("My program");
    setSt(p => ({ ...p, programs: { ...(p.programs || {}), [id]: { name, program, cycle: 1, maxCycle: 1, week: 1, day: program[0].id, plan: {} } } }));
    try { localStorage.removeItem(BK); } catch (e) { quiet(e); }
    notify(i18t("Program created: {{name}}", { name }));
    onCreated(id);
  };
  const dayLabel = (d, i) => d.name.trim() || i18t("Day {{n}}", { n: i + 1 });
  const segOn = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' };
  const segOff = { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' };
  const iconBtn = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <BackLink onClick={onBack} label={i18t("Program catalog")} />
        <h1 className="h1">{i18t("Program builder")}</h1>
        <div className="text-[13px] t-sec mt-1">{i18t("Pick exercises from the library, day by day.")}</div>
      </div>
      <section className={cardCls + " p-4"}>
        <label htmlFor="bld-name" className="text-[13px] font-medium t-sec">{i18t("Program name")}</label>
        <input id="bld-name" enterKeyHint="done" maxLength={60} value={draft.name} onChange={e => setDraft(p => ({ ...p, name: e.target.value }))} placeholder={i18t("My program")} className="mt-1.5 w-full h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 text-[length:max(var(--fld),17px)] font-semibold t-pri" />
      </section>
      <section className={cardCls + " p-4"}>
        <div className="-mt-0.5 flex gap-1.5 overflow-x-auto pt-0.5 pb-3 -mx-4 px-4" style={{ scrollbarWidth: 'none' }} onClick={rowTap} role="tablist" aria-label={i18t("Days")}>
          {draft.days.map((d, i) => <button key={d.id} role="tab" aria-selected={i === draft.sel} onClick={() => setDraft(p => ({ ...p, sel: i }))} className="shrink-0 h-10 px-3.5 rounded-full text-[14px] font-semibold inline-flex items-center gap-2" style={{ ...(i === draft.sel ? segOn : segOff), ...iconBtn }}>{dayLabel(d, i)}<span className="num text-[13px] t-mut">{d.ex.length}</span></button>)}
          {draft.days.length < 7 && <button aria-label={i18t("Add day")} onClick={addDay} className="shrink-0 h-10 w-10 rounded-full flex items-center justify-center" style={{ ...segOff, border: '1px dashed var(--border-subtle)', ...iconBtn }}><Icon n="plus" size={16} /></button>}
        </div>
        <div className="flex items-center gap-2">
          <input id="bld-day" enterKeyHint="done" aria-label={i18t("Day name")} maxLength={40} value={day.name} onChange={e => editDay(draft.sel, { name: e.target.value })} placeholder={i18t("Day {{n}}", { n: draft.sel + 1 })} className="flex-1 min-w-0 bg-transparent text-[length:max(var(--fld),20px)] font-bold border-b border-[color:var(--border-subtle)] pb-2" />
          {draft.days.length > 1 && <button aria-label={i18t("Delete day")} onClick={() => delDay(draft.sel)} className="shrink-0 w-10 h-10 rounded-[var(--radius-control)] flex items-center justify-center t-mut" style={iconBtn}><Icon n="trash" size={17} /></button>}
        </div>
        <div className="mt-3 space-y-2">
          {day.ex.length === 0 && <div className="rounded-[var(--radius-control)] p-4 text-center text-[13px] t-mut" style={{ border: '1px dashed var(--border-subtle)' }}>{i18t("No exercises yet. Add the first one from the library.")}</div>}
          {day.ex.map((x, i) => {
            const lib = x.lib ? LIB_BY_ID[x.lib] : null;
            const mus = lib ? libMuscles(lib) : [];
            return (
              <div key={x.k} ref={dsB.itemRef(x.k)} {...(day.ex.length > 1 ? dsB.press(x.k) : {})} className="rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)', ...dsB.pressStyle, ...dsB.itemStyle(x.k) }}>
                <SrMove ids={day.ex.map(z => z.k)} id={x.k} label={lib ? i18t(lib.name) : x.name} onMove={dir => { const o = swapOrder(day.ex.map(z => z.k), x.k, dir); if (o) commitB(o); }} />
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold leading-snug" style={{ overflowWrap: 'anywhere' }}>{lib ? i18t(lib.name) : x.name}</div>
                    {mus.length > 0 && <div className="mt-1 text-[13px] t-mut">{mus.join(' · ')}</div>}
                  </div>
                  <div className="shrink-0 flex items-center gap-1">
                    <button aria-label={i18t("Remove")} onClick={() => removeEx(i)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ ...iconBtn, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="x" size={15} /></button>
                  </div>
                </div>
                <ExHint lib={lib} />
              </div>
            );
          })}
        </div>
        <button onClick={() => setOpen(true)} disabled={day.ex.length >= 20} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={{ ...btnSoft, opacity: day.ex.length >= 20 ? 0.4 : 1 }}><Icon n="plus" size={18} />{i18t("Add from library")}</button>
        {day.ex.length > 0 && <div className="mt-3"><OrderBox key={day.id} live exs={day.ex.map(x => { const l = x.lib ? LIB_BY_ID[x.lib] : null; return { id: x.k, lib: x.lib, name: l ? i18t(l.name) : x.name }; })} /></div>}
      </section>
      <section className={cardCls + " p-4"}>
        <h2 className="text-[17px] font-semibold">{i18t("Live check")}</h2>
        {live ? (
          <>
            <div className="text-[13px] t-mut mt-0.5 num">{i18t("{{n}}-day split", { n: prog.length })} · {i18p("plural.exercises", total)} · {i18t("~{{m}} min", { m: estMins(prog) })}</div>
            <div className="mt-3 mb-4"><ScaleList prog={prog} st={st} /></div>
            <ul className="mt-3 space-y-2">
              {live.pros.slice(0, 3).map((p, i) => <li key={'p' + i} className="flex items-start gap-2.5 text-[13px]"><span className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}><Icon n="check" size={15} /></span><span className="min-w-0">{p}</span></li>)}
              {live.cons.filter(c => c !== generic).slice(0, 3).map((p, i) => <li key={'c' + i} className="flex items-start gap-2.5 text-[13px] t-sec"><span className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }}><Icon n="minus" size={15} /></span><span className="min-w-0">{p}</span></li>)}
            </ul>
          </>
        ) : <p className="text-[14px] t-mut mt-1">{i18t("Add at least one exercise to see the check.")}</p>}
      </section>
      <section className={cardCls + " p-4"}>
        <button disabled={!canCreate} onClick={create} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ ...btnPri, opacity: canCreate ? 1 : 0.4 }}>{i18t("Create program")}</button>
        {total === 0 && <p className="text-[13px] t-mut mt-2 text-center">{i18t("Add at least one exercise to create the program.")}</p>}
        {customCount >= 8 && <p className="text-[13px] t-mut mt-2 text-center">{i18t("You can keep up to 8 of your own programs. Delete one first.")}</p>}
      </section>
      {open && <LibPanel onClose={() => setOpen(false)} onAdd={addLib} onRemove={removeLib} onAddOwn={addOwn} has={l => day.ex.filter(x => x.lib === l.id).length} />}
    </div>
  );
}


/* ---------- Кардио: интерфейс ---------- */
const shortDay = s => fmtD(s);
const dayLbl = s => { const t = today(); if (s === t) return i18t("Today"); if (s === addDays(t, -1)) return i18t("Yesterday"); try { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return s; } };
const tapStyle = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };

