/* Для чего схема: оценка «10/10» стояла у четырёх из пяти и выбрать не помогала */
const PER_FOR = { wave: () => RQ('Сила и рост мышц', 'Strength and size'), wave4: () => RQ('То же и неделя отдыха', 'Same, plus a rest week'), hyper: () => RQ('Рост мышц', 'Muscle growth'), strength: () => RQ('Сила', 'Strength'), flat: () => RQ('Проще всего', 'Simplest') };
/* Настройка периодизации активной программы: схема, свои недели и оценка */
function PeriodCard({ st, setSt }) {
  const p = normPer(st.per);
  const [why, setWhy] = useState({});
  const set = np => setSt(s0 => { const n = normPer(np).w.length; return { ...s0, per: np, week: Math.min(s0.week, n) }; });
  const commit = w => { const same = PER_PRESETS.find(x => x.w.length === w.length && x.w.every((r, k) => r[0] === w[k][0] && r[1] === w[k][1] && r[2] === w[k][2])); set(same ? { preset: same.id } : { preset: 'custom', w }); };
  const edit = (i, j, d) => { const w = cloneW(p.w); w[i][j] = Math.min(30, Math.max(1, w[i][j] + d)); if (j === 0 && w[i][0] > w[i][1]) w[i][1] = w[i][0]; if (j === 1 && w[i][1] < w[i][0]) w[i][0] = w[i][1]; commit(w); };
  const setType = (i, t) => { const w = cloneW(p.w); if (w[i][2] === t) return; const d = WEEK_TYPE_RANGE[t]; w[i] = [d[0], d[1], t]; commit(w); notify(i18t("Week {{w}}: {{t}}, {{lo}}–{{hi}} reps. You can change the range below.", { w: i + 1, t: weekTypeName(t), lo: d[0], hi: d[1] })); };
  const addWeek = () => { if (p.w.length >= PER_MAXW) return; const w = cloneW(p.w); const t = w[w.length - 1][2] === 'deload' ? 'medium' : w[w.length - 1][2]; const d = WEEK_TYPE_RANGE[t]; w.push([d[0], d[1], t]); commit(w); };
  const delWeek = i => { if (p.w.length <= 1) return; const w = cloneW(p.w); w.splice(i, 1); commit(w); };
  const cur = PER_PRESETS.find(x => x.id === p.preset);
  const rv = perReview(p);
  const typeName = t => weekTypeName(t);
  const stepBtn = (lab, on, dis, ic) => <button onClick={on} disabled={dis} aria-label={lab} className="w-8 h-8 rounded-full bg-[var(--bg-card)] flex items-center justify-center t-sec disabled:opacity-40" style={tapStyle}><Icon n={ic} size={14} /></button>;
  const badge = txt => <span className="shrink-0 h-6 min-w-[30px] px-1.5 rounded-full text-[13px] font-bold num inline-flex items-center justify-center" style={rv.score >= 7 ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>{txt}</span>;
  return (
    <FoldCard tile tileSub={i18p("plural.weeks", p.w.length) + ' · ' + rv.verdict.toLowerCase()} id="per-body" icon="trend" title={i18t("Periodization")} sub={perName(p) + ' · ' + i18p("plural.weeks", p.w.length) + ' · ' + rv.verdict.toLowerCase()}>
      <p className="text-[14px] t-sec leading-snug">{i18t("Rep ranges for each week of a cycle. Weight suggestions and progression use them. Saved for this program only.")}</p>
      <p className="text-[14px] t-mut leading-snug mt-1">{i18t("Picking a week type fills in a typical range: light 10–12, medium 7–9, hard 4–6, deload 10–12 with lighter weights.")}</p>
      <div className="grid grid-cols-2 gap-2 mt-3" role="radiogroup" aria-label={i18t("Periodization")}>
        {PER_PRESETS.map(x => <button key={x.id} role="radio" aria-checked={p.preset === x.id} onClick={() => set({ preset: x.id })} className={'min-h-[56px] px-3 py-2 rounded-[var(--radius-control)] text-start ' + (p.preset === x.id ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>
          <span className="block text-[14px] font-semibold leading-tight">{i18t(x.name)}</span>
          <span className="mt-1 flex items-end justify-between gap-1"><span className="min-w-0 text-[14px] t-sec num leading-snug">{x.w.map((r, k) => <React.Fragment key={k}>{k > 0 ? ' / ' : ''}<span className="whitespace-nowrap">{r[0]}–{r[1]}</span></React.Fragment>)}</span></span>
          <span className="block mt-0.5 text-[13px] t-sec">{PER_FOR[x.id]()}</span>
        </button>)}
      </div>
      {cur && <p className="text-[14px] t-sec leading-snug mt-2">{i18t(cur.about)}</p>}
      <div className="mt-3 flex items-center justify-between"><h3 className="text-[14px] font-semibold">{i18t("Your cycle")} <span className="t-sec font-medium num">· {i18p("plural.weeks", p.w.length)}</span></h3></div>
      <div className="mt-1.5 space-y-1.5">
        {p.w.map((r, i) => (
          <div key={i} className="rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold num">{i18t("Week {{w}}", { w: i + 1 })}</span>
              <button onClick={() => delWeek(i)} disabled={p.w.length <= 1} aria-label={i18t("Remove week {{w}}", { w: i + 1 })} className="shrink-0 w-7 h-7 -me-1 flex items-center justify-center t-mut disabled:opacity-30" style={tapStyle}><Icon n="x" size={14} /></button>
            </div>
            <div className="mt-1 grid gap-1" style={{ gridTemplateColumns: (typeof window !== 'undefined' && window.innerWidth < 370) ? 'repeat(2,minmax(0,1fr))' : '1fr 1fr 1fr 1.25fr' }} role="radiogroup" aria-label={i18t("Week type")}>
              {PER_TYPES.map(t => <button key={t} role="radio" aria-checked={r[2] === t} onClick={() => setType(i, t)} className={'h-8 rounded-full text-[12px] font-semibold truncate px-0.5 tracking-[-0.01em] ' + (r[2] === t ? 'seg-on' : 'bg-[var(--bg-card)] t-sec')} style={tapStyle}>{typeName(t)}</button>)}
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5"><span className="text-[13px] t-mut w-5">{i18t("from")}</span>{stepBtn('− ' + i18t("from"), () => edit(i, 0, -1), r[0] <= 1, 'minus')}<span className="w-7 text-center num text-[16px] font-semibold">{r[0]}</span>{stepBtn('+ ' + i18t("from"), () => edit(i, 0, 1), r[0] >= 30, 'plus')}</div>
              <div className="flex items-center gap-1.5"><span className="text-[13px] t-mut w-5">{i18t("to")}</span>{stepBtn('− ' + i18t("to"), () => edit(i, 1, -1), r[1] <= r[0], 'minus')}<span className="w-7 text-center num text-[16px] font-semibold">{r[1]}</span>{stepBtn('+ ' + i18t("to"), () => edit(i, 1, 1), r[1] >= 30, 'plus')}</div>
            </div>
          </div>
        ))}
      </div>
      {p.w.length < PER_MAXW && <button onClick={addWeek} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={btnSoft}><Icon n="plus" size={15} />{i18t("Add week")}</button>}
      <div className="mt-3 rounded-[var(--radius-control)] p-3" style={{ background: 'var(--bg-control)' }}>
        <div className="flex items-center justify-between gap-2"><span className="text-[14px] font-semibold">{i18t("Cycle review")}</span><span className="flex items-center gap-2">{badge(rv.verdict)}</span></div>
        <div className="mt-2 space-y-1.5">
          {rv.hints.map((h, k) => (
            <div key={k} className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg-card)', borderLeft: '3px solid ' + (h.lvl === 'warn' ? 'var(--accent)' : h.lvl === 'ok' ? 'var(--accent-mid)' : 'var(--border-subtle)') }}>
              <button onClick={() => setWhy(o => ({ ...o, [k]: !o[k] }))} aria-expanded={!!why[k]} className="w-full px-3 py-2 flex items-center gap-2 text-start" style={tapStyle}><span className="flex-1 min-w-0 text-[13px] font-semibold leading-snug">{h.title}</span><span className="shrink-0 flex t-mut" style={{ transform: why[k] ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
              <div className={'fold' + (why[k] ? ' open' : '')} aria-hidden={!why[k]}><div className="fold-in"><div className="px-3 pb-2">
                <p className="text-[14px] t-sec leading-snug">{h.why}</p>
                {h.alt.length > 0 && <ul className="mt-1 space-y-0.5">{h.alt.map((a, j) => <li key={j} className="text-[13px] leading-snug flex gap-2"><span className="t-mut">•</span><span>{a}</span></li>)}</ul>}
              </div></div></div>
            </div>
          ))}
        </div>
        <p className="text-[14px] t-mut leading-snug mt-2">{i18t("This is an assessment, not a rule. If the cycle works for you, keep it.")}</p>
      </div>
      <p className="text-[14px] t-mut leading-snug mt-2">{i18t("Changes apply to suggestions from now on. Your history stays as it is.")}</p>
    </FoldCard>
  );
}

/* Сворачиваемая карточка в едином стиле: строка-заголовок с иконкой и сводкой, содержимое выезжает */
const reduceMotion = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
