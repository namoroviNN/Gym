/* ---------- Упражнение убрали и добавили снова ----------
   Записи лежат под номером упражнения, поэтому вернувшееся получает прежний номер: история, вес и сделанные сегодня подходы на месте.
   Ищем только в том же дне той же программы: в другом дне или программе под этим номером появились бы чужие отметки недели.
   past — прежние версии программы, от новой к старой; libOf — упражнение библиотеки или null */
const sameEx = (a, b, libOf) => { const n = x => String(x.name || '').trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' '), la = libOf(a), lb = libOf(b); return la || lb ? la === lb : n(a) !== '' && n(a) === n(b); };
const reviveEx = (logs, prog, dayId, nx, past, libOf) => {
  const busy = new Set(prog.flatMap(d => exsAll(d).map(e => e.id))), last = {}, seen = new Set();
  Object.keys(logs || {}).forEach(k => { const [c, w, id] = k.split('|'); if (anyDoneLog(logs[k])) last[id] = Math.max(last[id] || 0, +c * 10 + +w); });
  let best = null;
  past.forEach(pr => (Array.isArray(pr) ? pr : []).forEach(d => {
    if (!d || d.id !== dayId || !Array.isArray(d.exercises)) return;
    exsAll(d).forEach(e => {
      if (!e || seen.has(e.id) || busy.has(e.id) || !last[e.id]) return;
      seen.add(e.id); /* берём самую новую версию этого упражнения */
      if (sameEx(e, nx, libOf) && (!best || last[e.id] > last[best.id])) best = e;
    });
  }));
  if (!best) return nx;
  const { prev, ss, from, ...old } = best, pv = prevOf(best).filter(x => x && !busy.has(x.id));
  return { ...old, name: nx.name, ...(nx.lib ? { lib: nx.lib } : {}), ...(nx.from ? { from: nx.from } : {}), ...(pv.length ? { prev: pv } : {}) };
};
/* Прежние версии программы: журнал, затем её начальный состав */
const pastProgs = pid => { const t = PROG_TPL.find(x => x.id === pid); return [...readPH().filter(x => x.pid === pid).reverse().map(x => normProgram(x.program)), ...(t ? [buildTplProgram(t)] : pid === 'main' ? [defaultState().program] : [])]; };
const reviveIn = (st, pid, dayId, nx) => reviveEx(st.logs, progOf(st, pid), dayId, nx, pastProgs(pid), libFor);
