/* ---------- Что было в каждый день: для календаря активности ---------- */
/* Тренировки по датам. n — номер тренировки в нынешней программе; у тренировок из других программ и удалённых номера нет.
   Берём сами подходы, а не законченные тренировки: начатая и брошенная тоже была в этот день */
function dayWorkouts(st) {
  const dayOf = {}, out = {};
  allDays(st).forEach(d => d.exercises.forEach(e => { if (!dayOf[e.id]) dayOf[e.id] = d; }));
  Object.keys(st.logs || {}).forEach(k => {
    const lg = st.logs[k], [c, w, id] = k.split('|'), day = dayOf[id];
    ((lg && lg.sets) || []).forEach(s => {
      if (!s || !s.done || !s.d) return;
      const key = c + '|' + w + '|' + (day ? day.id : ''), g = out[s.d] = out[s.d] || {};
      const o = g[key] = g[key] || { c: +c, w: +w, name: day ? day.name : '', n: day ? st.program.findIndex(d => d.id === day.id) + 1 : 0, sets: 0, ton: 0, ex: [] };
      const x = lg.sub && lg.sub.name ? 'sub|' + lg.sub.name : id;
      if (!o.ex.includes(x)) o.ex.push(x);
      if (!isWarmupSet(s)) { o.sets += 1; o.ton += num(s.w) * num(s.r); }
    });
  });
  Object.keys(out).forEach(d => {
    const a = Object.values(out[d]);
    /* удалённое из программы упражнение относим к тренировке, с которой его делали */
    out[d] = a.filter(o => {
      const to = o.name ? null : a.find(x => x.name && x.c === o.c && x.w === o.w);
      if (to) { to.sets += o.sets; to.ton += o.ton; to.ex.push(...o.ex); }
      return !to;
    }).sort((x, y) => (x.n || 99) - (y.n || 99));
  });
  return out;
}
/* Дни «Вне зала»: заметки и отмеченные домашние упражнения вместе, как на самой вкладке */
function outDays(st) {
  const out = {}, at = d => out[d] = out[d] || { notes: [], home: 0 };
  (st.notes || []).forEach(n => { if (n && n.date) at(n.date).notes.push(n); });
  Object.keys((st.home && st.home.log) || {}).forEach(d => { const n = homeDone(st.home, d).length; if (n) at(d).home = n; });
  return out;
}
/* Подробности выбранного дня под календарём */
function ActivityDay({ cardio, d, exName, out, st, workouts }) {
  const home = out && out.home ? homeDay(st.home, d) : null;
  const Row = ({ icon, title, sub, more }) => (
    <li className="flex items-start gap-2.5">
      <span className="shrink-0 mt-0.5 flex" style={{ color: 'var(--accent)' }}><Icon n={icon} size={16} /></span>
      <div className="min-w-0 flex-1 leading-snug"><div className="text-[14px] font-medium break-words">{title}</div>{sub && <div className="num text-[13px] t-sec">{sub}</div>}{more && <div className="text-[13px] t-sec break-words">{more}</div>}</div>
    </li>
  );
  return (
    <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3" role="status" data-act-day={d}>
      <div className="text-[14px] font-semibold">{dayFull(d)}</div>
      {!workouts && !cardio.length && !out ? <p className="mt-1 text-[13px] t-sec">{RQ('В этот день записей нет.', 'Nothing recorded on this day.')}</p> : (
        <ul className="mt-2 space-y-2.5">
          {(workouts || []).map((o, i) => <Row key={'w' + i} icon="dumbbell" title={o.name || RQ('Тренировка не из нынешних программ', 'Workout from a removed program')} sub={[i18p("plural.sets", o.sets), o.ton > 0 && tonShort(o.ton), i18t("Cycle {{c}}, week {{w}}", { c: o.c, w: o.w })].filter(Boolean).join(' · ')} more={o.ex.map(exName).join(', ')} />)}
          {cardio.map(x => <Row key={x.id} icon="activity" title={ctName(x.type)} sub={x.min > 0 ? x.min + ' ' + i18t("min") : ''} />)}
          {home && <Row icon="bar" title={RQ('Домашние упражнения', 'Home exercises')} sub={tpl(RQ('{n} из {m}', '{n} of {m}'), { n: home.n, m: home.total })} more={home.list.filter(x => x.on).map(x => x.it.name).join(', ')} />}
          {((out && out.notes) || []).map(n => { const t = TAGS.find(x => x.id === n.tag); return <Row key={n.id} icon={t ? t.icon : 'heart'} title={t ? t.name : i18t("Off-gym")} sub={n.amount} more={n.text} />; })}
        </ul>
      )}
    </div>
  );
}
