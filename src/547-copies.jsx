/* ---------- Похожие записи ----------
   Одна тренировка иногда записана в дневнике дважды под разными номерами упражнения. Сами ничего не удаляем: показываем обе записи,
   а человек решает. Пара подозрительна, когда рабочие подходы совпадают (допускаем одно отличие) и верно одно из двух:
   — отметки поставлены в одну и ту же секунду;
   — тот же день, а при убранном из программы упражнении до 6 дней разницы, и то же имя или та же главная мышца */
const COPY_DAYS = 90;
const copyKey = (a, b) => [a, b].sort().join('~');
/* logs — записи, now — номера упражнений текущей программы, nameOf — имя или '', musOf — главная мышца или '' */
const findCopies = (logs, now, nameOf, musOf, T, ok) => {
  const rows = [];
  Object.keys(logs || {}).forEach(k => {
    const g = logs[k], ws = (g && Array.isArray(g.sets) ? g.sets : []).filter(x => x && x.done && !isWarmupSet(x) && num(x.r) > 0);
    if (ws.length < 2 || !ws[0].d || addDays(T, -COPY_DAYS) > ws[0].d) return;
    const id = k.split('|')[2], sub = g.sub && g.sub.name;
    rows.push({ k, id, ws, d: ws[0].d, live: now.has(id) && !sub, name: String(sub || nameOf(id) || ''), mus: sub ? '' : musOf(id) || '' });
  });
  rows.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const out = [], low = s => s.trim().toLowerCase();
  rows.forEach((a, i) => rows.slice(i + 1).forEach(b => {
    if (a.ws.length !== b.ws.length || a.id === b.id || (ok || []).includes(copyKey(a.k, b.k))) return;
    if (a.ws.filter((x, j) => num(x.w) !== num(b.ws[j].w) || num(x.r) !== num(b.ws[j].r)).length > 1) return;
    const stamp = a.ws.some((x, j) => x.t > 0 && x.t === b.ws[j].t), gone = !a.live || !b.live;
    const near = Math.abs(dayDiff(a.d, b.d)) <= (gone ? 6 : 0), same = (a.name && low(a.name) === low(b.name)) || (gone && a.mus && a.mus === b.mus);
    if (stamp || (near && same)) out.push([a, b]);
  }));
  return out;
};
const dropLog = (st, k) => { const logs = { ...st.logs }; delete logs[k]; return { ...st, logs }; };
function CopiesCard({ st, setSt, T, nameOr }) {
  const list = useMemo(() => {
    const now = new Set(st.program.flatMap(d => d.exercises.map(e => e.id)));
    const musOf = id => { const w = exWeights(id, nameOr(id)) || {}; return Object.keys(w).sort((a, b) => w[b] - w[a])[0]; };
    return findCopies(st.logs, now, nameOr, musOf, T, st.copyOk);
  }, [st.logs, st.program, st.copyOk, T]);
  if (!list.length) return null;
  const pair = list[0], title = x => x.name || i18t("Deleted exercise");
  const dayOf = id => (st.program.find(d => d.exercises.some(e => e.id === id)) || {}).name || '';
  const line = x => x.ws.map(s => (num(s.w) > 0 ? fW(num(s.w)) + '×' : '') + s.r).join(', ');
  const drop = x => { undoable(RQ('Запись убрана', 'Entry removed')); setSt(p => dropLog(p, x.k)); };
  const keep = () => { undoable(RQ('Обе записи оставлены', 'Both entries kept')); setSt(p => ({ ...p, copyOk: [...(Array.isArray(p.copyOk) ? p.copyOk : []), copyKey(pair[0].k, pair[1].k)].slice(-100) })); };
  return (
    <section data-copies="" className={cardCls + ' p-4'}>
      <h2 className="text-[16px] font-semibold">{RQ('Похоже, записано дважды', 'Looks like it was logged twice')}</h2>
      <p className="text-[14px] t-sec leading-snug mt-1">{RQ('Подходы почти одинаковые. Если вы делали упражнение один раз, уберите лишнюю запись.', 'The sets are almost the same. If you did the exercise once, remove the extra entry.')}</p>
      {pair.map(x => (
        <div key={x.k} className="mt-3 pt-3 flex items-center gap-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold leading-snug break-words">{title(x)}</div>
            <div className="num text-[13px] t-sec leading-snug">{fmtD(x.d)} · {line(x)}</div>
            <div className="text-[13px] t-sec leading-snug">{x.live ? tpl(RQ('В программе: {d}', 'In your program: {d}'), { d: dayOf(x.id) }) : RQ('Сейчас не в программе', 'Not in your program now')}</div>
          </div>
          <button onClick={() => drop(x)} aria-label={tpl(RQ('Убрать запись: {n}, {d}', 'Remove entry: {n}, {d}'), { n: title(x), d: fmtD(x.d) })} className="shrink-0 h-11 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{RQ('Убрать', 'Remove')}</button>
        </div>
      ))}
      <button onClick={keep} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-pri" style={tapStyle}>{RQ('Обе записи верны', 'Both entries are correct')}</button>
    </section>
  );
}
