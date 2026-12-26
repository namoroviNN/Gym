function CardioData({ st, setSt }) {
  const [bk, setBk] = useState(readBk);
  const [dl, setDl] = useState(null);
  const [bkText, setBkText] = useState('');
  const [pending, setPending] = useState(null);
  const [canInstall, setCanInstall] = useState(!!installBus.ev);
  const fileRef = useRef(null);
  useEffect(() => {
    const f = () => setCanInstall(!!installBus.ev);
    installBus.subs.push(f); f();
    return () => { installBus.subs = installBus.subs.filter(x => x !== f); };
  }, []);
  useEffect(() => {
    let off = false;
    try { getDownloads().then(d => { if (!off) setDl(d || null); }).catch(() => {}); } catch (e) { quiet(e); }
    return () => { off = true; };
  }, []);
  const doInstall = async () => { const ev = installBus.ev; if (!ev) return; try { await ev.prompt(); await ev.userChoice; } catch (e) { quiet(e); } installBus.ev = null; setCanInstall(false); };
  const total = () => (st.cardio || []).length + (st.body || []).length + (st.girth || []).length + countWorkouts(st);
  const markBackup = () => { const at = Date.now(), count = total(); setBk({ at, count }); try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date(at).toISOString(), lastBackupWorkoutsCount: count })); } catch (e) { quiet(e); } };
  const n = total();
  const days = bk ? Math.max(0, Math.floor((Date.now() - bk.at) / 86400000)) : null;
  const due = bk ? (days >= 14 || n - bk.count >= 5) : n >= 5;
  const line = !bk ? i18t("No backup saved yet") : i18t("Last backup: {{d}} · {{ago}}", { d: new Date(bk.at).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }), ago: days === 0 ? i18t("today") : i18p("plural.daysAgo", days) });
  const hint = !due || !bk ? '' : days >= 14 ? i18t("More than two weeks have passed: update your backup.") : i18t("New entries since the last backup: {{n}}.", { n: n - bk.count });
  const exportBackup = async () => {
    const text = JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: st }, null, 2);
    setBkText('');
    if (dl) {
      try { const r = await dl.save({ filename: 'training-diary-' + today() + '.json', data: text }); notify(r.status === 'saved' ? i18t("Backup saved") : i18t("Backup shared")); markBackup(); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); markBackup(); notify(i18t("Download isn't available here; the backup was copied to the clipboard. Paste it into notes or save it as a .json file")); }
    catch (e) { notify(i18t("Download isn't available here. Copy the text below and save it as a .json file")); }
  };
  const exportCsv = async () => {
    const text = buildCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { notify(i18t("No completed sets to export yet")); return; }
    setBkText('');
    if (dl) {
      try { await dl.save({ filename: 'training-history-' + today() + '.csv', data: text }); notify(i18t("History saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); notify(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { notify(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const exportCardioCsv = async () => {
    const text = buildCardioCsv(st);
    if (text.split('\r\n').filter(Boolean).length < 2) { notify(i18t("No cardio or weight entries to export yet")); return; }
    setBkText('');
    if (dl) {
      try { await dl.save({ filename: 'cardio-history-' + today() + '.csv', data: text }); notify(i18t("History saved as CSV")); return; }
      catch (e) { if (e && e.code === 'declined') { notify(i18t("Save cancelled")); return; } }
    }
    setBkText(text);
    try { await navigator.clipboard.writeText(text); notify(i18t("Download isn't available here; the CSV was copied to the clipboard. Paste it into notes and save it as a .csv file")); }
    catch (e) { notify(i18t("Download isn't available here. Copy the text below and save it as a .csv file")); }
  };
  const parse = text => {
    try {
      const j = JSON.parse(text), d = j && j.data ? j.data : j;
      if (!d || !Array.isArray(d.program) || !d.program.length || !d.logs || typeof d.logs !== 'object') throw new Error('bad');
      const merged = migrate({ ...defaultState(), ...d, v: d.v || 1 });
      merged.maxCycle = Math.max(merged.maxCycle || 1, merged.cycle || 1);
      if (!merged.program.some(x => x.id === merged.day)) merged.day = merged.program[0].id;
      if (!Array.isArray(merged.notes)) merged.notes = [];
      setPending(sane(merged));
    } catch (e) { setPending(null); notify(i18t("Couldn't read the data. A JSON backup from this app is required.")); }
  };
  const onFile = ev => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return; const rd = new FileReader(); rd.onload = () => parse(String(rd.result)); rd.onerror = () => notify(i18t("Couldn't open the file")); rd.readAsText(f); };
  const btn = "h-12 rounded-[var(--radius-control)] bg-[var(--bg-control)] font-semibold text-[15px] flex items-center justify-center gap-2";
  return (
    <FoldCard id="bk-body" icon="download" title={i18t("Backup")} sub={line} accent={due} defaultOpen={false}>
      <p className="text-[14px] t-sec">{i18t("Move data between phone and computer: save the file on one device and load it on another.")}</p>
      {(STORE.mirror || STORE.persisted) && <div className="mt-2 flex items-center gap-1.5 text-[13px] t-sec"><span className="flex" style={{ color: 'var(--accent)' }}><Icon n="check" size={14} sw={2.6} /></span>{STORE.persisted ? i18t("Storage is protected from automatic browser cleanup") : i18t("A spare copy is kept in the browser's second storage")}</div>}
      {hint && <div className="num text-[13px] mt-3 px-3 py-2.5 leading-snug" role="status" style={{ borderRadius: 'var(--radius-control)', border: '1px solid ' + (due ? 'var(--border-accent)' : 'transparent'), background: due ? 'var(--accent-soft)' : 'var(--bg-control)', color: due ? 'var(--accent)' : 'var(--text-secondary)' }}>{hint}</div>}
      <div className="grid grid-cols-1 gap-2 mt-2">
        <button onClick={exportBackup} className={btn} style={tapStyle}><Icon n="download" size={18} />{i18t("Download backup (JSON)")}</button>
        <button onClick={exportCsv} className={btn} style={tapStyle}><Icon n="download" size={18} />{i18t("Download history (CSV)")}</button>
        <button onClick={exportCardioCsv} className={btn} style={tapStyle}><Icon n="download" size={18} />{i18t("Download cardio and weight (CSV)")}</button>
        <button onClick={() => fileRef.current && fileRef.current.click()} className={btn} style={tapStyle}><Icon n="upload" size={18} />{i18t("Load from file")}</button>
      </div>
      <AutoBackup st={st} setSt={setSt} />
      <ImportCard st={st} setSt={setSt} inline />
      {canInstall && <button onClick={doInstall} className="mt-2 w-full h-12 rounded-[var(--radius-control)] font-semibold text-[15px] flex items-center justify-center gap-2 t-pri" style={{ background: 'var(--bg-control)', border: '1px solid var(--border-accent)', ...tapStyle }}><Icon n="download" size={18} />{i18t("Install to Home Screen")}</button>}
      <input ref={fileRef} id="cardio-backup-file" type="file" accept=".json,application/json" className="hidden" onChange={onFile} />
      {bkText && <textarea id="cardio-backup-text" readOnly aria-label={i18t("Backup text")} className="mt-2 w-full h-40 bg-[var(--bg-control)] rounded-[var(--radius-control)] p-3 t-sec resize-none" value={bkText} onFocus={e => e.target.select()} />}
      {pending && (
        <div className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
          <div className="text-[14px] font-semibold">{i18t("Replace current data?")}</div>
          <div className="text-[13px] t-sec mt-1 num">{i18t("In backup: cardio {{c}}, weigh-ins {{w}}, workouts {{s}}.", { c: (pending.cardio || []).length, w: (pending.body || []).length, s: countWorkouts(pending) })}{' '}{i18t("Data on this device will be replaced.")}</div>
          <div className="flex gap-2 mt-3">
            <button onClick={() => setPending(null)} className="flex-1 h-11 rounded-[var(--radius-control)] bg-[var(--bg-card)] font-semibold" style={tapStyle}>{i18t("Cancel")}</button>
            <button onClick={() => { dropUndo(); setSt(pending); setPending(null); notify(i18t("Data loaded")); }} className="flex-1 h-11 rounded-[var(--radius-control)] font-semibold" style={{ color: 'var(--danger)', background: 'var(--danger-soft)', ...tapStyle }}>{i18t("Replace")}</button>
          </div>
        </div>
      )}
    </FoldCard>
  );
}

function CardioAnalytics({ st, range, compact, bare }) {
  const T = today();
  const cardio = st.cardio || [], body = st.body || [];
  if (compact && !cardio.length && !body.length) return null;
  const g = st.cGoals || normGoals(null);
  const list = cardio.filter(x => x.date >= range[0] && x.date <= range[1]);
  const inB = body.filter(x => x.date >= range[0] && x.date <= range[1]);
  const tot = list.reduce((a, x) => ({ min: a.min + x.min, km: a.km + x.km, kcal: a.kcal + x.kcal }), { min: 0, km: 0, kcal: 0 });
  const byType = {};
  list.forEach(x => { const o = byType[x.type] = byType[x.type] || { min: 0, n: 0 }; o.min += x.min; o.n += 1; });
  const types = Object.keys(byType).sort((a, b) => byType[b].min - byType[a].min);
  const maxMin = Math.max(1, ...types.map(k => byType[k].min));
  const mon = mondayOf(T), weeks = [];
  for (let i = 7; i >= 0; i--) { const m = addDays(mon, -7 * i), s = weekStats(st, m); weeks.push({ mon: m, min: s.min, hit: goalHit(g, s) }); }
  const longest = cardio.reduce((b, x) => (!b || x.min > b.min) ? x : b, null);
  const farthest = cardio.reduce((b, x) => (x.km > 0 && (!b || x.km > b.km)) ? x : b, null);
  const cv = kg => kg * (UNIT.sys === 'imperial' ? KG_LBS : 1);
  const dn = v => fmtN(Math.round(v * 10) / 10);
  const first = inB[0], last = inB[inB.length - 1];
  const tile = (label, v, u) => <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[13px] t-sec">{label}</div><div className="num text-[22px] font-bold mt-0.5">{v}{u && <span className="u">{u}</span>}</div></div>;
  const Wrap = bare ? 'div' : 'section';
  return (
    <Wrap className={bare ? '' : cardCls + " p-4"}>
      {!bare && <h2 className="text-[17px] font-semibold">{i18t("Cardio and weight")}</h2>}
      {!cardio.length && !body.length && <div className="text-[14px] t-sec py-6 text-center">{i18t("No cardio or weigh-ins yet.")}</div>}
      {(cardio.length > 0 || body.length > 0) && (
        <>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {tile(i18t("Sessions"), list.length)}
            {tile(i18t("Minutes"), fmtN(tot.min), '')}
            {tile(i18t("Distance"), fDist(tot.km), dLab())}
            {tile(i18t("Calories"), (tot.kcal > 0 ? '≈ ' : '') + fmtN(tot.kcal), i18t("kcal"))}
          </div>
          {!list.length && <div className="text-[13px] t-mut mt-3">{i18t("No cardio in this period.")}</div>}
          {types.length > 0 && (
            <div className="mt-4">
              <div className="text-[13px] font-semibold mb-2">{i18t("By activity")}</div>
              {types.map(k => (
                <div key={k} className="mb-2">
                  <div className="flex justify-between text-[13px]"><span>{ctName(k)}</span><span className="num t-sec">{i18t("{{n}} min", { n: fmtN(byType[k].min) })} · {byType[k].n}</span></div>
                  <div className="mt-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--accent-soft)' }}><div style={{ width: Math.max(4, Math.round(byType[k].min / maxMin * 100)) + '%', height: '100%', background: 'var(--accent)', borderRadius: 999 }} /></div>
                </div>
              ))}
            </div>
          )}
          {!bare && cardio.length > 0 && (
            <div className="mt-4">
              <div className="text-[13px] font-semibold">{i18t("Minutes per week")}</div>
              <WeeksChart weeks={weeks} goal={g.min} />
            </div>
          )}
          {!bare && inB.length > 0 && (
            <div className="mt-4">
              <div className="flex items-baseline justify-between"><div className="text-[13px] font-semibold">{i18t("Weight")}</div>
                {inB.length > 1 && <span className="num text-[13px] t-sec">{dn(cv(first.kg))} → {dn(cv(last.kg))} {wLab()} · <b style={{ color: 'var(--text-primary)' }}>{(last.kg - first.kg > 0 ? '+' : '') + dn(cv(last.kg - first.kg))}</b></span>}
                {inB.length === 1 && <span className="num text-[13px] t-sec">{dn(cv(last.kg))} {wLab()}</span>}
              </div>
              {inB.length > 1 && <WeightChart pts={inB.map(x => ({ date: x.date, v: cv(x.kg) }))} target={g.target > 0 ? cv(g.target) : 0} />}
            </div>
          )}
          {(longest || farthest) && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {longest && <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[13px] t-sec">{i18t("Longest session")}</div><div className="num text-[17px] font-bold">{i18t("{{n}} min", { n: longest.min })}</div><div className="text-[12px] t-mut">{ctName(longest.type)} · {shortDay(longest.date)}</div></div>}
              {farthest && <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[13px] t-sec">{i18t("Farthest")}</div><div className="num text-[17px] font-bold">{fDist(farthest.km)}<span className="u">{dLab()}</span></div><div className="text-[12px] t-mut">{ctName(farthest.type)} · {shortDay(farthest.date)}</div></div>}
            </div>
          )}
        </>
      )}
    </Wrap>
  );
}

function StrengthBrief({ st, range }) {
  const ws = completedWorkouts(st).filter(w => w.date && w.date >= range[0] && w.date <= range[1]);
  const ton = ws.reduce((a, w) => a + w.ton, 0), sets = ws.reduce((a, w) => a + w.sets, 0);
  const tile = (label, v, u) => <div className="rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3 min-w-0"><div className="text-[13px] t-sec">{label}</div><div className="num text-[20px] font-bold mt-0.5">{v}{u && <span className="u">{u}</span>}</div></div>;
  return (
    <section className={cardCls + " p-4"}>
      <h2 className="text-[17px] font-semibold">{i18t("Strength training")}</h2>
      <div className="grid grid-cols-3 gap-2 mt-3">
        {tile(i18t("Workouts"), ws.length)}
        {tile(i18t("Sets"), sets)}
        {tile(i18t("Volume"), fmtKg(ton), wLab())}
      </div>
      <p className="text-[13px] t-mut mt-3">{i18t("Full strength analytics: switch to Strength mode in the Program tab.")}</p>
    </section>
  );
}

function CardioStats({ st, setSt }) {
  const [per, setPer] = useState('month');
  const T = today();
  const range = per === 'week' ? [addDays(T, -6), T] : per === 'month' ? [addDays(T, -29), T] : per === '90' ? [addDays(T, -89), T] : ['0000-01-01', '9999-12-31'];
  return (
    <div className="space-y-3">
      <div className="pt-2">
        <div className="text-[13px] t-sec">{i18t("Cardio, weight and workouts")}</div>
        <h1 className="h1">{i18t("Analytics")}</h1>
      </div>
      <div className="seg p-1 flex gap-1" role="radiogroup" aria-label={i18t("Period")}>
        {[['week', i18t("Week")], ['month', i18t("Month")], ['90', i18t("90 days")], ['all', i18t("All time")]].map(([k, a]) => <button key={k} role="radio" aria-checked={per === k} onClick={() => setPer(k)} className={'flex-1 h-10 rounded-[var(--radius-control)] text-[13px] font-semibold ' + (per === k ? 'seg-on' : 'seg-off')} style={tapStyle}>{a}</button>)}
      </div>
      <WeeklyReview st={st} />
      <CardioAnalytics st={st} range={range} />
      <StrengthBrief st={st} range={range} />
    </div>
  );
}


