/* Как записать подход: одна строка, раскрывается по нажатию. После первого подхода прощается короткой фразой внизу, без окна */
function FirstSetCoach({ st, setSt, working }) {
  const [open, setOpen] = useState(false);
  const coach = (st.coach && typeof st.coach === 'object') ? st.coach : {}, done = anyDoneEver(st);
  const close = v => setSt(p => ({ ...p, coach: { ...((p.coach && typeof p.coach === 'object') ? p.coach : {}), first: v } }));
  useEffect(() => { if (st.demo) return; if (!done) { COACH.seen = true; return; } if (!coach.first && COACH.seen) { close('done'); notify(RQ('Первый подход записан', 'First set logged')); } }, [done, !!st.demo]);
  if (coach.first || done) return null;
  const steps = [
    [i18t("Check the weight and reps"), i18t("Gray numbers are suggestions. Keep them or type your own."), working],
    [i18t("Tap «Start» at the bottom"), i18t("Do the set. The timer counts how long it takes."), working],
    [i18t("Tap the check when you finish"), i18t("Rest starts counting by itself."), false],
  ];
  return (
    <section className="rounded-[var(--radius-control)] bg-[var(--bg-control)]" onClick={ev => { if (open) tapClose(ev, () => setOpen(false)); }}>
      <div className="flex items-center">
        <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="flex-1 min-w-0 min-h-11 ps-3.5 pe-2 flex items-center gap-2.5 text-start text-[14px] font-semibold" style={tapStyle}>
          <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="play" size={15} /></span><span className="flex-1 min-w-0">{i18t("How to log a set")}</span>
          <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
        </button>
        <button onClick={() => close('dismissed')} aria-label={i18t("Hide tips")} className="shrink-0 w-11 h-11 flex items-center justify-center t-mut" style={tapStyle}><Icon n="x" size={15} /></button>
      </div>
      <Reveal open={open}><ol className="px-3.5 pb-3.5 pt-1 space-y-2.5">
        {steps.map(([t, d, ok], i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center num text-[13px] font-bold" style={ok ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { background: 'var(--bg-card)', color: 'var(--text-secondary)' }} aria-hidden="true">{ok ? <Icon n="check" size={14} sw={3} /> : i + 1}</span>
            <span className="min-w-0"><span className="block text-[14px] font-semibold">{t}</span><span className="block text-[13px] t-sec leading-snug">{d}</span></span>
          </li>
        ))}
      </ol></Reveal>
    </section>
  );
}

/* Стартовый вес: для упражнения без истории спрашиваем рабочий вес и заполняем разминку и рабочие подходы.
   now — упражнение, которое сейчас на очереди: вопрос раскрыт только у него, у остальных — короткая кнопка.
   Мышцу уже тренировали другими упражнениями — вес сразу подставлен по тем записям (src/538-start-weight.jsx) */
function StartWeight({ st, e, grip, now, step, eq, onFill, onSkip, initial }) {
  const [asked, setAsked] = useState(false);
  const { logs, program, programs, imported, cycle, week, deloads } = st;
  const est = useMemo(() => (initial > 0 ? null : startGuess({ logs, program, programs, imported, cycle, week, deloads, progId: st.progId }, e, grip)), [logs, program, programs, imported, cycle, week, deloads, st.progId, e, grip, initial]);
  /* пока человек ничего не вписал, число следует за расчётом: похожее упражнение могут сделать и на этой же тренировке */
  const [typed, setV] = useState(null), ready = initial > 0 ? initial : est ? est.kg : 0;
  const v = typed != null ? typed : ready > 0 ? String(fW(ready)) : '';
  const [help, setHelp] = useState(false);
  const kg = parseWeightInput(v, wUnit());
  /* первый вес сравнить не с чем: переспрашиваем, только если он велик для такого снаряда */
  const [q, setQ] = useState(null);
  const fill = () => { const hit = q || Math.abs(kg - ready) < 0.01 ? null : oddW(kg, [], false, eq); if (hit) setQ({ kind: 'w', src: '', ref: 0, v: kg, guess: oddGuess(kg, 0), hot: 0 }); else onFill(kg); };
  if (!now && !asked) return <button data-askw="1" onClick={() => setAsked(true)} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={{ ...tapStyle, color: 'var(--accent)', background: 'var(--bg-control)' }}><Icon n="plus" size={15} />{est ? tpl(RQ('Рабочий вес: примерно {w}', 'Working weight: about {w}'), { w: fW(est.kg) + '\u00a0' + wLab() }) : RQ('Указать рабочий вес', 'Set your working weight')}</button>;
  return (
    <div className="mt-3 p-3.5 rounded-[var(--radius-control)]" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-accent)' }}>
      <div className="text-[15px] font-semibold">{est ? tpl(RQ('Попробуйте начать с {w}', 'Try starting with {w}'), { w: fW(est.kg) + '\u00a0' + wLab() }) : i18t("What weight do you usually use here?")}</div>
      {est ? <div data-startfrom="" className="text-[14px] t-sec mt-0.5 leading-snug">{est.same ? RQ('По вашим записям этого упражнения:', 'From your records of this exercise:') : RQ('По вашим записям на ту же группу мышц:', 'From your records for the same muscle group:')}
        <ul className="mt-1 space-y-0.5">{est.from.map((x, i) => <li key={i} className="flex items-baseline justify-between gap-3"><span className="min-w-0 break-words">{x.name}</span><span className="shrink-0 num font-semibold t-pri">{fW(x.w) + '\u00a0' + wLab() + ' × ' + x.r}</span></li>)}</ul>
      </div> : <div className="text-[14px] t-sec mt-0.5 leading-snug">{i18t("We'll fill in the working sets and work out the warm-up.")}</div>}
      <div className="flex flex-wrap gap-2 mt-2.5">
        <label className="relative min-w-0" style={{ flex: '999 1 150px' }}>
          <span className="sr-only">{i18t("Working weight")}</span>
          <input inputMode="decimal" value={v} onFocus={selAll} onChange={e => { setQ(null); setV(cleanW(e.target.value).slice(0, 6)); }} onKeyDown={e => { if (e.key === 'Enter' && kg > 0) fill(); }} placeholder={i18t("e.g. 40")} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] ps-3 pe-9 font-semibold num" />
          <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[13px] t-sec">{wLab()}</span>
        </label>
        <button disabled={!(kg > 0)} onClick={fill} className="grow shrink-0 h-11 px-4 rounded-[var(--radius-control)] text-[15px] font-semibold" style={btnPri}>{i18t("Fill in")}</button>
      </div>
      <div className={q ? 'mt-2.5' : ''}><OddAsk q={q} onFix={() => (q.guess > 0 ? onFill(q.guess) : setQ(null))} onOk={() => onFill(kg)} /></div>
      <div className="flex items-center justify-between gap-3 mt-2">
        <button onClick={() => setHelp(h => !h)} aria-expanded={help} className="h-9 text-[13px] font-semibold" style={{ ...tapStyle, color: 'var(--accent)' }}>{est ? RQ('Как это посчитано', 'How this is worked out') : i18t("Not sure where to start?")}</button>
        <button onClick={onSkip} className="h-9 text-[13px] font-semibold t-sec" style={tapStyle}>{i18t("Skip")}</button>
      </div>
      {help && <p className="text-[14px] t-sec leading-snug">{est ? tpl(RQ('Это осторожная оценка: примерно на {r} повт., чтобы оставалось ещё 2 или больше. Тренажёры в залах разные, поэтому проверьте вес на разминке. Если легко, добавьте {s}. Знаете свой вес — впишите его. После первой тренировки приложение считает уже по самому упражнению.', 'This is a cautious estimate: about {r} reps with 2 or more left in reserve. Machines differ between gyms, so check the weight in the warm-up. If it feels easy, add {s}. If you know your weight, type it in. After the first workout the app goes by this exercise itself.'), { r: est.reps, s: fW(step) + ' ' + wLab() }) : i18t("Pick a light weight you can lift 15 times with clean form: an empty bar (20 kg), light dumbbells or the lightest stack on the machine. If the last reps feel easy, add {{s}} next time. The app will then suggest weights by itself.", { s: fW(step) + ' ' + wLab() })}</p>}
    </div>
  );
}

/* ---------- Готовность к тренировке и облегчённый режим ---------- */
const firstNum = t => { const m = String(t || '').replace(',', '.').match(/\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : null; };
