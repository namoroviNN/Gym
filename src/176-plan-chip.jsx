/* ---------- План упражнения ----------
   Вес и повторы на сегодня стоят в полях подходов. Плашка говорит только, что изменилось; было, стало и почему — по нажатию */
const setsText = (sets, u = true) => { /* «47,5 кг × 9 · 9 · 8», при разном весе «50×7 · 47,5×8», без веса «8 · 8 повт.» */
  const a = sets.filter(x => num(x.r) > 0), w = x => num(x.w); if (!a.length) return '';
  if (a.every(x => w(x) === w(a[0]))) return w(a[0]) > 0 ? fW(w(a[0])) + (u ? '\u00a0' + wLab() : '') + ' × ' + a.map(x => fmtN(num(x.r))).join(' · ') : a.map(x => fmtN(num(x.r))).join(' · ') + '\u00a0' + i18t("reps");
  return a.map(x => (w(x) > 0 ? fW(w(x)) : '—') + '×' + fmtN(num(x.r))).join(' · ');
};
const planChip = (st, sug, light) => {
  if (light) return RQ('Лёгкий день, вес −10%', 'Light day, weight −10%');
  if (sug.kind === 'up') { const x = '+' + fW(sug.next - sug.base) + '\u00a0' + wLab(); if (sug.week) return tpl(RQ('{x} к неделе {n}', '{x} vs week {n}'), { x, n: sug.week }); return sug.cycle === st.cycle - 1 ? tpl(RQ('{x} к прошлому циклу', '{x} vs last cycle'), { x }) : tpl(RQ('{x} к циклу {n}', '{x} vs cycle {n}'), { x, n: sug.cycle }); }
  if (sug.kind === 'rep') return RQ('+1 повтор', '+1 rep');
  if (sug.kind === 'deload') return sug.label + ' −15%';
  if (sug.kind === 'cut') return RQ('Шаг назад, −10%', 'Step back, −10%');
  return sug.label;
};
function PlanChip({ st, sug, light, open, onToggle }) {
  return <button data-plan={sug.kind} onClick={onToggle} aria-expanded={open} className="tap num h-10 max-w-full flex items-center gap-1 text-[13px] font-semibold ps-2.5 pe-2 rounded-full" style={{ ...tapStyle, background: 'var(--accent-soft)', color: 'var(--accent)' }}>
    <span className="min-w-0 truncate">{planChip(st, sug, light)}</span>
    <span className="shrink-0 flex" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-open) var(--ease)' }}><Icon n="chevd" size={14} /></span>
  </button>;
}
function PlanInfo({ e, sug, light, open, onClose }) {
  const kg = light ? Math.max(e.step || 2.5, roundStep(sug.next * 0.9, e.step)) : sug.next, was = setsText(sug.sets || []);
  const row = (a, b) => <div className="flex items-baseline justify-between gap-3"><span className="shrink-0">{a}</span><span className="num t-pri font-semibold text-end">{b}</span></div>;
  return <Reveal open={open}><div data-planinfo="" role="status" onClick={ev => { ev.stopPropagation(); tapClose(ev, onClose); }} className="mt-2.5 rounded-[var(--radius-control)] p-3 bg-[var(--bg-control)] text-[14px] leading-snug t-sec space-y-1">
    {was && row(i18t("Cycle") + ' ' + sug.cycle + (sug.week ? tpl(RQ(', неделя {n}', ', week {n}'), { n: sug.week }) : ''), was)}
    {row(RQ('Сегодня по плану', 'Planned today'), fW(kg) + '\u00a0' + wLab() + ' × ' + sug.reps)}
    <p className="pt-0.5">{light ? RQ('Вы выбрали облегчённую тренировку.', 'You chose a lighter workout.') : sug.why}</p>
  </div></Reveal>;
}
/* Законченное упражнение одной строкой: что сделано и на сколько выросли. Нажатие разворачивает */
function DoneRow({ sets, sug, name, next, onOpen }) {
  const ws = sets.filter(x => !x.wu && x.done), best = Math.max(0, ...ws.map(x => num(x.w))), up = sug && sug.kind !== 'est' && (sug.sets || []).length && sug.base > 0 ? best - sug.base : 0, txt = setsText(ws);
  return <h2><button onClick={onOpen} aria-expanded={false} aria-label={i18t("Expand exercise") + ': ' + [name, i18t("Completed"), txt].filter(Boolean).join(', ')} className="enter w-full flex items-center gap-3 px-4 py-3 text-start" style={{ ...tapStyle, minHeight: 68 }}>
    <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="check" size={18} sw={2.8} /></span>
    <span className="flex-1 min-w-0"><span className="block text-[16px] font-semibold leading-snug break-words" lang={LOC()}>{name}</span>{txt && <span className="num block text-[14px] t-sec leading-snug mt-0.5">{txt}{up > 0.01 && <span className="font-semibold whitespace-nowrap" style={{ color: 'var(--accent)' }}>{'\u2002+' + fW(up)}</span>}</span>}{next && <span className="block text-[13px] t-sec leading-snug mt-0.5">{RQ('Со следующей тренировки: ', 'From the next workout: ') + next}</span>}</span>
    <span className="shrink-0 flex t-mut"><Icon n="chevd" size={18} /></span>
  </button></h2>;
}
/* Пока карточка сворачивается, ведём элемент el к высоте y (доля экрана или px сверху): страница не прыгает. Коснулись экрана — отпускаем */
const GLIDE = { t: 0, id: 0 };
function glideTo(find, y, ms = 380) {
  const id = ++GLIDE.id; GLIDE.t = Date.now();
  const pos = () => { const el = find(); if (!el) return null; const r = el.getBoundingClientRect(); return y < 1 ? [r.top + r.height / 2, window.innerHeight * y] : [r.top, y]; };
  if (reduceMotion()) { requestAnimationFrame(() => requestAnimationFrame(() => { const p = pos(); if (p) window.scrollBy(0, p[0] - p[1]); })); return; }
  const p0 = pos(), t0 = Date.now(), evs = ['touchstart', 'wheel']; if (!p0) return;
  const stop = () => { if (GLIDE.id === id) GLIDE.id += 1; evs.forEach(e => window.removeEventListener(e, stop)); }; evs.forEach(e => window.addEventListener(e, stop, { passive: true }));
  const step = () => {
    if (GLIDE.id !== id) return;
    const p = pos(), k = Math.min(1, (Date.now() - t0) / ms); if (!p) { stop(); return; }
    window.scrollBy({ top: p[0] - (p0[0] + (p[1] - p0[0]) * (1 - Math.pow(1 - k, 3))), behavior: 'instant' });
    if (k < 1) requestAnimationFrame(step); else stop();
  };
  requestAnimationFrame(step);
}
