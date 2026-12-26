/* ---------- Калькулятор блинов ----------
   Для упражнений со штангой: какие блины надеть на каждую сторону, чтобы вышел вес подхода. Вес в дневнике — вместе с грифом.
   st.plates = { kg: { bar: { упражнение: вес грифа }, own: [блины в зале] }, lbs: {…} }: наборы в кг и фунтах разные, поэтому хранятся отдельно и без пересчёта */
const PLATES = { kg: { all: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5], own: [25, 20, 15, 10, 5, 2.5, 1.25], bars: [20, 15, 10], ez: 10, trap: 25 }, lbs: { all: [45, 35, 25, 10, 5, 2.5, 1.25], own: [45, 35, 25, 10, 5, 2.5], bars: [45, 35, 25], ez: 25, trap: 55 } };
const BAR_MAX = 100;
/* одна сторона у рычага и Т-грифа, каретка Смита в каждом зале весит по-своему, диски щипком держат без грифа */
const NO_BAR = ['T-bar row', 'Meadows row', 'Landmine press', 'Plate pinch hold', 'Plate front raise', 'Chest-supported T-bar row'], EZ_BAR = ['EZ-bar curl', 'Preacher curl'];
/* total — вес штанги, bar — гриф, own — какие блины есть (каждого сколько угодно), всё в одних единицах.
   list — блины на сторону от тяжёлого к лёгкому, самым коротким набором; low и high — ближайший вес, который собрать можно (0 — нет такого) */
function platesFor(total, bar, own) {
  const out = { side: (total - bar) / 2, list: null, low: 0, high: 0 }, Q = 4; /* счёт в четвертях */
  if (out.side < -0.001) return { ...out, high: bar };
  const ps = own.map(p => Math.round(p * Q)).filter(p => p > 0).sort((a, b) => b - a), T = out.side * Q, lo = Math.floor(T + 0.01), end = lo + (ps[0] || 0) + 1;
  const n = [0], take = [0];
  for (let v = 1; v <= end; v++) { n[v] = Infinity; ps.forEach(p => { if (p <= v && n[v - p] + 1 < n[v]) { n[v] = n[v - p] + 1; take[v] = p; } }); }
  if (Math.abs(T - lo) < 0.02 && n[lo] < Infinity) { out.list = []; for (let v = lo; v > 0; v -= take[v]) out.list.push(take[v] / Q); out.list.sort((a, b) => b - a); return out; }
  let a = lo, b = lo + 1; while (n[a] === Infinity) a--; while (b <= end && n[b] === Infinity) b++;
  out.low = bar + 2 * a / Q; out.high = b <= end ? bar + 2 * b / Q : 0;
  return out;
}
function normPlates(o) {
  const out = {};
  ['kg', 'lbs'].forEach(u => {
    const s = o && typeof o === 'object' ? o[u] : null; if (!s || typeof s !== 'object') return;
    const bar = {}; if (s.bar && typeof s.bar === 'object') Object.keys(s.bar).slice(0, 500).forEach(k => { const v = Number(s.bar[k]); if (v > 0 && v <= BAR_MAX) bar[k] = v; });
    const own = Array.isArray(s.own) ? PLATES[u].all.filter(p => s.own.includes(p)) : [];
    out[u] = { bar, ...(own.length ? { own } : {}) };
  });
  return out;
}
/* Штанга ли это: '' — нет, иначе ключ, под которым запоминается гриф. Своё упражнение узнаём по названию. c — ctxOf упражнения */
function barKey(e, c) {
  const l = libFor(c.sub ? { name: c.dispName } : e), nm = String(c.dispName || '').trim().toLowerCase();
  if (!l) return /штанг|barbell|langhantel/.test(nm) && !/смит|smith/.test(nm) ? 'c:' + nm.slice(0, 60) : '';
  if (l.eq !== 'barbell' || NO_BAR.includes(l.name) || /smith/i.test(l.name)) return '';
  return l.id + (c.grip === 'ez' ? '#ez' : '');
}
function barOf(st, key) {
  const u = wUnit(), P = PLATES[u], own = ((st.plates || {})[u] || {}).bar || {};
  return own[key] || (/#ez$/.test(key) || EZ_BAR.some(n => slugOf(n) === key) ? P.ez : key === slugOf('Trap bar deadlift') ? P.trap : P.bars[0]);
}
const platesOwn = st => ((st.plates || {})[wUnit()] || {}).own || PLATES[wUnit()].own;
const setPlates = (setSt, f) => setSt(p => { const u = wUnit(), all = normPlates(p.plates), cur = all[u] || { bar: {} }; return { ...p, plates: { ...all, [u]: { ...cur, ...f(cur) } } }; });
const barW = kg => (wUnit() === 'lbs' ? Math.round(kg * KG_LBS * 2) / 2 : num(kg));
const setW = (c, s, i) => barW(num(s.w) || num(c.phWkg(s, i)));
/* «Гриф 20 + по 15 на сторону» */
const platesTxt = (w, bar, r) => !r.list ? (r.side < 0 ? RQ('Меньше веса грифа', 'Less than the bar itself') : RQ('Этими блинами не собрать', 'These plates can\'t make it'))
  : r.list.length ? tpl(RQ('Гриф {b} + по {s} на сторону', 'Bar {b} + {s} per side'), { b: fmtN(bar), s: fmtN(r.side) }) : tpl(RQ('Пустой гриф {b}', 'Empty bar {b}'), { b: fmtN(bar) });
/* Вид блина: цвет как у соревновательных дисков, h и t — высота и толщина на рисунке, ink — цифра */
const PLATE_LOOK = {
  25: ['#C93A3A', '#fff', 112, 17], 20: ['#2B66CC', '#fff', 106, 16], 15: ['#E5B53A', '#1b1b20', 96, 15], 10: ['#23854A', '#fff', 82, 15], 5: ['#ECECF1', '#1b1b20', 62, 14], 2.5: ['#4A4A57', '#fff', 50, 13], 1.25: ['#A4A4B2', '#1b1b20', 42, 13], 0.5: ['#C98F5A', '#1b1b20', 32, 13],
  lbs: { 45: 20, 35: 15, 25: 10, 10: 5, 5: 2.5, 2.5: 1.25, 1.25: 0.5 },
};
const plateLook = p => PLATE_LOOK[wUnit() === 'lbs' ? PLATE_LOOK.lbs[p] : p] || PLATE_LOOK[5];
const byHeavy = list => list.slice().sort((a, b) => b - a);
/* Штанга спереди: пропорции олимпийского грифа (2,2 м, между втулками 1,31 м), одинаковые блины с обеих сторон, тяжёлые у середины, снаружи замок.
   Новый блин наезжает с края. Нажатие снимает крайнюю пару — как в зале. ghost — вес не собирается, показан ближайший меньший */
function BarbellPic({ list, bar, ghost, onTake }) {
  const W = 340, M = W / 2, Y = 62, IN = 100, LEN = 68, LOCK = 9, id = useRef('bb' + uid()).current, steel = `url(#${id})`;
  const sum = list.reduce((t, p) => t + p, 0), thick = list.reduce((t, p) => t + plateLook(p)[3] + 1, 0), z = Math.min(1, (LEN - LOCK - 5) / Math.max(1, thick));
  let x = IN + 1; const seen = {}, items = list.map(p => { const l = plateLook(p), it = { p, l, x, t: l[3] * z, k: p + '-' + (seen[p] = (seen[p] || 0) + 1) }; x += (l[3] + 1) * z; return it; });
  const label = { fontSize: 13, fontWeight: 600, textAnchor: 'middle' }, slide = reduceMotion() ? 'none' : 'transform .32s var(--ease)';
  const at = (d, x0, w) => ({ transform: `translateX(${M + (d < 0 ? -x0 - w : x0)}px)`, transition: slide });
  const side = d => (
    <g key={d}>
      <rect x={d < 0 ? M - IN - LEN : M + IN} y={Y - 5} width={LEN} height={10} rx={2} fill={steel} />
      <rect x={d < 0 ? M - IN - LEN : M + IN + LEN - 3} y={Y - 5} width={3} height={10} rx={1.5} fill="rgba(0,0,0,.35)" />
      <rect x={d < 0 ? M - IN : M + IN - 5} y={Y - 10} width={5} height={20} rx={1.5} fill={steel} stroke="rgba(0,0,0,.3)" strokeWidth={0.6} />
      {items.map(({ p, l, x: x0, t, k }) => (
        <g key={k} style={at(d, x0, t)}>
          <g className="plate-on" style={{ '--from': d * 46 + 'px' }}>
            <rect x={0} y={Y - l[2] / 2} width={t} height={l[2]} rx={Math.min(4, t / 3)} fill={l[0]} stroke="rgba(0,0,0,.35)" strokeWidth={1} />
            <rect x={t * 0.14} y={Y - l[2] / 2 + 4} width={Math.max(1, t * 0.12)} height={l[2] - 8} rx={1} fill="rgba(255,255,255,.28)" />
            {z > 0.6 && <text transform={`translate(${t / 2 + 0.5},${Y}) rotate(-90)`} dy="0.36em" fill={l[1]} style={{ ...label, fontSize: Math.min(12, t * 0.76), fontWeight: 700 }}>{fmtN(p)}</text>}
          </g>
        </g>
      ))}
      {/* замок: ключ по набору блинов, поэтому после каждой замены он надевается заново, вслед за блинами */}
      {list.length > 0 && <g key={'lock' + list.join('-')} style={at(d, x + 0.5, LOCK)}><g className="plate-on lock-on" style={{ '--from': d * 46 + 'px' }}><rect x={0} y={Y - 9} width={LOCK} height={18} rx={2.5} fill="#3A3A45" stroke="rgba(255,255,255,.22)" strokeWidth={0.8} /><rect x={LOCK / 2 - 1.25} y={Y - 14} width={2.5} height={6} rx={1.2} fill="#8D8F9D" /></g></g>}
      <text x={M + d * (IN + LEN / 2)} y={140} fill="var(--text-primary)" style={label}>{sum ? fmtN(sum) : '0'}</text>
    </g>
  );
  /* насечка: у втулок и по центру, между ними гладкие полосы и кольца-метки хвата */
  const knurl = (x0, w) => <rect key={x0} x={M + x0} y={Y - 3} width={w} height={6} fill={`url(#${id}k)`} />;
  return (
    <button data-barbell="1" disabled={!list.length || ghost} onClick={onTake} aria-label={(list.length ? RQ('На каждой стороне: ', 'On each side: ') + list.map(fmtN).join(' + ') + '. ' + RQ('Снять крайние блины', 'Take off the outer plates') : RQ('Пустой гриф', 'Empty bar'))} className="block" style={{ ...tapStyle, width: 'calc(100% + 16px)', marginInline: -8, opacity: ghost ? 0.35 : 1, transition: 'opacity var(--dur) var(--ease)' }}>
      <svg viewBox={`0 0 ${W} 146`} width="100%" className="num block" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8F919E" /><stop offset=".3" stopColor="#E4E5EC" /><stop offset=".6" stopColor="#A6A8B5" /><stop offset="1" stopColor="#5F616E" /></linearGradient>
          <pattern id={id + 'k'} width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H2.4M0 0V2.4" stroke="rgba(0,0,0,.42)" strokeWidth=".8" /></pattern>
        </defs>
        <rect x={M - IN} y={Y - 3} width={IN * 2} height={6} fill={steel} />
        {knurl(-94, 32)}{knurl(-58, 34)}{knurl(-9, 18)}{knurl(24, 34)}{knurl(62, 32)}
        {[-1, 1].map(side)}
        <text x={M} y={140} fill="var(--text-secondary)" style={label}>{tpl(RQ('гриф {b}', 'bar {b}'), { b: fmtN(bar) })}</text>
      </svg>
    </button>
  );
}
/* Панель: вкладки с весами подходов, штанга и стойка с блинами. Блин из стойки надевается на обе стороны, собранный вес можно записать в подходы */
function PlatesBody({ st, setSt, k, e, c, setField }) {
  const u = wLab(), P = PLATES[wUnit()], bar = barOf(st, k), own = platesOwn(st), [draft, setDraft] = useState(null), [sel, setSel] = useState(null), [man, setMan] = useState(null), [cfg, setCfg] = useState(false);
  const ws = []; c.sets.forEach((s, i) => { const w = setW(c, s, i); if (w > 0 && !ws.includes(w)) ws.push(w); });
  const cur = c.curIdx >= 0 ? setW(c, c.sets[c.curIdx], c.curIdx) : 0, w = ws.includes(sel) ? sel : ws.includes(cur) ? cur : ws[0] || 0;
  const r = platesFor(w || bar, bar, own), low = !man && !r.list && r.low > 0 ? platesFor(r.low, bar, own).list : null, list = man || r.list || low || [], total = bar + 2 * list.reduce((t, p) => t + p, 0);
  const show = man ? total : w || bar, near = r.list || man ? [] : [r.low, r.high].filter(x => x > 0), open = c.sets.map((s, i) => i).filter(i => !c.sets[i].done && setW(c, c.sets[i], i) === w);
  const put = l => { setMan(byHeavy(l)); try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { quiet(err); } };
  const add = p => { if (total + 2 * p > 600) return; put([...list, p]); };
  const save = () => { const v = wUnit() === 'lbs' ? kgStr(total / KG_LBS) : kgStr(total); open.forEach(i => setField(e.id, i, { w: v })); setSel(total); setMan(null); notify(tpl(RQ('Записано: {w} {u}', 'Saved: {w} {u}'), { w: fmtN(total), u })); };
  const setBar = v => { if (v > 0 && v <= BAR_MAX) { setMan(null); setPlates(setSt, x => ({ bar: { ...x.bar, [k]: v } })); } };
  const flip = p => { const nx = P.all.filter(x => (x === p ? !own.includes(x) : own.includes(x))); if (nx.length) { setMan(null); setPlates(setSt, () => ({ own: nx })); } };
  const chip = on => 'num h-10 min-w-11 px-3 rounded-full text-[14px] font-semibold ' + (on ? 'seg-on' : 'bg-[var(--bg-card)] t-sec'), std = P.bars.includes(bar) ? P.bars : [bar, ...P.bars];
  return (<>
    {ws.length > 1 && <div className="flex flex-wrap justify-center gap-2 mb-3" role="radiogroup" aria-label={RQ('Вес подхода', 'Set weight')}>{ws.map(x => <button key={x} role="radio" aria-checked={x === w} onClick={() => { setSel(x); setMan(null); }} className={chip(x === w)} style={tapStyle}>{fmtN(x)}</button>)}</div>}
    <div className="text-center" aria-live="polite">
      <div className="num text-[28px] font-bold leading-none" style={{ letterSpacing: '-0.02em', color: man ? 'var(--accent)' : undefined }}>{fmtN(show)} <span className="text-[15px] font-semibold t-sec">{u}</span></div>
      <div className="num text-[14px] t-sec mt-1.5 leading-snug">{platesTxt(show, bar, man ? { side: (total - bar) / 2, list } : r)}</div>
    </div>
    <div className="mt-2"><BarbellPic list={list} bar={bar} ghost={!man && !r.list} onTake={() => put(list.slice(0, -1))} /></div>
    {near.length > 0 && <div className="flex flex-wrap justify-center gap-2 mt-2">{near.map(x => <button key={x} onClick={() => put(platesFor(x, bar, own).list)} className="num h-10 px-4 rounded-full text-[14px] font-semibold" style={btnSoft}>{tpl(RQ('Собрать {w}', 'Load {w}'), { w: fmtN(x) })}</button>)}</div>}
    <div className="flex flex-wrap justify-center gap-1.5 mt-3" role="group" aria-label={RQ('Надеть блины на обе стороны', 'Add plates to both sides')}>
      {own.map(p => { const l = plateLook(p), d = Math.round(38 + 10 * l[2] / 112); return <button key={p} data-rack={p} aria-label={tpl(RQ('Надеть по {p}', 'Add {p} per side'), { p: fmtN(p) })} onClick={() => add(p)} className="shrink-0 flex items-center justify-center" style={{ ...tapStyle, width: 48, height: 48 }}><span className="num rounded-full flex items-center justify-center text-[13px] font-bold" style={{ width: d, height: d, background: l[0], color: l[1], boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.35), inset 0 0 0 4px rgba(255,255,255,.16)' }}>{fmtN(p)}</span></button>; })}
    </div>
    <p className="text-[13px] t-sec text-center leading-snug mt-1.5">{RQ('Нажмите на блин, чтобы надеть пару. Нажмите на штангу, чтобы снять крайнюю.', 'Tap a plate to add a pair. Tap the barbell to take off the outer pair.')}</p>
    {man && Math.abs(total - w) > 0.01 && <div className="flex gap-2 mt-3">
      <button onClick={() => setMan(null)} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] text-[14px] font-semibold t-sec" style={tapStyle}>{RQ('Вернуть', 'Reset')}</button>
      {open.length > 0 && <button data-saveplates="1" onClick={save} className="num h-11 px-3 rounded-[var(--radius-control)] text-[14px] font-semibold" style={{ ...btnPri, flex: 2 }}>{tpl(RQ('Записать {w} {u}', 'Save {w} {u}'), { w: fmtN(total), u })}</button>}
    </div>}
    <button onClick={() => setCfg(o => !o)} aria-expanded={cfg} className="mx-auto mt-2 min-h-10 px-3 text-[14px] font-semibold t-sec flex items-center gap-1" style={tapStyle}>{RQ('Гриф и блины в зале', 'Bar and gym plates')}<span className="flex" style={{ transform: cfg ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={15} /></span></button>
    <Reveal open={cfg}><div>
      <div className="text-[13px] t-sec mt-1">{RQ('Вес грифа, ', 'Bar weight, ') + u}</div>
      <div className="flex flex-wrap gap-2 mt-1.5" role="group" aria-label={RQ('Вес грифа, ', 'Bar weight, ') + u}>
        {std.map(v => <button key={v} aria-pressed={bar === v} onClick={() => { setDraft(null); setBar(v); }} className={chip(bar === v)} style={tapStyle}>{fmtN(v)}</button>)}
        <input inputMode="decimal" enterKeyHint="done" autoComplete="off" aria-label={RQ('Свой вес грифа, ', 'Your own bar weight, ') + u} placeholder={RQ('Свой', 'Own bar')} value={draft == null ? '' : draft} onChange={ev => setDraft(cleanW(ev.target.value).slice(0, 5))} onBlur={() => { if (draft != null) { setBar(num(draft)); setDraft(null); } }} className="num h-10 w-20 rounded-full bg-[var(--bg-card)] px-3 text-center font-semibold" />
      </div>
      <div className="text-[13px] t-sec mt-3">{RQ('Какие блины есть в зале', 'Plates your gym has')}</div>
      <div className="flex flex-wrap gap-2 mt-1.5" role="group" aria-label={RQ('Какие блины есть в зале', 'Plates your gym has')}>
        {P.all.map(p => <button key={p} aria-pressed={own.includes(p)} onClick={() => flip(p)} className={chip(own.includes(p))} style={tapStyle}>{fmtN(p)}</button>)}
      </div>
    </div></Reveal>
  </>);
}
/* Кнопка и панель в карточке упражнения */
function PlatesPill({ open, onToggle }) {
  return <button data-plates="1" onClick={onToggle} aria-expanded={open} className="tap h-10 flex items-center gap-1 text-[13px] font-semibold px-2.5 rounded-full t-sec" style={{ ...tapStyle, background: open ? 'var(--accent-soft)' : 'var(--bg-control)', color: open ? 'var(--accent)' : undefined }}><Icon n="dumbbell" size={13} />{RQ('Блины', 'Plates')}</button>;
}
function PlatesPanel({ st, setSt, k, e, c, setField, open, onClose }) {
  useBack(onClose, open);
  return <Reveal open={open}><div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]" onClick={ev => tapClose(ev, onClose)}><PlatesBody st={st} setSt={setSt} k={k} e={e} c={c} setField={setField} /></div></Reveal>;
}
/* Строка под весом в пошаговой тренировке и режиме одного упражнения: раскладка подхода i, по нажатию — та же панель */
function PlatesLine({ st, setSt, e, c, i, setField }) {
  const [open, setOpen] = useState(false), k = barKey(e, c), s = c.sets[i];
  if (!k || !s) return null;
  const w = setW(c, s, i), bar = barOf(st, k);
  return (
    <div className="mt-2">
      <button data-plates="1" onClick={() => setOpen(o => !o)} aria-expanded={open} className="num mx-auto min-h-10 px-3 text-[14px] font-semibold flex items-center gap-1" style={{ ...tapStyle, color: 'var(--accent)' }}>{w > 0 ? platesTxt(w, bar, platesFor(w, bar, platesOwn(st))) : RQ('Блины', 'Plates')}<span className="flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={15} /></span></button>
      <PlatesPanel st={st} setSt={setSt} k={k} e={e} c={c} setField={setField} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
