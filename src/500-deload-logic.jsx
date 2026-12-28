const DLX = { set: null, ids: null };
function normDeloads(a) {
  const out = [], seen = {};
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const p = typeof x.p === 'string' ? x.p.slice(0, 40) : '', k = typeof x.k === 'string' ? x.k : '';
    if (!p || !/^\d{1,3}\|[1-3]$/.test(k) || seen[p + '|' + k]) return;
    seen[p + '|' + k] = 1;
    out.push({ p, k, at: isoDate(x.at) ? x.at : '' });
  });
  return out.slice(-DL_MAX);
}
const dlKeys = st => { const s = new Set(); (st.deloads || []).forEach(x => { if (x.p === st.progId) s.add(x.k); }); return s; };
const isDl = (st, c, w) => (st.deloads || []).some(x => x.p === st.progId && x.k === c + '|' + w);
const dlW = (st, e, v) => v > 0 && isDl(st, st.cycle, st.week) ? stepDown(v, DL_PCT, e.step) : v;
function sugFor(st, e) {
  if (WEEKS[st.week - 1] && WEEKS[st.week - 1].type === 'deload' && !isDl(st, st.cycle, st.week)) {
    const base = lastWorkW(st.logs, e.id);
    if (!(base > 0)) return null;
    return { cycle: st.cycle, sets: [], hit: false, base, next: stepDown(base, DL_PCT, e.step), reps: WEEKS[st.week - 1].lo, hi: WEEKS[st.week - 1].hi, kind: 'deload', label: i18t("Deload"), why: i18t("Planned deload week: about 15% lighter than your last working weight.") };
  }
  const s = suggestion(st.logs, st.cycle, st.week, e, dlKeys(st));
  if (s && s.base > 0 && !isDl(st, st.cycle, st.week) && s.cycle * 10 + (s.week || st.week) < stallRec(st, e.id).cut && cutNow(st, e)) return { ...s, hit: false, next: cutWeight(s.kind === 'est' ? s.next : s.base, e.step), reps: WEEKS[st.week - 1].hi, kind: 'cut', label: RQ('шаг назад', 'step back'), why: RQ('Вес стоял на месте, поэтому на один цикл сбавили 10%. Дальше приложение прибавляет от этого веса.', 'The weight had stalled, so it is 10% lower for one cycle. From here the app builds it up again.') };
  if (!s || !isDl(st, st.cycle, st.week)) return s;
  return { ...s, next: stepDown(s.next, DL_PCT, e.step), kind: 'deload', hit: false, label: i18t("Deload"), why: i18t("Deload: about 15% lighter than usual.") };
}
const dlWeekKey = st => st.progId + '|' + st.cycle + '|' + st.week;
function applyDeload(st) {
  const c = st.cycle, w = st.week;
  if (isDl(st, c, w)) return st;
  const logs = { ...st.logs };
  st.program.forEach(d => exsAt(st.logs, d, c, w).forEach(e => {
    const key = lk(c, w, e.id), ent = logs[key];
    const sets = ent && Array.isArray(ent.sets) ? ent.sets : getSets({}, c, w, e.id);
    const doneWork = sets.filter(x => !isWarmupSet(x) && x.done).length;
    let room = Math.max(0, DL_SETS - doneWork);
    const out = [];
    sets.forEach(x => {
      if (isWarmupSet(x) || x.done) out.push(x);
      else if (room > 0) { room -= 1; out.push({ ...x, rir: 3 }); }
    });
    logs[key] = { ...(ent || {}), sets: out };
  }));
  return { ...st, logs, deloads: normDeloads([...(st.deloads || []), { p: st.progId, k: c + '|' + w, at: today() }]), dlSkip: '' };
}
function cancelDeload(st) {
  const c = st.cycle, w = st.week;
  if (!isDl(st, c, w)) return st;
  const logs = { ...st.logs };
  st.program.forEach(d => exsAt(st.logs, d, c, w).forEach(e => {
    const key = lk(c, w, e.id), ent = logs[key];
    if (!ent || !Array.isArray(ent.sets)) return;
    const out = ent.sets.map(x => !isWarmupSet(x) && !x.done && x.rir === 3 ? { ...x, rir: 2 } : x);
    while (out.filter(x => !isWarmupSet(x)).length < 4) out.push({ w: '', r: '', rir: 2, done: false, d: null, wu: false });
    logs[key] = { ...ent, sets: out };
  }));
  return { ...st, logs, deloads: (st.deloads || []).filter(x => !(x.p === st.progId && x.k === c + '|' + w)) };
}
/* Сигналы усталости: последние 10 дней против предыдущих 4 недель. Недели разгрузки в сравнения не входят. */
/* Кэш: в одном рендере deloadCheck зовут несколько мест; пересчёт только при изменении данных */
const _dcMemo = { st: null, key: '', val: null };
function deloadCheck(st, T) {
  const key = [T, st.cycle, st.week, st.progId, st.dlSkip, JSON.stringify(PER.w)].join('|');
  const m = _dcMemo;
  if (m.val && m.key === key && m.st && m.st.logs === st.logs && m.st.deloads === st.deloads && m.st.checkins === st.checkins && m.st.notes === st.notes && m.st.programs === st.programs && m.st.program === st.program) return m.val;
  const v = deloadCheck0(st, T);
  m.st = st; m.key = key; m.val = v;
  return v;
}
function deloadCheck0(st, T) {
  const exProg = {}, names = {};
  const reg = (pid, prog) => (prog || []).forEach(d => (d && d.exercises ? exsAll(d) : []).forEach(e => { if (!(e.id in exProg)) { exProg[e.id] = pid; names[e.id] = e.name; } }));
  reg(st.progId, st.program);
  Object.keys(st.programs || {}).forEach(pid => reg(pid, st.programs[pid] && st.programs[pid].program));
  const dls = st.deloads || [];
  const recFrom = addDays(T, -9), baseFrom = addDays(T, -37);
  const recSets = [], baseSets = [], trainWk = {}, dlWk = {}, recDays = {}, baseDays = {}, discDays = {};
  Object.keys(st.logs).forEach(k => {
    const p = k.split('|'), c = +p[0], w = +p[1], id = p[2], lg = st.logs[k];
    if (!lg || !Array.isArray(lg.sets)) return;
    const pid = exProg[id] || st.progId, isD = dls.some(x => x.p === pid && x.k === c + '|' + w) || (pid === st.progId && WEEKS[w - 1] && WEEKS[w - 1].type === 'deload');
    const nm = lg.sub && lg.sub.name ? lg.sub.name : names[id] ? gripName(names[id], logGrip(lg)) : names[id];
    const ws = lg.sets.filter(s => s && s.done && s.d && !isWarmupSet(s));
    if (!ws.length) return;
    const sameW = Math.max(0, ...ws.filter(x => num(x.w) > 0).map(x => num(x.w)));
    /* упражнение ещё делают: по первым подходам о падении силы судить рано, такое падение не считаем */
    const live = ws.some(s => s.d === T) && lg.sets.some(s => s && !s.done && !isWarmupSet(s));
    let dmax = '';
    ws.forEach(s => {
      if (s.d > dmax) dmax = s.d;
      const mon = mondayOf(s.d);
      if (isD) { dlWk[mon] = 1; return; }
      trainWk[mon] = 1;
      const wt = num(s.w) || sameW || lastWorkW(st.logs, id), rr = num(s.r) || (WEEKS[w - 1] ? WEEKS[w - 1].hi : 0);
      const o = { key: nm ? norm(nm) : id, name: nm || id, e1: wt > 0 && rr > 0 ? e1rm(wt, rr) : 0, live, rir: typeof s.rir === 'number' ? s.rir : null, rawR: num(s.r), lo: WEEKS[w - 1] ? WEEKS[w - 1].lo : 0, wk: w, d: s.d };
      if (s.d >= recFrom && s.d <= T) { recSets.push(o); recDays[s.d] = 1; }
      else if (s.d >= baseFrom && s.d < recFrom) { baseSets.push(o); baseDays[s.d] = 1; }
    });
    if (lg.discomfort === true && !isD && dmax >= addDays(T, -13) && dmax <= T) discDays[dmax] = 1;
  });
  const enough = Object.keys(baseDays).length >= 3 && Object.keys(recDays).length >= 2;
  const sig = [];
  // 1. e1RM
  const ex = {}, fell = o => (o.b - o.r) / o.b >= 0.04;
  recSets.forEach(s => { const o = ex[s.key] || (ex[s.key] = { name: s.name, r: 0, b: 0, onlyLight: true }); o.r = Math.max(o.r, s.e1); if (s.wk !== 1) o.onlyLight = false; if (s.live) o.live = true; });
  baseSets.forEach(s => { const o = ex[s.key]; if (o) o.b = Math.max(o.b, s.e1); });
  const cmp = Object.keys(ex).map(k => ex[k]).filter(o => o.r > 0 && o.b > 0 && !o.onlyLight && !(o.live && fell(o)));
  const drops = cmp.filter(fell).sort((a, b) => (b.b - b.r) / b.b - (a.b - a.r) / a.b);
  if (enough && cmp.length >= 2 && drops.length >= 1) {
    const share = drops.length / cmp.length;
    const lvl = drops.length >= 2 && share >= 0.4 ? 'strong' : share >= 0.25 ? 'watch' : '';
    if (lvl) sig.push({ id: 'e1', lvl, pts: lvl === 'strong' ? 2 : 1, n: drops.length, m: cmp.length, p: Math.round((drops[0].b - drops[0].r) / drops[0].b * 100), names: drops.slice(0, 2).map(o => o.name).join(', ') });
  }
  // 2. запас повторений
  const rirOf = a => { const v = a.filter(s => s.rir != null); return { n: v.length, avg: v.length ? v.reduce((t, s) => t + s.rir, 0) / v.length : 0 }; };
  const rr = rirOf(recSets), rb = rirOf(baseSets);
  if (enough && rr.n >= 6 && rb.n >= 6) {
    const dd = rb.avg - rr.avg;
    const lvl = rr.avg <= 0.7 && dd >= 0.8 ? 'strong' : rr.avg <= 1 && dd >= 0.5 ? 'watch' : '';
    if (lvl) sig.push({ id: 'rir', lvl, pts: lvl === 'strong' ? 2 : 1, a: rd1(rr.avg), b: rd1(rb.avg) });
  }
  // 3. недобор повторений
  const withR = recSets.filter(s => s.rawR > 0 && s.lo > 0);
  if (enough && withR.length >= 8) {
    const share = withR.filter(s => s.rawR < s.lo).length / withR.length;
    const lvl = share >= 0.4 ? 'strong' : share >= 0.25 ? 'watch' : '';
    if (lvl) sig.push({ id: 'miss', lvl, pts: lvl === 'strong' ? 2 : 1, p: Math.round(share * 100) });
  }
  // 4. дискомфорт
  const dn = Object.keys(discDays).length;
  if (dn >= 2) sig.push({ id: 'disc', lvl: dn >= 3 ? 'strong' : 'watch', pts: dn >= 3 ? 3 : 1, n: dn });
  // 5. самочувствие
  const wb = Object.keys(st.checkins || {}).map(k => st.checkins[k]).filter(x => x && x.wellbeing && x.date && x.date >= addDays(T, -13) && x.date <= T).map(x => x.wellbeing);
  if (wb.length >= 2) {
    const avg = wb.reduce((t, x) => t + x, 0) / wb.length;
    const lvl = avg <= 2 ? 'strong' : avg <= 2.5 ? 'watch' : '';
    if (lvl) sig.push({ id: 'well', lvl, pts: lvl === 'strong' ? 2 : 1, a: rd1(avg) });
  }
  // 6. недель подряд
  const mon0 = mondayOf(T);
  let streak = 0, m = mon0;
  for (let i = 0; i < 30; i++) {
    if (dlWk[m]) break;
    if (trainWk[m]) streak += 1;
    else if (m !== mon0) break;
    m = addDays(m, -7);
  }
  if (streak >= 6) sig.push({ id: 'streak', lvl: streak >= 8 ? 'strong' : 'watch', pts: streak >= 8 ? 2 : 1, n: streak });
  const score = sig.reduce((t, s) => t + s.pts, 0);
  const level = score >= 5 ? 'high' : score >= 3 ? 'suggest' : score >= 1 ? 'watch' : 'ok';
  const mine = dls.filter(x => x.p === st.progId);
  const lastAt = mine.map(x => x.at).filter(Boolean).sort().pop() || Object.keys(dlWk).sort().pop() || '';
  const current = isDl(st, st.cycle, st.week);
  const recent = !!lastAt && dayDiff(lastAt, T) < 14 && dayDiff(lastAt, T) >= 0;
  return { level, score, signals: sig, enough, streak, current, lastAt, recent, suppress: current || recent, skipped: st.dlSkip === dlWeekKey(st) };
}
function sigText(s) {
  return s.id === 'e1' ? i18t("e1RM is down in {{n}} of {{m}} exercises (up to −{{p}}%): {{names}}", { n: s.n, m: s.m, p: s.p, names: s.names })
    : s.id === 'rir' ? i18t("Reps in reserve fell: RIR {{a}} vs {{b}} before", { a: fmtN(s.a), b: fmtN(s.b) })
    : s.id === 'miss' ? i18t("{{p}}% of working sets fell short of the target reps", { p: s.p })
    : s.id === 'disc' ? i18t("Discomfort marked on training days in the last 2 weeks: {{n}}", { n: s.n })
    : s.id === 'well' ? i18t("Wellbeing after workouts averages {{a}} out of 5", { a: fmtN(s.a) })
    : i18t("Weeks in a row without a deload: {{n}}", { n: s.n });
}
const levelLab = l => l === 'high' ? i18t("Deload recommended") : l === 'suggest' ? i18t("Consider a deload") : l === 'watch' ? i18t("Keep an eye on it") : i18t("All good");

/* ---------- Библиотека упражнений: описания и подсказки, сборка своих программ ---------- */
const slugOf = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const L = (name, g, eq, step, d, t) => ({ id: slugOf(name), name, g, eq, step, d, t, w: ALT_W[name] || W_FALL[name] || null });
const LIB = [
  L(i18k("Barbell bench press"), "chest", "barbell", 2.5, i18k("The main chest press: chest, front delts and triceps work together."), i18k("Pull the shoulder blades together, keep the feet planted and lower the bar to mid-chest.")),
  L(i18k("Dumbbell bench press"), "chest", "dumbbell", 2.5, i18k("Chest press with a longer range of motion where each arm works on its own."), i18k("Lower until the elbows sit just below the bench, then press up and slightly together.")),
  L(i18k("Seated chest press machine"), "chest", "machine", 2.5, i18k("A stable chest press for safe, hard sets close to failure."), i18k("Set the handles at mid-chest height and don't let the shoulders roll forward.")),
  L(i18k("Dip machine press"), "chest", "machine", 2.5, i18k("Machine press that copies the dip: chest, triceps and front delts."), i18k("Lean slightly forward and press through the palms.")),
  L(i18k("Dips"), "chest", "body", 2.5, i18k("Bodyweight press that loads the lower chest and triceps."), i18k("Lean forward for more chest, stay upright for more triceps.")),
  L(i18k("Pec deck / chest fly"), "chest", "machine", 1.5, i18k("Chest isolation with constant tension."), i18k("Keep a soft bend in the elbows and squeeze for a second at the centre.")),
  L(i18k("Pull-ups"), "back", "body", 2.5, i18k("Vertical pull for lats and biceps; add weight when bodyweight gets easy."), i18k("Start by pulling the shoulders down, then bring the chest to the bar.")),
  L(i18k("Lat pulldown"), "back", "cable", 2.5, i18k("Cable version of the pull-up: lats, upper back and biceps."), i18k("Pull the bar to the upper chest with the elbows down and slightly forward.")),
  L(i18k("Barbell bent-over row"), "back", "barbell", 2.5, i18k("Heavy horizontal pull for the whole back."), i18k("Hinge at the hips, keep the back flat and pull to the lower ribs.")),
  L(i18k("Seated cable row"), "back", "cable", 2.5, i18k("Controlled row for mid-back thickness."), i18k("Don't swing: pull the elbows back and squeeze the shoulder blades.")),
  L(i18k("One-arm dumbbell row"), "back", "dumbbell", 2.5, i18k("One-sided row that evens out strength between the left and right."), i18k("Keep the torso still and pull the dumbbell toward the hip, not the shoulder.")),
  L(i18k("Lever row machine"), "back", "machine", 2.5, i18k("A supported row that loads the back without tiring the lower back."), i18k("Press the chest into the pad and finish every rep with the shoulder blades together.")),
  L(i18k("Back extension"), "back", "body", 2.5, i18k("Strengthens the lower back and glutes."), i18k("Move from the hips and stop in a straight line; don't hyperextend.")),
  L(i18k("Deadlift"), "back", "barbell", 2.5, i18k("The heaviest full-body pull: hamstrings, glutes and back."), i18k("Keep the bar over the mid-foot and push the floor away.")),
  L(i18k("Overhead press"), "shoulders", "barbell", 2.5, i18k("Standing barbell press: shoulders and triceps with a braced core."), i18k("Squeeze the glutes, keep the ribs down and move the head through at the top.")),
  L(i18k("Seated dumbbell press"), "shoulders", "dumbbell", 2.5, i18k("Shoulder press with free arms and back support."), i18k("Press slightly inward and don't let the lower back arch.")),
  L(i18k("Shoulder press machine"), "shoulders", "machine", 2.5, i18k("A guided press that lets you push the shoulders hard and safely."), i18k("Adjust the seat so the handles start at ear level.")),
  L(i18k("Dumbbell lateral raise"), "shoulders", "dumbbell", 1.5, i18k("The main side-delt isolation for wider-looking shoulders."), i18k("Lead with the elbows to shoulder height and don't swing the weight.")),
  L(i18k("Cable lateral raise"), "shoulders", "cable", 1.5, i18k("Side delts with constant tension across the whole range."), i18k("Stand sideways to the stack and keep the wrist below the elbow.")),
  L(i18k("Lateral raise machine"), "shoulders", "machine", 1.5, i18k("Guided side raise that is easy to take to failure."), i18k("Press with the elbows against the pads, not with the hands.")),
  L(i18k("Reverse pec deck"), "shoulders", "machine", 1.5, i18k("Rear delts and upper back, often neglected."), i18k("Use light weight and slow reps; think of spreading the arms apart.")),
  L(i18k("Cable face pull"), "shoulders", "cable", 1.5, i18k("Rear delts and upper back, good for healthy shoulders."), i18k("Pull the rope toward the face and rotate the hands outward.")),
  L(i18k("Dumbbell front raise"), "shoulders", "dumbbell", 1.5, i18k("Isolates the front delts."), i18k("Raise to eye level without leaning back.")),
  L(i18k("Barbell upright row"), "shoulders", "barbell", 2.5, i18k("Side delts and traps in one pull."), i18k("Use a wide grip and stop at chest height to spare the shoulders.")),
  L(i18k("Barbell curl"), "arms", "barbell", 1.5, i18k("The classic mass builder for the biceps."), i18k("Keep the elbows by the sides and lower slowly.")),
  L(i18k("Dumbbell curl"), "arms", "dumbbell", 1.5, i18k("Biceps curl with a free wrist path."), i18k("Rotate the palm up as you curl and avoid swinging.")),
  L(i18k("Hammer curl"), "arms", "dumbbell", 1.5, i18k("Works the biceps and forearms for thicker arms."), i18k("Keep the thumbs up and the elbows still.")),
  L(i18k("Cable curl"), "arms", "cable", 1.5, i18k("Biceps with constant cable tension."), i18k("Stand a step back so the cable pulls even at the bottom.")),
  L(i18k("Skull crusher"), "arms", "barbell", 1.5, i18k("Triceps isolation lying on a bench."), i18k("Keep the upper arms still and lower to the forehead or just behind it.")),
  L(i18k("Cable triceps extension"), "arms", "cable", 1.5, i18k("Triceps pushdown with an easy-to-adjust load."), i18k("Pin the elbows to the ribs and fully straighten the arms.")),
  L(i18k("Reverse-grip extensions"), "arms", "cable", 1.5, i18k("Triceps pushdown with an underhand grip."), i18k("Keep the wrists neutral and stop if the elbows complain.")),
  L(i18k("Close-grip bench press"), "arms", "barbell", 2.5, i18k("Triceps-focused press that still loads the chest."), i18k("Hands about shoulder-width apart, elbows tucked.")),
  L(i18k("Squat"), "legs", "barbell", 2.5, i18k("The king of leg exercises: quads, glutes and the core."), i18k("Knees track over the toes; go deeper only if the back stays neutral.")),
  L(i18k("Front squat"), "legs", "barbell", 2.5, i18k("Upright squat that emphasises the quads."), i18k("Keep the elbows high so the bar doesn't roll forward.")),
  L(i18k("Hack squat"), "legs", "machine", 2.5, i18k("Machine squat with back support that loads the quads."), i18k("Feet lower on the platform for more quads, higher for more glutes.")),
  L(i18k("Leg press"), "legs", "machine", 2.5, i18k("Heavy leg work without loading the spine."), i18k("Don't lock the knees at the top and keep the hips on the seat.")),
  L(i18k("Dumbbell lunges"), "legs", "dumbbell", 2.5, i18k("One-leg work for quads and glutes that also trains balance."), i18k("Take a long step and lower the back knee straight down.")),
  L(i18k("Reverse lunges"), "legs", "dumbbell", 2.5, i18k("A lunge that is kinder to the knees and loads the glutes."), i18k("Step back and keep most of the weight on the front foot.")),
  L(i18k("Leg extension"), "legs", "machine", 2.5, i18k("Quad isolation that is easy to take to failure."), i18k("Pause for a second at the top and control the way down.")),
  L(i18k("Romanian deadlift"), "legs", "barbell", 2.5, i18k("Hip hinge for the hamstrings and glutes."), i18k("Push the hips back, keep the bar close and feel the stretch behind the thighs.")),
  L(i18k("Dumbbell Romanian deadlift"), "legs", "dumbbell", 2.5, i18k("The same hinge with dumbbells, easier to learn."), i18k("Slide the dumbbells along the thighs and keep the back flat.")),
  L(i18k("Lying leg curl"), "legs", "machine", 2.5, i18k("Hamstring isolation on the machine."), i18k("Keep the hips pressed to the pad and don't jerk the weight.")),
  L(i18k("Seated leg curl"), "legs", "machine", 2.5, i18k("Hamstrings worked in a stretched position, good for growth."), i18k("Set the pad just above the heels and pull smoothly.")),
  L(i18k("Glute bridge"), "legs", "barbell", 2.5, i18k("Direct glute work with a short, safe range of motion."), i18k("Tuck the ribs down and squeeze the glutes at the top.")),
  L(i18k("Standing calf raise"), "legs", "machine", 2.5, i18k("The main calf builder with straight legs."), i18k("Use the full range and pause in the bottom stretch.")),
  L(i18k("Seated calf raise"), "legs", "machine", 2.5, i18k("Targets the deeper soleus muscle of the calf."), i18k("Slow reps with a pause at the bottom.")),
  L(i18k("Calf press on leg press"), "legs", "machine", 2.5, i18k("Calf raise on the leg press for heavy loads."), i18k("Keep the knees almost straight and push through the balls of the feet.")),
  L(i18k("Dumbbell calf raise"), "legs", "dumbbell", 2.5, i18k("A calf raise you can do at home or on a step."), i18k("Hold a dumbbell and rise high, pausing at the top.")),
  L(i18k("Crunches"), "core", "body", 2.5, i18k("The basic abs exercise."), i18k("Lift only the shoulder blades and keep the lower back on the floor.")),
  L(i18k("Hanging leg raise"), "core", "body", 2.5, i18k("A hard exercise for the abs and hip flexors."), i18k("Curl the pelvis up instead of swinging the legs.")),
  L(i18k("Plank"), "core", "body", 2.5, i18k("A static hold for the whole core."), i18k("Squeeze the glutes and keep the body in one line.")),
  L(i18k("Cable crunch"), "core", "cable", 2.5, i18k("Weighted abs exercise you can progress."), i18k("Round the spine and bring the elbows toward the knees.")),
  L(i18k("Good morning"), "core", "barbell", 2.5, i18k("A hip hinge for the lower back and hamstrings."), i18k("Use a light weight and keep the back flat.")),
  L(i18k("Incline barbell bench press"), "chest", "barbell", 2.5, i18k("Press on a 30° bench that shifts the work to the upper chest."), i18k("Keep the angle low, about 30°: higher turns it into a shoulder press.")),
  L(i18k("Incline dumbbell press"), "chest", "dumbbell", 2.5, i18k("Upper chest press with a free path for each arm."), i18k("Lower the dumbbells to the sides of the upper chest, elbows about 45° from the body.")),
  L(i18k("Decline bench press"), "chest", "barbell", 2.5, i18k("Press with the head lower than the hips: more lower chest, less shoulder."), i18k("Hook the legs securely and lower the bar to the lower chest.")),
  L(i18k("Smith machine bench press"), "chest", "machine", 2.5, i18k("Bench press on a fixed track: easy to set up and safe without a spotter."), i18k("Place the bench so the bar touches mid-chest.")),
  L(i18k("Incline chest press machine"), "chest", "machine", 2.5, i18k("Stable upper chest press for safe hard sets."), i18k("Keep the shoulder blades on the pad and press up and slightly together.")),
  L(i18k("Dumbbell flyes"), "chest", "dumbbell", 1.5, i18k("Chest isolation with a deep stretch at the bottom."), i18k("Keep a slight bend in the elbows and stop when you feel a stretch, not pain.")),
  L(i18k("Low-to-high cable fly"), "chest", "cable", 1.5, i18k("Cable fly from low pulleys that targets the upper chest."), i18k("Bring the hands up to chin height and squeeze at the top.")),
  L(i18k("Push-ups"), "chest", "body", 2.5, i18k("The classic bodyweight press: works anywhere, add a backpack for load."), i18k("Keep the body in one line and lower the chest close to the floor.")),
  L(i18k("Floor press"), "chest", "barbell", 2.5, i18k("Partial bench press from the floor: strong lockout, kind to the shoulders."), i18k("Let the upper arms touch the floor for a moment, then press.")),
  L(i18k("Seated cable fly"), "chest", "cable", 1.5, i18k("Chest fly with back support: the cables load the chest even in the stretch."), i18k("Handles at chest height, elbows slightly bent. Open the arms slowly.")),
  L(i18k("Cable crossover"), "chest", "cable", 1.5, i18k("Standing cable fly from top to bottom for the middle and lower chest."), i18k("Lean slightly forward and bring the hands together in front of the hips.")),
  L(i18k("Deficit push-ups"), "chest", "body", 2.5, i18k("Push-ups with the hands on blocks, so the chest goes lower than the hands."), i18k("Use stable handles or plates and go only as deep as the shoulders allow.")),
  L(i18k("Incline Smith machine press"), "chest", "barbell", 2.5, i18k("Incline press on a fixed path: the upper chest works, balance is not needed."), i18k("Bench at about 30 degrees, lower the bar to the top of the chest.")),
  L(i18k("Chin-ups"), "back", "body", 2.5, i18k("Underhand pull-up with more biceps work."), i18k("Hands shoulder-width apart, pull the chest to the bar.")),
  L(i18k("Neutral-grip pull-ups"), "back", "body", 2.5, i18k("Palms-facing pull-up, the easiest grip on the elbows and shoulders."), i18k("Pull the elbows down to the ribs and avoid swinging.")),
  L(i18k("Assisted pull-up machine"), "back", "machine", 2.5, i18k("Pull-ups with a counterweight: a way to learn them and add reps."), i18k("Less counterweight means more work: reduce it step by step.")),
  L(i18k("Close-grip lat pulldown"), "back", "cable", 2.5, i18k("Pulldown with a V-handle for a longer pull through the lats."), i18k("Lean back slightly and pull the handle to the upper chest.")),
  L(i18k("Straight-arm pulldown"), "back", "cable", 1.5, i18k("Lat isolation without the biceps."), i18k("Keep the arms almost straight and push the bar down to the hips.")),
  L(i18k("T-bar row"), "back", "barbell", 2.5, i18k("Heavy row with a landmine or T-bar for back thickness."), i18k("Keep the back flat and pull the handles to the lower chest.")),
  L(i18k("Chest-supported dumbbell row"), "back", "dumbbell", 2.5, i18k("Row with the chest on an incline bench: no lower back strain, no cheating."), i18k("Let the dumbbells hang, then pull the elbows back and up.")),
  L(i18k("Pendlay row"), "back", "barbell", 2.5, i18k("Explosive row from the floor with the torso parallel to it."), i18k("Return the bar to the floor every rep and reset the back.")),
  L(i18k("Inverted row"), "back", "body", 2.5, i18k("Horizontal bodyweight row under a bar or rings."), i18k("The lower the body, the harder it is: keep it in one straight line.")),
  L(i18k("Rack pull"), "back", "barbell", 2.5, i18k("Partial deadlift from knee height for the upper back and lockout."), i18k("Keep the bar close to the legs and finish with the glutes.")),
  L(i18k("Barbell shrug"), "back", "barbell", 2.5, i18k("Lifts the shoulders straight up for the upper traps."), i18k("Shrug straight up, hold for a second and don't roll the shoulders.")),
  L(i18k("Dumbbell shrug"), "back", "dumbbell", 2.5, i18k("Trap shrugs with dumbbells at the sides for a natural path."), i18k("Let the arms hang loose; the movement is only in the shoulders.")),
  L(i18k("Machine lat pulldown"), "back", "machine", 2.5, i18k("Plate-loaded pulldown with independent arms."), i18k("Start each rep by pulling the shoulders down.")),
  L(i18k("Single-arm cable row"), "back", "cable", 2.5, i18k("One-arm row that lets the lat stretch further."), i18k("Let the shoulder go forward, then pull the elbow past the torso.")),
  L(i18k("Half-kneeling one-arm pulldown"), "back", "cable", 2.5, i18k("Pulldown with one arm for the lats, each side on its own."), i18k("Let the arm go all the way up, then drive the elbow down to the hip.")),
  L(i18k("Meadows row"), "back", "barbell", 2.5, i18k("One-arm row with the end of the bar in a landmine."), i18k("Stand sideways to the bar, rest the free arm on the front knee and pull the elbow back.")),
  L(i18k("Deficit Pendlay row"), "back", "barbell", 2.5, i18k("Row from the floor while standing on a plate: more range at the bottom."), i18k("Keep the back flat. If it rounds at the bottom, use a lower platform.")),
  L(i18k("Dumbbell pullover"), "back", "dumbbell", 2.5, i18k("Lats and chest work together in a long arc over the head."), i18k("Hold one dumbbell with both hands and lower it only as far as the shoulders feel free.")),
  L(i18k("Kelso shrug"), "back", "dumbbell", 2.5, i18k("Shrug on an incline bench: only the shoulder blades move, for the mid-traps."), i18k("Keep the arms straight and squeeze the shoulder blades for a second.")),
  L(i18k("Arnold press"), "shoulders", "dumbbell", 2.5, i18k("Dumbbell press with a turn of the palms for a longer range."), i18k("Start palms facing you and turn them out as you press.")),
  L(i18k("Push press"), "shoulders", "barbell", 2.5, i18k("Overhead press helped by a short leg drive: more weight overhead."), i18k("Dip a few centimetres, drive up and press the bar overhead.")),
  L(i18k("Smith machine shoulder press"), "shoulders", "machine", 2.5, i18k("Seated overhead press on a fixed track."), i18k("Set the bench so the bar passes just in front of the face.")),
  L(i18k("Landmine press"), "shoulders", "barbell", 2.5, i18k("Angled press that is easy on the shoulders."), i18k("Press up and forward, keep the ribs down.")),
  L(i18k("Cable front raise"), "shoulders", "cable", 1.5, i18k("Front delt raise with constant cable tension."), i18k("Lift to eye level without swinging.")),
  L(i18k("Cable upright row"), "shoulders", "cable", 1.5, i18k("Upright row on a cable for side delts and traps."), i18k("Lead with the elbows and stop at chest height.")),
  L(i18k("Seated rear delt raise"), "shoulders", "dumbbell", 1.5, i18k("Rear delt raise while seated and bent forward."), i18k("Lead with the elbows and keep the weight light.")),
  L(i18k("Band pull-apart"), "shoulders", "body", 1.5, i18k("Light rear delt and upper back work, good as a warm-up."), i18k("Keep the arms straight and pull the band to the chest.")),
  L(i18k("Lying lateral raise"), "shoulders", "dumbbell", 1.5, i18k("Side delt raise lying on a bench: loads the bottom of the range."), i18k("Raise the dumbbell to just above horizontal.")),
  L(i18k("Behind-the-back cable lateral raise"), "shoulders", "cable", 1.5, i18k("Side raise with the cables running behind you, both arms at once."), i18k("Set the pulleys at about hand height. Cuffs on the wrists are the most comfortable.")),
  L(i18k("Cable Y-raise"), "shoulders", "cable", 1.5, i18k("Raising the arms into a Y works the side delts and the lower traps."), i18k("Light weight, cross the cables and lift the arms up and out.")),
  L(i18k("Reverse cable crossover"), "shoulders", "cable", 1.5, i18k("Rear delts with constant cable tension."), i18k("Cross the cables and open the arms almost straight, without squeezing the shoulder blades hard.")),
  L(i18k("Lean-away dumbbell lateral raise"), "shoulders", "dumbbell", 1.5, i18k("One-arm side raise with a lean, so the tension stays on for longer."), i18k("Hold on to a post, lean away and raise the arm to shoulder height.")),
  L(i18k("EZ-bar curl"), "arms", "barbell", 2.5, i18k("Barbell curl with an angled grip that is easier on the wrists."), i18k("Keep the elbows at the sides and don't swing.")),
  L(i18k("Preacher curl"), "arms", "barbell", 1.5, i18k("Strict curl with the arms on a pad."), i18k("Lower almost to straight arms, but stay under control.")),
  L(i18k("Incline dumbbell curl"), "arms", "dumbbell", 1.5, i18k("Curl with the arms behind the body for a deep biceps stretch."), i18k("Let the arms hang straight down at the start.")),
  L(i18k("Concentration curl"), "arms", "dumbbell", 1.5, i18k("One-arm curl with the elbow braced on the thigh."), i18k("Squeeze at the top and lower slowly.")),
  L(i18k("Machine curl"), "arms", "machine", 1.5, i18k("Biceps curl on a machine for safe hard sets."), i18k("Line the elbows up with the machine's pivot.")),
  L(i18k("Reverse curl"), "arms", "barbell", 1.5, i18k("Overhand curl for the brachialis and forearms."), i18k("Keep the wrists straight throughout.")),
  L(i18k("Rope hammer curl"), "arms", "cable", 1.5, i18k("Hammer curl with a rope for constant tension."), i18k("Keep the palms facing each other and the elbows still.")),
  L(i18k("Rope pushdown"), "arms", "cable", 1.5, i18k("Triceps pushdown with a rope; spread the ends at the bottom."), i18k("Pin the elbows to your sides and spread the rope at the bottom.")),
  L(i18k("Overhead dumbbell triceps extension"), "arms", "dumbbell", 1.5, i18k("Overhead extension that stretches the long head of the triceps."), i18k("Keep the elbows pointing up and lower behind the head.")),
  L(i18k("Overhead cable triceps extension"), "arms", "cable", 1.5, i18k("Cable extension facing away from the stack."), i18k("Lean forward slightly and extend the arms fully.")),
  L(i18k("Dumbbell skull crusher"), "arms", "dumbbell", 1.5, i18k("Lying triceps extension with dumbbells for a free path."), i18k("Lower the dumbbells beside the head, elbows still.")),
  L(i18k("Triceps kickback"), "arms", "dumbbell", 1.5, i18k("Light triceps isolation in a bent-over position."), i18k("Keep the upper arm parallel to the floor and straighten fully.")),
  L(i18k("Bench dips"), "arms", "body", 2.5, i18k("Bodyweight triceps exercise with the hands on a bench."), i18k("Keep the back close to the bench and don't go too deep.")),
  L(i18k("Triceps dip machine"), "arms", "machine", 2.5, i18k("Machine dip focused on the triceps."), i18k("Sit upright and press until the arms are straight.")),
  L(i18k("Bayesian cable curl"), "arms", "cable", 1.5, i18k("Curl with the cable behind you: the arm starts behind the body."), i18k("Step forward from the pulley and keep the elbow slightly behind the body.")),
  L(i18k("Katana cable extension"), "arms", "cable", 1.5, i18k("Overhead triceps extension with crossed cables, each arm on its own."), i18k("Cables at shoulder height. Start with the hands behind the head and extend up and out.")),
  L(i18k("Smith machine JM press"), "arms", "barbell", 2.5, i18k("A mix of a close-grip press and a skull crusher for heavier triceps work."), i18k("Lower the bar toward the chin with the elbows forward. Start light.")),
  L(i18k("Cable triceps kickback"), "arms", "cable", 1.5, i18k("Kickback with a cable: the resistance is there for the whole movement."), i18k("Keep the upper arm still along the body and extend the elbow fully.")),
  L(i18k("Cross-body cable extension"), "arms", "cable", 1.5, i18k("One-arm triceps extension across the body, easy on the elbow."), i18k("Stand side-on to a high pulley and extend the arm down and away from it.")),
  L(i18k("Goblet squat"), "legs", "dumbbell", 2.5, i18k("Squat holding a dumbbell at the chest: easy to learn, good depth."), i18k("Sit between the heels and keep the chest up.")),
  L(i18k("Bulgarian split squat"), "legs", "dumbbell", 2.5, i18k("Single-leg squat with the rear foot on a bench."), i18k("Most weight goes on the front leg; lower straight down.")),
  L(i18k("Walking lunges"), "legs", "dumbbell", 2.5, i18k("Lunges travelling forward for legs and balance."), i18k("Take long steps and lower the back knee close to the floor.")),
  L(i18k("Step-ups"), "legs", "dumbbell", 2.5, i18k("Step up onto a box: one leg at a time."), i18k("Push through the heel of the top leg; don't bounce off the bottom one.")),
  L(i18k("Smith machine squat"), "legs", "machine", 2.5, i18k("Squat on a fixed track with the feet a little forward."), i18k("Place the feet so the knees and toes stay in line.")),
  L(i18k("Box squat"), "legs", "barbell", 2.5, i18k("Squat to a box for consistent depth and hip drive."), i18k("Sit back to the box, pause briefly and stand up without rocking.")),
  L(i18k("Pendulum squat"), "legs", "machine", 2.5, i18k("Machine squat that loads the quads deeply."), i18k("Go as deep as you can with the heels flat.")),
  L(i18k("Belt squat"), "legs", "machine", 2.5, i18k("Squat with the load on a hip belt: no spine loading."), i18k("Keep the torso upright and squat straight down.")),
  L(i18k("Single-leg leg press"), "legs", "machine", 2.5, i18k("Leg press one side at a time to fix imbalances."), i18k("Use about half of your two-leg weight to start.")),
  L(i18k("Sumo deadlift"), "legs", "barbell", 2.5, i18k("Wide-stance deadlift with more hips and quads."), i18k("Push the knees out and keep the chest up.")),
  L(i18k("Trap bar deadlift"), "legs", "barbell", 2.5, i18k("Deadlift with a hex bar: easier to learn, kinder to the back."), i18k("Stand in the centre and push the floor away.")),
  L(i18k("Hip thrust"), "legs", "barbell", 2.5, i18k("The main glute exercise with the shoulders on a bench."), i18k("Tuck the chin and finish with the hips fully locked out.")),
  L(i18k("Cable pull-through"), "legs", "cable", 2.5, i18k("Hip hinge on a cable for glutes and hamstrings."), i18k("Push the hips back, then squeeze the glutes to stand.")),
  L(i18k("Kettlebell swing"), "legs", "kettle", 4, i18k("Explosive hinge for the hips and conditioning."), i18k("Snap the hips forward; the arms only guide the bell.")),
  L(i18k("Nordic hamstring curl"), "legs", "body", 2.5, i18k("Bodyweight hamstring eccentric that is very effective and hard."), i18k("Lower as slowly as you can and catch yourself with the hands.")),
  L(i18k("Hip abduction machine"), "legs", "machine", 2.5, i18k("Isolation for the side glutes."), i18k("Lean forward slightly to hit the glutes more.")),
  L(i18k("Cable glute kickback"), "legs", "cable", 1.5, i18k("Glute isolation one leg at a time."), i18k("Kick back without arching the lower back.")),
  L(i18k("Single-leg calf raise"), "legs", "dumbbell", 2.5, i18k("Calf raise on one leg for a full range."), i18k("Pause at the bottom stretch and at the top.")),
  L(i18k("Lean-back leg extension"), "legs", "machine", 2.5, i18k("Leg extension with the back leaned: the rectus femoris grew more this way in a 2025 study."), i18k("Set the backrest further back or put a pad behind you and hold the handles.")),
  L(i18k("Reverse Nordic curl"), "legs", "body", 2.5, i18k("Bodyweight quad exercise on the knees with a strong stretch."), i18k("Keep the hips straight and lean back only as far as you can return from. Put a mat under the knees.")),
  L(i18k("Sissy squat"), "legs", "body", 2.5, i18k("Squat with the knees far forward: almost only the quads work."), i18k("Hold on to a support and start with a small depth. Skip it if your knees hurt.")),
  L(i18k("Smith machine elevated lunge"), "legs", "barbell", 2.5, i18k("Split lunge with the front foot on a step: a deeper stretch for the glutes."), i18k("Use a step of 5–10 cm and push through the whole front foot.")),
  L(i18k("45-degree glute extension"), "legs", "body", 2.5, i18k("Back extension done with the hips, so the glutes and hamstrings do the work."), i18k("Round the upper back slightly, turn the toes out a little and squeeze the glutes at the top.")),
  L(i18k("Smith machine good morning"), "legs", "barbell", 2.5, i18k("Hip hinge on a fixed path: a strong hamstring stretch without balancing."), i18k("Push the hips back with a flat back and stop when the hamstrings are tight.")),
  L(i18k("Single-leg hip thrust"), "legs", "dumbbell", 2.5, i18k("Hip thrust on one leg: the glutes work hard with little weight."), i18k("Keep the hips level and hold the dumbbell on the working side.")),
  L(i18k("Cable hip abduction"), "legs", "cable", 1.5, i18k("Moving the leg to the side for the upper glutes."), i18k("Hold on to the rack, keep the body upright and move only the leg.")),
  L(i18k("Hip adduction machine"), "legs", "machine", 2.5, i18k("Inner thighs: they steady the knee and hip in squats and lunges."), i18k("Start with a comfortable width and open the legs slowly.")),
  L(i18k("Single-leg Romanian deadlift"), "legs", "dumbbell", 2.5, i18k("Hinge on one leg: hamstrings, glutes and balance."), i18k("Keep the hips facing down and hold on to a support if you lose balance.")),
  L(i18k("Hanging knee raise"), "core", "body", 2.5, i18k("An easier version of the hanging leg raise."), i18k("Curl the pelvis up at the top instead of just lifting the knees.")),
  L(i18k("Captain's chair leg raise"), "core", "body", 2.5, i18k("Leg raise with the forearms on pads."), i18k("Press the back into the pad and lift without swinging.")),
  L(i18k("Reverse crunch"), "core", "body", 2.5, i18k("Crunch that lifts the hips toward the chest."), i18k("Lift the hips off the floor, don't just swing the legs.")),
  L(i18k("Decline crunch"), "core", "body", 2.5, i18k("Crunch on a decline bench; hold a plate to add load."), i18k("Round the spine and don't pull on the neck.")),
  L(i18k("Bicycle crunch"), "core", "body", 2.5, i18k("Twisting crunch for the abs and obliques."), i18k("Move slowly and rotate the shoulder, not just the elbow.")),
  L(i18k("Ab wheel rollout"), "core", "body", 2.5, i18k("Rollout with an ab wheel: a hard core exercise."), i18k("Keep the hips tucked and stop before the lower back sags.")),
  L(i18k("Side plank"), "core", "body", 2.5, i18k("Static hold for the obliques and side of the core."), i18k("Keep the hips high and the body in one line.")),
  L(i18k("Russian twist"), "core", "body", 2.5, i18k("Seated twists for the obliques."), i18k("Turn the shoulders, not just the arms.")),
  L(i18k("Pallof press"), "core", "cable", 1.5, i18k("Anti-rotation press on a cable for core stability."), i18k("Stand side-on to the cable and don't let it turn you.")),
  L(i18k("Dead bug"), "core", "body", 2.5, i18k("Lying core exercise that teaches you to keep the back flat."), i18k("Press the lower back into the floor while extending opposite arm and leg.")),
  L(i18k("Farmer's walk"), "core", "dumbbell", 2.5, i18k("Walking with heavy weights for grip, traps and core."), i18k("Stand tall and take short, steady steps.")),
  L(i18k("Machine crunch"), "core", "machine", 2.5, i18k("Crunch with adjustable weight, so the abs can progress like any other muscle."), i18k("Bring the ribs toward the hips and don't pull with the arms.")),
  L(i18k("Barbell wrist curl"), "fore", "barbell", 2.5, i18k("The main forearm exercise: the flexors on the inner side lift the bar."), i18k("Forearms on the thighs, palms up, hands past the knees. Only the wrists move.")),
  L(i18k("Dumbbell wrist curl"), "fore", "dumbbell", 1.5, i18k("Wrist curl where each hand works on its own."), i18k("Let the dumbbell roll toward the fingers at the bottom, then curl it back up.")),
  L(i18k("Barbell reverse wrist curl"), "fore", "barbell", 1.5, i18k("Works the extensors on the outer side of the forearm and balances out grip work."), i18k("Palms down, take about half of your wrist curl weight.")),
  L(i18k("Dumbbell reverse wrist curl"), "fore", "dumbbell", 1.5, i18k("Outer forearm work with a free wrist path."), i18k("Light weight, a pause at the top and a slow way down.")),
  L(i18k("Behind-the-back wrist curl"), "fore", "barbell", 2.5, i18k("Standing wrist curl that lets you use more weight."), i18k("Hold the bar behind the thighs, palms facing back, arms still.")),
  L(i18k("Cable wrist curl"), "fore", "cable", 1.5, i18k("Wrist curl with constant cable tension."), i18k("Low pulley, forearms on the thighs or a bench, full range.")),
  L(i18k("Wrist roller"), "fore", "machine", 1.5, i18k("Winding a weight up on a rope: flexors, extensors and grip at once."), i18k("One full wind up and down is one rep. Lower under control, don't let it drop.")),
  L(i18k("Hand gripper"), "fore", "machine", 1.5, i18k("Crushing grip strength for the hands and forearms."), i18k("Close it fully, hold for a second and open slowly.")),
  L(i18k("Dumbbell forearm rotation"), "fore", "dumbbell", 1.5, i18k("Turning the palm up and down strengthens the forearm rotators and the elbow."), i18k("Elbow at your side, bent at a right angle. Light weight, slow turns.")),
  L(i18k("Plate pinch hold"), "fore", "barbell", 2.5, i18k("Holding plates with the fingertips for thumb and grip strength."), i18k("Smooth side out. Write down seconds instead of reps.")),
  L(i18k("Dead hang"), "fore", "body", 2.5, i18k("A simple hang on the bar for grip and shoulders."), i18k("Shoulders slightly down, breathe evenly. Write down seconds instead of reps.")),
  L(i18k("Zottman curl"), "fore", "dumbbell", 1.5, i18k("Biceps on the way up, forearms on the way down."), i18k("Lift with the palms up, turn them down at the top and lower slowly.")),
  L(i18k("Decline dumbbell press"), "chest", "dumbbell", 2.5, i18k("Lower chest press with a free path for each arm."), i18k("Hook the legs first, then take the dumbbells or ask for them to be handed to you.")),
  L(i18k("Incline dumbbell flyes"), "chest", "dumbbell", 1.5, i18k("Chest isolation on an incline bench for the upper part."), i18k("Bench at about 30 degrees, elbows slightly bent, no jerking at the bottom.")),
  L(i18k("Dumbbell squeeze press"), "chest", "dumbbell", 2.5, i18k("Dumbbells are pressed together the whole time, so the chest never relaxes."), i18k("Squeeze the dumbbells hard and use less weight than in a regular press.")),
  L(i18k("Incline push-ups"), "chest", "body", 2.5, i18k("Push-ups with the hands on a bench: easier than from the floor."), i18k("The higher the support, the easier. Keep the body in one line.")),
  L(i18k("Knee push-ups"), "chest", "body", 2.5, i18k("The first step to regular push-ups."), i18k("Straight line from the knees to the head, don't let the hips sag.")),
  L(i18k("Dumbbell bent-over row"), "back", "dumbbell", 2.5, i18k("Both arms row at once, the wrists turn freely."), i18k("Hinge until the torso is almost horizontal and pull the elbows to the hips.")),
  L(i18k("Smith machine row"), "back", "machine", 2.5, i18k("Bent-over row on a fixed track, no need to balance the bar."), i18k("Keep the back flat and pull the bar to the lower ribs.")),
  L(i18k("Chest-supported T-bar row"), "back", "barbell", 2.5, i18k("Heavy row lying on a pad: the lower back rests."), i18k("Don't lift the chest off the pad, squeeze the shoulder blades at the top.")),
  L(i18k("Negative pull-ups"), "back", "body", 2.5, i18k("Only the way down: the fastest road to the first pull-up."), i18k("Jump to the top and lower yourself for 3 to 5 seconds.")),
  L(i18k("Superman"), "back", "body", 2.5, i18k("Lower back and glutes on the floor, without equipment."), i18k("Raise the arms and legs a little and hold for two seconds.")),
  L(i18k("Smith machine shrug"), "back", "machine", 2.5, i18k("Heavy trap work on a fixed track."), i18k("Lift the shoulders straight up and hold for a second.")),
  L(i18k("Standing dumbbell press"), "shoulders", "dumbbell", 2.5, i18k("Shoulder press where the core holds the body."), i18k("Squeeze the glutes and don't lean back.")),
  L(i18k("Seated barbell press"), "shoulders", "barbell", 2.5, i18k("Overhead press with back support: the legs don't help."), i18k("Lower the bar to chin level and keep the back on the pad.")),
  L(i18k("Plate front raise"), "shoulders", "barbell", 1.5, i18k("Front delts with a single plate held in both hands."), i18k("Raise to eye level, lower slowly. Write down the weight of the plate.")),
  L(i18k("Dumbbell upright row"), "shoulders", "dumbbell", 2.5, i18k("Side delts and traps, easier on the wrists than with a bar."), i18k("Lead with the elbows and stop at chest height.")),
  L(i18k("Bent-over dumbbell flyes"), "shoulders", "dumbbell", 1.5, i18k("Rear delts while standing in a hinge."), i18k("Keep the torso still and lead with the elbows.")),
  L(i18k("Pike push-ups"), "shoulders", "body", 2.5, i18k("Shoulder press with bodyweight, the hips are high."), i18k("Lower the head between the hands and slightly forward.")),
  L(i18k("Cross-body hammer curl"), "arms", "dumbbell", 1.5, i18k("Hammer curl across the body, one arm at a time."), i18k("Bring the dumbbell to the opposite shoulder without swinging.")),
  L(i18k("Spider curl"), "arms", "dumbbell", 1.5, i18k("Curl lying with the chest on an incline bench: no way to cheat."), i18k("The upper arms hang straight down and don't move.")),
  L(i18k("Dumbbell preacher curl"), "arms", "dumbbell", 1.5, i18k("Strict one-arm curl that evens out the left and right sides."), i18k("Lower almost to a straight arm, slowly.")),
  L(i18k("Diamond push-ups"), "arms", "body", 2.5, i18k("Push-ups with the hands close together for the triceps."), i18k("Hands under the chest, elbows close to the body.")),
  L(i18k("Overhead barbell triceps extension"), "arms", "barbell", 1.5, i18k("Seated overhead extension that stretches the long head."), i18k("Elbows point up and don't spread. An EZ-bar is easier on the wrists.")),
  L(i18k("Bodyweight squat"), "legs", "body", 2.5, i18k("Warm-up, technique practice or home training."), i18k("Weight on the whole foot, knees in line with the toes.")),
  L(i18k("Dumbbell squat"), "legs", "dumbbell", 2.5, i18k("Squat with dumbbells at the sides when there is no rack."), i18k("Arms hang straight, the torso stays upright.")),
  L(i18k("Barbell lunges"), "legs", "barbell", 2.5, i18k("Lunges with the bar on the back for heavier work."), i18k("Start light: balance gives out before the legs do.")),
  L(i18k("Lateral lunges"), "legs", "dumbbell", 2.5, i18k("Side step that also loads the inner thigh."), i18k("Sit back on one leg, the other stays straight.")),
  L(i18k("Wall sit"), "legs", "body", 2.5, i18k("A static hold for the quads."), i18k("Thighs parallel to the floor. Write down seconds instead of reps.")),
  L(i18k("Stiff-leg deadlift"), "legs", "barbell", 2.5, i18k("Hinge with almost straight legs: more stretch for the hamstrings."), i18k("Go only as low as the back stays flat.")),
  L(i18k("Dumbbell deadlift"), "legs", "dumbbell", 2.5, i18k("Deadlift for the gym without a free bar or for home."), i18k("Dumbbells close to the legs, push the floor away.")),
  L(i18k("Dumbbell hip thrust"), "legs", "dumbbell", 2.5, i18k("Hip thrust with one dumbbell, quicker to set up than with a bar."), i18k("Hold the dumbbell on the hips and squeeze the glutes for a second at the top.")),
  L(i18k("Single-leg glute bridge"), "legs", "body", 2.5, i18k("Glutes one side at a time, no equipment."), i18k("Keep the hips level, don't let one side drop.")),
  L(i18k("Donkey kick"), "legs", "body", 2.5, i18k("Glute isolation on all fours."), i18k("Push the heel to the ceiling without arching the lower back.")),
  L(i18k("Standing leg curl"), "legs", "machine", 2.5, i18k("Hamstrings one leg at a time."), i18k("Keep the hips on the pad and lower for two to three seconds.")),
  L(i18k("Smith machine calf raise"), "legs", "machine", 2.5, i18k("Standing calf raise when there is no calf machine."), i18k("Put the toes on a plate or step and pause at the bottom.")),
  L(i18k("Cable hip adduction"), "legs", "cable", 1.5, i18k("Inner thigh on a cable when there is no machine."), i18k("Bring the leg slightly in front of the standing one, without swinging.")),
  L(i18k("Copenhagen plank"), "legs", "body", 2.5, i18k("Side plank with the top leg on a bench: inner thigh and obliques."), i18k("Hard exercise: start with the knee on the bench. Write down seconds.")),
  L(i18k("Banded lateral walk"), "legs", "body", 2.5, i18k("Outer hips and glutes, good before squats."), i18k("Stay in a half squat and don't let the knees fall in.")),
  L(i18k("Power clean"), "legs", "barbell", 2.5, i18k("Explosive lift from the floor to the shoulders."), i18k("Learn it with an empty bar, better with a coach. Stop when the speed drops.")),
  L(i18k("Sit-ups"), "core", "body", 2.5, i18k("Full rise of the torso: abs and hip flexors."), i18k("Don't pull the head with your hands, go up smoothly.")),
  L(i18k("Lying leg raise"), "core", "body", 2.5, i18k("Abs without a bar, easier than hanging."), i18k("Press the lower back to the floor. If it lifts, don't lower the legs so far.")),
  L(i18k("Mountain climbers"), "core", "body", 2.5, i18k("Fast knee drives in a push-up position: abs and heart rate."), i18k("Hands under the shoulders, hips don't rise.")),
  L(i18k("Hollow hold"), "core", "body", 2.5, i18k("A static abs hold from gymnastics."), i18k("Lower back pressed to the floor. Write down seconds instead of reps.")),
  L(i18k("Cable woodchopper"), "core", "cable", 2.5, i18k("Rotation against a cable for the obliques."), i18k("Turn the torso, not only the arms.")),
  L(i18k("Dumbbell side bend"), "core", "dumbbell", 2.5, i18k("Obliques with one dumbbell in the hand."), i18k("Bend strictly to the side. Only one dumbbell, otherwise they balance each other.")),
  L(i18k("Suitcase carry"), "core", "dumbbell", 2.5, i18k("Walk with a weight in one hand: the core keeps you from leaning."), i18k("Stand straight, don't lean toward the dumbbell. Same distance for each hand.")),
  L(i18k("Bird dog"), "core", "body", 2.5, i18k("Opposite arm and leg on all fours: a calm exercise for the back."), i18k("Reach out long, not high, and hold for two seconds.")),
  L(i18k("Decline push-ups"), "chest", "body", 2.5, i18k("Push-ups with the feet on a bench: harder, with more upper chest."), i18k("Keep the body in one line, don't let the lower back sag.")),
  L(i18k("Standing cable chest press"), "chest", "cable", 2.5, i18k("Chest press on cables where the core keeps the body steady."), i18k("Step forward with one foot and press straight ahead, without leaning on the weight.")),
  L(i18k("Reverse-grip lat pulldown"), "back", "cable", 2.5, i18k("Pulldown with the palms facing you: lats and more biceps."), i18k("Shoulder-width grip, pull to the upper chest and keep the elbows close.")),
  L(i18k("Wide-grip seated cable row"), "back", "cable", 2.5, i18k("Row with a wide bar: more upper back and rear delts."), i18k("Pull to the lower chest, elbows out, and squeeze the shoulder blades.")),
  L(i18k("Reverse-grip bent-over row"), "back", "barbell", 2.5, i18k("Barbell row with the palms up: lats and biceps work harder."), i18k("Pull to the waist and lower the bar under control. Start lighter than usual.")),
  L(i18k("Band-assisted pull-ups"), "back", "body", 2.5, i18k("The band takes part of your weight, the path is the same as in regular pull-ups."), i18k("Put a foot or knee in the loop and move to a thinner band over time.")),
  L(i18k("Seal row"), "back", "barbell", 2.5, i18k("Row lying on a high bench: the legs and lower back can't help."), i18k("Keep the chest on the bench and pause for a moment at the top.")),
  L(i18k("Reverse hyperextension"), "back", "machine", 2.5, i18k("The torso lies still and the legs rise: lower back and glutes."), i18k("Raise the legs in line with the body, no higher, and don't swing.")),
  L(i18k("Cable external rotation"), "shoulders", "cable", 1.5, i18k("A light exercise for the rotator cuff and healthy shoulders."), i18k("Elbow at your side, bent at a right angle, only the forearm turns. Very light weight.")),
  L(i18k("Incline dumbbell Y-raise"), "shoulders", "dumbbell", 1.5, i18k("Arms rise in the shape of a Y: lower traps, rear and side delts."), i18k("Thumbs up, light dumbbells, don't shrug the shoulders to the ears.")),
  L(i18k("Handstand push-ups"), "shoulders", "body", 2.5, i18k("Vertical press with full bodyweight against a wall."), i18k("Learn pike push-ups first. Lower slowly onto a mat, don't drop on the head.")),
  L(i18k("Drag curl"), "arms", "barbell", 1.5, i18k("The bar slides along the body while the elbows move back: long head of the biceps."), i18k("Take less weight than for a regular curl and don't raise the shoulders.")),
  L(i18k("High cable curl"), "arms", "cable", 1.5, i18k("Curl with the arms out to the sides on two high pulleys."), i18k("Keep the elbows at shoulder height and squeeze for a second.")),
  L(i18k("One-arm cable pushdown"), "arms", "cable", 1.5, i18k("Triceps one arm at a time, evens out the left and right sides."), i18k("The upper arm doesn't move, straighten the arm fully.")),
  L(i18k("Split squat"), "legs", "dumbbell", 2.5, i18k("Lunge without steps: both feet stay in place, easier to balance."), i18k("Lower straight down until the back knee almost touches the floor.")),
  L(i18k("Dumbbell sumo squat"), "legs", "dumbbell", 2.5, i18k("Wide stance with one dumbbell between the legs: glutes and inner thigh."), i18k("Turn the toes out and push the knees in the same direction.")),
  L(i18k("Zercher squat"), "legs", "barbell", 2.5, i18k("Squat with the bar in the crooks of the elbows: upright torso and a lot of core work."), i18k("Use a pad or towel on the bar and start light.")),
  L(i18k("Curtsy lunge"), "legs", "dumbbell", 2.5, i18k("A step back and across: glutes and outer hips."), i18k("Keep the front knee over the toes and the hips facing forward.")),
  L(i18k("Hip thrust machine"), "legs", "machine", 2.5, i18k("Hip thrust without setting up a barbell."), i18k("Chin slightly down, squeeze the glutes for a second at the top.")),
  L(i18k("Stability ball leg curl"), "legs", "body", 2.5, i18k("Hamstrings on the floor with a ball under the heels."), i18k("Keep the hips up the whole time and roll the ball slowly.")),
  L(i18k("Dumbbell leg curl"), "legs", "dumbbell", 2.5, i18k("Lying leg curl for a gym or home without the machine."), i18k("Hold the dumbbell between the feet, start light and lower slowly.")),
  L(i18k("Side-lying leg raise"), "legs", "body", 2.5, i18k("Outer hip and glutes without equipment."), i18k("Keep the leg straight and the toes pointing forward, don't roll back.")),
  L(i18k("Box jumps"), "legs", "body", 2.5, i18k("Explosive jumps for power in the legs."), i18k("Land softly on the whole foot and step down instead of jumping down.")),
  L(i18k("Jump squats"), "legs", "body", 2.5, i18k("Squat with a jump: power and heart rate without equipment."), i18k("Land softly with bent knees and stop when the jumps get low.")),
  L(i18k("V-ups"), "core", "body", 2.5, i18k("Arms and legs rise together: the whole abs at once."), i18k("Lower slowly. If it's too hard, bend the knees.")),
  L(i18k("Toes-to-bar"), "core", "body", 2.5, i18k("The hardest version of the hanging leg raise."), i18k("Curl the pelvis up and lower the legs without swinging.")),
  L(i18k("Flutter kicks"), "core", "body", 2.5, i18k("Small alternating leg kicks with constant tension in the lower abs."), i18k("Press the lower back to the floor. Raise the legs higher if it lifts.")),
  L(i18k("Side plank hip raise"), "core", "body", 2.5, i18k("Side plank in motion: obliques for reps."), i18k("Lower the hips almost to the floor and lift them as high as you can.")),
  L(i18k("Plank shoulder taps"), "core", "body", 2.5, i18k("High plank where one hand leaves the floor: the core resists turning."), i18k("Feet wider than usual, hips still. Touch the opposite shoulder slowly.")),
  L(i18k("Kettlebell floor press"), "chest", "kettle", 4, i18k("Chest press from the floor: the elbows stop at the floor, so it is easy on the shoulders."), i18k("Keep the wrist straight, the bell rests on the back of the forearm.")),
  L(i18k("Kettlebell row"), "back", "kettle", 4, i18k("One-arm row with support: lats and upper back."), i18k("Pull the elbow to the hip and don't twist the torso.")),
  L(i18k("Gorilla row"), "back", "kettle", 4, i18k("Alternating rows of two bells from the floor: back and a steady core."), i18k("Lean on one bell while you row the other. The back stays flat.")),
  L(i18k("Kettlebell press"), "shoulders", "kettle", 4, i18k("One-arm overhead press: shoulder, triceps and a braced core."), i18k("Squeeze the glutes and don't lean to the side.")),
  L(i18k("Kettlebell curl"), "arms", "kettle", 4, i18k("Biceps curl where the weight hangs below the hand, so the forearms work harder."), i18k("Elbows by the sides, wrists straight.")),
  L(i18k("Bottoms-up kettlebell hold"), "fore", "kettle", 4, i18k("The bell stands upside down above the fist: grip, wrist and shoulder stability."), i18k("Start light. Squeeze the handle hard and keep the wrist straight.")),
  L(i18k("Kettlebell goblet squat"), "legs", "kettle", 4, i18k("Squat with the bell at the chest: the weight helps you keep the torso upright."), i18k("Hold the handle by its sides, elbows go between the knees.")),
  L(i18k("Kettlebell deadlift"), "legs", "kettle", 4, i18k("The simplest way to learn the hip hinge before swings."), i18k("Bell between the feet, flat back, push the floor away.")),
  L(i18k("Kettlebell clean"), "legs", "kettle", 4, i18k("Hips throw the bell up and it lands softly at the shoulder."), i18k("Keep the bell close and let the hand slide around the handle, so it doesn't hit the forearm.")),
  L(i18k("Kettlebell snatch"), "legs", "kettle", 4, i18k("One powerful movement from between the legs to overhead: whole body and stamina."), i18k("Learn swings and cleans first. At the top punch the hand up.")),
  L(i18k("Kettlebell front rack lunge"), "legs", "kettle", 4, i18k("Reverse lunge with the bell at the shoulder: legs, glutes and core."), i18k("Step back and lower straight down, torso upright.")),
  L(i18k("Kettlebell single-leg deadlift"), "legs", "kettle", 4, i18k("Hinge on one leg: hamstrings, glutes and balance."), i18k("The back leg and the torso move as one line.")),
  L(i18k("Turkish get-up"), "core", "kettle", 4, i18k("From lying to standing with the bell overhead: core, shoulders and coordination."), i18k("Look at the bell and go slowly: elbow, hand, knee, stand. Learn it without weight.")),
  L(i18k("Kettlebell windmill"), "core", "kettle", 4, i18k("Side bend under a locked arm: obliques, hips and shoulder stability."), i18k("Push the hip out to the side and keep your eyes on the bell.")),
  L(i18k("Kettlebell Russian twist"), "core", "kettle", 4, i18k("Seated twists with weight for the obliques."), i18k("Turn the chest, not only the arms.")),
  L(i18k("Reverse-grip bench press"), "chest", "barbell", 2.5, i18k("Bench press with the palms toward the face: more upper chest and triceps."), i18k("Take a light weight and a spotter: this grip is less secure.")),
  L(i18k("Dumbbell thruster"), "legs", "dumbbell", 2.5, i18k("Squat that flows into an overhead press: whole body and stamina."), i18k("Use the push of the legs to send the dumbbells up.")),
  L(i18k("Barbell calf raise"), "legs", "barbell", 2.5, i18k("Standing calf raise with the bar on the back."), i18k("Stand on a low step, stretch at the bottom and pause at the top.")),
  L(i18k("Landmine squat"), "legs", "barbell", 2.5, i18k("Squat holding the end of the bar at the chest: easy on the back."), i18k("Lean slightly into the bar and sit between the heels.")),
  L(i18k("Pistol squat"), "legs", "body", 2.5, i18k("Full squat on one leg: strength, balance and mobility."), i18k("Hold on to a support or sit down to a chair until you can do it cleanly.")),
  L(i18k("Burpees"), "legs", "body", 2.5, i18k("From a plank to a jump: whole body and heart rate."), i18k("Keep an even pace and land softly.")),
  L(i18k("Medicine ball slam"), "core", "body", 2.5, i18k("Explosive throw to the floor: abs, lats and stamina."), i18k("Reach up tall, then throw with the whole body. Take a ball that doesn't bounce.")),
  L(i18k("Renegade row"), "core", "dumbbell", 2.5, i18k("Row in a plank: the core stops the body from turning while the back pulls."), i18k("Feet wide, hips level. Use dumbbells that don't roll.")),
  L(i18k("L-sit"), "core", "body", 2.5, i18k("Hold on straight arms with the legs out in front: abs and hips."), i18k("Push the shoulders down. Too hard? Bend the knees.")),
  L(i18k("Dragon flag"), "core", "body", 2.5, i18k("The body goes down as one straight line: one of the hardest ab exercises."), i18k("Hold the bench behind the head, lower slowly and don't bend at the hips.")),
  L(i18k("Bear plank hold"), "core", "body", 2.5, i18k("Hold on hands and toes with the knees just off the floor."), i18k("Knees a few centimetres off the floor, back flat, breathe calmly.")),
  L(i18k("Dumbbell floor press"), "chest", "dumbbell", 2.5, i18k("A press lying on the floor: a shorter range that is easy on the shoulders."), i18k("Lower until the upper arms touch the floor, pause for a second and press.")),
  L(i18k("Larsen press"), "chest", "barbell", 2.5, i18k("A bench press with the legs held straight off the floor: the chest and triceps work without help from the legs."), i18k("Take less weight than usual. Keep the shoulder blades together and the legs still.")),
  L(i18k("Wide-grip pull-ups"), "back", "body", 2.5, i18k("Pull-ups with the hands wider than the shoulders: more for the lats, less for the biceps."), i18k("Pull the elbows down to the sides. Don't take the grip too wide.")),
  L(i18k("Scapular pull-ups"), "back", "body", 2.5, i18k("A short movement on the bar with straight arms: it teaches you to start a pull-up from the back."), i18k("Arms stay straight. Only pull the shoulders down, away from the ears.")),
  L(i18k("Feet-elevated inverted row"), "back", "body", 2.5, i18k("A bodyweight row under a low bar with the feet on a bench: harder than from the floor."), i18k("Body in one straight line, pull the chest to the bar.")),
  L(i18k("Cable shrug"), "back", "cable", 2.5, i18k("Shrugs on a low cable: the traps stay loaded the whole time."), i18k("Lift the shoulders straight up and hold for a second. Arms stay straight.")),
  L(i18k("Z press"), "shoulders", "barbell", 2.5, i18k("An overhead press sitting on the floor with the legs straight: no back support, so the core works hard."), i18k("Sit tall and start light. Tight hamstrings? Bend the knees a little.")),
  L(i18k("Half-kneeling dumbbell press"), "shoulders", "dumbbell", 2.5, i18k("A one-arm press on one knee: the shoulder and the core work, the lower back doesn't arch."), i18k("Squeeze the glute of the leg behind and don't lean to the side.")),
  L(i18k("Waiter curl"), "arms", "dumbbell", 2.5, i18k("One dumbbell held upright under the top plate with both palms, like a tray."), i18k("Keep the top of the dumbbell level and the elbows at your sides.")),
  L(i18k("Seated dumbbell curl"), "arms", "dumbbell", 2.5, i18k("Curls sitting on a bench: it is harder to swing the body."), i18k("Back straight, elbows still, lower slowly.")),
  L(i18k("Bodyweight triceps extension"), "arms", "body", 2.5, i18k("Hands on a low bar, the body goes down under it and the triceps push it back."), i18k("The higher the bar, the easier. Body in one straight line, elbows don't flare.")),
  L(i18k("Overhead squat"), "legs", "barbell", 2.5, i18k("A squat with the bar held overhead on straight arms: legs, shoulders and balance."), i18k("Start with an empty bar or a stick. The bar stays above the middle of the feet.")),
  L(i18k("Deficit deadlift"), "legs", "barbell", 2.5, i18k("A deadlift standing on a low platform: a longer pull off the floor."), i18k("A platform of 3–5 cm is enough. Keep the back straight at the bottom.")),
  L(i18k("Front-foot elevated split squat"), "legs", "dumbbell", 2.5, i18k("A split squat with the front foot on a low platform: you can go deeper."), i18k("Go straight down, the front heel stays on the platform.")),
  L(i18k("Cossack squat"), "legs", "body", 2.5, i18k("A deep squat to one side with the other leg straight: legs, inner thighs and mobility."), i18k("Go as low as the heel stays down. The toes of the straight leg may point up.")),
  L(i18k("Heel-elevated goblet squat"), "legs", "dumbbell", 2.5, i18k("A goblet squat with the heels on small plates: the back stays upright and the quads do more."), i18k("Plates 2–3 cm high under the heels, knees go forward over the toes.")),
  L(i18k("Frog pump"), "legs", "body", 2.5, i18k("A glute bridge with the soles together and the knees apart: the glutes do almost all the work."), i18k("Heels close to the hips. Squeeze the glutes at the top for a second.")),
  L(i18k("Cable side bend"), "core", "cable", 2.5, i18k("Side bends with a low cable: the obliques straighten the body."), i18k("Bend strictly to the side, not forward. The hips don't move.")),
  L(i18k("Reverse plank"), "core", "body", 2.5, i18k("A hold facing up on the hands and heels: the glutes, the back of the thighs and the lower back."), i18k("Push the hips up so the body is one line. Fingers point to the feet.")),
  L(i18k("Heel taps"), "core", "body", 2.5, i18k("Lying with the shoulders off the floor, reach for one heel, then the other: obliques."), i18k("Bend to the side, don't pull the neck. The lower back stays on the floor.")),
  L(i18k("Kettlebell halo"), "shoulders", "kettle", 4, i18k("A circle around the head with a light kettlebell: warms up the shoulders and the core."), i18k("Take a light kettlebell and circle slowly, close to the head. The lower back doesn't arch.")),
  L(i18k("Kettlebell high pull"), "shoulders", "kettle", 4, i18k("The kettlebell goes from the floor to the chest in one movement: hips, shoulders and traps."), i18k("The legs and hips start the movement, the elbows go up last.")),
];
