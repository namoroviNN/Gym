/* ---------- «Дневник»: куда смотрит экран ----------
   Возврат к текущему подходу, режим одного упражнения, переход к следующему подходу */
function useDiaryScroll({ st, sw, cyc, last, day, focus, setFocus, cardRefs }) {
  /* возврат в дневник с другой вкладки посреди тренировки: сразу к текущему подходу. При запуске приложения — только если идёт подход или отдых */
  useLayoutEffect(() => {
    const first = !DIARY_MEM.seen; DIARY_MEM.seen = true;
    try {
      const setsOf = id => getSets(st.logs, st.cycle, st.week, id);
      const live = cyc.phase === 'work' || (!!cyc.target && sw.sec > 0 && sw.sec <= REST_MAX);
      if (first ? !live : !(live || day.exercises.some(x => setsOf(x.id).some(y => y.done)))) return;
      const c = resumeCell(day.exercises, setsOf, cyc, last);
      if (!c) return;
      let i = c.i;
      if (focus && focus !== c.id) i = openIx(setsOf(focus));
      const el = document.getElementById(focus ? 'fmain-' + i : 'main-' + c.id + '-' + i);
      if (el) el.scrollIntoView({ block: 'center', behavior: 'auto' });
    } catch (e) { quiet(e); }
  }, []);
  /* вошли в режим одного упражнения или сменили его — с начала экрана, но текущий подход должен быть виден; вышли — к карточке этого упражнения */
  const focWas = useRef(focus);
  useLayoutEffect(() => {
    const was = focWas.current; focWas.current = focus;
    if (was === focus) return;
    try {
      if (!focus) { const el = cardRefs.current[was]; if (el) window.scrollBy({ top: el.getBoundingClientRect().top - 84, behavior: 'instant' }); return; }
      window.scrollTo({ top: 0, behavior: 'instant' });
      const i = openIx(getSets(st.logs, st.cycle, st.week, focus)), el = i >= 0 && document.getElementById('fmain-' + i);
      if (el && el.getBoundingClientRect().bottom > window.innerHeight - 100) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    } catch (e) { quiet(e); }
  }, [focus]);
  const seenTick = useRef(cyc.tick);
  useEffect(() => {
    if (cyc.tick === seenTick.current) return;
    seenTick.current = cyc.tick;
    const t = cyc.target;
    if (!t) return;
    if (focus && focus !== t.id) setFocus(t.id);
    setTimeout(() => {
      if (Date.now() - GLIDE.t < 600) return; /* экран уже едет туда */
      try {
        const el = document.getElementById(focus ? 'fmain-' + t.i : 'main-' + t.id + '-' + t.i);
        const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      } catch (e) { quiet(e); }
    }, 90);
  }, [cyc.tick]);
  /* подход начали нижней кнопкой, а его строка за краем экрана — показываем её. Уже на виду — экран не двигаем */
  const nowKey = cyc.phase === 'work' ? cyc.ex + '|' + cyc.i : '', nowSeen = useRef(nowKey);
  useEffect(() => {
    if (nowKey === nowSeen.current) return;
    nowSeen.current = nowKey;
    if (!nowKey || focus) return;
    const t = setTimeout(() => {
      try {
        const el = document.getElementById('main-' + cyc.ex + '-' + cyc.i), r = el && el.getBoundingClientRect(), dock = document.querySelector('[data-dock] > div');
        if (r && (r.top < 90 || r.bottom > (dock ? dock.getBoundingClientRect().top : window.innerHeight - 90) - 12)) el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
      } catch (e) { quiet(e); }
    }, 90);
    return () => clearTimeout(t);
  }, [nowKey]);
}
/* Когда отдых останавливается сам. Возвращает stopRest: тренировка закончена, отдых больше не считается */
function useRestRules({ st, sw, cyc, setLast, day, memKey, summary }) {
  const setsNow = id => getSets(st.logs, st.cycle, st.week, id);
  const stopRest = () => { try { sw.reset(); cyc.clear(); } catch (e) { quiet(e); } setLast(null); };
  useEffect(() => { if (summary) stopRest(); }, [summary]);
  /* Последний оставшийся подход тренировки удалили во время отдыха: отдыхать не перед чем, секундомер встаёт на паузу.
     Подход появился снова (добавили, отменили удаление) — отдых идёт дальше; тренировку закончили — stopRest его сбрасывает. Ручную паузу не трогаем */
  const pend = day.exercises.some(x => { const ws = getSets(st.logs, st.cycle, st.week, x.id).filter(y => !y.wu); return !ws.length || ws.some(y => !y.done && !y.was); });
  useEffect(() => {
    const was = DIARY_MEM.pendKey === memKey ? DIARY_MEM.pend : null;
    DIARY_MEM.pendKey = memKey; DIARY_MEM.pend = pend;
    let auto = ''; try { auto = localStorage.getItem(REST_AUTO) || ''; } catch (e) { quiet(e); }
    const mark = v => { try { if (v) localStorage.setItem(REST_AUTO, v); else localStorage.removeItem(REST_AUTO); } catch (e) { quiet(e); } };
    if (!pend && was === true && sw.running && cyc.phase !== 'work') { sw.toggle(); mark(memKey); }
    else if (auto && (sw.running || sw.sec <= 0)) mark('');
    else if (auto && pend && auto === memKey) { if (cyc.phase !== 'work') sw.toggle(); mark(''); }
  }, [pend, memKey, sw.running]);
  /* отдых есть, а сделанных подходов в тренировке не осталось (отменили действие, открыли запись прежней версии): отдыхать не после чего */
  useEffect(() => {
    if (cyc.phase === 'work' || !cyc.target || !(sw.running || sw.sec > 0) || !day.exercises.some(x => x.id === cyc.target.id)) return;
    if (!day.exercises.some(x => setsNow(x.id).some(y => y.done || y.was))) stopRest();
  }, [st.logs, st.day]);
  return stopRest;
}
