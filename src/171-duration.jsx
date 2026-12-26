/* ---------- Сколько длится тренировка ----------
   Пока записей мало: отдых 2 минуты, после базовых 2,5, подход 40 секунд, разминочный подход с отдыхом 1,5 минуты,
   переход к следующему упражнению 1,5 минуты и 5 минут на старт. Когда набралось две тренировки с отметками времени,
   та же модель сравнивается с тем, сколько они заняли на самом деле, и умножается на темп человека (отдых, очереди, разговоры — всё внутри). */
const DUR = { lead: 300, work: 40, rest: 120, big: 150, wu: 30, wuRest: 60, move: 90 };
const TIME = { k: 1 };
const pauseSec = (e, multi, run) => (e && e.restSec > 0 ? e.restSec : multi ? DUR.big : DUR.rest) / Math.max(1, run || 1);
const round5 = m => Math.max(5, Math.round(m / 5) * 5);
const _paceMemo = new WeakMap();
/* k — во сколько раз человек медленнее модели; n — по скольким тренировкам посчитано (0 — своих данных нет) */
function paceOf(st) {
  const logs = st && st.logs; if (!logs || typeof logs !== 'object' || st.demo) return { k: 1, n: 0 };
  const was = _paceMemo.get(logs); if (was) return was;
  const byId = {}, kind = {}; [st.program, ...Object.values(st.programs || {}).map(x => x && x.program)].forEach(p => (Array.isArray(p) ? p : []).forEach(d => exsAll(d).forEach(e => { byId[e.id] = e; })));
  const info = id => kind[id] || (kind[id] = byId[id] ? { e: byId[id], multi: !!orderItem(byId[id]).multi } : { e: null, multi: false });
  const m = []; Object.keys(logs).forEach(k => { const id = k.split('|')[2]; ((logs[k] || {}).sets || []).forEach(x => { if (x && x.done && x.t > 0) m.push({ t: x.t, id, wu: isWarmupSet(x), trans: x.trans > 0 }); }); });
  m.sort((a, b) => a.t - b.t);
  const parts = []; m.forEach((x, i) => { if (!i || x.t - m[i - 1].t > GAP_MS) parts.push([]); parts[parts.length - 1].push(x); });
  const r = [];
  for (let i = parts.length - 1; i >= 0 && r.length < 8; i--) {
    const q = parts[i]; if (q.filter(x => !x.wu).length < 6 || Date.now() - q[q.length - 1].t < GAP_MS / 2) continue; /* слишком короткая или ещё идёт */
    const gaps = q.slice(1).map((x, j) => x.t - q[j].t).sort((a, b) => a - b);
    if (gaps[Math.floor(gaps.length / 2)] < 45000) continue; /* отметили всё разом после тренировки: по такому темп не узнать */
    let real = 0, model = 0;
    for (let j = 1; j < q.length; j++) {
      const a = q[j - 1], b = q[j], f = info(a.id);
      real += Math.min(600, (b.t - a.t) / 1000);
      model += b.trans ? 60 : (a.wu ? DUR.wuRest : pauseSec(f.e, f.multi)) + (b.wu ? DUR.wu : DUR.work) + (a.id === b.id ? 0 : DUR.move);
    }
    r.push(real / model);
  }
  const s = r.slice().sort((a, b) => a - b), h = Math.floor(s.length / 2);
  const out = s.length < 2 ? { k: 1, n: 0 } : { k: Math.min(2.5, Math.max(0.6, s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2)), n: s.length };
  _paceMemo.set(logs, out); return out;
}
/* Секунды на список: { multi, rest, n — рабочих, wu — разминочных, fresh — к нему ещё надо подойти } */
const listSec = xs => { const a = xs.filter(x => x.n > 0 || x.wu > 0); return a.length ? Math.max(DUR.work, a.reduce((t, x) => t + x.wu * (DUR.wu + DUR.wuRest) + x.n * (DUR.work + x.rest) + (x.fresh ? DUR.move : 0), 0) - a[a.length - 1].rest - (a.every(x => x.fresh) ? DUR.move : 0)) : 0; };
/* День программы целиком, в минутах без округления */
const dayMins = d => {
  const xs = (d.exercises || []).map(e => { const multi = !!orderItem(e).multi, run = ssRunOf(d.exercises, e.id), ds = defaultSets(); return { rest: pauseSec(e, multi, run ? run.length : 1), n: ds.filter(x => !x.wu).length, wu: ds.filter(x => x.wu).length, fresh: true }; });
  return xs.length ? (DUR.lead + TIME.k * listSec(xs)) / 60 : 0;
};
const estMins = program => { const d = (program || []).filter(x => x && x.exercises && x.exercises.length); return d.length ? Math.max(15, round5(d.reduce((t, x) => t + dayMins(x), 0) / d.length)) : 0; };
