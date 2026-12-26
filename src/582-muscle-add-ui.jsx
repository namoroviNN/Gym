/* Блок «Что добавить» в карточке мышцы */
function MuscleAdd({ id, setSt, st }) {
  const whole = CHEST_PARTS.includes(id) ? 'chest' : id;
  const plan = Math.round(planSets(st, whole) * 10) / 10, low = plan < LOAD_GOAL && !NO_GOAL.includes(id);
  const [open, setOpen] = useState(low);
  const [dayId, setDayId] = useState(() => muscleDay(st, id));
  /* список не пересчитываем после добавления: строка остаётся на месте с пометкой «Добавлено» */
  const ideas = useMemo(() => muscleIdeas(st, id), [id]);
  const day = st.program.find(d => d.id === dayId) || st.program[0];
  if (!ideas.length || !day) return null;
  const inProg = l => st.program.some(d => d.exercises.some(e => libFor(e) === l));
  const add = l => {
    const nx = reviveIn(st, st.progId || 'main', day.id, { id: 'x' + uid(), name: i18t(l.name), step: l.step, note: '', lib: l.id }), last = lastFinished(st, day);
    registerLib([{ exercises: [nx] }]);
    undoable(tpl(last >= st.cycle * 10 + st.week && !anyDoneLog(st.logs[lk(st.cycle, st.week, nx.id)]) ? RQ('«{e}» добавлено: {d}, со следующей тренировки', '“{e}” added: {d}, from the next workout') : RQ('«{e}» добавлено: {d}', '“{e}” added: {d}'), { e: nx.name, d: day.name }));
    setSt(p => addToDay(p, day.id, nx));
  };
  return (
    <div className="mt-3 pt-1" style={{ borderTop: '1px solid var(--border-subtle)' }}>
      <button data-addopen="1" aria-expanded={open} onClick={() => setOpen(x => !x)} className="w-full min-h-[44px] flex items-center justify-between gap-3 text-start" style={tapStyle}>
        <span className="min-w-0"><span className="block text-[15px] font-semibold">{RQ('Что добавить в программу', 'What to add to your program')}</span>
          <span className="num block text-[13px] t-sec leading-snug">{tpl(NO_GOAL.includes(id) ? RQ('По программе подходов в неделю: {n}', 'Planned sets a week: {n}') : RQ('По программе подходов в неделю: {n}, ориентир {g}', 'Planned sets a week: {n}, guideline {g}'), { n: fmtN(plan), g: LOAD_GOAL })}</span></span>
        <span className="shrink-0 t-sec flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur) var(--ease)' }}><Icon n="chevd" size={18} /></span>
      </button>
      <Reveal open={open}>
        {st.program.length > 1 && <div className="flex flex-wrap gap-2 pt-1 pb-1" role="radiogroup" aria-label={RQ('В какую тренировку', 'Which workout')}>
          {st.program.map(d => <button key={d.id} data-addday={d.id} role="radio" aria-checked={d.id === day.id} onClick={() => setDayId(d.id)} className={'h-10 max-w-full px-3.5 rounded-full text-[13px] font-semibold ' + (d.id === day.id ? 'seg-on' : 'bg-[var(--bg-control)] t-sec')} style={tapStyle}><span className="block truncate">{d.name}</span></button>)}
        </div>}
        <div className="divide-y divide-[color:var(--border-subtle)]">
          {ideas.map(l => { const on = inProg(l); return (
            <div key={l.id} data-idea={l.id} className="py-2.5 flex items-center gap-3">
              <span className="min-w-0 flex-1"><span className="block text-[14px] font-medium leading-snug break-words" style={{ hyphens: 'auto' }}>{i18t(l.name)}</span><span className="block text-[13px] t-sec">{i18t(EQ_KEYS[l.eq])}</span></span>
              {on ? <span className="shrink-0 h-10 px-3 inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: 'var(--accent)' }}><Icon n="check" size={15} />{RQ('Добавлено', 'Added')}</span>
                : <button onClick={() => add(l)} aria-label={i18t("Add") + ': ' + i18t(l.name)} className="shrink-0 h-10 px-4 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Add")}</button>}
            </div>); })}
        </div>
      </Reveal>
    </div>
  );
}
