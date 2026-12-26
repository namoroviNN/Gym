/* ---------- Строка подхода: одна на обычный режим и режим одного упражнения (big) ---------- */
function SetLine({ e, c, s, i, big, isNow, delSetAt, swipeBusy, setField, lockProps, toggleDone, mainBtn, doneSt, odd }) {
  const r0 = useRef(null); /* повторы при входе в поле: вышли, не изменив, — вопросов нет */
  const now = isNow(e.id, i) && !s.done, dim = s.done ? 0.72 : 1, H = big ? 'h-14' : 'h-12', ID = big ? ['fw-' + i, 'fr-' + i, 'frir-' + i] : ['w', 'r', 'rir'].map(x => x + '-' + e.id + '-' + i);
  const inp = 'rounded-[var(--radius-control)] w-full px-0.5 text-center font-semibold num ' + H + ' ' + c.fld(s, i), fs = big ? SET_FS_F : SET_FS;
  return (<>
    <SwipeRow onDelete={() => delSetAt(e.id, i)} disabled={s.done || (swipeBusy(e.id) && !s.was)} className={'grid gap-2 items-center' + (isFresh(e.id, i) ? ' enter' : '') + (now ? ' set-now' : '')} style={{ gridTemplateColumns: big ? SET_COLS_F : SET_COLS }}>
      <span aria-label={s.wu ? i18t("Warm-up set ") + (c.wuIdx(i) + 1) : i18t("Working set ") + (c.wIdx(i) + 1)} aria-current={now ? 'step' : undefined} className={'num font-bold text-center ' + (big ? 'text-[15px]' : 'text-[14px]')} style={{ color: now ? 'var(--accent)' : s.wu ? 'var(--text-muted)' : 'var(--text-primary)', opacity: dim }}>{(s.wu ? (big ? i18t("W") : '') + (c.wuIdx(i) + 1) : c.wIdx(i) + 1)}</span>
      <WInput aria-label={i18t("Weight, set {{n}}", { n: i + 1 })} id={ID[0]} className={inp} style={{ opacity: dim, fontSize: fs }} placeholder={c.phW(s, i)} kg={s.w} onKg={v => setField(e.id, i, { w: v })} onLeave={() => odd.check(e, i, 'w')} {...lockProps(s)} />
      <input aria-label={i18t("Reps, set {{n}}", { n: i + 1 })} id={ID[1]} inputMode="numeric" className={inp} style={{ opacity: dim, fontSize: fs }} placeholder={c.phR(s, i)} value={s.r} onFocus={ev => { r0.current = s.r; selAll(ev); }} onBlur={() => { if (s.r !== r0.current) odd.check(e, i, 'r'); }} onChange={ev => setField(e.id, i, { r: ev.target.value.replace(/[^0-9]/g, '') })} {...lockProps(s)} />
      {s.wu
        ? <span aria-label={i18t("RIR is not needed for warm-up")} className={'flex items-center justify-center t-mut ' + (big ? 'h-14 text-[20px]' : 'h-12 text-[18px]')}>—</span>
        : <input aria-label={i18t("RIR, set {{n}}", { n: i + 1 })} id={ID[2]} inputMode="numeric" maxLength={3} className={inp} style={{ opacity: dim, fontSize: fs }} placeholder="—" value={rirText(s.rir)} onFocus={selAll} onChange={ev => setField(e.id, i, { rir: parseRir(ev.target.value) })} {...lockProps(s)} />}
      {(!s.done && i === c.curIdx && !s.was && !canRetick(s, Date.now())) ? mainBtn(e, i, big ? 'h-14 w-14' : 'h-12 w-12', !!big)
        : <button aria-label={i18t("Set done")} aria-pressed={!!s.done} onClick={() => toggleDone(e, i)} className={'rounded-full flex items-center justify-center border-2 ' + (big ? 'h-14 w-14' : 'h-12 w-12')} style={doneSt(s, i === c.curW)}>
          {s.done && <span className="pop flex"><Icon n="check" size={big ? 26 : 24} sw={3} /></span>}
        </button>}
    </SwipeRow>
    <OddAsk q={odd.of(e, i, c.sets)} onFix={odd.fix} onOk={odd.ok} />
  </>);
}
