function cycleState(state) {
  let any = false;
  try { (state.program || []).forEach(d => exsAll(d).forEach(e => weekNums().forEach(w => { const lg = state.logs[lk(state.cycle, w, e.id)]; if (lg && Array.isArray(lg.sets) && lg.sets.some(x => x && x.done)) any = true; }))); } catch (e) { quiet(e); }
  const full = (state.program || []).length > 0 && weekNums().every(w => weekDone(state, state.cycle, w));
  return { started: any, unfinished: any && !full };
}
function switchProgram(state, tid) {
  const cur = state.progId || 'main';
  if (!tid || tid === cur) return state;
  const programs = { ...(state.programs || {}) };
  let nx = programs[tid];
  if (!nx) {
    const t = PROG_TPL.find(x => x.id === tid);
    if (!t) return state;
    const pr = buildTplProgram(t);
    nx = { program: pr, cycle: 1, maxCycle: 1, week: 1, day: pr[0].id, plan: {}, per: null };
  }
  delete programs[tid];
  programs[cur] = { name: state.progName || '', program: state.program, cycle: state.cycle, maxCycle: state.maxCycle, week: state.week, day: state.day, plan: state.plan && typeof state.plan === 'object' ? state.plan : {}, per: state.per || null };
  const day = nx.program.some(d => d.id === nx.day) ? nx.day : nx.program[0].id;
  return { ...state, progId: tid, progName: nx.name || '', programs, program: nx.program, cycle: nx.cycle, maxCycle: nx.maxCycle, week: nx.week, day, plan: nx.plan || {}, per: nx.per || null, mkActive: null };
}
/* Любую программу можно редактировать: активную (st.program) или сохранённую/шаблонную (st.programs[id]) */
function progOf(state, id) {
  const cur = state.progId || 'main';
  if (id === cur) return state.program;
  const sv = state.programs && state.programs[id];
  if (sv && sv.program) return sv.program;
  const t = PROG_TPL.find(x => x.id === id);
  if (t) return buildTplProgram(t);
  if (id === 'main') return defaultState().program;
  return state.program;
}
function editProgState(state, id, fn) {
  const cur = state.progId || 'main';
  if (id === cur) {
    const program = fn(state.program);
    if (!program || !program.length) return state;
    const day = program.some(d => d.id === state.day) ? state.day : program[0].id;
    return { ...state, program, day };
  }
  const programs = { ...(state.programs || {}) };
  const sv = programs[id];
  const base = sv || (() => { const pr = progOf(state, id); return { program: pr, cycle: 1, maxCycle: 1, week: 1, day: pr[0].id, plan: {}, per: null }; })();
  const program = fn(base.program);
  if (!program || !program.length) return state;
  registerLib([...program]);
  programs[id] = { ...base, program, day: program.some(d => d.id === base.day) ? base.day : program[0].id };
  return { ...state, programs };
}
/* Шаблон из каталога изменён пользователем? (сравнение по составу упражнений) */
function tplEdited(state, id) {
  const t = PROG_TPL.find(x => x.id === id);
  if (!t) return false;
  const cur = state.progId || 'main';
  if (id !== cur && !(state.programs && state.programs[id])) return false;
  const sig = pr => pr.map(d => d.name + ':' + d.exercises.map(e => e.id + '=' + e.name).join(',')).join('|');
  return sig(progOf(state, id)) !== sig(buildTplProgram(t));
}
/* Разбор собственной программы: из неё собираются «Преимущества» и «Минусы», поэтому они меняются вместе с программой */
const MAJOR_M = ['chest', 'lats', 'upback', 'fdelt', 'sdelt', 'biceps', 'triceps', 'quads', 'hams'];
const MINOR_M = ['rdelt', 'glutes', 'calves', 'abs', 'lback'];
const LEG_M = ['quads', 'hams', 'glutes', 'calves', 'add', 'abd'];
/* Базовые жимы и тяги: многосуставные на грудь или плечи с трицепсом и на спину с бицепсом. Махи, разгибания, сгибания и сведения сюда не входят */
const isPressW = w => (w.chest >= 50 || w.fdelt >= 60) && w.triceps >= 30;
const isRowW = w => (w.lats >= 60 || w.upback >= 60) && w.biceps >= 30;
