function getDownloads() {
  const fallback = () => (topLevel() ? localDownloads : null);
  try {
    if (window.claude && window.claude.use) return window.claude.use('downloads').then(d => d || fallback()).catch(() => fallback());
  } catch (e) { quiet(e); }
  return Promise.resolve(fallback());
}
const isIOS = () => { try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; } };
const isStandalone = () => { try { return navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); } catch (e) { return false; } };
/* ---------- Экран «Домой» на iPhone ----------
   Где кнопка «Поделиться», зависит от браузера: с Safari 26 она под «•••», раньше стояла внизу. Версию берём из Version/: номер системы Safari больше не меняет.
   app — браузер внутри другого приложения: оттуда на экран «Домой» не добавить */
const iosBrowser = () => {
  const u = navigator.userAgent || '';
  if (!/Safari\//.test(u) || /Telegram|Instagram|FBA[NV]|Line\//i.test(u)) return 'app';
  if (/CriOS|FxiOS|EdgiOS|OPT\/|GSA\//.test(u) || !/iPhone|iPod/.test(u)) return 'other';
  return +(/Version\/(\d+)/.exec(u) || [0, 26])[1] >= 26 ? 'new' : 'old';
};
const homeSteps = copy => {
  const b = iosBrowser();
  return [
    ...(b === 'app' ? [RQ('Откройте эту страницу в Safari: из этого приложения на экран «Домой» не добавить', 'Open this page in Safari: it can\'t be added to the Home Screen from this app')] : []),
    b === 'old' ? i18t("Tap Share at the bottom of Safari.").replace(/\.$/, '') : b === 'other' ? RQ('Нажмите «Поделиться» у строки адреса', 'Tap Share next to the address bar') : RQ('Нажмите «•••» рядом со строкой адреса, затем «Поделиться»', 'Tap “•••” next to the address bar, then Share'),
    RQ('Прокрутите список и выберите «На экран „Домой“»', 'Scroll down the list and choose “Add to Home Screen”'),
    copy ? RQ('Откройте GymOtrYAd по новой иконке и нажмите «Загрузить копию»', 'Open GymOtrYAd from the new icon and tap “Load a backup”') : RQ('Откройте GymOtrYAd по новой иконке и начните там', 'Open GymOtrYAd from the new icon and start there'),
  ];
};
const StepList = ({ items }) => <ol className="space-y-2.5">{items.map(([t, extra], i) => <li key={i} className="flex gap-2.5"><span className="shrink-0 w-6 h-6 rounded-full text-[13px] font-bold num flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{i + 1}</span><div className="min-w-0 text-[15px] leading-snug pt-0.5">{t}{extra}</div></li>)}</ol>;
/* Строка на первом экране: у приложения с экрана «Домой» своя память, поэтому начать лучше сразу там. Только iPhone в браузере */
function HomeHint() {
  const [open, setOpen] = useState(false), [msg, setMsg] = useState('');
  if (!isIOS() || isStandalone() || !topLevel()) return null;
  const b = iosBrowser(), link = window.location.origin + window.location.pathname;
  const copyBtn = <button data-homecopy="1" onClick={async () => setMsg(await copyText(link) ? RQ('Ссылка скопирована', 'Link copied') : link)} className="mt-1.5 h-9 px-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={btnSoft}><Icon n="link" size={15} />{RQ('Скопировать ссылку', 'Copy link')}</button>;
  return (<>
    <button data-homehint="1" onClick={() => setOpen(true)} aria-haspopup="dialog" className="w-full min-h-11 mb-2 px-1 flex items-center gap-2.5 text-start" style={tapStyle}>
      <span className="shrink-0 flex" style={{ color: 'var(--accent)' }}><Icon n="phone" size={20} /></span>
      <span className="flex-1 min-w-0 text-[14px] t-sec leading-snug" style={{ textWrap: 'balance' }}>{RQ('На экране «Домой» записи хранятся надёжнее', 'Records are kept more safely on the Home Screen')}</span>
      <span className="shrink-0 text-[14px] font-semibold" style={{ color: 'var(--accent)' }}>{RQ('Добавить', 'Add')}</span>
    </button>
    {open && <BottomSheet label={RQ('На экран «Домой»', 'Add to Home Screen')} onClose={() => setOpen(false)}>
      <div className="flex items-start justify-between gap-3"><h2 className="text-[20px] font-bold leading-snug" style={{ letterSpacing: '-0.02em' }}>{RQ('На экран «Домой»', 'Add to Home Screen')}</h2><SheetX onClose={() => setOpen(false)} /></div>
      <p className="mt-1 mb-4 text-[14px] t-sec leading-snug">{RQ('У приложения на экране «Домой» своя память, поэтому добавьте его до первой тренировки.', 'The Home Screen app has its own storage, so add it before the first workout.')}</p>
      <StepList items={homeSteps(false).map((t, i) => [t, b === 'app' && i === 0 ? copyBtn : null])} />
      {msg && <p role="status" className="mt-2 text-[14px] t-sec select-text" style={{ overflowWrap: 'anywhere' }}>{msg}</p>}
      {b !== 'app' && <p className="mt-3.5 text-[13px] t-mut leading-snug">{RQ('Открыли ссылку из Telegram? Сначала откройте её в Safari.', 'Opened the link from Telegram? Open it in Safari first.')}</p>}
      <button onClick={() => setOpen(false)} className="mt-4 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px]" style={btnPri}>{i18t("Got it")}</button>
    </BottomSheet>}
  </>);
}
const SAFE_KEY = 'smart-training-diary-safety';
const readSafe = () => { try { const v = JSON.parse(localStorage.getItem(SAFE_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
const entriesTotal = state => (state.cardio || []).length + (state.body || []).length + (state.girth || []).length + countWorkouts(state);
function backupState(state, bk) {
  const n = entriesTotal(state);
  const days = bk ? Math.max(0, Math.floor((Date.now() - bk.at) / 86400000)) : null;
  const due = bk ? (days >= 14 || n - bk.count >= 5) : n >= 5;
  return { n, days, due, fresh: n - (bk ? bk.count : 0) };
}
/* Что показать сверху «Дневника»: установка на экран «Домой» (iPhone в Safari) или напоминание о копии */
function safetyNeed(state, env) {
  const now = env.now || Date.now(), sn = env.snooze || {};
  const hasData = entriesTotal(state) > 0 || Object.values(state.logs || {}).some(l => ((l && l.sets) || []).some(x => x && x.done));
  if (env.ios && !env.standalone && env.top && hasData && !(sn.install > now)) return 'install';
  const b = backupState(state, env.bk);
  if (b.due && !(sn.backup > now)) return 'backup';
  return null;
}
function SafetyCard({ st, onChange }) {
  const [snooze, setSnooze] = useState(readSafe);
  const [bk, setBk] = useState(readBk);
  const [dl, setDl] = useState(null);
  const [steps, setSteps] = useState(false);
  const [msg, setMsg] = useState('');
  const [canInstall, setCanInstall] = useState(!!installBus.ev);
  useEffect(() => { let o = false; getDownloads().then(d => { if (!o) setDl(d); }).catch(() => {}); return () => { o = true; }; }, []);
  useEffect(() => { const f = () => setCanInstall(!!installBus.ev); installBus.subs.push(f); f(); return () => { installBus.subs = installBus.subs.filter(x => x !== f); }; }, []);
  const need = safetyNeed(st, { ios: isIOS(), standalone: isStandalone(), top: topLevel(), bk, snooze });
  const androidInstall = !need && canInstall && !isStandalone() && !(snooze.install > Date.now()) && entriesTotal(st) > 0;
  if (!need && !androidInstall) return null;
  const later = k => { const v = { ...readSafe(), [k]: Date.now() + 7 * 86400000 }; try { localStorage.setItem(SAFE_KEY, JSON.stringify(v)); } catch (e) { quiet(e); } setSnooze(v); if (onChange) onChange(); };
  const saveCopy = async () => {
    if (!dl) { setMsg(i18t("Saving files isn't available here. Use More → Backup.")); return; }
    const text = JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: st }, null, 2);
    try {
      const r = await dl.save({ filename: 'gymotryad-backup-' + today() + '.json', data: text });
      const at = Date.now(), count = entriesTotal(st);
      try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date(at).toISOString(), lastBackupWorkoutsCount: count })); } catch (e) { quiet(e); }
      setBk({ at, count });
      if (onChange) onChange();
      notify(r && r.status === 'shared' ? i18t("Backup shared") : i18t("Backup saved"));
    } catch (e) { setMsg(e && e.code === 'declined' ? i18t("Save cancelled") : i18t("Couldn't save the file here")); }
  };
  const doInstall = async () => { const ev = installBus.ev; if (!ev) return; try { await ev.prompt(); await ev.userChoice; } catch (e) { quiet(e); } installBus.ev = null; setCanInstall(false); };
  const b = backupState(st, bk);
  const icon = <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n={need === 'backup' ? 'download' : 'warn'} size={17} /></span>;
  if (need === 'install') return (
    <section className={cardCls + " p-4"} style={{ border: '1px solid var(--border-accent)' }} aria-label={i18t("Protect your workouts")}>
      <div className="flex items-start gap-3">{icon}<div className="flex-1 min-w-0">
        <h2 className="text-[16px] font-semibold">{i18t("Protect your workouts")}</h2>
        <p className="text-[14px] t-sec leading-snug mt-0.5">{i18t("Safari may delete a website's data if you don't open it for 7 days. Add GymOtrYAd to the Home Screen: there your records are kept reliably.")}</p>
      </div></div>
      <div className={'fold' + (steps ? ' open' : '')} aria-hidden={!steps}><div className="fold-in"><div className="mt-3"><StepList items={[
        [i18t("Save a backup first: the Home Screen app has its own storage."), <button key="b" onClick={saveCopy} className="mt-1.5 h-9 px-3 rounded-full text-[13px] font-semibold flex items-center gap-1.5" style={btnSoft}><Icon n="download" size={15} />{i18t("Save backup")}</button>],
        ...homeSteps(true).map(t => [t, null]),
      ]} /></div></div></div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => setSteps(v => !v)} aria-expanded={steps} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{steps ? i18t("Hide steps") : i18t("How to install")}</button>
        <button onClick={() => later('install')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Later")}</button>
      </div>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </section>
  );
  if (androidInstall) return (
    <section className={cardCls + " p-4"} aria-label={i18t("Install GymOtrYAd")}>
      <div className="flex items-start gap-3">{icon}<div className="flex-1 min-w-0">
        <h2 className="text-[16px] font-semibold">{i18t("Install GymOtrYAd")}</h2>
        <p className="text-[14px] t-sec leading-snug mt-0.5">{i18t("As an app it opens faster, works offline and keeps your data more reliably.")}</p>
      </div></div>
      <div className="flex gap-2 mt-3">
        <button onClick={doInstall} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Install")}</button>
        <button onClick={() => later('install')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Later")}</button>
      </div>
    </section>
  );
  return (
    <section className={cardCls + " p-4"} aria-label={i18t("Time to save a backup")}>
      <div className="flex items-start gap-3">{icon}<div className="flex-1 min-w-0">
        <h2 className="text-[16px] font-semibold">{i18t("Time to save a backup")}</h2>
        <p className="text-[14px] t-sec leading-snug mt-0.5 num">{!bk ? i18t("{{n}} entries and no backup yet. One file keeps everything safe if the phone is lost or reset.", { n: b.n }) : b.days >= 14 ? i18t("Last backup was {{d}} days ago.", { d: b.days }) : i18t("New entries since the last backup: {{n}}.", { n: b.fresh })}</p>
      </div></div>
      <div className="flex gap-2 mt-3">
        <button onClick={saveCopy} className="flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={btnPri}><Icon n="download" size={16} />{i18t("Save backup")}</button>
        <button onClick={() => later('backup')} className="h-10 px-4 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)] t-sec" style={tapStyle}>{i18t("Later")}</button>
      </div>
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </section>
  );
}

