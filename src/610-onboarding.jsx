/* ---------- Первый запуск: онбординг, пример данных ---------- */
function parseBackupText(text) {
  const j = JSON.parse(text);
  const d = j && j.data ? j.data : j;
  if (!d || !Array.isArray(d.program) || !d.program.length || !d.logs || typeof d.logs !== 'object') throw new Error('bad');
  const merged = migrate({ ...defaultState(), ...d, v: d.v || 1 });
  merged.maxCycle = Math.max(merged.maxCycle || 1, merged.cycle || 1);
  if (!merged.program.some(x => x.id === merged.day)) merged.day = merged.program[0].id;
  if (!Array.isArray(merged.notes)) merged.notes = [];
  return merged;
}
const ONB_KEY = 'smart-training-diary-onboarded';
function isFirstRun() {
  try { return !localStorage.getItem(KEY) && !localStorage.getItem(ONB_KEY); } catch (e) { return false; }
}
/* Пример: две недели первого цикла по текущей программе, кардио и вес. Помечается флагом demo. */
function buildDemo(p) {
  const T = today();
  const s = { ...p, logs: { ...(p.logs || {}) }, cardio: (p.cardio || []).slice(), body: (p.body || []).slice(), checkins: { ...(p.checkins || {}) }, demo: true };
  const at = (date, h, m) => { const [y, mo, d] = date.split('-').map(Number); return new Date(y, mo - 1, d, h, m).getTime(); };
  if (p.mode !== 'cardio') {
    const days = p.program.filter(d => d.exercises.length);
    const n = days.length * 2, dates = [];
    let off = 1;
    for (let i = 0; i < n; i++) { dates.unshift(addDays(T, -off)); off += i % 3 === 2 ? 3 : 2; }
    let k = 0;
    [1, 2].forEach(w => days.forEach(d => {
      const date = dates[k++];
      let t = at(date, 18, 30);
      d.exercises.forEach((e, ei) => {
        const step = num(e.step) > 0 ? num(e.step) : 2.5;
        const raw = step >= 2.5 ? 40 + (ei % 4) * 10 : 12 + (ei % 4) * 3;
        const base = Math.max(step * 4, Math.round(raw / step) * step);
        const W = w === 1 ? base : Math.round(base * 1.12 / step) * step;
        const reps = w === 1 ? [12, 12, 11, 10] : [9, 9, 8, 8];
        const sets = [];
        [[0.5, 10], [0.75, 5]].forEach(([f, r]) => { t += 90000; sets.push({ w: String(Math.max(step, Math.round(W * f / step) * step)), r: String(r), rir: null, done: true, d: date, wu: true, t }); });
        reps.forEach((r, i) => { t += 150000; sets.push({ w: String(W), r: String(r), rir: 2, done: true, d: date, wu: false, t, rest: i === 0 ? null : 110, workDuration: 40 }); });
        s.logs[lk(1, w, e.id)] = { sets };
      });
      s.checkins['1|' + w + '|' + d.id] = { waterIntake: 1000, workoutRating: 4, wellbeing: 4, skipped: false, date, savedAt: t };
    }));
    s.cycle = 1; s.maxCycle = Math.max(1, p.maxCycle || 1); s.week = 3; s.day = days[0] ? days[0].id : p.day;
  }
  if (p.mode !== 'strength') {
    [[20, 'walk', 45, 4.2, 112, 2, 190], [17, 'run', 30, 4.8, 151, 3, 330], [13, 'bike', 40, 14, 128, 3, 300], [10, 'walk', 50, 4.8, 110, 2, 210], [6, 'run', 32, 5.2, 149, 4, 350], [3, 'elliptical', 35, 0, 135, 3, 290], [1, 'walk', 40, 3.9, 108, 2, 170]]
      .forEach(([ago, type, min, km, hr, feel, kcal]) => { const date = addDays(T, -ago); s.cardio.push({ id: uid(), date, type, min, km, hr, feel, kcal, ko: false, note: '', kg: 0, t: at(date, 8, 0) }); });
  }
  [[21, 82.6], [14, 82.1], [7, 81.7], [1, 81.2]].forEach(([ago, kg]) => s.body.push({ date: addDays(T, -ago), kg }));
  return s;
}
function clearDemo(p) {
  return { ...p, logs: {}, cardio: [], body: [], girth: [], checkins: {}, notes: [], plan: {}, makeups: [], mkActive: null, sGoals: [], deloads: [], dlSkip: '', cycle: 1, maxCycle: 1, week: 1, day: p.program[0] ? p.program[0].id : p.day, demo: false };
}

function OnbChoice({ on, title, sub, onPick, role = 'radio' }) {
  return (
    <button role={role} aria-checked={role === 'radio' ? on : undefined} onClick={onPick} className="w-full text-start p-3.5 rounded-[var(--radius-control)] flex items-center gap-3" style={{ ...tapStyle, background: on ? 'var(--accent-soft)' : 'var(--bg-control)', border: '1px solid ' + (on ? 'var(--border-accent)' : 'transparent') }}>
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-semibold">{title}</span>
        {sub && <span className="block text-[14px] t-sec mt-0.5 leading-snug">{sub}</span>}
      </span>
      {role !== 'radio' && <span className="shrink-0 flex t-mut"><Icon n="right" size={18} /></span>}
      {role === 'radio' && <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center" style={{ border: '2px solid ' + (on ? 'var(--accent)' : 'var(--border-subtle)'), background: on ? 'var(--accent)' : 'transparent', color: 'var(--on-accent)' }}>{on && <Icon n="check" size={14} sw={3} />}</span>}
    </button>
  );
}

/* Первый запуск: один экран. Язык и единицы берём из телефона (их видно и можно сменить сверху), режим — простой */
const phoneUnits = () => { try { return /-(US|LR|MM)$/i.test(navigator.language || '') ? 'imperial' : 'metric'; } catch (e) { return 'metric'; } };
/* Кому подходит программа — одна строка для новичка. Первые три видны сразу, остальные под «Ещё» */
const PROG_FOR = {
  main: () => RQ('Коротко и без лишнего, подходит новичку', 'Short and simple, good for beginners'),
  fullbody: () => RQ('Всё тело каждый раз, подходит новичку', 'Whole body every time, good for beginners'),
  upperlower: () => RQ('Если уже есть опыт и 4 дня в неделю', 'If you have some experience and 4 days a week'),
  ppl: () => RQ('Для опытных, дни можно повторить дважды', 'For experienced lifters, days can be done twice'),
  phul: () => RQ('Для опытных: сила и мышечная масса', 'For experienced lifters: strength and muscle'),
  bro: () => RQ('Для опытных: одна группа мышц в день', 'For experienced lifters: one muscle group a day'),
};
const ONB_TOP = 3;
function Onboarding({ st, setSt, onDone }) {
  useLang();
  const [prog, setProg] = useState(st.progId || 'main');
  const [msg, setMsg] = useState(''), [langOpen, setLangOpen] = useState(false), [more, setMore] = useState(false);
  const fileRef = useRef(null);
  useDialogFocus(null);
  const mode = st.mode === 'cardio' ? 'cardio' : 'strength', lbs = st.units === 'imperial';
  useEffect(() => { setSt(p => (p.level && p.units ? p : { ...p, level: p.level || 'simple', units: p.units || phoneUnits() })); }, []);
  const g = normGoals(st.cGoals);
  const setG = patch => setSt(p => ({ ...p, cGoals: { ...normGoals(p.cGoals), ...patch } }));
  const withProg = p => (p.mode !== 'cardio' && prog !== (p.progId || 'main') ? switchProgram(p, prog) : p);
  const finish = f => { if (f) setSt(f); try { localStorage.setItem(ONB_KEY, '1'); } catch (e) { quiet(e); } onDone(); };
  const onFile = ev => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try { const m = parseBackupText(String(rd.result)); finish(() => sane(m)); notify(i18t("Backup loaded")); }
      catch (e) { setMsg(i18t("Couldn't read the data. A JSON backup from this app is required.")); }
    };
    rd.onerror = () => setMsg(i18t("Couldn't open the file"));
    rd.readAsText(f);
  };
  const h2 = 'text-[14px] font-semibold t-sec mb-2', pill = 'h-10 px-3.5 rounded-full text-[14px] font-semibold bg-[var(--bg-control)] t-sec', link = 'min-h-11 py-1 text-[14px] font-semibold leading-tight';
  const nums = (label, vals, cur, on) => (
    <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={label}>
      {vals.map(v => <button key={v} role="radio" aria-checked={cur === v} onClick={() => on(v)} className={'h-12 rounded-[var(--radius-control)] num text-[16px] font-semibold ' + (cur === v ? 'seg-on' : 'bg-[var(--bg-control)]')} style={tapStyle}>{v}</button>)}
    </div>
  );
  const progs = ['main', ...PROG_TPL.map(t => t.id)].map(id => progInfo(id, st)), picked = progs.slice(ONB_TOP).find(i => i.id === prog);
  const row = info => <OnbChoice key={info.id} on={prog === info.id} title={info.name} sub={<>{PROG_FOR[info.id] && <span className="block">{PROG_FOR[info.id]()}</span>}<span className="block t-mut">{i18t("{{d}} days a week · ~{{m}} min", { d: info.days, m: info.mins })}</span></>} onPick={() => setProg(info.id)} />;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="onb-title" className="fixed inset-0 z-50 overflow-y-auto" style={{ background: 'var(--bg-app)' }}>
      <div className="gutter mx-auto w-full max-w-md flex flex-col" style={{ minHeight: '100%', paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)', paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => setSt(p => ({ ...p, units: lbs ? 'metric' : 'imperial' }))} aria-label={i18t("Measurement units") + ': ' + (lbs ? 'lbs' : i18t("kg"))} className={pill} style={tapStyle}>{lbs ? 'lbs' : i18t("kg")}</button>
          <button onClick={() => setLangOpen(true)} aria-haspopup="dialog" aria-label={i18t("Language") + ': ' + CUR.native} className={pill} style={tapStyle}><span lang={CUR.code}>{CUR.native}</span></button>
          {langOpen && <LangModal onClose={() => setLangOpen(false)} />}
        </div>
        <h1 id="onb-title" className="h1 mt-3">{i18t("Welcome")}</h1>
        <p className="text-[15px] t-sec leading-snug mt-1" style={{ textWrap: 'balance' }}>{RQ('Выберите, с чего начать. Всё можно поменять позже.', 'Choose how to start. You can change everything later.')}</p>
        <div className="seg p-1 flex gap-1 mt-4" role="radiogroup" aria-label={i18t("What will you log?")}>
          {[['strength', i18t("Strength"), 'dumbbell'], ['cardio', i18t("Cardio"), 'activity']].map(([id, label, icon]) => (
            <button key={id} role="radio" aria-checked={mode === id} onClick={() => setSt(p => ({ ...p, mode: id }))} className={'flex-1 min-w-0 h-11 px-1 rounded-[var(--radius-control)] text-[15px] font-semibold flex items-center justify-center gap-1.5 ' + (mode === id ? 'seg-on' : 't-sec')} style={tapStyle}><Icon n={icon} size={16} />{label}</button>
          ))}
        </div>
        <div key={mode} className="enter flex-1 mt-4">
          {mode === 'cardio' ? (
            <div className="space-y-5">
              <div><div className={h2}>{i18t("Minutes per week")}</div>{nums(i18t("Minutes per week"), [90, 150, 200, 300], g.min, v => setG({ min: v }))}<div className="text-[13px] t-sec mt-2">{i18t("WHO suggests 150 or more")}</div></div>
              <div><div className={h2}>{i18t("Sessions per week")}</div>{nums(i18t("Sessions per week"), [2, 3, 4, 5], g.sessions, v => setG({ sessions: v }))}</div>
            </div>
          ) : (<>
            <div className={h2}>{i18t("Program")}</div>
            <div role="radiogroup" aria-label={i18t("Program")}>
              <div className="space-y-2">{progs.slice(0, ONB_TOP).map(row)}</div>
              <Reveal open={more}><div className="space-y-2 pt-2">{progs.slice(ONB_TOP).map(row)}<PasteLink quiet /></div></Reveal>
            </div>
            <button onClick={() => setMore(o => !o)} aria-expanded={more} className="w-full h-11 mt-1 flex items-center justify-center gap-1.5 text-[14px] font-semibold" style={{ ...tapStyle, color: 'var(--accent)' }}>
              {more ? RQ('Свернуть', 'Show less') : picked ? tpl(RQ('Выбрано: {n}', 'Selected: {n}'), { n: picked.name }) : tpl(RQ('Ещё программы: {n}', 'More programs: {n}'), { n: progs.length - ONB_TOP })}
              <span className="flex" style={{ transform: more ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
            </button>
          </>)}
        </div>
        <div className="sticky bottom-0 mt-4 pt-4 pb-1" style={{ background: 'linear-gradient(to bottom, transparent, var(--bg-app) 16px)' }}>
          <HomeHint />
          <button onClick={() => finish(p => ({ ...withProg(p), guide: true }))} className="w-full h-12 rounded-[var(--radius-control)] text-[16px] font-semibold" style={{ ...tapStyle, ...btnPri }}>{RQ('Начать', 'Start')}</button>
          <div className="flex justify-between gap-2 mt-1">
            <button onClick={() => { setMsg(''); try { fileRef.current && fileRef.current.click(); } catch (e) { quiet(e); } }} className={link + ' text-start t-sec'} style={tapStyle}>{RQ('Загрузить копию', 'Load a backup')}</button>
            <button onClick={() => finish(p => buildDemo(withProg(p)))} className={link + ' text-end t-sec'} style={tapStyle}>{RQ('Посмотреть пример', 'See an example')}</button>
          </div>
          <p className="text-[12px] t-mut leading-snug text-center">{RQ('Советы общие и не заменяют врача', 'Tips are general, not medical advice')}</p>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} aria-hidden="true" tabIndex={-1} />
          {msg && <div className="text-[14px] p-3 rounded-[var(--radius-control)]" role="alert" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-subtle)' }}>{msg}</div>}
        </div>
      </div>
    </div>
  );
}

function DemoBanner({ setSt }) {
  return (
    <div className="mb-3 p-3 rounded-[var(--radius-control)] flex items-center gap-3" role="note" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-accent)' }}>
      <span className="flex-1 min-w-0 text-[13px] leading-snug">{i18t("Sample data: made-up workouts to show how the app works.")}</span>
      <button onClick={() => { dropUndo(); setSt(p => ({ ...clearDemo(p), guide: true })); notify(i18t("Sample data cleared")); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} className="shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, ...btnPri }}>{i18t("Clear and start")}</button>
    </div>
  );
}

