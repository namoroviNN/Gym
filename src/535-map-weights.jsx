/* ---------- Доли для карты нагрузки: отделы груди и предплечья ----------
   Мышцы, которых нет в библиотеке (трапеция, косые, внутренняя часть и бок бедра), тоже делятся здесь.
   Здесь только то, что нужно карте: подбор замен, разбор программы и баланс считаются по exWeights, как раньше.
   Отделы груди — оценка акцента по наклону, а не измерение: изолировать отдел нельзя. */
const mapText = name => { const n = String(name || '').trim().toLowerCase(), l = libByName(n); return (n + (l ? ' | ' + l.name.toLowerCase() : '')).replace(/ё/g, 'е'); };
const CHEST_SPLIT = [
  [/обратн[а-я]* наклон|отрицательн|головой вниз|брусья|брусьях|decline|negativ|\bdips?\b/, [40, 70, 100]],
  [/наклон|под углом|incline|schr[aä]g|landmine|лендмайн|low-to-high|снизу вверх/, [100, 60, 30]],
  [/бабочк|сведен|разводк|разведен|кроссовер|дек\b|fly|crossover|butterfly/, [60, 100, 70]],
];
const chestSplit = t => (CHEST_SPLIT.find(([re]) => re.test(t)) || [0, [60, 100, 80]])[1];
const foreShare = t => {
  if (/обратн[а-я]* (сгибан|хват)[а-я ]*|reverse curl/.test(t) && /сгибан|curl/.test(t) && !/ног|leg/.test(t)) return 70;
  if (/молот|hammer/.test(t)) return 60;
  if (/к лицу|face ?pull|pull-through|straight-arm|прям[а-я]* рук|pull-apart|к подбородку/.test(t)) return 0;
  if (/станов|румын|deadlift|rack pull|шраг|shrug|kreuzheben/.test(t)) return 40;
  if (/тяг|подтяг|гребл|\brows?\b|pull-?ups?|chin-?up|pulldown|rudern|klimmz|latz/.test(t)) return 30;
  return 0;
};
/* Трапеция, косые, внутренняя часть и бок бедра: в библиотеке они записаны в соседние мышцы, для карты делим.
   t — название в нижнем регистре, w — доли из библиотеки. Доли помогающих мышц — оценка, а не измерение. */
const bodyParts = (t, w) => {
  const o = { ...w }, has = re => re.test(t);
  if (has(/(сведен|приведен)[а-я]* (ног|бед)|adduct|adduktor/)) return { add: 100 };
  if (has(/(отведен|разведен)[а-я]* (ног|бед)(?!.*назад)|abduct|abduktion|abduktor/)) return { abd: 100, glutes: 40 };
  if (has(/kelso|келсо/)) return { ...o, traps: 100, upback: 60 };
  if (has(/шраг|shrug|schulterheben/)) return { ...o, traps: 100, upback: 30 };
  if (has(/фермер|farmer/)) return { ...o, traps: 100, upback: 40, obl: 50, abs: 30 };
  if (has(/косы[ех]|oblique|боков[а-я]* (планк|наклон|скручив)|наклон[а-я]* в сторон|side (plank|bend|crunch)|seitst[uü]tz|русск[а-я]* (скручив|поворот|твист)|russian twist|дровосек|wood ?chop|pallof|паллоф/)) return { obl: 100, abs: 50, ...(w.glutes ? { glutes: w.glutes } : {}) };
  if (w.abs >= 100) o.obl = has(/велосипед|bicycle/) ? 60 : 30;
  if (has(/к подбородку|upright row/)) { o.traps = 60; delete o.upback; }
  else if (has(/y-raise/)) o.traps = 50;
  else if (has(/станов|deadlift|kreuzheben|rack pull/) && !has(/румын|romanian|rum[aä]nisch|мертв/)) o.traps = 50;
  else if (w.upback >= 70 && w.biceps >= 30) o.traps = 50;
  else if (w.rdelt >= 100 && w.upback) o.traps = 30;
  if (has(/сумо|sumo/)) o.add = 50;
  else if (w.quads >= 80 && w.glutes >= 40) o.add = 30;
  if (has(/выпад|болгар|зашагив|на одной ноге|lunge|split squat|step-?up|single-leg (romanian|hip|leg press)/) && w.glutes) o.abd = 30;
  return o;
};
const mapWeights = (id, name) => {
  const t = mapText(name), f = foreShare(t), w = exWeights(id, name);
  const o = bodyParts(t, w || {});
  if (f && !o.fore) o.fore = f; /* у упражнений с хватом доля уже записана в библиотеке */
  if (o.chest) { const s = chestSplit(t); CHEST_PARTS.forEach((k, i) => { o[k] = Math.round(o.chest * s[i] / 100); }); }
  return Object.keys(o).length ? o : null;
};

