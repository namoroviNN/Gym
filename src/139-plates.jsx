/* ---------- Калькулятор блинов ----------
   Для упражнений со штангой: какие блины надеть на каждую сторону, чтобы вышел вес подхода. Вес в дневнике — вместе с грифом.
   st.plates = { kg: { bar: { упражнение: вес грифа }, own: [блины в зале] }, lbs: {…} }: наборы в кг и фунтах разные, поэтому хранятся отдельно и без пересчёта */
const PLATES = { kg: { all: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5], own: [25, 20, 15, 10, 5, 2.5, 1.25], bars: [20, 15, 10], ez: 10, trap: 25 }, lbs: { all: [45, 35, 25, 10, 5, 2.5, 1.25], own: [45, 35, 25, 10, 5, 2.5], bars: [45, 35, 25], ez: 25, trap: 55 } };
const BAR_MAX = 100;
/* одна сторона у рычага и Т-грифа, каретка Смита в каждом зале весит по-своему, диски щипком держат без грифа */
const NO_BAR = ['T-bar row', 'Meadows row', 'Landmine press', 'Plate pinch hold'], EZ_BAR = ['EZ-bar curl', 'Preacher curl'];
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
  25: ['#C93A3A', '#fff', 118, 21], 20: ['#2B66CC', '#fff', 110, 20], 15: ['#E5B53A', '#1b1b20', 98, 19], 10: ['#23854A', '#fff', 84, 18], 5: ['#ECECF1', '#1b1b20', 66, 16], 2.5: ['#4A4A57', '#fff', 52, 16], 1.25: ['#A4A4B2', '#1b1b20', 42, 15], 0.5: ['#C98F5A', '#1b1b20', 32, 15],
  lbs: { 45: 20, 35: 15, 25: 10, 10: 5, 5: 2.5, 2.5: 1.25, 1.25: 0.5 },
};
const plateLook = p => PLATE_LOOK[wUnit() === 'lbs' ? PLATE_LOOK.lbs[p] : p] || PLATE_LOOK[5];
const byHeavy = list => list.slice().sort((a, b) => b - a);
/* Штанга спереди: гриф, замки и одинаковые блины с обеих сторон, тяжёлые у середины. Новый блин наезжает с края.
   Нажатие снимает крайнюю пару — как в зале. ghost — вес не собирается, показан ближайший меньший */
function BarbellPic({ list, bar, ghost, onTake }) {
  const W = 340, Y = 64, IN = 52, LEN = 112, sum = list.reduce((t, p) => t + p, 0), thick = list.reduce((t, p) => t + plateLook(p)[3] + 1.5, 0), z = Math.min(1, (LEN - 8) / Math.max(1, thick));
  let x = IN + 7; const seen = {}, items = list.map(p => { const l = plateLook(p), it = { p, l, x, t: l[3] * z, k: p + '-' + (seen[p] = (seen[p] || 0) + 1) }; x += (l[3] + 1.5) * z; return it; });
  const label = { fontSize: 13, fontWeight: 600, textAnchor: 'middle' };
  const side = d => (
    <g key={d}>
      <rect x={d < 0 ? W / 2 - IN - LEN : W / 2 + IN} y={Y - 6} width={LEN} height={12} rx={4} fill="#A9ABB8" />
      <rect x={d < 0 ? W / 2 - IN - 6 : W / 2 + IN} y={Y - 13} width={6} height={26} rx={2.5} fill="#7C7E8C" />
      {items.map(({ p, l, x, t, k }) => (
        <g key={k} style={{ transform: `translateX(${W / 2 + (d < 0 ? -x - t : x)}px)`, transition: reduceMotion() ? 'none' : 'transform .32s var(--ease)' }}>
          <g className="plate-on" style={{ '--from': d * 46 + 'px' }}>
            <rect x={0} y={Y - l[2] / 2} width={t} height={l[2]} rx={Math.min(5, t / 3)} fill={l[0]} stroke="rgba(0,0,0,.35)" strokeWidth={1} />
            <rect x={t * 0.16} y={Y - l[2] / 2 + 4} width={Math.max(1, t * 0.12)} height={l[2] - 8} rx={1} fill="rgba(255,255,255,.28)" />
            {z > 0.62 && <text transform={`translate(${t / 2},${Y}) rotate(-90)`} dy="0.36em" fill={l[1]} style={{ ...label, fontSize: Math.min(12, t * 0.72), fontWeight: 700 }}>{fmtN(p)}</text>}
          </g>
        </g>
      ))}
      <text x={W / 2 + d * (IN + LEN / 2)} y={146} fill="var(--text-primary)" style={label}>{sum ? fmtN(sum) : '0'}</text>
    </g>
  );
  return (
    <button data-barbell="1" disabled={!list.length || ghost} onClick={onTake} aria-label={(list.length ? RQ('На каждой стороне: ', 'On each side: ') + list.map(fmtN).join(' + ') + '. ' + RQ('Снять крайние блины', 'Take off the outer plates') : RQ('Пустой гриф', 'Empty bar'))} className="block w-full" style={{ ...tapStyle, opacity: ghost ? 0.35 : 1, transition: 'opacity var(--dur) var(--ease)' }}>
      <svg viewBox={`0 0 ${W} 152`} width="100%" className="num block" aria-hidden="true">
        <rect x={W / 2 - IN} y={Y - 3.5} width={IN * 2} height={7} fill="#8D8F9D" />
        {[-1, 1].map(side)}
        <text x={W / 2} y={146} fill="var(--text-secondary)" style={label}>{tpl(RQ('гриф {b}', 'bar {b}'), { b: fmtN(bar) })}</text>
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
      {own.map(p => { const l = plateLook(p), d = Math.round(38 + 10 * l[2] / 118); return <button key={p} data-rack={p} aria-label={tpl(RQ('Надеть по {p}', 'Add {p} per side'), { p: fmtN(p) })} onClick={() => add(p)} className="shrink-0 flex items-center justify-center" style={{ ...tapStyle, width: 48, height: 48 }}><span className="num rounded-full flex items-center justify-center text-[13px] font-bold" style={{ width: d, height: d, background: l[0], color: l[1], boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.35), inset 0 0 0 4px rgba(255,255,255,.16)' }}>{fmtN(p)}</span></button>; })}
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
  return <button data-plates="1" onClick={onToggle} aria-expanded={open} className="h-7 flex items-center gap-1 text-[13px] font-semibold px-2.5 rounded-full t-sec" style={{ ...tapStyle, background: open ? 'var(--accent-soft)' : 'var(--bg-control)', color: open ? 'var(--accent)' : undefined }}><Icon n="dumbbell" size={13} />{RQ('Блины', 'Plates')}</button>;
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
