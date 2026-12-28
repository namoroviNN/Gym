function sessionSpan(marks) {
  const m = marks.filter(x => x.t > 0).sort((a, b) => a.t - b.t);
  if (!m.length) return { mins: 0, date: '', split: false };
  const parts = [[m[0]]];
  for (let i = 1; i < m.length; i++) { if (m[i].t - m[i - 1].t > GAP_MS) parts.push([]); parts[parts.length - 1].push(m[i]); }
  const ms = parts.reduce((t, q) => t + q[q.length - 1].t - q[0].t, 0);
  const main = parts.reduce((a, b) => (b.length > a.length ? b : a));
  return { mins: Math.round(ms / 60000), date: main[main.length - 1].d || '', split: parts.length > 1 };
}
function renameOld(s) {
  return { ...s, program: s.program.map(d => !d || !Array.isArray(d.exercises) ? d : ({ ...d, exercises: d.exercises.map(x => x && x.name === 'Обратный трицепс / разгибания обратным хватом' ? { ...x, name: i18t("Reverse-grip extensions") } : x) })) };
}
function migrate(s) {
  if (s.v >= 2) return s;
  const logs = {};
  Object.keys(s.logs).forEach(k => {
    /* повреждённые подходы пропускаются: ошибка здесь обнулила бы весь дневник (см. catch в load) */
    const e = s.logs[k], sets = e && Array.isArray(e.sets) ? e.sets.filter(x => x && typeof x === 'object') : [];
    if (sets.length && !sets.some(x => x.wu)) {
      const wu = [0, 1].map(() => ({ w: '', r: '', rir: null, done: false, d: null, wu: true }));
      const work = [...sets];
      while (work.length < 4) work.push({ w: '', r: '', rir: 2, done: false, d: null, wu: false });
      logs[k] = { ...e, sets: [...wu, ...work] };
    } else logs[k] = e;
  });
  return { ...s, logs, v: 2 };
}
function isWarmupSet(x) {
  if (!x || typeof x !== 'object') return false;
  if (x.wu === true || x.wu === 'true' || x.warmup === true || x.type === 'warmup') return true;
  return typeof x.label === 'string' && /^[PР]/i.test(x.label.trim());
}
/* Замена упражнения в программе. Новое получает свой id (своя история и веса), прежнее остаётся в new.prev, если его хоть раз делали.
   exsAt — упражнения дня для конкретной тренировки: если в ней прежнее уже начато, а новое нет, показывается прежнее */
const anyDoneLog = lg => !!(lg && Array.isArray(lg.sets) && lg.sets.some(x => x && x.done));
const prevOf = e => (e && Array.isArray(e.prev) ? e.prev : []);
const exsAll = d => d.exercises.some(e => prevOf(e).length) ? d.exercises.flatMap(e => [e, ...prevOf(e)]) : d.exercises;
/* e.from — номер тренировки (цикл*10+неделя), с которой упражнение есть в дне. Раньше неё не показывается: добавленное после окончания тренировки не делает её невыполненной */
const bornLater = (logs, e, c, w) => e.from > c * 10 + +w && !anyDoneLog(logs[lk(c, w, e.id)]);
/* пропущено сегодня кнопкой «Мало времени» */
const offAt = (logs, e, c, w) => { const g = (logs || {})[lk(c, w, e.id)]; return !!(g && g.off && !anyDoneLog(g)); };
const exsAt = (logs, d, c, w) => {
  if (!d.exercises.some(e => e.from || prevOf(e).length || offAt(logs, e, c, w))) return d.exercises;
  const xs = d.exercises.map(e => {
    if (!prevOf(e).length || anyDoneLog(logs[lk(c, w, e.id)])) return e;
    const o = prevOf(e).find(x => anyDoneLog(logs[lk(c, w, x.id)]));
    return o ? { ...o, ...(e.ss ? { ss: e.ss } : {}), next: e.name } : e;
  });
  const vis = xs.filter((e, i) => !offAt(logs, e, c, w) && (e !== d.exercises[i] || !bornLater(logs, e, c, w)));
  const out = vis.length ? vis : xs; /* всё скрыто — показываем как есть, иначе пустая тренировка считалась бы сделанной */
  return out.length === d.exercises.length && out.every((e, i) => e === d.exercises[i]) ? d.exercises : out;
};
/* Последняя законченная тренировка этого дня: все рабочие подходы сделаны или её закончили раньше (есть отметка итогов) */
function lastFinished(state, day, skipId) {
  const logs = state.logs || {}, ck = state.checkins || {}, d = { ...day, exercises: day.exercises.filter(e => e.id !== skipId) }, ids = new Set(exsAll(d).map(e => e.id));
  if (!d.exercises.length) return 0;
  const seen = new Set(); let best = 0;
  Object.keys(logs).forEach(k => {
    const [c, w, id] = k.split('|'), o = +c * 10 + +w;
    if (!ids.has(id) || seen.has(o) || o <= best) return;
    seen.add(o);
    const xs = exsAt(logs, d, +c, +w), fin = xs.every(e => { const ws = ((logs[lk(c, w, e.id)] || {}).sets || []).filter(x => !isWarmupSet(x)); return ws.length > 0 && ws.every(x => x.done); });
    if (fin || (ck[c + '|' + w + '|' + day.id] && xs.some(e => anyDoneLog(logs[lk(c, w, e.id)])))) best = o;
  });
  return best;
}
/* Один раз при переходе на 1.39.3: упражнения, добавленные раньше без отметки. Если их ни разу не делали до законченной тренировки — значит, тогда их ещё не было */
function markBorn(s) {
  if (s.bornV) return s;
  const T = today(), logs = s.logs || {};
  const fix = pr => pr.map(d => ({ ...d, exercises: d.exercises.map(e => {
    if (e.from || prevOf(e).length || String(e.id)[0] !== 'x') return e;
    const last = lastFinished({ ...s, checkins: {} }, d, e.id); if (!last) return e;
    const mine = Object.keys(logs).filter(k => k.split('|')[2] === e.id && anyDoneLog(logs[k])).map(k => +k.split('|')[0] * 10 + +k.split('|')[1]);
    if (mine.some(o => o <= last)) return e;
    const c = Math.floor(last / 10), w = last % 10;
    const isToday = d.exercises.some(x => ((logs[lk(c, w, x.id)] || {}).sets || []).some(y => y && y.done && y.d === T));
    return isToday ? e : { ...e, from: last + 1 };
  }) }));
  const programs = {}; Object.keys(s.programs || {}).forEach(k => { const v = s.programs[k]; programs[k] = v && Array.isArray(v.program) ? { ...v, program: fix(v.program) } : v; });
  return { ...s, bornV: 1, program: fix(s.program), programs };
}
const PREV_MAX = 10;
function replaceEx(state, pid, dayId, oldId, nx, oldName) {
  const src = progOf(state, pid).find(d => d.id === dayId), cur = src && src.exercises.find(e => e.id === oldId);
  if (!cur) return { state, id: oldId, kept: false };
  const { prev: _p, ss, ...old0 } = cur, old = oldName ? { ...old0, name: oldName } : old0;
  const used = Object.keys(state.logs || {}).some(k => k.split('|')[2] === oldId && anyDoneLog(state.logs[k]));
  /* вернули то, что уже стояло на этом месте, — возвращается и его история */
  const back = prevOf(cur).find(x => (nx.lib && x.lib === nx.lib) || String(x.name).trim().toLowerCase() === String(nx.name).trim().toLowerCase());
  const prev = [...(used ? [old] : []), ...prevOf(cur).filter(x => x !== back)].slice(0, PREV_MAX);
  const ne = { ...(back || { id: nx.id || 'x' + uid(), name: nx.name, step: nx.step > 0 ? nx.step : 2.5, note: '', ...(nx.lib ? { lib: nx.lib } : {}) }), ...(ss ? { ss } : {}), ...(cur.from ? { from: cur.from } : {}), ...(prev.length ? { prev } : {}) };
  registerLib([{ exercises: [ne] }]);
  let out = editProgState(state, pid, pr => pr.map(d => d.id !== dayId ? d : { ...d, exercises: d.exercises.map(e => e.id === oldId ? ne : e) }));
  const act = pid === (state.progId || 'main'), box = act ? state : (state.programs || {})[pid];
  let kept = false;
  if (box) {
    const ko = lk(box.cycle, box.week, oldId), kn = lk(box.cycle, box.week, ne.id), lg = (state.logs || {})[ko];
    kept = act && anyDoneLog(lg);
    if (lg && !anyDoneLog(lg)) { /* не начато: число подходов и облегчение переносятся, веса — нет, у нового упражнения они свои */
      const logs = { ...out.logs }; delete logs[ko];
      if (!logs[kn]) logs[kn] = { ...(lg.light ? { light: lg.light } : {}), ...(lg.off ? { off: true } : {}), ...(Array.isArray(lg.cut) ? { cut: lg.cut.map(x => ({ ...x, w: '', r: '' })) } : {}), sets: (Array.isArray(lg.sets) ? lg.sets : defaultSets()).map(x => ({ w: '', r: '', rir: x.wu ? null : (x.rir == null ? 2 : x.rir), done: false, d: null, wu: !!x.wu })) };
      out = { ...out, logs };
    }
  }
  if (Array.isArray(state.makeups)) out = { ...out, makeups: state.makeups.map(m => m.done || m.dayId !== dayId || !Array.isArray(m.items) || anyDoneLog((state.logs || {})[lk(m.c, m.w, oldId)]) ? m : { ...m, items: m.items.map(it => it.id === oldId ? { ...it, id: ne.id, name: ne.name } : it) }) };
  return { state: out, id: ne.id, kept };
}
/* Один раз при переходе на 2.0.1: в программе от автора «Икры стоя» заменены на «Икры в жиме ногами».
   Только если набор упражнений в ней не меняли; старые подходы остаются в prev. Номер постоянный, чтобы две открытые копии дневника не разошлись */
const MAIN_OLD = 'd1:e1,e11,e13,e2|d2:e12,e4,e5,e6|d3:e10,e8,e9';
function newCalves(s) {
  if (s.calfV) return s;
  const out = { ...s, calfV: 1 }, act = (s.progId || 'main') === 'main', box = act ? s : (s.programs || {}).main;
  if (!box || !Array.isArray(box.program)) return out;
  const old = box.program.flatMap(d => d.exercises).find(e => e.id === 'e6');
  if (!old || trName(old.name, 'en') !== 'Standing calf raise') return out;
  if (box.program.map(d => d.id + ':' + d.exercises.map(e => e.id).sort().join(',')).sort().join('|') !== MAIN_OLD) return out;
  return replaceEx(out, 'main', 'd2', 'e6', { id: 'e14', name: i18t("Calf press on leg press"), step: old.step }, null).state;
}
function normProgram(arr) {
  const nm = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
  const one = e => { const { subs: sb, prev: _pv, from: _fr, ...er } = e, ns = normSubs(sb), fr = Math.floor(nm(_fr)); return { ...er, ...(fr > 0 && fr < 1e6 ? { from: fr } : {}), id: String(e.id), name: String(e.name == null ? '' : e.name), step: nm(e.step) > 0 ? nm(e.step) : 2.5, note: typeof e.note === 'string' ? e.note : '', ...(ns.length ? { subs: ns } : {}) }; };
  return (Array.isArray(arr) ? arr : []).filter(x => x && typeof x === 'object' && x.id != null).map(x => ({ ...x, id: String(x.id), name: String(x.name == null ? '' : x.name), exercises: (Array.isArray(x.exercises) ? x.exercises : []).filter(e => e && e.id != null).map(e => { const n1 = one(e), pv = prevOf(e).filter(y => y && typeof y === 'object' && y.id != null && String(y.id) !== n1.id).slice(0, PREV_MAX).map(one); return pv.length ? { ...n1, prev: pv } : n1; }) }));
}
function sane(s) {
  const nm = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
  const d = defaultState();
  const prog = normProgram(s.program);
  const program = prog.length ? prog : d.program;
  const logs = {};
  const src = s.logs && typeof s.logs === 'object' ? s.logs : {};
  Object.keys(src).forEach(k => { const e = src[k]; if (e && Array.isArray(e.sets)) logs[k] = { ...(e.grip && !GRIPS[e.grip] ? (({ grip, ...q }) => q)(e) : e), sets: e.sets.filter(x => x && typeof x === 'object').map(x => ({ ...x, wu: isWarmupSet(x), w: (x.w === 0 || x.w === '0' || x.w == null) ? '' : x.w })) }; });
  const cycle = Math.max(1, Math.floor(nm(s.cycle)) || 1);
  program.forEach(d => { if (!(s.checkins || {})[cycle + '|' + s.week + '|' + d.id]) exsAll(d).forEach(e => { const k = lk(cycle, s.week, e.id); if (logs[k]) logs[k] = { ...logs[k], sets: healSets(logs[k].sets) }; }); });
  const progId = typeof s.progId === 'string' && s.progId.length > 0 && s.progId.length < 40 ? s.progId : 'main';
  const programs = {};
  if (s.programs && typeof s.programs === 'object' && !Array.isArray(s.programs)) Object.keys(s.programs).forEach(id => {
    const q = s.programs[id];
    if (id === progId || !q || typeof q !== 'object') return;
    const pr = normProgram(q.program);
    if (!pr.length) return;
    const cy = Math.max(1, Math.floor(nm(q.cycle)) || 1);
    programs[id] = { name: typeof q.name === 'string' ? q.name.slice(0, 60) : '', program: pr, cycle: cy, maxCycle: Math.max(cy, Math.floor(nm(q.maxCycle)) || 1), week: Math.min(normPer(q.per).w.length, Math.max(1, Math.round(Number(q.week)) || 1)), day: pr.some(x => x.id === q.day) ? q.day : pr[0].id, plan: q.plan && typeof q.plan === 'object' && !Array.isArray(q.plan) ? q.plan : {}, per: q.per && typeof q.per === 'object' ? normPer(q.per) : null };
  });
  registerLib(program); Object.keys(programs).forEach(k => registerLib(programs[k].program));
  return { ...s, guide: typeof s.guide === 'boolean' ? s.guide : undefined, gRun: typeof s.gRun === 'string' ? s.gRun.slice(0, 80) : '', grips: normGrips(s.grips), plates: normPlates(s.plates), ui: normUi(s.ui), sGoals: normSGoals(s.sGoals), deloads: normDeloads(s.deloads), dlSkip: typeof s.dlSkip === 'string' && s.dlSkip.length <= 60 ? s.dlSkip : '', mode: s.mode === 'cardio' ? 'cardio' : 'strength', cardio: normCardio(s.cardio), body: normBody(s.body), girth: normGirth(s.girth), cGoals: normGoals(s.cGoals), program, progId, progName: typeof s.progName === 'string' ? s.progName.slice(0, 60) : '', programs, logs, checkins: normCheckins(s.checkins), makeups: normMakeups(s.makeups), units: s.units === 'imperial' ? 'imperial' : 'metric', mkActive: typeof s.mkActive === 'string' ? s.mkActive : null, notes: Array.isArray(s.notes) ? s.notes.filter(n => n && typeof n === 'object') : [], cycle, maxCycle: Math.max(cycle, Math.floor(nm(s.maxCycle)) || 1), week: Math.min(normPer(s.per).w.length, Math.max(1, Math.round(Number(s.week)) || 1)), day: program.some(x => x.id === s.day) ? s.day : program[0].id };
}
