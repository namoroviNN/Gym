function Ring({ value, color, size = 84, stroke = 10, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} style={{ stroke: 'var(--accent-soft)' }} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset var(--t-data) var(--ease), opacity var(--dur) var(--ease)', opacity: v > 0 ? 1 : 0 }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

const cardCls = "bg-[var(--bg-card)] rounded-[var(--radius-card)] border border-[color:var(--border-subtle)]";
/* Строка, где одно из полей — дата: пока обе колонки вмещают «25 дек. 2026 г.», поля стоят рядом, при крупном масштабе — друг под другом */
const DATE_W = 'clamp(120px,calc(120px + (100vw - 320px)*.5),152px)', DATE_ROW = { gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,' + DATE_W + '),1fr))' };
/* число и кнопка в строке: не хватает места — кнопка уходит вниз во всю ширину */
const NUM_ROW = { flex: '999 1 88px' };
const fieldCls = "bg-[var(--bg-control)] rounded-[var(--radius-control)] h-12 w-full px-3 text-[length:max(var(--fld),clamp(16px,4.4vw,17px))] focus:ring-1 focus:ring-[color:var(--border-accent)]";

/* ---------- Вкладка «Дневник» ---------- */
function RestChip({ sec, live, running, color, label = i18t("Rest") }) {
  return (
    <div className="flex items-center gap-2 px-1">
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
      <span className="num text-[13px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5" style={live ? { background: 'var(--accent-soft)', color } : { background: 'var(--bg-control)', color: 'var(--text-secondary)' }}>
        {live && <span className="w-1.5 h-1.5 rounded-full" style={{ background: color, opacity: running ? 1 : 0.4 }} />}
        {label} {fmtTime(sec)}{live && !running ? ' · ' + RQ('пауза', 'paused') : ''}
      </span>
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
    </div>
  );
}
/* Идущий отдых: цифры обновляет сам, карточка упражнения вокруг не пересчитывается */
function RestLive({ sw, label }) {
  useEachSecond(sw.ms, sw.running);
  return <RestChip sec={sw.sec} live running={sw.running} color={ACCENT} label={label} />;
}

/* Недобор повторов: если ближайший выполненный рабочий подход ниже нижней границы недели, следующий предлагает вес на шаг упражнения ниже */
function lowRepAdjust(sets, i, step, lo, unit) {
  const s = sets[i];
  if (!s || s.wu || s.done) return null;
  for (let j = i - 1; j >= 0; j--) {
    const p = sets[j];
    if (!p || p.wu || !p.done) continue;
    const r = num(p.r), w = num(p.w);
    if (!(r > 0) || !(w > 0) || !(r < lo)) return null;
    if (unit === 'lbs') {
      const recL = Math.round((Math.round(w * KG_LBS * 2) / 2 - lbsStep(step > 0 ? step : 2.5)) * 2) / 2;
      return recL > 0 ? r3(recL / KG_LBS) : null;
    }
    const rec = Math.round((w - (step > 0 ? step : 2.5)) * 4) / 4;
    return rec > 0 ? rec : null;
  }
  return null;
}
/* Ввод чисел: выделение при фокусе, вес принимает запятую и точку */
const selAll = ev => { try { const t = ev.target; t.select(); if (t.setSelectionRange) t.setSelectionRange(0, 9999); } catch (e) { quiet(e); } };
/* RIR: только цифры 0–10; пустое поле = не указан (null). Если набрано больше 10, остаётся последняя набранная цифра */
const parseRir = v => { const d = String(v).replace(/[^0-9]/g, '').slice(0, 3); if (d === '') return null; let n = parseInt(d, 10); if (n > 10) n = parseInt(d.slice(-1), 10); return n; };
const rirText = r => (typeof r === 'number' && isFinite(r) ? String(r) : '');
const cleanW = v => { let t = String(v).replace(/[^0-9.,]/g, ''); const m = t.search(/[.,]/); if (m >= 0) t = t.slice(0, m + 1) + t.slice(m + 1).replace(/[.,]/g, ''); return t; };

/* Начало недели цикла: по первому выполненному подходу, иначе считается от прошлой недели */
const mondayOf = ds => { const [y, m, d] = ds.split('-').map(Number); return addDays(ds, -((new Date(y, m - 1, d).getDay() + 6) % 7)); };
const weekDone = (state, c, w) => state.program.length > 0 && state.program.every(d => !d.exercises.length || !!(state.checkins && state.checkins[c + '|' + w + '|' + d.id]) || exsAt(state.logs, d, c, w).every(e => { const lg = state.logs[lk(c, w, e.id)]; const ws = ((lg && lg.sets) || []).filter(x => !isWarmupSet(x)); return ws.length > 0 && ws.every(x => x.done); }));
function planStart(state, c, w) {
  let min = '';
  state.program.forEach(d => exsAt(state.logs, d, c, w).forEach(e => { const lg = state.logs[lk(c, w, e.id)]; ((lg && lg.sets) || []).forEach(x => { if (x && x.done && x.d && (!min || x.d < min)) min = x.d; }); }));
  if (min) return mondayOf(min);
  if (c === 1 && w === 1) return mondayOf(today());
  return addDays(w > 1 ? planStart(state, c, w - 1) : planStart(state, c - 1, NW()), 7);
}
const shortDate = ds => { const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }); };

/* CSV: UTF-8 с BOM, разделитель «;» и десятичная запятая (так открывают Excel и Numbers в русской и немецкой локали) */
function buildCsv(state) {
  const names = {}, dayName = {}, dayIdx = {};
  allDays(state).forEach((d, di) => d.exercises.forEach(x => { names[x.id] = x.name; dayName[x.id] = d.name; dayIdx[x.id] = di; }));
  const esc = v => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[;,"\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const nf = n => n > 0 ? csvDec(Math.round(n * 100) / 100) : '';
  const rows = [];
  Object.keys(state.logs).forEach(k => {
    const p = k.split('|'), c = +p[0], w = +p[1], id = p[2], lg = state.logs[k];
    if (!lg || !Array.isArray(lg.sets)) return;
    const nm = lg.sub && lg.sub.name ? lg.sub.name : gripName(names[id] || id, logGrip(lg));
    const note = (lg.discomfort ? RQ('Дискомфорт', 'Discomfort') + (lg.sessionNote ? ': ' : '') : '') + (lg.sessionNote || '');
    lg.sets.forEach((x, i) => {
      if (!x || !x.done) return;
      const wu = isWarmupSet(x), wt = num(x.w), r = num(x.r);
      const e1 = !wu && wt > 0 && r > 0 ? Math.round(e1rm(wt, r) * 10) / 10 : 0;
      rows.push({ d: x.d || '', c, w, di: dayIdx[id] == null ? 99 : dayIdx[id], i, line: [x.d || '', c, w, esc(dayName[id] || ''), esc(nm), wu ? RQ('разминка', 'warm-up') : RQ('рабочий', 'working'), nf(wt), r > 0 ? r : '', !wu && typeof x.rir === 'number' ? x.rir : '', nf(e1), x.workDuration > 0 ? Math.round(x.workDuration) : '', !wu && x.rest > 0 ? Math.round(x.rest) : '', !wu && x.trans > 0 ? Math.round(x.trans) : '', esc(note)].join(csvSep()) });
    });
  });
  rows.sort((a, b) => (a.d === b.d ? (a.c - b.c) || (a.w - b.w) || (a.di - b.di) || (a.i - b.i) : (a.d < b.d ? -1 : 1)));
  const head = RQ(['Дата', 'Цикл', 'Неделя', 'Тренировка', 'Упражнение', 'Тип подхода', 'Вес, кг', 'Повторы', 'RIR', 'e1RM, кг', 'Время подхода, с', 'Отдых перед подходом, с', 'Переход в суперсете, с', 'Заметка'], ['Date', 'Cycle', 'Week', 'Workout', 'Exercise', 'Set type', 'Weight, kg', 'Reps', 'RIR', 'e1RM, kg', 'Set time, s', 'Rest before set, s', 'Superset transition, s', 'Note']).join(csvSep());
  return '\uFEFF' + [head, ...rows.map(r => r.line)].join('\r\n') + '\r\n';
}
const backupPreview = b => {
  let last = '';
  Object.keys(b.logs || {}).forEach(k => { ((b.logs[k] && b.logs[k].sets) || []).forEach(x => { if (x && x.done && typeof x.d === 'string' && x.d > last) last = x.d; }); });
  (b.notes || []).forEach(n => { if (n && typeof n.date === 'string' && n.date > last) last = n.date; });
  (b.cardio || []).forEach(x => { if (x && typeof x.date === 'string' && x.date > last) last = x.date; });
  return { n: countWorkouts(b), notes: (b.notes || []).length, c: (b.cardio || []).length, bw: (b.body || []).length, last: last ? fmtD(last) : '—' };
};

/* Пометка о дискомфорте: хранится только в записи конкретной тренировки (sessionNote, discomfort) */
function DiscChip({ on, onToggle }) {
  return <button aria-pressed={on} onClick={onToggle} className="shrink-0 h-9 px-3 rounded-full flex items-center gap-1.5 text-[13px] font-semibold" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', color: on ? 'var(--text-primary)' : 'var(--text-muted)', border: '1px solid ' + (on ? 'var(--border-accent)' : 'var(--border-subtle)'), background: 'transparent' }}><Icon n="warn" size={13} />{i18t("Discomfort")}</button>;
}
function DiscField({ id, text, onText, autoFocus }) {
  return <input id={id} enterKeyHint="done" autoFocus={autoFocus} aria-label={i18t("What bothers you in this workout")} maxLength={80} className="mt-1.5 w-full h-9 rounded-[var(--radius-control)] bg-[var(--bg-control)] px-3 t-pri" style={{ border: '1px solid var(--border-accent)' }} placeholder={i18t("e.g. left shoulder pulls")} value={text} onChange={ev => onText(ev.target.value)} />;
}

/* История упражнения: до 5 прошлых тренировок, только закрытые рабочие подходы */
function exHistory(st, e, curName, curSub, grip = '') {
  const names = {};
  st.program.forEach(d => exsAll(d).forEach(x => { names[x.id] = x.name; }));
  const curKey = st.cycle * 10 + st.week, out = [];
  Object.keys(st.logs).forEach(k => {
    const p = k.split('|'), c = +p[0], w = +p[1], id = p[2], lg = st.logs[k];
    if (!(c * 10 + w < curKey) || !lg || !Array.isArray(lg.sets)) return;
    const nm = lg.sub && lg.sub.name ? lg.sub.name : names[id];
    const same = curSub ? nm === curName : ((id === e.id && !lg.sub) || nm === curName);
    if (!same || (!curSub && logGrip(lg) !== grip)) return;
    const ws = lg.sets.filter(x => x && x.done && !isWarmupSet(x));
    if (!ws.length) return;
    const rows = ws.map(x => { const wt = num(x.w), r = num(x.r) > 0 ? num(x.r) : (WEEKS[w - 1] ? WEEKS[w - 1].hi : 0); return { w: wt, r, rir: typeof x.rir === 'number' ? x.rir : null, d: x.d || '' }; });
    const date = rows.reduce((m, x) => (x.d > m ? x.d : m), '');
    const e1 = rows.filter(x => x.w > 0 && x.r > 0).reduce((m, x) => Math.max(m, e1rm(x.w, x.r)), 0);
    const f = x => (x.w > 0 ? fW(x.w) : '—') + '×' + fmtN(x.r);
    const same1 = rows.every(x => x.w === rows[0].w && x.r === rows[0].r);
    const txt = same1 ? (rows.length > 1 ? rows.length + ' × ' : '') + (rows[0].w > 0 ? fW(rows[0].w) : '—') + ' × ' + fmtN(rows[0].r) : rows.map(f).join(', ');
    const rr = rows.filter(x => x.rir != null).map(x => x.rir);
    const rir = rr.length ? (Math.min(...rr) === Math.max(...rr) ? 'RIR ' + rr[0] : 'RIR ' + Math.min(...rr) + '–' + Math.max(...rr)) : '';
    out.push({ key: k, disc: lg.discomfort === true || !!lg.sessionNote ? (String(lg.sessionNote || '').trim() || i18t("Discomfort")) : '', c, w, date, txt, rir, e1: e1 > 0 ? Math.round(e1 * 10) / 10 : null, ord: c * 10 + w });
  });
  if (!grip) impSessionsFor(st, curName).forEach((x, i) => {
    const rows = x.sets.filter(z => !z.wu);
    if (!rows.length) return;
    const same1 = rows.every(z => z.w === rows[0].w && z.r === rows[0].r);
    const txt = same1 ? (rows.length > 1 ? rows.length + ' × ' : '') + (rows[0].w > 0 ? fW(rows[0].w) : '—') + ' × ' + fmtN(rows[0].r) : rows.map(z => (z.w > 0 ? fW(z.w) : '—') + '×' + fmtN(z.r)).join(', ');
    const e1 = rows.filter(z => z.w > 0 && z.r > 0).reduce((m, z) => Math.max(m, e1rm(z.w, z.r)), 0);
    out.push({ key: 'imp' + i, disc: '', c: 0, w: 0, imp: true, date: x.date, txt, rir: '', e1: e1 > 0 ? Math.round(e1 * 10) / 10 : null, ord: -1 });
  });
  out.sort((a, b) => (a.date === b.date ? b.ord - a.ord : (a.date < b.date ? 1 : -1)));
  return out.slice(0, 5);
}
function HistPanel({ items, open, onClose, name, extra }) {
  const dt = d => { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }); };
  return (
    <div className={'hist' + (open ? ' open' : '')} aria-hidden={!open}>
      <div className="hist-in">
        <div role="region" aria-label={i18t("History: ") + name} onClick={open && onClose ? (ev => tapClose(ev, onClose)) : undefined} className="mt-2" style={{ background: 'var(--bg-control)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-subtle)', padding: '8px 12px' }}>
          <div className="flex items-center justify-between" style={{ minHeight: 28 }}>
            <span className="text-[13px] font-medium t-mut">{i18t("Recent workouts")}</span>
            <button aria-label={i18t("Close history")} tabIndex={open ? 0 : -1} onClick={onClose} className="w-8 h-8 -me-2 flex items-center justify-center t-mut" style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}><Icon n="x" size={16} /></button>
          </div>
          {items.length === 0 ? <div className="text-[13px] t-mut pb-1.5">{i18t("No past workouts with this exercise yet")}</div> : (
            <div>
              {items.map((it, i) => (
                <div key={it.key} className="grid items-baseline gap-3 py-2" style={{ gridTemplateColumns: '64px minmax(0,1fr) auto', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                  <div className="leading-tight"><div className="text-[13px] t-sec num">{dt(it.date) || '—'}</div><div className="text-[13px] t-mut num">{it.imp ? i18t("import") : i18t("C") + it.c + i18t("·W") + it.w}</div></div>
                  <div className="text-[13px] t-pri num min-w-0" style={{ fontVariantNumeric: 'tabular-nums' }}>{it.txt}{it.rir && <span className="t-mut"> · {it.rir}</span>}</div>
                  <div className="num text-[14px] font-semibold text-end" style={{ color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>{it.e1 != null ? <>{fW(it.e1)}<span className="u">{wLab()}</span></> : <span className="t-mut">—</span>}</div>
                  {it.disc && <div className="text-[13px] t-mut flex items-center gap-1.5" style={{ gridColumn: '1 / -1' }}><Icon n="warn" size={12} />{it.disc}</div>}
                </div>
              ))}
            </div>
          )}
          {extra}
        </div>
      </div>
    </div>
  );
}
const histBtnStyle = { touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent', font: 'inherit', color: 'inherit', background: 'none', border: 0, padding: 0, textAlign: 'start', minHeight: 40 };

/* Первый подход: подсказка из трёх шагов для нового пользователя */
const COACH = { seen: false };
const anyDoneEver = st => { try { return Object.keys(st.logs || {}).some(k => ((st.logs[k] && st.logs[k].sets) || []).some(x => x && x.done)); } catch (e) { return false; } };
/* ---------- Сохранение файлов: в Claude через downloads, на сайте (Vercel/GitHub Pages) через «Поделиться» или обычную загрузку ---------- */
const topLevel = () => { try { return window.top === window; } catch (e) { return false; } };
const localDownloads = {
  async save({ filename, data }) {
    const type = /\.json$/.test(filename) ? 'application/json' : /\.csv$/.test(filename) ? 'text/csv' : /\.ics$/.test(filename) ? 'text/calendar' : /\.png$/.test(filename) ? 'image/png' : 'application/octet-stream';
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    try {
      const file = new window.File([blob], filename, { type: blob.type || type });
      if (isIOS() && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return { status: 'shared' }; }
        catch (e) { if (e && e.name === 'AbortError') { const er = new Error('declined'); er.code = 'declined'; throw er; } }
      }
    } catch (e) { if (e && e.code === 'declined') throw e; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    return { status: 'saved' };
  },
};
