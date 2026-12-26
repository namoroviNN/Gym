/* ---------- Написать автору ----------
   Сервера нет: приложение готовит текст, а отправляет его сам человек — в чат автора в Telegram или почтой. Тренировки в сообщение не попадают */
const FB = { kind: 'idea', text: '' };
const FB_KINDS = { idea: () => RQ('Идея', 'Idea'), hard: () => RQ('Неудобно', 'Inconvenient'), bug: () => RQ('Ошибка', 'Bug') };
/* Телефон и система: iPhone точную модель не сообщает, Android — если браузер разрешит */
const phoneInfo = async () => {
  const u = navigator.userAgent || ''; let s = '';
  try { const d = navigator.userAgentData; if (d && d.getHighEntropyValues) { const h = await d.getHighEntropyValues(['model', 'platformVersion']); s = [h.model, d.platform + (h.platformVersion ? ' ' + String(h.platformVersion).split('.')[0] : '')].filter(Boolean).join(', '); } } catch (e) { quiet(e); }
  if (!s) { const i = /(iPhone|iPad)[^)]*? OS (\d+)[_.](\d+)/.exec(u), a = /Android (\d+)[^;)]*;? ?([^;)]*)/.exec(u); const v = /Version\/(\d+)\.(\d+)/.exec(u); s = i ? i[1] + ', iOS ' + (v && +v[1] > +i[2] ? v[1] + '.' + v[2] : i[2] + '.' + i[3]) : a ? [a[2].replace(/ Build.*/, '').trim(), 'Android ' + a[1]].filter(x => x && x !== 'K').join(', ') : (/Mac|Windows|Linux/.exec(u) || ['?'])[0]; }
  return s;
};
const fbText = (st, kind, text, phone, max) => {
  const head = FB_KINDS[kind]() + '\n\n' + String(text).trim() + '\n\n— — —\n' + ['GymOtrYAd ' + APP.version, phone, window.innerWidth + '×' + window.innerHeight, CUR.code, isStandalone() ? RQ('с экрана «Домой»', 'from the Home Screen') : RQ('в браузере', 'in a browser'), isSimple(st) ? RQ('простой режим', 'simple mode') : RQ('продвинутый режим', 'advanced mode')].join(' · ');
  return kind === 'bug' ? (head + '\n\n' + errReport(st, '', '')).slice(0, max) : head.slice(0, max);
};
function FeedbackCard({ st }) {
  const [open, setOpen] = useState(false);
  return (<>
    <button data-fb="1" onClick={() => setOpen(true)} className={cardCls + ' w-full p-4 flex items-center gap-3 text-start'} style={tapStyle}>
      <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="mail" size={18} /></span>
      <span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold">{RQ('Написать автору', 'Write to the author')}</span><span className="block text-[13px] t-sec leading-snug">{RQ('Идея, неудобство или ошибка', 'An idea, something awkward or a bug')}</span></span>
      <span className="shrink-0 flex t-mut"><Icon n="right" size={16} /></span>
    </button>
    {open && <FeedbackSheet st={st} onClose={() => setOpen(false)} />}
  </>);
}
function FeedbackSheet({ st, onClose }) {
  const [kind, setKind] = useState(FB.kind), [text, setText] = useState(FB.text), [phone, setPhone] = useState(''), [show, setShow] = useState(false), [msg, setMsg] = useState('');
  useEffect(() => { let off = false; phoneInfo().then(x => { if (!off) setPhone(x); }); return () => { off = true; }; }, []);
  /* набранное не теряется, если окно закрыли */
  useEffect(() => { FB.kind = kind; FB.text = text; }, [kind, text]);
  const ready = text.trim().length > 2 || kind === 'bug', full = fbText(st, kind, text, phone, 14000);
  const mail = 'mailto:' + APP.email + '?subject=' + encodeURIComponent('GymOtrYAd: ' + FB_KINDS[kind]()) + '&body=' + encText(fbText(st, kind, text, phone, 1500));
  const ph = kind === 'idea' ? RQ('Что хотелось бы добавить или изменить?', 'What would you like to add or change?') : kind === 'hard' ? RQ('Что искали и где запутались?', 'What were you looking for and where did you get lost?') : RQ('Что вы нажали и что пошло не так?', 'What did you press and what went wrong?');
  const pri = 'h-12 px-2 rounded-[var(--radius-control)] text-[15px] font-semibold flex items-center justify-center gap-1.5';
  return (
    <BottomSheet label={RQ('Написать автору', 'Write to the author')} onClose={onClose}>
      <div className="flex items-start justify-between gap-3"><h2 className="text-[20px] font-bold leading-snug" style={{ letterSpacing: '-0.02em' }}>{RQ('Написать автору', 'Write to the author')}</h2><SheetX onClose={onClose} /></div>
      <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }} role="radiogroup" aria-label={RQ('О чём', 'About')}>
        {Object.keys(FB_KINDS).map(k => <button key={k} role="radio" aria-checked={k === kind} onClick={() => setKind(k)} className="h-10 px-1 rounded-[var(--radius-control)] text-[14px] font-semibold truncate" style={{ ...tapStyle, background: k === kind ? 'var(--accent-soft)' : 'var(--bg-control)', color: k === kind ? 'var(--accent)' : 'var(--text-secondary)' }}>{FB_KINDS[k]()}</button>)}
      </div>
      <textarea id="fb-text" rows={4} maxLength={1000} value={text} onChange={e => { setText(e.target.value); setMsg(''); }} aria-label={ph} placeholder={ph} className="mt-2 block w-full rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 leading-snug t-pri resize-none" />
      <button onClick={() => setShow(o => !o)} aria-expanded={show} className="mt-1 w-full min-h-10 flex items-center gap-2 text-start text-[13px] t-sec leading-snug" style={tapStyle}><span className="flex-1">{kind === 'bug' ? RQ('Добавятся версия, телефон и журнал ошибок. Тренировки не отправляются', 'Version, phone and error log are added. Workouts are not sent') : RQ('Добавятся версия и телефон. Тренировки не отправляются', 'Version and phone are added. Workouts are not sent')}</span><span className="shrink-0 flex" style={{ transform: show ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={15} /></span></button>
      <Reveal open={show}><pre data-fbtext="1" className="mb-1 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 text-[13px] t-sec leading-snug" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxHeight: 180, overflow: 'hidden auto' }}>{show ? full : ''}</pre></Reveal>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <a href={ready ? mail : undefined} aria-disabled={!ready} role="button" data-fbmail="1" onClick={ev => { if (!ready) { ev.preventDefault(); return; } setMsg(tpl(RQ('Если почта не открылась, напишите на {e}', 'If your mail app didn\'t open, write to {e}'), { e: APP.email })); }} className={pri} style={{ ...btnBack, background: 'var(--bg-control)', color: 'var(--text-primary)', opacity: ready ? 1 : 0.4, textDecoration: 'none' }}><Icon n="mail" size={16} />{RQ('Почта', 'Email')}</a>
        <a href={ready ? tgUrl(full) : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!ready} role="button" data-fbtg="1" onClick={ev => { if (!ready) { ev.preventDefault(); return; } copyText(full.slice(0, 4000)).then(ok => setMsg(tgNote(ok))); }} className={pri} style={{ ...btnPri, opacity: ready ? 1 : 0.4, textDecoration: 'none' }}><Icon n="send" size={16} />Telegram</a>
      </div>
      {msg && <p role="status" className="mt-2 text-[14px] t-sec leading-snug select-text" style={{ overflowWrap: 'anywhere' }}>{msg}</p>}
    </BottomSheet>
  );
}

