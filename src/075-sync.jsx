/* ---------- Несколько открытых копий дневника ----------
   Иконка на экране и вкладка браузера (или две вкладки) пишут в одно хранилище. Чтобы копии не затирали друг друга:
   1) другая копия что-то записала или мы вернулись в приложение — сразу забираем новое (pull);
   2) перед своей записью смотрим, не записал ли кто-то раньше нас: если да — объединяем, а не пишем поверх (save).
   rv в начале записи — её номер. Номер не вырос, а содержимое другое — писала копия, которая наших изменений не видела
   (например, открытая до обновления): берём из неё только то, чего у нас нет */
const isRec = x => !!x && typeof x === 'object' && !Array.isArray(x);
const sameJ = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const rowId = x => (!isRec(x) ? '' : x.id != null ? String(x.id) : x.date ? String(x.date) : x.p && x.k ? x.p + '|' + x.k : '');
const doneCount = a => a.filter(x => x && x.done).length;
/* Подходы одного упражнения, тронутые в двух копиях: сделанный важнее несделанного, при равенстве — мой */
function joinSets(b, m, t) {
  if (m.length !== t.length) return doneCount(t) > doneCount(m) ? t : m;
  return m.map((x, i) => {
    const y = t[i], z = b && b.length === m.length ? b[i] : undefined;
    if (sameJ(x, y)) return x;
    if (z !== undefined && sameJ(x, z)) return y;
    if (z !== undefined && sameJ(y, z)) return x;
    return y && y.done && !(x && x.done) ? y : x;
  });
}
/* Программа, её периодизация и место в цикле берутся целиком: половина от одной копии и половина от другой дали бы кашу */
const JOIN_WHOLE = ['program', 'per', 'pos'];
/* b — общая точка, m — моё, t — чужое. Что менял только я — моё, что только другая копия — чужое, тронули оба — разбираем глубже.
   Общей точки нет (b === undefined) — собираем всё из обеих, при споре моё */
function join3(b, m, t, key) {
  if (sameJ(m, t)) return m;
  if (b !== undefined) { if (sameJ(m, b)) return t; if (sameJ(t, b)) return m; }
  if (JOIN_WHOLE.includes(key)) return m;
  if (key === 'maxCycle') return Math.max(m, t);
  if (key === 'sets' && Array.isArray(m) && Array.isArray(t)) return joinSets(Array.isArray(b) ? b : null, m, t);
  if (isRec(m) && isRec(t)) {
    const out = {}, B = isRec(b) ? b : {};
    new Set([...Object.keys(m), ...Object.keys(t)]).forEach(k => {
      const was = k in B;
      if (k in m && k in t) out[k] = join3(was ? B[k] : undefined, m[k], t[k], k);
      else if (k in m) { if (!was || !sameJ(m[k], B[k])) out[k] = m[k]; }
      else if (!was || !sameJ(t[k], B[k])) out[k] = t[k];
    });
    return out;
  }
  if (Array.isArray(m) && Array.isArray(t)) {
    /* списки записей — по их номеру или дате: порядок мой, новое от другой копии в конце */
    const by = a => { const o = new Map(); a.forEach(x => o.set(rowId(x), x)); return o; }, M = by(m), T = by(t), B = Array.isArray(b) ? by(b) : new Map();
    if (M.has('') || T.has('') || M.size !== m.length || T.size !== t.length) return m;
    const out = [];
    m.forEach(x => { const id = rowId(x); if (T.has(id)) out.push(join3(B.get(id), x, T.get(id), '')); else if (!B.has(id) || !sameJ(x, B.get(id))) out.push(x); });
    t.forEach(x => { const id = rowId(x); if (!M.has(id) && (!B.has(id) || !sameJ(x, B.get(id)))) out.push(x); });
    return out;
  }
  return m;
}
/* Активная программа лежит на верхнем уровне, остальные — в programs. Для объединения раскладываем все одинаково, по номерам */
const PROG_F = ['program', 'cycle', 'maxCycle', 'week', 'day', 'plan', 'per'];
const progBox = ({ cycle, week, day, ...o }) => ({ ...o, pos: { cycle, week, day } });
const progUnbox = ({ pos, ...o }) => ({ ...o, ...pos });
function splitState(s) {
  const act = s.progId || 'main', own = { name: s.progName || '' }, rest = { ...s };
  PROG_F.forEach(k => { own[k] = s[k]; delete rest[k]; });
  ['progId', 'progName', 'programs', 'rv'].forEach(k => { delete rest[k]; });
  const progs = { [act]: progBox(own) };
  Object.keys(s.programs || {}).forEach(id => { if (id !== act && isRec(s.programs[id])) progs[id] = progBox(s.programs[id]); });
  return { act, rest, progs };
}
function joinStates(b, m, t) {
  const B = b ? splitState(b) : null, M = splitState(m), T = splitState(t);
  const progs = join3(B ? B.progs : undefined, M.progs, T.progs);
  const act = [B && M.act === B.act ? T.act : M.act, M.act, T.act].find(id => progs[id]) || Object.keys(progs)[0];
  const { name, ...own } = progUnbox(progs[act]), programs = {};
  Object.keys(progs).forEach(id => { if (id !== act) programs[id] = progUnbox(progs[id]); });
  return sane({ ...join3(B ? B.rest : undefined, M.rest, T.rest), ...own, progId: act, progName: name || '', programs });
}
/* Хранилище дневника. raw — последняя известная запись, body — её содержимое без номера, saved — состояние, которое ей равно,
   tidy — открытую запись ещё не сверили: если при чтении она привелась к новому виду, один раз перепишем */
function makeVault(read, write, parse) {
  let raw = null, rv = 0, body = null, saved = null, tidy = true;
  const take = (cur, st) => {
    const p = parse(cur), n = p ? Math.floor(+p.rv) || 0 : 0, fresh = n > rv, mine = saved;
    raw = cur; body = null; saved = null; tidy = false;
    if (!p) return st; /* чужая запись не читается: остаёмся при своём и запишем его поверх */
    delete p.rv;
    if (fresh && st === mine) { rv = n; saved = p; return p; }
    rv = Math.max(rv, n);
    return joinStates(fresh ? mine : null, st, p);
  };
  return {
    open(blank) {
      raw = read(); rv = 0; tidy = true; body = raw == null ? null : raw.replace(/^\{"rv":\d+,/, '{');
      const p = raw == null ? null : parse(raw);
      if (p) { rv = Math.floor(+p.rv) || 0; delete p.rv; }
      return saved = p || blank();
    },
    pull(st) { const cur = read(); return cur == null || cur === raw ? st : take(cur, st); },
    save(st) {
      const was = [raw, rv, body, saved, tidy];
      try {
        const cur = read(), out = cur != null && cur !== raw ? take(cur, st) : st;
        if (cur != null && out === saved && !tidy) return out;
        const b = JSON.stringify({ ...out, rv: undefined });
        if (cur == null || b !== body) { const r = '{"rv":' + (rv + 1) + ',' + b.slice(1); write(r); raw = r; rv++; body = b; }
        saved = out; tidy = false;
        return out;
      } catch (e) { [raw, rv, body, saved, tidy] = was; throw e; } /* не записалось (нет места): при повторе объединим заново */
    },
  };
}
const VAULT = makeVault(() => localStorage.getItem(KEY), v => localStorage.setItem(KEY, v), readState);
/* Что видно на экране «Дневника» и «Программы»: поменялось — экраны пересобираются с чистого листа */
const progKey = s => JSON.stringify([s.progId, s.cycle, s.week, s.day, s.mkActive || '', Object.keys(s.programs || {}), s.program.map(d => [d.id, d.exercises.map(e => e.id)])]);
/* Короткая запись (секундомер, идущий подход), общая для открытых копий: поменяла другая копия — перечитываем.
   Возвращает ссылку на строку, которую мы писали или читали последней */
function useShared(key, again) {
  const go = useRef(null), seen = useRef(undefined); go.current = again;
  if (seen.current === undefined) { try { seen.current = localStorage.getItem(key); } catch (e) { seen.current = null; } }
  useEffect(() => {
    const f = e => {
      if (document.visibilityState === 'hidden' || (e && e.type === 'storage' && e.key !== key)) return;
      let s = null; try { s = localStorage.getItem(key); } catch (x) { quiet(x); }
      if (s !== null && s !== seen.current) { seen.current = s; go.current(); }
    };
    window.addEventListener('storage', f); window.addEventListener('focus', f); window.addEventListener('pageshow', f); document.addEventListener('visibilitychange', f);
    return () => { window.removeEventListener('storage', f); window.removeEventListener('focus', f); window.removeEventListener('pageshow', f); document.removeEventListener('visibilitychange', f); };
  }, []);
  return seen;
}
