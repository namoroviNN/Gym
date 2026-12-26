/* ---------- Импорт истории из Strong и Hevy (CSV) ---------- */
const IMP_ALIAS = {
  'bench press (barbell)': 'Barbell bench press', 'bench press (dumbbell)': 'Dumbbell bench press', 'chest press (machine)': 'Seated chest press machine', 'chest dip': 'Dips', 'triceps dip': 'Dips', 'chest fly (machine)': 'Pec deck / chest fly', 'butterfly (pec deck)': 'Pec deck / chest fly',
  'pull up': 'Pull-ups', 'pull up (assisted)': 'Pull-ups', 'lat pulldown (cable)': 'Lat pulldown', 'lat pulldown': 'Lat pulldown', 'bent over row (barbell)': 'Barbell bent-over row', 'seated cable row - v grip (cable)': 'Seated cable row', 'seated row (cable)': 'Seated cable row', 'dumbbell row': 'One-arm dumbbell row', 'single arm dumbbell row': 'One-arm dumbbell row', 'back extension': 'Back extension', 'deadlift (barbell)': 'Deadlift',
  'overhead press (barbell)': 'Overhead press', 'shoulder press (dumbbell)': 'Seated dumbbell press', 'seated overhead press (dumbbell)': 'Seated dumbbell press', 'shoulder press (machine)': 'Shoulder press machine', 'lateral raise (dumbbell)': 'Dumbbell lateral raise', 'lateral raise (cable)': 'Cable lateral raise', 'lateral raise (machine)': 'Lateral raise machine', 'reverse fly (machine)': 'Reverse pec deck', 'rear delt reverse fly (machine)': 'Reverse pec deck', 'face pull (cable)': 'Cable face pull', 'face pull': 'Cable face pull', 'front raise (dumbbell)': 'Dumbbell front raise', 'upright row (barbell)': 'Barbell upright row',
  'bicep curl (barbell)': 'Barbell curl', 'bicep curl (dumbbell)': 'Dumbbell curl', 'hammer curl (dumbbell)': 'Hammer curl', 'bicep curl (cable)': 'Cable curl', 'skullcrusher (barbell)': 'Skull crusher', 'triceps pushdown (cable - straight bar)': 'Cable triceps extension', 'triceps pushdown': 'Cable triceps extension', 'triceps rope pushdown': 'Cable triceps extension', 'bench press - close grip (barbell)': 'Close-grip bench press',
  'squat (barbell)': 'Squat', 'front squat (barbell)': 'Front squat', 'hack squat': 'Hack squat', 'hack squat (machine)': 'Hack squat', 'leg press': 'Leg press', 'leg press (machine)': 'Leg press', 'lunge (dumbbell)': 'Dumbbell lunges', 'reverse lunge (dumbbell)': 'Reverse lunges', 'leg extension (machine)': 'Leg extension', 'romanian deadlift (barbell)': 'Romanian deadlift', 'romanian deadlift (dumbbell)': 'Dumbbell Romanian deadlift', 'lying leg curl (machine)': 'Lying leg curl', 'seated leg curl (machine)': 'Seated leg curl', 'hip thrust (barbell)': 'Glute bridge', 'glute bridge': 'Glute bridge', 'standing calf raise (machine)': 'Standing calf raise', 'seated calf raise (machine)': 'Seated calf raise', 'calf press on leg press': 'Calf press on leg press', 'standing calf raise (dumbbell)': 'Dumbbell calf raise',
  'crunch': 'Crunches', 'hanging leg raise': 'Hanging leg raise', 'plank': 'Plank', 'cable crunch': 'Cable crunch', 'good morning (barbell)': 'Good morning',
};
const exKey = name => { const n = String(name || '').trim(); const lo = n.toLowerCase(); return (IMP_ALIAS[lo] || ru2en()[n] || n).toLowerCase(); };
const impDisplay = name => { const a = IMP_ALIAS[String(name || '').trim().toLowerCase()]; return a ? i18t(a) : String(name || ''); };
function parseCsvText(text) {
  const t = String(text || '').replace(/^﻿/, '');
  const first = t.split(/\r?\n/, 1)[0] || '';
  const delim = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === delim) { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some(x => x !== '')) rows.push(row);
  return rows;
}
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
/* Даты через «/» бывают день/месяц и месяц/день. Порядок один на весь файл: если где-то второе число больше 12, а первое нигде, это месяц/день.
   По одной строке не понять (05/02/2025), поэтому смотрим все; если подсказок нет, считаем день/месяц */
const SLASH_DATE = /^(\d{1,2})\/(\d{1,2})\/\d{4}/;
const monthFirst = vals => { const ms = vals.map(v => String(v || '').trim().match(SLASH_DATE)).filter(Boolean); return ms.some(m => +m[2] > 12) && !ms.some(m => +m[1] > 12); };
function impDate(v, mdy) {
  const s0 = String(v || '').trim();
  let m = s0.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = s0.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/);
  if (m && MON[m[2].toLowerCase()]) return m[3] + '-' + String(MON[m[2].toLowerCase()]).padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s0.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/);
  if (m) {
    const [d, mo] = mdy && SLASH_DATE.test(s0) ? [m[2], m[1]] : [m[1], m[2]], t = new Date(Date.UTC(+m[3], mo - 1, +d));
    return t.getUTCMonth() === mo - 1 && t.getUTCDate() === +d ? m[3] + '-' + mo.padStart(2, '0') + '-' + d.padStart(2, '0') : null;
  }
  const d = Date.parse(s0);
  if (!isNaN(d)) { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  return null;
}
/* lbsHint: единицы, если в файле они не указаны явно */
function parseWorkoutCsv(text, unitHint) {
  const rows = parseCsvText(text);
  if (rows.length < 2) throw new Error('empty');
  const H = rows[0].map(h => h.trim().toLowerCase());
  const col = (...names) => { for (const n of names) { const i = H.indexOf(n); if (i >= 0) return i; } return -1; };
  let src, iDate, iTitle, iEx, iW, iR, iType, iOrder, unit, iUnit = -1;
  if (col('exercise_title') >= 0) {
    src = 'Hevy'; iDate = col('start_time'); iTitle = col('title'); iEx = col('exercise_title'); iR = col('reps'); iType = col('set_type'); iOrder = col('set_index');
    iW = col('weight_kg'); unit = 'kg'; if (iW < 0) { iW = col('weight_lbs'); unit = 'lbs'; }
  } else if (col('exercise name') >= 0) {
    src = 'Strong'; iDate = col('date'); iTitle = col('workout name'); iEx = col('exercise name'); iR = col('reps'); iOrder = col('set order'); iType = -1;
    iW = col('weight (kg)'); unit = 'kg';
    if (iW < 0) { iW = col('weight (lbs)'); unit = 'lbs'; }
    if (iW < 0) { iW = col('weight'); iUnit = col('weight unit'); unit = unitHint === 'lbs' ? 'lbs' : 'kg'; }
  } else throw new Error('format');
  if (iDate < 0 || iEx < 0 || iR < 0) throw new Error('format');
  /* единицы из колонки «Weight Unit» важнее выбора пользователя; пусто или непонятно — берём его выбор */
  const unitOf = r => { const u = iUnit >= 0 ? String(r[iUnit] || '').trim().toLowerCase() : ''; return /^lbs?$/.test(u) ? 'lbs' : /^kgs?$/.test(u) ? 'kg' : unit; };
  const toKg = (v, u) => { const n = num(String(v || '').replace(',', '.')); return n > 0 ? (u === 'lbs' ? r3(n / KG_LBS) : n) : 0; };
  const mdy = monthFirst(rows.slice(1).map(r => r[iDate]));
  const byS = {};
  let nSets = 0;
  rows.slice(1).forEach(r => {
    const date = impDate(r[iDate], mdy); const name = String(r[iEx] || '').trim().slice(0, 80); /* обрезаем до поиска, иначе длинное название не найдётся среди уже обрезанных */
    if (!date || !name) return;
    const reps = Math.round(num(r[iR])); if (!(reps > 0)) return;
    const type = iType >= 0 ? String(r[iType] || '').toLowerCase() : '';
    const ord = iOrder >= 0 ? String(r[iOrder] || '').trim().toUpperCase() : '';
    const wu = type === 'warmup' || ord === 'W';
    const key = date + '|' + (iTitle >= 0 ? String(r[iTitle] || '') : '');
    const ses = byS[key] || (byS[key] = { date, title: iTitle >= 0 ? String(r[iTitle] || '').slice(0, 80) : '', ex: [] });
    let ex = ses.ex.find(x => x.name === name);
    if (!ex) { ex = { name, sets: [] }; ses.ex.push(ex); }
    ex.sets.push({ w: toKg(r[iW], unitOf(r)), r: reps, wu });
    nSets++;
  });
  const sessions = Object.values(byS).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!sessions.length) throw new Error('empty');
  return { source: src, unit, sessions, nSets };
}
function normImported(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.sessions)) return null;
  const sessions = o.sessions.filter(x => x && isoDate(x.date) && Array.isArray(x.ex)).slice(-3000).map(x => ({ date: x.date, title: String(x.title || '').slice(0, 80), ex: x.ex.filter(e => e && e.name && Array.isArray(e.sets)).map(e => ({ name: String(e.name).slice(0, 80), sets: e.sets.filter(z => z && num(z.r) > 0).slice(0, 40).map(z => ({ w: Math.max(0, num(z.w)), r: Math.round(num(z.r)), wu: !!z.wu })) })) }));
  return sessions.length ? { source: String(o.source || '').slice(0, 20), at: typeof o.at === 'string' ? o.at.slice(0, 24) : '', sessions } : null;
}
/* архив: лучшие e1RM, последняя рабочая масса и история по названию упражнения */
const impSessionsFor = (st, name) => {
  const imp = normImported(st.imported);
  if (!imp) return [];
  const k = exKey(name), out = [];
  imp.sessions.forEach(ses => ses.ex.forEach(e => { if (exKey(e.name) === k) out.push({ date: ses.date, sets: e.sets }); }));
  return out;
};
const impBestE1 = (st, name) => impSessionsFor(st, name).reduce((b, x) => x.sets.reduce((bb, z) => (!z.wu && z.w > 0 && z.r > 0 ? Math.max(bb, e1rm(z.w, z.r)) : bb), b), 0);
const impLastWork = (st, name) => { const l = impSessionsFor(st, name).filter(x => x.sets.some(z => !z.wu && z.w > 0)).pop(); if (!l) return 0; return l.sets.filter(z => !z.wu && z.w > 0).reduce((m, z) => Math.max(m, z.w), 0); };

function ImportCard({ st, setSt, inline }) {
  const imp = normImported(st.imported);
  const [unitHint, setUnitHint] = useState(wUnit());
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);
  const onFile = ev => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const res = parseWorkoutCsv(String(rd.result), unitHint);
        undoable(i18t("Imported {{w}} workouts from {{s}}", { w: res.sessions.length, s: res.source }));
        setSt(p => {
          const old = normImported(p.imported);
          const seen = new Set((old ? old.sessions : []).map(x => x.date + '|' + x.title));
          const merged = [...(old ? old.sessions : []), ...res.sessions.filter(x => !seen.has(x.date + '|' + x.title))].sort((a, b) => (a.date < b.date ? -1 : 1));
          return { ...p, imported: { source: res.source, at: new Date().toISOString(), sessions: merged } };
        });
        setMsg('');
      } catch (e) { setMsg(e && e.message === 'format' ? i18t("This doesn't look like a Strong or Hevy export. Export a CSV in the app settings and try again.") : i18t("Couldn't read the file")); }
    };
    rd.onerror = () => setMsg(i18t("Couldn't open the file"));
    rd.readAsText(f);
  };
  const top = useMemo(() => {
    if (!imp) return [];
    const best = {};
    imp.sessions.forEach(ses => ses.ex.forEach(e => e.sets.forEach(z => { if (!z.wu && z.w > 0 && z.r > 0) { const v = e1rm(z.w, z.r); if (!best[e.name] || v > best[e.name]) best[e.name] = v; } })));
    return Object.keys(best).map(n => ({ n, v: best[n] })).sort((a, b) => b.v - a.v).slice(0, 5);
  }, [st.imported]);
  const inner = (
    <>
      <h2><button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="imp-body" className="w-full px-4 py-3 flex items-center gap-3 text-start" style={tapStyle}>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="download" size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-tight">{i18t("Move from another app")}</span><span className="block text-[14px] t-sec leading-snug mt-0.5 num">{imp ? i18t("{{w}} workouts imported from {{s}}", { w: imp.sessions.length, s: imp.source || 'CSV' }) : i18t("Strong or Hevy, CSV file")}</span></span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={20} /></span>
      </button></h2>
      <div id="imp-body" className={'fold' + (open ? ' open' : '')} aria-hidden={!open}><div className="fold-in"><div className="px-4 pb-4">
      <p className="text-[14px] t-sec leading-snug">{i18t("Bring your history from Strong or Hevy: export a CSV there and load it here. Records, exercise history and suggested weights will take it into account.")}</p>
      {imp && (
        <div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]">
          <div className="text-[14px] font-semibold num">{i18t("{{w}} workouts imported from {{s}}", { w: imp.sessions.length, s: imp.source || 'CSV' })}</div>
          <div className="text-[13px] t-sec num">{fmtD(imp.sessions[0].date)} – {fmtD(imp.sessions[imp.sessions.length - 1].date)}</div>
          {top.length > 0 && <div className="mt-2 space-y-1">{top.map(x => <div key={x.n} className="flex items-baseline justify-between gap-3 text-[13px]"><span className="min-w-0 leading-snug break-words">{impDisplay(x.n)}</span><span className="num t-sec shrink-0">{E1()} {fW(x.v)} {wLab()}</span></div>)}</div>}
        </div>
      )}
      <div className="mt-3">
        <div className="text-[13px] t-sec mb-1.5">{i18t("If the file has no units, the weights are in")}</div>
        <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Units in the file")}>
          {[['kg', i18t("kg")], ['lbs', 'lbs']].map(([k, l]) => <button key={k} role="radio" aria-checked={unitHint === k} onClick={() => setUnitHint(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (unitHint === k ? 'seg-on' : 't-sec')} style={tapStyle}>{l}</button>)}
        </div>
      </div>
      <button onClick={() => { setMsg(''); try { fileRef.current && fileRef.current.click(); } catch (e) { quiet(e); } }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2" style={btnSoft}><Icon n="upload" size={17} />{i18t("Load CSV from Strong or Hevy")}</button>
      <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={onFile} aria-hidden="true" tabIndex={-1} />
      {imp && <button onClick={() => { undoable(i18t("Imported history removed")); setSt(p => ({ ...p, imported: null })); }} className="mt-2 w-full h-10 text-[14px] font-semibold t-sec" style={tapStyle}>{i18t("Remove imported history")}</button>}
      {msg && <div className="text-[13px] mt-2" role="alert" style={{ color: 'var(--text-secondary)' }}>{msg}</div>}
      </div></div></div>
    </>
  );
  return inline
    ? <div className="mt-4 -mx-4 border-t border-[color:var(--border-subtle)]" onClick={e => e.stopPropagation()}>{inner}</div>
    : <section className={cardCls + " overflow-hidden"}>{inner}</section>;
}

