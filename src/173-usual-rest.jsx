/* ---------- Обычная пауза ----------
   До неё заполняется кольцо отдыха. Берём середину последних пауз человека: сначала в этом же упражнении, потом во всех. Записей мало — 2 минуты,
   после базовых 2,5, после разминки 1. Виды: set — после рабочего подхода, wu — после разминки, move — перед новым упражнением, trans — внутри суперсета */
const REST_OK = [10, 900], _restMemo = new WeakMap();
function restBook(logs) {
  const was = _restMemo.get(logs); if (was) return was;
  const by = {}, add = (k, t, v) => { (by[k] || (by[k] = [])).push([t, v]); };
  Object.keys(logs).forEach(key => {
    const id = key.split('|')[2], ss = (logs[key] || {}).sets; if (!Array.isArray(ss)) return;
    ss.forEach((x, i) => {
      if (!x || !x.done) return;
      const tr = x.trans > 0, v = tr ? x.trans : x.rest, p = ss[i - 1]; if (!(v >= REST_OK[0] && v <= REST_OK[1])) return;
      const kind = tr ? 'trans' : p && p.done ? (isWarmupSet(p) ? 'wu' : 'set') : 'move', t = x.t > 0 ? x.t : Date.parse(x.d || '') || 0;
      add(kind + '|' + id, t, v); add(kind, t, v);
    });
  });
  const mid = a => { const v = a.sort((x, y) => y[0] - x[0]).slice(0, 12).map(x => x[1]).sort((x, y) => x - y), h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };
  const out = {}; Object.keys(by).forEach(k => { if (by[k].length >= (k.indexOf('|') > 0 ? 3 : 5)) out[k] = Math.round(mid(by[k]) / 5) * 5; });
  _restMemo.set(logs, out); return out;
}
/* Сколько секунд отдыха — обычные перед подходом target */
function usualRest(st, target, trans) {
  const find = id => { for (const d of st.program || []) { const e = exsAll(d).find(x => x.id === id); if (e) return e; } return null; };
  let prev = null; /* последний сделанный подход: какой был и в каком упражнении */
  const pre = st.cycle + '|' + st.week + '|';
  Object.keys(st.logs || {}).forEach(k => { if (k.indexOf(pre) === 0) ((st.logs[k] || {}).sets || []).forEach(x => { if (x && x.done && x.t > 0 && (!prev || x.t >= prev.t)) prev = { t: x.t, id: k.slice(pre.length), wu: isWarmupSet(x) }; }); });
  const kind = trans ? 'trans' : !prev || prev.id !== target.id ? 'move' : prev.wu ? 'wu' : 'set', b = st.demo ? {} : restBook(st.logs || {});
  const own = b[kind + '|' + target.id] || b[kind]; if (own) return own;
  if (kind === 'trans') return 30;
  if (kind === 'wu') return DUR.wuRest;
  const e = find(kind === 'move' && prev ? prev.id : target.id);
  return pauseSec(e, !!e && !!orderItem(e).multi, 1);
}
