/* ---------- Отчёт для AI-тренера ---------- */
/* Текст отчёта */
function buildAiReport({ T, avgRest, avgRir, best, cur, cycC, exMap, exName, fair, hasPrev, noteRange, notesScope, periodLabelOf, prev, scope, st, ton, tonnage, work }) {
    const wk = WEEKS[st.week - 1];
    const L = [];
    const nDays = (st.program || []).filter(d => d.exercises.length).length;
    L.push(RQ('# Отчёт для AI-тренера (GymOtrYAd)', '# AI coach report (GymOtrYAd)'));
    L.push(RQ('Период анализа: ', 'Period: ') + periodLabelOf(repDate));
    L.push(RQ('Сейчас: цикл ' + st.cycle + ', неделя ' + st.week + ' (' + wk.name + ', цель ' + wk.lo + '–' + wk.hi + ' повт.)', 'Now: cycle ' + st.cycle + ', week ' + st.week + ' (' + wk.name + ', target ' + wk.lo + '–' + wk.hi + ' reps)'));
    const wl = (ru) => WEEKS.map(x => (ru ? 'неделя ' : 'week ') + x.n + ' — ' + (ru ? { light: 'лёгкая', medium: 'средняя', hard: 'тяжёлая', deload: 'разгрузочная' } : { light: 'light', medium: 'medium', hard: 'hard', deload: 'deload' })[x.type] + ' ' + x.lo + '–' + x.hi).join(', ');
    L.push(RQ('Схема: цикл из ' + NW() + ' нед. (' + wl(true) + ' повт.). Сплит из ' + nDays + ' тренировок. RIR = повторения в запасе. e1RM по формуле Эпли: вес × (1 + повт. / 30).',
      'Scheme: ' + NW() + '-week cycle (' + wl(false) + ' reps). Split of ' + nDays + ' workouts. RIR = reps in reserve. e1RM by the Epley formula: weight × (1 + reps / 30).'));
    L.push('');
    L.push(RQ('## Сводка за период', '## Period summary'));
    const wuN = scope.length - work.length;
    L.push(RQ('- Выполнено подходов: ' + work.length + ' рабочих' + (wuN ? ' и ' + wuN + ' разминочных (в тоннаж, e1RM и прогрессию разминка не входит)' : ''), '- Sets done: ' + work.length + ' working' + (wuN ? ' and ' + wuN + ' warm-up (warm-ups are not counted in volume, e1RM or progression)' : '')));
    L.push(RQ('- Тоннаж: ', '- Volume: ') + fmtKg(tonnage) + ' ' + wLab());
    L.push(RQ('- Лучший e1RM: ', '- Best e1RM: ') + (best ? fE(best) + ' ' + wLab() : '—'));
    L.push(RQ('- Средний RIR: ', '- Average RIR: ') + (avgRir != null ? csvDec(avgRir.toFixed(1)) : '—'));
    L.push(RQ('- Средний отдых между подходами: ', '- Average rest between sets: ') + (avgRest != null ? fmtTime(avgRest) : '—'));
    L.push('');
    L.push(RQ('## Тренировки', '## Workouts'));
    if (!scope.length) L.push(RQ('Выполненных подходов за период нет.', 'No completed sets in this period.'));
    const byDate = {};
    const ND = '~';
    scope.forEach(s => { const k = (s.d || ND) + '|' + s.c + '|' + s.w; ((byDate[k] = byDate[k] || {})[s.id] = (byDate[k][s.id] || [])).push(s); });
    Object.keys(byDate).sort().forEach(k => {
      const [d, c, w] = k.split('|');
      L.push('### ' + (d === ND ? RQ('без даты', 'no date') : repDate(d)) + RQ(', цикл ' + c + ', неделя ' + w, ', cycle ' + c + ', week ' + w) + ' (' + i18t(WEEKS[w - 1].name) + ')');
      Object.keys(byDate[k]).forEach(id => {
        const a = byDate[k][id];
        L.push('- ' + exName(id) + (exMap[baseId(id)] ? ' [' + exMap[baseId(id)].day + (exMap[baseId(id)].note ? RQ('; настройка: ', '; setup: ') + exMap[baseId(id)].note : '') + (exMap[baseId(id)].ss ? RQ('; суперсет с ', '; superset with ') + exMap[baseId(id)].ss : '') + ']' : '') + ': ' + a.map(s => (s.wu ? 'W: ' : '') + fW(s.wt) + ' ' + wLab() + ' × ' + s.r + ' (' + (s.wu ? RQ('разминка', 'warm-up') : (typeof s.rir === 'number' ? 'RIR ' + s.rir : RQ('RIR не указан', 'no RIR'))) + (s.wd > 0 ? RQ(', время подхода ', ', set time ') + fmtTime(s.wd) : '') + (s.rest > 0 ? RQ(', отдых перед подходом ', ', rest before set ') + fmtTime(s.rest) : '') + (s.tr > 0 ? RQ(', переход в суперсете ', ', superset transition ') + fmtTime(s.tr) : '') + ')').join('; ') + RQ('. Тоннаж ', '. Volume ') + fmtKg(ton(a)) + ' ' + wLab() + RQ(', лучший e1RM ', ', best e1RM ') + (a.some(s => !s.wu) ? fE(Math.max(...a.filter(s => !s.wu).map(s => s.e1))) + ' ' + wLab() : '—'));
      });
    });
    L.push('');
    L.push(RQ('## Динамика циклов', '## Cycle trends'));
    /* незаконченный цикл сравниваем только по тем тренировкам, что были в обоих, и прямо говорим об этом */
    const going = cycC === st.cycle && fair.weeks.some(x => x.done < x.days), cycL = (c, x, note) => L.push(RQ('Цикл ', 'Cycle ') + c + (note || '') + RQ(': общий тоннаж ', ': total volume ') + fmtKg(x.total) + ' ' + wLab() + RQ(' (по неделям: ', ' (by week: ') + x.wt.map(fmtKg).join(' / ') + ')');
    if (cycC !== st.cycle) L.push(tpl(RQ('Цикл {n} ещё не начат.', 'Cycle {n} has not started yet.'), { n: st.cycle }));
    cycL(cycC, cur, going ? RQ(' (ещё идёт)', ' (still in progress)') : '');
    if (hasPrev) {
      cycL(cycC - 1, prev);
      if (fair.was > 0) L.push(RQ('Изменение тоннажа за одни и те же тренировки обоих циклов: ', 'Volume change for the same workouts of both cycles: ') + fmtPct(pct(fair.now, fair.was)));
      else L.push(RQ('Одинаковых тренировок для сравнения пока нет.', 'No matching workouts to compare yet.'));
      fair.weeks.forEach((x, i) => { if (x.was > 0) L.push(tpl(RQ('- Неделя {n} к такой же неделе прошлого цикла: ', '- Week {n} vs the same week of the previous cycle: '), { n: i + 1 }) + fmtPct(pct(x.now, x.was)) + (x.n < x.days ? tpl(RQ(' (сравнили тренировок: {n} из {m})', ' (workouts compared: {n} of {m})'), { n: x.n, m: x.days }) : '')); });
      if (fair.e1.length) { L.push(RQ('Изменение лучшего e1RM в тех же тренировках:', 'Best e1RM change in the same workouts:')); fair.e1.forEach(x => L.push('- ' + exName(x.id) + ': ' + fE(x.was) + ' → ' + fE(x.now) + ' ' + wLab() + ' (' + fmtPct(x.p) + ')')); }
    } else L.push(RQ('Данных прошлого цикла для сравнения пока нет.', 'No previous cycle data to compare yet.'));
    L.push('');
    L.push(RQ('## Восстановление и разгрузка', '## Recovery and deload'));
    const dchk = deloadCheck(st, T);
    const LV = RQ({ ok: 'признаков перегрузки нет', watch: 'стоит присмотреться', suggest: 'стоит разгрузиться', high: 'нужна разгрузка' }, { ok: 'no signs of overload', watch: 'worth watching', suggest: 'a deload is advisable', high: 'deload needed' });
    L.push(RQ('Оценка: ', 'Assessment: ') + (dchk.level === 'ok' && !dchk.enough ? RQ('мало данных для оценки', 'not enough data') : LV[dchk.level]) + RQ('; недель подряд без разгрузки: ', '; weeks in a row without a deload: ') + dchk.streak + (dchk.lastAt ? RQ('; последняя разгрузка ', '; last deload ') + repDate(dchk.lastAt) : RQ('; разгрузок не было', '; no deloads yet')));
    if (dchk.current) L.push(RQ('Эта неделя разгрузочная (вес −15%, по 2 рабочих подхода).', 'This is a deload week (weights −15%, 2 working sets each).'));
    const SG = RQ({ e1: s => 'e1RM снизился в ' + s.n + ' из ' + s.m + ' упражнений (до −' + s.p + '%): ' + s.names, rir: s => 'запас повторений упал: RIR ' + s.a + ' против ' + s.b + ' раньше', miss: s => s.p + '% рабочих подходов не дотянули до нижней границы повторений', disc: s => 'дискомфорт в тренировочные дни за 2 недели: ' + s.n, well: s => 'самочувствие после тренировок в среднем ' + s.a + ' из 5', streak: s => 'недель подряд без разгрузки: ' + s.n },
      { e1: s => 'e1RM dropped in ' + s.n + ' of ' + s.m + ' exercises (down to −' + s.p + '%): ' + s.names, rir: s => 'reps in reserve fell: RIR ' + s.a + ' vs ' + s.b + ' before', miss: s => s.p + '% of working sets fell short of the rep range', disc: s => 'discomfort on training days in 2 weeks: ' + s.n, well: s => 'post-workout well-being averages ' + s.a + ' of 5', streak: s => 'weeks in a row without a deload: ' + s.n });
    dchk.signals.forEach(s => L.push('- ' + SG[s.id](s)));
    L.push('');
    L.push(RQ('## Цели по силовым', '## Strength goals'));
    const gl0 = (st.sGoals || []).filter(g => !g.done);
    if (!gl0.length) L.push(RQ('Активных целей нет.', 'No active goals.'));
    const GST = RQ({ ontrack: 'на курсе', close: 'почти успевает', behind: 'нужен темп выше', stalled: 'рост остановился', overdue: 'срок прошёл', pace: 'есть прогноз', nodata: 'мало данных для прогноза', done: 'достигнута' }, { ontrack: 'on track', close: 'almost on track', behind: 'needs a faster pace', stalled: 'progress stalled', overdue: 'past the deadline', pace: 'forecast available', nodata: 'not enough data for a forecast', done: 'reached' });
    gl0.forEach(g => { const c = goalCalc(st, g, T); L.push('- ' + g.name + ' (' + (g.kind === 'weight' ? RQ('рабочий вес', 'working weight') : 'e1RM') + '): ' + gW(g, c.cur) + ' → ' + fW(g.target) + ' ' + wLab() + ', ' + Math.round(c.progress * 100) + '%' + (g.due ? RQ(', срок ', ', due ') + repDate(g.due) : RQ(', без срока', ', no deadline')) + '; ' + GST[c.status] + (c.hasPace ? RQ(', темп +', ', pace +') + paceStr(c.slopeWk) + ' ' + wLab() + RQ('/нед.', '/wk') : '') + (c.forecast ? RQ(', прогноз ', ', forecast ') + repDate(c.forecast) : '') + (c.needWk != null ? RQ(', для срока нужно +', ', needed for the deadline +') + paceStr(c.needWk) + ' ' + wLab() + RQ('/нед.', '/wk') : '')); });
    const gd0 = (st.sGoals || []).filter(g => g.done);
    if (gd0.length) L.push(RQ('Достигнуто целей: ', 'Goals reached: ') + gd0.length + ' (' + gd0.slice(-3).map(g => g.name + ' ' + fW(g.target) + ' ' + wLab()).join('; ') + ')');
    L.push('');
    L.push(RQ('## Недельный разбор', '## Weekly review'));
    { const wk0 = mondayOf(T); [addDays(wk0, -7), wk0].forEach(m => { reviewLines(weekReview(st, m, T)).forEach(x => L.push(x)); L.push(''); }); }
    L.push(RQ('## Кардио и вес', '## Cardio and weight'));
    const cr = noteRange || [addDays(T, -29), T];
    const cl = (st.cardio || []).filter(x => x.date >= cr[0] && x.date <= cr[1]).sort((a, b) => a.date.localeCompare(b.date));
    if (!cl.length) L.push(RQ('Кардио за период нет.', 'No cardio in this period.'));
    cl.forEach(x => L.push('- ' + repDate(x.date) + ', ' + ctName(x.type) + ': ' + x.min + RQ(' мин', ' min') + (x.km > 0 ? ', ' + fDist(x.km) + ' ' + dLab() : '') + (x.hr > 0 ? RQ(', пульс ', ', HR ') + x.hr : '') + (x.kcal > 0 ? ', ' + (x.ko ? '' : '≈') + x.kcal + RQ(' ккал', ' kcal') : '') + (x.feel > 0 ? RQ(', ощущения ', ', feeling ') + x.feel + '/5' : '') + (x.note ? '. ' + x.note : '')));
    const bl = (st.body || []).filter(x => x.date >= cr[0] && x.date <= cr[1]);
    if (bl.length) L.push(RQ('Вес тела: ', 'Body weight: ') + bl.map(x => repDate(x.date) + ' ' + fW(x.kg) + ' ' + wLab()).join('; '));
    const gr = girthReport(st);
    if (gr.length) { L.push(RQ('Замеры тела (последние значения и изменение с первой записи):', 'Body measurements (latest values and change since the first entry):')); gr.forEach(x => L.push(x)); }
    if (st.cGoals && st.cGoals.target > 0) L.push(RQ('Целевой вес: ', 'Target weight: ') + fW(st.cGoals.target) + ' ' + wLab());
    if (st.cGoals && (st.cGoals.min > 0 || st.cGoals.sessions > 0)) L.push(RQ('Недельные цели по кардио: ', 'Weekly cardio goals: ') + [st.cGoals.min > 0 ? st.cGoals.min + RQ(' мин', ' min') : '', st.cGoals.sessions > 0 ? st.cGoals.sessions + RQ(' тренировок', ' sessions') : '', st.cGoals.kcal > 0 ? st.cGoals.kcal + RQ(' ккал', ' kcal') : ''].filter(Boolean).join(', '));
    L.push('');
    L.push(RQ('## Вне зала (восстановление и быт)', '## Off-gym (recovery and daily life)'));
    const hr = homeReport(st.home, cr[0], cr[1] > today() ? today() : cr[1]);
    if (hr.length) { L.push(RQ('Домашний минимум (текущая норма и сколько дней выполнено за период):', 'Home minimum (current target and days done in the period):')); hr.forEach(x => L.push(x)); }
    if (!notesScope.length) L.push(RQ('Заметок за период нет.', 'No notes in this period.'));
    notesScope.forEach(n => { const tg = TAGS.find(x => x.id === n.tag); L.push('- ' + repDate(n.date) + ', ' + (tg ? i18t(tg.name) : n.tag) + (n.amount ? ': ' + n.amount : '') + (n.text ? '. ' + n.text : '')); });
    L.push('');
    L.push(RQ('## Что хочу получить', '## What I want'));
    L.push(RQ('Разбери динамику, оцени прогрессию и усталость с учётом сна, сауны и домашнего турника, и предложи, как скорректировать нагрузку и веса на следующую неделю и цикл.', 'Analyse the trends, assess progression and fatigue taking sleep, sauna and home pull-ups into account, and suggest how to adjust the load and weights for the next week and cycle.'));
    return L.join('\n');
  }
