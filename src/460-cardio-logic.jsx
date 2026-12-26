function normCardio(a) {
  return (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object' && isoDate(x.date)).map(x => ({
    id: String(x.id || uid()).slice(0, 20), date: x.date, type: CT_IDS.includes(x.type) ? x.type : 'other',
    min: clampN(Math.round(num(x.min)), 0, 1440), km: clampN(num(x.km), 0, 1000), hr: clampN(Math.round(num(x.hr)), 0, 260),
    feel: [1, 2, 3, 4, 5].includes(Number(x.feel)) ? Number(x.feel) : 0, kcal: clampN(Math.round(num(x.kcal)), 0, 20000), ko: !!x.ko,
    note: String(x.note || '').slice(0, 200), kg: clampN(num(x.kg), 0, 400), t: isFinite(Number(x.t)) ? Number(x.t) : 0,
  })).filter(x => x.min > 0).slice(-2000);
}
function normBody(a) {
  const m = {};
  (Array.isArray(a) ? a : []).forEach(x => { if (x && typeof x === 'object' && isoDate(x.date)) { const kg = num(x.kg); if (kg >= 20 && kg <= 400) m[x.date] = kg; } });
  return Object.keys(m).sort().map(d => ({ date: d, kg: m[d] })).slice(-3650);
}
function normGoals(g) {
  const o = g && typeof g === 'object' ? g : {};
  const has = k => o[k] != null && o[k] !== '';
  const t = num(o.target);
  return { min: has('min') ? clampN(Math.round(num(o.min)), 0, 3000) : 150, sessions: has('sessions') ? clampN(Math.round(num(o.sessions)), 0, 14) : 3, kcal: has('kcal') ? clampN(Math.round(num(o.kcal)), 0, 20000) : 0, target: t >= 20 && t <= 400 ? t : 0 };
}
const weekStats = (state, mon) => {
  const end = addDays(mon, 6), r = { min: 0, n: 0, kcal: 0, km: 0 };
  (state.cardio || []).forEach(x => { if (x.date >= mon && x.date <= end) { r.min += x.min; r.n += 1; r.kcal += x.kcal; r.km += x.km; } });
  return r;
};
const goalHit = (g, w) => { const on = []; if (g.min > 0) on.push(w.min >= g.min); if (g.sessions > 0) on.push(w.n >= g.sessions); if (g.kcal > 0) on.push(w.kcal >= g.kcal); return on.length > 0 && on.every(Boolean); };
const cardioStreak = (state, mon) => {
  const g = state.cGoals || normGoals(null);
  let n = goalHit(g, weekStats(state, mon)) ? 1 : 0, m = addDays(mon, -7);
  for (let i = 0; i < 260; i++) { if (goalHit(g, weekStats(state, m))) { n += 1; m = addDays(m, -7); } else break; }
  return n;
};
function buildCardioCsv(state) {
  const esc = v => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[;,"\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const nf = n => n > 0 ? csvDec(Math.round(n * 100) / 100) : '';
  const rows = [];
  (state.cardio || []).forEach(x => rows.push({ d: x.date, t: x.t || 0, line: [x.date, esc(ctName(x.type)), x.min, nf(x.km), x.hr > 0 ? x.hr : '', x.kcal > 0 ? x.kcal : '', x.feel > 0 ? x.feel : '', nf(x.kg), esc(x.note)].join(csvSep()) }));
  (state.body || []).forEach(x => rows.push({ d: x.date, t: 0, line: [x.date, RQ('Взвешивание', 'Weigh-in'), '', '', '', '', '', nf(x.kg), ''].join(csvSep()) }));
  rows.sort((a, b) => a.d === b.d ? a.t - b.t : (a.d < b.d ? -1 : 1));
  const head = RQ(['Дата', 'Вид', 'Минуты', 'Дистанция, км', 'Пульс', 'Ккал', 'Ощущение (1-5)', 'Вес, кг', 'Заметка'], ['Date', 'Type', 'Minutes', 'Distance, km', 'Heart rate', 'kcal', 'Feeling (1-5)', 'Weight, kg', 'Note']).join(csvSep());
  return '﻿' + [head, ...rows.map(r => r.line)].join('\r\n') + '\r\n';
}


/* ---------- Оформление и расположение ---------- */
const TOKEN_ROWS = [
  ['--bg-app', i18k("App background")], ['--bg-card', i18k("Cards")], ['--bg-control', i18k("Fields and controls")], ['--bg-glass', i18k("Tab bar glass")],
  ['--text-primary', i18k("Text")], ['--text-secondary', i18k("Secondary text")], ['--text-muted', i18k("Muted text")],
  ['--border-subtle', i18k("Borders")], ['--border-accent', i18k("Accent border")],
  ['--accent', i18k("Accent")], ['--accent-soft', i18k("Accent tint")], ['--accent-mid', i18k("Second tone")], ['--accent-low', i18k("Low intensity")], ['--accent-peak', i18k("Peak intensity")], ['--on-accent', i18k("Text on accent")],
  ['--danger', i18k("Danger")], ['--danger-soft', i18k("Danger tint")], ['--glow-accent', i18k("Glow")],
  ['--sil-fill', i18k("Body map fill")], ['--sil-line', i18k("Body map outline")], ['--shadow', i18k("Shadow")],
];
const BASE_ROWS = [['bg', i18k("App background")], ['card', i18k("Cards")], ['control', i18k("Fields and controls")], ['text', i18k("Text")], ['accent', i18k("Accent")], ['accent2', i18k("Second tone")], ['danger', i18k("Danger")]];
const BASE_KEYS = BASE_ROWS.map(r => r[0]);
