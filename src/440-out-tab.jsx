/* ---------- Вкладка «Вне зала» ---------- */
/* Быстрое взвешивание во «Вне зала» (силовой режим): одно поле, «Сегодня/Вчера», история по тапу на карточку */
function WeighCard({ st, setSt }) {
  const [val, setVal] = useState('');
  const [day, setDay] = useState('today');
  const [open, setOpen] = useState(false);
  const body = st.body || [];
  const T = today(), d = day === 'yday' ? addDays(T, -1) : T;
  const cv = kg => kg * (UNIT.sys === 'imperial' ? KG_LBS : 1);
  const disp = kg => fmtN(Math.round(cv(kg) * 10) / 10);
  const latest = body[body.length - 1];
  const onDay = body.find(x => x.date === d);
  const weekAgo = latest ? [...body].reverse().find(x => dayNum(x.date) <= dayNum(latest.date) - 7) : null;
  const ch = latest && weekAgo ? Math.round(cv(latest.kg - weekAgo.kg) * 10) / 10 : null;
  const save = () => {
    const kg = UNIT.sys === 'imperial' ? parseWeightInput(val, 'lbs') : num(val);
    if (!(kg >= 20 && kg <= 400)) { notify(i18t("Enter a realistic weight")); return; }
    setSt(p => ({ ...p, body: normBody([...(p.body || []).filter(x => x.date !== d), { date: d, kg }]) }));
    setVal(''); notify(i18t("Weight saved"));
  };
  const toBody = () => { try { localStorage.setItem('diary-an-seg', 'body'); } catch (e) { quiet(e); } if (navBus.go) navBus.go('stats'); };
  return (
    <section className={cardCls + " p-4"} aria-label={RQ('Вес тела', 'Body weight')} onClick={open ? (ev => tapClose(ev, () => setOpen(false))) : undefined}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0"><span style={{ color: ACCENT }} className="flex"><Icon n="trend" size={20} /></span><h2 className="text-[17px] font-semibold leading-tight">{RQ('Вес тела', 'Body weight')}</h2></div>
        {ch != null && <span className="shrink-0 num text-[13px] font-semibold px-2.5 py-1 rounded-full" style={{ background: 'var(--bg-control)', color: 'var(--text-secondary)' }}>{tpl(RQ('{n} {u} за 7 дней', '{n} {u} in 7 days'), { n: (ch > 0 ? '+' : '') + fmtN(ch), u: wLab() })}</span>}
      </div>
      <div className="seg p-1 flex gap-1 mt-3" role="radiogroup" aria-label={i18t("Date")}>
        {[['today', i18t("Today")], ['yday', i18t("Yesterday")]].map(([k, l]) => <button key={k} role="radio" aria-checked={day === k} onClick={() => setDay(k)} className={'flex-1 h-9 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (day === k ? 'seg-on' : 'seg-off')}>{l}</button>)}
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        <input id="wq-val" style={NUM_ROW} aria-label={i18t("Weight, {{u}}", { u: wLab() })} inputMode="decimal" value={val} onFocus={selAll} onChange={e => setVal(cleanW(e.target.value).slice(0, 6))} onKeyDown={e => { if (e.key === 'Enter') save(); }} placeholder={(onDay ? disp(onDay.kg) : latest ? disp(latest.kg) : '') + ' ' + wLab()} className={fieldCls + " num min-w-0"} />
        <button onClick={save} className="grow shrink-0 h-12 px-5 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{onDay ? RQ('Изменить', 'Update') : RQ('Записать', 'Log')}</button>
      </div>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="mt-2 w-full min-h-10 flex items-center justify-between gap-2 text-[13px] t-sec text-start" style={tapStyle}>
        <span className="min-w-0 leading-snug">{onDay ? tpl(RQ('Записано: {w} {u}', 'Logged: {w} {u}'), { w: disp(onDay.kg), u: wLab() }) : latest ? tpl(RQ('Последнее: {w} {u} · {d}', 'Last: {w} {u} · {d}'), { w: disp(latest.kg), u: wLab(), d: dayLbl(latest.date) }) : RQ('Взвешивайтесь утром, до еды', 'Weigh in the morning, before eating')}</span>
        {body.length > 0 && <span className="shrink-0 flex items-center gap-1 font-semibold" style={{ color: 'var(--accent)' }}>{RQ('История', 'History')}<span className="flex" style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="right" size={15} /></span></span>}
      </button>
      <Reveal open={open && body.length > 0}>
        <div className="mt-1">
          {[...body].reverse().slice(0, 7).map(x => (
            <div key={x.date} className="flex items-center justify-between gap-3 py-1.5 border-t border-[color:var(--border-subtle)]">
              <span className="text-[14px] t-sec">{dayLbl(x.date)}</span>
              <span className="flex items-center gap-2"><b className="num text-[15px]">{disp(x.kg)}<span className="u">{wLab()}</span></b>
                <button aria-label={i18t("Delete weigh-in")} onClick={() => { undoable(i18t("Weigh-in deleted")); setSt(p => ({ ...p, body: (p.body || []).filter(y => y.date !== x.date) })); }} className="w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center t-mut" style={tapStyle}><Icon n="trash" size={16} /></button></span>
            </div>
          ))}
          <button onClick={toBody} className="mt-1 w-full h-10 flex items-center justify-between text-[13px] font-semibold border-t border-[color:var(--border-subtle)]" style={{ ...tapStyle, color: 'var(--accent)' }}><span>{RQ('График и замеры тела — в Аналитике', 'Chart and body measurements are in Analytics')}</span><Icon n="right" size={15} /></button>
        </div>
      </Reveal>
    </section>
  );
}

/* Поля заметки: одни и те же для новой и для правки. pre — приставка id, чтобы поля не путались; keep — метка старой заметки, даже если она скрыта из списка */
function NoteFields({ v, set, pre, keep }) {
  const t = TAGS.find(x => x.id === v.tag) || TAGS[0];
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={RQ('Вид заметки', 'Note type')}>
        {TAGS.filter(x => !x.hidden || x.id === keep).map(x => {
          const on = x.id === v.tag;
          return (
            <button key={x.id} aria-pressed={on} onClick={() => set({ tag: x.id })} className="h-10 px-3.5 rounded-full flex items-center gap-1.5 text-[14px] font-semibold border shrink-0 whitespace-nowrap" style={{ background: on ? 'var(--accent-soft)' : 'var(--bg-control)', borderColor: on ? 'var(--border-accent)' : 'transparent', color: on ? 'var(--accent)' : 'var(--text-secondary)' }}>
              <Icon n={x.icon} size={17} />{x.name}
            </button>
          );
        })}
      </div>
      <div className="grid gap-2" style={DATE_ROW}>
        <input aria-label={i18t("Date")} id={pre + '-date'} type="date" className={fieldCls + " num min-w-0"} value={v.date} onChange={e => set({ date: e.target.value })} />
        <input enterKeyHint="done" aria-label={i18t("Duration or volume")} id={pre + '-amount'} className={fieldCls + " min-w-0 !px-2"} placeholder={t.ph} value={v.amount} onChange={e => set({ amount: e.target.value })} />
      </div>
      <textarea aria-label={i18t("Comment")} id={pre + '-text'} rows={3} className="bg-[var(--bg-control)] rounded-[var(--radius-control)] w-full p-3 resize-none border border-transparent focus:border-[color:var(--border-subtle)]" placeholder={i18t("Comment: how it went, how you feel")} value={v.text} onChange={e => set({ text: e.target.value })} />
    </>
  );
}
/* Когда записано и когда изменено (at, ed — метки времени). Дата пишется, только если она не совпадает с датой самой заметки. У заметок до 1.47 времени создания нет */
const noteWhen = (ms, date) => {
  if (!(ms > 0)) return '';
  const d = new Date(ms), t = d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' });
  return toStr(d) === date ? t : d.toLocaleDateString(LOC(), { day: '2-digit', month: '2-digit', ...(d.getFullYear() !== Number(date.slice(0, 4)) ? { year: 'numeric' } : {}) }) + ', ' + t;
};
function NoteTimes({ n }) {
  const a = noteWhen(n.at, n.date), b = noteWhen(n.ed, n.date);
  if (!a && !b) return null;
  return <div className="num mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] t-mut">{a && <span>{RQ('Создано: ', 'Created: ') + a}</span>}{b && <span>{RQ('Изменено: ', 'Edited: ') + b}</span>}</div>;
}
/* Карточка заметки: нажатие открывает правку на месте. Пустое место сворачивает её, только если ничего не изменено, чтобы не потерять набранное */
function NoteCard({ dirty, n, open, onOpen, onClose, onSave, onDelete }) {
  const of = x => ({ tag: x.tag, date: x.date, amount: x.amount || '', text: x.text || '' });
  const [v, setV] = useState(of(n));
  useEffect(() => { if (open) setV(of(n)); }, [open]);
  const pen = useRef(null);
  const tg = TAGS.find(x => x.id === n.tag) || TAGS[0], o = of(n);
  const same = Object.keys(o).every(k => o[k] === v[k]), ok = !same && !!(v.amount.trim() || v.text.trim());
  useEffect(() => { if (!open) return; dirty.current = !same; return () => { dirty.current = false; }; }, [open, same]);
  const back = () => { onClose(); setTimeout(() => { if (pen.current) pen.current.focus({ preventScroll: true }); }, 60); };
  const save = () => { onSave({ tag: v.tag, date: v.date || n.date, amount: v.amount.trim(), text: v.text.trim() }); back(); };
  useBack(() => (ok ? save() : back()), open); /* «Назад» сохраняет правку, её можно отменить: так ничего не теряется */
  if (open) return (
    <section data-note={n.id} className={cardCls + " enter p-4 space-y-3"} style={{ borderColor: 'var(--border-accent)' }} aria-label={RQ('Изменить заметку', 'Edit note')} onClick={ev => tapClose(ev, () => { if (same) back(); })} onKeyDown={e => { if (e.key === 'Escape' && same) back(); }}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[16px] font-semibold">{RQ('Изменить заметку', 'Edit note')}</h3>
        <button aria-label={i18t("Delete note")} onClick={onDelete} className="-my-1 w-10 h-10 rounded-[var(--radius-control)] flex items-center justify-center t-mut shrink-0" style={tapStyle}><Icon n="trash" size={17} /></button>
      </div>
      <NoteFields v={v} set={x => setV(p => ({ ...p, ...x }))} pre="note-ed" keep={n.tag} />
      <div className="grid gap-2" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <button onClick={back} className="h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-control)] t-pri" style={tapStyle}>{RQ('Отмена', 'Cancel')}</button>
        <button onClick={save} disabled={!ok} className="h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ ...btnPri, opacity: ok ? 1 : 0.4 }}>{RQ('Сохранить', 'Save')}</button>
      </div>
    </section>
  );
  return (
    <div data-note={n.id} onClick={onOpen} className={cardCls + " p-4 flex gap-3"} style={{ ...tapStyle, cursor: 'pointer' }}>
      <span className="w-11 h-11 rounded-[var(--radius-control)] flex items-center justify-center shrink-0" style={{ background: 'var(--accent-soft)', color: tg.color }}><Icon n={tg.icon} size={21} /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="min-w-0 break-words font-semibold text-[16px]">{tg.name}</span>
          <span className="num text-[13px] t-sec shrink-0">{fmtD(n.date)}</span>
        </div>
        {n.amount && <div className="text-[15px] font-medium break-words" style={{ color: tg.color }}>{n.amount}</div>}
        {n.text && <div className="text-[14px] t-sec mt-0.5 break-words whitespace-pre-line">{n.text}</div>}
        <NoteTimes n={n} />
      </div>
      <button ref={pen} aria-label={RQ('Изменить заметку', 'Edit note') + ': ' + tg.name + ', ' + fmtD(n.date)} onClick={e => { e.stopPropagation(); onOpen(); }} className="self-start w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center t-mut shrink-0"><Icon n="edit" size={16} /></button>
    </div>
  );
}

const NOTES_TOP = 5; /* столько последних заметок видно сразу */
function OutTab({ st, setSt }) {
  const [v, setV] = useState({ tag: 'sauna', date: today(), amount: '', text: '' });
  const [ed, setEd] = useState(null);
  /* форма новой заметки открывается кнопкой; набранное не теряется, если её свернуть */
  const [form, setForm] = useState(false), formRef = useRef(null), addBtn = useRef(null);
  const typed = !!(v.amount.trim() || v.text.trim());
  const openForm = () => { if (!typed) setV(p => ({ ...p, date: today() })); setForm(true); setTimeout(() => { try { formRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { quiet(e); } }, 300); };
  const closeForm = () => { setForm(false); setTimeout(() => { if (addBtn.current) addBtn.current.focus({ preventScroll: true }); }, 60); };
  useBack(closeForm, form);
  const dirty = useRef(false);
  const openNote = id => { if (dirty.current) notify(RQ('Сначала сохраните или отмените правку открытой заметки', 'Save or cancel the open note first')); else setEd(id); };
  const [all, setAll] = useState(false);
  const flipAll = () => { if (all && dirty.current) { openNote(ed); return; } if (all) setEd(null); setAll(!all); };
  /* заметка с давней датой оказалась бы под «Показать все»: раскрываем список, чтобы она не пропала из виду */
  const keepSeen = (date, id) => { if (st.notes.filter(n => n.id !== id && n.date > date).length >= NOTES_TOP) setAll(true); };
  const add = () => {
    if (!typed) return;
    keepSeen(v.date || today());
    setSt(p => ({ ...p, notes: [{ id: uid(), tag: v.tag, date: v.date || today(), amount: v.amount.trim(), text: v.text.trim(), at: Date.now() }, ...p.notes] }));
    setV(p => ({ ...p, amount: '', text: '' })); closeForm(); notify(RQ('Заметка сохранена', 'Note saved'));
  };
  const sorted = [...st.notes].sort((a, b) => b.date.localeCompare(a.date)), T = today(), slp = sleepAvg(st.notes, addDays(T, -6), T);
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{RQ('Домашние упражнения и заметки', 'Home exercises and notes')}</div>
        <h1 className="h1">{i18t("Off-gym")}</h1>
      </div>
      <HomeCard st={st} setSt={setSt} />
      {st.mode !== 'cardio' && <WeighCard st={st} setSt={setSt} />}
      <h2 className="text-[15px] font-semibold px-1 pt-2">{RQ('Заметки: сон, сауна, самочувствие', 'Notes: sleep, sauna, well-being')}</h2>
      {!form && <button ref={addBtn} onClick={openForm} className="enter w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px] t-pri bg-[var(--bg-control)] ring-1 ring-[color:var(--border-accent)] flex items-center justify-center gap-2"><span style={{ color: ACCENT }} className="flex"><Icon n="plus" size={19} sw={2.6} /></span>{typed ? RQ('Продолжить заметку', 'Continue the note') : i18t("Add note")}</button>}
      <Reveal open={form}>
        <section ref={formRef} className={cardCls + " p-4 space-y-3"} style={{ borderColor: 'var(--border-accent)', scrollMarginBottom: 110 }} aria-label={RQ('Новая заметка', 'New note')} onClick={ev => tapClose(ev, closeForm)} onKeyDown={e => { if (e.key === 'Escape') closeForm(); }}>
          <h3 className="text-[16px] font-semibold">{RQ('Новая заметка', 'New note')}</h3>
          <NoteFields v={v} set={x => setV(p => ({ ...p, ...x }))} pre="note" />
          <div className="grid gap-2" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
            <button onClick={() => { setV(p => ({ ...p, amount: '', text: '' })); closeForm(); }} className="h-12 rounded-[var(--radius-control)] font-semibold text-[15px] bg-[var(--bg-control)] t-pri" style={tapStyle}>{RQ('Отмена', 'Cancel')}</button>
            <button onClick={add} disabled={!typed} className="h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={{ ...btnPri, opacity: typed ? 1 : 0.4 }}>{RQ('Сохранить', 'Save')}</button>
          </div>
        </section>
      </Reveal>
      {slp && <div data-sleep="1" className={cardCls + " px-4 py-3 flex items-center gap-3"}>
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="moon" size={17} /></span>
        <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold leading-tight">{RQ('Средний сон', 'Average sleep')}</span><span className="num block text-[13px] t-sec leading-snug mt-0.5">{tpl(RQ('За 7 дней, записано {n}', 'Last 7 days, {n} logged'), { n: slp.n })}</span></span>
        <b className="num shrink-0 text-[17px]">{fmtHours(slp.h)}</b>
      </div>}
      <div className="space-y-2">
        {(all ? sorted : sorted.slice(0, NOTES_TOP)).map(n => (
          <NoteCard key={n.id} dirty={dirty} n={n} open={ed === n.id} onOpen={() => openNote(n.id)} onClose={() => setEd(null)}
            onSave={x => { keepSeen(x.date, n.id); undoable(RQ('Заметка изменена', 'Note updated')); setSt(p => ({ ...p, notes: p.notes.map(y => y.id === n.id ? { ...y, ...x, ed: Date.now() } : y) })); }}
            onDelete={() => { undoable(i18t("Note deleted")); setSt(p => ({ ...p, notes: p.notes.filter(y => y.id !== n.id) })); setEd(null); }} />
        ))}
      </div>
      {sorted.length > NOTES_TOP && <button data-notes-all="1" aria-expanded={all} onClick={flipAll} className="w-full h-11 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[14px]" style={tapStyle}>{all ? i18t("Show less") : i18t("Show all ({{n}})", { n: sorted.length })}</button>}
    </div>
  );
}

/* ---------- Вкладка «Аналитика» ---------- */
const PERIODS = [L10('day', "Day"), L10('week', "Week"), L10('month', "Month"), L10('cycle', "Cycle")];
const shortK = n => n >= 1000 ? csvDec((n / 1000).toFixed(1)) + 'k' : String(Math.round(n));

