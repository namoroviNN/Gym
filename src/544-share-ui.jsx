/* ---------- Поделиться программой и принять чужую ---------- */
function BottomSheet({ label, onClose, children, solid, top }) {
  useDialogFocus(onClose);
  return ReactDOM.createPortal(
    <div className="veil fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={label}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: solid ? 1 : 0.72 }} onClick={solid ? undefined : onClose} />
      {top}
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] p-4 overflow-y-auto" style={{ border: '1px solid var(--border-accent)', maxHeight: solid && window.innerHeight >= 740 ? 'calc(100vh - 190px)' : '88vh' }}>{children}</div>
      </div>
    </div>, document.body);
}
const SheetX = ({ onClose }) => <button aria-label={i18t("Close")} onClick={onClose} className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0" style={tapStyle}><Icon n="x" size={17} /></button>;
/* Коды рисуем тёмным по светлому в любой теме: так их читают все камеры */
function QrBox({ text }) {
  const m = useMemo(() => { try { return qrMatrix(text); } catch (e) { quiet(e); return null; } }, [text]);
  if (!m) return <p className="my-4 text-[14px] t-sec leading-snug text-center">{RQ('Программа слишком большая для QR-кода. Отправьте ссылку.', 'The program is too big for a QR code. Send the link instead.')}</p>;
  const n = m.length; let d = '';
  m.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += 'M' + (x + 4) + ' ' + (y + 4) + 'h' + w + 'v1h-' + w + 'z'; x += w; } });
  return <svg viewBox={`0 0 ${n + 8} ${n + 8}`} role="img" aria-label={RQ('QR-код со ссылкой на программу', 'QR code with the program link')} data-qr={n} className="block mx-auto my-4" shapeRendering="crispEdges" style={{ width: 'min(100%, 264px)', height: 'auto', borderRadius: 16, background: '#fff' }}><path d={d} fill="#000" /></svg>;
}
/* Состав программы: тренировки раскрываются нажатием. Один вид у того, кто делится, и у того, кто получает */
function ShareDays({ prog }) {
  const [days, setDays] = useState({});
  return prog.map((d, i) => { const on = !!days[i]; return (
    <div key={i} onClick={ev => { if (on) tapClose(ev, () => setDays(o => ({ ...o, [i]: false }))); }}>
      <button onClick={() => setDays(o => ({ ...o, [i]: !o[i] }))} aria-expanded={on} className="w-full py-2.5 flex items-center gap-3 text-start" style={tapStyle}><span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold leading-snug break-words">{d.name}</span>{!on && <span className="block truncate text-[13px] t-sec">{d.exercises.map(e => e.name).join(', ')}</span>}</span><span className="shrink-0 flex t-mut" style={{ transform: on ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span></button>
      <Reveal open={on}><ol className="pb-3 space-y-1.5">{d.exercises.map((e, k) => <li key={e.id} className="flex gap-2.5 text-[14px] leading-snug"><span className="num shrink-0 t-mut" style={{ minWidth: 16 }}>{k + 1}</span><span className="min-w-0 break-words">{e.name}{ssRunOf(d.exercises, e.id) ? <span className="t-mut">{' · ' + i18t("Superset")}</span> : null}</span></li>)}</ol></Reveal>
    </div>); });
}
/* Имя готовой программы, а состав другой: говорим об этом прямо и показываем разницу */
const VersionNote = ({ v, mine }) => !v ? null : (
  <div data-version="1" className="mt-3 rounded-[var(--radius-control)] p-3 text-[14px] leading-snug space-y-1" style={{ background: 'var(--accent-soft)' }}>
    <div className="font-semibold" style={{ color: 'var(--accent)' }}>{mine ? RQ('Друг получит вашу изменённую версию', 'Your friend gets your edited version') : RQ('Отличается от версии в каталоге', 'Differs from the catalog version')}</div>
    {diffText(v).map((t, i) => <div key={i} className="break-words">{t}</div>)}
  </div>
);
function ShareSheet({ name, prog, id, onClose }) {
  const code = useMemo(() => shareCode(name, prog), [name, prog]), url = shareUrl(code), ok = useMemo(() => shareOk(code, prog), [code, prog]);
  const sent = useMemo(() => prog.filter(d => d.exercises.length), [prog]), ver = useMemo(() => versionDiff(id, sent), [id, sent]);
  const [see, setSee] = useState(false);
  const copy = async () => { if (await copyText(url)) notify(RQ('Ссылка скопирована', 'Link copied')); else notify(i18t("Couldn't copy")); };
  const canSend = typeof navigator !== 'undefined' && !!navigator.share;
  const send = async () => { try { await navigator.share({ title: 'GymOtrYAd', text: tpl(RQ('Программа тренировок «{n}»', 'Workout program “{n}”'), { n: name }), url }); } catch (e) { if (!e || e.name !== 'AbortError') copy(); } };
  return (
    <BottomSheet label={RQ('Поделиться программой', 'Share the program')} onClose={onClose}>
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="text-[20px] font-bold leading-snug" style={{ letterSpacing: '-0.02em' }}>{RQ('Поделиться программой', 'Share the program')}</h2><div className="text-[14px] t-sec mt-0.5 leading-snug" style={{ overflowWrap: 'anywhere' }}>{name}</div></div><SheetX onClose={onClose} /></div>
      {!ok ? <p role="alert" className="mt-4 text-[14px] leading-snug" style={{ color: 'var(--danger)' }}>{RQ('Эту программу не получится передать без потерь: в ней слишком длинные названия или больше 40 упражнений в тренировке. Сократите их и попробуйте снова.', 'This program can\'t be shared without losses: names are too long or a workout has over 40 exercises. Shorten them and try again.')}</p> : <>
      <QrBox text={url} />
      <p className="text-[14px] t-sec leading-snug text-center" style={{ textWrap: 'balance' }}>{RQ('Друг наводит камеру или получает ссылку. Ваши веса, записи и заметки не передаются.', 'Your friend scans it or gets the link. Your weights, logs and notes are not shared.')}</p>
      <div className={'mt-4 grid gap-2 ' + (canSend ? 'grid-cols-2' : 'grid-cols-1')}>
        <button onClick={copy} className="h-12 px-2 rounded-[var(--radius-control)] text-[15px] font-semibold flex items-center justify-center gap-1.5" style={canSend ? { ...btnBack, background: 'var(--bg-control)' } : btnPri}><Icon n="copy" size={16} />{canSend ? RQ('Скопировать', 'Copy') : RQ('Скопировать ссылку', 'Copy the link')}</button>
        {canSend && <button onClick={send} className="h-12 px-2 rounded-[var(--radius-control)] text-[15px] font-semibold flex items-center justify-center gap-1.5" style={btnPri}><Icon n="upload" size={16} />{RQ('Отправить', 'Send')}</button>}
      </div>
      <VersionNote v={ver} mine />
      <div className="mt-3 border-t border-[color:var(--border-subtle)] divide-y divide-[color:var(--border-subtle)]" onClick={ev => { if (see) tapClose(ev, () => setSee(false)); }}>
        <button onClick={() => setSee(o => !o)} aria-expanded={see} className="w-full min-h-12 flex items-center gap-3 text-start" style={tapStyle}><span className="flex-1 text-[15px] font-semibold">{RQ('Что получит друг', 'What your friend gets')}<span className="num block text-[13px] t-sec font-normal">{i18p("plural.workouts", sent.length)} · {i18p("plural.exercises", sent.reduce((t, d) => t + d.exercises.length, 0))}</span></span><span className="shrink-0 flex t-mut" style={{ transform: see ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span></button>
        <Reveal open={see}><div className="divide-y divide-[color:var(--border-subtle)]" onClick={ev => ev.stopPropagation()}><ShareDays prog={sent} /></div></Reveal>
      </div></>}
    </BottomSheet>
  );
}
const progShareName = (st, id) => { const i = progInfo(id, st); return i.custom && id === (st.progId || 'main') && st.progName ? st.progName : i.name; };
function ShareBtn({ st, id, wide }) {
  const [open, setOpen] = useState(false), pr = progOf(st, id);
  if (!pr.some(d => d.exercises.length)) return null;
  return (<>
    <button data-share="1" onClick={() => setOpen(true)} aria-label={RQ('Поделиться программой', 'Share the program')} className={wide ? 'w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2 bg-[var(--bg-control)] t-pri' : 'shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-[var(--bg-control)] t-sec'} style={btnBack}><Icon n="upload" size={wide ? 17 : 18} />{wide && RQ('Поделиться', 'Share')}</button>
    {open && <ShareSheet name={progShareName(st, id)} prog={pr} id={id} onClose={() => setOpen(false)} />}
  </>);
}
/* Вставить ссылку вручную: у приложения с экрана «Домой» на iPhone своя память, сама ссылка открывается в браузере */
const shareBus = { open: null };
function PasteLink({ quiet: soft }) {
  const [open, setOpen] = useState(false), [v, setV] = useState(''), [bad, setBad] = useState(false);
  const go = t => { const c = codeFrom(t); if (!c) { setBad(true); return; } setOpen(false); setV(''); setBad(false); if (shareBus.open) shareBus.open(c); };
  return (<>
    <button data-paste="1" onClick={() => setOpen(true)} className={soft ? 'w-full min-h-11 text-[14px] font-semibold t-sec' : 'w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2 bg-[var(--bg-card)]'} style={soft ? tapStyle : { ...btnBack, border: '1px solid var(--border-subtle)' }}>{!soft && <Icon n="link" size={17} />}{soft ? RQ('Есть ссылка на программу от друга?', 'Got a program link from a friend?') : RQ('Вставить ссылку на программу', 'Paste a program link')}</button>
    {open && <BottomSheet label={RQ('Программа по ссылке', 'Program from a link')} onClose={() => setOpen(false)}>
      <div className="flex items-start justify-between gap-3"><h2 className="text-[20px] font-bold leading-snug" style={{ letterSpacing: '-0.02em' }}>{RQ('Программа по ссылке', 'Program from a link')}</h2><SheetX onClose={() => setOpen(false)} /></div>
      <p className="mt-1 text-[14px] t-sec leading-snug">{RQ('Скопируйте сообщение или ссылку от друга и вставьте сюда.', 'Copy the message or link from your friend and paste it here.')}</p>
      <input id="share-in" enterKeyHint="go" onKeyDown={e => { if (e.key === 'Enter' && v.trim()) go(v); }} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label={RQ('Ссылка', 'Link')} placeholder="https://…" value={v} onChange={e => { const t = e.target.value; setV(t); setBad(false); if (t.length > 40 && codeFrom(t)) go(t); }} className="mt-3 w-full h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 t-pri" />
      {bad && <p role="alert" className="mt-2 text-[14px] leading-snug" style={{ color: 'var(--danger)' }}>{RQ('Здесь нет ссылки на программу. Скопируйте её целиком.', 'There is no program link here. Copy it in full.')}</p>}
      <button onClick={() => go(v)} disabled={!v.trim()} className="mt-3 w-full h-12 rounded-[var(--radius-control)] text-[15px] font-semibold" style={{ ...btnPri, opacity: v.trim() ? 1 : 0.4 }}>{RQ('Открыть', 'Open')}</button>
    </BottomSheet>}
  </>);
}
/* Друг открыл ссылку. first — приложение запущено впервые: программа становится активной сразу */
function IncomingSheet({ st, setSt, code, first, onClose, onStart, onGo }) {
  const r = useMemo(() => readShare(code), [code]);
  const [step, setStep] = useState(''), [rate, setRate] = useState(false), [tip, setTip] = useState(false);
  const have = useMemo(() => (r.err ? '' : sameProg(st, r.prog)), [r]);
  const ver = useMemo(() => (r.err ? null : versionDiff(r.origin, r.prog)), [r]);
  const cur = st.progId || 'main', name0 = r.name || i18t("My program"), name = ver ? name0 + ' · ' + RQ('изменена', 'edited') : name0, full = !have && customIds(st).length >= 8;
  const h = t => <h2 className="text-[22px] font-bold leading-snug" style={{ letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>{t}</h2>;
  const pri = 'h-12 px-2 rounded-[var(--radius-control)] text-[15px] font-semibold', chev = on => <span className="shrink-0 flex t-mut" style={{ transform: on ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={18} /></span>;
  const linkCopy = async () => notify(await copyText(shareUrl(code)) ? RQ('Ссылка скопирована', 'Link copied') : i18t("Couldn't copy"));
  if (r.err) return (
    <BottomSheet label={RQ('Программа по ссылке', 'Program from a link')} onClose={onClose}>
      {h(r.err === 'new' ? RQ('Нужна новая версия приложения', 'A newer app version is needed') : RQ('Ссылка повреждена', 'The link is damaged'))}
      <p className="mt-1 text-[15px] t-sec leading-snug">{r.err === 'new' ? RQ('В программе есть упражнения, которых у вас ещё нет. Обновите приложение и откройте ссылку снова.', 'The program has exercises you don\'t have yet. Update the app and open the link again.') : RQ('Похоже, она скопирована не целиком. Попросите друга отправить её ещё раз.', 'It looks like it was not copied in full. Ask your friend to send it again.')}</p>
      <button onClick={onClose} className={pri + ' mt-4 w-full'} style={btnPri}>{i18t("Got it")}</button>
    </BottomSheet>
  );
  const add = () => {
    const id = have || 'my-' + uid();
    if (first) { onStart(p => { const q = have ? p : addShared(p, id, name, r.prog); return { ...switchProgram(q, id), mode: q.mode === 'cardio' ? 'strength' : q.mode, guide: true }; }); return; }
    if (!have) setSt(p => addShared(p, id, name, r.prog));
    setStep(id);
  };
  if (step) return (
    <BottomSheet label={RQ('Программа добавлена', 'Program added')} onClose={onClose}>
      {h(RQ('Программа добавлена', 'Program added'))}
      <p className="mt-1 text-[15px] t-sec leading-snug">{cycleState(st).started ? RQ('Она в каталоге. Можно включить её сейчас: ваша текущая программа и все записи сохранятся.', 'It is in the catalog. You can switch to it now: your current program and all logs stay saved.') : RQ('Она в каталоге. Можно включить её сейчас или позже.', 'It is in the catalog. You can switch to it now or later.')}</p>
      <div className="mt-4 grid grid-cols-2 gap-2"><button onClick={onClose} className={pri} style={{ ...btnBack, background: 'var(--bg-control)' }}>{RQ('Позже', 'Later')}</button><button onClick={() => { setSt(p => switchProgram(p, step)); notify(i18t("Active program: {{name}}", { name })); onGo(); }} className={pri} style={btnPri}>{RQ('Включить', 'Switch to it')}</button></div>
    </BottomSheet>
  );
  const nEx = r.prog.reduce((t, d) => t + d.exercises.length, 0);
  return (
    <BottomSheet label={RQ('С вами поделились программой', 'A program was shared with you')} onClose={onClose} solid={first} top={first && window.innerHeight >= 740 ? <div className="absolute left-0 right-0 top-0 gutter" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 28px)' }}><div className="mx-auto max-w-md"><h1 className="h1">GymOtrYAd</h1><p className="mt-1 text-[15px] t-sec leading-snug" style={{ textWrap: 'balance' }}>{RQ('Дневник тренировок: ведёт по подходам и подсказывает вес. Без регистрации.', 'A workout diary that guides you set by set and suggests the weight. No sign-up.')}</p></div></div> : null}>
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-[13px] t-sec">{RQ('С вами поделились программой', 'A program was shared with you')}</div>{h(name)}<div className="num text-[14px] t-sec mt-0.5 leading-snug">{i18p("plural.workouts", r.prog.length)} · {i18p("plural.exercises", nEx)} · {i18t("~{{m}} min", { m: estMins(r.prog) })}</div></div>{!first && <SheetX onClose={onClose} />}</div>
      <VersionNote v={ver} />
      <div className="mt-3 divide-y divide-[color:var(--border-subtle)]" data-indays={r.prog.length}>
        <ShareDays prog={r.prog} />
        <div onClick={ev => { if (rate) tapClose(ev, () => setRate(false)); }}>
          <button onClick={() => setRate(o => !o)} aria-expanded={rate} className="w-full min-h-12 flex items-center gap-3 text-start" style={tapStyle}><span className="flex-1 text-[15px] font-semibold">{RQ('Оценка программы', 'Program rating')}</span>{chev(rate)}</button>
          <Reveal open={rate}><div className="pb-3"><ScaleList prog={r.prog} st={st} /></div></Reveal>
        </div>
        {isIOS() && !isStandalone() && <div onClick={ev => { if (tip) tapClose(ev, () => setTip(false)); }}>
          <button onClick={() => setTip(o => !o)} aria-expanded={tip} className="w-full min-h-12 py-2 flex items-center gap-3 text-start" style={tapStyle}><span className="flex-1 text-[14px] t-sec leading-snug">{RQ('Приложение на экране «Домой»?', 'App on your Home Screen?')}</span>{chev(tip)}</button>
          <Reveal open={tip}><div className="pb-3"><p className="text-[14px] t-sec leading-snug">{RQ('У него своя память, отсюда программа туда не попадёт. Скопируйте ссылку и вставьте её там: «Программа» → «Каталог» → «Вставить ссылку на программу». При первом запуске это внизу под «Ещё программы».', 'It has its own storage, so the program won\'t get there from here. Copy the link and paste it there: Program → Catalog → Paste a program link. On the first launch it is under “More programs”.')}</p><button onClick={linkCopy} className="mt-2 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5 bg-[var(--bg-control)]" style={btnBack}><Icon n="copy" size={15} />{RQ('Скопировать ссылку', 'Copy the link')}</button></div></Reveal>
        </div>}
      </div>
      {have && !first ? (<>
        <p className="mt-3 text-[14px] t-sec leading-snug">{have === cur ? RQ('Это ваша текущая программа.', 'This is your current program.') : tpl(RQ('Она у вас уже есть: «{n}».', 'You already have it: “{n}”.'), { n: progShareName(st, have) })}</p>
        <div className={'mt-3 grid gap-2 ' + (have === cur ? 'grid-cols-1' : 'grid-cols-2')}><button onClick={onClose} className={pri} style={have === cur ? btnPri : { ...btnBack, background: 'var(--bg-control)' }}>{have === cur ? i18t("Got it") : RQ('Не сейчас', 'Not now')}</button>{have !== cur && <button onClick={() => { setSt(p => switchProgram(p, have)); notify(i18t("Active program: {{name}}", { name: progShareName(st, have) })); onGo(); }} className={pri} style={btnPri}>{RQ('Включить', 'Switch to it')}</button>}</div>
      </>) : (<>
        {full && <p role="alert" className="mt-3 text-[14px] leading-snug" style={{ color: 'var(--danger)' }}>{i18t("You can keep up to 8 of your own programs. Delete one first.")}</p>}
        <div className={'mt-3 grid gap-2 ' + (first ? 'grid-cols-1' : 'grid-cols-2')}>
          {!first && <button onClick={onClose} className={pri} style={{ ...btnBack, background: 'var(--bg-control)' }}>{RQ('Не сейчас', 'Not now')}</button>}
          <button onClick={add} disabled={full} data-add="1" className={pri} style={{ ...btnPri, opacity: full ? 0.4 : 1 }}>{first ? RQ('Начать с этой программой', 'Start with this program') : RQ('Добавить себе', 'Add it')}</button>
          {first && <button onClick={onClose} className="min-h-11 text-[14px] font-semibold t-sec" style={tapStyle}>{RQ('Выбрать другую', 'Choose another one')}</button>}
        </div>
      </>)}
    </BottomSheet>
  );
}
/* Код из адреса: забираем один раз и сразу убираем из строки, чтобы обновление страницы не открывало окно снова */
const takeShare = () => { try { const c = /^#p=/.test(location.hash) ? codeFrom(location.hash) || 'x' : ''; if (c) window.history.replaceState(window.history.state, '', location.pathname + location.search); return c; } catch (e) { quiet(e); return ''; } };

