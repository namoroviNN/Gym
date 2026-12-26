function StatsTab({ st, setSt }) {
  const [seg, setSegRaw] = useState(() => {
    try { const v = localStorage.getItem('diary-an-seg'); return v === 'body' ? v : 'str'; } catch (e) { return 'str'; }
  });
  const setSeg = v => { setSegRaw(v); try { localStorage.setItem('diary-an-seg', v); } catch (e) { quiet(e); } };
  const segTabs = [['str', i18t("Strength")], ['body', i18t("Body")]];
  const [openA, setOpenA] = useState(() => { try { const a = JSON.parse(localStorage.getItem('diary-an-open') || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, 20) : []; } catch (e) { return []; } });
  const isOpenA = k => Array.isArray(openA) && openA.includes(k);
  const togA = k => setOpenA(o => { o = Array.isArray(o) ? o : []; const n = o.includes(k) ? o.filter(x => x !== k) : [...o, k]; try { localStorage.setItem('diary-an-open', JSON.stringify(n)); } catch (e) { quiet(e); } return n; });
  const PRO_A = ['wr', 'map', 'bal', 'rec', 'goals', 'cal', 'cyc', 'ai'];
  /* Порядок блоков внутри групп Аналитики: удержание и перетаскивание, запоминается на этом устройстве */
  const [anOrder, setAnOrder] = useState(() => { try { const o = JSON.parse(localStorage.getItem('diary-an-order') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } });
  const grpOf = useRef({});
  const commitA = (order, grp) => {
    const name = grpOf.current[grp[0]]; if (!name) return;
    setAnOrder(o => { const prev = Array.isArray(o[name]) ? o[name].filter(k => !order.includes(k)) : []; const n = { ...o, [name]: [...order, ...prev] }; try { localStorage.setItem('diary-an-order', JSON.stringify(n)); } catch (e) { quiet(e); } return n; });
  };
  const dsA = useDragSort([], commitA);
  navBus.arrA = commitA;
  /* wide — ключи плиток, которым нужна вся ширина; строки (Acc без tile) всегда во всю ширину */
  const G = (name, els, wides = []) => {
    const kOf = e => (e.key != null ? String(e.key) : String(e.props && e.props.key));
    const list = els.filter(Boolean), keys = list.map(kOf);
    const pref = Array.isArray(anOrder[name]) ? anOrder[name] : [];
    const ord = keys.slice().sort((a, b) => { const ia = pref.indexOf(a), ib = pref.indexOf(b); return (ia < 0 ? 999 + keys.indexOf(a) : ia) - (ib < 0 ? 999 + keys.indexOf(b) : ib); });
    ord.forEach(k => { grpOf.current[k] = name; });
    /* закрытые плитки идут парами; если их нечётное число, последняя занимает всю ширину, чтобы не было дыры */
    const isRow = k => !list.find(e => kOf(e) === k).props.tile, shut = ord.filter(k => !isOpenA(k) && !isRow(k) && !wides.includes(k)), odd = shut.length % 2 ? shut[shut.length - 1] : null;
    const wide = k => !isRow(k) && (k === odd || wides.includes(k)), half = k => !isOpenA(k) && !isRow(k) && !wide(k);
    return ord.map(k => <div key={k} data-wid={k} data-grp={name} data-w={isOpenA(k) ? 'open' : half(k) ? 'half' : 'full'} ref={dsA.itemRef(k)} {...(ord.length > 1 ? dsA.press(k, ord) : {})} className={'rounded-[var(--radius-card)]' + (half(k) ? ' tl' : isRow(k) && !isOpenA(k) ? ' rw' : '')} style={{ ...dsA.pressStyle, ...dsA.itemStyle(k) }}><SrMove ids={ord} id={k} onMove={dir => { const o = swapOrder(ord, k, dir); if (o) commitA(o, ord); }} />{(el => wide(k) ? <Acc {...el.props} tile="wide" /> : el)(list.find(e => kOf(e) === k))}</div>);
  };
  const A = (k, title, icon, sum, node, row) => (isSimple(st) && PRO_A.includes(k)) ? null : <Acc tile={!row} key={k} id={k} title={title} icon={icon} sum={sum} open={isOpenA(k)} onToggle={() => togA(k)}>{node}</Acc>;
  const [histK, setHistK] = useState(null);
  const [histAll, setHistAll] = useState(false);
  const wlist = useMemo(() => completedWorkouts(st), [st]);
  const [bk, setBk] = useState(readBk);
  const [canInstall, setCanInstall] = useState(!!installBus.ev);
  useEffect(() => {
    const f = () => setCanInstall(!!installBus.ev);
    installBus.subs.push(f); f();
    return () => { installBus.subs = installBus.subs.filter(x => x !== f); };
  }, []);
  const doInstall = async () => {
    const ev = installBus.ev;
    if (!ev) return;
    try { await ev.prompt(); await ev.userChoice; } catch (e) { quiet(e); }
    installBus.ev = null; setCanInstall(false);
  };
  const workoutsDone = useMemo(() => countWorkouts(st), [st]);
  const markBackup = () => {
    const at = Date.now(), count = countWorkouts(st);
    setBk({ at, count });
    try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date(at).toISOString(), lastBackupWorkoutsCount: count })); } catch (e) { quiet(e); }
  };
  const bkDays = bk ? Math.max(0, Math.floor((Date.now() - bk.at) / 86400000)) : null;
  const bkAdded = bk ? Math.max(0, workoutsDone - bk.count) : workoutsDone;
  const bkDue = bk ? (bkDays >= 14 || bkAdded >= 5) : workoutsDone >= 3;
  const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return (m > 10 && m < 15) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
  const bkLine = !bk ? i18t("No backup saved yet")
    : i18t("Last backup: {{d}} · {{ago}}", { d: fmtD(toStr(new Date(bk.at))), ago: bkDays === 0 ? i18t("today") : i18p("plural.daysAgo", bkDays) });
  const bkHint = !bkDue ? '' : !bk ? i18p("plural.hintDone", workoutsDone)
    : bkDays >= 14 ? i18t("More than two weeks have passed: update your backup.") : i18p("plural.hintAdded", bkAdded);
  const [selM, setSelM] = useState(null);
  const [prOpen, setPrOpen] = useState(false);
  const [dl, setDl] = useState(null);
  const setBkMsg = m => { if (m) notify(m); };
  const [bkText, setBkText] = useState('');
  const [pending, setPending] = useState(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteVal, setPasteVal] = useState('');
  const fileRef = useRef(null);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) { quiet(e); }
    return () => { off = true; };
  }, []);
  /* на этой неделе ещё не тренировались — открываем месяц, а не пустой экран */
  const [period, setPeriod] = useState(() => (setsBook(st).all.some(s => s.d && s.d >= mondayOf(today()) && s.d <= today()) ? 'week' : 'month'));
  const [chartEx, setChartEx] = useState(null);
  const [report, setReport] = useState('');
  const setMsg = m => { if (m) notify(m); };
  const taRef = useRef(null);
  const T = today(), mon = mondayOf(T); /* «Неделя» — календарная, как «Эта неделя» и недельный разбор */

  const exMap = useMemo(() => { const m = {}; allDays(st).forEach(d => d.exercises.forEach(e => { const rn = ssRunOf(d.exercises, e.id); m[e.id] = { name: e.name, day: d.name, note: e.note || '', ss: rn ? rn.filter(x => x.id !== e.id).map(x => x.name).join(' + ') : '' }; })); return m; }, [st.program, st.programs]);
  const nameOr = id => { const b = baseId(id), n = exMap[b] ? exMap[b].name : String(id).indexOf('sub|') === 0 ? '' : lostName(b); return n ? gripName(n, idGrip(id)) : String(id).indexOf('sub|') === 0 ? String(id).slice(4) : ''; };
  const exName = id => nameOr(id) || i18t("Deleted exercise");
  /* одно упражнение из разных тренировок — под одним номером; главным становится то, что стоит в программе сейчас */
  const [all, sameAs] = useMemo(() => {
    const raw = setsBook(st).all, mine = st.program.flatMap(d => d.exercises.map(e => e.id));
    const m = mergeByName([...mine, ...Object.keys(exMap), ...new Set(raw.map(s => s.id))], nameOr);
    return [raw.map(s => (m[s.id] === s.id ? s : { ...s, id: m[s.id] })), m];
  }, [st.logs, st.program, st.programs, exMap]);

  const inRange = d => period === 'day' ? d === T : period === 'week' ? (d >= mon && d <= T) : (d >= addDays(T, -29) && d <= T);
  const otherIds = new Set(); { const mine = new Set(st.program.flatMap(d => exsAll(d).map(e => e.id))); allDays(st).forEach(d => d.exercises.forEach(e => { if (!mine.has(e.id)) otherIds.add(e.id); })); }
  const scope = all.filter(s => period === 'cycle' ? (s.c === st.cycle && !otherIds.has(s.id0)) : (s.d && inRange(s.d)));
  const ton = a => a.reduce((t, s) => t + s.wt * s.r, 0);
  const tonnage = ton(scope.filter(s => !s.wu));
  const wuTon = ton(scope.filter(s => s.wu));
  const work = scope.filter(s => !s.wu);
  const best = work.length ? Math.max(...work.map(s => s.e1)) : 0;
  const rirW = work.filter(s => typeof s.rir === 'number');
  const avgRir = rirW.length ? rirW.reduce((t, s) => t + s.rir, 0) / rirW.length : null;
  const rests = scope.filter(s => s.rest > 0);
  const avgRest = rests.length ? Math.round(rests.reduce((t, s) => t + s.rest, 0) / rests.length) : null;

  const byEx = {};
  scope.forEach(s => { (byEx[s.id] = byEx[s.id] || []).push(s); });
  const exRows = Object.keys(byEx).map(id => {
    const a = byEx[id], wa = a.filter(s => !s.wu), wz = wa.filter(s => !s.z), top = wz.length ? wz.reduce((m, s) => s.e1 > m.e1 ? s : m, wz[0]) : null;
    return { id, n: wa.length, wuN: a.length - wa.length, ton: ton(wa), top, w: a[0].w };
  }).sort((a, b) => b.ton - a.ton);
  const maxExTon = Math.max(1, ...exRows.map(r => r.ton));

  const cyc = c => {
    const a = all.filter(s => s.c === c && !otherIds.has(s.id0)); /* у других программ своя нумерация циклов */
    const wt = weekNums().map(w => ton(a.filter(s => s.w === w && !s.wu)));
    return { wt, total: wt.reduce((x, y) => x + y, 0), has: a.length > 0 };
  };
  /* новый цикл ещё пуст — показываем итог прошлого, а не «−100%» */
  const cycC = st.cycle > 1 && !cyc(st.cycle).has && cyc(st.cycle - 1).has ? st.cycle - 1 : st.cycle;
  const cur = cyc(cycC), prev = cycC > 1 ? cyc(cycC - 1) : null;
  const hasPrev = !!(prev && prev.has);
  const fair = useMemo(() => fairCycle(st, cycC), [st.logs, st.program, st.per, st.checkins, st.makeups, st.deloads, st.lightDay, st.short, cycC]);

  const chartIds = Array.from(new Set(all.filter(s => !s.wu && !s.z).map(s => s.id)));
  const selEx = chartEx && chartIds.includes(chartEx) ? chartEx : (chartIds[0] || null);
  const pts = useMemo(() => {
    if (!selEx) return [];
    const g = {};
    all.filter(s => s.id === selEx && !s.wu && !s.z).forEach(s => { const k = s.c * 10 + s.w; if (!g[k] || s.e1 > g[k].v) g[k] = { c: s.c, w: s.w, v: s.e1 }; });
    return Object.keys(g).map(Number).sort((a, b) => a - b).map(k => g[k]);
  }, [all, selEx]);

  const cycDates = scope.map(s => s.d).filter(Boolean).sort();
  const noteRange = period === 'cycle' ? (cycDates.length ? [cycDates[0], cycDates[cycDates.length - 1]] : null) : period === 'day' ? [T, T] : period === 'week' ? [mon, T] : [addDays(T, -29), T];
  const notesScope = noteRange ? st.notes.filter(n => n.date >= noteRange[0] && n.date <= noteRange[1]).sort((a, b) => a.date.localeCompare(b.date)) : [];
  const periodLabelOf = df => period === 'day' ? i18t("Day, ") + df(T) : period === 'week' ? i18t("Week, ") + df(mon) + ' – ' + df(T) : period === 'month' ? i18t("Month, ") + df(addDays(T, -29)) + ' – ' + df(T) : i18t("Cycle ") + st.cycle;
  const periodLabel = period === 'day' ? i18t("Today") : period === 'week' ? i18t("This week") + ' · ' + (mon === T ? '' : shortDate(mon) + ' – ') + shortDate(T) : period === 'month' ? RQ('Последние 30 дней', 'Last 30 days') + ' · ' + shortDate(addDays(T, -29)) + ' – ' + shortDate(T) : i18t("Cycle ") + st.cycle;

  const buildReport = () => buildAiReport({ T, avgRest, avgRir, best, cur, cycC, exMap, exName, fair, hasPrev, noteRange, notesScope, periodLabelOf, prev, scope, st, ton, tonnage, work });
  const copyReport = () => {
    const text = buildReport();
    setReport(text);
    const manual = () => { setMsg(i18t("Report selected below: copy it manually")); setTimeout(() => { if (taRef.current) { taRef.current.focus(); taRef.current.select(); } }, 60); };
    try {
      navigator.clipboard.writeText(text).then(() => { setMsg(i18t("Report copied. Paste it into the AI chat")); }).catch(manual);
    } catch (e) { manual(); }
  };

  /* mapVols — для карты (с отделами груди и предплечьями), vols — для баланса и плитки */
  const volsOf = weightsOf => { const vols = {}; work.forEach(s => {
    const w = weightsOf(baseId(s.id), exName(baseId(s.id)));
    if (!w) return;
    Object.keys(w).forEach(m => {
      const o = vols[m] || (vols[m] = { v: 0, dir: 0, ind: 0, items: {} });
      const it = o.items[s.id] || (o.items[s.id] = { id: s.id, sets: 0, pct: w[m], v: 0, ton: 0, bw: null, days: new Set() });
      if (s.d) it.days.add(s.d);
      it.sets += 1; it.v += w[m] / 100; o.v += w[m] / 100;
      if (w[m] >= 100) o.dir += 1; else o.ind += w[m] / 100;
      it.ton += s.wt * s.r;
      if (!it.bw || s.e1 > it.bw.e1) it.bw = s;
    });
  }); return vols; };
  const vols = volsOf(exWeights), mapVols = volsOf(mapWeights);
  /* Карта сравнивает с недельным ориентиром, поэтому месяц и цикл делим на прошедшие недели (считая с первой тренировки) */
  const mapFrom = (period === 'cycle' ? cycDates : all.map(s => s.d).filter(Boolean).sort())[0];
  const mapTo = period === 'cycle' && cycDates.length ? [T, addDays(mondayOf(cycDates[cycDates.length - 1]), 6)].sort()[0] : T;
  const mapWeeks = !mapFrom || period === 'day' || period === 'week' ? 1 : Math.max(1, (period === 'month' ? Math.min(30, dayDiff(mapFrom, mapTo) + 1) : dayDiff(mapFrom, mapTo) + 1) / 7);
  const unmapped = Array.from(new Set(work.filter(s => !mapWeights(baseId(s.id), exName(baseId(s.id)))).map(s => s.id)));
  const sumV = ids => ids.reduce((t, m) => t + (vols[m] ? vols[m].v : 0), 0);
  const pushV = sumV(['chest', 'fdelt', 'sdelt', 'triceps']), pullV = sumV(['lats', 'upback', 'rdelt', 'biceps']);
  const pushPct = pushV + pullV > 0 ? Math.round(pushV / (pushV + pullV) * 100) : null;
  const prRows = allDays(st).flatMap(d => d.exercises).filter(e => sameAs[e.id] === e.id && (!otherIds.has(e.id) || all.some(s => baseId(s.id) === e.id))).flatMap(e => {
    /* каждый хват — своя строка рекорда */
    const ids = Array.from(new Set(all.filter(s => s.id !== e.id && baseId(s.id) === e.id).map(s => s.id)));
    return (ids.length && !all.some(s => s.id === e.id) ? [] : [e]).concat(ids.map(id => ({ ...e, id, name: gripName(e.name, idGrip(id)) })));
  }).map(e => {
    const a = all.filter(s => s.id === e.id && !s.wu && !s.z);
    if (!a.length) return { id: e.id, name: e.name, none: true };
    const be = a.reduce((m, s) => s.e1 > m.e1 ? s : m, a[0]);
    const bw = a.reduce((m, s) => (s.wt > m.wt || (s.wt === m.wt && s.r > m.r)) ? s : m, a[0]);
    const ses = {};
    a.forEach(x => { const kk = x.c * 100 + x.w; ses[kk] = Math.max(ses[kk] || 0, x.e1); });
    const hist = Object.keys(ses).map(Number).sort((p, q) => p - q).map(kk => Math.round(ses[kk] * 10) / 10);
    return { id: e.id, name: e.name, be, bw, hist };
  });
  const noPrCount = prRows.filter(r => r.none).length;
  const trainSet = {};
  Object.keys(st.logs).forEach(k => ((st.logs[k] && st.logs[k].sets) || []).forEach(s => { if (s.done && s.d) trainSet[s.d] = true; }));
  const cardSet = {};
  (st.cardio || []).forEach(x => { cardSet[x.date] = true; });
  const outMap = {};
  st.notes.forEach(n => { (outMap[n.date] = outMap[n.date] || []).push((TAGS.find(x => x.id === n.tag) || { name: '' }).name); });
  const wdIdx = str => { const [y, m, d] = str.split('-').map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; };
  const hmStart = addDays(addDays(T, -wdIdx(T)), -49);
  const hmWeeks = Array.from({ length: 8 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(hmStart, w * 7 + d)));
  const hmDays = hmWeeks.flat().filter(ds => ds <= T);
  const trainCount = hmDays.filter(ds => trainSet[ds]).length;
  const outCount = hmDays.filter(ds => outMap[ds]).length;
  const cardCount = hmDays.filter(ds => cardSet[ds]).length;
  const trainingDays = new Set(scope.map(s => s.d).filter(Boolean)).size;

  const backupJson = () => JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: st }, null, 2);
  const exportBackup = async () => {
    const text = backupJson();
    setBkText('');
    if (dl) {
      try {
        const r = await dl.save({ filename: 'training-diary-' + today() + '.json', data: text });
        setBkMsg(r.status === 'saved' ? i18t("Backup saved") : i18t("Backup shared"));
        markBackup();
        return;
      } catch (e) {
        if (e && e.code === 'declined') { setBkMsg(i18t("Save cancelled")); return; }
      }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); markBackup(); setBkMsg(i18t("Download isn't available here; the backup was copied to the clipboard. Paste it into notes or save it as a .json file")); }
    catch (e) { setBkMsg(i18t("Download isn't available here. Copy the text below and save it as a .json file")); }
  };
  const exportCsv = async () => {
    const text = buildCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { setBkMsg(i18t("No completed sets to export yet")); return; }
    setBkText('');
    if (dl) {
      try {
        await dl.save({ filename: 'training-history-' + today() + '.csv', data: text });
        setBkMsg(i18t("History saved as CSV"));
        return;
      } catch (e) {
        if (e && e.code === 'declined') { setBkMsg(i18t("Save cancelled")); return; }
      }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); setBkMsg(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { setBkMsg(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const exportCardioCsv = async () => {
    const text = buildCardioCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { setBkMsg(i18t("No cardio or weight entries to export yet")); return; }
    setBkText('');
    if (dl) {
      try { await dl.save({ filename: 'cardio-history-' + today() + '.csv', data: text }); setBkMsg(i18t("History saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { setBkMsg(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); setBkMsg(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { setBkMsg(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const parseBackup = text => {
    try { setPending(parseBackupText(text)); setBkMsg(''); }
    catch (e) { setPending(null); setBkMsg(i18t("Couldn't read the data. A JSON backup from this app is required.")); }
  };
  const onFile = ev => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => parseBackup(String(rd.result));
    rd.onerror = () => setBkMsg(i18t("Couldn't open the file"));
    rd.readAsText(f);
  };
  const countSets = s => Object.keys(s.logs).reduce((t, k) => t + (((s.logs[k] && s.logs[k].sets) || []).filter(x => x.done).length), 0);

  const [wkNow, wkPrev] = useMemo(() => [weekReview(st, mondayOf(T), T), weekReview(st, addDays(mondayOf(T), -7), T)], [st.logs, st.cardio, st.body, st.girth, st.notes, st.checkins, st.makeups, st.program, st.programs, st.per, st.cGoals, st.deloads, st.lightDay, st.short, T]), wkShow = reviewHas(wkNow) ? wkNow : wkPrev;
  /* сводка вверху экрана: три главные цифры выбранного периода и строка подробностей */
  const heroNums = [
    period === 'day' ? [String(exRows.length), RQ('упражнения', 'exercises')]
      : period === 'week' ? [wkNow.plan > 0 && wkNow.wo.length <= wkNow.plan ? i18t("{{n}} of {{m}}", { n: wkNow.wo.length, m: wkNow.plan }) : String(wkNow.wo.length), RQ('тренировки', 'workouts')]
      : [String(trainingDays), RQ('дни в зале', 'gym days')],
    [String(work.length), RQ('подходы', 'sets')], [tonShort(tonnage), RQ('тоннаж', 'volume')]];
  const heroMore = [
    avgRest != null && [RQ('Средний отдых', 'Average rest'), fmtTime(avgRest)],
    avgRir != null && [i18t("Average RIR"), fmtN(Math.round(avgRir * 10) / 10)],
    best > 0 && [i18t("Best e1RM"), fE(best) + ' ' + wLab()],
    wuTon > 0 && [RQ('Разминка', 'Warm-up'), tonShort(wuTon)],
  ].filter(Boolean);
  const [heroName, ...heroDates] = periodLabel.split(' · ');
  const wkColor = ACCENT;
  /* цифры на плитках */
  const cntOf = (ru, en, n) => tpl(RQ(ru, en), { n });
  const few = RQ('Мало данных', 'Not enough data');
  const tl = {
    wr: reviewHas(wkShow) ? weekFocus(wkShow)[0] : RQ('Пока пусто', 'Nothing yet'), /* главный совет недели, остальное внутри */
    rec: (c => c.level === 'ok' && !c.enough ? few : levelLab(c.level))(deloadCheck(st, T)),
    ex: exRows.length ? i18p("plural.exercises", exRows.length) : RQ('Пока пусто', 'Nothing yet'),
    map: (m => m ? tpl(RQ('Больше всего: {m}', 'Most: {m}'), { m: lowCase(MUSCLES[m]) }) : RQ('Пока пусто', 'Nothing yet'))(Object.keys(vols).sort((a, b) => vols[b].v - vols[a].v)[0]),
    bal: pushPct != null ? cntOf('Жим {n} %', 'Push {n} %', pushPct) : few,
    goals: (n => n ? cntOf('Активных: {n}', 'Active: {n}', n) : RQ('Нет целей', 'No goals'))((st.sGoals || []).filter(g => !g.done).length),
    pr: (n => n ? cntOf('За месяц: {n}', 'This month: {n}', n) : i18p("plural.exercises", prRows.filter(r => !r.none).length))(monthStats(st, T.slice(0, 7)).prs.length),
    hist: i18p("plural.workouts", wlist.length),
    cal: cntOf('За 4 недели: {n}', 'Last 4 weeks: {n}', new Set(wlist.map(x => x.date).filter(d => d >= addDays(T, -27))).size),
    cyc: i18t("Cycle {{c}}", { c: cycC }) + ' · ' + tonShort(cur.total),
  };
  const aiCard = A('ai', i18t("AI coach"), 'copy', RQ('Отчёт для чата', 'Report for a chat'), (
          <section className={cardCls + " p-4"}>
            <h2 className="text-[17px] font-semibold">{i18t("AI coach")}</h2>
            <p className="text-[14px] t-sec mt-1">{i18t("A structured summary of workouts, weights, cycle trends and off-gym notes for the selected period.")}</p>
            <button onClick={copyReport} className="mt-3 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[16px] t-pri bg-[var(--bg-control)] ring-1 ring-[color:var(--border-accent)] flex items-center justify-center gap-2"><span style={{ color: ACCENT }} className="flex"><Icon n="copy" size={19} /></span>{i18t("Copy report for AI coach")}</button>
            {report && <textarea ref={taRef} id="report-text" readOnly aria-label={i18t("Report text")} className="mt-3 w-full h-56 bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3 leading-relaxed t-pri resize-none" value={report} onFocus={e => e.target.select()} />}
          </section>
      ), true);
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <h1 className="h1">{i18t("Analytics")}</h1>
      </div>

      <div className="seg p-1 flex gap-1" role="tablist" aria-label={i18t("Analytics")}>
        {segTabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={seg === id} onClick={() => setSeg(id)} className={'flex-1 h-11 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (seg === id ? 'seg-on' : 't-sec')}>{label}</button>
        ))}
      </div>

      {seg === 'str' && !anyDoneEver(st) && <EmptyState card ghost="bars" title={i18t("Your progress will show up here")} text={i18t("After the first workout: weekly review, volume, records, muscle load map and goals.")} action={<><Icon n="play" size={15} />{i18t("Start the first workout")}</>} onAction={() => navBus.go && navBus.go('log')} />}
      {seg === 'str' && anyDoneEver(st) && (<div className="tg" data-arr-in="1">
        <section className={cardCls + ' p-4'} style={{ border: '1px solid var(--border-accent)', background: 'linear-gradient(160deg, var(--accent-soft), transparent 70%), var(--bg-card)' }} data-hero="1">
          <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={RQ('Период', 'Period')}>
            {PERIODS.map(([id, label]) => (
              <button key={id} role="radio" aria-checked={period === id} onClick={() => setPeriod(id)} className={'flex-1 h-10 rounded-[var(--radius-control)] text-[14px] font-semibold ' + (period === id ? 'seg-on' : 'seg-off')}>{label}</button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-[16px] font-semibold">{heroName}</h2>
            {heroDates.length > 0 && <span className="num text-[13px] t-sec">{heroDates.join(' · ')}</span>}
          </div>
          <div className="mt-2 flex justify-between gap-3" style={{ maxWidth: 420 }}>
            {heroNums.map(([v, l]) => <div key={l} className="min-w-0"><div className="num text-[22px] font-bold leading-tight whitespace-nowrap" style={{ letterSpacing: '-.02em' }}>{v}</div><div className="text-[14px] t-sec">{l}</div></div>)}
          </div>
          {heroMore.length > 0 && <dl className="mt-3 pt-3 border-t border-[color:var(--border-subtle)] space-y-1 text-[14px]">
            {heroMore.map(([l, v]) => <div key={l} className="flex justify-between gap-3"><dt className="t-sec">{l}</dt><dd className="num font-semibold whitespace-nowrap">{v}</dd></div>)}
          </dl>}
        </section>
        <CopiesCard st={st} setSt={setSt} T={T} nameOr={nameOr} />
        {G('main', [
          A('wr', i18t("Weekly review"), 'cal', tl.wr, (<WeeklyReview st={st} />)),
          A('map', i18t("Load map"), 'activity', tl.map, (
          <LoadMapBlock setSt={setSt} all={all} T={T} day={period === 'day'} going={period === 'week' && wkNow.plan > 0 && wkNow.wo.length < wkNow.plan && T < addDays(mon, 6) ? [wkNow.wo.length, wkNow.plan, wkNow.wo.map(x => x.key.split('|')[2])] : null} exName={exName} scope={scope} selM={selM} setSelM={setSelM} st={st} unmapped={unmapped} vols={mapVols} weeks={mapWeeks} work={work} />
        )),
          A('rec', i18t("Recovery"), 'moon', tl.rec, (
          <RecoveryCard st={st} setSt={setSt} />
        ))
        ], ['wr'])}
        <h2 className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 pt-3">{isSimple(st) ? RQ('Рекорды', 'Records') : RQ('Цели и рекорды', 'Goals and records')}</h2>
        {G('goals', [
          A('goals', i18t("Goals"), 'trend', tl.goals, (
          <GoalsCard st={st} setSt={setSt} />
        )),
          A('pr', RQ('Рекорды', 'Records'), 'trophy', tl.pr, (
          <RecordsBlock st={st} setSt={setSt} noPrCount={noPrCount} prOpen={prOpen} prRows={prRows} setPrOpen={setPrOpen} />
        ))
        ])}
        <h2 className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 pt-3">{RQ('Подробности за период', 'Period details')}</h2>
        {G('period', [
          A('ex', RQ('Упражнения', 'Exercises'), 'dumbbell', tl.ex, (
          <PeriodExercisesBlock exName={exName} exRows={exRows} maxExTon={maxExTon} />
        ), true),
          A('bal', i18t("Movement balance"), 'swap', tl.bal, (
          <BalanceBlock pullV={pullV} pushPct={pushPct} pushV={pushV} />
        ), true)
        ])}
        <h2 className="text-[13px] font-semibold t-sec uppercase tracking-[0.06em] px-1 pt-3">{RQ('История', 'History')}</h2>
        {G('hist', [
          A('hist', RQ('Тренировки', 'Workouts'), 'history', tl.hist, (
          <HistoryBlock histAll={histAll} histK={histK} setHistAll={setHistAll} setHistK={setHistK} wlist={wlist} />
        ), true),
          A('cal', RQ('Календарь', 'Calendar'), 'cal', tl.cal, (
          <ActivityBlock T={T} cardCount={cardCount} cardSet={cardSet} hmWeeks={hmWeeks} outCount={outCount} outMap={outMap} st={st} trainCount={trainCount} trainSet={trainSet} />
        ), true),
          A('cyc', i18t("Cycle volume"), 'chart', tl.cyc, (
          <CycleVolumeBlock c={cycC} cur={cur} fair={fair} hasPrev={hasPrev} prev={prev} st={st} />
        ), true),
          aiCard
        ])}      </div>)}


      {seg === 'body' && <BodyMeasures st={st} setSt={setSt} />}

      {!(seg === 'str' && anyDoneEver(st)) && aiCard}
      {isSimple(st) && anyDoneEver(st) && <MoreAnalytics setSt={setSt} />}
    </div>
  );
}


