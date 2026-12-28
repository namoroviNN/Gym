function ssRunOf(exs, id) {
  const list = Array.isArray(exs) ? exs : [];
  const i = list.findIndex(x => x && x.id === id), g = i >= 0 ? list[i].ss : null;
  if (!g || typeof g !== 'string') return null;
  let a = i, b = i;
  while (a > 0 && list[a - 1] && list[a - 1].ss === g) a--;
  while (b < list.length - 1 && list[b + 1] && list[b + 1].ss === g) b++;
  return b > a ? list.slice(a, b + 1) : null;
}
function ssLinkNext(exs, id) {
  const list = Array.isArray(exs) ? exs : [], i = list.findIndex(x => x && x.id === id);
  if (i < 0 || i >= list.length - 1) return { exs: list, ok: false, why: 'none' };
  const nx = list[i + 1], r1 = ssRunOf(list, id) || [list[i]], r2 = ssRunOf(list, nx.id) || [nx];
  if (r1.some(x => x.id === nx.id)) return { exs: list, ok: false, why: 'linked' };
  if (r1.length + r2.length > SS_MAX) return { exs: list, ok: false, why: 'max' };
  const g = (typeof list[i].ss === 'string' && list[i].ss) || (typeof nx.ss === 'string' && nx.ss) || 'ss' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const ids = new Set([...r1, ...r2].map(x => x.id));
  return { exs: list.map(x => ids.has(x.id) ? { ...x, ss: g } : x), ok: true };
}
function ssUnlink(exs, id) {
  const list = Array.isArray(exs) ? exs : [], run = ssRunOf(list, id);
  const ids = new Set(run ? run.map(x => x.id) : [id]);
  return list.map(x => ids.has(x.id) && x.ss != null ? stripSs(x) : x);
}
/* следующая ячейка круга: подходы чередуются по номеру строки (Р1 первого, Р1 второго, Р2 первого …) */
function ssNextCell(run, id, i, setsOf) {
  const cells = [], maxN = Math.max(...run.map(x => setsOf(x).length));
  for (let j = 0; j < maxN; j++) run.forEach(x => { if (j < setsOf(x).length) cells.push({ id: x.id, i: j }); });
  const cur = cells.findIndex(c => c.id === id && c.i === i);
  for (let k = 1; k < cells.length; k++) {
    const c = cells[(cur + k) % cells.length];
    if (!setsOf(run.find(x => x.id === c.id))[c.i].done) return c;
  }
  return null;
}
const defaultState = () => ({
  program: [
    { id: 'd1', name: i18t("Workout 1"), exercises: [ex('e1', i18t("Bent-over row"), 2.5), ex('e13', i18t("Leg extension"), 2.5), ex('e11', i18t("Overhead cable triceps extension"), 1.5), ex('e2', i18t("Seated calf raise"), 2.5)] },
    { id: 'd2', name: i18t("Workout 2"), exercises: [ex('e4', i18t("Dip machine press"), 2.5), ex('e5', i18t("Reverse pec deck"), 1.5), ex('e14', i18t("Calf press on leg press"), 2.5), ex('e12', i18t("Hammer curl"), 1.5)] },
    { id: 'd3', name: i18t("Workout 3"), exercises: [ex('e8', i18t("Squat"), 2.5), ex('e9', i18t("Lateral raise machine"), 1.5), ex('e10', i18t("Romanian deadlift"), 2.5)] },
  ],
  cycle: 1, maxCycle: 1, week: 1, day: 'd1', logs: {}, notes: [], progId: 'main', progName: '', programs: {}, mode: 'strength', ui: normUi(null), sGoals: [], deloads: [], dlSkip: '', cardio: [], body: [], girth: [], cGoals: { min: 150, sessions: 3, kcal: 0, target: 0 }, v: 2,
});
/* Журнал программы: каждое изменение и каждое обновление приложения — точка возврата. Хранится отдельно от дневника, подходы не трогает */
const PH_KEY = 'diary-prog-hist', PH_MAX = 20;
const progSig = pr => JSON.stringify((pr || []).map(d => [d.id, d.name, d.exercises.map(e => [e.id, e.name, e.step])]));
const readPH = () => { try { const a = JSON.parse(localStorage.getItem(PH_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && x.at && Array.isArray(x.program) && x.program.length) : []; } catch (e) { return []; } };
