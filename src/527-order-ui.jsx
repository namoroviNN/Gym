/* ---------- Объяснение порядка упражнений и разбор программы: каталог, редактор, конструктор ---------- */
/* Прошлое значение до последней правки. key — подпись: пока она та же, правки не было */
function useLastEdit(key, val) {
  const cur = useRef({ key, val }), was = useRef(null);
  if (cur.current.key !== key) { was.current = cur.current.val; cur.current = { key, val }; } else cur.current.val = val;
  return was.current;
}
const SignList = ({ items, plus }) => <ul className="space-y-2">{items.map((t, i) => <li key={i} className="flex items-start gap-2.5 text-[14px] leading-snug"><span className="mt-0.5 shrink-0" style={{ color: plus ? 'var(--accent)' : 'var(--text-muted)' }}><Icon n={plus ? 'check' : 'minus'} size={15} /></span><span className="min-w-0 break-words">{t}</span></li>)}</ul>;
const DiffLines = ({ label, items }) => items.length ? <div><span className="font-semibold">{label}</span> {items.join(' ')}</div> : null;
function FoldBox({ title, sub, open, onToggle, plain, children, extra }) {
  return (
    <section className={plain ? 'rounded-[var(--radius-control)]' : cardCls} style={plain ? { border: '1px solid var(--border-subtle)' } : undefined} onClick={ev => { if (open) tapClose(ev, onToggle); }}>
      <button onClick={onToggle} aria-expanded={open} className={(plain ? 'p-3' : 'p-4') + ' w-full flex items-center gap-3 text-start'} style={tapStyle}>
        <span className="min-w-0 flex-1"><span className={'block font-semibold ' + (plain ? 'text-[15px]' : 'text-[17px]')}>{title}</span>{sub && <span className="block text-[13px] t-sec leading-snug mt-0.5">{sub}</span>}</span>
        <span className="shrink-0 flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span>
      </button>
      {extra}
      <Reveal open={open}><div className={(plain ? 'px-3 pb-3' : 'px-4 pb-4') + ' space-y-4'}>{children}</div></Reveal>
    </section>
  );
}
/* Почему упражнения стоят в таком порядке. live — показывать, что изменила последняя правка */
function OrderBox({ exs, live }) {
  const [open, setOpen] = useState(false);
  const was = useLastEdit(exs.map(e => e.id).join('|'), exs);
  const r = orderReview(exs), d = live && was && was.length ? orderDiff(was, exs) : null;
  if (!r) return null;
  const H = ({ children }) => <h4 className="text-[14px] font-semibold mb-2">{children}</h4>;
  return (
    <FoldBox plain title={RQ('Почему такой порядок', 'Why this order')} sub={r.title} open={open} onToggle={() => setOpen(o => !o)}
      extra={d && <div data-odiff="1" className="enter mx-3 mb-3 rounded-[var(--radius-control)] p-3 text-[14px] leading-snug space-y-1.5" role="status" style={{ background: 'var(--accent-soft)' }}>
        <div className="font-semibold" style={{ color: 'var(--accent)' }}>{RQ('Что изменилось', 'What changed')}</div>
        {d.text.map((t, i) => <div key={i}>{t}</div>)}
        <DiffLines label={RQ('Стало лучше, ушёл минус:', 'Better, this drawback is gone:')} items={d.better} />
        <DiffLines label={RQ('Новый минус:', 'New drawback:')} items={d.worse} />
      </div>}>
      <ol className="space-y-3">{r.rows.map((x, i) => (
        <li key={i} className="flex items-start gap-2.5 text-[14px]">
          <span className="num shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[13px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i + 1}</span>
          <span className="min-w-0 leading-snug break-words"><span className="font-semibold">{x.name}</span><span className="block t-sec mt-0.5">{x.t}</span></span>
        </li>))}</ol>
      {r.pros.length > 0 && <div><H>{RQ('Плюсы порядка', 'Upsides of this order')}</H><SignList plus items={r.pros.map(x => x.t)} /></div>}
      {r.cons.length > 0 && <div><H>{RQ('Минусы порядка', 'Downsides of this order')}</H><SignList items={r.cons.slice(0, 3).map(x => x.t)} /></div>}
      {r.alt && <div><H>{RQ('Если поменять', 'If you change it')}</H><p className="text-[14px] leading-snug">{r.alt}</p></div>}
      {r.n > 1 && <p className="text-[13px] t-mut leading-snug">{RQ('По обзору 11 исследований (Nunes, 2021), сила растёт лучше в упражнениях, которые стоят первыми. Для роста мышц заметной разницы не нашли.', 'A review of 11 studies (Nunes, 2021) found bigger strength gains in the exercises done first. For muscle growth it found no clear difference.')}</p>}
    </FoldBox>
  );
}
/* Оценка всей программы прямо в редакторе: четыре шкалы, плюсы и минусы. Разницу после правки показывает карточка EditVerdict */
function ProgBox({ prog, st, setSt, mx, main }) {
  const [open, setOpen] = useState(false);
  const total = prog.reduce((t, x) => t + x.exercises.length, 0);
  if (!total) return null;
  const a = analyzeMain(prog, st, mx, main);
  return (
    <FoldBox title={RQ('Оценка программы', 'Program rating')} sub={RQ('Объём, баланс, порядок и восстановление', 'Volume, balance, order and recovery')} open={open} onToggle={() => setOpen(o => !o)}>
      <ScaleList prog={prog} st={st} />
      {main && <p className="text-[13px] t-sec leading-snug">{RQ('Подтягивания дома в расчёт не входят: с ними на спину и бицепс работы больше.', 'Pull-ups at home aren\'t counted: with them, back and biceps get more work.')}</p>}
      <AimPick st={st} setSt={setSt} />
      <div><h3 className="text-[14px] font-semibold mb-2">{RQ('Плюсы', 'Pros')}</h3><SignList plus items={a.pros} /></div>
      {a.cons.length > 0 && <div><h3 className="text-[14px] font-semibold mb-2">{RQ('Минусы', 'Cons')}</h3><SignList items={a.cons} /></div>}
      <p className="text-[13px] t-mut leading-snug">{RQ('Подходы, где мышца помогает, считаются за половину. 5, 10 и 20 подходов в неделю — ориентиры из обзоров исследований, а не строгие границы.', 'Sets where a muscle only assists count as half. 5, 10 and 20 sets a week are guides from research reviews, not strict limits.')}</p>
    </FoldBox>
  );
}
