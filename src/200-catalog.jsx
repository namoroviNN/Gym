/* Сброс всех данных — в самом низу «Прочего» и свёрнут, чтобы не нажать случайно */
function DataReset({ setSt }) {
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { if (!confirm) return; const t = setTimeout(() => setConfirm(false), 5000); return () => clearTimeout(t); }, [confirm]);
  return (
    <FoldCard id="reset-body" icon="trash" title={RQ('Сброс данных', 'Reset data')} sub={RQ('Удалить всё и начать заново', 'Delete everything and start over')}>
        <p className="text-[14px] t-sec">{i18t("Everything is stored in this browser. Reset will delete workouts, notes and settings with no way back.")}</p>
        <button onClick={() => { if (!confirm) { setConfirm(true); return; } dropUndo(); setSt(defaultState()); setConfirm(false); notify(i18t("Data reset")); }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold" style={confirm ? { background: 'var(--danger)', color: 'var(--on-accent)', transition: 'background-color var(--dur) var(--ease), color var(--dur) var(--ease)' } : { background: 'var(--danger-soft)', color: 'var(--danger)', transition: 'background-color var(--dur) var(--ease), color var(--dur) var(--ease)' }}>{confirm ? i18t("Tap again: delete everything") : i18t("Reset all data")}</button>
        {confirm && <button onClick={() => setConfirm(false)} className="mt-2 w-full h-10 text-[14px] font-medium t-sec">{i18t("Cancel")}</button>}
    </FoldCard>
  );
}

const CatBadge = ({ on, children }) => <span className="shrink-0 h-6 px-2 rounded-full inline-flex items-center text-[12px] font-semibold" style={on ? { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' } : { background: 'var(--bg-control)', color: 'var(--text-secondary)', border: '1px solid transparent' }}>{children}</span>;
const CatChip = ({ children }) => <span className="h-7 px-2.5 rounded-full inline-flex items-center text-[13px] t-sec num" style={{ background: 'var(--bg-control)' }}>{children}</span>;
const RecDots = ({ r }) => <span className="inline-flex items-center gap-1" aria-hidden="true">{[0, 1, 2].map(i => <span key={i} style={{ width: 7, height: 7, borderRadius: 4, background: i >= r[0] && i <= r[1] ? 'var(--accent)' : 'var(--bg-control)', border: '1px solid ' + (i >= r[0] && i <= r[1] ? 'var(--accent)' : 'var(--border-subtle)') }} />)}</span>;
const btnPri = { background: 'var(--accent)', color: 'var(--on-accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
const btnSoft = { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };
const btnBack = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' };

/* Выбор программы: панель всегда над меню, как «Старт» в дневнике; переспрашиваем в окне */
function ChooseDock({ info, onChoose }) {
  return (<>
    <div className="h-16" aria-hidden="true" />
    <div data-dock="choose" className="fixed left-0 right-0 z-30 gutter pointer-events-none" style={{ bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
      <div className="dock mx-auto max-w-md pointer-events-auto glass rounded-full flex items-center gap-3 ps-5 pe-1.5 py-1.5 shadow-[0_10px_34px_var(--shadow)]" style={{ border: '1px solid var(--border-subtle)' }}>
        <div className="flex-1 min-w-0"><span className="block text-[15px] font-semibold leading-snug truncate">{info.name}</span><span className="num block text-[13px] t-sec leading-snug truncate">{i18p("plural.days", info.days) + ' · ' + i18t("~{{m}} min", { m: info.mins })}</span></div>
        <button data-choose="1" onClick={onChoose} aria-label={i18t("Choose this program") + ': ' + info.name} className="shrink-0 h-12 px-6 rounded-full text-[15px] font-bold" style={{ ...tapStyle, ...btnPri, boxShadow: '0 6px 18px var(--glow-accent)' }}>{RQ('Выбрать', 'Choose')}</button>
      </div>
    </div>
  </>);
}
function SwitchSheet({ name, cycle, onYes, onClose }) {
  const t = tpl(RQ('Перейти на «{n}»?', 'Switch to “{n}”?'), { n: name });
  return (
    <BottomSheet label={t} onClose={onClose}>
      <div className="flex items-start justify-between gap-3"><h2 className="text-[20px] font-bold leading-snug min-w-0" style={{ letterSpacing: '-0.02em', overflowWrap: 'anywhere', textWrap: 'balance' }}>{t}</h2><SheetX onClose={onClose} /></div>
      <p className="mt-1.5 text-[15px] t-sec leading-snug num">{i18t("Cycle {{c}} of the current program isn't finished. Its progress stays saved, and you can come back to it any time.", { c: cycle })}</p>
      <button data-switch="1" onClick={onYes} className="mt-4 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{RQ('Перейти', 'Switch program')}</button>
      <button onClick={onClose} className="mt-2 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-control)] t-pri" style={btnBack}>{RQ('Остаться на текущей', 'Keep the current program')}</button>
    </BottomSheet>
  );
}
function CatalogView({ st, setSt, view, setView, sel, setSel }) {
  const [ask, setAsk] = useState(false);
  const [del, setDel] = useState(false);
  useEffect(() => { setAsk(false); setDel(false); }, [view, sel]);
  useEffect(() => { if (!del) return; const t = setTimeout(() => setDel(false), 4000); return () => clearTimeout(t); }, [del]);
  const infos = [...PROG_TPL.map(t => t.id), ...customIds(st), 'main'].map(id => progInfo(id, st));
  const cs = cycleState(st);
  const curId = st.progId || 'main';
  const go = (v, id) => { if (id) setSel(id); setView(v); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  const choose = info => {
    if (!info.main && cs.unfinished && !ask) { setAsk(true); return; }
    setSt(p => switchProgram(p, info.id));
    notify(i18t("Active program: {{name}}", { name: info.name }));
    setAsk(false); go('edit');
  };
  const badges = info => <>{info.custom && <CatBadge on>{i18t("Custom")}</CatBadge>}{info.edited && <CatBadge on>{RQ('Изменена', 'Edited')}</CatBadge>}{info.id === curId && <CatBadge>{i18t("Active")}</CatBadge>}</>;

  if (view === 'compare') {
    const rows = [
      [i18t("Days per week"), i => i.days],
      [i18t("Workout length"), i => i18t("~{{m}} min", { m: i.mins })],
      [i18t("Level"), i => rngTxt(i.lvl, LVL_KEYS)],
      [i18t("Main focus"), i => listTxt(i.focus, FOCUS_KEYS)],
      [i18t("Recovery demand"), i => <span className="inline-flex flex-col gap-1"><RecDots r={i.rec} /><span>{rngTxt(i.rec, REC_KEYS)}</span></span>],
      [i18t("Goal"), i => listTxt(i.goals, GOAL_KEYS)],
    ];
    const cell = { padding: '12px 10px', verticalAlign: 'top', borderTop: '1px solid var(--border-subtle)', minWidth: 124 };
    return (
      <div className="space-y-3">
        <div className="pt-2">
          <BackLink onClick={() => go('catalog')} label={i18t("Program catalog")} />
          <h1 className="h1">{i18t("Compare programs")}</h1>
        </div>
        <section className={cardCls} style={{ overflow: 'hidden' }}>
          <div className="overflow-x-auto">
            <table className="text-[13px] t-pri" style={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%' }}>
              <thead>
                <tr>
                  <th scope="col" style={{ position: 'sticky', insetInlineStart: 0, background: 'var(--bg-card)', minWidth: 96, padding: '12px 10px', zIndex: 1 }}><span className="sr-only">{i18t("Parameter")}</span></th>
                  {infos.map(i => <th key={i.id} scope="col" style={{ ...cell, borderTop: 'none', textAlign: 'start', background: i.id === curId ? 'var(--accent-soft)' : 'transparent' }}>
                    <button onClick={() => go('detail', i.id)} className="text-start text-[14px] font-semibold" style={{ ...btnBack, color: i.id === curId ? 'var(--accent)' : 'var(--text-primary)' }}>{i.name}</button>
                    <div className="mt-1 flex flex-wrap gap-1">{badges(i)}</div>
                  </th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, f]) => <tr key={label}>
                  <th scope="row" className="text-[13px] font-medium t-sec" style={{ ...cell, minWidth: 96, textAlign: 'start', position: 'sticky', insetInlineStart: 0, background: 'var(--bg-card)', zIndex: 1 }}>{label}</th>
                  {infos.map(i => <td key={i.id} className="num" style={{ ...cell, background: i.id === curId ? 'var(--accent-soft)' : 'transparent' }}>{f(i)}</td>)}
                </tr>)}
              </tbody>
            </table>
          </div>
        </section>
        <p className="text-[13px] t-mut">{i18t("Swipe the table sideways. Tap a program name to open its card.")}</p>
        <p className="text-[13px] t-mut">{paceOf(st).n > 0 ? RQ('Длительность рассчитана по вашему темпу. Для вашей программы уровень и фокус указаны приблизительно.', 'Workout length is based on your pace. For your own program, level and focus are approximate.') : RQ('Длительность рассчитана с отдыхом 2–2,5 минуты. Для вашей программы уровень и фокус указаны приблизительно.', 'Workout length assumes 2–2.5 minutes of rest. For your own program, level and focus are approximate.')}</p>
      </div>
    );
  }

  if (view === 'detail') {
    const info = infos.find(x => x.id === sel) || infos[0];
    const active = info.id === curId, dayExs = progOf(st, info.id);
    const Row = ({ label, children }) => <div className="flex items-start justify-between gap-3 py-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}><span className="text-[13px] t-sec shrink-0">{label}</span><span className="text-[14px] font-medium text-end min-w-0 num" style={{ overflowWrap: 'anywhere' }}>{children}</span></div>;
    return (
      <div className="space-y-3">
        <div className="pt-2">
          <BackLink onClick={() => go('catalog')} label={i18t("Program catalog")} />
          <h1 className="h1">{info.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">{badges(info)}</div>
        </div>
        <section className={cardCls + " p-4"}>
          <p className="text-[15px] leading-relaxed">{info.about}</p>
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-1">{i18t("Who it suits")}</h2>
          <Row label={i18t("Level")}>{rngTxt(info.lvl, LVL_KEYS)}</Row>
          <Row label={i18t("Days per week")}>{info.days}</Row>
          <Row label={i18t("Workout length")}>{i18t("~{{m}} min", { m: info.mins })}</Row>
          <Row label={i18t("Goal")}>{listTxt(info.goals, GOAL_KEYS)}</Row>
          <Row label={i18t("Main focus")}>{listTxt(info.focus, FOCUS_KEYS)}</Row>
          <Row label={i18t("Recovery demand")}><span className="inline-flex items-center gap-2"><RecDots r={info.rec} />{rngTxt(info.rec, REC_KEYS)}</span></Row>
          {info.approx && <p className="text-[13px] t-mut mt-1">{info.main ? i18t("Level and focus are approximate.") : i18t("Your own program: level and focus are approximate.")}</p>}
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-2">{i18t("Main benefits")}</h2>
          <ul className="space-y-2">{info.pros.map((p, i) => <li key={i} className="flex items-start gap-2.5 text-[14px]"><span className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}><Icon n="check" size={16} /></span><span className="min-w-0">{p}</span></li>)}</ul>
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-2">{i18t("Drawbacks and limits")}</h2>
          <ul className="space-y-2">{info.cons.map((p, i) => <li key={i} className="flex items-start gap-2.5 text-[14px]"><span className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }}><Icon n="minus" size={16} /></span><span className="min-w-0">{p}</span></li>)}</ul>
          {(info.main || info.custom) && <p className="text-[13px] t-mut mt-3">{i18t("The benefits and drawbacks above are generated from your current exercises and update when you edit the program.")}</p>}
          {info.edited && <p className="text-[13px] t-mut mt-3">{RQ('Вы изменили упражнения этой программы: плюсы и минусы описывают её исходную версию.', 'You changed this program\'s exercises: the benefits and drawbacks describe its original version.')}</p>}
        </section>
        <section className={cardCls + " p-4"}>
          <h2 className="text-[17px] font-semibold mb-2">{i18t("Split")}</h2>
          <div className="space-y-3">{info.split.map((d, di) => <div key={di} className="rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
            <div className="flex items-baseline justify-between gap-2"><span className="text-[15px] font-semibold min-w-0" style={{ overflowWrap: 'anywhere' }}>{d.name}</span><span className="text-[13px] t-mut shrink-0 num">{i18p("plural.exercises", d.ex.length)}</span></div>
            <ul className="mt-1.5 space-y-0.5">{d.ex.map((n, ni) => <li key={ni} className="text-[13px] t-sec" style={{ overflowWrap: 'anywhere' }}>{n}</li>)}</ul>
            {dayExs[di] && <div className="mt-3"><OrderBox exs={dayExs[di].exercises} /></div>}
          </div>)}</div>
          {!info.main && <p className="text-[13px] t-mut mt-3">{i18t("Rep ranges come from the program's periodization: a weekly wave by default, changeable in Program → Periodization. The program starts at cycle 1, week 1. Weights and history of your other programs are kept.")}</p>}
        </section>
        <button onClick={() => go(active ? 'edit' : 'editp', info.id)} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="sliders" size={17} />{RQ('Изменить упражнения', 'Edit exercises')}</button>
        <ShareBtn st={st} id={info.id} wide />
        {info.custom && !active && <section className={cardCls + " p-4"}>
            <button onClick={() => { if (!del) { setDel(true); return; } setSt(p => { const pr = { ...(p.programs || {}) }; delete pr[info.id]; return { ...p, programs: pr }; }); setDel(false); notify(i18t("Program deleted")); go('catalog'); }} className="w-full h-11 rounded-[var(--radius-control)] font-semibold text-[14px]" style={{ ...btnBack, background: del ? 'var(--danger)' : 'var(--danger-soft)', color: del ? 'var(--on-accent)' : 'var(--danger)' }}>{del ? i18t("Tap again: delete program") : i18t("Delete program")}</button>
            {del && <p className="mt-2 text-[13px] t-mut">{i18t("The program will be deleted. Its workouts stay in the history.")}</p>}
        </section>}
        {!active && <ChooseDock info={info} onChoose={() => choose(info)} />}
        {ask && <SwitchSheet name={info.name} cycle={st.cycle} onYes={() => choose(info)} onClose={() => setAsk(false)} />}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="pt-2">
        <BackLink onClick={() => go('edit')} label={i18t("Program")} />
        <h1 className="h1">{i18t("Program catalog")}</h1>
      </div>
      <button onClick={() => go('build')} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnPri}><Icon n="plus" size={18} />{i18t("Build your own program")}</button>
      <button onClick={() => go('compare')} className="w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnSoft}>{i18t("Compare programs")}</button>
      <PasteLink />
      {infos.map(i => (
        <button key={i.id} onClick={() => go('detail', i.id)} className={cardCls + " p-4 w-full text-start block"} style={{ ...btnBack, border: '1px solid ' + (i.id === curId ? 'var(--border-accent)' : 'var(--border-subtle)') }}>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-[17px] font-semibold" style={{ overflowWrap: 'anywhere' }}>{i.name}</div>
              <div className="text-[13px] t-sec mt-0.5">{i.tag}</div>
            </div>
            <span className="mt-1 shrink-0 t-mut"><Icon n="arrowr" size={16} /></span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 items-center">
            {badges(i)}
            <CatChip>{i18t("{{d}} d/wk", { d: i.days })}</CatChip>
            <CatChip>{i18t("~{{m}} min", { m: i.mins })}</CatChip>
            <CatChip>{rngTxt(i.lvl, LVL_KEYS)}</CatChip>
            <CatChip>{listTxt(i.focus, FOCUS_KEYS)}</CatChip>
          </div>
        </button>
      ))}
    </div>
  );
}
/* ---------- План цикла: даты тренировок (необязательные), календарь и разбор расписания ---------- */
/* st.sched = { 'цикл|неделя|деньId': 'YYYY-MM-DD' } */
const schedKey = (c, w, d) => c + '|' + w + '|' + d;
const weekdayIdx = ds => { const [y, m, d] = ds.split('-').map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; };
const weekShort = w => i18t(WEEK_TYPE_SHORT[(WEEKS[w - 1] || {}).type] || "M");
