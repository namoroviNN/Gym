/* ---------- Стартовый вес по записям похожих упражнений ----------
   Упражнение новое, но мышца уже тренируется: вес прикидываем по другим упражнениям на неё же.
   START_KG — сколько в среднем поднимают на один раз, кг: сравниваем упражнения между собой, а не человека со средним.
   Опорные числа — средний уровень с strengthlevel.com (декабрь 2026), остальные поставлены рядом с ближайшим похожим упражнением.
   Гантели — вес одной. Упражнений с весом тела, на удержание, на баланс и гирь здесь нет: по чужому весу их не прикинуть. */
const START_KG = {
  'Barbell bench press': 96, 'Incline barbell bench press': 86, 'Decline bench press': 98, 'Floor press': 88, 'Incline Smith machine press': 80, 'Reverse-grip bench press': 80, 'Larsen press': 86, 'Smith machine bench press': 88,
  'Dumbbell bench press': 38, 'Incline dumbbell press': 36, 'Decline dumbbell press': 38, 'Dumbbell squeeze press': 28, 'Dumbbell floor press': 34, 'Dumbbell flyes': 21, 'Incline dumbbell flyes': 19,
  'Seated chest press machine': 86, 'Dip machine press': 90, 'Incline chest press machine': 76, 'Pec deck / chest fly': 80, 'Standing cable chest press': 38, 'Seated cable fly': 32, 'Cable crossover': 32, 'Low-to-high cable fly': 24,
  'Barbell bent-over row': 87, 'Pendlay row': 82, 'Deficit Pendlay row': 76, 'Reverse-grip bent-over row': 84, 'T-bar row': 81, 'Chest-supported T-bar row': 74, 'Seal row': 74, 'Smith machine row': 80,
  'Lat pulldown': 82, 'Close-grip lat pulldown': 82, 'Reverse-grip lat pulldown': 78, 'Machine lat pulldown': 82, 'Seated cable row': 84, 'Wide-grip seated cable row': 74, 'Lever row machine': 84, 'Single-arm cable row': 40, 'Half-kneeling one-arm pulldown': 38, 'Straight-arm pulldown': 42,
  'One-arm dumbbell row': 42, 'Dumbbell bent-over row': 34, 'Chest-supported dumbbell row': 32,
  'Overhead press': 62, 'Push press': 76, 'Seated barbell press': 62, 'Smith machine shoulder press': 66, 'Shoulder press machine': 70, 'Seated dumbbell press': 30, 'Standing dumbbell press': 27, 'Arnold press': 26,
  'Dumbbell lateral raise': 14, 'Lying lateral raise': 10, 'Lean-away dumbbell lateral raise': 12, 'Cable lateral raise': 13, 'Behind-the-back cable lateral raise': 12, 'Lateral raise machine': 40, 'Barbell upright row': 52, 'Dumbbell upright row': 22, 'Cable upright row': 48,
  'Dumbbell front raise': 14, 'Cable front raise': 18, 'Reverse pec deck': 58, 'Cable face pull': 45, 'Bent-over dumbbell flyes': 15, 'Seated rear delt raise': 14, 'Reverse cable crossover': 14,
  'Barbell curl': 45, 'EZ-bar curl': 44, 'Preacher curl': 40, 'Drag curl': 36, 'Reverse curl': 30, 'Dumbbell curl': 20, 'Seated dumbbell curl': 19, 'Hammer curl': 22, 'Cross-body hammer curl': 21, 'Incline dumbbell curl': 16, 'Concentration curl': 17, 'Spider curl': 15, 'Dumbbell preacher curl': 16,
  'Cable curl': 44, 'Rope hammer curl': 40, 'High cable curl': 20, 'Bayesian cable curl': 18, 'Machine curl': 46,
  'Cable triceps extension': 54, 'Rope pushdown': 44, 'Reverse-grip extensions': 38, 'Overhead cable triceps extension': 42, 'One-arm cable pushdown': 20, 'Cross-body cable extension': 18, 'Cable triceps kickback': 13, 'Katana cable extension': 15,
  'Skull crusher': 42, 'Overhead barbell triceps extension': 38, 'Dumbbell skull crusher': 16, 'Close-grip bench press': 84, 'Smith machine JM press': 52, 'Triceps dip machine': 86, 'Triceps kickback': 12,
  'Squat': 131, 'Box squat': 125, 'Front squat': 105, 'Smith machine squat': 112, 'Hack squat': 145, 'Pendulum squat': 105, 'Belt squat': 125, 'Leg press': 210, 'Single-leg leg press': 95, 'Leg extension': 95, 'Lean-back leg extension': 80,
  'Goblet squat': 40, 'Heel-elevated goblet squat': 36, 'Dumbbell squat': 36, 'Dumbbell sumo squat': 44, 'Dumbbell lunges': 28, 'Walking lunges': 27, 'Reverse lunges': 27, 'Split squat': 30, 'Bulgarian split squat': 29, 'Front-foot elevated split squat': 27, 'Step-ups': 26, 'Barbell lunges': 76,
  'Deadlift': 154, 'Sumo deadlift': 154, 'Trap bar deadlift': 158, 'Deficit deadlift': 138, 'Romanian deadlift': 122, 'Stiff-leg deadlift': 116, 'Dumbbell Romanian deadlift': 42, 'Dumbbell deadlift': 46, 'Lying leg curl': 60, 'Seated leg curl': 72, 'Standing leg curl': 32,
  'Hip thrust': 140, 'Glute bridge': 135, 'Hip thrust machine': 135,
  'Standing calf raise': 130, 'Smith machine calf raise': 125, 'Barbell calf raise': 115, 'Calf press on leg press': 160, 'Seated calf raise': 88,
};
/* MUS — с какой доли мышца в упражнении считается рабочей; SAFE — запас: другой хват, тот же тип движения, другой тип (присед → разгибания).
   Силу берём по лучшей из LAST последних тренировок, чтобы лёгкая или разгрузочная её не занизила; записи старше OLD дней дают ещё −10% */
const START = { MUS: 60, SAFE: { grip: 0.9, same: 0.85, other: 0.75 }, LAST: 3, OLD: 90, FORGET: 365, MAX: 3 };
/* изолирующее — кроме главной мышцы, почти ничего не работает (предплечья не в счёт) */
const isoLift = l => Object.keys(l.w).filter(m => m !== 'fore' && l.w[m] >= 40).length <= 1;
const topMus = l => Object.keys(l.w).sort((a, b) => l.w[b] - l.w[a])[0];
/* сила в подходах с самым большим весом и сам этот вес для подписи */
const liftMax = sets => {
  const ok = sets.filter(x => !x.wu && num(x.w) > 0 && num(x.r) > 0); if (!ok.length) return null;
  const w = Math.max(...ok.map(x => num(x.w))), top = ok.filter(x => num(x.w) === w);
  return { w, r: Math.max(...top.map(x => num(x.r))), max: top.reduce((t, x) => t + e1rm(w, Math.min(EST_REPS, num(x.r) + (typeof x.rir === 'number' ? x.rir : 0))), 0) / top.length };
};
/* past — тренировки [{ key, name, lib, grip, d, sets }], target — { key, lib, grip, step }.
   key одинаков у одного упражнения в разных днях и программах. Ответ: { kg, reps, from: [{ name, w, r }] } или null */
function startFrom(past, target, lo, hi, now) {
  const t = target.lib; if (target.grip === 'single' || (t && (t.eq === 'body' || /assisted/i.test(t.name)))) return null;
  const by = {}, age = d => (d ? Math.max(0, dayDiff(d, now)) : START.OLD);
  past.forEach(x => {
    const same = x.key === target.key, l = x.lib;
    if (x.grip === 'single' || age(x.d) > START.FORGET) return;
    if (!same && !(t && l && t.w && l.w && START_KG[t.name] && START_KG[l.name] && l.w[topMus(t)] >= START.MUS)) return;
    const m = liftMax(x.sets); if (m) (by[x.key] = by[x.key] || []).push({ ...x, ...m, same, age: age(x.d) });
  });
  let list = Object.values(by).map(a => {
    const near = a.sort((p, q) => p.age - q.age).slice(0, START.LAST), x = near.reduce((b, y) => (y.max > b.max ? y : b)), l = x.lib;
    const alike = !x.same && isoLift(l) === isoLift(t);
    const k = x.same ? (x.grip === target.grip ? 1 : START.SAFE.grip) : START_KG[t.name] / START_KG[l.name] * (alike ? START.SAFE.same : START.SAFE.other);
    return { ...x, est: x.max * k * (x.age > START.OLD ? 0.9 : 1), score: (alike ? 2 : 1) * (l && t && l.eq === t.eq ? 1.5 : 1) * Math.pow(2, -near[0].age / START.OLD) };
  });
  const own = list.filter(x => x.same); if (own.length) list = own; /* то же упражнение в другом дне точнее любых похожих */
  list = list.sort((a, b) => b.score - a.score).slice(0, START.MAX); if (!list.length) return null;
  const sum = list.reduce((s, x) => s + x.score, 0), max = Math.exp(list.reduce((s, x) => s + x.score * Math.log(x.est), 0) / sum);
  const reps = Math.round((lo + hi) / 2), q = target.step > 0 ? target.step : 2.5;
  const kg = Math.round(Math.floor(max / (1 + Math.min(EST_REPS, reps + EST_RIR) / 30) / q + 1e-6) * q * 1000) / 1000;
  return kg > 0 ? { kg, reps, same: !!own.length, from: list.map(x => ({ name: x.name, w: x.w, r: x.r })) } : null;
}
/* Все тренировки человека: из всех программ, замены «на сегодня» и перенос из другого приложения */
function startPast(st) {
  const ex = {}, out = [], libs = {};
  allDays(st).forEach(d => d.exercises.forEach(e => { if (!ex[e.id]) ex[e.id] = e; }));
  const add = (name, lib, grip, d, sets) => out.push({ key: startKey(name, lib), name: lib ? i18t(lib.name) : name, lib, grip, d, sets });
  const byName = n => (n in libs ? libs[n] : (libs[n] = libByName(n.trim().toLowerCase())));
  Object.keys(st.logs || {}).forEach(k => {
    const lg = st.logs[k], id = k.split('|')[2], sets = ((lg && lg.sets) || []).filter(x => x && x.done && !x.wu); if (!sets.length) return;
    const d = sets.reduce((m, x) => (x.d > m ? x.d : m), ''), sub = lg.sub && lg.sub.name;
    if (sub) { add(sub, byName(String(sub)), '', d, sets); return; }
    if (!ex[id]) ex[id] = { id, name: lostName(id) };
    if (ex[id].name) add(ex[id].name, libFor(ex[id]), logGrip(lg), d, sets);
  });
  const imp = normImported(st.imported);
  if (imp) imp.sessions.forEach(s => s.ex.forEach(e => add(e.name, libByName(exKey(e.name)), '', s.date, e.sets)));
  return out;
}
const startKey = (name, lib) => (lib ? lib.id : 'n|' + String(name || '').trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' '));
function startGuess(st, e, grip) {
  const wk = WEEKS[st.week - 1]; if (!wk) return null;
  const lib = libFor(e), step = wUnit() === 'lbs' ? lbsStep(e.step) / KG_LBS : e.step;
  const g = startFrom(startPast(st), { key: startKey(e.name, lib), lib, grip: grip || '', step }, wk.lo, wk.hi, today());
  return g && (wk.type === 'deload' || isDl(st, st.cycle, st.week)) ? { ...g, kg: stepDown(g.kg, DL_PCT, step) } : g;
}
