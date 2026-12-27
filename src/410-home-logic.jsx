/* Предел списка — только защита от случайного переполнения. После HOME_LONG подсказываем, что делать всё каждый день не обязательно */
const HOME_MAX = 40, HOME_LONG = 12;
/* Раз в неделю: за каждую прошедшую неделю, где упражнение сделано HOME_GROW_DAYS+ дней, поднимаем нагрузку */
function homeProgress(h, now) {
  if (!h) return h;
  const cw = mondayOf(now || today());
  if (!h.wk) return { ...h, wk: cw };
  if (h.wk >= cw) return h;
  let items = h.items, wk = h.wk, guard = 0;
  const ups = [];
  while (wk < cw && guard++ < 12) {
    items = items.map(it => {
      if (homeWeekCount(h, it.id, wk) < HOME_GROW_DAYS) return it;
      const nx = homeBump(it);
      if (homeTarget(nx) !== homeTarget(it)) ups.push({ id: it.id, name: it.name, from: homeTarget(it), to: homeTarget(nx) });
      return nx;
    });
    wk = addDays(wk, 7);
  }
  return { ...h, items, wk: cw, ups: ups.length ? { wk: cw, list: ups } : null };
}
/* Серия: дни подряд, когда сделано хотя бы одно домашнее упражнение (сегодня ещё можно успеть) */
function homeStreak(h, now) {
  const t = now || today();
  let d = homeDone(h, t).length ? t : addDays(t, -1), n = 0;
  while (n < 400 && homeDone(h, d).length) { n++; d = addDays(d, -1); }
  return n;
}
/* Лучшая серия за всё время по журналу */
function homeBest(h) {
  let best = 0, run = 0, prev = null;
  Object.keys((h && h.log) || {}).filter(d => homeDone(h, d).length).sort().forEach(d => { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  return best;
}
const daysWord = n => i18p("plural.days", n).replace(/^[\d\s\u00a0]+/, '');
/* Серия дней в заголовке: огонь закрашен, когда сегодняшний день засчитан */
function streakNote(h, n) {
  const best = Math.max(homeBest(h), n), lit = homeDone(h, today()).length > 0;
  const yMiss = !n && Object.keys(h.log || {}).length > 0 && !homeDone(h, addDays(today(), -1)).length;
  if (yMiss) return RQ('Вчера пропуск. Начните снова сегодня', 'Missed yesterday. Start again today');
  if (!lit) return n ? RQ('Продолжите серию сегодня', 'Continue your streak today') : RQ('Отметьте упражнение, и начнётся серия', 'Mark an exercise to start a streak');
  return best > n ? tpl(RQ('Серия продолжается · рекорд {n}', 'Streak goes on · best {n}'), { n: best }) : n > 1 ? RQ('Серия продолжается · ваш рекорд', 'Streak goes on · your best') : RQ('Серия началась', 'Streak started');
}
function StreakMark({ h, n }) {
  const lit = homeDone(h, today()).length > 0, was = useRef(n), [pop, setPop] = useState(0);
  useEffect(() => { const up = n > was.current; was.current = n; if (up) setPop(x => x + 1); }, [n]);
  const cap = n === 1 ? daysWord(1) : tpl(RQ('{d} подряд', '{d} in a row'), { d: daysWord(n) });
  return (
    <div className={'streak shrink-0 text-end' + (lit ? ' lit' : '')} data-streak={n} role="img" aria-label={n + ' ' + cap}>
      <div className="flex items-center justify-end gap-1" style={{ color: n ? 'var(--accent)' : 'var(--text-muted)' }}>
        <span key={'f' + pop} className={'streak-fire' + (pop ? ' pop' : '')}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" fill={lit ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg></span>
        <b className="num streak-n">{n}</b>
      </div>
    </div>
  );
}
/* Список упражнений по дням: h.plan[дата] — каким стал список с этой даты. Прошлые дни считаются по своему списку, а не по сегодняшнему */
const planItem = ({ id, name, kind, sets, reps, min, sec }) => JSON.parse(JSON.stringify({ id, name, kind, sets, reps, min, sec }));
const homePlanAt = (h, d) => { const p = (h && h.plan) || {}, k = Object.keys(p).filter(x => x <= d).sort().pop(); return k && Array.isArray(p[k]) ? p[k] : null; };
function homeStamp(h, now) {
  const t = now || today(), cur = h.items.map(planItem), plan = h.plan || {}, keys = Object.keys(plan);
  if (!keys.length) { if (!cur.length) return h; const first = Object.keys(h.log || {}).sort()[0]; return { ...h, plan: { [first && first < t ? first : t]: cur } }; }
  const last = homePlanAt(h, t);
  return last && JSON.stringify(last) === JSON.stringify(cur) ? h : { ...h, plan: { ...plan, [t]: cur } };
}
/* День целиком: что было в списке и что сделано. null — списка ещё не было */
function homeDay(h, d) {
  const done = homeDone(h, d), base = d === today() ? h.items : homePlanAt(h, d);
  if (!(base && base.length) && !done.length) return null;
  const list = (base || []).map(it => ({ it, on: done.includes(it.id) })), have = new Set((base || []).map(x => x.id));
  const all = [...h.items, ...Object.values(h.plan || {}).flat()];
  done.forEach(id => { if (!have.has(id)) { have.add(id); list.push({ it: all.find(x => x && x.id === id) || { id, name: RQ('Удалённое упражнение', 'Deleted exercise') }, on: true }); } });
  const n = list.filter(x => x.on).length;
  return { list, n, total: list.length, f: n / list.length };
}
/* Насыщенность клетки: ступени заметно разные, «почти всё» — уже яркая, полностью закрытый день — сплошной цвет с галочкой */
const homeTint = f => f <= 0 ? 0 : f >= 1 ? 1 : Math.round((0.18 + 0.7 * Math.min(f, 0.85)) * 100) / 100;
/* Отметки одного дня: пустой день из журнала убираем, чтобы серия и календарь считались верно */
const homeSetDay = (h, d, ids) => { const log = { ...(h.log || {}) }; if (ids.length) log[d] = ids; else delete log[d]; return { ...h, log }; };
/* Правка дня из календаря. Список собран один раз при открытии: снятое удалённое упражнение не исчезает из-под пальца */
function HomeDayEdit({ h, d, setH, onDone }) {
  const [list] = useState(() => { const x = homeDay(h, d), a = x ? x.list.map(z => z.it) : [], have = a.map(z => z.id); return [...a, ...h.items.filter(it => !have.includes(it.id))]; });
  const done = homeDone(h, d);
  return (
    <div>
      <div className="mt-2 grid gap-1.5" role="group" aria-label={RQ('Что сделано в этот день', 'What was done that day')}>
        {list.map(it => { const on = done.includes(it.id); return (
          <button key={it.id} role="checkbox" aria-checked={on} onClick={() => setH(x => { const cur = homeDone(x, d); return homeSetDay(x, d, on ? cur.filter(i => i !== it.id) : [...cur.filter(i => i !== it.id), it.id]); })} className="w-full min-h-12 px-3 py-1.5 rounded-[12px] flex items-center gap-3 text-start text-[14px]" style={{ ...tapStyle, background: on ? 'var(--accent-soft)' : 'var(--bg-card)', transition: 'background var(--dur) var(--ease)' }}>
            <span className="flex-1 min-w-0 leading-snug font-medium break-words">{it.name}</span>{it.kind && <span className="shrink-0 num text-[13px] t-sec">{homeTarget(it)}</span>}<CheckMark on={on} />
          </button>); })}
      </div>
      <p className="mt-2 text-[13px] t-sec leading-snug">{RQ('Серия и дни недели пересчитаются сразу. Уже выросшая норма не изменится.', 'Your streak and week count update right away. A target that already grew stays as it is.')}</p>
      <button onClick={onDone} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Done")}</button>
    </div>
  );
}
/* «Среда, 23 декабря» */
const dayFull = d => { try { const [y, m, q] = d.split('-').map(Number), t = new Date(y, m - 1, q).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return d; } };
function HomeCalendar({ h, setH }) {
  const [sel, setSel] = useState(null), [edit, setEdit] = useState(false);
  useEffect(() => { setEdit(false); }, [sel]);
  const T = today(), start = addDays(mondayOf(T), -21);
  const cells = Array.from({ length: 28 }, (_, i) => { const d = addDays(start, i); return { d, fut: d > T, x: d > T ? null : homeDay(h, d) }; });
  const keep = useRef(null); if (sel) keep.current = sel;
  const cur = sel || keep.current, day = cur ? homeDay(h, cur) : null;
  const of = x => tpl(RQ('{n} из {m}', '{n} of {m}'), { n: x.n, m: x.total });
  const Fill = ({ f }) => <span aria-hidden="true" className="absolute inset-0 rounded-[8px]" style={{ background: 'var(--accent)', opacity: homeTint(f), transition: 'opacity var(--dur) var(--ease)' }} />;
  return (
    <div className="mt-4">
      <div className="text-[13px] t-sec mb-1.5">{RQ('Последние 4 недели', 'Last 4 weeks')}</div>
      <div className="grid gap-1" style={{ gridTemplateColumns: '48px repeat(7, minmax(0, 1fr))' }} role="group" aria-label={RQ('Выполнение за последние 4 недели', 'Completion over the last 4 weeks')}>
        <span />
        {Array.from({ length: 7 }, (_, i) => { let w = ''; try { w = new Intl.DateTimeFormat(LOC(), { weekday: 'short' }).format(new Date(2024, 0, 1 + i)).replace('.', ''); } catch (e) { quiet(e); } return <span key={'w' + i} aria-hidden="true" className={'text-center text-[12px] font-medium mb-0.5 ' + (i >= 5 ? 't-mut' : 't-sec')}>{w}</span>; })}
        {[0, 1, 2, 3].map(r => (
          <React.Fragment key={r}>
            <span className="num text-[11px] t-sec self-center whitespace-nowrap" aria-hidden="true">{fmtDM(cells[r * 7].d)}</span>
            {cells.slice(r * 7, r * 7 + 7).map(c => c.fut
              ? <span key={c.d} aria-hidden="true" className="h-8 rounded-[8px]" style={{ border: '1px dashed var(--border-subtle)' }} />
              : <button key={c.d} onClick={() => setSel(v => v === c.d ? null : c.d)} aria-expanded={sel === c.d} aria-controls="home-day" aria-label={dayFull(c.d) + ': ' + (c.x ? of(c.x) : RQ('нет записей', 'no records'))} className="relative h-8 rounded-[8px] flex items-center justify-center" style={{ ...tapStyle, background: 'var(--bg-control)', boxShadow: sel === c.d ? '0 0 0 2px var(--bg-card), 0 0 0 4px var(--text-primary)' : c.d === T ? 'inset 0 0 0 1.5px var(--accent)' : 'none' }}>
                  <Fill f={c.x ? c.x.f : 0} />
                  {c.x && c.x.f >= 1 && <span className="relative flex" style={{ color: 'var(--on-accent)' }}><Icon n="check" size={14} sw={3} /></span>}
                </button>)}
          </React.Fragment>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 text-[12px] t-sec" aria-hidden="true">
        <span>{RQ('ничего', 'none')}</span>
        {[0, 0.2, 0.5, 0.8, 1].map(f => <span key={f} className="relative w-4 h-4 rounded-[5px] flex items-center justify-center overflow-hidden" style={{ background: 'var(--bg-control)' }}><span className="absolute inset-0" style={{ background: 'var(--accent)', opacity: homeTint(f) }} />{f === 1 && <span className="relative flex" style={{ color: 'var(--on-accent)' }}><Icon n="check" size={10} sw={3.2} /></span>}</span>)}
        <span>{RQ('всё', 'all')}</span>
      </div>
      <Reveal open={!!sel}><div id="home-day" className="pt-3">{cur && (
        <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3" role="status">
          <div className="flex items-baseline justify-between gap-3"><span className="text-[14px] font-semibold">{dayFull(cur)}</span>{day && <span className="shrink-0 num text-[13px] font-semibold" style={{ color: day.n ? 'var(--accent)' : 'var(--text-secondary)' }}>{of(day)}</span>}</div>
          {edit ? <HomeDayEdit key={cur} h={h} d={cur} setH={setH} onDone={() => setEdit(false)} /> : !day ? <p className="mt-1 text-[13px] t-sec">{RQ('В этот день списка ещё не было.', 'There was no list yet on this day.')}</p> : (
            <ul className="mt-2 space-y-1.5">{[...day.list.filter(x => x.on), ...day.list.filter(x => !x.on)].map(x => (
              <li key={x.it.id} className="flex items-center gap-2.5 text-[13px]">
                <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center" style={x.on ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { boxShadow: 'inset 0 0 0 1.5px var(--text-muted)' }}>{x.on && <Icon n="check" size={12} sw={3} />}</span>
                <span className={'flex-1 min-w-0 leading-snug ' + (x.on ? 'font-medium' : 't-sec')}>{x.it.name}<span className="sr-only">{x.on ? RQ(', сделано', ', done') : cur === T ? RQ(', пока не сделано', ', not done yet') : RQ(', не сделано', ', not done')}</span></span>
                {x.it.kind && <span className="shrink-0 num t-sec">{homeTarget(x.it)}</span>}
              </li>))}</ul>
          )}
          {!edit && (day || h.items.length > 0) && <div className="mt-3 flex gap-2">
            <button onClick={() => setEdit(true)} className="flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-2" style={btnSoft}><Icon n={day && day.n ? 'edit' : 'plus'} size={15} />{day && day.n ? RQ('Изменить', 'Edit') : RQ('Отметить сделанное', 'Mark what was done')}</button>
            {day && day.n > 0 && <button onClick={() => { undoable(RQ('Тренировка удалена', 'Workout deleted')); setH(x => homeSetDay(x, cur, [])); }} className="flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-2" style={{ ...tapStyle, background: 'var(--danger-soft)', color: 'var(--danger)' }}><Icon n="trash" size={15} />{i18t("Delete")}</button>}
          </div>}
        </div>
      )}</div></Reveal>
    </div>
  );
}
const homeReport = (h, from, to) => {
  if (!h || !h.items || !h.items.length) return [];
  const days = []; for (let d = from; d <= to && days.length < 400; d = addDays(d, 1)) days.push(d);
  return h.items.map(it => '- ' + it.name + ' (' + homeTarget(it) + '): ' + days.filter(d => homeDone(h, d).includes(it.id)).length + RQ(' из ', ' of ') + days.length + RQ(' дн.', ' days'));
};

const tpl = (str, o) => str.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
/* Понятная строка под упражнением: сколько дней сделано, сколько осталось и какой будет норма */
/* Короткая строка прогресса: норма · 5 точек недели · что дальше (полная фраза — в подписи для диктора) */
function homeShort(h, it, wk) {
  const wn = Math.min(homeWeekCount(h, it.id, wk), HOME_GROW_DAYS), nx = homeBump(it), grows = homeTarget(nx) !== homeTarget(it);
  if (!grows) return { wn, txt: RQ('максимум', 'maximum') };
  if (wn >= HOME_GROW_DAYS) return { wn, txt: tpl(RQ('с пн → {t}', 'Mon → {t}'), { t: homeTarget(nx) }), ok: true };
  const need = HOME_GROW_DAYS - wn, t0 = today();
  let left = 0; for (let i = 0; i < 7; i++) { const d = addDays(wk, i); if (d >= t0 && !homeDone(h, d).includes(it.id)) left++; }
  if (need > left) return { wn, txt: RQ('без роста на этой неделе', 'no growth this week') };
  return { wn, txt: tpl(RQ('ещё {k} → {t}', '{k} more → {t}'), { k: need, t: homeTarget(nx) }) };
}
function homeLine(h, it, wk) {
  const wn = homeWeekCount(h, it.id, wk), nx = homeBump(it), grows = homeTarget(nx) !== homeTarget(it);
  if (!grows) return tpl(RQ('{n} из 5 дней · норма на максимуме — поднимите потолок в настройках', '{n} of 5 days · target at its maximum — raise the ceiling in settings'), { n: Math.min(wn, 5) });
  if (wn >= HOME_GROW_DAYS) return tpl(RQ('5 из 5 дней ✓ · с понедельника {t}', '5 of 5 days ✓ · from Monday {t}'), { t: homeTarget(nx) });
  const need = HOME_GROW_DAYS - wn, t0 = today();
  let left = 0; for (let i = 0; i < 7; i++) { const d = addDays(wk, i); if (d >= t0 && !homeDone(h, d).includes(it.id)) left++; }
  if (need > left) return tpl(RQ('{n} из 5 дней · на этой неделе норма не вырастет, это нормально', '{n} of 5 days · the target won\'t grow this week, that\'s fine'), { n: wn });
  return tpl(RQ('{n} из 5 дней · ещё {k} — и с понедельника {t}', '{n} of 5 days · {k} more and from Monday {t}'), { n: wn, k: need, t: homeTarget(nx) });
}
function HomeHow({ h }) {
  const [open, setOpen] = useState(false);
  const ex = h.items.find(i => i.kind === 'reps') || h.items[0];
  const cap = ex && ex.kind === 'reps' ? { ...ex, reps: ex.cap || 12 } : null;
  return (
    <div className="mt-3 rounded-[var(--radius-control)]" style={{ background: 'var(--bg-control)' }}>
      <button aria-expanded={open} onClick={() => setOpen(o => !o)} className="w-full h-11 px-3 flex items-center gap-2 text-start" style={tapStyle}>
        <span className="flex" style={{ color: 'var(--accent)' }}><Icon n="trend" size={16} /></span>
        <span className="flex-1 text-[14px] font-semibold">{RQ('Как растёт нагрузка', 'How the load grows')}</span>
        <span className="flex t-mut" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={16} /></span>
      </button>
      <Reveal open={open}>
        <div className="px-3 pb-3" onClick={ev => tapClose(ev, () => setOpen(false))}>
          <ol className="grid gap-2 text-[13px] leading-snug">
            {[
              RQ('Сделали упражнение — нажмите на него. Одно нажатие = один день.', 'Did an exercise? Tap it. One tap = one day.'),
              RQ('Неделя считается с понедельника по воскресенье. Набрали 5 дней — с ближайшего понедельника норма вырастет на 1 повторение (у упражнений на время — на 1 минуту).', 'A week runs Monday to Sunday. Reach 5 days and from the next Monday the target grows by 1 rep (by 1 minute for timed exercises).'),
              RQ('Когда повторения дошли до потолка, добавляется подход, а повторений становится меньше, чтобы общий объём рос плавно.', 'When reps reach the ceiling, a set is added and the reps go down, so the total grows smoothly.'),
              RQ('Меньше 5 дней — норма просто остаётся прежней. Она никогда не снижается.', 'Fewer than 5 days? The target just stays the same. It never goes down.'),
              RQ('Норму, потолок и сами упражнения можно поменять в «Библиотеке упражнений» → «Мои».', 'You can change the target, the ceiling and the exercises themselves in “Exercise library” → “Mine”.'),
            ].map((t, i) => (
              <li key={i} className="flex gap-2.5"><span className="num shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[12px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i + 1}</span><span>{t}</span></li>
            ))}
          </ol>
          {ex && (
            <div className="mt-3 rounded-[var(--radius-control)] p-3 text-[13px]" style={{ background: 'var(--bg-card)' }}>
              <div className="text-[13px] t-sec mb-1">{RQ('Пример на вашем упражнении', 'Example with your exercise')}</div>
              <div className="font-semibold">{ex.name}</div>
              <div className="num mt-1">{tpl(RQ('Сейчас {a} → после недели с 5 днями {b}', 'Now {a} → after a week with 5 days {b}'), { a: homeTarget(ex), b: homeTarget(homeBump(ex)) })}</div>
              {cap && homeTarget(homeBump(cap)) !== homeTarget(cap) && <div className="num t-sec mt-0.5">{tpl(RQ('На потолке: {a} → {b}', 'At the ceiling: {a} → {b}'), { a: homeTarget(cap), b: homeTarget(homeBump(cap)) })}</div>}
            </div>
          )}
        </div>
      </Reveal>
    </div>
  );
}

