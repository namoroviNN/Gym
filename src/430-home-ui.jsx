/* «Мои»: компактная настройка домашних упражнений (живёт в библиотеке) */
function HomeListEditor({ h, setH }) {
  const updItem = (id, patch) => setH(x => ({ ...x, items: x.items.map(i => i.id === id ? { ...i, ...patch } : i) }));
  const delItem = id => { undoable(RQ('Упражнение удалено', 'Exercise removed')); setH(x => ({ ...x, items: x.items.filter(i => i.id !== id) })); };
  const addItem = () => { const nid = 'h' + uid(); setH(x => x.items.length >= HOME_MAX ? x : ({ ...x, items: [...x.items, { id: nid, name: RQ('Новое упражнение', 'New exercise'), kind: 'reps', sets: 1, reps: 10, cap: 20 }] })); setOpenId(nid); };
  const step = (v, d, lo, hi) => Math.max(lo, Math.min(hi, v + d));
  const [openId, setOpenId] = useState(null);
  const commitL = order => { undoable(RQ('Порядок изменён', 'Order changed')); setH(x => ({ ...x, items: order.map(id => x.items.find(i => i.id === id)).filter(Boolean).concat(x.items.filter(i => !order.includes(i.id))) })); };
  const ds = useDragSort(h.items.map(i => i.id), commitL);
  const Stepper = ({ label, v, onD, lo, hi }) => (
    <div className="min-w-0">
      <div className="text-[12px] t-sec mb-1 truncate">{label}</div>
      <div className="flex items-center justify-between rounded-full bg-[var(--bg-card)] p-0.5">
        <button aria-label={label + ' −'} disabled={v <= lo} onClick={() => onD(-1)} className="w-8 h-8 rounded-full flex items-center justify-center t-sec text-[17px]" style={{ ...tapStyle, opacity: v <= lo ? 0.3 : 1 }}>−</button>
        <span className="num text-[15px] font-semibold">{v}</span>
        <button aria-label={label + ' +'} disabled={v >= hi} onClick={() => onD(1)} className="w-8 h-8 rounded-full flex items-center justify-center t-sec text-[17px]" style={{ ...tapStyle, opacity: v >= hi ? 0.3 : 1 }}>+</button>
      </div>
    </div>
  );
  return (
        <div className="grid gap-2" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
          {h.items.map(it => { const op = openId === it.id; return (
            <div key={it.id} ref={ds.itemRef(it.id)} className="min-w-0 rounded-[var(--radius-control)]" style={{ background: 'var(--bg-control)', ...ds.itemStyle(it.id) }}>
              <div className="flex items-center" {...(h.items.length > 1 && !op ? ds.press(it.id) : {})} style={ds.pressStyle}>
                <button aria-expanded={op} onClick={() => setOpenId(op ? null : it.id)} className="flex-1 min-w-0 min-h-11 px-3 py-1.5 flex items-center gap-2 text-start" style={tapStyle}>
                  <span className="min-w-0 flex-1 leading-snug break-words text-[14px] font-semibold">{it.name || RQ('Без названия', 'Untitled')}</span>
                  <span className="shrink-0 num text-[13px] t-sec">{homeTarget(it)}</span>
                  <span className="shrink-0 flex t-mut" style={{ transform: op ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
                </button>
              </div>
              <Reveal open={op}>
                <div className="px-3 pb-3 grid gap-2" style={{ gridTemplateColumns: 'minmax(0,1fr)' }} onClick={ev => tapClose(ev, () => setOpenId(null))}>
                  {h.items.length > 1 && <div className="rounded-[var(--radius-control)] bg-[var(--bg-card)] overflow-hidden"><MoveBtns size="sm" ids={h.items.map(x => x.id)} id={it.id} onMove={dir => { const o = swapOrder(h.items.map(x => x.id), it.id, dir); if (o) commitL(o); }} /></div>}
                  <div className="flex items-center gap-2">
                    <input enterKeyHint="done" aria-label={RQ('Название', 'Name')} maxLength={50} value={it.name} onChange={e => updItem(it.id, { name: e.target.value })} className="flex-1 min-w-0 h-9 px-3 rounded-[var(--radius-control)] bg-[var(--bg-card)] border border-transparent focus:border-[color:var(--border-accent)] outline-none" />
                    <button aria-label={RQ('Убрать', 'Remove') + ': ' + it.name} onClick={() => { setOpenId(null); delItem(it.id); }} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ ...tapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="trash" size={15} /></button>
                  </div>
                  <div className="seg p-0.5 flex gap-0.5" role="radiogroup" aria-label={RQ('Тип', 'Type')}>
                    {[['reps', RQ('Повторы', 'Reps')], ['sec', RQ('Секунды', 'Seconds')], ['min', RQ('Минуты', 'Minutes')]].map(([k, l]) => <button key={k} role="radio" aria-checked={it.kind === k} onClick={() => it.kind !== k && updItem(it.id, k === 'min' ? { kind: 'min', min: it.min || 10, cap: Math.max(it.kind === 'min' ? it.cap || 20 : 20, it.min || 10) } : k === 'sec' ? { kind: 'sec', sec: it.sec || 30, cap: Math.max(it.kind === 'sec' ? it.cap || 90 : 90, it.sec || 30) } : { kind: 'reps', sets: it.sets || 1, reps: it.reps || 8, cap: it.kind === 'reps' ? it.cap : 15 })} className={'flex-1 h-8 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (it.kind === k ? 'seg-on' : 'seg-off')}>{l}</button>)}
                  </div>
                  {it.kind === 'sec' && <div className="grid grid-cols-2 gap-2"><Stepper label={RQ('Секунд', 'Seconds')} v={it.sec} lo={5} hi={600} onD={d => updItem(it.id, { sec: step(it.sec, d * 5, 5, 600) })} /><Stepper label={RQ('Потолок, с', 'Ceiling, s')} v={it.cap || 90} lo={it.sec} hi={900} onD={d => updItem(it.id, { cap: step(it.cap || 90, d * 5, it.sec, 900) })} /></div>}
                  {it.kind === 'sec' ? null : it.kind === 'min'
                    ? <div className="grid grid-cols-2 gap-2"><Stepper label={RQ('Минут', 'Minutes')} v={it.min} lo={1} hi={60} onD={d => updItem(it.id, { min: step(it.min, d, 1, 60) })} /><Stepper label={RQ('Потолок, мин', 'Ceiling, min')} v={it.cap || 20} lo={it.min} hi={90} onD={d => updItem(it.id, { cap: step(it.cap || 20, d, it.min, 90) })} /></div>
                    : <div className="grid grid-cols-3 gap-2"><Stepper label={RQ('Подходы', 'Sets')} v={it.sets} lo={1} hi={8} onD={d => updItem(it.id, { sets: step(it.sets, d, 1, 8) })} /><Stepper label={RQ('Повторы', 'Reps')} v={it.reps} lo={1} hi={50} onD={d => updItem(it.id, { reps: step(it.reps, d, 1, 50) })} /><Stepper label={RQ('Потолок', 'Ceiling')} v={it.cap || 12} lo={it.reps} hi={60} onD={d => updItem(it.id, { cap: step(it.cap || 12, d, it.reps, 60) })} /></div>}
                </div>
              </Reveal>
            </div>
          ); })}
          {h.items.length < HOME_MAX && <button onClick={addItem} className="w-full h-11 rounded-[var(--radius-control)] border border-dashed border-[color:var(--border-subtle)] text-[14px] font-semibold t-pri flex items-center justify-center gap-2"><Icon n="plus" size={16} />{RQ('Своё упражнение', 'Your own exercise')}</button>}
          <p className="text-[13px] t-mut">{RQ('Удерживайте упражнение, чтобы поменять порядок. Нажмите на упражнение, чтобы изменить его. Когда повторения доходят до потолка, добавляется подход, а повторений становится меньше.', 'Press and hold an exercise to reorder. Tap an exercise to change it. When reps reach the ceiling, a set is added and the reps go down.')}</p>
        </div>
  );
}

/* Готовый набор: что внутри, добавить к своему списку или заменить им весь список */
function HomeSetCard({ set, left, full, hasOwn, onAdd, onSwap }) {
  const xs = set.ids.map(id => HOME_LIB.find(x => x.id === id)).filter(Boolean);
  const btn = 'flex-1 min-w-0 min-h-11 px-3 py-1.5 rounded-[var(--radius-control)] text-[14px] font-semibold leading-tight';
  return (
    <div data-set={set.id} className="rounded-[var(--radius-control)] p-3.5" style={{ background: 'var(--bg-control)', boxShadow: set.author ? 'inset 0 0 0 1.5px var(--border-accent)' : 'none' }}>
      <div className="flex items-baseline justify-between gap-2"><span className="flex items-center gap-2 flex-wrap min-w-0"><span className="text-[16px] font-semibold">{set.name}</span>{set.author && <AuthorBadge />}</span><span className="num text-[13px] t-sec shrink-0">{tpl(RQ('{n} упр.', '{n} ex.'), { n: xs.length })}</span></div>
      <p className="text-[14px] t-sec mt-0.5 leading-snug">{set.d}</p>
      <ul className="mt-2 divide-y divide-[color:var(--border-subtle)]">{xs.map(x => { const has = !left.includes(x); return (
        <li key={x.id} className="flex items-center gap-2 py-1.5 text-[14px]"><span className="min-w-0 flex-1 leading-snug break-words">{x.name}{has && <span className="sr-only">{RQ(', уже в списке', ', already in the list')}</span>}</span>{has && hasOwn && <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="check" size={14} sw={2.6} /></span>}<span className="num t-sec shrink-0">{homeTarget(setItemFrom(set, x))}</span></li>
      ); })}</ul>
      <div className="mt-3 flex gap-2">
        {left.length > 0 ? <button onClick={onAdd} disabled={full} className={btn} style={{ ...btnPri, opacity: full ? 0.4 : 1 }}>{!hasOwn ? RQ('Выбрать набор', 'Use this set') : left.length === xs.length ? RQ('Добавить к моим', 'Add to mine') : tpl(RQ('Добавить ещё {n}', 'Add {n} more'), { n: left.length })}</button>
          : <div className={btn + ' flex items-center'} style={{ color: 'var(--accent)' }}>{RQ('Всё уже в списке', 'All already in your list')}</div>}
        {hasOwn && <button onClick={onSwap} className={btn + ' t-pri'} style={{ ...tapStyle, background: 'var(--bg-card)' }}>{RQ('Заменить мой список', 'Replace my list')}</button>}
      </div>
    </div>
  );
}
function HomeLibSheet({ h, setH, start, onAdd, onRemove, onClose }) {
  useDialogFocus(onClose);
  const items = h.items;
  const [view, setView] = useState(start || (items.length ? 'cat' : 'sets'));
  const [q, setQ] = useState('');
  const [g, setG] = useState(items.length ? 'bar' : 'tips');
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const ql = q.trim().toLowerCase();
  const list = g === 'tips' && !ql ? [] : HOME_LIB.filter(x => ql ? (x.name.toLowerCase().includes(ql) || i18t(x.lib || '').toLowerCase().includes(ql)) : inHomeGroup(x, g)).sort((a, b) => ql ? 0 : (b.g === g) - (a.g === g));
  const setLeft = set => HOME_LIB.filter(x => set.ids.includes(x.id) && !items.find(it => it.src === x.id || it.name === x.name));
  const addSet = set => setH(y => {
    let its = y.items.slice();
    const has = id => { const x = HOME_LIB.find(z => z.id === id); return x ? its.findIndex(it => it.src === x.id || it.name === x.name) : -1; };
    setLeft(set).forEach(x => {
      if (its.length >= HOME_MAX) return;
      /* ставим упражнение сразу после предыдущего упражнения набора, которое уже есть в списке */
      const k = set.ids.indexOf(x.id); let at = -1;
      for (let i = k - 1; i >= 0 && at < 0; i--) at = has(set.ids[i]);
      const pos = at >= 0 ? at + 1 : (set.ids.slice(k + 1).some(id => has(id) >= 0) ? Math.min(...set.ids.slice(k + 1).map(has).filter(v => v >= 0)) : its.length);
      its.splice(pos, 0, setItemFrom(set, x));
    });
    return { ...y, items: its };
  });
  const inList = x => items.find(it => it.src === x.id || it.name === x.name);
  const full = items.length >= HOME_MAX;
  const cnt = id => id === 'tips' ? '' : HOME_LIB.filter(x => inHomeGroup(x, id)).length;
  return ReactDOM.createPortal(
    <div className="veil fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,.55)' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={RQ('Домашние упражнения', 'Home exercises')} className="enter w-full max-w-md flex flex-col" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card) var(--radius-card) 0 0', maxHeight: '92vh', padding: '10px 16px calc(16px + env(safe-area-inset-bottom, 0px))' }} onClick={e => e.stopPropagation()}>
        <div className="shrink-0 mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: 'var(--border-subtle)' }} aria-hidden="true" />
        <div className="shrink-0 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[20px] font-semibold leading-tight" style={{ letterSpacing: '-0.01em' }}>{RQ('Домашние упражнения', 'Home exercises')}</h2>
            <div className="text-[13px] t-sec mt-0.5">{RQ('Турник, гантели, коврик — и никакого зала', 'A bar, dumbbells, a mat — no gym needed')}</div>
          </div>
          <button aria-label={i18t("Close")} onClick={onClose} className="shrink-0 h-9 w-9 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center" style={tapStyle}><Icon n="x" size={18} /></button>
        </div>
        <div className="shrink-0 seg p-1 flex gap-1 mt-3" role="radiogroup" aria-label={RQ('Раздел', 'Section')}>
          {[['sets', RQ('Наборы', 'Ready sets')], ['cat', RQ('Каталог', 'Catalog')], ['mine', tpl(RQ('Мои · {n}', 'Mine · {n}'), { n: items.length })]].map(([k, l]) => <button key={k} role="radio" aria-checked={view === k} onClick={() => setView(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (view === k ? 'seg-on' : 'seg-off')}>{l}</button>)}
        </div>
        {view === 'sets' && (
          <div key="sets" className="page overflow-y-auto flex-1 pt-3 -mx-1 px-1" style={{ minHeight: 0 }}>
            <p className="text-[14px] t-sec leading-snug mb-3">{RQ('Готовые списки на каждый день. Любой можно потом поменять под себя.', 'Ready lists for every day. You can adjust any of them later.')}</p>
            <div className="grid gap-3">{[...HOME_SETS].sort((a, b) => !!b.author - !!a.author).map(set => <HomeSetCard key={set.id} set={set} left={setLeft(set)} full={full} hasOwn={items.length > 0}
              onAdd={() => { undoable(tpl(RQ('Набор «{n}» добавлен', 'Set “{n}” added'), { n: set.name })); addSet(set); }}
              onSwap={() => { undoable(tpl(RQ('Теперь ваш список: «{n}»', 'Your list is now “{n}”'), { n: set.name })); setH(y => ({ ...y, items: set.ids.map(id => HOME_LIB.find(x => x.id === id)).filter(Boolean).map(x => y.items.find(it => it.src === x.id || it.name === x.name) || setItemFrom(set, x)) })); }} />)}</div>
          </div>
        )}
        {view === 'mine' && (
          <div key="mine" className="page overflow-y-auto flex-1 pt-3 -mx-1 px-1" style={{ minHeight: 0 }}>
            {items.length === 0 && <div className="py-6 text-center text-[14px] t-sec">{RQ('Список пуст. Добавьте упражнения из каталога.', 'The list is empty. Add exercises from the catalog.')}</div>}
            <HomeListEditor h={h} setH={setH} />
          </div>
        )}
        {view === 'cat' && <>
        <div className="shrink-0 relative mt-3">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 t-mut flex" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></span>
          <input id="hlib-search" type="search" enterKeyHint="search" autoCorrect="off" value={q} onChange={e => setQ(e.target.value)} placeholder={RQ('Найти упражнение', 'Find an exercise')} aria-label={RQ('Найти упражнение', 'Find an exercise')} autoComplete="off" spellCheck={false} className="h-11 w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] ps-9 pe-3 border border-transparent focus:border-[color:var(--border-accent)] outline-none" />
        </div>
        <div className="shrink-0 flex gap-1.5 overflow-x-auto mt-2.5 py-1 -mx-4 px-4" style={{ scrollbarWidth: 'none' }} onClick={rowTap} role="tablist" aria-label={RQ('Категории', 'Categories')}>
          {HOME_GROUPS.map(x => { const on = !ql && g === x.id; return (
            <button key={x.id} role="tab" aria-selected={on} onClick={() => { setG(x.id); setQ(''); }} className="shrink-0 h-9 ps-2.5 pe-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap border" style={{ ...tapStyle, background: on ? 'var(--accent-soft)' : 'var(--bg-control)', color: on ? 'var(--accent)' : 'var(--text-secondary)', borderColor: on ? 'var(--border-accent)' : 'transparent', transition: 'background var(--dur) var(--ease), color var(--dur) var(--ease), border-color var(--dur) var(--ease), transform var(--t-press) var(--ease)' }}>
              <Icon n={x.icon} size={14} />{x.name}<span className="num text-[12px] opacity-70">{cnt(x.id)}</span>
            </button>
          ); })}
        </div>
        <div className="overflow-y-auto flex-1 pt-2.5 -mx-1 px-1" style={{ minHeight: 0 }}>
          {list.length === 0 && (ql || g !== 'tips') && <div className="py-10 text-center text-[14px] t-mut">{i18t("Nothing found")}</div>}
          {!ql && g === 'tips' && (
            <div key="tips" className="page grid gap-3">
              <div className="rounded-[var(--radius-control)] p-3.5" style={{ background: 'linear-gradient(135deg, var(--accent-soft), var(--bg-control))' }}>
                <div className="text-[16px] font-semibold">{RQ('Как собрать тренировку дома', 'How to build a home workout')}</div>
                <p className="text-[14px] t-sec mt-1 leading-snug">{RQ('Возьмите по одному упражнению на каждую часть тела — этого достаточно, чтобы тренировать всё тело за 10–15 минут в день.', 'Pick one exercise for each part of the body: that is enough to train the whole body in 10–15 minutes a day.')}</p>
                <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}>
                  {[['bar', RQ('Тяга', 'Pull'), RQ('спина, бицепс', 'back, biceps')], ['activity', RQ('Жим', 'Push'), RQ('грудь, плечи, трицепс', 'chest, shoulders, triceps')], ['footprints', RQ('Ноги', 'Legs'), RQ('бёдра, ягодицы', 'thighs, glutes')], ['flame', RQ('Кор', 'Core'), RQ('пресс, поясница', 'abs, lower back')]].map(([ic, t, d]) => (
                    <div key={t} className="rounded-[12px] p-2.5 flex items-start gap-2" style={{ background: 'var(--bg-card)' }}>
                      <span className="mt-0.5 flex shrink-0" style={{ color: 'var(--accent)' }}><Icon n={ic} size={15} /></span>
                      <span className="min-w-0"><span className="block text-[13px] font-semibold">{t}</span><span className="block text-[12px] t-sec leading-snug">{d}</span></span>
                    </div>
                  ))}
                </div>
                <p className="text-[14px] t-sec mt-2 leading-snug">{RQ('Плюс 5–10 минут растяжки — лучше вечером.', 'Plus 5–10 minutes of stretching, ideally in the evening.')}</p>
              </div>
              <div className="rounded-[var(--radius-control)] p-3.5" style={{ background: 'var(--bg-control)' }}>
                <div className="text-[15px] font-semibold mb-2">{RQ('Пять правил', 'Five rules')}</div>
                <ol className="grid gap-2 text-[13px] leading-snug">
                  {[RQ('Начните с 4–6 упражнений. Короткий список, который вы делаете каждый день, лучше длинного, который вы бросите.', 'Start with 4–6 exercises. A short list you do every day beats a long one you will drop.'),
                    RQ('Выбирайте вариант, где норма даётся с запасом 1–2 повторения. Слишком тяжело — возьмите лёгкую версию: от стола вместо отжиманий с пола, австралийские вместо подтягиваний.', 'Pick a version where the target leaves 1–2 reps in reserve. Too hard? Take the easier one: incline push-ups instead of floor ones, Australian pull-ups instead of pull-ups.'),
                    RQ('Порядок: сначала тяга и жим, потом ноги, в конце пресс и растяжка.', 'Order: pull and push first, then legs, core and stretching last.'),
                    RQ('Дошли до потолка повторений — переходите на вариант сложнее: с колен → обычные отжимания → пайк-отжимания.', 'Reached the rep ceiling? Move to a harder version: knee push-ups → regular push-ups → pike push-ups.'),
                    RQ('Боль в суставах — сигнал остановиться и сменить упражнение. Мышечная усталость — нормально.', 'Joint pain is a signal to stop and swap the exercise. Muscle fatigue is normal.')].map((t, k) => (
                    <li key={k} className="flex gap-2.5"><span className="num shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[12px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{k + 1}</span><span>{t}</span></li>
                  ))}
                </ol>
              </div>
              <button onClick={() => setView('sets')} className="w-full min-h-12 px-3.5 py-2.5 rounded-[var(--radius-control)] flex items-center gap-3 text-start text-[15px] font-semibold" style={btnSoft}><Icon n="star" size={17} /><span className="flex-1">{RQ('Посмотреть готовые наборы', 'See ready-made sets')}</span><Icon n="arrowr" size={16} /></button>
            </div>
          )}
          <div key={g + '|' + ql} className="page grid gap-2.5" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}>
            {list.map(x => { const it = inList(x); const pose = x.pose || POSE_OF[x.lib]; return (
              <div key={x.id} className="rounded-[var(--radius-control)] flex flex-col overflow-hidden" style={{ background: 'var(--bg-control)', boxShadow: it ? 'inset 0 0 0 1.5px var(--border-accent)' : 'none', transition: 'box-shadow var(--dur) var(--ease)' }}>
                <div className="relative flex items-center justify-center pt-2" style={{ background: 'linear-gradient(180deg, var(--accent-soft), transparent)' }} aria-hidden="true">
                  {pose ? <ExPose lib={{ name: x.lib, pose: x.pose, eq: x.eq }} size={96} /> : <div style={{ height: 96 }} />}
                  <span className="absolute top-2 right-2 num text-[12px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-card)', color: 'var(--accent)' }}>{homeLibTarget(x)}</span>
                </div>
                <div className="p-2.5 pt-1.5 flex flex-col flex-1">
                  <div className="text-[14px] font-semibold leading-snug" style={{ overflowWrap: 'anywhere' }}>{x.name}</div>
                  <p className="mt-1 text-[14px] leading-snug t-sec flex-1">{x.tip}</p>
                  <button onClick={() => (it ? onRemove(it) : !full && onAdd(x))} disabled={!it && full} aria-label={(it ? RQ('Убрать из списка', 'Remove from the list') : RQ('Добавить в список', 'Add to the list')) + ': ' + x.name} className="mt-2.5 h-9 w-full rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5" style={{ ...tapStyle, ...(it ? { background: 'var(--accent)', color: 'var(--on-accent, #fff)' } : { background: 'var(--bg-card)', color: 'var(--accent)' }), opacity: !it && full ? 0.4 : 1, transition: 'background var(--dur) var(--ease), color var(--dur) var(--ease), transform var(--t-press) var(--ease)' }}>
                    {it ? <><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className="pop"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>{RQ('В списке', 'In the list')}</> : <><Icon n="plus" size={14} />{RQ('Добавить', 'Add')}</>}
                  </button>
                </div>
              </div>
            ); })}
          </div>
        </div>
        </>}
        <div className="shrink-0 mt-3 flex items-center gap-3">
          <div className="num text-[13px] t-sec flex-1">{RQ('В списке', 'In the list')}: <span className="font-semibold t-pri">{items.length}</span>{full ? tpl(RQ(' · максимум {n}', ' · {n} max'), { n: HOME_MAX }) : ''}{items.length > HOME_LONG && <span className="block mt-0.5 leading-snug">{RQ('Всё сразу не обязательно: для серии хватит одного в день', 'No need to do them all: one a day keeps the streak')}</span>}</div>
          <button onClick={onClose} className="h-12 px-6 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{i18t("Done")}</button>
        </div>
      </div>
    </div>, document.body);
}

const CheckMark = ({ on }) => (
  <span className={'shrink-0 w-8 h-8 rounded-full flex items-center justify-center' + (on ? ' pop' : '')} style={{ background: on ? 'var(--accent)' : 'transparent', border: on ? '2px solid var(--accent)' : '2px solid var(--border-subtle)', transition: 'background var(--dur) var(--ease), border-color var(--dur) var(--ease)' }}>
    {on && <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="var(--on-accent, #fff)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </span>
);

function HomeCard({ st, setSt }) {
  const h = st.home || homeNew();
  const [day, setDay] = useState('today');
  useEffect(() => { setSt(p => { const cur = p.home || homeNew(); const nx = homeProgress(homeV2(homeV1(cur)), today()); return nx === p.home ? p : { ...p, home: nx }; }); }, []);
  const date = day === 'today' ? today() : addDays(today(), -1);
  const done = homeDone(h, date);
  const setH = fn => setSt(p => ({ ...p, home: fn(p.home || homeNew()) }));
  const toggle = id => setH(x => { const cur = homeDone(x, date); const nxt = cur.includes(id) ? cur.filter(i => i !== id) : [...cur, id]; return homeSetDay(x, date, nxt); });
  const all = () => setH(x => ({ ...x, log: { ...(x.log || {}), [date]: x.items.map(i => i.id) } }));
  const wk = mondayOf(today());
  const streak = homeStreak(h), hasStreak = h.items.length > 0 || streak > 0;
  const allDone = h.items.length > 0 && h.items.every(i => done.includes(i.id));
  useEffect(() => { setSt(p => { if (!p.home) return p; const nx = homeStamp(p.home); return nx === p.home ? p : { ...p, home: nx }; }); }, [h.items]);
  const [moreSets, setMoreSets] = useState(false);
  const [libOpen, setLibOpen] = useState(null); /* раздел, с которого открыть: sets, cat */
  const dsH = useDragSort(h.items.map(i => i.id), order => { undoable(RQ('Порядок изменён', 'Order changed')); setH(x => ({ ...x, items: order.map(id => x.items.find(i => i.id === id)).filter(Boolean).concat(x.items.filter(i => !order.includes(i.id))) })); });
  const addFromLib = x => setH(y => y.items.length >= HOME_MAX ? y : ({ ...y, items: [...y.items, homeItemFrom(x)] }));
  const removeFromLib = it => setH(y => ({ ...y, items: y.items.filter(i => i.id !== it.id) }));
  return (
    <section className={cardCls + " p-4"} aria-label={RQ('Домашний минимум', 'Home minimum')}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0"><span style={{ color: ACCENT }} className="flex"><Icon n="bar" size={20} /></span><h2 className="text-[17px] font-semibold leading-tight">{RQ('Домашний минимум', 'Home minimum')}</h2></div>
        {hasStreak && <StreakMark h={h} n={streak} />}
      </div>
      {hasStreak && <p className="mt-0.5 ps-7 text-[14px] leading-snug t-sec">{streakNote(h, streak)}</p>}
      {h.items.length === 0 ? (
        <div className="mt-3">
          <p className="text-[14px] t-sec leading-snug">{RQ('Короткая зарядка на каждый день. Начните с готового набора, поменять его можно потом.', 'A short daily routine. Start with a ready-made set, you can change it later.')}</p>
          <div className="mt-3 grid gap-2" role="group" aria-label={RQ('Готовые наборы', 'Ready-made sets')} style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
            {[...HOME_SETS].sort((a, b) => !!b.author - !!a.author || (b.id === 'novice') - (a.id === 'novice')).slice(0, moreSets ? undefined : 2).map(set => { const xs = set.ids.map(id => HOME_LIB.find(x => x.id === id)).filter(Boolean); return (
              <button key={set.id} onClick={() => { setH(y => ({ ...y, items: xs.slice(0, HOME_MAX).map(x => setItemFrom(set, x)) })); notify(tpl(RQ('Набор «{n}» добавлен', 'Set “{n}” added'), { n: set.name })); }} className="w-full px-3 py-2.5 rounded-[var(--radius-control)] flex items-center gap-3 text-start" style={{ ...tapStyle, background: 'var(--bg-control)', boxShadow: set.author ? 'inset 0 0 0 1.5px var(--border-accent)' : 'none' }}>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 flex-wrap"><span className="text-[15px] font-semibold">{set.name}</span>{set.author && <AuthorBadge />}</span>
                  <span className="block text-[13px] t-sec leading-snug mt-0.5 truncate">{i18p("plural.exercises", xs.length) + ': ' + xs.map(x => x.name).join(', ')}</span>
                </span>
                <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="plus" size={16} /></span>
              </button>
            ); })}
          </div>
          <button onClick={() => setMoreSets(o => !o)} aria-expanded={moreSets} className="w-full h-11 mt-1 flex items-center justify-center gap-1.5 text-[14px] font-semibold" style={{ ...tapStyle, color: 'var(--accent)' }}>{moreSets ? RQ('Свернуть', 'Show less') : tpl(RQ('Ещё наборы: {n}', 'More sets: {n}'), { n: HOME_SETS.length - 2 })}<span className="flex" style={{ transform: moreSets ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span></button>
        </div>
      ) : (<>
      <div className="seg p-1 flex gap-1 mt-3" role="radiogroup" aria-label={i18t("Date")}>
        {[['today', i18t("Today")], ['yday', i18t("Yesterday")]].map(([k, l]) => <button key={k} role="radio" aria-checked={day === k} onClick={() => setDay(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (day === k ? 'seg-on' : 'seg-off')}>{l}</button>)}
      </div>
      {h.ups && h.ups.wk === wk && day === 'today' && (
        <div className="mt-3 rounded-[var(--radius-control)] p-3 text-[13px]" style={{ background: 'var(--accent-soft)' }}>
          <div className="font-semibold" style={{ color: 'var(--accent)' }}>{RQ('Нагрузка выросла', 'Load increased')}</div>
          {h.ups.list.map(u => <div key={u.id} className="num mt-0.5">{u.name}: {u.from} → {u.to}</div>)}
        </div>
      )}
      <div className="mt-3 grid gap-2" role="group" aria-label={RQ('Упражнения на день', 'Exercises for the day')}>
        {h.items.map(it => { const on = done.includes(it.id); const wn = homeWeekCount(h, it.id, wk); return (
          <div key={it.id} ref={dsH.itemRef(it.id)} {...(h.items.length > 1 ? dsH.press(it.id) : {})} className="flex items-center rounded-[var(--radius-control)]" style={{ background: on ? 'var(--accent-soft)' : 'var(--bg-control)', transition: 'background var(--dur) var(--ease)', ...dsH.pressStyle, ...dsH.itemStyle(it.id) }}>
            <button role="checkbox" aria-checked={on} onClick={() => toggle(it.id)} className="flex-1 min-w-0 min-h-14 px-3 py-2 flex items-center gap-3 text-start" style={{ ...tapStyle, transition: 'transform var(--t-press) var(--ease)' }}>
              {(() => { const sh = homeShort(h, it, wk); return (
              <span className="min-w-0 flex-1" aria-label={it.name + ', ' + homeTarget(it) + '. ' + homeLine(h, it, wk)} title={homeLine(h, it, wk)}>
                <span className="block text-[15px] font-semibold leading-snug" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere' }}>{it.name}</span>
                <span className="mt-0.5 flex items-center gap-x-2 gap-y-0.5 flex-wrap num" aria-hidden="true">
                  <span className="text-[14px] font-bold" style={{ color: on ? 'var(--accent)' : 'var(--text-primary)', transition: 'color var(--dur) var(--ease)' }}>{homeTarget(it)}</span>
                  <span className="flex items-center gap-[3px]">{Array.from({ length: HOME_GROW_DAYS }, (_, k) => <span key={k} className="w-[6px] h-[6px] rounded-full" style={{ background: k < sh.wn ? 'var(--accent)' : 'transparent', boxShadow: k < sh.wn ? 'none' : 'inset 0 0 0 1px var(--text-muted)', transition: 'background var(--dur) var(--ease)' }} />)}</span>
                  <span className="text-[13px]" style={{ color: sh.ok ? 'var(--accent)' : 'var(--text-secondary)' }}>{sh.txt}</span>
                </span>
              </span>
              ); })()}
              <CheckMark on={on} />
            </button>
          </div>
        ); })}
      </div>
      {h.items.length > 1 && Object.keys(h.log || {}).length > 1 && <div className="mt-2"><GestureTip hold /></div>}
      {!allDone && h.items.length > 1 && <button onClick={all} className="mt-2 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{RQ('Отметить всё', 'Mark all done')}</button>}
      {allDone && <p className="mt-3 text-[13px] font-semibold text-center" style={{ color: 'var(--accent)' }}>{day === 'today' ? RQ('На сегодня всё. Отлично!', 'All done for today. Great!') : RQ('Вчерашний день закрыт', 'Yesterday is done')}</p>}
      </>)}
      <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: h.items.length ? 'repeat(2, minmax(0,1fr))' : 'minmax(0,1fr)' }}>
        {[['sets', 'star', RQ('Готовые наборы', 'Ready-made sets'), tpl(RQ('{n} вариантов', '{n} options'), { n: HOME_SETS.length })], ['cat', 'list', RQ('Библиотека упражнений', 'Exercise library'), i18p("plural.exercises", HOME_LIB.length)]].filter(x => h.items.length > 0 || x[0] !== 'sets').map(([k, ic, t, d]) => (
          <button key={k} data-lib={k} onClick={() => setLibOpen(k)} className="min-w-0 p-3 rounded-[var(--radius-control)] flex flex-col items-start gap-2 text-start" style={{ ...tapStyle, background: 'linear-gradient(90deg, var(--accent-soft), var(--bg-control))' }}>
            <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: 'var(--bg-card)', color: 'var(--accent)' }}><Icon n={ic} size={16} /></span>
            <span className="min-w-0 w-full"><span className="block text-[14px] font-semibold leading-snug break-words">{t}</span><span className="block num text-[13px] t-sec mt-0.5">{d}</span></span>
          </button>
        ))}
      </div>
      {libOpen && <HomeLibSheet h={h} setH={setH} start={libOpen} onAdd={addFromLib} onRemove={removeFromLib} onClose={() => setLibOpen(null)} />}
      {(h.items.length > 0 || Object.keys(h.log || {}).length > 0) && <HomeCalendar h={h} setH={setH} />}
      <HomeHow h={h} />
    </section>
  );
}

