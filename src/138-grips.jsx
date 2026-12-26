/* ---------- Хват и рукоять: у каждого свои веса, рекорды и история ----------
   Запись тренировки хранит grip только вместе с отмеченными подходами; без поля grip это «обычный» (так остались все прежние записи).
   st.grips — последний выбранный хват упражнения, он подставляется в следующий раз. */
/* k: g — хват, h — рукоять; s — коротко, f — полностью (русский, английский, немецкий) */
const GRIPS = {
  wide: { k: 'g', s: ['широкий', 'wide', 'weit'], f: ['широкий хват', 'wide grip', 'weiter Griff'] },
  close: { k: 'g', s: ['узкий', 'close', 'eng'], f: ['узкий хват', 'close grip', 'enger Griff'] },
  neutral: { k: 'g', s: ['нейтральный', 'neutral', 'neutral'], f: ['нейтральный хват', 'neutral grip', 'neutraler Griff'] },
  under: { k: 'g', s: ['обратный', 'underhand', 'Untergriff'], f: ['обратный хват', 'underhand grip', 'Untergriff'] },
  rope: { k: 'h', s: ['канат', 'rope', 'Seil'], f: ['канат', 'rope', 'Seil'] },
  bar: { k: 'h', s: ['прямая', 'straight bar', 'gerade Stange'], f: ['прямая рукоять', 'straight bar', 'gerade Stange'] },
  vbar: { k: 'h', s: ['V-образная', 'V-bar', 'V-Griff'], f: ['V-образная рукоять', 'V-bar', 'V-Griff'] },
  ez: { k: 'h', s: ['EZ-гриф', 'EZ bar', 'SZ-Stange'], f: ['EZ-гриф', 'EZ bar', 'SZ-Stange'] },
  single: { k: 'h', s: ['одной рукой', 'one arm', 'einarmig'], f: ['одной рукой', 'one arm', 'einarmig'] },
};
/* Только упражнения, где хват и правда меняет дело. Варианты, у которых в библиотеке есть отдельное упражнение, не повторяем (кроме тяги блока: её спрашивают чаще всего) */
const GRIP_FOR = {
  'Lat pulldown': ['wide', 'close', 'neutral', 'under'], 'Machine lat pulldown': ['wide', 'close', 'neutral', 'under'], 'Assisted pull-up machine': ['wide', 'close', 'neutral', 'under'],
  'Pull-ups': ['wide', 'close'], 'Seated cable row': ['wide', 'close', 'neutral', 'under'], 'Lever row machine': ['wide', 'neutral', 'under'],
  'Barbell bent-over row': ['wide', 'close', 'under'], 'T-bar row': ['wide', 'close', 'neutral'], 'Inverted row': ['wide', 'under'], 'Straight-arm pulldown': ['bar', 'rope'],
  'Cable triceps extension': ['rope', 'bar', 'vbar', 'single'], 'Overhead cable triceps extension': ['rope', 'bar', 'single'], 'Cable curl': ['bar', 'ez', 'rope', 'single'],
  'Barbell curl': ['wide', 'close'], 'EZ-bar curl': ['wide', 'close'], 'Preacher curl': ['wide', 'close'], 'Skull crusher': ['bar', 'ez'],
  'Seated chest press machine': ['wide', 'neutral'], 'Shoulder press machine': ['wide', 'neutral'], 'Barbell upright row': ['wide', 'close'], 'Cable upright row': ['bar', 'rope'],
};
const gripIx = () => (/^de/.test(LOC()) ? 2 : RQ(0, 1));
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const gripOpts = e => { const l = libFor(e); return (l && GRIP_FOR[l.name]) || []; };
const isHandle = opts => opts.length > 0 && GRIPS[opts[0]].k === 'h';
const gripShort = (g, handle) => (GRIPS[g] ? GRIPS[g].s[gripIx()] : (handle ? RQ('обычная', 'regular') : RQ('обычный', 'regular')));
const gripName = (name, g) => (GRIPS[g] ? name + ' · ' + GRIPS[g].f[gripIx()] : name);
const logGrip = lg => (lg && !lg.sub && GRIPS[lg.grip] ? lg.grip : '');
/* id с хватом для аналитики: «e5#wide» — отдельная строка рекордов и графика */
const gripId = (id, g) => (g ? id + '#' + g : id);
const baseId = id => { const s = String(id), i = s.lastIndexOf('#'); return i > 0 && GRIPS[s.slice(i + 1)] ? s.slice(0, i) : s; };
const idGrip = id => { const b = baseId(id), s = String(id); return b === s ? '' : s.slice(b.length + 1); };
/* ключ цели не зависит от языка, на котором записан хват */
const goalKey = name => {
  const s = String(name || ''), i = s.lastIndexOf(' · ');
  if (i > 0) { const t = s.slice(i + 3).trim().toLowerCase(), g = Object.keys(GRIPS).find(k => GRIPS[k].f.some(x => x.toLowerCase() === t)); if (g) return norm(s.slice(0, i)) + '#' + g; }
  return norm(s);
};
function normGrips(o) { const out = {}; if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, 500).forEach(k => { if (GRIPS[o[k]]) out[k] = o[k]; }); return out; }
const gripLive = lg => ((lg && lg.sets) || []).some(x => x && (x.done || x.was));
const gripLocked = (st, id) => (((st.logs[lk(st.cycle, st.week, id)] || {}).sets) || []).some(x => x && x.done);
/* каким хватом делается упражнение в открытой тренировке: начатая помнит свой, иначе последний выбранный */
function gripOf(st, e) {
  const lg = st.logs[lk(st.cycle, st.week, e.id)];
  if (gripLive(lg)) return logGrip(lg);
  const g = (st.grips || {})[e.id] || '';
  return g && gripOpts(e).includes(g) ? g : '';
}
/* Журнал, в котором у упражнения видны только записи с этим хватом: его читают подсказки веса, разминка и рекорды */
const _gvMemo = new WeakMap();
function gripView(logs, id, g) {
  if (!logs || typeof logs !== 'object') return logs;
  let m = _gvMemo.get(logs); if (!m) { m = new Map(); _gvMemo.set(logs, m); }
  const key = gripId(id, g); if (m.has(key)) return m.get(key);
  const drop = Object.keys(logs).filter(k => k.split('|')[2] === id && !(logs[k] && logs[k].sub) && logGrip(logs[k]) !== g && gripLive(logs[k]));
  let out = logs;
  if (drop.length) { out = { ...logs }; drop.forEach(k => { delete out[k]; }); }
  m.set(key, out); return out;
}
const gripSt = (st, e) => { const v = gripView(st.logs, e.id, gripOf(st, e)); return v === st.logs ? st : { ...st, logs: v }; };
/* запись после правки подходов: хват закрепляется с первым отмеченным подходом и снимается, когда отметок не осталось */
function stampGrip(p, e, was, now) {
  const { grip, ...rest } = now;
  const g = !e || rest.sub ? '' : gripLive(was) ? logGrip(was) : gripOf(p, e);
  return gripLive(now) && g ? { ...rest, grip: g } : rest;
}
/* смена хвата: пока подходы не отмечены; набранные веса несделанных подходов убираем, у другого хвата они свои */
function setGripIn(p, id, g) {
  if (gripLocked(p, id)) return p;
  const grips = { ...(p.grips || {}) }, k = lk(p.cycle, p.week, id), lg = p.logs[k];
  if (GRIPS[g]) grips[id] = g; else delete grips[id];
  if (!lg || !Array.isArray(lg.sets)) return { ...p, grips };
  const { grip, ...rest } = lg, sets = lg.sets.map(x => (x.done || x.was ? x : { ...x, w: '', r: '' }));
  return { ...p, grips, logs: { ...p.logs, [k]: { ...rest, sets, ...(gripLive(lg) && GRIPS[g] ? { grip: g } : {}) } } };
}
function GripPill({ st, e, open, onToggle }) {
  const o = gripOpts(e), h = isHandle(o), g = gripOf(st, e);
  if (!o.length && !g) return null;
  return <button data-grip={e.id} onClick={onToggle} aria-expanded={open} className="tap h-10 flex items-center gap-1 text-[13px] font-semibold ps-3 pe-2 rounded-full t-sec" style={{ ...tapStyle, background: open || g ? 'var(--accent-soft)' : 'var(--bg-control)', color: open || g ? 'var(--accent)' : undefined }}>
    {(h ? RQ('Рукоять: ', 'Handle: ') : RQ('Хват: ', 'Grip: ')) + gripShort(g, h)}
    <span className="flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={14} /></span>
  </button>;
}
function GripPanel({ st, setSt, e, open, onClose }) {
  useBack(onClose, open);
  const o = gripOpts(e), h = isHandle(o), g = gripOf(st, e), lock = gripLocked(st, e.id);
  if (!o.length && !g) return null;
  const last = open ? exHistory(st, e, e.name, false, g)[0] : null;
  const all = ['', ...o, ...(g && !o.includes(g) ? [g] : [])];
  const lockTxt = h ? RQ('Подходы уже отмечены. Чтобы сменить рукоять, снимите галочки', 'Sets are already ticked. Untick them to change the handle') : RQ('Подходы уже отмечены. Чтобы сменить хват, снимите галочки', 'Sets are already ticked. Untick them to change the grip');
  return (
    <Reveal open={open}><div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]" onClick={ev => tapClose(ev, onClose)}>
      <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label={h ? RQ('Рукоять', 'Handle') : RQ('Хват', 'Grip')}>
        {all.map(x => <button key={x || 'std'} role="radio" aria-checked={g === x} aria-disabled={lock || undefined} onClick={() => { if (g === x) return; if (lock) { notify(lockTxt); return; } setSt(p => setGripIn(p, e.id, x)); }} className={'h-10 px-3.5 rounded-full text-[14px] font-semibold ' + (g === x ? 'seg-on' : 'bg-[var(--bg-card)] t-sec')} style={{ ...tapStyle, opacity: lock && g !== x ? 0.45 : 1 }}>{cap1(gripShort(x, h))}</button>)}
      </div>
      <div className="num text-[13px] t-sec text-center leading-snug mt-2.5" aria-live="polite">{lock ? lockTxt : last ? RQ('Прошлый раз: ', 'Last time: ') + last.txt + (last.date ? ' · ' + shortDate(last.date) : '') : h ? RQ('С этой рукоятью записей ещё нет', 'No entries with this handle yet') : RQ('С этим хватом записей ещё нет', 'No entries with this grip yet')}</div>
    </div></Reveal>
  );
}
