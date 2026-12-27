/* ---------- Блоки «Аналитики»: каждый получает готовые цифры из StatsTab ---------- */
/* Упражнения за период */
function PeriodExercisesBlock({ exName, exRows, maxExTon }) {
  return (
    <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold mb-3">{i18t("Exercises for the period")}</h2>
            {exRows.length === 0 && <div className="text-[14px] t-sec py-3">{i18t("No completed sets in this period. Tick off sets in the diary.")}</div>}
            <div className="space-y-4">
              {exRows.map(r => (
                <div key={r.id}>
                  <div className="flex justify-between gap-3 items-baseline">
                    <span className="text-[15px] font-medium min-w-0 leading-snug break-words">{exName(r.id)}</span>
                    <span className="num text-[14px] t-pri shrink-0">{fmtKg(r.ton)}<span className="u">{wLab()}</span></span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--border-subtle)] mt-1.5 overflow-hidden"><div className="h-full rounded-full" style={{ width: (r.ton / maxExTon * 100) + '%', background: ACCENT }} /></div>
                  <div className="num text-[13px] t-sec mt-1">{r.top ? i18t("Best set ") + fW(r.top.wt) + '×' + r.top.r + ' · ' + E1() + ' ' + fE(r.top.e1) + ' ' + wLab() + ' · ' + i18t("{{n}} sets", { n: r.n }) : r.n > 0 ? r.n + i18t(" sets without weight: enter weight to calculate e1RM") : i18t("Warm-up only")}{r.wuN > 0 ? i18t(" · warm-up: ") + r.wuN : ''}</div>
                </div>
              ))}
            </div>
          </section>
  );
}
/* Список под картой: чего не хватает до ориентира. За один день сравнивать с недельным ориентиром нельзя, там просто сделанное. */
function LoadList({ ahead, day, going, goals, onSel, plan, val }) {
  const [all, setAll] = useState(false);
  const ids = ['chest', ...Array.from(new Set([...Object.keys(SHAPES.front), ...Object.keys(SHAPES.back)])).filter(m => !CHEST_PARTS.includes(m))];
  /* Мелкие мышцы (NO_GOAL) попадают в отстающие, только если в программе есть упражнение именно на них; иначе они видны лишь в полном списке */
  const noGoal = m => NO_GOAL.includes(m) && !goals.has(m);
  const list = going ? ids.sort((a, b) => (noGoal(a) - noGoal(b)) || plan(a) - plan(b) || val(a) - val(b)) : day ? ids.filter(m => val(m) > 0).sort((a, b) => val(b) - val(a)) : ids.sort((a, b) => (noGoal(a) - noGoal(b)) || val(a) - val(b));
  const full = day && !going ? Math.max(1, ...list.map(val)) : LOAD_GOAL * 2, shown = all ? list : list.slice(0, 5);
  return (
    <div className="mt-4">
      <h3 className="text-[15px] font-semibold">{going ? RQ('Нагрузка за неделю', 'Load this week') : day ? RQ('Нагрузка за сегодня', 'Load today') : RQ('Меньше всего нагрузки', 'Least trained')}</h3>
      {going && <div data-going="" className="text-[13px] t-sec">{tpl(RQ('Сделано {n} из {m} тренировок. Штриховка и бледная полоска: сколько добавят оставшиеся ({d}). Ориентир для роста около 10 подходов.', '{n} of {m} workouts done. Hatching and the pale bar show what the remaining ones add ({d}). Growth guideline: about 10 sets.'), { n: going[0], m: going[1], d: ahead.days.join(', ') })}</div>}
      {!day && <div className="text-[13px] t-sec">{RQ('Ориентир для роста: около 10 подходов в неделю на мышцу', 'Growth guideline: about 10 sets per muscle a week')}</div>}
      <div className="mt-1 divide-y divide-[color:var(--border-subtle)]">
        {shown.map(m => {
          const v = val(m), w = going ? plan(m) : v, [, c, o] = LOAD_STEPS[loadStep(v)];
          return (
            <button key={m} data-row={m} onClick={() => onSel(m)} className="w-full min-h-[44px] py-2 grid items-center gap-3 text-left text-[14px]" style={{ gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr) 4.4rem' }}>
              <span className="leading-tight break-words">{mapName(m)}</span>
              <span className="relative h-1.5 rounded-full bg-[var(--border-subtle)]" aria-hidden="true">
                {w > v && <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: Math.min(100, w / full * 100) + '%', background: LOAD_STEPS[loadStep(w)][1], opacity: 0.35 }} />}
                <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: Math.min(100, v / full * 100) + '%', background: c, opacity: o }} />
                {(!day || going) && !noGoal(m) && <span className="absolute rounded-full" style={{ left: '50%', top: -3, bottom: -3, width: 1.5, background: 'var(--text-muted)' }} />}
              </span>
              <span className="num t-sec text-right whitespace-nowrap">{w > v ? fmtN(v) + ' → ' + fmtN(w) : day || noGoal(m) || v >= LOAD_GOAL ? fmtN(v) : i18t("{{n}} of {{m}}", { n: fmtN(v), m: LOAD_GOAL })}</span>
            </button>
          );
        })}
      </div>
      {list.length > 5 && <button onClick={() => setAll(x => !x)} aria-expanded={all} className="w-full h-11 text-[14px] font-semibold" style={{ color: 'var(--accent)' }}>{all ? RQ('Свернуть список', 'Show fewer') : RQ('Все мышцы', 'All muscles')}</button>}
    </div>
  );
}
/* Карточка мышцы: встаёт на место списка */
function MuscleCard({ T, all, plan, avg, day, exName, onClose, onSel, sel, setSt, st, val, vols }) {
  const part = CHEST_PARTS.includes(sel) ? sel : null, id = part ? 'chest' : sel, o = vols[id];
  const ref = useRef(null);
  /* Сдвигаем экран ровно настолько, чтобы была видна шапка карточки: фигура должна оставаться под рукой */
  useEffect(() => { try { const r = ref.current.getBoundingClientRect(), low = r.top + Math.min(r.height, 170) - (window.innerHeight - 100), dy = r.top < 90 ? r.top - 100 : low > 0 ? low : 0; if (dy) window.scrollBy({ top: dy, behavior: 'smooth' }); } catch (e) { quiet(e); } }, [id]);
  const accent = it => { const w = mapWeights(baseId(it.id), exName(baseId(it.id))) || {}; return CHEST_PARTS.slice().sort((a, b) => (w[b] || 0) - (w[a] || 0))[0]; };
  const will = plan ? plan(id) : 0, v = val(id), k0 = loadStep(v), f1 = n => fmtN(Math.round(n * 10) / 10);
  const items = o ? Object.values(o.items).sort((a, b) => b.v - a.v) : [];
  const tips = st.program.flatMap(d => d.exercises).map(x => ({ x, p: (mapWeights(x.id, x.name) || {})[id] || 0 })).filter(t => t.p > 0).sort((a, b) => b.p - a.p).slice(0, 2);
  return (
    <div ref={ref} className="enter mt-4 rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4" style={{ border: '1px solid var(--border-accent)' }} role="region" aria-label={i18t("Muscle: ") + mapName(id)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[18px] font-semibold leading-tight break-words">{mapName(id)}</div>
          {o && <div className="num text-[13px] t-sec">{avg ? tpl(RQ('всего {n}: ', '{n} total: '), { n: f1(o.v) }) : ''}{f1(o.dir)} {i18t("direct ·")} {f1(o.ind)} {i18t("indirect")}</div>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="num text-[24px] font-bold leading-none">{fmtN(v)}<span className="u">{avg ? RQ('в неделю', 'a week') : i18t("sets")}</span></div>
          <button aria-label={i18t("Close muscle card")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center"><Icon n="x" size={17} /></button>
        </div>
      </div>
      {!day && (
        <>
          <div className="mt-3 flex gap-1" role="img" aria-label={i18t("Volume: ") + loadLabel(v)}>
            {LOAD_STEPS.map(([l, c, op], k) => <div key={l} className="flex-1 h-1.5 rounded-full" style={{ background: c, opacity: k === k0 ? op : 0.3 * op }} />)}
          </div>
          <div className="flex gap-1 mt-1">
            {LOAD_STEPS.map(([l], k) => <span key={l} className="num flex-1 text-center text-[12px]" style={{ color: k === k0 ? 'var(--accent)' : 'var(--text-muted)', fontWeight: k === k0 ? 600 : 500 }}>{l}</span>)}
          </div>
          {v > 0 && <div className="text-[13px] t-sec mt-1.5">{loadLabel(v)}</div>}
        </>
      )}
      {will > v && <div data-will="" className="num text-[13px] t-sec mt-2">{tpl(RQ('К концу недели будет {n}, если сделать оставшиеся тренировки.', '{n} by the end of the week if you do the remaining workouts.'), { n: fmtN(will) })}</div>}
      {id === 'chest' && v > 0 && (
        <div className="mt-3">
          {CHEST_PARTS.map(k => {
            const pv = val(k), on = part === k, [, c, op] = LOAD_STEPS[loadStep(pv)];
            return (
              <button key={k} data-part={k} aria-pressed={on} onClick={() => onSel(on ? 'chest' : k)} className="w-full min-h-[44px] grid items-center gap-3 text-left text-[14px]" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr) 2.2rem', color: on ? 'var(--accent)' : 'var(--text-primary)', fontWeight: on ? 600 : 400 }}>
                <span className="leading-tight">{mapName(k)}</span>
                <span className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: Math.min(100, pv / Math.max(1, ...CHEST_PARTS.map(val)) * 100) + '%', background: c, opacity: op }} /></span>
                <span className="num text-right">{fmtN(pv)}</span>
              </button>
            );
          })}
          <div className="text-[13px] t-sec">{RQ('Отделы груди: примерная оценка по наклону.', 'Chest regions are estimated from the bench angle.')}{!day && ' ' + RQ('Ориентир относится ко всей груди.', 'The guideline is for the whole chest.')}</div>
        </div>
      )}
      {items.length > 0 ? (
        <div className="mt-2 divide-y divide-[color:var(--border-subtle)]">
          {items.map(it => (
            <div key={it.id} className="py-2.5 text-[14px]">
              <div className="flex justify-between items-baseline gap-3">
                <span className="min-w-0 leading-snug break-words font-medium">{exName(it.id)}</span>
                <span className="text-[12px] font-semibold px-2 py-0.5 rounded-full shrink-0" style={it.pct >= 100 ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'var(--bg-control)', color: 'var(--text-secondary)' }}>{it.pct >= 100 ? i18t("Primary") : i18t("Supporting")}</span>
              </div>
              <div className="num text-[13px] t-sec mt-0.5">{it.sets} × {it.pct}% = {fmtN(it.v)} {' '}{i18t("sets · volume")}{' '}{fmtKg(it.ton)}<span className="u">{wLab()}</span></div>
              {it.days.size > 1 && it.days.size < 5 && <div data-days="" className="num text-[13px] t-sec">{RQ('Дни: ', 'Days: ')}{[...it.days].sort().map(fmtDM).join(', ')}</div>}
              {it.bw && <div className="num text-[13px] t-sec">{i18t("Best:")}{' '}{fW(it.bw.wt)}<span className="u">{wLab()}</span> × {it.bw.r} · {E1()} {fE(it.bw.e1)}<span className="u">{wLab()}</span></div>}
              {id === 'chest' && <div className="text-[13px]" style={{ color: part && accent(it) === part ? 'var(--accent)' : 'var(--text-secondary)' }}>{RQ('Акцент: ', 'Focus: ')}{mapName(accent(it))}</div>}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-[13px] t-sec mt-3">
          {i18t("This muscle wasn't trained in the selected period.")}
          <div className="mt-1">{tips.length > 0 ? <>{i18t("In your program it's trained by:")}{' '}<span className="t-pri">{tips.map(t => t.x.name).join(', ')}</span>.</> : RQ('В вашей программе нет упражнений на неё.', 'Your program has no exercises for it.')}</div>
        </div>
      )}
      <MuscleTrend key={'t' + sel} T={T} all={all} exName={exName} id={sel} st={st} />
      <MuscleAdd key={sel} id={sel} st={st} setSt={setSt} />
    </div>
  );
}
/* Карта нагрузки: одна крупная фигура, другая сторона — в углу и служит переключателем; под ними список или карточка мышцы.
   weeks — на сколько недель делить подходы периода */
/* going — неделя ещё идёт: показываем сделанное, но не говорим «мало» */
const mapMode = { v: 'load' }; /* выбранный режим помним, пока приложение открыто */
function LoadMapBlock({ all, T, day: oneDay, going, exName, scope, selM, setSelM, setSt, st, unmapped, vols, weeks, work }) {
  const [view, setView] = useState('front'), other = view === 'front' ? 'back' : 'front';
  const day = oneDay || !!going, avg = weeks > 1, side = v => v === 'front' ? i18t("Front") : i18t("Rear");
  const [mode, setMode0] = useState(mapMode.v), resting = mode === 'rest';
  const setMode = m => { mapMode.v = m; setMode0(m); if (CHEST_PARTS.includes(selM)) setSelM('chest'); };
  const rest = useMemo(() => resting ? muscleRest(all, id => mapWeights(baseId(id), exName(baseId(id))), T) : {}, [resting, all, st.program, st.programs, T]);
  const look = resting ? { tone: m => REST_STEPS[Math.min(2, restLeft(rest, m))], label: m => restWhen(restLeft(rest, m)) } : null;
  const pick = id0 => { const id = resting && CHEST_PARTS.includes(id0) ? 'chest' : id0; if (!onSide(view, id)) setView(other); setSelM(p => p === id ? null : id); };
  const flip = () => { if (selM && !onSide(other, selM)) setSelM(null); setView(other); };
  const val = m => vols[m] ? Math.round(vols[m].v / weeks * 10) / 10 : 0;
  /* Прогноз: сделанное за неделю плюс то, что добавят оставшиеся тренировки программы */
  const ahead = useMemo(() => {
    if (!going) return null;
    const n = {}; work.forEach(s => { n[s.id0] = (n[s.id0] || 0) + 1; });
    return weekAhead(st, new Set(going[2]), n);
  }, [st.logs, st.program, work.length, !!going, going && going[2].join()]);
  const plan = ahead ? m => Math.round(((vols[m] ? vols[m].v : 0) + (ahead.add[m] || 0)) * 10) / 10 : undefined;
  const goals = useMemo(() => new Set(st.program.flatMap(d => d.exercises).flatMap(x => { const w = mapWeights(x.id, x.name) || {}; return NO_GOAL.filter(m => w[m] >= 100); })), [st.program]);
  return (
    <section className={cardCls + " p-4"}>
      <h2 className="text-[17px] font-semibold">{i18t("Load map")}</h2>
      <div className="seg p-1 mt-2 mb-3 flex gap-1" role="radiogroup" aria-label={RQ('Что показывает карта', 'What the map shows')}>
        {[['load', RQ('Нагрузка', 'Load')], ['rest', RQ('Отдых', 'Recovery')]].map(([m, l]) => <button key={m} data-mode={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={'flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (mode === m ? 'seg-on' : 'seg-off')}>{l}</button>)}
      </div>
      <div className="text-[13px] t-sec">{resting ? RQ('Когда мышцу снова можно нагружать. Примерная оценка по числу подходов и дням после них. Если мышца болит, дайте ей ещё день.', 'When a muscle is ready again. A rough estimate from sets and days since. If a muscle is sore, give it another day.') : avg ? RQ('Рабочие подходы на мышцу, в среднем за неделю. Помогающие мышцы считаются частично.', 'Working sets per muscle, weekly average. Supporting muscles count partially.') : RQ('Рабочие подходы на мышцу. Помогающие мышцы считаются частично.', 'Working sets per muscle. Supporting muscles count partially.')}</div>
      <div data-keep="1">
        {/* data-nodrag: долгое нажатие на фигуру выбирает мышцу, а не поднимает всю карточку */}
        <div data-nodrag="1" className="mt-3 flex justify-center items-start gap-2">
          <div key={view} className="enter flex-1 min-w-0 max-w-[260px]"><BodyMap view={view} val={val} sel={selM} onSel={pick} {...(look || { plan })} /></div>
          <div className="shrink-0 w-[78px]">
            <button data-flip={other} onClick={flip} aria-label={view === 'front' ? RQ('Показать вид сзади', 'Show back view') : RQ('Показать вид спереди', 'Show front view')} className="w-full px-1.5 pt-2 pb-1.5 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] t-sec" style={{ border: '1px solid var(--border-subtle)' }}>
              <BodyMap mini view={other} val={val} {...(look || { plan })} />
              <span className="block mt-1">{side(other)}</span>
            </button>
            <div className="mt-4 grid gap-2 pl-1.5 text-[12px] t-sec">
              {(resting ? REST_STEPS.map(([l, c, o]) => [l(), c, o]) : LOAD_STEPS).map(([l, c, o]) => (
                <span key={l} className="num flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c, opacity: o, boxShadow: 'inset 0 0 0 1px var(--sil-line)' }} />{l}</span>
              ))}
            </div>
          </div>
        </div>
        {resting ? (selM ? <RestCard exName={exName} id={selM} onClose={() => setSelM(null)} rest={rest} /> : <RestDays rest={rest} st={st} />)
          : selM ? <MuscleCard T={T} all={all} plan={plan} setSt={setSt} avg={avg} day={day} exName={exName} onClose={() => setSelM(null)} onSel={setSelM} sel={selM} st={st} val={val} vols={vols} />
          : work.length > 0 || ahead ? <LoadList ahead={ahead} plan={plan} day={day} going={going} goals={goals} onSel={pick} val={val} />
          : <div className="mt-3 text-center text-[13px] t-sec">{scope.some(x => x.wu) ? i18t("Only working sets are highlighted.") : RQ('За этот период рабочих подходов нет. После тренировки мышцы подсветятся.', 'No working sets in this period. Muscles light up after a workout.')}</div>}
      </div>
      {!resting && unmapped.length > 0 && <div className="text-[13px] t-sec mt-2 text-center">{i18t("Not linked to muscles:")}{' '}{unmapped.map(exName).join(', ')}</div>}
    </section>
  );
}
/* Баланс движений */
function BalanceBlock({ pullV, pushPct, pushV }) {
  return (
    <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("Movement balance")}</h2>
            <div className="text-[13px] t-sec mb-3">{i18t("Push and pull by sets for the period")}</div>
            {pushPct == null ? <div className="text-[14px] t-sec py-2">{i18t("Not enough data for the period.")}</div> : (
              <>
                <div className="flex h-3 rounded-full overflow-hidden bg-[var(--border-subtle)]">
                  <div style={{ width: pushPct + '%', background: ACCENT }} />
                  <div style={{ width: (100 - pushPct) + '%', background: 'var(--accent-mid)' }} />
                </div>
                <div className="flex justify-between mt-2 text-[15px]">
                  <span className="num font-semibold" style={{ color: ACCENT }}>{i18t("Push")}{' '}{pushPct}%</span>
                  <span className="num font-semibold" style={{ color: 'var(--text-secondary)' }}>{i18t("Pull")}{' '}{100 - pushPct}%</span>
                </div>
                <div className="num text-[13px] t-sec mt-1">{i18t("Push")}{' '}{fmtN(pushV)} {' '}{i18t("· pull")}{' '}{fmtN(pullV)} {' '}{i18t("sets including supporting muscles")}</div>
              </>
            )}
          </section>
  );
}
/* длинные немецкие названия переносим по слогам, а не посреди буквы */
const HYPH = () => ({ hyphens: /^de/.test(LOC()) ? 'auto' : 'manual', overflowWrap: 'break-word' });
/* Лучшее за всё время, часть блока «Рекорды» */
function PrWall({ noPrCount, prOpen, prRows, setPrOpen }) {
  return (
    <>
            <div className="text-[13px] t-sec mb-1">{i18t("All time, working sets only")} · <TermTip id="e1" label={RQ('что такое расч. максимум', 'what is e1RM')} className="font-semibold" /></div>
            <div>
              {(() => {
                const row = r => (
                <div key={r.id} data-best={r.id} className={"py-3 border-t border-[color:var(--border-subtle)]" + (r.none ? "" : " first:border-t-0")}>
                  <div className="flex items-baseline justify-between gap-3"><span className="min-w-0 text-[15px] font-medium leading-snug break-words" style={HYPH()} lang={LOC()}>{r.name}</span>{!r.none && <span className="num shrink-0 text-[15px] font-semibold">{fW(r.bw.wt) + '\u00a0' + wLab() + ' × ' + r.bw.r}</span>}</div>
                  {r.none ? <div className="text-[13px] t-mut">{i18t("No completed sets yet")}</div> : <div className="mt-0.5 flex items-center justify-between gap-3 num text-[13px] t-sec"><span>{r.bw.d ? fmtD(r.bw.d) : ''}</span><span className="flex items-center gap-2"><span className="wide-only"><Spark v={r.hist} /></span><span>{E1() + ' ' + fE(r.be.e1)}</span></span></div>}
                </div>
                );
                return (<>
                  {prRows.filter(r => !r.none).map(row)}
                  <div className={'fold' + (prOpen ? ' open' : '')} aria-hidden={!prOpen}><div className="fold-in">{prRows.filter(r => r.none).map(row)}</div></div>
                </>);
              })()}
            </div>
            {noPrCount > 0 && (
              <button onClick={() => setPrOpen(o => !o)} className="w-full h-11 mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold t-sec flex items-center justify-center gap-1.5">
                {prOpen ? i18t("Hide exercises without records") : i18p("plural.noPr", noPrCount)}
                <span style={{ display: 'flex', transform: prOpen ? 'rotate(180deg)' : 'none' }}><Icon n="chevd" size={16} /></span>
              </button>
            )}
    </>
  );
}
/* История тренировок */
function HistoryBlock({ histAll, histK, setHistAll, setHistK, wlist }) {
  return (
    <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("Workout history")}</h2>
            <div className="text-[13px] t-sec mb-1">{wlist.length ? i18t("Completed workouts with survey results") : i18t("No completed workouts yet")}</div>
            {wlist.length === 0 ? <div className="text-[13px] t-mut py-2">{i18t("Once you complete all working sets of a day, the workout will appear here.")}</div> : (
              <div className="divide-y divide-[color:var(--border-subtle)]">
                {(histAll ? wlist : wlist.slice(0, 6)).map(w => {
                  const open = histK === w.key, c = w.ci, has = c && !c.skipped && (c.waterIntake || c.workoutRating || c.wellbeing);
                  return (
                    <div key={w.key}>
                      <button aria-expanded={open} onClick={() => setHistK(open ? null : w.key)} className="w-full text-start py-3 flex items-center gap-3 min-h-[44px]">
                        <div className="min-w-0 flex-1">
                          <div className="text-[15px] font-medium leading-snug break-words">{w.name}</div>
                          <div className="text-[13px] t-sec num">{(w.date ? fmtD(w.date) : '—') + ' · ' + i18t("Cycle {{c}}, week {{w}}", { c: w.c, w: w.w })}{w.partial ? i18t(" · early") : ''}</div>
                        </div>
                        <div className="shrink-0 flex items-center gap-2 num text-[13px] t-sec">
                          {has && c.workoutRating ? <span className="flex items-center gap-0.5" style={{ color: 'var(--accent)' }}><StarGlyph on size={13} />{c.workoutRating}</span> : null}
                          {has && c.wellbeing ? <span style={{ color: 'var(--accent)' }} className="flex"><Face v={c.wellbeing} size={17} /></span> : null}
                          {has && c.waterIntake ? <span>{fmtWater(c.waterIntake)}</span> : null}
                          <span className="t-mut flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} sw={1.75} /></span>
                        </div>
                      </button>
                      <Reveal open={open}>{(
                        <div className="pb-3">
                          <div className="grid grid-cols-3 gap-2">
                            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2.5"><div className="text-[12px] t-sec">{i18t("Volume")}</div><div className="num text-[16px] font-bold">{fmtKg(w.ton)}<span className="u">{wLab()}</span></div></div>
                            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2.5"><div className="text-[12px] t-sec">{i18t("Sets")}</div><div className="num text-[16px] font-bold">{w.sets}</div></div>
                            <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2.5"><div className="text-[12px] t-sec">{i18t("Time")}</div><div className="num text-[16px] font-bold">{w.mins > 0 ? w.mins : '—'}{w.mins > 0 ? <span className="u">{i18t("min")}</span> : null}</div></div>
                          </div>
                          {w.partial && <div className="mt-2 text-[13px] t-sec">{i18t("Finished early: some exercises or sets weren't done.")}</div>}
                          <div className="mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
                            {!c ? <div className="text-[13px] t-mut">{i18t("Survey not filled in")}</div> : c.skipped || !has ? <div className="text-[13px] t-mut">{i18t("Survey skipped")}</div> : (
                              <div className="grid gap-2 text-[13px]">
                                <div className="flex items-center justify-between"><span className="t-sec">{i18t("Water")}</span><span className="num" style={{ color: c.waterIntake ? 'var(--text-primary)' : 'var(--text-muted)' }}>{c.waterIntake ? fmtWater(c.waterIntake) : '—'}</span></div>
                                <div className="flex items-center justify-between"><span className="t-sec">{i18t("Workout rating")}</span>{c.workoutRating ? <span className="flex gap-0.5" style={{ color: 'var(--accent)' }} aria-label={c.workoutRating + ' из 5'}>{[1, 2, 3, 4, 5].map(n => <StarGlyph key={n} on={n <= c.workoutRating} size={15} />)}</span> : <span className="t-mut">—</span>}</div>
                                <div className="flex items-center justify-between"><span className="t-sec">{i18t("Well-being")}</span>{c.wellbeing ? <span className="flex items-center gap-1.5" style={{ color: 'var(--accent)' }}><Face v={c.wellbeing} size={17} />{WELL[c.wellbeing - 1]}</span> : <span className="t-mut">—</span>}</div>
                              </div>
                            )}
                          </div>
                          {w.mks.map(m => (
                            <div key={m.id} className="mt-2 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 text-[13px]">
                              <div className="flex items-center justify-between"><span className="t-sec">{i18t("Make-up")}</span><span className="num">{m.date ? fmtD(m.date) : '—'}</span></div>
                              <div className="t-mut mt-1">{!m.ci ? i18t("Survey not filled in") : m.ci.skipped ? i18t("Survey skipped") : [m.ci.waterIntake ? fmtWater(m.ci.waterIntake) : '', m.ci.workoutRating ? i18t("rating ") + m.ci.workoutRating + '/5' : '', m.ci.wellbeing ? WELL[m.ci.wellbeing - 1] : ''].filter(Boolean).join(' · ') || i18t("Survey skipped")}</div>
                            </div>
                          ))}
                        </div>
                      )}</Reveal>
                    </div>
                  );
                })}
              </div>
            )}
            {wlist.length > 6 && <button onClick={() => setHistAll(a => !a)} className="mt-2 w-full h-10 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec text-[13px] font-semibold">{histAll ? i18t("Collapse") : i18t("Show all (") + wlist.length + ')'}</button>}
          </section>
  );
}
/* Календарь активности */
function ActivityBlock({ T, cardCount, cardSet, exName, hmWeeks, outCount, outMap, st, trainCount, trainMap }) {
  /* сразу раскрыта последняя тренировка: какая она была, видно без нажатий */
  const [sel, setSel] = useState(() => { const past = hmWeeks.flat().filter(d => d <= T); return past.filter(d => trainMap[d]).pop() || past.filter(d => outMap[d] || cardSet[d]).pop() || null; });
  const keep = useRef(null); if (sel) keep.current = sel;
  const cur = sel || keep.current;
  const nums = d => (trainMap[d] || []).map(o => o.n).filter(Boolean), numbered = hmWeeks.flat().some(d => nums(d).length > 0);
  return (
    <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("Activity calendar")}</h2>
            <div className="text-[13px] t-sec mb-3">{RQ('Последние 8 недель, слева — дата понедельника', 'Last 8 weeks, Monday date on the left')}.{numbered && ' ' + RQ('Цифра — номер тренировки в программе.', 'The number is the workout’s place in your program.')}</div>
            <div className="grid gap-1" style={{ gridTemplateColumns: '48px repeat(7, minmax(0, 1fr))' }}>
              <span />
              {[0, 1, 2, 3, 4, 5, 6].map(d => <span key={d} className={'text-center text-[11px] font-medium mb-0.5 ' + (d >= 5 ? 't-mut' : 't-sec')}>{weekdayShort(d)}</span>)}
              {hmWeeks.map((wk, w) => (
                <React.Fragment key={w}>
                  <span className="num text-[11px] t-sec self-center whitespace-nowrap">{fmtDM(wk[0])}</span>
                  {wk.map(ds => {
                    if (ds > T) return <span key={ds} aria-hidden="true" className="h-8 rounded-[8px]" style={{ border: '1px dashed var(--border-subtle)' }} />;
                    const tr = trainMap[ds], ot = outMap[ds], cd = !!cardSet[ds];
                    const bg = tr && ot ? 'var(--accent)' : tr ? 'var(--accent-mid)' : ot ? 'var(--accent-soft)' : 'var(--bg-control)';
                    const shadow = sel === ds ? '0 0 0 2px var(--bg-card), 0 0 0 4px var(--text-primary)' : ds === T ? '0 0 0 1.5px var(--accent)' : 'none';
                    const label = [dayFull(ds), ...(tr || []).map(o => o.name || i18t("Workout")), cd && i18t("cardio"), ot && RQ('вне зала', 'off-gym'), !tr && !cd && !ot && RQ('нет записей', 'no records')].filter(Boolean).join(', ');
                    return (
                      <button key={ds} onClick={() => setSel(v => v === ds ? null : ds)} aria-expanded={sel === ds} aria-controls="act-day" aria-label={label} className="h-8 rounded-[8px] flex items-center justify-center gap-1" style={{ ...tapStyle, border: '1.5px solid ' + (ot && !tr ? 'var(--accent-mid)' : 'transparent'), background: bg, boxShadow: shadow }}>
                        {tr && nums(ds).length > 0 && <span className="num text-[13px] font-semibold" style={{ color: ot ? 'var(--on-accent)' : 'var(--text-primary)' }}>{nums(ds).join('+')}</span>}
                        {cd && <span className="block w-1.5 h-1.5 rounded-full" style={{ background: tr && ot ? 'var(--on-accent)' : 'var(--text-primary)' }} />}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-[13px] t-sec">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent-mid)' }} />{i18t("Workout ·")}{' '}{trainCount}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent-soft)', border: '1.5px solid var(--accent-mid)' }} />{i18t("Off-gym ·")}{' '}{outCount}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--accent)' }} />{i18t("Both")}</span>
              {(st.cardio || []).length > 0 && <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--text-primary)' }} />{i18t("Cardio ·")}{' '}{cardCount}</span>}
            </div>
            <Reveal open={!!sel}><div id="act-day" className="pt-3">{cur && <ActivityDay cardio={(st.cardio || []).filter(x => x.date === cur)} d={cur} exName={exName} out={outMap[cur]} st={st} workouts={trainMap[cur]} />}</div></Reveal>
          </section>
  );
}
/* Объём по циклам */
function CycleVolumeBlock({ c, cur, fair, hasPrev, prev, st }) {
  const near = (a, b) => Math.abs(a - b) < 0.5, col = p => (p >= 0 ? ACCENT : 'var(--danger)');
  /* сравнили не всё: неделя идёт, или какой-то тренировки не было в одном из циклов */
  const part = hasPrev ? fair.weeks.map((x, i) => !near(x.now, cur.wt[i]) || !near(x.was, prev.wt[i])) : [], p = pct(fair.now, fair.was);
  const note = (x, i) => (!part[i] ? '' : c === st.cycle && x.done < x.days && i + 1 >= st.week ? i18t("in progress") : x.n < x.days ? i18t("{{n}} of {{m}}", { n: x.n, m: x.days }) : '');
  const e1 = fair.e1.length ? fair.e1.reduce((t, x) => t + x.p, 0) / fair.e1.length : null;
  return (
    <section className={cardCls + " p-4"} data-cyc={c}>
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold">{prev ? i18t("Cycle {{c}} vs cycle {{p}}", { c, p: c - 1 }) : i18t("Cycle") + ' ' + c}</h2>
          <div className="text-[13px] t-sec">{i18t("Weekly volume")}{hasPrev ? i18t(": gray — previous cycle") : ''}</div>
        </div>
        {hasPrev && p != null && <div className="shrink-0 text-end" style={{ maxWidth: 96 }}><div className="num text-[22px] font-bold leading-tight" style={{ color: col(p) }}>{fmtPct(p)}</div>{part.some(Boolean) && <div className="text-[13px] t-sec leading-snug">{sameTxt()}</div>}</div>}
      </div>
      {cur.has || hasPrev ? <BarsChart cur={cur.wt} prev={prev ? prev.wt : cur.wt.map(() => 0)} hasPrev={hasPrev} /> : <div className="text-[14px] t-sec py-6 text-center">{i18t("No data for this cycle yet.")}</div>}
      {hasPrev && p != null && (
        <div className="mt-2 divide-y divide-[color:var(--border-subtle)] border-t border-[color:var(--border-subtle)]">
          {fair.weeks.map((x, i) => x.was > 0 && WEEKS[i] ? (
            <div key={i} data-cw={i + 1} className="flex items-start justify-between gap-3 py-2.5 text-[14px]">
              <span className="shrink-0 whitespace-nowrap flex items-baseline gap-2"><span className="shrink-0 w-2 h-2 rounded-full" style={{ background: WEEKS[i].color }} /><span>{i18t("Week")}{' '}{i + 1}{note(x, i) && <span className="t-sec">{' · ' + note(x, i)}</span>}</span></span>
              <span className="num t-sec text-end">{fmtKg(x.was)} → {fmtKg(x.now)}<span className="u">{wLab()}</span> <b className="ms-1" style={{ color: col(pct(x.now, x.was)) }}>{fmtPct(pct(x.now, x.was))}</b></span>
            </div>
          ) : null)}
          {e1 != null && (
            <div className="flex justify-between gap-3 py-2.5 text-[14px]">
              <span>{i18t("Average e1RM")}</span>
              <b className="num" style={{ color: col(e1) }}>{fmtPct(e1)}</b>
            </div>
          )}
        </div>
      )}
      {(!hasPrev || p == null) && <div className="text-[13px] t-sec mt-2">{hasPrev ? RQ('Одинаковых тренировок для сравнения пока нет.', 'No matching workouts to compare yet.') : i18t("Comparison will appear once the previous cycle has completed sets.")}</div>}
    </section>
  );
}
