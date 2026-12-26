/* ---------- Доли для карты нагрузки: отделы груди и предплечья ----------
   Здесь только то, что нужно карте: подбор замен, разбор программы и баланс считаются по exWeights.
   Отделы груди — оценка акцента по наклону, а не измерение: изолировать отдел нельзя. */
const CHEST_SPLIT = [
  [/ногами на|decline push|erh[oö]hten f[uü]|f[uü](ß|ss)en auf/, [100, 60, 30]], /* ноги выше рук: как жим под углом */
  [/обратн[а-я]* наклон|отрицательн|головой вниз|брусья|брусьях|decline|negativ|incline push|\bdips?\b/, [40, 70, 100]],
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
const mapWeights = (id, name) => {
  const t = mapText(name), f = foreShare(t), o = { ...exWeights(id, name) };
  if (f && !o.fore) o.fore = f; /* у упражнений с хватом доля уже записана в библиотеке */
  if (o.chest) { const s = chestSplit(t); CHEST_PARTS.forEach((k, i) => { o[k] = Math.round(o.chest * s[i] / 100); }); }
  return Object.keys(o).length ? o : null;
};

