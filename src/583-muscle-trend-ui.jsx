/* График в карточке мышцы: подходы по неделям. Нажатие на столбик показывает его неделю и число */
const TREND_WEEKS = 8;
function MuscleTrend({ T, all, exName, id, st }) {
  const mon = mondayOf(T);
  const weeks = useMemo(() => muscleWeeks(all, x => mapWeights(baseId(x), exName(baseId(x))), id, mon, TREND_WEEKS), [all, id, mon, st.program, st.programs]);
  const [pick, setPick] = useState(TREND_WEEKS - 1), [foc, setFoc] = useState(null); /* рамка фокуса только при обходе с клавиатуры, как на фигуре */
  if (!weeks || !weeks.some(w => w.v > 0)) return null;
  const goal = !NO_GOAL.includes(id) && !CHEST_PARTS.includes(id), top = Math.max(goal ? LOAD_GOAL * 1.2 : 4, ...weeks.map(w => w.v)), H = 88, base = 100, gw = 320 / TREND_WEEKS, bw = 22;
  const y = v => base - v / top * H, on = weeks[pick], last = TREND_WEEKS - 1;
  const bar = (x, v) => { const t = y(v), r = Math.min(4, base - t); return `M${x} ${base}V${t + r}Q${x} ${t} ${x + r} ${t}H${x + bw - r}Q${x + bw} ${t} ${x + bw} ${t + r}V${base}Z`; };
  const name = i => i === last ? RQ('Эта неделя', 'This week') : fmtDM(weeks[i].mon) + ' – ' + fmtDM(addDays(weeks[i].mon, 6));
  return (
    <div data-trend="" className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
      <h3 className="text-[15px] font-semibold">{RQ('Подходы по неделям', 'Sets by week')}</h3>
      <div className="num text-[13px] t-sec" aria-live="polite">{name(pick)}: <span className="t-pri font-semibold">{i18t("{{n}} sets", { n: fmtN(on.v) })}</span></div>
      <svg viewBox="0 0 320 120" className="block w-full mt-1" role="group" aria-label={RQ('Подходы по неделям', 'Sets by week')}>
        {goal && <><line x1="0" x2="300" y1={y(LOAD_GOAL)} y2={y(LOAD_GOAL)} strokeWidth="1" strokeDasharray="3 4" style={{ stroke: 'var(--text-muted)' }} /><text x="320" y={y(LOAD_GOAL) + 4} textAnchor="end" fontSize="12" style={{ fill: 'var(--text-secondary)' }}>{LOAD_GOAL}</text></>}
        <line x1="0" x2="320" y1={base} y2={base} strokeWidth="1" style={{ stroke: 'var(--border-subtle)' }} />
        {weeks.map((w, i) => (
          <g key={w.mon} data-week={i} role="button" tabIndex={0} aria-pressed={i === pick} aria-label={name(i) + ': ' + i18t("{{n}} sets", { n: fmtN(w.v) })} onClick={() => setPick(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPick(i); } }} onKeyUp={e => { if (e.key === 'Tab') setFoc(i); }} onBlur={() => setFoc(null)} style={{ cursor: 'pointer', transform: 'none', outline: 'none' }}>
            <rect x={gw * i} y="0" width={gw} height="120" rx="6" fill="transparent" strokeWidth="1.5" style={{ stroke: foc === i ? 'var(--text-primary)' : 'none' }} />
            {w.v > 0 && <path d={bar(gw * i + 4, w.v)} style={{ fill: i === pick ? 'var(--accent)' : 'var(--accent-mid)', transition: 'fill var(--dur) var(--ease)' }} />}
          </g>
        ))}
        <text x="4" y="116" fontSize="12" style={{ fill: 'var(--text-secondary)', pointerEvents: 'none' }}>{fmtDM(weeks[0].mon)}</text>
        <text x={gw * last + 4 + bw} y="116" textAnchor="end" fontSize="12" style={{ fill: 'var(--text-secondary)', pointerEvents: 'none' }}>{RQ('сейчас', 'now')}</text>
      </svg>
    </div>
  );
}
