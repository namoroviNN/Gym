const GIRTH_RU = { kg: 'вес', height: 'рост', neck: 'шея', shoulders: 'плечи', chest: 'грудь', waist: 'талия', hips: 'бёдра', arm: 'бицепс', thigh: 'бедро', calf: 'икра', fat: 'жир' };
const gLabel = id => ({ kg: i18t("Weight"), height: i18t("Height"), neck: i18t("Neck"), shoulders: i18t("Shoulders"), chest: i18t("Chest"), waist: i18t("Waist"), hips: i18t("Hips"), arm: i18t("Biceps"), thigh: i18t("Thigh"), calf: i18t("Calf"), fat: i18t("Body fat, %") })[id] || id;
const imp = () => UNIT.sys === 'imperial';
const lenLab = () => imp() ? i18t("in") : i18t("cm");
const uLab = id => id === 'kg' ? wLab() : id === 'fat' ? '%' : lenLab();
const cvId = (id, v) => id === 'kg' ? v * (imp() ? KG_LBS : 1) : id === 'fat' ? v : v / (imp() ? 2.54 : 1);
const r1 = v => Math.round(v * 10) / 10;
function normGirth(a) {
  const m = {};
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object' || !isoDate(x.date)) return;
    const e = { date: x.date };
    GIRTH.forEach(([id, mn, mx]) => { const v = num(x[id]); if (v >= mn && v <= mx) e[id] = r1(v); });
    const f = num(x.fat); if (f >= 3 && f <= 60) e.fat = r1(f);
    if (Object.keys(e).length > 1) m[x.date] = { ...(m[x.date] || {}), ...e };
  });
  return Object.keys(m).sort().map(d => m[d]).slice(-1500);
}
const bodySeries = (st, id) => id === 'kg' ? (st.body || []).map(x => ({ date: x.date, raw: x.kg })) : (st.girth || []).filter(x => x[id] > 0).map(x => ({ date: x.date, raw: x[id] }));
function buildBodyCsv(state) {
  const nf = n => n > 0 ? csvDec(Math.round(n * 10) / 10) : '';
  const dates = {};
  (state.body || []).forEach(x => { dates[x.date] = dates[x.date] || {}; dates[x.date].kg = x.kg; });
  (state.girth || []).forEach(x => { dates[x.date] = { ...(dates[x.date] || {}), ...x }; });
  const head = RQ(['Дата', 'Вес, кг', 'Рост, см', 'Шея, см', 'Плечи, см', 'Грудь, см', 'Талия, см', 'Бёдра, см', 'Бицепс, см', 'Бедро, см', 'Икра, см', 'Жир, %'], ['Date', 'Weight, kg', 'Height, cm', 'Neck, cm', 'Shoulders, cm', 'Chest, cm', 'Waist, cm', 'Hips, cm', 'Biceps, cm', 'Thigh, cm', 'Calf, cm', 'Body fat, %']).join(csvSep());
  const rows = Object.keys(dates).sort().map(d => [d, ...BODY_IDS.map(id => nf(dates[d][id]))].join(csvSep()));
  return '﻿' + [head, ...rows].join('\r\n') + '\r\n';
}
/* ИМТ по последнему весу и последнему росту (ВОЗ) */
function bmiOf(state) {
  const k = bodySeries(state, 'kg'), h = bodySeries(state, 'height');
  if (!k.length || !h.length) return null;
  const kg = k[k.length - 1].raw, m = h[h.length - 1].raw / 100;
  if (!(kg > 0 && m > 0)) return null;
  const v = Math.round(kg / (m * m) * 10) / 10;
  const cat = v < 18.5 ? 'under' : v < 25 ? 'normal' : v < 30 ? 'over' : 'obese';
  return { v, cat, date: k[k.length - 1].date };
}
const BMI_RU = { under: 'недостаточный вес', normal: 'норма', over: 'избыточный вес', obese: 'ожирение' };
const bmiLab = c => ({ under: i18t("Underweight"), normal: i18t("Normal range"), over: i18t("Overweight"), obese: i18t("Obesity") })[c] || '';
const GIRTH_EN = { kg: 'weight', height: 'height', neck: 'neck', shoulders: 'shoulders', chest: 'chest', waist: 'waist', hips: 'hips', arm: 'biceps', thigh: 'thigh', calf: 'calf', fat: 'body fat' };
const BMI_EN = { under: 'underweight', normal: 'normal', over: 'overweight', obese: 'obesity' };
function girthReport(state) {
  const L = [];
  BODY_IDS.forEach(id => {
    const s = bodySeries(state, id);
    if (!s.length) return;
    const f = s[0], l = s[s.length - 1], u = id === 'kg' ? RQ('кг', 'kg') : id === 'fat' ? '%' : RQ('см', 'cm');
    const fm = v => csvDec(r1(v));
    const d = r1(l.raw - f.raw), days = dayNum(l.date) - dayNum(f.date);
    L.push('- ' + RQ(GIRTH_RU[id], GIRTH_EN[id]) + ': ' + fm(l.raw) + ' ' + u + ' (' + repDate(l.date) + ')' + (s.length > 1 ? RQ(', с ', ', since ') + repDate(f.date) + ' ' + (d > 0 ? '+' : '') + fm(d) + ' ' + u + RQ(' за ' + days + ' дн.', ' in ' + days + ' days') : ''));
  });
  const b = bmiOf(state);
  if (b) L.push('- ' + RQ('ИМТ', 'BMI') + ': ' + csvDec(b.v) + ' (' + RQ(BMI_RU[b.cat], BMI_EN[b.cat]) + ')');
  return L;
}

function TrendChart({ pts, label }) {
  const W = 320, H = 160, L = 14, R = 14, T = 18, B = 26;
  const vals = pts.map(p => p.v);
  let mn = Math.min(...vals), mx = Math.max(...vals);
  const pd = (mx - mn || 2) * 0.25; mn -= pd; mx += pd;
  const d0 = dayNum(pts[0].date), span = Math.max(1, dayNum(pts[pts.length - 1].date) - d0);
  const X = p => L + (W - L - R) * (dayNum(p.date) - d0) / span;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label}>
      {[0, 1, 2].map(i => <line key={i} x1={L} x2={W - R} y1={T + (H - T - B) * i / 2} y2={T + (H - T - B) * i / 2} style={{ stroke: 'var(--border-subtle)' }} />)}
      <path d={path} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />
      {pts.map((p, i) => <circle key={i} cx={X(p)} cy={Y(p.v)} r="3" style={{ fill: 'var(--accent-mid)' }} />)}
      <circle cx={X(last)} cy={Y(last.v)} r="6" strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
      <text x={Math.min(W - R - 14, Math.max(L + 14, X(last)))} y={Y(last.v) - 12} textAnchor="middle" fontSize="11" fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{fmtN(r1(last.v))}</text>
      <text x={L} y={H - 8} fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{shortDay(pts[0].date)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{shortDay(last.date)}</text>
    </svg>
  );
}

/* Две кривые в процентах от первой записи периода: видно, уходит ли талия вместе с весом */
function CompareChart({ a, b, an, bn }) {
  const W = 320, H = 176, L = 14, R = 14, T = 30, B = 26;
  const pc = s => s.map(p => ({ date: p.date, v: (p.v / s[0].v - 1) * 100 }));
  const A = pc(a), Bp = pc(b), all = A.concat(Bp);
  let mn = Math.min(0, ...all.map(p => p.v)), mx = Math.max(0, ...all.map(p => p.v));
  const pd = (mx - mn || 2) * 0.2; mn -= pd; mx += pd;
  const dmin = Math.min(dayNum(A[0].date), dayNum(Bp[0].date)), dmax = Math.max(dayNum(A[A.length - 1].date), dayNum(Bp[Bp.length - 1].date)), span = Math.max(1, dmax - dmin);
  const X = p => L + (W - L - R) * (dayNum(p.date) - dmin) / span;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  const line = s => s.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const sg = v => (v > 0 ? '+' : '') + fmtN(r1(v)) + '%';
  const la = A[A.length - 1], lb = Bp[Bp.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18t("Weight vs {{name}}", { name: bn.toLowerCase() })}>
      <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} strokeDasharray="4 4" style={{ stroke: 'var(--border-subtle)' }} />
      <path d={line(A)} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent)' }} />
      <path d={line(Bp)} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--accent-mid)' }} />
      <circle cx={X(la)} cy={Y(la.v)} r="5" strokeWidth="2" style={{ fill: 'var(--accent)', stroke: 'var(--bg-card)' }} />
      <circle cx={X(lb)} cy={Y(lb.v)} r="5" strokeWidth="2" style={{ fill: 'var(--accent-mid)', stroke: 'var(--bg-card)' }} />
      <circle cx={L + 4} cy="10" r="4" style={{ fill: 'var(--accent)' }} /><text x={L + 12} y="13.5" fontSize="11" style={{ fill: 'var(--text-primary)' }}>{an} {sg(la.v)}</text>
      <circle cx={W / 2 + 6} cy="10" r="4" style={{ fill: 'var(--accent-mid)' }} /><text x={W / 2 + 14} y="13.5" fontSize="11" style={{ fill: 'var(--text-primary)' }}>{bn} {sg(lb.v)}</text>
      <text x={L} y={H - 8} fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{shortDay(A[0].date < Bp[0].date ? A[0].date : Bp[0].date)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{shortDay(A[A.length - 1].date > Bp[Bp.length - 1].date ? A[A.length - 1].date : Bp[Bp.length - 1].date)}</text>
    </svg>
  );
}

/* noKg — на вкладке «Вес» в кардио: вес там уже показан выше, цифрами и графиком */
function BodyMeasures({ st, setSt, noKg }) {
  const [open, setOpen] = useState(false);
  useBack(() => setOpen(false), open);
  const [vals, setVals] = useState({});
  const [date, setDate] = useState(today());
  const [range, setRange] = useState('90');
  const [selId, setSelId] = useState('kg');
  const [moreF, setMoreF] = useState(false);
  const [moreR, setMoreR] = useState(false);
  const [delId, setDelId] = useState(null);
  const [all, setAll] = useState(false);
  const [dl, setDl] = useState(null);
  useEffect(() => { if (!delId) return; const t = setTimeout(() => setDelId(null), 4000); return () => clearTimeout(t); }, [delId]);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) { quiet(e); }
    return () => { off = true; };
  }, []);
  const withData = BODY_IDS.filter(id => !(noKg && id === 'kg') && bodySeries(st, id).length > 0), isMain = id => noKg || BODY_MAIN.includes(id);
  const cur = withData.includes(selId) ? selId : (withData[0] || 'kg');
  const latestOf = id => { const s = bodySeries(st, id); return s.length ? s[s.length - 1] : null; };
  const lblOf = id => id === 'fat' ? gLabel(id) : gLabel(id) + ', ' + uLab(id);
  const fmtV = (id, raw) => fmtN(r1(cvId(id, raw)));
  const save = () => {
    const d = isoDate(date) ? date : today();
    const g = {}; let kg = 0, badId = null;
    BODY_IDS.forEach(id => {
      const t = String(vals[id] == null ? '' : vals[id]).trim();
      if (!t || badId) return;
      let v;
      if (id === 'kg') v = imp() ? parseWeightInput(t, 'lbs') : num(t);
      else if (id === 'fat') v = num(t);
      else v = imp() ? num(t) * 2.54 : num(t);
      const rng = id === 'kg' ? [20, 400] : id === 'fat' ? [3, 60] : GIRTH.find(x => x[0] === id).slice(1);
      if (!(v >= rng[0] && v <= rng[1])) { badId = id; return; }
      if (id === 'kg') kg = v; else g[id] = r1(v);
    });
    if (badId) { notify(i18t("Check the value: {{name}}", { name: gLabel(badId) })); return; }
    if (!kg && !Object.keys(g).length) { notify(i18t("Enter at least one measurement")); return; }
    setSt(p => {
      const prev = (p.girth || []).find(x => x.date === d) || {};
      const nx = { ...p, girth: Object.keys(g).length ? normGirth([...(p.girth || []).filter(x => x.date !== d), { ...prev, ...g, date: d }]) : (p.girth || []) };
      if (kg) nx.body = normBody([...(p.body || []).filter(x => x.date !== d), { date: d, kg }]);
      return nx;
    });
    setVals({}); setOpen(false); notify(i18t("Measurements saved"));
  };
  const cut = range === 'all' ? '' : addDays(today(), -Number(range));
  const winPts = id => bodySeries(st, id).filter(x => !cut || x.date >= cut).map(x => ({ date: x.date, v: cvId(id, x.raw) }));
  const pts = winPts(cur), wPts = winPts('kg');
  const delta = (id, s, from) => {
    if (!from) return '—';
    const d = r1(cvId(id, s[s.length - 1].raw) - cvId(id, from.raw));
    return (d > 0 ? '+' : '') + fmtN(d);
  };
  const rowFor = id => {
    const s = bodySeries(st, id), l = s[s.length - 1];
    const back = s.slice(0, -1).filter(x => dayNum(x.date) <= dayNum(l.date) - 30).pop();
    return { id, now: fmtV(id, l.raw), since: s.length > 1 ? delta(id, s, s[0]) : '—', m30: back ? delta(id, s, back) : '—' };
  };
  const hist = [...(st.girth || [])].reverse();
  const shown = all ? hist : hist.slice(0, 6);
  const exportCsv = async () => {
    const text = buildBodyCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { notify(i18t("No measurements to export yet")); return; }
    if (dl) {
      try { await dl.save({ filename: 'body-measurements-' + today() + '.csv', data: text }); notify(i18t("Measurements saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    try { await navigator.clipboard.writeText(text); notify(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { notify(i18t("Couldn't copy")); }
  };
  const ph = id => { const l = latestOf(id); return l ? fmtV(id, l.raw) : ''; };
  return (
    <section className={cardCls + " p-4"}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[17px] font-semibold">{i18t("Body measurements")}</h2>
        {withData.length > 0 && <button onClick={exportCsv} aria-label={i18t("Download measurements (CSV)")} className="h-9 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] text-[13px] font-semibold t-sec" style={tapStyle}>CSV</button>}
      </div>
      {open ? (
        <div className="mt-3">
          <label className="block"><span className="text-[13px] font-medium t-sec">{i18t("Date")}</span><input id="bm-date" type="date" max={today()} value={date} onChange={e => setDate(e.target.value)} className={fieldCls + " mt-1 num"} /></label>
          {(() => {
            const fld = id => (
              <label key={id} className="block min-w-0"><span className="text-[13px] font-medium t-sec">{lblOf(id)}</span>
                <input id={'bm-' + id} inputMode="decimal" value={vals[id] || ''} onFocus={selAll} onChange={e => { const v = cleanW(e.target.value).slice(0, 6); setVals(o => ({ ...o, [id]: v })); }} placeholder={ph(id)} className={fieldCls + " mt-1 num"} />
              </label>
            );
            const extra = BODY_IDS.filter(id => id !== 'kg' && !BODY_FORM.includes(id));
            const filled = extra.filter(id => String(vals[id] || '').trim()).length;
            const opn = moreF || filled > 0;
            return (<>
              <p className="text-[14px] t-sec mt-3">{st.mode === 'cardio' ? RQ('Вес вносится на вкладке «Вес».', 'Weight is logged on the Weight tab.') : RQ('Вес вносится во «Вне зала».', 'Weight is logged in Off-gym.')}</p>
              <div className="grid grid-cols-2 gap-3 mt-3">{BODY_FORM.map(fld)}</div>
              <button onClick={() => setMoreF(o => !(o || filled > 0))} aria-expanded={opn} aria-controls="bm-more" className="mt-3 w-full h-11 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] flex items-center justify-between text-[14px] font-semibold" style={tapStyle}>
                <span>{i18t("Other measurements")}{filled > 0 && <span className="num t-sec font-medium">{' · ' + filled}</span>}</span>
                <span className="t-sec" style={{ display: 'inline-flex', transform: opn ? 'rotate(90deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="right" size={18} /></span>
              </button>
              <div id="bm-more" className={'fold' + (opn ? ' open' : '')} aria-hidden={!opn}><div className="fold-in">
                <div className="grid grid-cols-2 gap-3 mt-3">{extra.map(fld)}</div>
              </div></div>
            </>);
          })()}
          <p className="text-[13px] t-mut mt-3">{i18t("Measure at the same time of day, relaxed; keep the tape snug but not tight. Fill in only what you measured.")}</p>
          <div className="flex gap-2 mt-3">
            <button onClick={() => { setOpen(false); setVals({}); }} className="h-12 px-4 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[15px]" style={tapStyle}>{i18t("Cancel")}</button>
            <button onClick={save} className="flex-1 h-12 rounded-[var(--radius-control)] font-semibold text-[16px]" style={btnPri}>{i18t("Save measurements")}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => { setDate(today()); setOpen(true); }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px] flex items-center justify-center gap-2" style={btnPri}><Icon n="plus" size={18} />{i18t("Add measurements")}</button>
      )}
      {(() => {
        const b = bmiOf(st);
        if (b) {
          const pos = Math.max(0, Math.min(1, (b.v - 15) / 20));
          return (
            <div className="mt-3 p-3.5 rounded-[var(--radius-control)] bg-[var(--bg-control)]" role="group" aria-label={i18t("Body mass index")}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-semibold">{i18t("BMI")}</span>
                <span><span className="num text-[22px] font-bold">{fmtN(b.v)}</span><span className="text-[13px] t-sec font-medium">{' · ' + bmiLab(b.cat)}</span></span>
              </div>
              <div className="relative h-1.5 rounded-full mt-2.5" style={{ background: 'linear-gradient(90deg, var(--accent-low) 0%, var(--accent-low) 17.5%, var(--accent) 17.5%, var(--accent) 50%, var(--accent-mid) 50%, var(--accent-mid) 75%, var(--accent-low) 75%, var(--accent-low) 100%)' }} aria-hidden="true">
                <span className="absolute -top-1 w-3.5 h-3.5 rounded-full" style={{ left: 'calc(' + (pos * 100) + '% - 7px)', background: 'var(--text-primary)', border: '2px solid var(--bg-card)' }} />
              </div>
              <div className="num relative h-4 text-[12px] t-mut mt-1.5" aria-hidden="true">{[15, 18.5, 25, 30, 35].map((v, i, arr) => <span key={v} className="absolute" style={{ left: ((v - 15) / 20 * 100) + '%', transform: i === 0 ? 'none' : i === arr.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}>{fmtN(v)}</span>)}</div>
              <p className="text-[14px] t-mut mt-2 leading-snug">{i18t("From your latest weight and height. BMI doesn't account for muscle mass, so it reads high for people who lift a lot.")}</p>
            </div>
          );
        }
        if (bodySeries(st, 'kg').length && !bodySeries(st, 'height').length) return <div className="mt-3 text-[13px] t-sec">{i18t("Add your height to see your BMI.")}</div>;
        return null;
      })()}
      {withData.length === 0 ? <div className="text-[14px] t-sec py-5 text-center">{i18t("No measurements yet. Add the first ones above.")}</div> : (
        <>
          <div className="mt-4" role="group" aria-label={i18t("Pick a measurement to see its trend")}>
            <div className="grid items-center gap-2 text-[12px] t-mut pb-1" style={{ gridTemplateColumns: 'minmax(0,1fr) 58px 58px 58px' }}>
              <span />
              <span className="text-end">{i18t("Now")}</span><span className="text-end">{i18t("Since start")}</span><span className="text-end">{i18t("Last 30 days")}</span>
            </div>
            {withData.filter(id => moreR || isMain(id) || id === cur).map(id => {
              const r = rowFor(id), on = cur === id;
              return (
                <button key={id} onClick={() => setSelId(id)} aria-pressed={on} className="w-full grid items-center gap-2 py-2.5 px-2 -mx-2 rounded-[12px] text-start" style={{ gridTemplateColumns: 'minmax(0,1fr) 58px 58px 58px', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', background: on ? 'var(--accent-soft)' : 'transparent', width: 'calc(100% + 16px)' }}>
                  <span className="min-w-0 leading-tight" style={{ color: on ? 'var(--accent)' : 'var(--text-primary)' }}><span className="block text-[14px] font-semibold">{gLabel(id)}</span><span className="block text-[12px] t-mut font-normal">{uLab(id)}</span></span>
                  <span className="num text-[14px] font-semibold text-end">{r.now}</span>
                  <span className="num text-[13px] t-sec text-end">{r.since}</span>
                  <span className="num text-[13px] t-sec text-end">{r.m30}</span>
                </button>
              );
            })}
            {withData.some(id => !isMain(id)) && (
              <button onClick={() => setMoreR(o => !o)} aria-expanded={moreR} className="mt-1 h-10 px-1 flex items-center gap-1.5 text-[14px] font-semibold" style={{ ...tapStyle, color: 'var(--accent)' }}>
                {moreR ? i18t("Hide other measurements") : i18t("Show other measurements ({{n}})", { n: withData.filter(id => !isMain(id)).length })}
                <span style={{ display: 'inline-flex', transform: moreR ? 'rotate(-90deg)' : 'rotate(90deg)', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="right" size={16} /></span>
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 mt-3">
            <div className="text-[15px] font-semibold min-w-0 leading-tight">{gLabel(cur)}</div>
            <div className="seg p-0.5 flex gap-0.5 shrink-0" role="radiogroup" aria-label={i18t("Period")}>
              {[['30', i18t("30 days")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={range === k} onClick={() => setRange(k)} className={'h-8 px-2.5 rounded-[12px] text-[13px] font-semibold ' + (range === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>)}
            </div>
          </div>
          <div className="mt-2">{pts.length >= 2 ? <TrendChart pts={pts} label={gLabel(cur) + ', ' + uLab(cur)} /> : <div className="text-[14px] t-sec py-8 text-center">{i18t("Add at least two measurements to see the chart.")}</div>}</div>
          {cur !== 'kg' && pts.length >= 2 && wPts.length >= 2 && (
            <div className="mt-4">
              <div className="text-[15px] font-semibold">{i18t("Weight vs {{name}}", { name: gLabel(cur).toLowerCase() })}</div>
              <div className="text-[13px] t-mut mb-1">{i18t("Change since the first entry in the period, %")}</div>
              <CompareChart a={wPts} b={pts} an={gLabel('kg')} bn={gLabel(cur)} />
            </div>
          )}
        </>
      )}
      {hist.length > 0 && (
        <div className="mt-4">
          <div className="text-[15px] font-semibold">{i18t("History")}</div>
          {shown.map(x => {
            const arm = delId === x.date;
            const txt = BODY_IDS.filter(id => id !== 'kg' && x[id] > 0).map(id => gLabel(id).replace(/, %$/, '') + ' ' + fmtV(id, x[id]) + (id === 'fat' ? '%' : '')).join(' · ');
            return (
              <div key={x.date} className="flex items-center gap-3 py-2.5 border-t border-[color:var(--border-subtle)] mt-1">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold t-sec">{dayLbl(x.date)}</div>
                  <div className="text-[13px] num mt-0.5" style={{ overflowWrap: 'anywhere' }}>{txt}</div>
                </div>
                <button aria-label={arm ? i18t("Tap again to delete") : i18t("Delete measurement")} onClick={() => { undoable(i18t("Measurement deleted")); setSt(p => ({ ...p, girth: (p.girth || []).filter(y => y.date !== x.date) })); setDelId(null); }} className="shrink-0 h-10 rounded-[var(--radius-control)] flex items-center justify-center gap-1.5 text-[13px] font-semibold" style={{ ...tapStyle, minWidth: 40, padding: arm ? '0 12px' : 0, background: arm ? 'var(--danger-soft)' : 'transparent', color: arm ? 'var(--danger)' : 'var(--text-muted)' }}><Icon n="trash" size={16} />{arm && i18t("Tap again to delete")}</button>
              </div>
            );
          })}
          {hist.length > 6 && <button onClick={() => setAll(a => !a)} className="mt-2 w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{all ? i18t("Show less") : i18t("Show all ({{n}})", { n: hist.length })}</button>}
        </div>
      )}
    </section>
  );
}

