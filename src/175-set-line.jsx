/* ---------- Правка сделанного подхода ----------
   Вес, повторы и запас меняют прямо в строке, галочка, дата и отдых остаются. Пока человек печатает, запись прежняя: новое число
   попадает в неё, когда он вышел из поля. Пустой вес и пустые повторы не записываем, возвращается прежнее число.
   doneEdit — что поменять в записи; null — менять нечего */
function doneEdit(s, kind, text) {
  if (kind === 'rir') { const v = parseRir(text); return rirText(v) === rirText(s.rir) ? null : { rir: v }; }
  if (kind === 'r') { const v = num(text); return v > 0 && v !== num(s.r) ? { r: String(v) } : null; }
  const kg = parseWeightInput(text, wUnit());
  return kg > 0 && text !== doneText(s, 'w') && Math.abs(kg - num(s.w)) > 0.001 ? { w: kgStr(kg) } : null;
}
const doneText = (s, kind) => kind === 'rir' ? rirText(s.rir) : kind === 'r' ? String(s.r == null ? '' : s.r) : num(s.w) > 0 ? fW(num(s.w)) : '';
/* шаг кнопками «−» и «+»: пустых повторов и запаса больше десяти не бывает */
function doneStep(s, what, dir, step) {
  if (what === 'rir') return { rir: Math.min(10, Math.max(0, (parseRir(rirText(s.rir)) || 0) + dir)) };
  if (what === 'r') return { r: String(Math.max(1, num(s.r) + dir)) };
  return { w: stepW(num(s.w), dir, step) };
}
function DoneField({ s, kind, onSave, ...rest }) {
  const [draft, setDraft] = useState(null), save = useRef(null);
  const clean = v => kind === 'w' ? cleanW(v) : kind === 'r' ? v.replace(/[^0-9]/g, '').slice(0, 3) : rirText(parseRir(v));
  useEffect(() => { save.current = () => { const p = draft == null ? null : doneEdit(s, kind, draft); if (p) onSave(p); }; });
  /* сняли галочку или ушли с экрана, не выходя из поля: число не теряется */
  useEffect(() => () => save.current(), []);
  return <input {...rest} inputMode={kind === 'w' ? 'decimal' : 'numeric'} value={draft == null ? doneText(s, kind) : draft} onFocus={selAll} onChange={ev => setDraft(clean(ev.target.value))} onBlur={() => { save.current(); setDraft(null); }} onKeyDown={ev => { if (ev.key === 'Enter') ev.currentTarget.blur(); }} />;
}
/* ---------- Строка подхода: одна на обычный режим и режим одного упражнения (big) ---------- */
function SetLine({ e, c, s, i, big, isNow, delSetAt, swipeBusy, setField, editDone, toggleDone, mainBtn, doneSt, odd }) {
  const r0 = useRef(null); /* повторы при входе в поле: вышли, не изменив, — вопросов нет */
  const now = isNow(e.id, i) && !s.done, dim = s.done ? 0.72 : 1, H = big ? 'h-14' : 'h-12', ID = big ? ['fw-' + i, 'fr-' + i, 'frir-' + i] : ['w', 'r', 'rir'].map(x => x + '-' + e.id + '-' + i);
  const inp = 'rounded-[var(--radius-control)] w-full px-0.5 text-center font-semibold num ' + H + ' ' + c.fld(s, i), fs = big ? SET_FS_F : SET_FS;
  const doneField = (kind, id, label) => <DoneField key={'done-' + kind} s={s} kind={kind} id={id} aria-label={label} className={inp} style={{ opacity: dim, fontSize: fs }} placeholder="—" onSave={p => { editDone(e.id, i, p); if (kind !== 'rir') odd.check(e, i, kind, num(p[kind])); }} />;
  return (<>
    <SwipeRow onDelete={() => delSetAt(e.id, i)} disabled={s.done || (swipeBusy(e.id) && !s.was)} className={'grid gap-2 items-center' + (isFresh(e.id, i) ? ' enter' : '') + (now ? ' set-now' : '')} style={{ gridTemplateColumns: big ? SET_COLS_F : SET_COLS }}>
      <span aria-label={s.wu ? i18t("Warm-up set ") + (c.wuIdx(i) + 1) : i18t("Working set ") + (c.wIdx(i) + 1)} aria-current={now ? 'step' : undefined} className={'num font-bold text-center ' + (big ? 'text-[15px]' : 'text-[14px]')} style={{ color: now ? 'var(--accent)' : s.wu ? 'var(--text-muted)' : 'var(--text-primary)', opacity: dim }}>{s.wu ? i18t("W") + (c.wuIdx(i) + 1) : c.wIdx(i) + 1}</span>
      {s.done ? doneField('w', ID[0], i18t("Weight, set {{n}}", { n: i + 1 })) : <WInput aria-label={i18t("Weight, set {{n}}", { n: i + 1 })} id={ID[0]} className={inp} style={{ opacity: dim, fontSize: fs }} placeholder={c.phW(s, i)} kg={s.w} onKg={v => setField(e.id, i, { w: v })} onLeave={() => odd.check(e, i, 'w')} />}
      {s.done ? doneField('r', ID[1], i18t("Reps, set {{n}}", { n: i + 1 })) : <input aria-label={i18t("Reps, set {{n}}", { n: i + 1 })} id={ID[1]} inputMode="numeric" className={inp} style={{ opacity: dim, fontSize: fs }} placeholder={c.phR(s, i)} value={s.r} onFocus={ev => { r0.current = s.r; selAll(ev); }} onBlur={() => { if (s.r !== r0.current) odd.check(e, i, 'r'); }} onChange={ev => setField(e.id, i, { r: ev.target.value.replace(/[^0-9]/g, '') })} />}
      {s.wu
        ? <span aria-label={i18t("RIR is not needed for warm-up")} className={'flex items-center justify-center t-mut ' + (big ? 'h-14 text-[20px]' : 'h-12 text-[18px]')}>—</span>
        : s.done ? doneField('rir', ID[2], i18t("RIR, set {{n}}", { n: i + 1 })) : <input aria-label={i18t("RIR, set {{n}}", { n: i + 1 })} id={ID[2]} inputMode="numeric" maxLength={3} className={inp} style={{ opacity: dim, fontSize: fs }} placeholder="—" value={rirText(s.rir)} onFocus={selAll} onChange={ev => setField(e.id, i, { rir: parseRir(ev.target.value) })} />}
      {(!s.done && i === c.curIdx && !s.was && !canRetick(s, Date.now())) ? mainBtn(e, i, big ? 'h-14 w-14' : 'h-12 w-12', !!big)
        : <button aria-label={i18t("Set done")} aria-pressed={!!s.done} onClick={() => toggleDone(e, i)} className={'rounded-full flex items-center justify-center border-2 ' + (big ? 'h-14 w-14' : 'h-12 w-12')} style={doneSt(s, i === c.curW)}>
          {s.done && <span className="pop flex"><Icon n="check" size={big ? 26 : 24} sw={3} /></span>}
        </button>}
    </SwipeRow>
    <OddAsk q={odd.of(e, i, c.sets)} onFix={odd.fix} onOk={odd.ok} />
  </>);
}
