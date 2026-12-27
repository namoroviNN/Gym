/* ---------- Тренажёр занят: сделать позже или взять похожее только сегодня ----------
   st.dayOrder['цикл|неделя|день'] — порядок на сегодня. Программа остаётся прежней */
const todayOrder = st => { const o = st.dayOrder && st.dayOrder[lightKey(st)]; return Array.isArray(o) && o.length ? o : null; };
const byToday = (st, exs) => {
  const o = todayOrder(st); if (!o) return exs;
  const ix = e => { const i = [e, ...prevOf(e)].map(x => o.indexOf(x.id)).filter(k => k >= 0); return i.length ? Math.min(...i) : 999; };
  const out = exs.map((e, i) => [e, ix(e), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  return out.every((e, i) => e === exs[i]) ? exs : out;
};
const setToday = (p, ids) => { const old = Object.entries(p.dayOrder && typeof p.dayOrder === 'object' ? p.dayOrder : {}).slice(-40); return { ...p, dayOrder: { ...Object.fromEntries(old), [lightKey(p)]: ids } }; };
/* Переставить упражнение (или весь его суперсет) сразу за следующим незаконченным */
const laterPlan = (exs, id, openOf) => {
  const block = x => ssRunOf(exs, x) || [exs.find(e => e.id === x)], me = block(id), ids = me.map(e => e.id);
  const at = Math.max(...ids.map(x => exs.findIndex(e => e.id === x))), rest = [...exs.slice(at + 1), ...exs.slice(0, at + 1)].filter(e => !ids.includes(e.id));
  const next = rest.find(e => openOf(e.id)); if (!next) return null;
  const nb = block(next.id).map(e => e.id), out = exs.map(e => e.id).filter(x => !ids.includes(x) && !nb.includes(x));
  const head = exs.slice(0, Math.min(...ids.map(x => exs.findIndex(e => e.id === x)))).map(e => e.id).filter(x => !nb.includes(x));
  const tail = out.filter(x => !head.includes(x));
  return { next, order: [...head, ...nb, ...ids, ...tail] };
};
/* Трудные для неподготовленного человека: сами не предлагаем, в библиотеке они есть */
const HARD_RE = /nordic|sissy|swing|pistol|dragon|muscle-up|handstand|one-arm-p|single-leg-romanian|copenhagen|power-clean|pike|zercher|toes-to-bar|box-jump|snatch|get-up|windmill|l-sit|overhead-squat|cossack|z-press|kettlebell-clean/;
/* Похожие: те же мышцы, желательно на другом оборудовании; свои сохранённые замены — первыми */
const busyAlts = (e, exs, n = 2) => {
  const w = exWeights(e.id, e.name); if (!w) return [];
  const cur = libFor(e), ks = Object.keys(MUSCLES), len = v => Math.sqrt(ks.reduce((t, k) => t + (v[k] || 0) ** 2, 0)), busy = new Set(exs.map(x => { const l = libFor(x); return l ? l.id : ''; }));
  const own = normSubs(e.subs).slice(0, n).map(s => ({ name: s.name, w: s.mus || subMusFor(e, s.name), mine: true })), seen = new Set(own.map(s => s.name.toLowerCase()));
  const top = Object.keys(w).sort((a, b) => w[b] - w[a])[0];
  const lib = LIB.filter(l => l.w && l !== cur && !busy.has(l.id) && !HARD_RE.test(l.id) && (l.w[top] || 0) >= 60 && !seen.has(i18t(l.name).toLowerCase()))
    .map(l => ({ l, s: ks.reduce((t, k) => t + (l.w[k] || 0) * (w[k] || 0), 0) / (len(l.w) * len(w) || 1) - (cur && l.eq === cur.eq ? 0.12 : 0) - (l.eq === 'body' ? 0.06 : 0) - (HEAVY_RE.test(l.id) && !(cur && HEAVY_RE.test(cur.id)) ? 0.25 : 0) }))
    .sort((a, b) => b.s - a.s);
  const out = []; lib.forEach(x => { if (out.length < n && !out.some(y => y.eq === x.l.eq)) out.push({ name: i18t(x.l.name), w: x.l.w, eq: x.l.eq }); });
  lib.forEach(x => { if (out.length < n && !out.some(y => y.name === i18t(x.l.name))) out.push({ name: i18t(x.l.name), w: x.l.w, eq: x.l.eq }); });
  return [...own, ...out].slice(0, n);
};
/* Замена на сегодня: набранные заранее веса несделанных подходов убираем, у другого упражнения они свои */
const subToday = (p, id, name, mus) => { const k = lk(p.cycle, p.week, id), cur = p.logs[k] || {}; return { ...p, logs: { ...p.logs, [k]: { ...cur, sets: getSets(p.logs, p.cycle, p.week, id).map(x => (x.done || x.was ? x : { ...x, w: '', r: '' })), sub: { name, mus: mus || null } } } }; };
const BusyPill = ({ open, onToggle }) => <button data-busy="1" onClick={onToggle} aria-expanded={open} className="tap h-10 flex items-center gap-1 text-[13px] font-semibold px-2.5 rounded-full t-sec" style={{ ...tapStyle, background: open ? 'var(--accent-soft)' : 'var(--bg-control)', color: open ? 'var(--accent)' : undefined }}><Icon n="hourglass" size={13} />{RQ('Занято', 'In use')}</button>;
function BusyPanel({ e, exs, open, next, onLater, onSub }) {
  const [lib, setLib] = useState(false), alts = useMemo(() => (open ? busyAlts(e, exs) : []), [open, e, exs]);
  const row = 'w-full py-2.5 flex items-center gap-3 text-start min-h-12';
  const item = (k, icon, t, s, go) => <button key={k} data-bz={k} onClick={go} className={row} style={tapStyle}><span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n={icon} size={17} /></span><span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold leading-snug break-words">{t}</span>{s && <span className="block text-[13px] t-sec leading-snug break-words">{s}</span>}</span></button>;
  return (<>
    <Reveal open={open}><div className="mt-3 px-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] divide-y divide-[color:var(--border-subtle)]" onClick={ev => ev.stopPropagation()}>
      {next && item('later', 'arrowd', RQ('Сделать позже', 'Do it later'), RQ('Сейчас: ', 'Now: ') + next, onLater)}
      {alts.map((a, i) => item('alt' + i, 'swap', a.name, [a.mine ? RQ('Ваша замена', 'Your swap') : a.eq ? i18t(EQ_KEYS[a.eq]) : '', RQ('только сегодня', 'today only')].filter(Boolean).join(' · '), () => onSub(a.name, a.w)))}
      {item('lib', 'list', RQ('Выбрать другое', 'Choose another'), '', () => setLib(true))}
    </div></Reveal>
    {lib && <LibPanel pick={e} onClose={() => setLib(false)} onAdd={l => { setLib(false); onSub(i18t(l.name), l.w); }} onAddOwn={nm => { setLib(false); onSub(nm, subMusFor(e, nm)); }} has={l => exs.filter(x => libFor(x) === l).length} />}
  </>);
}

