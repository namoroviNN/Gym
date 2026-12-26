/* ---------- Трапеция, косые, внутренняя часть и бок бедра ----------
   В исходных долях они записаны в соседние мышцы, здесь делим. Результат идёт в библиотеку, замены, разбор программы и на карту.
   Повторный проход по уже поделённым долям ничего не меняет.
   t — название в нижнем регистре, w — доли из библиотеки. Доли помогающих мышц — оценка, а не измерение. */
const bodyParts = (t, w) => {
  const o = { ...w }, has = re => re.test(t);
  if (has(/(сведен|приведен)[а-я]* (ног|бед)|adduct|adduktor/)) return { add: 100 };
  if (has(/(отведен|разведен)[а-я]* (ног|бед)(?!.*назад)|abduct|abduktion|abduktor/)) return { abd: 100, glutes: 40 };
  if (has(/kelso|келсо/)) return { ...o, traps: 100, upback: 60 };
  if (has(/шраг|shrug|schulterheben/)) return { ...o, traps: 100, upback: 30 };
  if (has(/фермер|farmer/)) return { ...o, traps: 100, upback: 40, obl: 50, abs: 30 };
  if (!(w.sdelt >= 100) && has(/косы[ех]|oblique|боков[а-я]* (планк|наклон|скручив)|наклон[а-я]* в сторон|side (plank|bend|crunch)|seitst[uü]tz|русск[а-я]* (скручив|поворот|твист)|russian twist|дровосек|wood ?chop|pallof|паллоф/)) return { obl: 100, abs: 50, ...(w.glutes ? { glutes: w.glutes } : {}) };
  if (w.abs >= 100) o.obl = has(/велосипед|bicycle/) ? 60 : 30;
  if (has(/к подбородку|upright row/)) { o.traps = 60; delete o.upback; }
  else if (has(/y-raise/)) o.traps = 50;
  else if (has(/станов|deadlift|kreuzheben|rack pull/) && !has(/румын|romanian|rum[aä]nisch|мертв|stiff|прямых ног/)) o.traps = 50;
  else if (w.upback >= 70 && w.biceps >= 30) o.traps = 50;
  else if (w.rdelt >= 100 && w.upback) o.traps = 30;
  if (has(/сумо|sumo/)) o.add = 50;
  else if (w.quads >= 80 && w.glutes >= 40) o.add = Math.max(o.add || 0, 30);
  if (has(/выпад|болгар|зашагив|на одной ноге|lunge|split squat|step-?up|single-leg (romanian|hip|glute|leg press)/) && w.glutes) o.abd = 30;
  return o;
};
/* Помогающая работа есть почти в каждом приседе и тяге, поэтому в подходах за неделю у этих мышц считаем только прямую */
const EXTRA_M = ['traps', 'obl', 'add', 'abd'];
