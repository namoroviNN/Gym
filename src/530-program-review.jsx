function analyzeMain(pr, state, mx, exp) {
  const days = pr.length;
  const total = pr.reduce((t, d) => t + d.exercises.length, 0);
  const freq = {}, unmapped = [];
  let push = 0, pull = 0, legs = 0, calves = 0;
  pr.forEach(d => {
    const seen = new Set();
    d.exercises.forEach(e => {
      const w = exWeights(e.id, e.name);
      if (!w) { unmapped.push(e.name); return; }
      Object.keys(w).forEach(m => { if (w[m] >= 60) seen.add(m); });
      const top = Object.keys(w).sort((x, y) => w[y] - w[x])[0];
      if (isPressW(w)) push++; else if (isRowW(w)) pull++; else if (LEG_M.includes(top)) { legs++; if (top === 'calves') calves++; }
    });
    seen.forEach(m => { freq[m] = (freq[m] || 0) + 1; });
  });
  const lim = (arr, n) => arr.length > n ? arr.slice(0, n).join(', ') + '…' : arr.join(', ');
  const nm = ms => lim(ms.map(m => MUSCLES[m]), 4);
  const mins = estMins(pr);
  const maxEx = Math.max(0, ...pr.map(d => d.exercises.length));
  const missing = [...MAJOR_M, ...MINOR_M].filter(m => !freq[m]);
  const missMajor = MAJOR_M.filter(m => !freq[m]);
  const once = MAJOR_M.filter(m => freq[m] === 1);
  const twice = MAJOR_M.filter(m => freq[m] >= 2);
  const emptyDay = pr.find(d => !d.exercises.length);
  const noted = pr.reduce((t, d) => t + d.exercises.filter(e => e.note && String(e.note).trim()).length, 0);
  const done = countWorkouts({ program: pr, maxCycle: mx, logs: state.logs || {} });
  const pros = [], cons = [];
  if (total >= 4 && missMajor.length === 0) pros.push(i18t("Every major muscle group gets direct work"));
  if (days >= 3 && twice.length >= 3) pros.push(i18t("Good frequency: {{list}} train on two or more days a week", { list: nm(twice) }));
  if (push >= 2 && pull >= 2 && Math.max(push, pull) <= Math.min(push, pull) * 1.5) pros.push(tpl(RQ('Базовые жимы и тяги сбалансированы: жимов {a}, тяг {b}', 'Compound presses and pulls are balanced: {a} and {b}'), { a: push, b: pull }));
  if (legs >= 3) pros.push(i18t("Legs get solid work: {{e}}", { e: i18p("plural.exercises", legs) }) + (calves > 0 ? tpl(RQ(', из них на икры: {n}', ', {n} of them for calves'), { n: calves }) : ''));
  const extra = EXTRA_M.filter(m => freq[m]);
  if (extra.length) pros.push(tpl(RQ('Есть отдельная работа и на мелкие мышцы: {m}', 'Smaller muscles get direct work too: {m}'), { m: musAll(extra, 4) }));
  if (days > 0 && days <= 3) pros.push(i18t("Few training days a week ({{n}}): easy to fit in and to recover from", { n: days }));
  else if (days > 0 && total / days <= 4.5 && mins <= 60) pros.push(i18t("Short sessions: about {{m}} min", { m: mins }));
  if (done > 0) pros.push(i18t("Your history is kept here: {{w}}", { w: i18p("plural.workouts", done) }));
  if (noted > 0) pros.push(i18t("Machine setup notes are saved for: {{e}}", { e: i18p("plural.exercises", noted) }));
  if (!exp) pros.push(i18t("You choose every exercise, so it fits your equipment and preferences"));
  pros.push(i18t("Days, exercises and steps can be edited at any time"));
  if (emptyDay) cons.push(i18t("Day “{{d}}” has no exercises", { d: emptyDay.name }));
  if (missing.length) cons.push(i18t("No direct work for: {{list}}", { list: nm(missing) }));
  if (days >= 3 && once.length >= 2) cons.push(i18t("{{list}} train only once a week", { list: nm(once) }));
  if (total >= 6 && legs / total < 0.25) cons.push(i18t("Legs are under-represented: {{n}} of {{t}} exercises", { n: legs, t: total }));
  if (push - pull >= 2 && push > pull * 1.5) cons.push(tpl(RQ('Базовых жимов больше, чем тяг ({a} и {b}): добавьте тягу, чтобы уравновесить плечи', 'More compound presses than pulls ({a} and {b}): add a row or pulldown to balance the shoulders'), { a: push, b: pull }));
  else if (pull - push >= 2 && pull > push * 1.5) cons.push(tpl(RQ('Базовых тяг больше, чем жимов ({b} и {a}): добавьте жим, чтобы уравновесить плечи', 'More compound pulls than presses ({b} and {a}): add a press to balance the shoulders'), { a: push, b: pull }));
  if (maxEx >= 7) cons.push(i18t("The longest day has {{n}} exercises, about {{m}} min", { n: maxEx, m: round5(Math.max(...pr.map(dayMins))) }));
  if (days > 0 && days <= 2) cons.push(i18t("Few training days ({{n}}): weekly volume stays small", { n: days }));
  if (days >= 6) cons.push(i18t("Many training days ({{n}}) leave little time to recover", { n: days }));
  if (unmapped.length) cons.push(i18t("Not linked to muscles: {{list}}. The load map skips them.", { list: lim(unmapped, 3) }));
  if (!exp) cons.push(i18t("The split is yours alone and nobody checks it, so review it every few cycles"));
  const dn = lim(pr.map(d => d.name), 6);
  /* сравниваем сами упражнения, а не их id: после замены в редакторе id другой, а программа та же */
  const sig = q => q.map(d => d.exercises.map(e => { const l = libFor(e); return l ? l.id : e.name; }).join(',')).join('|');
  const pure = exp && sig(pr) === sig(defaultState().program);
  const prosAll = pros.slice(), consAll = cons.slice(); /* для сравнения «до и после»: без авторского текста */
  if (pure) {
    // Авторская программа без правок: вместо автоматических «пробелов» — пояснение автора, почему так задумано
    pros.unshift(i18t("Back and biceps also get pull-ups at home on a doorway bar, which the author considers the best back exercise"));
    cons.length = 0;
    cons.push(RQ('Рассчитана на подтягивания дома: без них нагрузки на спину будет мало', 'Built around pull-ups at home: without them the back gets too little work'));
    cons.push(RQ('На грудь только одно упражнение, жим в тренажёре «Брусья»: в нём же работают передние дельты', 'The chest gets a single exercise, the dip machine press, which also covers the front delts'));
    cons.push(RQ('Пресс отдельно не тренируется специально: он работает в приседе и тягах', 'Abs get no separate exercise on purpose: they work in squats and pulls'));
    cons.push(RQ('Упражнений намеренно минимум: хотите больше на грудь или пресс — добавьте по одному в день', 'Minimum exercises by design: if you want more chest or ab work, add one exercise to a day'));
  }
  return {
    prosAll, consAll, pros: pros.slice(0, 4), cons: cons.slice(0, 4),
    about: exp ? i18t("The author's {{n}}-day split with wave periodization: {{days}}. {{e}} in total, about {{m}} min per workout.", { n: days, days: dn, e: i18p("plural.exercises", total), m: mins }) + ' ' + (pure ? RQ('Спина, грудь, ноги и плечи распределены по трём дням, руки прорабатываются отдельно: трицепс — разгибаниями на блоке из-за головы, бицепс и предплечья — молотковыми сгибаниями.', 'Back, chest, legs and shoulders are spread over three days, and the arms get their own work: overhead cable extensions for the triceps, hammer curls for the biceps and forearms.') + ' ' : '') + i18t("The author considers pull-ups the best back exercise and does them at home on a doorway pull-up bar. He strongly recommends it to everyone.") : i18t("Your own {{n}}-day split: {{days}}. {{e}} in total, about {{m}} min per workout.", { n: days, days: dn, e: i18p("plural.exercises", total), m: mins }),
    tag: exp ? i18t("{{n}}-day split with wave periodization, {{e}}", { n: days, e: i18p("plural.exercises", total) }) : i18t("Your own {{n}}-day split, {{e}}", { n: days, e: i18p("plural.exercises", total) }),
    lvl: days >= 6 ? [1, 2] : (days <= 3 && total <= 12) ? [0, 1] : [1, 1],
    rec: days >= 6 ? [1, 2] : days >= 5 || maxEx >= 8 ? [1, 2] : days <= 3 ? [0, 1] : [1, 1],
  };
}
/* Единое описание программы для каталога, карточки и сравнения (тексты уже на языке интерфейса) */
function progInfo(id, state) {
  if (id === 'main') {
    const isAct = (state.progId || 'main') === 'main';
    const sv = state.programs && state.programs.main;
    const pr = isAct ? state.program : ((sv && sv.program) || defaultState().program);
    const mx = isAct ? (state.maxCycle || 1) : ((sv && sv.maxCycle) || 1);
    const a = analyzeMain(pr, state, mx, true);
    return { id, main: true, name: i18t("From the author (for the lazy)"), tag: a.tag, about: a.about, days: String(pr.length), mins: estMins(pr), lvl: a.lvl, goals: ['mass', 'strength'], focus: ['hypertrophy', 'strength'], rec: a.rec,
      pros: a.pros, cons: a.cons, split: pr.map(d => ({ name: d.name, ex: d.exercises.map(e => e.name) })), approx: true };
  }
  if (String(id).indexOf('my-') === 0) {
    const act = state.progId === id;
    const sv = state.programs && state.programs[id];
    const pr = act ? state.program : (sv && sv.program);
    if (pr) {
      const mx = act ? (state.maxCycle || 1) : ((sv && sv.maxCycle) || 1);
      const a = analyzeMain(pr, state, mx);
      return { id, main: false, custom: true, name: (act ? state.progName : (sv && sv.name)) || i18t("My program"), tag: a.tag, about: a.about, days: String(pr.length), mins: estMins(pr), lvl: a.lvl, goals: ['mass', 'strength'], focus: ['hypertrophy', 'strength'], rec: a.rec,
        pros: a.pros, cons: a.cons, split: pr.map(d => ({ name: d.name, ex: d.exercises.map(e => e.name) })), approx: true };
    }
    return progInfo('main', state);
  }
  const t = PROG_TPL.find(x => x.id === id);
  if (!t) return progInfo('main', state);
  const edited = tplEdited(state, id), epr = edited ? progOf(state, id) : null;
  if (edited) return { id, main: false, edited: true, name: i18t(t.name), tag: i18t(t.tag), about: i18t(t.about), days: String(epr.length), mins: estMins(epr), lvl: t.lvl, goals: t.goals, focus: t.focus, rec: t.rec,
    pros: t.pros.map(p => i18t(p)), cons: t.cons.map(p => i18t(p)), split: epr.map(d => ({ name: d.name, ex: d.exercises.map(e => e.name) })), approx: false };
  return { id, main: false, name: i18t(t.name), tag: i18t(t.tag), about: i18t(t.about), days: t.days, mins: estMins(buildTplProgram(t)), lvl: t.lvl, goals: t.goals, focus: t.focus, rec: t.rec,
    pros: t.pros.map(p => i18t(p)), cons: t.cons.map(p => i18t(p)), split: t.split.map(d => ({ name: i18t(d.name), ex: d.ex.map(x => i18t(x[0])) })), approx: false };
}

