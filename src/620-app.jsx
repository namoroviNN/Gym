function App() {
  useLang();
  useEffect(() => { installExitGhosts(); installSegGlide(); installBack(); }, []);
  useEnterDone();
  const [st, setSt] = useState(load);
  UNIT.sys = st.units === 'imperial' ? 'imperial' : 'metric';
  applyPer(st.per);
  TIME.k = paceOf(st).k;
  STX.m = st.stall && typeof st.stall === 'object' ? st.stall : null;
  DLX.set = dlKeys(st); DLX.ids = new Set(st.program.flatMap(d => exsAll(d).map(e => e.id)));
  const [tab, setTab] = useState('log');
  const [onb, setOnb] = useState(isFirstRun);
  /* программа, которой поделились: из адреса при запуске, из новой ссылки в открытом приложении или вставленная вручную */
  const [shared, setShared] = useState('');
  useEffect(() => { const f = () => { const c = takeShare(); if (c) setShared(c); }; f(); shareBus.open = setShared; window.addEventListener('hashchange', f); return () => { shareBus.open = null; window.removeEventListener('hashchange', f); }; }, []);
  const sw = useStopwatch();
  const cyc = useSetCycle();
  const [last, setLast] = useState(null);
  useEffect(() => { window.__booted = true; window.__appV = APP.version; }, []);
  const hadSaved = useRef(hasSaved());
  /* Запись с короткой задержкой (быстрее отклик на нажатия), при сворачивании или закрытии — сразу */
  const saveT = useRef(0), stSave = useRef(st);
  stSave.current = st;
  const [saveBad, setSaveBad] = useState(false);
  /* Пришло состояние из другой копии дневника (или объединённое с ней): snap — что было на экране, out — что показать.
     Правки, сделанные за это мгновение, не теряем. «Отменить» остаётся: чужие изменения сделаны после действия, она их не тронет */
  const [syncN, setSyncN] = useState(0), told = useRef(0), adopt = useRef(null);
  adopt.current = (snap, out) => {
    if (undoRef.current && !undoRef.current.aft) undoRef.current.aft = snap;
    stSave.current = out; wDone.current = null;
    setSt(cur => (cur === snap ? out : joinStates(snap, cur, out)));
    if (progKey(snap) !== progKey(out)) { setSyncN(n => n + 1); setLast(null); }
    try { if (localStorage.getItem(ONB_KEY)) setOnb(false); } catch (e) { quiet(e); }
    if (Date.now() - told.current > 10 * 60e3) { told.current = Date.now(); notify(RQ('Подхвачены изменения из другого окна дневника', 'Picked up changes from another diary window')); }
  };
  useEffect(() => {
    const f = e => {
      if (document.visibilityState === 'hidden' || (e && e.type === 'storage' && e.key !== KEY)) return;
      try { const snap = stSave.current, out = VAULT.pull(snap); if (out !== snap) adopt.current(snap, out); } catch (x) { logErr('sync', x); }
    };
    window.addEventListener('storage', f); window.addEventListener('focus', f); window.addEventListener('pageshow', f); document.addEventListener('visibilitychange', f);
    return () => { window.removeEventListener('storage', f); window.removeEventListener('focus', f); window.removeEventListener('pageshow', f); document.removeEventListener('visibilitychange', f); };
  }, []);
  /* пока открыто знакомство, ничего не пишем: закрыли на первом экране — при следующем запуске оно начнётся сначала */
  const onbNow = useRef(onb); onbNow.current = onb;
  const flushSave = useRef(() => {
    clearTimeout(saveT.current); saveT.current = 0;
    if (onbNow.current) return;
    const snap = stSave.current, put = () => { const out = VAULT.save(snap); if (out !== snap) adopt.current(snap, out); };
    try { put(); setSaveBad(false); } catch (e) {
      /* места нет: ужимаем журнал программы до трёх точек и пробуем ещё раз */
      try { const a = JSON.parse(localStorage.getItem(PH_KEY) || '[]'); if (Array.isArray(a) && a.length > 3) localStorage.setItem(PH_KEY, JSON.stringify(a.slice(-3))); put(); setSaveBad(false); logErr('save-retry', e); }
      catch (e2) { logErr('save', e2); setSaveBad(true); }
    }
  });
  useEffect(() => { clearTimeout(saveT.current); saveT.current = setTimeout(flushSave.current, 350); }, [st, onb]);
  /* журнал программы: точка при запуске новой версии и через 3 с после последней правки (чтобы набор названия не плодил записей) */
  const phT = useRef(0), phOff = !!st.demo;
  useEffect(() => { if (!phOff) pushPH(stSave.current, 'upd'); }, []);
  useEffect(() => { if (phOff) return; clearTimeout(phT.current); phT.current = setTimeout(() => { phT.current = 0; pushPH(stSave.current, 'edit'); }, 3000); return () => clearTimeout(phT.current); }, [st.program, st.progId]);
  useEffect(() => {
    const f = () => { if (saveT.current) flushSave.current(); if (phT.current && !stSave.current.demo) { clearTimeout(phT.current); phT.current = 0; pushPH(stSave.current, 'edit'); } };
    const v = () => { if (document.visibilityState === 'hidden') f(); };
    window.addEventListener('pagehide', f); document.addEventListener('visibilitychange', v); window.addEventListener('beforeunload', f);
    return () => { window.removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', v); window.removeEventListener('beforeunload', f); };
  }, []);
  const mirrorT = useRef(0), restoreDone = useRef(hadSaved.current);
  const wDone = useRef(null), autoT = useRef(0);
  useEffect(() => {
    let n = 0; try { n = countWorkouts(st); } catch (e) { quiet(e); }
    if (wDone.current === null) { wDone.current = n; return; }
    if (n > wDone.current) { clearTimeout(autoT.current); const snap = st; autoT.current = setTimeout(() => { autoBackup(snap); }, 1500); }
    wDone.current = n;
  }, [st]);
  const [mirrorTick, setMirrorTick] = useState(0);
  useEffect(() => {
    if (!restoreDone.current) return;
    clearTimeout(mirrorT.current);
    mirrorT.current = setTimeout(() => { IDB.set('state', JSON.stringify(st)).then(() => { STORE.mirror = true; }).catch(() => {}); }, 800);
    return () => clearTimeout(mirrorT.current);
  }, [st, mirrorTick]);
  useEffect(() => {
    try { if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(v => { STORE.persisted = v; if (!v && navigator.storage.persist) navigator.storage.persist().then(x => { STORE.persisted = x; }).catch(() => {}); }).catch(() => {}); } catch (e) { quiet(e); }
    if (hadSaved.current) return;
    let off = false;
    const done = () => { restoreDone.current = true; setMirrorTick(x => x + 1); };
    IDB.get('state').then(raw => {
      if (off) return;
      if (!raw) return done();
      try {
        const p = JSON.parse(raw);
        if (!(p && Array.isArray(p.program) && p.program.length && p.logs)) return done();
        const anyData = Object.keys(p.logs).length || (p.cardio || []).length || (p.body || []).length;
        if (!anyData) return done();
        restoreDone.current = true;
        setSt(sane(renameOld(migrate({ ...defaultState(), ...p, v: p.v || 1 }))));
        setOnb(false);
        try { localStorage.setItem(ONB_KEY, '1'); } catch (e) { quiet(e); }
        notify(i18t("Your data was restored from the browser's backup storage"));
      } catch (e) { done(); }
    }).catch(() => done());
    return () => { off = true; };
  }, []);
  const color = ACCENT;
  const [toast, setToast] = useState(null);
  const tRef = useRef(0), stRef = useRef(st), undoRef = useRef(null);
  stRef.current = st;
  /* подходы сдвинулись: идущий подход и последний сделанный помнят номера, обновляем их вместе */
  const moveSets = (id, f) => { cyc.move(id, f); setLast(l => { const n = l && l.id === id ? f(l.i) : undefined; return n === undefined || n === l.i ? l : n < 0 ? null : { id, i: n }; }); };
  /* вернуть то, что изменило действие (was → aft), и оставить всё, что сделано после него */
  const takeBack = useRef(null);
  takeBack.current = (was, aft) => {
    const now = stSave.current, why = {}, out = undoState(was, aft || now, now, why);
    if (why.done) notify(RQ('Подход уже сделан, поэтому отменить нельзя', 'A set is already done, so this can\'t be undone'));
    if (out === now) return;
    if (out.cycle === now.cycle && out.week === now.week) new Set([cyc.ex, (cyc.target || {}).id, (last || {}).id, ...Object.keys(out.logs).filter(k => out.logs[k] !== now.logs[k] && k.indexOf(lk(now.cycle, now.week, '')) === 0).map(k => k.split('|')[2])]).forEach(id => {
      if (!id) return;
      const a = getSets(now.logs, now.cycle, now.week, id), b = getSets(out.logs, out.cycle, out.week, id); if (a.length === b.length) return;
      const to = pairSeq(a, b), nw = b.findIndex((_, k) => !to.includes(k)); moveSets(id, k => to[k]);
      if (nw >= 0) { FRESH.k = id + ':' + nw; FRESH.t = Date.now(); }
    });
    setSt(cur => (cur === now ? out : undoState(was, aft || now, cur)));
  };
  useEffect(() => {
    const hide = () => { const u = undoRef.current; if (u && u.wait) showUndo(u); else { undoRef.current = null; setToast(null); } };
    const put = (x, ms) => { clearTimeout(tRef.current); setToast(x); tRef.current = setTimeout(hide, ms); };
    const showUndo = u => {
      const ms = u.left; u.wait = false; u.till = Date.now() + ms;
      put({ m: u.m, k: u.k, undo: () => { clearTimeout(tRef.current); undoRef.current = null; setToast(null); takeBack.current(u.was, u.aft); } }, ms);
    };
    /* сообщение поверх «Отменить»: она вернётся, когда его прочитают. Длинное сообщение читают дольше */
    toastBus.fn = m => {
      const u = undoRef.current; if (u && !u.wait) { u.left = Math.max(2500, u.till - Date.now()); u.wait = true; }
      put({ m, k: Date.now() }, Math.min(4500, Math.max(2000, 1200 + String(m).length * 45)));
    };
    /* aft снимаем перед следующим касанием или вводом: всё, что поменялось до него само, — последствия действия */
    const seal = () => { const u = undoRef.current; if (u && !u.aft) u.aft = stRef.current; };
    const evs = ['pointerdown', 'keydown', 'click', 'input'];
    evs.forEach(e => window.addEventListener(e, seal, true));
    toastBus.undo = m => { const u = { m, k: Date.now(), was: stRef.current, aft: null, left: String(m).length > 60 ? 8000 : 5000 }; undoRef.current = u; showUndo(u); };
    toastBus.back = (was, aft) => takeBack.current(was, aft);
    toastBus.drop = () => { if (undoRef.current) { undoRef.current = null; clearTimeout(tRef.current); setToast(null); } };
    return () => { toastBus.fn = null; toastBus.undo = null; toastBus.back = null; toastBus.drop = null; clearTimeout(tRef.current); evs.forEach(e => window.removeEventListener(e, seal, true)); };
  }, []);
  const offNote = useOffNote(!!toast);
  const cardioMode = st.mode === 'cardio', bothMode = st.mode === 'both';
  const t = tab === 'more' ? 'more'
    : cardioMode ? (tab === 'out' ? 'out' : tab.indexOf('c-') === 0 && tab !== 'c-stats' ? tab : 'c-log')
    : bothMode ? (tab === 'c-log' ? 'log' : tab === 'c-stats' ? 'stats' : tab)
    : (tab.indexOf('c-') === 0 ? 'log' : tab);
  const [todaySeg, setTodaySegRaw] = useState(() => { try { return localStorage.getItem('diary-today-seg') === 'cardio' ? 'cardio' : 'str'; } catch (e) { return 'str'; } });
  const setTodaySeg = v => { setTodaySegRaw(v); try { localStorage.setItem('diary-today-seg', v); } catch (e) { quiet(e); } };
  const todayCardio = bothMode && t === 'log' && todaySeg === 'cardio';
  const gymLog = t === 'log' && !todayCardio;
  const underway = cyc.phase === 'work' || (sw.running && sw.sec <= REST_MAX) || guideLive(st), training = gymLog && underway;
  useAwake(training && st.awake !== false);
  /* «Назад»: с любой вкладки — на первую, с первой — выход; посреди тренировки сначала переспросим */
  const home = cardioMode ? 'c-log' : 'log', [leave, setLeave] = useState(false);
  useBack(() => { setTab(home); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }, t !== home && !onb, 0);
  useBack(() => { notify(RQ('Тренировка идёт. Нажмите «Назад» ещё раз, чтобы выйти', 'Workout in progress. Press Back again to exit')); setLeave(true); }, underway && !leave && !onb, -1);
  useEffect(() => { if (t === home) backWake(); });
  /* защита от выхода возвращается со следующим касанием: запись, добавленную без него, Chrome пропустит */
  useEffect(() => { if (!leave) return; const f = () => setLeave(false), evs = ['pointerup', 'keydown']; evs.forEach(e => window.addEventListener(e, f, true)); return () => evs.forEach(e => window.removeEventListener(e, f, true)); }, [leave]);
  const setMode = m => { setSt(p => ({ ...p, mode: m })); setTab(tab === 'more' ? 'more' : (m === 'cardio' ? 'c-log' : 'log')); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  const tail = [['out', i18t("Off-gym"), 'heart'], ['more', i18t("More"), 'sliders']];
  const tabs = (cardioMode ? [['c-log', i18t("Cardio"), 'activity'], ['c-weight', i18t("Weight"), 'trend'], ['c-prog', RQ('Цели', 'Goals'), 'trophy']]
    : [['log', i18t("Diary"), 'dumbbell'], ['program', i18t("Program"), 'list'], ['stats', i18t("Analytics"), 'chart']]).concat(tail);
  const ui = st.ui || normUi(null);
  const goalsWas = useRef(null);
  useEffect(() => {
    try {
      const gs = st.sGoals || [], was = goalsWas.current;
      goalsWas.current = { logs: st.logs, sGoals: st.sGoals };
      /* поменялись только записи: ошибочный подход исправили, и цель снова в работе. Загрузка копии меняет и цели — её не трогаем */
      const lost = was && was.logs !== st.logs && was.sGoals === st.sGoals ? goalsLost(st, was.logs) : [];
      if (lost.length) { setSt(p => ({ ...p, sGoals: (p.sGoals || []).map(g => (lost.includes(g.id) ? { ...g, done: false, doneAt: '' } : g)) })); return; }
      if (!gs.some(g => !g.done)) return;
      const T = today(), hit = [];
      gs.forEach(g => { if (g.done) return; const c = goalCalc(st, g, T); if (c.reached) hit.push({ id: g.id, at: c.reachedAt || T, g }); });
      if (!hit.length) return;
      setSt(p => ({ ...p, sGoals: (p.sGoals || []).map(g => { const h = hit.find(x => x.id === g.id); return h && !g.done ? { ...g, done: true, doneAt: h.at } : g; }) }));
      notify(i18t("Goal reached: {{n}}, {{t}} {{u}}", { n: hit[0].g.name, t: fW(hit[0].g.target), u: wLab() }));
    } catch (e) { quiet(e); }
  }, [st.logs, st.sGoals]);
  const wrapRef = useRef(null);
  const [edit, setEdit] = useState(false);
  const [kids, setKids] = useState({ list: [], fm: [] });
  const [arrSel, setArrSel] = useState(null), arrRef = useRef(null), arrWas = useRef(false), kidsPrev = useRef([]);
  const kidsSig = useRef('');
  const arrangeable = ARR_TABS.includes(t);
  useBack(() => setEdit(false), edit && arrangeable);
  const lay = ui.layout[t] || null;
  useEffect(() => { applyTheme(ui); }, [ui]);
  useEffect(() => { if (edit && !arrangeable) setEdit(false); }, [edit, arrangeable]);
  useEffect(() => { setArrSel(null); }, [edit, t]);
  useLayoutEffect(() => {
    let mo = null;
    const run = () => {
      try {
        const res = arrangeable ? applyArrange(wrapRef.current, t, lay, edit) : (applyArrange(wrapRef.current, t, null, false), []);
        const sig = t + '|' + edit + '|' + res.map(k => [k.key, k.rank, k.w, k.s, k.h ? 1 : 0, k.host ? 1 : 0, (k.peers || []).indexOf(k.key)].join(':')).join(',');
        const hosts = res.filter(k => k.host).map(k => k.host), moved = hosts.length !== kidsPrev.current.length || hosts.some((h, i) => h !== kidsPrev.current[i]);
        if (sig !== kidsSig.current || moved) { kidsSig.current = sig; kidsPrev.current = hosts; setKids(edit ? { list: res.filter(k => k.host), fm: res.fm || [] } : { list: [], fm: [] }); }
      } catch (e) { quiet(e); }
    };
    run();
    try { if (window.MutationObserver && wrapRef.current) { mo = new window.MutationObserver(run); [wrapRef.current, wrapRef.current.firstElementChild, arrangeRoot(wrapRef.current), arrangeRoot(wrapRef.current) && arrInner(arrangeRoot(wrapRef.current))].forEach(n => { if (n) mo.observe(n, { childList: true, subtree: false }); }); const inn = arrangeRoot(wrapRef.current); if (inn) mo.observe(inn, { attributes: true, attributeFilter: ['data-w'], subtree: true }); } } catch (e) { quiet(e); }
    return () => { if (mo) mo.disconnect(); };
  });
  /* стили перетаскивания ставим сами: блоки принадлежат экранам. Снимаем их до «приземления» из useDragSort, поэтому этот эффект объявлен раньше */
  useLayoutEffect(() => {
    const ds = arrRef.current; if (!ds) return;
    if (!edit) { arrWas.current = false; return; }
    kids.list.forEach(k => {
      ds.itemRef(k.key)(k.el); k.el.classList.toggle('arr-sel', arrSel === k.key);
      const st0 = k.el.style, x = ds.drag ? ds.itemStyle(k.key) : null;
      if (x) ['zIndex', 'translate', 'scale', 'boxShadow', 'transition'].forEach(p => { st0[p] = x[p] == null ? '' : p === 'translate' && k.s !== 1 ? String(x[p]).replace(/-?[\d.]+(?=px)/g, n => String(n / k.s)) : String(x[p]); });
      else if (arrWas.current) ['zIndex', 'translate', 'scale', 'boxShadow', 'transition'].forEach(p => { st0[p] = ''; });
    });
    arrWas.current = !!ds.drag;
  });
  const arrCommit = (order, peers) => {
    const k = kids.list.find(x => x.key === peers[0]);
    if (k && k.grp) { const f = k.grp === 'days' ? navBus.arrD : navBus.arrA; if (f) f(order, peers); }
    else patchLay(l => ({ ...l, order }));
  };
  const arrDs = useDragSort(kids.fm, arrCommit);
  arrRef.current = arrDs;
  const patchLay = f => setSt(p => { const u = normUi(p.ui); const cur = u.layout[t] || { order: [], cfg: {} }; const nx = f({ order: cur.order.slice(), cfg: { ...cur.cfg } }); return { ...p, ui: normUi({ ...u, layout: { ...u.layout, [t]: nx } }) }; });
  const moveBlock = (key, dir) => { const k = kids.list.find(x => x.key === key); if (!k) return; const a = k.peers.slice(), i = a.indexOf(key), j = i + dir; if (i < 0 || j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; arrCommit(a, k.peers); };
  const cfgBlock = (key, patch) => patchLay(l => ({ ...l, cfg: { ...l.cfg, [key]: { ...(l.cfg[key] || {}), ...patch } } }));
  const startArrange = id => { setTab(id); setEdit(true); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  navBus.remap = (a, b) => cyc.remap(a, b);
  navBus.go = id => { setTab(id); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  /* Вышла новая версия (сообщает файл обновлений) — предлагаем обновиться, но не перезагружаем сами */
  const [updReady, setUpdReady] = useState(() => { try { return !!window.__updateReady; } catch (e) { return false; } });
  const [updHide, setUpdHide] = useState(false);
  useEffect(() => { const f = () => setUpdReady(true); try { window.addEventListener('app-update', f); } catch (e) { quiet(e); } return () => { try { window.removeEventListener('app-update', f); } catch (e) { quiet(e); } }; }, []);
  return (
    <div>
      <a href="#main" className="skip" onClick={e => { e.preventDefault(); try { const m = document.getElementById('main'); if (m) { m.focus({ preventScroll: true }); m.scrollIntoView(); } } catch (err) { quiet(err); } }}>{i18t("Skip to content")}</a>
      <main id="main" tabIndex={-1} aria-hidden={onb ? true : undefined} className="gutter mx-auto w-full max-w-md" style={{ paddingTop: 20, paddingBottom: 'calc(96px + env(safe-area-inset-bottom, 0px))' }}>
        {gymLog && <RestPill cyc={cyc} sw={sw} usual={cyc.phase !== 'work' && cyc.target ? usualRest(st, cyc.target, cyc.trans) : 0} />}
        {updReady && !updHide && !edit && !training && !(gymLog && restShown(cyc, sw)) && <UpdatePill onHide={() => setUpdHide(true)} />}
        {saveBad && (
          <div role="alert" className="enter mb-3 p-3 rounded-[var(--radius-control)]" style={{ background: 'var(--danger-soft)', border: '1px solid var(--danger)' }}>
            <div className="text-[15px] font-semibold flex items-center gap-2"><span className="shrink-0 flex" style={{ color: 'var(--danger)' }}><Icon n="warn" size={18} /></span>{RQ('Записи не сохраняются', 'Your entries are not being saved')}</div>
            <p className="text-[14px] t-sec leading-snug mt-1">{RQ('Браузер не даёт записать данные: скорее всего, закончилась память. Не закрывайте приложение: скопируйте данные и освободите место на телефоне.', 'The browser refuses to store data, most likely because it is out of space. Keep the app open: copy your data and free up space on the phone.')}</p>
            <div className="mt-2 flex gap-2">
              <button onClick={async () => notify(await copyText(JSON.stringify(stSave.current)) ? i18t("Data copied") : i18t("Couldn't copy"))} className="flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnPri}>{i18t("Copy data")}</button>
              <button onClick={() => flushSave.current()} className="flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold bg-[var(--bg-control)]" style={tapStyle}>{RQ('Повторить', 'Try again')}</button>
            </div>
          </div>
        )}
        {st.demo && t !== 'more' && <DemoBanner setSt={setSt} />}
        {(t === 'log' || t === 'c-log') && !edit && !(gymLog && guideLive(st)) && (() => {
          const view = bothMode ? (todaySeg === 'cardio' ? 'cardio' : 'strength') : (cardioMode ? 'cardio' : 'strength');
          const pick = v => {
            if (v === view) return;
            if (bothMode) { setTodaySeg(v === 'cardio' ? 'cardio' : 'str'); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }
            else setMode(v);
          };
          return (
            <div className="flex items-center gap-2 mb-3">
              <div className="seg p-1 flex gap-1 flex-1 min-w-0" role="radiogroup" aria-label={i18t("Mode")}>
                {[['strength', i18t("Strength"), 'dumbbell'], ['cardio', i18t("Cardio"), 'activity']].map(([id, label, icon]) => (
                  <button key={id} role="radio" aria-checked={view === id} onClick={() => pick(id)} className={'flex-1 min-w-0 h-10 px-1 rounded-[var(--radius-control)] font-semibold flex items-center justify-center gap-1 ' + (view === id ? 'seg-on' : 't-sec')} style={{ ...tapStyle, fontSize: 'clamp(13px,4vw,14px)' }}>{(typeof window === 'undefined' || window.innerWidth >= 360) && <span className="shrink-0 flex"><Icon n={icon} size={16} /></span>}<span className="truncate">{label}</span></button>
                ))}
              </div>
            </div>
          );
        })()}
        {edit && arrangeable && <p className="enter text-[14px] t-sec leading-snug rounded-[var(--radius-control)] p-3 mb-3" style={{ background: 'var(--bg-control)', marginTop: 48 }}>{RQ('Блоки в пунктирной рамке можно менять: удерживайте и ведите пальцем, чтобы передвинуть, или коснитесь, чтобы изменить размер и скрыть. Бледное закреплено.', 'Blocks with a dashed outline can be changed: hold and drag to move, or tap to resize or hide. Faded parts are fixed.')}</p>}
        <div ref={wrapRef}><div key={t + (gymLog ? '|s' : '') + (todayCardio ? '|c' : '')} className="page">
        {gymLog && <LogTab key={'log' + syncN} st={st} setSt={setSt} sw={sw} cyc={cyc} last={last} setLast={setLast} moveSets={moveSets} />}
        {todayCardio && <CardioLog st={st} setSt={setSt} />}
        {t === 'program' && <ProgramTab key={'prog' + syncN} st={st} setSt={setSt} onMode={setMode} />}
        {t === 'out' && <OutTab st={st} setSt={setSt} />}
        {t === 'stats' && <StatsTab st={st} setSt={setSt} />}
        {t === 'c-log' && <CardioLog st={st} setSt={setSt} />}
        {t === 'c-weight' && <WeightTab st={st} setSt={setSt} />}
        {t === 'c-prog' && <GoalsTab st={st} setSt={setSt} onMode={setMode} />}
        {t === 'c-stats' && <CardioStats st={st} setSt={setSt} />}
        {t === 'more' && <OtherTab st={st} setSt={setSt} onMode={setMode} onArrange={startArrange} />}
        </div></div>
      </main>
      <div className="toast-wrap fixed left-0 right-0 z-[60] flex flex-col items-center gap-2 pointer-events-none gutter" role="status" aria-live="polite">
        {offNote && <div data-exit="" data-off="1" className="enter glass rounded-[var(--radius-control)] px-4 py-2.5 text-[14px] font-medium text-center" style={{ maxWidth: 'min(28rem, 100%)' }}>{i18t("Offline · data is saved on this device")}</div>}
        <EditVerdict st={st} setSt={setSt} tab={t} />
        {toast && (toast.undo
          ? <div key={toast.k} data-exit="" className="enter glass pointer-events-auto ps-4 pe-1.5 py-1.5 text-[14px] font-medium flex items-center gap-3 shadow-[0_8px_30px_var(--shadow)]" style={{ border: '1px solid var(--border-accent)', maxWidth: 'min(28rem, 100%)', borderRadius: 24 }}><span className="min-w-0 leading-snug py-1" style={{ overflowWrap: 'anywhere' }}>{toast.m}</span><button onClick={toast.undo} className="shrink-0 h-9 px-4 rounded-full text-[14px] font-semibold" style={btnPri}>{i18t("Undo")}</button></div>
          : <div key={toast.k} data-exit="" className="enter glass rounded-[var(--radius-control)] px-4 py-2.5 text-[14px] font-medium text-center" style={{ border: '1px solid var(--border-accent)', maxWidth: 'min(28rem, 100%)' }}>{toast.m}</div>)}
      </div>
      {edit && arrangeable && (
        <div className="fixed left-0 right-0 z-40 flex justify-center gutter pointer-events-none" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
          <div className="enter pointer-events-auto glass rounded-full flex items-center gap-2 ps-4 pe-2 py-2 shadow-[0_8px_30px_var(--shadow)]" style={{ border: '1px solid var(--border-accent)' }} role="status">
            <span className="text-[13px] font-semibold">{RQ('Расположение', 'Layout')}</span>
            {lay && <button onClick={() => patchLay(() => ({ order: [], cfg: {} }))} className="h-9 px-3 rounded-full text-[13px] font-semibold" style={{ ...tapStyle, background: 'var(--bg-control)' }}>{RQ('Сбросить', 'Reset')}</button>}
            <button onClick={() => setEdit(false)} className="h-9 px-4 rounded-full text-[13px] font-semibold" style={btnPri}>{i18t("Done")}</button>
          </div>
        </div>
      )}
      {edit && kids.list.map(k => k.host ? ReactDOM.createPortal(<ArrangeBlock info={k} on={arrSel === k.key} onPick={() => setArrSel(v => v === k.key ? null : k.key)} press={arrDs.press(k.key, k.peers)}><ArrangeBar info={k} fm={k.peers} onMove={moveBlock} onCfg={cfgBlock} /></ArrangeBlock>, k.host, k.key) : null)}
      {onb && <Onboarding st={st} setSt={setSt} onDone={() => { setOnb(false); setTab(st.mode === 'cardio' ? 'c-log' : 'log'); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} />}
      {shared && <IncomingSheet key={shared} st={st} setSt={setSt} code={shared} first={onb} onClose={() => setShared('')} onStart={f => { setSt(f); try { localStorage.setItem(ONB_KEY, '1'); } catch (e) { quiet(e); } setShared(''); setOnb(false); setTab('log'); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} onGo={() => { setShared(''); setTab('log'); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} />}
      <nav className="fixed bottom-0 left-0 right-0 z-30 glass gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', borderWidth: '1px 0 0 0' }} aria-label={i18t("Sections")}>
        <div className="mx-auto max-w-md grid grid-cols-5 pt-2" style={{ gridTemplateColumns: 'repeat(5,minmax(0,1fr))'}}>
          {tabs.map(([id, label, icon]) => {
            const on = t === id;
            return (
              <button key={id} onClick={() => { if (id === t) { if (navBus.pop) { navBus.pop(); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } } else smartTop(); return; } setTab(id); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } }} aria-current={on ? 'page' : undefined} className="min-w-0 flex flex-col items-center gap-1 py-1.5 rounded-[var(--radius-control)]" style={{ color: on ? color : 'var(--text-muted)', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}>
                <Icon n={icon} size={24} sw={on ? 2.4 : 1.9} />
                <span className="block max-w-full truncate font-semibold" style={{ fontSize: 'clamp(10px,2.9vw,11px)', letterSpacing: 'clamp(-0.04em, calc((100vw - 380px) * 0.002), 0em)' }}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
(async () => {
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  const code = detectLang();
  try { await Promise.race([setLanguage(code, false), new Promise(r => setTimeout(r, 2500))]); } catch (e) { quiet(e); }
  try { if (!localStorage.getItem(LANG_KEY)) localStorage.setItem(LANG_KEY, code); } catch (e) { quiet(e); }
  ReactDOM.createRoot(document.getElementById('root')).render(<ErrorBoundary><App /></ErrorBoundary>);
})();
