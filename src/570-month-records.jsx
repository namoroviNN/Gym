function weekStreak(state, today0) {
  const m = _wsMemo, t = today0 || '';
  const n = countWorkouts(state);
  if (m.v && m.t === t && m.n === n && m.st && m.st.program === state.program && m.st.per === state.per && m.st.progId === state.progId) return m.v;
  const v = weekStreak0(state, today0); m.st = state; m.t = t; m.n = n; m.v = v; return v;
}
function weekStreak0(state, today0) {
  const plan = (state.program || []).filter(d => d.exercises && d.exercises.length).length;
  if (!plan) return { n: 0, curMet: false, cur: 0, plan: 0 };
  const per = {};
  completedWorkouts(state).forEach(w => { if (w.date) { const m = mondayOf(w.date); per[m] = (per[m] || 0) + 1; } });
  const T = today0 || today();
  let m = mondayOf(T);
  const cur = per[m] || 0, curMet = cur >= plan;
  if (!curMet) m = addDays(m, -7);
  let n = 0;
  while ((per[m] || 0) >= plan && n < 520) { n++; m = addDays(m, -7); }
  return { n, curMet, cur, plan };
}
function monthStats(state, ym) {
  const inM = d => typeof d === 'string' && d.slice(0, 7) === ym;
  const wo = completedWorkouts(state).filter(w => inM(w.date));
  const names = {};
  (state.program || []).forEach(d => exsAll(d).forEach(e => { names[e.id] = e.name; }));
  Object.keys(state.programs || {}).forEach(k => { const v = state.programs[k]; ((v && v.program) || []).forEach(d => exsAll(d).forEach(e => { if (!names[e.id]) names[e.id] = e.name; })); });
  const inside = {}, top = {}, all = [];
  let sets = 0, ton = 0;
  Object.keys(state.logs || {}).forEach(k => {
    const id = gripId(k.split('|')[2], logGrip(state.logs[k]));
    ((state.logs[k] && state.logs[k].sets) || []).forEach(x => {
      if (!x || !x.done || !x.d) return;
      const w = num(x.w), r = num(x.r);
      if (inM(x.d)) { if (!isWarmupSet(x)) { ton += w * r; sets++; } }
      if (inM(x.d) && !isWarmupSet(x) && w > 0 && r > 0) { const b = top[id]; if (!b || w > b.w || (w === b.w && r > b.r)) top[id] = { w, r }; }
      if (isWarmupSet(x) || !(w > 0 && r > 0)) return;
      all.push({ id, d: x.d, e: e1rm(w, r), w, r });
    });
  });
  /* рекорд месяца: подход этого месяца превзошёл всё, что было раньше по этому упражнению (первая тренировка упражнения не в счёт) */
  all.sort((p1, p2) => (p1.d < p2.d ? -1 : p1.d > p2.d ? 1 : 0));
  const run = {}, first = {};
  all.forEach(x => {
    if (!first[x.id]) first[x.id] = x.d;
    const prev = run[x.id] || 0;
    if (inM(x.d) && x.d > first[x.id] && prev > 0 && x.e > prev + 0.01) {
      const o = inside[x.id]; if (!o || x.e > o.e) inside[x.id] = { base: o ? o.base : prev, e: x.e, w: x.w, r: x.r };
    }
    if (x.e > prev) run[x.id] = x.e;
  });
  const nm = id => (names[baseId(id)] ? gripName(names[baseId(id)], idGrip(id)) : String(id).indexOf('sub|') === 0 ? String(id).slice(4) : id);
  const prs = Object.keys(inside).map(id => ({ id, name: nm(id), e: inside[id].e, w: inside[id].w, r: inside[id].r, gain: inside[id].e - inside[id].base })).sort((a, b) => b.gain - a.gain);
  const cmin = (state.cardio || []).filter(c => inM(c.date)).reduce((t, c) => t + num(c.min), 0);
  const best = Object.keys(top).map(id => ({ id, name: nm(id), w: top[id].w, r: top[id].r })).sort((a, b) => b.w - a.w);
  return { workouts: wo.length, sets, ton, prs, cardioMin: cmin, best };
}
const monthTitle = ym => { try { const [y, m] = ym.split('-').map(Number); const t = new Date(y, m - 1, 1).toLocaleDateString(LOC(), { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return ym; } };
const monthPicks = (ms, pick) => {
  const chosen = (Array.isArray(pick) ? pick : []).map(id => ms.best.find(b => b.id === id)).filter(Boolean);
  if (chosen.length) return chosen.slice(0, 3);
  return ms.best.slice(0, 3);
};
async function drawMonthCard(ms, ym, picks) {
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const css = n => { try { return window.getComputedStyle(document.documentElement).getPropertyValue(n).trim(); } catch (e) { return ''; } };
  const acc = css('--accent') || '#b69df8';
  const ff = '"Inter", -apple-system, "Segoe UI", Roboto, sans-serif';
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { quiet(e); }
  g.fillStyle = '#09090b'; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 900);
  rg.addColorStop(0, acc + '66'); rg.addColorStop(1, 'rgba(9,9,11,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.fillStyle = acc; g.font = '600 34px ' + ff; g.fillText(i18t("Month summary").toUpperCase(), 80, 140);
  g.fillStyle = '#f5f3fa'; g.font = '800 84px ' + ff; g.fillText(monthTitle(ym), 80, 240);
  const tiles = [[String(ms.workouts), i18t("Workouts")], [String(ms.sets), i18t("Sets")], [fmtKg(ms.ton) + ' ' + wLab(), i18t("Volume")], [ms.cardioMin ? String(Math.round(ms.cardioMin)) + ' ' + i18t("min") : String(ms.prs.length), ms.cardioMin ? i18t("Cardio") : i18t("Records")]];
  tiles.forEach(([v, l], i) => {
    const x = 80 + (i % 2) * 470, y = 320 + Math.floor(i / 2) * 250;
    g.fillStyle = 'rgba(255,255,255,0.06)';
    if (g.roundRect) { g.beginPath(); g.roundRect(x, y, 450, 220, 36); g.fill(); } else g.fillRect(x, y, 450, 220);
    g.fillStyle = 'rgba(245,243,250,0.7)'; g.font = '500 32px ' + ff; g.fillText(l, x + 40, y + 70);
    g.fillStyle = '#f5f3fa'; g.font = '800 72px ' + ff; g.fillText(v, x + 40, y + 160, 380);
  });
  let y = 850;
  const fit = (t, mw) => { let x = t; while (g.measureText(x).width > mw && x.length > 4) x = x.slice(0, -2); return x === t ? t : x + '…'; };
  if (picks && picks.length) {
    g.fillStyle = '#f5f3fa'; g.font = '700 40px ' + ff; g.fillText(i18t("Best weights"), 80, y);
    picks.forEach((p, i) => {
      const yy = y + 76 + i * 74;
      g.fillStyle = 'rgba(255,255,255,0.06)';
      if (g.roundRect) { g.beginPath(); g.roundRect(80, yy - 50, W - 160, 64, 20); g.fill(); }
      const val = fW(p.w) + ' ' + wLab() + ' / ' + i18p("plural.reps", p.r);
      g.font = '800 34px ' + ff; const vw = g.measureText(val).width;
      g.fillStyle = 'rgba(245,243,250,0.9)'; g.font = '600 32px ' + ff; g.fillText(fit(p.name, Math.max(200, W - 216 - vw - 28)), 108, yy - 6);
      g.fillStyle = acc; g.font = '800 34px ' + ff; g.textAlign = 'right'; g.fillText(val, W - 108, yy - 6); g.textAlign = 'left';
    });
    y += 76 + picks.length * 74 + 30;
  }
  const prs = ms.prs.slice(0, picks && picks.length ? 2 : 4);
  if (y + 70 < H - 140 && (prs.length || !(picks && picks.length))) {
  g.fillStyle = '#f5f3fa'; g.font = '700 40px ' + ff;
  g.fillText(ms.prs.length ? i18t("New records") : i18t("Consistency is the record this month"), 80, y);
  g.font = '500 34px ' + ff;
  prs.forEach((p, i) => {
    const yy = y + 70 + i * 62;
    if (yy > H - 140) return;
    g.fillStyle = 'rgba(245,243,250,0.85)';
    let nm = p.name; while (g.measureText(nm).width > 640 && nm.length > 4) nm = nm.slice(0, -2);
    if (nm !== p.name) nm += '…';
    g.fillText(nm, 80, yy);
    g.fillStyle = acc; g.textAlign = 'right'; g.fillText('+' + fW(p.gain) + ' ' + wLab(), W - 80, yy); g.textAlign = 'left';
  });
  }
  g.fillStyle = 'rgba(245,243,250,0.55)'; g.font = '600 30px ' + ff; g.fillText("GymOtrYAd", 80, H - 80);
  return new Promise(res => c.toBlob(b => res(b), 'image/png'));
}
/* Рекорды: новые за месяц и лучшие за всё время в одном блоке. Числа месяца (тренировки, подходы, тоннаж) есть в «Итогах периода» и на картинке */
function RecordsBlock({ st, setSt, prRows, prOpen, setPrOpen, noPrCount }) {
  const T = today();
  const thisYm = T.slice(0, 7);
  const prevYm = addDays(thisYm + '-01', -1).slice(0, 7);
  const [ym, setYm] = useState(() => (monthStats(st, thisYm).prs.length ? thisYm : Number(T.slice(8)) <= 5 && monthStats(st, prevYm).prs.length ? prevYm : 'all'));
  const ms = useMemo(() => monthStats(st, ym === 'all' ? thisYm : ym), [st, ym]);
  const pick = Array.isArray(st.monthPick) ? st.monthPick : null;
  const picks = monthPicks(ms, pick);
  const [choose, setChoose] = useState(false);
  const toggle = id => setSt(p => {
    const cur = Array.isArray(p.monthPick) && p.monthPick.length ? p.monthPick.filter(x => ms.best.some(b => b.id === x)) : monthPicks(ms, null).map(b => b.id);
    if (cur.includes(id)) return { ...p, monthPick: cur.filter(x => x !== id) };
    if (cur.length >= 3) { notify(i18t("You can pick up to 3 exercises")); return p; }
    return { ...p, monthPick: [...cur, id] };
  });
  const [dl, setDl] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) { quiet(e); }
    return () => { off = true; };
  }, []);
  const share = async () => {
    setBusy(true); setMsg('');
    try {
      const blob = await drawMonthCard(ms, ym, picks);
      const name = 'training-' + ym + '.png';
      if (dl) { try { await dl.save({ filename: name, data: blob }); setMsg(i18t("Image saved")); setBusy(false); return; } catch (e) { if (e && e.code === 'declined') { setMsg(i18t("Save cancelled")); setBusy(false); return; } } }
      try {
        const file = new window.File([blob], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: i18t("Month summary") }); setBusy(false); return; }
      } catch (e) { if (e && e.name === 'AbortError') { setBusy(false); return; } }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setMsg(i18t("Image saved"));
    } catch (e) { setMsg(i18t("Couldn't create the image here")); }
    setBusy(false);
  };
  const month = monthTitle(ym === 'all' ? thisYm : ym);
  return (
    <section className={cardCls + " p-4"} data-records={ym}>
      <h2 className="text-[17px] font-semibold flex items-center gap-2"><span className="flex" style={{ color: ACCENT }}><Icon n="trophy" size={20} /></span>{RQ('Рекорды', 'Records')}</h2>
      <div className="seg p-1 flex gap-1 mt-3" role="radiogroup" aria-label={i18t("Period")}>
        {[[prevYm, monthTitle(prevYm).split(' ')[0]], [thisYm, monthTitle(thisYm).split(' ')[0]], ['all', RQ('Всё время', 'Overall')]].map(([k, l]) => <button key={k} role="radio" aria-checked={ym === k} onClick={() => { setYm(k); setChoose(false); setMsg(''); }} className={'flex-1 min-w-0 h-9 px-1 rounded-[var(--radius-control)] text-[13px] font-semibold truncate ' + (ym === k ? 'seg-on' : 't-sec')} style={tapStyle}>{l}</button>)}
      </div>
      {ym === 'all' ? <div key="all" className="enter mt-3"><PrWall noPrCount={noPrCount} prOpen={prOpen} prRows={prRows} setPrOpen={setPrOpen} /></div> : (
        <div key={ym} className="enter mt-3">
          {ms.prs.length > 0 ? (<>
            <div className="text-[13px] t-sec">{RQ('Лучший подход и прирост', 'Best set and gain in')}{' '}<TermTip id="e1" label={RQ('расч. максимума', 'e1RM')} className="font-semibold" /></div>
            <div className="mt-1 divide-y divide-[color:var(--border-subtle)]">{ms.prs.map(p => (
              <div key={p.id} data-pr={p.id} className="py-3 flex items-baseline justify-between gap-3"><span className="min-w-0 text-[15px] font-medium leading-snug break-words" style={HYPH()} lang={LOC()}>{p.name}</span><span className="num shrink-0 text-[15px] font-semibold">{fW(p.w) + '\u00a0' + wLab() + ' × ' + fmtN(p.r)}<span className="ms-2 text-[13px]" style={{ color: 'var(--accent)' }}>+{fW(p.gain)}</span></span></div>))}
            </div>
          </>) : <p className="py-4 text-[14px] t-sec text-center leading-snug" style={{ textWrap: 'balance' }}>{ms.workouts ? tpl(RQ('{m}: новых рекордов нет', '{m}: no new records'), { m: month }) : tpl(RQ('{m}: тренировок не было', '{m}: no workouts'), { m: month })}</p>}
          {!!(ms.workouts || ms.cardioMin) && <>
            <button onClick={share} disabled={busy} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="upload" size={17} />{i18t("Share as image")}</button>
            {ms.best.length > 3 && <button onClick={() => setChoose(o => !o)} aria-expanded={choose} className="w-full min-h-11 flex items-center justify-center gap-1.5 text-[14px] font-semibold t-sec" style={tapStyle}>{RQ('Упражнения на картинке', 'Exercises on the image')}<span className="flex" style={{ transform: choose ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>}
            <Reveal open={choose}><div className="mt-1 space-y-1.5" role="group" aria-label={i18t("Choose exercises")} onClick={ev => tapClose(ev, () => setChoose(false))}>
              <div className="text-[13px] t-sec">{i18t("Up to 3. Only exercises done this month are listed.")}</div>
              {ms.best.map(b => {
                const on = picks.some(p => p.id === b.id);
                return (
                  <button key={b.id} role="checkbox" aria-checked={on} onClick={() => toggle(b.id)} className="w-full min-h-11 py-2 px-3 rounded-[var(--radius-control)] flex items-center gap-3 text-start" style={{ ...tapStyle, background: on ? 'var(--accent-soft)' : 'var(--bg-control)', border: '1px solid ' + (on ? 'var(--border-accent)' : 'transparent') }}>
                    <span className="shrink-0 w-5 h-5 rounded-md flex items-center justify-center" style={{ background: on ? 'var(--accent)' : 'transparent', border: on ? 'none' : '2px solid var(--border-subtle)', color: 'var(--on-accent)' }}>{on && <Icon n="check" size={12} sw={3} />}</span>
                    <span className="flex-1 min-w-0 leading-snug break-words text-[14px]">{b.name}</span>
                    <span className="num shrink-0 text-[13px] t-sec">{fW(b.w)} {wLab()} × {fmtN(b.r)}</span>
                  </button>
                );
              })}
            </div></Reveal>
          </>}
          {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
        </div>
      )}
    </section>
  );
}

/* Пустые экраны: бледный предпросмотр того, что появится, и одно действие */
const navBus = { go: null, pop: null, remap: null };
