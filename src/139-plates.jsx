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
/* Блины одной стороны, как они висят на грифе: тяжёлый ближе к середине */
function PlateRow({ list }) {
  const top = PLATES[wUnit()].all[0];
  return (
    <span role="img" aria-label={RQ('На сторону: ', 'Per side: ') + list.map(fmtN).join(' + ')} className="num flex items-center flex-wrap gap-0.5">
      {list.map((p, i) => <span key={i} aria-hidden="true" className="rounded-[7px] flex items-center justify-center text-[12px] font-bold" style={{ minWidth: 24, paddingInline: 4, height: Math.round(24 + 18 * Math.sqrt(p / top)), background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>{fmtN(p)}</span>)}
    </span>
  );
}
function PlatesBody({ st, setSt, k, c }) {
  const P = PLATES[wUnit()], bar = barOf(st, k), own = platesOwn(st), [draft, setDraft] = useState(null);
  const rows = []; c.sets.forEach((s, i) => { const w = setW(c, s, i), r = w > 0 && rows.find(x => x.w === w); if (r) r.on = r.on || i === c.curIdx; else if (w > 0) rows.push({ w, on: i === c.curIdx }); });
  const setBar = v => { if (v > 0 && v <= BAR_MAX) setPlates(setSt, cur => ({ bar: { ...cur.bar, [k]: v } })); };
  const flip = p => { const nx = P.all.filter(x => (x === p ? !own.includes(x) : own.includes(x))); if (nx.length) setPlates(setSt, () => ({ own: nx })); };
  const chip = on => 'num h-10 min-w-11 px-3 rounded-full text-[14px] font-semibold ' + (on ? 'seg-on' : 'bg-[var(--bg-card)] t-sec');
  const std = P.bars.includes(bar) ? P.bars : [bar, ...P.bars];
  return (<>
    {rows.length ? <ul className="divide-y divide-[color:var(--border-subtle)]">{rows.map(({ w, on }) => {
      const r = platesFor(w, bar, own), near = [r.low, r.high].filter(x => x > 0);
      return (
        <li key={w} aria-current={on ? 'true' : undefined} className="py-2.5 flex items-center gap-3">
          <span className="num shrink-0 text-[15px] font-bold" style={{ minWidth: 72, color: on ? 'var(--accent)' : undefined }}>{fmtN(w)} {wLab()}</span>
          <span className="flex-1 min-w-0">
            <span className="num block text-[14px] t-sec leading-snug">{platesTxt(w, bar, r)}</span>
            {r.list && r.list.length > 0 && <span className="block mt-1.5"><PlateRow list={r.list} /></span>}
            {!r.list && r.side >= 0 && near.length > 0 && <span className="num block text-[14px] leading-snug mt-0.5">{RQ('Ближайший вес: ', 'Nearest weight: ') + near.map(fmtN).join(RQ(' или ', ' or ')) + ' ' + wLab()}</span>}
          </span>
        </li>
      );
    })}</ul> : <p className="text-[14px] t-sec leading-snug py-1">{RQ('Укажите вес подхода, и здесь появятся блины на каждую сторону.', 'Enter a set weight to see the plates for each side.')}</p>}
    <div className="text-[13px] t-sec mt-2">{RQ('Вес грифа, ', 'Bar weight, ') + wLab()}</div>
    <div className="flex flex-wrap gap-2 mt-1.5" role="group" aria-label={RQ('Вес грифа, ', 'Bar weight, ') + wLab()}>
      {std.map(v => <button key={v} aria-pressed={bar === v} onClick={() => { setDraft(null); setBar(v); }} className={chip(bar === v)} style={tapStyle}>{fmtN(v)}</button>)}
      <input inputMode="decimal" enterKeyHint="done" autoComplete="off" aria-label={RQ('Свой вес грифа, ', 'Your own bar weight, ') + wLab()} placeholder={RQ('Свой', 'Own bar')} value={draft == null ? '' : draft} onChange={ev => { const t = cleanW(ev.target.value).slice(0, 5); setDraft(t); }} onBlur={() => { if (draft != null) { setBar(num(draft)); setDraft(null); } }} className="num h-10 w-20 rounded-full bg-[var(--bg-card)] px-3 text-center font-semibold" />
    </div>
    <div className="text-[13px] t-sec mt-3">{RQ('Какие блины есть в зале', 'Plates your gym has')}</div>
    <div className="flex flex-wrap gap-2 mt-1.5" role="group" aria-label={RQ('Какие блины есть в зале', 'Plates your gym has')}>
      {P.all.map(p => <button key={p} aria-pressed={own.includes(p)} onClick={() => flip(p)} className={chip(own.includes(p))} style={tapStyle}>{fmtN(p)}</button>)}
    </div>
  </>);
}
/* Кнопка и панель в карточке упражнения */
function PlatesPill({ open, onToggle }) {
  return <button data-plates="1" onClick={onToggle} aria-expanded={open} className="h-7 flex items-center gap-1 text-[13px] font-semibold px-2.5 rounded-full t-sec" style={{ ...tapStyle, background: open ? 'var(--accent-soft)' : 'var(--bg-control)', color: open ? 'var(--accent)' : undefined }}><Icon n="dumbbell" size={13} />{RQ('Блины', 'Plates')}</button>;
}
function PlatesPanel({ st, setSt, k, c, open, onClose }) {
  useBack(onClose, open);
  return <Reveal open={open}><div className="mt-3 p-3 rounded-[var(--radius-control)] bg-[var(--bg-control)]" onClick={ev => tapClose(ev, onClose)}><PlatesBody st={st} setSt={setSt} k={k} c={c} /></div></Reveal>;
}
/* Строка под весом в пошаговой тренировке и режиме одного упражнения: раскладка подхода i, по нажатию — та же панель */
function PlatesLine({ st, setSt, e, c, i }) {
  const [open, setOpen] = useState(false), k = barKey(e, c), s = c.sets[i];
  if (!k || !s) return null;
  const w = setW(c, s, i), bar = barOf(st, k);
  return (
    <div className="mt-2">
      <button data-plates="1" onClick={() => setOpen(o => !o)} aria-expanded={open} className="num mx-auto min-h-10 px-3 text-[14px] font-semibold flex items-center gap-1" style={{ ...tapStyle, color: 'var(--accent)' }}>{w > 0 ? platesTxt(w, bar, platesFor(w, bar, platesOwn(st))) : RQ('Блины', 'Plates')}<span className="flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={15} /></span></button>
      <PlatesPanel st={st} setSt={setSt} k={k} c={c} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
