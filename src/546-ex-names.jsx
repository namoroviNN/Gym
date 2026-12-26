/* ---------- Имена упражнений в аналитике ----------
   Упражнение убрали из программы, а подходы остались: имя берём из истории программы, затем из начальной и готовых программ */
const _lost = { raw: null, m: {} };
const lostName = id => {
  let raw = ''; try { raw = localStorage.getItem(PH_KEY) || ''; } catch (e) { quiet(e); }
  if (_lost.raw !== raw) { const m = {}; readPH().forEach(x => x.program.forEach(d => { if (d && Array.isArray(d.exercises)) exsAll(d).forEach(e => { if (e && e.id != null && e.name) m[e.id] = String(e.name); }); })); _lost.raw = raw; _lost.m = m; }
  if (_lost.m[id]) return trName(_lost.m[id], CUR.res);
  if (DEF_LIB[id] && LIB_BY_ID[DEF_LIB[id]]) return i18t(LIB_BY_ID[DEF_LIB[id]].name);
  for (const t of PROG_TPL) for (let di = 0; di < t.split.length; di++) { const i = t.split[di].ex.findIndex((x, k) => tplExId(t, di, k) === id); if (i >= 0) return i18t(t.split[di].ex[i][0]); }
  return '';
};
/* Одно и то же упражнение может стоять в двух тренировках или прийти заменой: записи раздельные, а в аналитике это одна строка.
   ids — номера в порядке важности, nameOf — имя или '' (безымянные не объединяем). Ответ: номер → номер, под которым его показывать */
const mergeByName = (ids, nameOf) => {
  const by = {}, out = {};
  ids.forEach(id => { if (id in out) return; const n = String(nameOf(id) || '').trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' '); out[id] = n ? (by[n] = by[n] || id) : id; });
  return out;
};
