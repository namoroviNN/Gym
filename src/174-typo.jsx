/* ---------- Похоже на опечатку ----------
   Вписали число, не похожее на прошлые: лишний ноль, забытая запятая, пропавшая цифра. Спрашиваем сразу под подходом, пока оно не стало
   рекордом и не попало в подсказки следующих тренировок. Сомнительный вес — вдвое больше или втрое меньше прошлых и разница от 10 кг;
   first — с какого веса спрашивать, когда сравнить ещё не с чем */
const ODD = { up: 2, down: 3, warm: 1.5, kg: 10, reps: 3, repsMin: 30, first: { dumbbell: 70, kettle: 60, body: 100, cable: 150, barbell: 300, machine: 400 } };
/* с чем сравнивать: сделанный сегодня подход, вес такой же недели прошлого цикла (его показывает карточка), самый тяжёлый подход прошлой тренировки,
   перенос из другого приложения. В вопросе называем первое из них. r — повторы той же давности */
function oddRefs(st, e, sets, i, sug) {
  const ent = st.logs[lk(st.cycle, st.week, e.id)], sub = ent && ent.sub && ent.sub.name, logs = sub ? st.logs : gripSt(st, e).logs, now = st.cycle * 10 + st.week, out = [];
  const work = a => a.filter(x => x && x.done && !x.wu), top = (a, f) => a.reduce((m, x) => Math.max(m, num(x[f])), 0);
  const today1 = work(sets.filter((x, j) => j !== i)); if (today1.length) out.push({ src: 'set', w: num(today1[today1.length - 1].w), r: top(today1, 'r') });
  if (sug && sug.base > 0) out.push({ src: 'past', w: sug.base, r: 0 });
  let sc = 0, best = null;
  Object.keys(logs).forEach(k => {
    const p = k.split('|'), lg = logs[k], n = +p[0] * 10 + +p[1]; if (p[2] !== e.id || n >= now || n <= sc || !lg || !Array.isArray(lg.sets)) return;
    if (sub ? !(lg.sub && lg.sub.name === sub) : lg.sub) return;
    const w = work(lg.sets); if (w.length) { sc = n; best = w; }
  });
  if (best) out.push({ src: 'past', w: top(best, 'w'), r: top(best, 'r') });
  else if (!sug) { const w = impLastWork(st, sub || e.name); if (w > 0) out.push({ src: 'past', w, r: 0 }); }
  return out;
}
/* сомнительно, только если не похоже ни на одно из прошлых чисел; вернёт то, с которым сравнили в вопросе */
const oddW = (v, refs, warm, eq) => {
  const a = refs.filter(r => r.w > 0); if (!(v > 0)) return null;
  if (!a.length) return !warm && v >= (ODD.first[eq] || ODD.first.barbell) ? { src: '', w: 0 } : null;
  return a.every(r => Math.abs(v - r.w) >= ODD.kg && (v >= r.w * (warm ? ODD.warm : ODD.up) || (!warm && v <= r.w / ODD.down))) ? a[0] : null;
};
const oddR = (v, refs) => { const a = refs.filter(r => r.r > 0); return v >= ODD.repsMin && a.length && a.every(r => v >= r.r * ODD.reps) ? a[0] : null; };
/* что, скорее всего, хотели вписать: сдвигаем запятую; годится, если число похоже на прошлое. Считаем в тех единицах, что на экране */
const oddGuess = (v, ref, warm) => {
  const u = wUnit() === 'lbs' ? KG_LBS : 1, d = Math.round(v * u * 100) / 100, lo = ref * (warm ? 0.2 : 0.55), hi = ref * (warm ? 1.05 : 1.7);
  const g = [d / 10, d / 100, d * 10].find(x => Math.abs(x * 4 - Math.round(x * 4)) < 1e-6 && (!(ref > 0) || (x / u >= lo && x / u <= hi)));
  return g > 0 ? g / u : 0;
};
/* лишняя цифра в повторах: убираем по одной и берём самое похожее */
const oddGuessR = (v, ref) => {
  const t = String(v), a = [...t].map((_, j) => +(t.slice(0, j) + t.slice(j + 1))).filter(n => n > 0 && n >= ref * 0.4 && n <= ref * 2);
  return a.sort((x, y) => Math.abs(x - ref) - Math.abs(y - ref))[0] || 0;
};
/* Ответ «верно» помним до конца тренировки, поэтому он живёт вне экрана дневника */
const ODD_OK = { key: '', ids: {} };
/* Вопрос на экране: check — вышли из поля, of — вопрос этого подхода, gate — нажали «Старт» или «Готово», не ответив:
   первое нажатие подсвечивает вопрос, второе считаем согласием */
function useOdd({ st, k0, ctxOf, setField, editDone }) {
  const [q, setQ] = useState(null);
  if (ODD_OK.key !== k0) { ODD_OK.key = k0; ODD_OK.ids = {}; }
  const val = (s, kind) => num(kind === 'w' ? s.w : s.r);
  /* где сейчас это число: подход могли убрать или вернуть, и номера сдвинулись. -1 — число уже поменяли */
  const at = sets => { const j = q ? [q.i, q.i + sets.length - q.n].find(k => sets[k] && !sets[k].done === !q.done && Math.abs(val(sets[k], q.kind) - q.v) < 0.01) : undefined; return j === undefined ? -1 : j; };
  const accept = () => { if (q) ODD_OK.ids[q.id] = 1; setQ(null); };
  return {
    of: (e, i, sets) => (q && q.id === e.id && at(sets) === i ? q : null),
    /* fixed — новое число сделанного подхода: в запись оно попадёт следующим кадром */
    check(e, i, kind, fixed) {
      const c = ctxOf(e), s = c.sets[i]; if (!s || (s.done && fixed == null) || ODD_OK.ids[e.id]) return;
      const v = fixed == null ? val(s, kind) : fixed, lib = c.sub ? null : libFor(e);
      let refs = oddRefs(st, e, c.sets, i, c.sug);
      /* разминку сравниваем с рабочим весом, повторы — ещё и с планом */
      if (s.wu) { const b = workBase(c.sets, c.sug, (refs[0] || {}).w); refs = b > 0 ? [{ src: 'work', w: b, r: 0 }] : []; }
      if (kind === 'r') refs = [{ src: 'plan', w: 0, r: num(c.phR(s, i)) }, ...refs];
      const hit = kind === 'w' ? oddW(v, refs, s.wu, lib && lib.eq) : oddR(v, refs);
      if (hit) setQ({ id: e.id, e, done: !!s.done, n: c.sets.length, i, kind, v, src: hit.src, ref: kind === 'w' ? hit.w : hit.r, guess: kind === 'w' ? oddGuess(v, hit.w, s.wu) : oddGuessR(v, hit.r), hot: 0 });
      else if (q && q.id === e.id && q.i === i && q.kind === kind) setQ(null);
    },
    fix() {
      const o = q, i = o ? at(ctxOf(o.e).sets) : -1; if (!o) return; setQ(null); if (i < 0) return;
      if (o.guess > 0) { (o.done ? editDone : setField)(o.id, i, o.kind === 'w' ? { w: kgStr(o.guess) } : { r: String(o.guess) }); return; }
      const f = [(o.kind === 'w' ? 'w-' : 'r-') + o.id + '-' + i, (o.kind === 'w' ? 'fw-' : 'fr-') + i, o.kind === 'w' ? 'g-w' : 'g-r'].map(x => document.getElementById(x)).find(Boolean); if (f) f.focus();
    },
    ok: accept,
    gate(e) {
      if (!q || q.id !== e.id || at(ctxOf(e).sets) < 0) return false;
      if (q.hot) { accept(); return false; }
      setQ({ ...q, hot: 1 });
      setTimeout(() => { try { const el = document.querySelector('[data-odd]'); if (el) el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (x) { quiet(x); } }, 60);
      return true;
    },
  };
}
/* Строка вопроса под подходом. Пока она складывается, показываем прежний текст */
function OddAsk({ q, onFix, onOk }) {
  const was = useRef(null), box = useRef(null); if (q) was.current = q;
  /* раскрылся за нижней кнопкой или меню (низкий экран) — подводим к нему */
  useEffect(() => {
    if (!q) return;
    const t = setTimeout(() => { try { const r = box.current.getBoundingClientRect(), dock = document.querySelector('[data-dock]') ? 170 : 90; if (r.bottom > window.innerHeight - dock || r.top < 70) box.current.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (x) { quiet(x); } }, 320);
    return () => clearTimeout(t);
  }, [!q]);
  const o = was.current, kg = v => fW(v) + ' ' + wLab(), n = v => (o.kind === 'w' ? fW(v) : String(v));
  const text = !o ? '' : tpl(o.kind === 'r' ? (o.src === 'plan' ? RQ('По плану {a} повт. Точно {b}?', 'The plan is {a} reps. Really {b}?') : RQ('В прошлый раз было {a} повт. Точно {b}?', 'Last time it was {a} reps. Really {b}?'))
    : o.src === 'work' ? RQ('Это разминка, рабочий вес {a}. Точно {b}?', 'This is a warm-up, the working weight is {a}. Really {b}?')
      : o.src === 'set' ? RQ('В прошлом подходе было {a}. Точно {b}?', 'The last set was {a}. Really {b}?')
        : o.src === 'past' ? RQ('В прошлый раз было {a}. Точно {b}?', 'Last time it was {a}. Really {b}?')
          : RQ('{c} — это очень много. Всё верно?', '{c} is a lot. Is that right?'), { a: o.kind === 'w' ? kg(o.ref) : o.ref, b: n(o.v), c: kg(o.v) });
  return (
    <Reveal open={!!q}>{o && (
      <div key={o.hot} ref={box} data-odd={o.kind} role="alert" className={'p-3 rounded-[var(--radius-control)]' + (o.hot ? ' pop' : '')} style={{ background: 'var(--accent-soft)', border: '1px solid ' + (o.hot ? 'var(--accent)' : 'transparent'), transition: 'border-color var(--dur) var(--ease)' }}>
        <p className="num text-[15px] font-medium leading-snug" style={{ textWrap: 'balance' }}>{text}</p>
        <div className="mt-2.5 grid gap-2" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)' }}>
          <button data-oddfix="1" onClick={onFix} className="min-h-10 px-3 py-1.5 rounded-full text-[14px] font-semibold num leading-tight" style={btnPri}>{o.guess > 0 ? tpl(RQ('Исправить на {n}', 'Change to {n}'), { n: n(o.guess) }) : RQ('Исправить', 'Change it')}</button>
          <button data-oddok="1" onClick={onOk} className="min-h-10 px-3 py-1.5 rounded-full text-[14px] font-semibold num leading-tight bg-[var(--bg-control)] t-pri" style={btnBack}>{tpl(RQ('Да, {n}', 'Yes, {n}'), { n: n(o.v) })}</button>
        </div>
      </div>
    )}</Reveal>
  );
}
