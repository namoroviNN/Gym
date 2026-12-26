function pushPH(st, why) {
  const a = readPH(), pid = st.progId || 'main', lastE = a.filter(x => x.pid === pid).pop();
  if (lastE && progSig(lastE.program) === progSig(st.program)) { if (why === 'upd' && lastE.v !== APP.version) { lastE.v = APP.version; try { localStorage.setItem(PH_KEY, JSON.stringify(a)); } catch (e) { quiet(e); } } return false; }
  a.push({ at: Date.now(), v: APP.version, pid, why: why || 'edit', program: st.program });
  try { localStorage.setItem(PH_KEY, JSON.stringify(a.slice(-PH_MAX))); } catch (e) { try { localStorage.setItem(PH_KEY, JSON.stringify(a.slice(-5))); } catch (e2) { quiet(e2); } }
  return true;
}
/* Возврат программы: упражнения, которых в той версии не было, но их уже делали, уходят в prev — их история и названия не теряются */
function restoreProg(state, program) {
  const keep = new Set(program.flatMap(d => exsAll(d).map(e => e.id)));
  const used = id => Object.keys(state.logs || {}).some(k => k.split('|')[2] === id && anyDoneLog(state.logs[k]));
  const pr = program.map(d => {
    const cur = state.program.find(x => x.id === d.id);
    if (!cur) return d;
    const xs = d.exercises.map(e => ({ ...e }));
    cur.exercises.forEach((e, i) => [e, ...prevOf(e)].forEach(x => {
      if (keep.has(x.id) || !used(x.id) || !xs.length) return;
      keep.add(x.id);
      const { prev: _p, ss: _s, ...o } = x, t = xs[Math.min(i, xs.length - 1)];
      t.prev = [o, ...prevOf(t)].slice(0, PREV_MAX);
    }));
    return { ...d, exercises: xs };
  });
  return { ...state, program: pr, day: pr.some(d => d.id === state.day) ? state.day : pr[0].id };
}
/* Что изменилось между двумя версиями программы: −было +стало */
function progDiff(a, b) {
  const l = pr => pr.flatMap(d => d.exercises.map(e => ({ k: d.id + '|' + e.name, n: e.name }))), A = l(a), B = l(b);
  const ka = new Set(A.map(x => x.k)), kb = new Set(B.map(x => x.k));
  return { out: A.filter(x => !kb.has(x.k)).map(x => x.n), add: B.filter(x => !ka.has(x.k)).map(x => x.n) };
}
function ProgHistory({ st, setSt }) {
  const [open, setOpen] = useState(false);
  const pid = st.progId || 'main', cur = progSig(st.program);
  const list = open ? readPH().filter(x => x.pid === pid).reverse() : [];
  const when = at => new Date(at).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const back = x => { undoable(RQ('Программа возвращена', 'Program restored')); setSt(p => restoreProg(p, normProgram(x.program))); setOpen(false); };
  const rows = list.filter(x => progSig(x.program) !== cur);
  return (
    <div className="rounded-[var(--radius-card)] bg-[var(--bg-card)] border border-[color:var(--border-subtle)]">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full min-h-[52px] px-4 py-3 flex items-center gap-3 text-start" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
        <span className="flex shrink-0" style={{ color: 'var(--accent)' }}><Icon n="history" size={18} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold">{RQ('История программы', 'Program history')}</span><span className="block text-[14px] t-sec leading-snug">{RQ('Вернуть прежний состав, если что-то изменилось не так', 'Bring back an earlier version if something changed by mistake')}</span></span>
        <span className="t-sec" style={{ display: 'flex', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span>
      </button>
      <Reveal open={open}><div className="px-4 pb-4 space-y-2">
        {rows.length === 0 && <p className="text-[14px] t-sec leading-snug">{RQ('Других версий пока нет. Каждое изменение программы будет сохраняться здесь.', 'No other versions yet. Every program change will be saved here.')}</p>}
        {rows.map(x => { const d = progDiff(st.program, x.program); return (
          <div key={x.at} className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0"><span className="block num text-[14px] font-semibold">{when(x.at)}</span><span className="block text-[13px] t-sec">{(x.why === 'upd' ? RQ('после обновления', 'after an update') : RQ('после изменения', 'after a change')) + ' · ' + x.v}</span></span>
              <button onClick={() => back(x)} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{RQ('Вернуть', 'Restore')}</button>
            </div>
            <div className="mt-2 text-[13px] leading-snug">{d.add.length || d.out.length ? <>
              {d.add.length > 0 && <div><span className="t-sec">{RQ('Вернётся: ', 'Comes back: ')}</span>{d.add.join(', ')}</div>}
              {d.out.length > 0 && <div className="t-sec">{RQ('Уйдёт: ', 'Goes away: ')}{d.out.join(', ')}</div>}
            </> : <span className="t-sec">{RQ('Те же упражнения, другой порядок, дни или шаг', 'Same exercises, different order, days or step')}</span>}</div>
          </div>); })}
        {rows.length > 0 && <p className="text-[14px] t-mut leading-snug">{RQ('Меняется только состав программы. Записанные подходы остаются.', 'Only the program changes. Logged sets stay.')}</p>}
      </div></Reveal>
    </div>
  );
}
/* Длительность и дата тренировки по отметкам подходов: перерыв больше 2 часов в счёт не идёт (подходы дописали позже), дата — по основной части */
const GAP_MS = 2 * 3600 * 1000;
