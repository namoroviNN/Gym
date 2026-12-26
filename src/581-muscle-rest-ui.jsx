/* ---------- Карта в режиме «Отдых»: когда мышцу снова можно нагружать ---------- */
const REST_STEPS = [[() => RQ('Сегодня', 'Today'), 'var(--accent)', 1], [() => RQ('Завтра', 'Tomorrow'), 'var(--accent-mid)', 1], [() => RQ('Позже', 'Later'), 'var(--accent-mid)', 0.4]];
const restLeft = (rest, m) => { const o = rest[CHEST_PARTS.includes(m) ? 'chest' : m]; return o ? o.left : 0; };
const restWhen = n => n < 2 ? REST_STEPS[n][0]() : tpl(RQ('Через {n} дня', 'In {n} days'), { n });
/* Тренировки программы: какие мышцы каждой ещё отдыхают. Смотрим только на основную работу */
function RestDays({ rest, st }) {
  const days = st.program.filter(d => d.exercises.length).map(d => {
    const ms = new Set(); d.exercises.forEach(x => { const w = mapWeights(x.id, x.name) || {}; Object.keys(w).forEach(m => { if (w[m] >= 60 && !CHEST_PARTS.includes(m)) ms.add(m); }); });
    return { d, known: ms.size > 0, wait: [...ms].filter(m => restLeft(rest, m) > 0).sort((a, b) => restLeft(rest, b) - restLeft(rest, a)) };
  }).filter(x => x.known);
  if (!days.length) return null;
  return (
    <div className="mt-4">
      <h3 className="text-[15px] font-semibold">{RQ('Что можно тренировать сегодня', 'What you can train today')}</h3>
      <div className="mt-1 divide-y divide-[color:var(--border-subtle)]">
        {days.map(({ d, wait }) => (
          <div key={d.id} data-restday={wait.length} className="py-2.5 flex items-start gap-3 text-[14px]">
            <span className="mt-[5px] w-2.5 h-2.5 rounded-full shrink-0" aria-hidden="true" style={{ background: wait.length ? 'var(--accent-mid)' : 'var(--accent)', opacity: wait.length ? 0.4 : 1 }} />
            <span className="min-w-0">
              <span className="block font-medium leading-snug break-words">{d.name}</span>
              <span className="block text-[13px] t-sec leading-snug">{wait.length ? RQ('Ещё отдыхают: ', 'Still resting: ') + wait.map(m => lowCase(mapName(m))).join(', ') : RQ('Все основные мышцы отдохнули', 'All main muscles are rested')}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
function RestCard({ exName, id, onClose, rest }) {
  const o = rest[id], n = o ? o.left : 0;
  return (
    <div className="enter mt-4 rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4" style={{ border: '1px solid var(--border-accent)' }} role="region" aria-label={i18t("Muscle: ") + mapName(id)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[18px] font-semibold leading-tight break-words">{mapName(id)}</div>
          <div className="text-[14px] mt-0.5" style={{ color: n ? 'var(--text-secondary)' : 'var(--accent)' }}>{n ? RQ('Можно нагружать: ', 'Ready to train: ') + lowCase(restWhen(n)) : RQ('Можно нагружать сегодня', 'Ready to train today')}</div>
        </div>
        <button aria-label={i18t("Close muscle card")} onClick={onClose} className="shrink-0 w-11 h-11 -mt-1 -mr-1 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={17} /></button>
      </div>
      <div className="mt-3 text-[14px] leading-snug">{o ? <>
        <div className="num">{RQ('Последняя нагрузка: ', 'Last trained: ')}{fmtD(o.last.d)}, {i18p("plural.sets", Math.max(1, Math.round(o.last.v)))}</div>
        <div className="text-[13px] t-sec mt-0.5 break-words">{o.last.ids.map(exName).join(', ')}</div>
      </> : <div className="t-sec">{RQ('За последние два месяца подходов на неё не было.', 'No sets for it in the last two months.')}</div>}</div>
    </div>
  );
}
