/* Второе хранилище: копия состояния в IndexedDB. Если localStorage очистится, данные поднимаются оттуда. */
const IDB = {
  open() {
    return new Promise((res, rej) => {
      try {
        const idb = typeof window !== 'undefined' ? window.indexedDB : null;
        if (!idb) return rej(new Error('no idb'));
        const r = idb.open('smart-training-diary', 1);
        r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); } catch (e) { quiet(e); } };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  async get(k) {
    const db = await IDB.open();
    return new Promise((res, rej) => { try { const q = db.transaction('kv', 'readonly').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); } catch (e) { rej(e); } });
  },
  async set(k, v) {
    const db = await IDB.open();
    return new Promise((res, rej) => { try { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); } catch (e) { rej(e); } });
  },
};
const STORE = { persisted: null, mirror: false };
/* ---------- Автокопия: после каждой новой завершённой тренировки ---------- */
/* 1) снимок внутри браузера (последние 10); 2) если связан файл (Chrome/Edge на компьютере) — тихая перезапись файла */
const SNAP_MAX = 10;
const AUTO = { subs: [], snaps: null, file: null, filePerm: '', lastAt: 0, err: '' };
const autoPing = () => AUTO.subs.forEach(f => { try { f(); } catch (e) { quiet(e); } });
const canLinkFile = () => { try { return typeof window.showSaveFilePicker === 'function' && topLevel(); } catch (e) { return false; } };
async function loadAuto() {
  try { const raw = await IDB.get('snaps'); const a = raw ? JSON.parse(raw) : []; AUTO.snaps = Array.isArray(a) ? a.filter(x => x && x.at && x.data).slice(-SNAP_MAX) : []; } catch (e) { AUTO.snaps = []; }
  try { const h = await IDB.get('bkFile'); if (h && typeof h.queryPermission === 'function') { AUTO.file = h; AUTO.filePerm = await h.queryPermission({ mode: 'readwrite' }); } } catch (e) { quiet(e); }
  autoPing();
}
const backupText = state => JSON.stringify({ app: 'smart-training-diary', version: 1, exportedAt: new Date().toISOString(), data: state }, null, 2);
async function writeLinkedFile(state, ask) {
  const h = AUTO.file;
  if (!h) return false;
  try {
    let perm = await h.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted' && ask) perm = await h.requestPermission({ mode: 'readwrite' });
    AUTO.filePerm = perm;
    if (perm !== 'granted') { autoPing(); return false; }
    const w = await h.createWritable(); await w.write(backupText(state)); await w.close();
    try { localStorage.setItem(BK_KEY, JSON.stringify({ lastBackupAt: new Date().toISOString(), lastBackupWorkoutsCount: entriesTotal(state) })); } catch (e) { quiet(e); }
    AUTO.err = ''; autoPing(); return true;
  } catch (e) { AUTO.err = String((e && e.message) || e); autoPing(); return false; }
}
async function autoBackup(state) {
  try {
    await loadAuto(); /* свежий список: точку могла добавить другая открытая копия */
    const snaps = (AUTO.snaps || []).concat([{ at: Date.now(), workouts: countWorkouts(state), data: state }]).slice(-SNAP_MAX);
    await IDB.set('snaps', JSON.stringify(snaps));
    AUTO.snaps = snaps; AUTO.lastAt = Date.now();
  } catch (e) { quiet(e); }
  await writeLinkedFile(state, false);
  autoPing();
}
async function linkBackupFile(state) {
  const h = await window.showSaveFilePicker({ suggestedName: 'gymotryad-autobackup.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
  AUTO.file = h; AUTO.filePerm = 'granted';
  try { await IDB.set('bkFile', h); } catch (e) { quiet(e); }
  return writeLinkedFile(state, true);
}
async function unlinkBackupFile() { AUTO.file = null; AUTO.filePerm = ''; try { await IDB.set('bkFile', null); } catch (e) { quiet(e); } autoPing(); }
function useAuto() { const [, f] = useState(0); useEffect(() => { const g = () => f(x => x + 1); AUTO.subs.push(g); if (!AUTO.snaps) loadAuto(); return () => { AUTO.subs = AUTO.subs.filter(x => x !== g); }; }, []); return AUTO; }
function AutoBackup({ st, setSt }) {
  const A = useAuto();
  const [restore, setRestore] = useState(false);
  const [ask, setAsk] = useState(null);
  const [msg, setMsg] = useState('');
  const snaps = (A.snaps || []).slice().reverse();
  const when = at => new Date(at).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const link = async () => { setMsg(''); try { const ok = await linkBackupFile(st); setMsg(ok ? i18t("File linked. It will be updated after every workout.") : i18t("Couldn't write to the file")); } catch (e) { if (!(e && e.name === 'AbortError')) setMsg(i18t("Couldn't write to the file")); } };
  const regrant = async () => { const ok = await writeLinkedFile(st, true); setMsg(ok ? i18t("File updated") : i18t("Couldn't write to the file")); };
  return (
    <div className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-3">
      <div className="flex items-center gap-2"><span className="flex" style={{ color: 'var(--accent)' }}><Icon n="history" size={16} /></span><span className="text-[14px] font-semibold">{i18t("Auto backup")}</span></div>
      <p className="text-[14px] t-sec leading-snug mt-1 num">{snaps.length ? i18t("A copy is saved automatically after every workout. Last: {{d}} · copies kept: {{n}}.", { d: when(snaps[0].at), n: snaps.length }) : i18t("A copy will be saved automatically after every completed workout.")}</p>
      {snaps.length > 0 && <button onClick={() => setRestore(v => !v)} aria-expanded={restore} className="mt-2 h-9 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{restore ? i18t("Hide copies") : i18t("Restore from a copy")}</button>}
      <div className={'fold' + (restore ? ' open' : '')} aria-hidden={!restore}><div className="fold-in"><div className="mt-2 space-y-1">
        {snaps.map(x => (
          <div key={x.at} className="flex items-center gap-2 rounded-[10px] bg-[var(--bg-card)] px-3 py-2">
            <span className="flex-1 min-w-0 text-[13px] num">{when(x.at)} · {i18p("plural.workouts", x.workouts || 0)}</span>
            {ask === x.at
              ? <button onClick={() => { dropUndo(); setSt(sane(renameOld(migrate({ ...defaultState(), ...x.data })))); setAsk(null); setRestore(false); notify(i18t("Data restored from the copy of {{d}}", { d: when(x.at) })); }} className="shrink-0 h-8 px-3 rounded-full text-[13px] font-semibold" style={{ color: 'var(--danger)', border: '1px solid var(--danger)' }}>{i18t("Replace current data")}</button>
              : <button onClick={() => setAsk(x.at)} className="shrink-0 h-8 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Restore")}</button>}
          </div>
        ))}
      </div></div></div>
      {canLinkFile() ? (
        A.file
          ? <div className="mt-2 text-[13px] leading-snug">
              <div className="t-sec">{i18t("Linked file: {{n}}. It is updated after every workout.", { n: A.file.name || 'gymotryad-autobackup.json' })}</div>
              {A.filePerm !== 'granted' && <button onClick={regrant} className="mt-2 h-9 px-3 rounded-full text-[13px] font-semibold" style={btnSoft}>{i18t("Allow writing to the file")}</button>}
              <button onClick={unlinkBackupFile} className="mt-2 ms-2 h-9 px-3 rounded-full text-[13px] font-semibold t-sec bg-[var(--bg-card)]" style={tapStyle}>{i18t("Unlink")}</button>
            </div>
          : <button onClick={link} className="mt-2 w-full h-10 rounded-[var(--radius-control)] text-[14px] font-semibold flex items-center justify-center gap-1.5" style={btnSoft}><Icon n="link" size={15} />{i18t("Link a backup file on this computer")}</button>
      ) : <p className="text-[14px] t-mut leading-snug mt-2">{i18t("These copies live inside this browser and protect against mistakes and failed imports. To move data to another device or protect against losing the phone, save a file with the button above.")}</p>}
      {msg && <div className="text-[13px] t-sec mt-2" role="status">{msg}</div>}
    </div>
  );
}
const hasSaved = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
