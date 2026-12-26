/* ---------- Отмена ----------
   «Отменить» и «Вернуть» возвращают только то, что изменило само действие, а всё сделанное после него остаётся.
   was — до действия, aft — сразу после него, now — сейчас. По каждой части записи:
   после действия её не трогали — как было до него; действие её не меняло — как сейчас;
   меняли и оно, и потом — разбираем глубже, а в неделимом остаётся более позднее.
   Программа, её периодизация и место в цикле возвращаются целиком (JOIN_WHOLE) */

/* Равенство по содержимому, порядок полей не важен. Нетронутые части — те же самые объекты, поэтому это быстро даже на большой истории */
const eqv = (a, b) => a === b || (a !== a && b !== b) || (isRec(a) && isRec(b) ? Object.keys({ ...a, ...b }).every(k => eqv(a[k], b[k])) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => eqv(x, b[i])) : false);
/* Кто с кем в паре: для каждого элемента b — его номер в x или -1. Длина та же — пары по порядку. Иначе ищем одинаковые, из равных
   берём самый ранний; то, что между ними, считаем изменённым по порядку, лишнее — убранным или добавленным */
function pairSeq(b, x) {
  const n = b.length, m = x.length;
  if (n === m) return b.map((_, i) => i);
  const same = b.map(v => x.map(w => eqv(v, w))), to = new Array(n).fill(-1);
  const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = same[i][j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  let i = 0, j = 0, i0 = 0, j0 = 0;
  const gap = () => { for (; i0 < i && j0 < j; i0++, j0++) to[i0] = j0; };
  while (i < n && j < m) {
    if (same[i][j]) { gap(); to[i] = j; i0 = ++i; j0 = ++j; }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++;
    else j++;
  }
  i = n; j = m; gap();
  return to;
}
/* Подходы. Их номера сдвигаются, поэтому сверяем по содержимому. Отметку, поставленную или снятую после действия, не трогаем;
   подход, который добавило действие, уходит, если его не успели сделать */
function undoSets(b, m, t) {
  const mi = pairSeq(b, m), ti = pairSeq(b, t), inM = new Set(mi), inT = new Set(ti), out = [];
  let pm = 0, pt = 0;
  const back = to => { for (; pm < to; pm++) if (!inM.has(pm)) out.push(m[pm]); }, later = to => { for (; pt < to; pt++) if (!inT.has(pt)) out.push(t[pt]); };
  b.forEach((z, i) => {
    const x = mi[i] < 0 ? null : m[mi[i]], y = ti[i] < 0 ? null : t[ti[i]];
    if (x) { back(mi[i]); pm = mi[i] + 1; }
    if (y) { later(ti[i]); pt = ti[i] + 1; }
    if (!y) return; /* убрали позже */
    if (!x) { if (y.done && !z.done) out.push(y); return; }
    out.push(eqv(y, z) ? x : eqv(x, z) || !y.done !== !z.done ? y : undoKeys(z, x, y));
  });
  back(m.length); later(t.length);
  return out;
}
/* Списки с номерами или датами (заметки, взвешивания, домашние упражнения) и списки номеров (отметки дня, порядок).
   Меняло ли действие порядок: да — возвращаем прежний, нет — нынешний, а возвращённое встаёт рядом со своими соседями */
function undoList(b, m, t) {
  const idOf = x => (isRec(x) ? rowId(x) : x == null ? '' : String(x)), by = a => new Map(a.map(x => [idOf(x), x])), ob = by(b), om = by(m), ot = by(t);
  if ([[ob, b], [om, m], [ot, t]].some(([o, a]) => o.has('') || o.size !== a.length)) return t;
  const keep = id => (ot.has(id) ? !ob.has(id) || om.has(id) : om.has(id) && !ob.has(id));
  const moved = m.map(idOf).filter(id => ob.has(id)).join('|') !== b.map(idOf).filter(id => om.has(id)).join('|');
  const ids = (moved ? m : t).map(idOf).filter(keep), seq = (moved ? t : m).map(idOf);
  seq.forEach((id, k) => {
    if (!keep(id) || ids.includes(id)) return;
    let at = -1;
    for (let j = k - 1; j >= 0 && at < 0; j--) at = ids.indexOf(seq[j]);
    if (at >= 0) { ids.splice(at + 1, 0, id); return; }
    for (let j = k + 1; j < seq.length && at < 0; j++) at = ids.indexOf(seq[j]);
    ids.splice(at < 0 ? ids.length : at, 0, id);
  });
  return ids.map(id => (!ot.has(id) ? om.get(id) : ob.has(id) ? undo3(ob.get(id), om.get(id), ot.get(id), '') : ot.get(id)));
}
function undo3(b, m, t, key) {
  if (eqv(t, b)) return m;
  if (eqv(m, b) || eqv(m, t)) return t;
  if (JOIN_WHOLE.includes(key)) return m === undefined ? t : m;
  if (Array.isArray(m) && Array.isArray(t)) return undoList(Array.isArray(b) ? b : [], m, t);
  if (isRec(b) && isRec(m) && isRec(t)) return undoKeys(b, m, t);
  return t;
}
function undoKeys(b, m, t) {
  const out = {};
  new Set([...Object.keys(t), ...Object.keys(m)]).forEach(k => { const v = undo3(b[k], m[k], t[k], k); if (v !== undefined) out[k] = v; });
  return out;
}
/* Записи тренировок. Нет записи — подходы по умолчанию. Хват (grip) закрепляется отметками, поэтому он всегда нынешний */
function undoLog(b, m, t, why) {
  if (!eqv(m.sub, b.sub) && doneCount(t.sets) > doneCount(b.sets)) { why.done = 1; return t; } /* подход сделан уже по замене: он её, а не прежнего упражнения */
  const { sets: bs, grip: bg, ...vb } = b, { sets: ms, grip: mg, ...vm } = m, { sets: ts, grip, ...vt } = t;
  return { ...undoKeys(vb, vm, vt), sets: undoSets(bs, ms, ts), ...(grip ? { grip } : {}) };
}
function undoLogs(b, m, t, why) {
  const out = {}, full = (v, k) => { const [c, w, id] = k.split('|'); return v && Array.isArray(v.sets) ? v : { ...v, sets: getSets({}, c, w, id) }; };
  new Set([...Object.keys(t), ...Object.keys(m)]).forEach(k => {
    const vb = b[k], vm = m[k], vt = t[k], v = eqv(vt, vb) ? vm : eqv(vm, vb) || !vt ? vt : undoLog(full(vb, k), full(vm, k), full(vt, k), why);
    if (v) out[k] = v;
  });
  return out;
}
/* Вернёт now, если отменять нечего. why.done — отменить мешает подход: его сделали уже в новом цикле или по замене */
function undoState(was, aft, now, why = {}) {
  if (aft === now) return was;
  const did = Object.keys(now.logs).filter(k => doneCount((now.logs[k] || {}).sets || []) > doneCount((aft.logs[k] || {}).sets || []));
  if ((was.cycle !== aft.cycle || was.week !== aft.week) && did.some(k => k.indexOf(aft.cycle + '|' + aft.week + '|') === 0)) { why.done = 1; return now; }
  const b = splitState(aft), m = splitState(was), t = splitState(now), { logs: lb, ...rb } = b.rest, { logs: lm, ...rm } = m.rest, { logs: lt, ...rt } = t.rest;
  const progs = undoKeys(b.progs, m.progs, t.progs), act = [m.act === b.act ? t.act : m.act, m.act, t.act].find(id => progs[id]) || Object.keys(progs)[0];
  const { name, ...own } = progUnbox(progs[act]), programs = {};
  Object.keys(progs).forEach(id => { if (id !== act) programs[id] = progUnbox(progs[id]); });
  /* вернулась прежняя программа, а упражнение из отменённой успели сделать: оно остаётся в истории своего места, как при возврате из журнала */
  if (act === t.act && did.length && !eqv(own.program, now.program)) own.program = restoreProg({ ...now, logs: Object.fromEntries(did.map(k => [k, now.logs[k]])) }, own.program).program;
  const out = { ...undoKeys(rb, rm, rt), logs: undoLogs(lb, lm, lt, why), ...own, progId: act, progName: name || '', programs };
  return eqv(out, { ...now, rv: undefined, progId: now.progId || 'main', progName: now.progName || '', programs: now.programs || {} }) ? now : sane(out);
}
