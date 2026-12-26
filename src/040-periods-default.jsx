/* Периодизация: диапазоны повторов по неделям цикла. Хранится у каждой программы (st.per), PER выставляется в App при каждом рендере */
const PER_MAXW = 8;
const PER_TYPES = ['light', 'medium', 'hard', 'deload'];
const PER_PRESETS = [
  { id: 'wave', name: 'Classic wave', w: [[10, 12, 'light'], [7, 9, 'medium'], [4, 6, 'hard']], about: 'Light, medium and hard weeks: volume first, then strength.' },
  { id: 'wave4', name: 'Wave + deload', w: [[10, 12, 'light'], [7, 9, 'medium'], [4, 6, 'hard'], [10, 12, 'deload']], about: 'The classic wave plus a lighter fourth week to recover before the next cycle.' },
  { id: 'hyper', name: 'Hypertrophy wave', w: [[12, 15, 'light'], [10, 12, 'medium'], [8, 10, 'hard']], about: 'Higher reps every week: more volume for muscle growth, easier on the joints.' },
  { id: 'strength', name: 'Strength wave', w: [[6, 8, 'light'], [5, 6, 'medium'], [3, 5, 'hard']], about: 'Low reps and heavy weights: for strength in the main lifts.' },
  { id: 'flat', name: 'No wave', w: [[8, 12, 'medium'], [8, 12, 'medium'], [8, 12, 'medium']], about: 'The same range every week: simple double progression, add weight when you hit the top.' },
];
const cloneW = w => w.map(r => [r[0], r[1], r[2]]);
function normPer(p) {
  const base = PER_PRESETS[0];
  if (!p || typeof p !== 'object') return { preset: 'wave', w: cloneW(base.w) };
  const pr = PER_PRESETS.find(x => x.id === p.preset);
  if (pr) return { preset: pr.id, w: cloneW(pr.w) };
  const src = Array.isArray(p.w) && p.w.length ? p.w.slice(0, PER_MAXW) : base.w;
  const w = src.map((r, i) => {
    const d = base.w[Math.min(i, 2)];
    r = Array.isArray(r) ? r : d;
    let lo = Math.round(+r[0]), hi = Math.round(+r[1]);
    if (!(lo >= 1)) lo = d[0]; if (!(hi >= 1)) hi = d[1];
    lo = Math.min(Math.max(lo, 1), 30); hi = Math.min(Math.max(hi, lo), 30);
    const t = PER_TYPES.includes(r[2]) ? r[2] : d[2];
    return [lo, hi, t];
  });
  return { preset: 'custom', w };
}
const PER = normPer(null);
const WEEK_TYPE_NAME = { light: 'Light', medium: 'Medium', hard: 'Hard', deload: 'Deload' };
/* Единые названия типов недель: Лёгкая / Средняя / Тяжёлая / Разгрузочная */
const weekTypeName = t => t === 'deload' ? RQ('Разгрузочная', 'Deload') : i18t(WEEK_TYPE_NAME[t] || 'Medium');
const WEEK_TYPE_SHORT = { light: 'L', medium: 'M', hard: 'H', deload: 'D' };
const WEEK_TYPE_RANGE = { light: [10, 12], medium: [7, 9], hard: [4, 6], deload: [10, 12] };
const perFlat = () => PER.w.length > 1 && PER.w.every(r => r[0] === PER.w[0][0] && r[1] === PER.w[0][1] && r[2] !== 'deload');
const perName = p => p.preset === 'custom' ? i18t("Custom") : i18t((PER_PRESETS.find(x => x.id === p.preset) || PER_PRESETS[0]).name);
const WEEKS = [];
function applyPer(p) {
  const pp = normPer(p);
  PER.preset = pp.preset; PER.w = pp.w;
  WEEKS.length = 0;
  pp.w.forEach((r, i) => WEEKS.push({
    n: i + 1, type: r[2],
    get name() { return perFlat() ? PER.w[i][0] + '–' + PER.w[i][1] + ' ' + i18t("reps") : weekTypeName(PER.w[i][2]); },
    color: r[2] === 'light' || r[2] === 'deload' ? 'var(--accent-mid)' : 'var(--accent)',
    get lo() { return PER.w[i][0]; }, get hi() { return PER.w[i][1]; },
  }));
}
applyPer(null);
const NW = () => WEEKS.length;
const weekNums = () => WEEKS.map(x => x.n);
/* Оценка конструкции цикла: балл 1–10 и подсказки с объяснением, без запретов */
function perReview(p) {
  const w = normPer(p).w, H = [];
  let score = 10;
  const heavy = r => r[2] === 'hard' || (r[2] !== 'deload' && r[1] <= 6);
  let run = 0, maxRun = 0;
  w.forEach(r => { if (heavy(r)) { run++; maxRun = Math.max(maxRun, run); } else if (r[2] === 'deload' || r[2] === 'light') run = 0; else run = Math.max(0, run - 1); });
  const hasRelief = w.some(r => r[2] === 'deload' || r[2] === 'light');
  if (maxRun >= 3) { score -= 3 + (maxRun - 3) + (hasRelief ? 0 : 1); H.push({ lvl: 'warn', title: i18t("Heavy weeks in a row: {{n}}", { n: maxRun }), why: i18t("Heavy sets load the joints and nervous system. After the third heavy week in a row fatigue usually outpaces progress, and weights stall or drop."), alt: [i18t("Put a light or deload week after two heavy ones."), i18t("Or raise the reps in one of the weeks to 7–9.")] }); }
  else if (maxRun === 2) { score -= 1; H.push({ lvl: 'info', title: i18t("Two heavy weeks in a row"), why: i18t("Fine for most people if sleep and recovery are good. Watch the reps in reserve in the second week."), alt: [] }); }
  if (w.length >= 5 && !w.some(r => r[2] === 'deload')) { score -= 2; H.push({ lvl: 'warn', title: i18t("Long cycle without a deload"), why: i18t("After 4–6 weeks of hard training fatigue builds up. A lighter week lets you recover and come back stronger."), alt: [i18t("Make the last week a deload week.")] }); }
  if (w.some(r => r[2] !== 'deload' && r[1] <= 3)) { score -= 1; H.push({ lvl: 'info', title: i18t("Very low reps"), why: i18t("1–3 reps are for experienced strength athletes. Technique errors cost more with near-maximal weights."), alt: [i18t("For most goals 4–6 reps give almost the same strength with less risk.")] }); }
  if (w.some(r => r[0] >= 20)) { score -= 1; H.push({ lvl: 'info', title: i18t("Very high reps"), why: i18t("Above about 20 reps sets train endurance more than strength or size, and they take long."), alt: [i18t("Use 12–15 reps for a light week instead.")] }); }
  if (w.some(r => r[1] - r[0] >= 7)) { score -= 1; H.push({ lvl: 'info', title: i18t("Very wide rep range"), why: i18t("With a wide range it's unclear when to add weight, and weeks blur together."), alt: [i18t("Keep ranges 2–4 reps wide, for example 8–10.")] }); }
  if (w.some(r => r[0] === r[1] && r[2] !== 'deload')) H.push({ lvl: 'info', title: i18t("Fixed number of reps"), why: i18t("With one rep target you can only progress by adding weight, which gets hard quickly."), alt: [i18t("Give the week a range of 2–3 reps.")] });
  if (w[0] && w[0][2] === 'deload') { score -= 1; H.push({ lvl: 'info', title: i18t("Deload at the start of the cycle"), why: i18t("A deload helps after hard weeks; at the start you haven't built up fatigue yet."), alt: [i18t("Move the deload to the end of the cycle.")] }); }
  if (w.filter(r => r[2] === 'deload').length > Math.max(1, Math.floor(w.length / 3))) { score -= 2; H.push({ lvl: 'warn', title: i18t("Too many deload weeks"), why: i18t("Too much rest and the training stimulus gets too small to keep progressing."), alt: [i18t("One deload week per 3–6 weeks is usually enough.")] }); }
  if (w.some(r => (r[2] === 'hard' && r[0] >= 10) || (r[2] === 'light' && r[1] <= 6))) H.push({ lvl: 'info', title: i18t("Week type doesn't match its reps"), why: i18t("The type is only a label, the reps set the load. A «hard» week with 10+ reps or a «light» week with 6 or fewer is easy to misread later."), alt: [i18t("Change the type or the range so they match.")] });
  if (w.length === 1) H.push({ lvl: 'info', title: i18t("One-week cycle"), why: i18t("Every week is the same: simple, but there's no planned change of load."), alt: [i18t("Fine for beginners; add weeks later if progress slows.")] });
  if (w.length > 6) { score -= 1; H.push({ lvl: 'info', title: i18t("Very long cycle"), why: i18t("Weights from the previous cycle are compared less often, so progress feels slower."), alt: [i18t("4–6 weeks is a common cycle length.")] }); }
  if (!H.length) H.push({ lvl: 'ok', title: i18t("Well-built cycle"), why: hasRelief ? i18t("Load rises from week to week and there's room to recover. That's a solid structure for steady progress.") : i18t("A steady, simple structure. Progress comes from adding reps and weight within the range."), alt: [] });
  score = Math.max(1, Math.min(10, Math.round(score)));
  const verdict = score >= 9 ? i18t("Excellent") : score >= 7 ? i18t("Good") : score >= 5 ? i18t("Some risks") : i18t("Risky");
  return { score, verdict, hints: H };
}
/* Заметки вне зала: восстановление и быт. Домашние упражнения — в «Домашнем минимуме», поэтому «Турник/Брусья» скрыт (старые заметки с ним сохраняются) */
const TAGS = [
  { id: 'sauna', get name() { return i18t("Sauna/Steam bath"); }, icon: 'flame', color: ACCENT, get ph() { return i18t("20 min, 3 rounds"); } },
  { id: 'sleep', get name() { return i18t("Sleep"); }, icon: 'moon', color: ACCENT, get ph() { return i18t("7 h 30 min"); } },
  { id: 'feel', get name() { return i18t("Well-being"); }, icon: 'heart', color: ACCENT, get ph() { return i18t("Rating 1–10"); } },
  { id: 'walk', get name() { return RQ('Прогулка', 'Walk'); }, icon: 'footprints', color: ACCENT, get ph() { return RQ('8000 шагов', '8000 steps'); } },
  { id: 'massage', get name() { return RQ('Массаж', 'Massage'); }, icon: 'hand', color: ACCENT, get ph() { return RQ('30 мин, спина', '30 min, back'); } },
  { id: 'pain', get name() { return RQ('Боль/дискомфорт', 'Pain/discomfort'); }, icon: 'warn', color: ACCENT, get ph() { return RQ('Плечо, 3 из 10', 'Shoulder, 3 of 10'); } },
  { id: 'cardio', hidden: true, get name() { return i18t("Cardio"); }, icon: 'activity', color: ACCENT, get ph() { return i18t("30 min, 5 km"); } },
  { id: 'bar', hidden: true, get name() { return i18t("Pull-up bar/Dips"); }, icon: 'bar', color: ACCENT, get ph() { return i18t("4×8 pull-ups"); } },
];
const ex = (id, name, step) => ({ id, name, step, note: '' });

/* ---------- Суперсеты: подряд идущие упражнения дня с общим ключом ss (2–3 штуки), подходы чередуются ---------- */
const SS_MAX = 3;
const stripSs = x => { const { ss, ...r } = x; return r; };
