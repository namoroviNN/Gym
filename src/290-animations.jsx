/* Плавное изменение высоты блока от прежней к новой (та же длительность и кривая, что у раскрывающихся карточек) */
function animateHeight(el, from) {
  try {
    const to = el.scrollHeight;
    if (!from || Math.abs(to - from) < 2) return;
    el.style.height = from + 'px'; el.style.overflow = 'hidden'; el.style.transition = 'none';
    void el.offsetHeight;
    el.style.transition = 'height var(--t-open) var(--ease)';
    el.style.height = to + 'px';
    let done = false;
    const end = () => { if (done) return; done = true; el.style.height = ''; el.style.overflow = ''; el.style.transition = ''; el.removeEventListener('transitionend', onEnd); };
    const onEnd = ev => { if (ev.target === el && ev.propertyName === 'height') end(); };
    el.addEventListener('transitionend', onEnd);
    setTimeout(end, 400);
  } catch (e) { quiet(e); }
}
/* Ряд кнопок, который листается вбок: выбранная доезжает до середины, чтобы её было видно целиком и соседи были под рукой.
   Ждём перерисовки: нажатие на «+» добавляет новую кнопку, и показать надо её */
const rowTap = ev => {
  const row = ev.currentTarget, b = ev.target.closest('button'); if (!b || b.parentNode !== row) return;
  requestAnimationFrame(() => {
    try {
      const on = row.querySelector('[aria-selected=true],[aria-pressed=true]') || b;
      row.scrollTo({ left: on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: reduceMotion() ? 'auto' : 'smooth' });
    } catch (e) { quiet(e); }
  });
};
/* Исчезновение окон, меню и уведомлений. React убирает их из DOM сразу, поэтому на миг ставим на их место
   неинтерактивную копию, она проигрывает анимацию ухода и удаляется. Встроенные в поток элементы не трогаем */
function installExitGhosts() {
  const MO = typeof window !== "undefined" && window.MutationObserver;
  if (!MO || window.__exitGhosts || !document.body) return;
  window.__exitGhosts = true;
  const want = n => {
    if (!n || n.nodeType !== 1 || n.classList.contains('leaving')) return false;
    if (n.matches('[role=dialog],[role=menu],[data-exit]')) return true;
    if (n.matches('.fixed') && n.querySelector(':scope > [role=dialog], :scope > div > [role=dialog]')) return true;
    return false;
  };
  const mo = new MO(list => {
    if (reduceMotion() || Date.now() - BACK.ua < 300) return;
    list.forEach(m => {
      const parent = m.target;
      if (!parent || !parent.isConnected) return;
      m.removedNodes.forEach(n => {
        if (!want(n)) return;
        let g;
        try {
          g = n.cloneNode(true);
          g.classList.add('leaving'); g.setAttribute('aria-hidden', 'true'); g.setAttribute('inert', '');
          g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
          [g, ...g.querySelectorAll('[aria-modal]')].forEach(x => x.removeAttribute('aria-modal')); /* уходящая копия — уже не окно: иначе Esc и Tab ждут её */
          const ref = m.nextSibling && m.nextSibling.parentNode === parent ? m.nextSibling : null;
          parent.insertBefore(g, ref);
        } catch (e) { return; }
        const pos = window.getComputedStyle(g).position;
        if (pos !== 'fixed' && pos !== 'absolute') {
          const alone = n.matches('[data-exit]') && ![...parent.children].some(c => c !== g && !c.classList.contains('leaving'));
          if (!alone) { g.remove(); return; }
        }
        let gone = false;
        const kill = () => { if (!gone) { gone = true; try { g.remove(); } catch (e) { quiet(e); } } };
        g.addEventListener('animationend', ev => { if (ev.target === g) kill(); });
        setTimeout(kill, 450);
      });
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
}
/* Только что добавленный подход появляется с той же анимацией, что и остальные элементы */
const FRESH = { k: '', t: 0 };
const isFresh = (id, i) => FRESH.k === id + ':' + i && Date.now() - FRESH.t < 900;
/* Переключатели-сегменты: подсветка выбранного варианта плавно переезжает к новому, а не перекрашивается на месте */
function installSegGlide() {
  const MO = typeof window !== 'undefined' && window.MutationObserver;
  if (!MO || window.__segGlide || !document.body) return;
  window.__segGlide = true;
  const RO = window.ResizeObserver;
  const ro = RO ? new RO(es => es.forEach(e => place(e.target, false))) : null;
  const kids = seg => [...seg.children].filter(c => c.classList && !c.classList.contains('seg-ind') && (c.tagName === 'BUTTON' || /^(radio|tab|option)$/.test(c.getAttribute('role') || '')));
  function place(seg, animate) {
    const ind = seg.__ind; if (!ind) return;
    const on = kids(seg).find(c => c.classList.contains('seg-on'));
    if (!on) { ind.style.opacity = '0'; return; }
    const cs = window.getComputedStyle(on);
    ind.style.transition = animate && !reduceMotion() ? 'transform var(--t-open) var(--ease), width var(--t-open) var(--ease), height var(--t-open) var(--ease), opacity var(--dur) var(--ease)' : 'none';
    ind.style.width = on.offsetWidth + 'px'; ind.style.height = on.offsetHeight + 'px';
    ind.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
    ind.style.borderRadius = cs.borderTopLeftRadius;
    ind.style.opacity = '1';
  }
  function setup(seg) {
    if (seg.__ind || !seg.isConnected) return;
    const ks = kids(seg);
    if (ks.length < 2 || ks.some(c => c.style && (c.style.background || c.style.backgroundColor))) return;
    const ind = document.createElement('span');
    ind.className = 'seg-ind'; ind.setAttribute('aria-hidden', 'true');
    seg.__ind = ind; seg.classList.add('glide'); seg.insertBefore(ind, seg.firstChild);
    place(seg, false);
    if (ro) ro.observe(seg);
  }
  const scan = root => { if (root.nodeType !== 1) return; if (root.classList.contains('seg')) setup(root); root.querySelectorAll && root.querySelectorAll('.seg').forEach(setup); };
  scan(document.body);
  const mo = new MO(list => list.forEach(m => {
    if (m.type === 'childList') { m.addedNodes.forEach(scan); const p = m.target; if (p.classList && p.classList.contains('seg')) { if (p.__ind && !p.contains(p.__ind)) { p.__ind = null; p.classList.remove('glide'); } setup(p); place(p, true); } return; }
    const seg = m.target.parentElement;
    if (seg && seg.__ind) place(seg, true);
  }));
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
