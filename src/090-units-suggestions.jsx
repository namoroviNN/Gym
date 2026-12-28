/* Сохранённая запись → состояние; не читается — null */
function readState(raw) {
  try {
    const p = JSON.parse(raw);
    if (p && Array.isArray(p.program) && p.program.length && p.logs) return newCalves(markBorn(sane(renameOld(migrate({ ...defaultState(), ...p, v: p.v || 1 })))));
  } catch (e) { quiet(e); }
  return null;
}
function load() { try { return VAULT.open(defaultState); } catch (e) { quiet(e); return defaultState(); } }

const pad = n => String(n).padStart(2, '0');
const toStr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => toStr(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return toStr(new Date(y, m - 1, d + n)); };
const ruDate = s => s ? s.split('-').reverse().join('.') : '—';
/* Тексты экспорта и отчёта: русский при русском интерфейсе, иначе английский */
/* Короткие тексты прямо в коде: русский, английский; для других языков английский текст ищется в их словаре */
const RQ = (ru, en) => (CUR.res === 'ru' ? ru : (CUR.res !== 'en' && typeof en === 'string' && RES[CUR.res] && typeof RES[CUR.res][en] === 'string' ? RES[CUR.res][en] : en));
const _decMemo = {};
const decSep = () => { const l = LOC(); return _decMemo[l] || (_decMemo[l] = (1.5).toLocaleString(l).charAt(1) === ',' ? ',' : '.'); };
const csvSep = () => (decSep() === ',' ? ';' : ',');
const csvDec = t => String(t).replace('.', decSep());
const repDate = s => (CUR.res === 'ru' ? ruDate(s) : (s || '—'));
/* Дата везде одна: «26 дек.», а год добавляется, только если он не нынешний */
const fmtD = s => { if (!s) return '—'; try { const [y, m, d] = s.split('-').map(Number), o = { day: 'numeric', month: 'short' }; if (y !== new Date().getFullYear()) o.year = 'numeric'; return new Date(y, m - 1, d).toLocaleDateString(LOC(), o).replace(/\s*г\.$/, ''); } catch (e) { return s; } };
/* то же без года: для осей и календарей, где соседние даты и так понятны */
const fmtDM = s => new Date(s + 'T00:00').toLocaleDateString(LOC(), { day: 'numeric', month: 'short' });
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmtN = n => (Math.round(n * 100) / 100).toLocaleString(LOC());
/* Единицы: всё хранится в кг и мл, меняется только показ и ввод. UNIT.sys выставляется в App при каждом рендере. */
const UNIT = { sys: 'metric' };
const KG_LBS = 2.20462, ML_FLOZ = 29.5735;
const wUnit = () => UNIT.sys === 'imperial' ? 'lbs' : 'kg';
const wLab = () => UNIT.sys === 'imperial' ? 'lbs' : i18t("kg");
const vLab = () => UNIT.sys === 'imperial' ? 'fl oz' : i18t("ml");
const r3 = n => Math.round(n * 1000) / 1000;
/* kg -> строка для показа; в lbs округление до 0,5 */
function formatWeight(kg, unit) {
  const v = Number(kg);
  if (!isFinite(v)) return '—';
  return unit === 'lbs' ? fmtN(Math.round(v * KG_LBS * 2) / 2) : fmtN(v);
}
/* введённое значение в выбранной единице -> кг (число); в lbs округление до 0,5 lbs, 3 знака у кг для стабильного круга туда-обратно */
function parseWeightInput(value, unit) {
  const v = num(value);
  if (!(v > 0)) return 0;
  return unit === 'lbs' ? r3(Math.round(v * 2) / 2 / KG_LBS) : v;
}
const fW = kg => formatWeight(kg, wUnit());
/* рассчитанный вес (расч. максимум): десятых достаточно, «66,67» выглядит точнее, чем есть. Вписанный вес показывает fW, без округления */
const fE = kg => { const v = Number(kg); return !isFinite(v) ? '—' : wUnit() === 'lbs' ? formatWeight(v, 'lbs') : fmtN(Math.round(v * 10) / 10); };
const kgStr = kg => String(r3(kg)).replace('.', ',');
/* шаг для lbs: ближайшее кратное 2,5 lbs, не меньше 2,5 */
const lbsStep = stepKg => Math.max(2.5, Math.round(stepKg * KG_LBS / 2.5) * 2.5);
/* вес на шаг больше или меньше, как его записать; ниже нуля — пусто */
const stepW = (kg, dir, step) => {
  if (wUnit() === 'lbs') { const nl = Math.max(0, Math.round(kg * KG_LBS * 2) / 2 + dir * lbsStep(step)); return nl > 0 ? kgStr(nl / KG_LBS) : ''; }
  const v = Math.max(0, Math.round((kg + dir * step) * 100) / 100); return v > 0 ? String(v).replace('.', ',') : '';
};
const stepDisp = stepKg => wUnit() === 'lbs' ? fmtN(lbsStep(stepKg)) : fmtN(stepKg);
const stepAdj = (step, dir) => wUnit() === 'lbs'
  ? r3(Math.max(0.5, Math.round(step * KG_LBS * 2) / 2 + dir * 0.5) / KG_LBS)
  : (dir < 0 ? Math.max(0.25, Math.round((step - 0.25) * 100) / 100) : Math.round((step + 0.25) * 100) / 100);
const fmtKg = n => (wUnit() === 'lbs' ? Math.round(n * KG_LBS) : Math.round(n)).toLocaleString(LOC());
const uid = () => Math.random().toString(36).slice(2, 9);
const e1rm = (w, r) => w * (1 + r / 30);
const pct = (cur, prev) => prev > 0 ? ((cur - prev) / prev) * 100 : null;
const fmtPct = p => { if (p == null) return '—'; const v = Math.abs(p).toFixed(1); return (v === '0.0' ? '' : p > 0 ? '+' : '−') + csvDec(v) + '%'; };
const defaultSets = (id, o) => { const r = id && STX.m && STX.m[id], n = r && r.xset > 0 && o >= r.xset ? 5 : 4; /* пятый подход добавлен советом «Вес стоит на месте» */
  return [...[0, 1].map(() => ({ w: '', r: '', rir: null, done: false, d: null, wu: true })), ...Array.from({ length: n }, () => ({ w: '', r: '', rir: 2, done: false, d: null, wu: false }))]; };
const workBase = (sets, sug, lw) => { const f = sets.find(x => !x.wu && num(x.w) > 0); return f ? num(f.w) : (sug ? sug.next : (lw || 0)); };
/* Разминка: по умолчанию 50% × 10 и 75% × 5 от рабочего веса. Если в прошлый раз разминку меняли вручную, повторяем её:
   при том же рабочем весе — те же килограммы, при другом (прогрессия, разгрузка) — та же доля от нового веса */
const warmRec = (sets, sug, i, step, lw, pw) => {
  const b = workBase(sets, sug, lw), k = sets.slice(0, i).filter(x => x.wu).length, q = step > 0 ? step : 0.5;
  const p = pw && pw.b > 0 && pw.ws[k] && pw.ws[k].w > 0 ? pw.ws[k] : null;
  const v = b > 0 ? (p ? (Math.abs(b - pw.b) < 0.01 ? p.w : Math.max(q, Math.round(b * (p.w / pw.b) / q) * q)) : Math.round(b * (k === 0 ? 0.5 : 0.75) / q) * q) : 0;
  const pr = p && p.r > 0 ? p.r : (pw && pw.ws[k] && pw.ws[k].r > 0 ? pw.ws[k].r : 0);
  return { w: Math.round(v * 100) / 100, r: pr || (k === 0 ? 10 : 5) };
};
/* Последняя выполненная разминка упражнения до текущей недели: рабочий вес и разминочные подходы по порядку */
const _lwuMemo = new WeakMap();
const lastWarm = (logs, id, c, w) => {
  if (!logs || typeof logs !== 'object') return null;
  let m = _lwuMemo.get(logs); if (!m || m.dk !== DLX.set) { m = { dk: DLX.set, v: new Map() }; _lwuMemo.set(logs, m); }
  const key = id + '|' + c + '|' + w; if (m.v.has(key)) return m.v.get(key);
  const cur = +c * 10 + +w; let best = null;
  Object.keys(logs).forEach(k => {
    const p = k.split('|'); if (p[2] !== id) return;
    const sc = +p[0] * 10 + +p[1]; if (!(sc < cur) || (best && sc <= best.sc)) return;
    const e = logs[k]; if (!e || e.sub || e.light) return;
    if (DLX.set && DLX.set.has(p[0] + '|' + p[1])) return;
    const ss = Array.isArray(e.sets) ? e.sets : [], wu = ss.filter(x => x.wu), fw = ss.find(x => !x.wu && x.done && num(x.w) > 0);
    if (!fw || !wu.some(x => x.done && num(x.w) > 0)) return;
    best = { sc, b: num(fw.w), ws: wu.map(x => ({ w: x.done ? num(x.w) : 0, r: x.done ? num(x.r) : 0 })) };
  });
  const r = best ? { b: best.b, ws: best.ws } : null; m.v.set(key, r); return r;
};
/* Кэш по объекту logs: он меняется при любой записи, поэтому значения всегда свежие */
const _lwMemo = new WeakMap();
const lastWorkW = (logs, id) => { if (!logs || typeof logs !== 'object') return 0; let m = _lwMemo.get(logs); if (!m || m.dk !== DLX.set || m.ids !== DLX.ids) { m = { dk: DLX.set, ids: DLX.ids, v: new Map() }; _lwMemo.set(logs, m); } if (m.v.has(id)) return m.v.get(id); const r = lastWorkW0(logs, id); m.v.set(id, r); return r; };
const lastWorkW0 = (logs, id) => { let best = null; Object.keys(logs).forEach(k => { const p = k.split('|'); if (p[2] !== id) return; if (DLX.set && DLX.ids && DLX.set.has(p[0] + '|' + p[1]) && DLX.ids.has(id)) return; const ss = ((logs[k] && logs[k].sets) || []).filter(x => !x.wu && x.done && num(x.w) > 0); if (!ss.length) return; const sc = +p[0] * 10 + +p[1]; if (!best || sc > best.sc) best = { sc, w: num(ss[ss.length - 1].w) }; }); return best ? best.w : 0; };
const lk = (c, w, id) => c + '|' + w + '|' + id;
const getSets = (logs, c, w, id) => (logs[lk(c, w, id)] && logs[lk(c, w, id)].sets) || defaultSets(id, +c * 10 + +w);

function prevInfo(logs, c, w, id, dl) {
  for (let pc = c - 1; pc >= 1; pc--) {
    if (dl && dl.has(pc + '|' + w)) continue;
    const e = logs[lk(pc, w, id)];
    if (e && (e.sub || e.light)) continue;
    const done = ((e && e.sets) || []).filter(s => s.done && !s.wu && num(s.w) > 0 && num(s.r) > 0);
    if (done.length) return { cycle: pc, sets: done };
  }
  return null;
}
/* Последняя запись упражнения до этой недели, на какой бы неделе она ни была. Замена, облегчённая тренировка и разгрузка не считаются */
function lastInfo(logs, c, w, id, dl) {
  const cur = +c * 10 + +w; let best = null;
  Object.keys(logs).forEach(k => {
    const p = k.split('|'), sc = +p[0] * 10 + +p[1]; if (p[2] !== id || !(sc < cur) || (best && sc <= best.sc)) return;
    const e = logs[k], wk = WEEKS[+p[1] - 1]; if (!e || e.sub || e.light || (dl && dl.has(p[0] + '|' + p[1])) || (wk && wk.type === 'deload')) return;
    const sets = (e.sets || []).filter(s => s.done && !s.wu && num(s.w) > 0 && num(s.r) > 0);
    if (sets.length) best = { sc, cycle: +p[0], week: +p[1], sets };
  });
  return best;
}
/* Эту неделю цикла ещё не записывали (пропустили или дошли впервые): вес прошлой тренировки пересчитываем под повторы этой недели.
   Сила — расчётный максимум подходов с самым большим весом вместе с запасом; цель — середина диапазона с запасом 2, округление вниз до шага.
   Повторов стало меньше, а вес после округления не вырос — тренировка вышла бы легче прошлой. Тогда прибавляем шаг, если с ним выходит
   хотя бы нижняя граница и повтор в запасе; не выходит (шаг слишком крупный) — вес прежний, а повторов больше середины */
const EST_RIR = 2, EST_REPS = 15;
function estWeight(sets, lo, hi, step) {
  const base = Math.max(...sets.map(x => num(x.w))), top = sets.filter(x => num(x.w) === base), reps = Math.round((lo + hi) / 2), q = step > 0 ? step : 2.5;
  const max = top.reduce((t, x) => t + e1rm(base, Math.min(EST_REPS, num(x.r) + (typeof x.rir === 'number' ? x.rir : EST_RIR))), 0) / top.length;
  const v = max / (1 + Math.min(EST_REPS, reps + EST_RIR) / 30), down = Math.round(Math.floor(v / q + 1e-6) * q * 100) / 100;
  const next = v >= base ? Math.max(base, down) : down || base, can = kg => Math.floor((max / kg - 1) * 30 + 1e-6); /* can — сколько повторов по силам */
  if (next > base || reps >= Math.min(...top.map(x => num(x.r)))) return { base, reps, next, rir: EST_RIR };
  const more = Math.round((base + q) * 100) / 100, r = Math.min(reps, can(more) - 1);
  if (r >= lo) return { base, reps: r, next: more, rir: Math.min(EST_RIR, can(more) - r) };
  const same = Math.min(hi, Math.max(reps, can(base) - 1));
  return { base, reps: same, next: base, rir: Math.max(0, Math.min(EST_RIR, can(base) - same)) };
}
const roundStep = (v, k) => { const q = k > 0 ? k : 2.5; return Math.round(Math.round(v / q) * q * 100) / 100; };
/* Снизить вес до доли k с округлением до шага. Малый вес при крупном шаге округлился бы до нуля: тогда вес остаётся прежним */
const stepDown = (v, k, step) => roundStep(v * k, step) || v;
function suggestion(logs, c, w, exercise, dl) {
  let p = prevInfo(logs, c, w, exercise.id, dl);
  const wkc = WEEKS[w - 1], lo = wkc.lo, hi = wkc.hi, step = exercise.step;
  let peak = 0;
  let lastW = NW(); while (lastW > 1 && WEEKS[lastW - 1].type === 'deload') lastW--;
  if (w === 1 && c > 1 && !(dl && dl.has((c - 1) + '|' + lastW))) {
    /* замена и облегчённая тренировка — не пик, как и в prevInfo */
    const l3 = logs[lk(c - 1, lastW, exercise.id)] || {}, e3 = (l3.sub || l3.light ? [] : (l3.sets || [])).filter(x => x.done && !x.wu && num(x.w) > 0 && num(x.r) > 0);
    if (e3.length) peak = Math.max(...e3.map(x => num(x.w)));
  }
  if (!p && !peak) {
    p = lastInfo(logs, c, w, exercise.id, dl);
    if (!p) return null;
    const from = WEEKS[p.week - 1];
    /* диапазон той недели такой же — ниже сработает обычная прогрессия, иначе пересчёт */
    if (!from || from.lo !== lo || from.hi !== hi) {
      const x = estWeight(p.sets, lo, hi, step);
      return { cycle: p.cycle, week: p.week, sets: p.sets, hit: false, base: x.base, next: x.next, reps: x.reps, hi, kind: 'est', label: tpl(RQ('Вес под {a}–{b} повт.', 'Weight for {a}–{b} reps'), { a: lo, b: hi }), why: tpl(RQ('Записей за такую неделю ещё нет. Вес рассчитан по последней тренировке: столько, чтобы сделать {r} повт. и оставить запас {z}.', 'There is no record for this week of the cycle yet. The weight is worked out from your last workout: enough for {r} reps with {z} left in reserve.'), { r: x.reps, z: x.rir }) };
    }
  }
  if (!p) {
    const next = stepDown(peak, 0.925, step);
    return { cycle: c - 1, sets: [], hit: false, base: peak, next, reps: lo, hi, kind: 'start', label: i18t("Cycle start"), why: i18t("Cycle start: 5–10% below the week 3 peak ({{w}} {{u}}).", { w: fW(peak), u: wLab() }) };
  }
  const reps = p.sets.map(x => num(x.r));
  const base = Math.max(...p.sets.map(x => num(x.w)));
  const rirs = p.sets.map(x => typeof x.rir === 'number' ? x.rir : 2);
  const avgRir = rirs.reduce((t, x) => t + x, 0) / rirs.length;
  const allHi = reps.every(r => r >= hi), below = reps.some(r => r < lo);
  let kind, next = base, rp, label = '', why = '';
  if (avgRir <= 0 || below) {
    kind = 'hold'; label = i18t("Hold the weight"); rp = Math.min(hi, Math.max(lo, Math.min(...reps)));
    why = avgRir <= 0 ? i18t("Last time RIR was 0 (to failure): hold the weight, no increase.") : i18t("Reps dropped below {{lo}}: hold the weight.", { lo });
  } else if (allHi && rirs.every(r => r >= 1)) {
    kind = 'up'; next = base + step; rp = lo;
    why = i18t("All sets reached {{hi}} reps at RIR ≥ 1: +{{s}} {{u}}, reps from {{lo}}.", { hi, s: fW(step), u: wLab(), lo });
  } else if (allHi) {
    kind = 'hold'; label = i18t("Hold the weight"); rp = hi;
    why = i18t("Top of the range reached, but some sets were at RIR 0: hold the weight.");
  } else {
    kind = 'rep'; rp = Math.min(hi, Math.min(...reps) + 1);
    why = i18t("Top of the range ({{hi}}) not reached in every set: same weight, +1 rep.", { hi });
  }
  if (peak > 0) {
    const cap = stepDown(peak, 0.95, step);
    if (next > cap) { next = cap; kind = 'start'; label = i18t("Cycle start"); rp = lo; why = i18t("Cycle start: 5–10% below the week 3 peak ({{w}} {{u}}).", { w: fW(peak), u: wLab() }); }
  }
  return { cycle: p.cycle, week: p.week, sets: p.sets, hit: kind === 'up', base, next, reps: rp, hi, kind, label, why };
}

/* ---------- Секундомер ---------- */
const TIMER_KEY = 'smart-training-diary-stopwatch';
const idleTimer = () => ({ startAt: null, elapsedBase: 0 });
