/* ---------- Кнопка «Назад» на Android ----------
   «Назад» листает историю браузера, а у приложения она была пустой, поэтому кнопка закрывала его целиком, что бы ни было открыто.
   Теперь на каждое открытое окно, вложенный экран и вкладку есть запись в истории: «Назад» снимает одну, а мы закрываем верхнее.
   Закрыли сами, кнопкой на экране, — лишнюю запись убираем. Записи добавляем только после нажатия человека: добавленные без него Chrome
   пропускает. На iPhone и компьютере ничего не меняется: история там остаётся пустой */
const BACK = { on: false, list: [], depth: 0, wait: 0, t: 0, seq: 0, ua: 0 };
const isAndroid = () => { try { return /Android/i.test(navigator.userAgent) && topLevel(); } catch (e) { return false; } };
/* сверяем число записей с числом открытого. Убираем не сразу: окно часто тут же сменяется другим, и запись пригодится ему */
const backSoon = () => {
  if (!BACK.on) return;
  clearTimeout(BACK.t);
  BACK.t = setTimeout(backSync, BACK.list.length > BACK.depth ? 0 : 350);
};
function backSync() {
  const H = window.history, d = BACK.list.length - BACK.depth;
  if (BACK.wait || !d) return;
  try {
    if (d > 0) {
      if (!BACK.depth) H.scrollRestoration = 'manual'; /* куда прокрутить, решает само приложение */
      for (let i = 0; i < d; i++) { H.pushState({ back: BACK.depth + 1 }, ''); BACK.depth += 1; }
    } else {
      BACK.wait = setTimeout(() => { BACK.wait = 0; backSoon(); }, 800); /* ответ браузера потерялся — сверим ещё раз */
      H.go(d);
    }
  } catch (e) { quiet(e); }
}
function backPop(e) {
  if (!e.state && location.hash.length > 1) return; /* открыли ссылку на программу — это новая запись, см. backHash */
  const was = BACK.depth;
  BACK.depth = (e.state && e.state.back) || 0;
  if (BACK.wait) { clearTimeout(BACK.wait); BACK.wait = 0; } /* это наша уборка */
  else if (BACK.depth < was) {
    /* жест «Назад» браузер мог уже показать своей анимацией — тогда вторую не проигрываем */
    if (e.hasUAVisualTransition) { BACK.ua = Date.now(); const c = document.documentElement.classList; c.add('ua-back'); setTimeout(() => c.remove('ua-back'), 400); }
    BACK.list.slice().sort((a, b) => b.lvl - a.lvl || b.id - a.id).slice(0, was - BACK.depth).forEach(x => x.run());
  }
  if (!BACK.depth) setTimeout(() => { try { if (!BACK.depth) window.history.scrollRestoration = 'auto'; } catch (err) { quiet(err); } }, 400);
  backSoon();
}
const backHash = () => { try { if (!window.history.state) { BACK.depth += 1; window.history.replaceState({ back: BACK.depth }, '', location.href); backSoon(); } } catch (e) { quiet(e); } };
const backShow = e => { if (e.persisted) { BACK.depth = (window.history.state && window.history.state.back) || 0; backSoon(); } };
function installBack() {
  if (BACK.on || !isAndroid()) return;
  try {
    const H = window.history;
    if (!H.state) H.replaceState({ back: 0 }, '', location.href);
    BACK.depth = H.state.back || 0; /* после перезагрузки записи остаются */
    BACK.on = true;
    window.addEventListener('popstate', backPop); window.addEventListener('hashchange', backHash); window.addEventListener('pageshow', backShow);
    backSoon();
  } catch (e) { BACK.on = false; quiet(e); }
}
/* fn — что сделать по «Назад», on — открыто ли сейчас. lvl — что закрывать раньше: 3 подсказка, 2 окно, 1 экран, панель или форма, 0 вкладка,
   −1 выход посреди тренировки; внутри уровня — то, что открыли последним.
   keep — имя уровня дневника, который вернётся вместе с вкладкой (подход пошагового режима, одно упражнение). Пока открыта другая вкладка,
   он спит на своём месте: иначе по возвращении «Назад» запись пришлось бы добавлять без касания */
const ASLEEP = -0.5, backDrop = x => { BACK.list = BACK.list.filter(y => y !== x); backSoon(); };
function useBack(fn, on = true, lvl = 1, keep = '') {
  const r = useRef({}); r.current = { fn, on: !!on };
  useEffect(() => {
    let x = keep ? BACK.list.find(y => y.keep === keep) : null;
    if (!on) { if (x) backDrop(x); return; }
    if (!x) { x = { id: ++BACK.seq, keep }; BACK.list.push(x); }
    x.lvl = lvl; x.run = () => { if (r.current.fn) r.current.fn(); };
    backSoon();
    return () => { if (keep && r.current.on) { x.lvl = ASLEEP; x.run = () => {}; } else backDrop(x); };
  }, [!!on, lvl]);
}
/* дневник на экране, а уровень так и не проснулся — его больше нет */
const backWake = () => BACK.list.filter(x => x.lvl === ASLEEP).forEach(backDrop);
