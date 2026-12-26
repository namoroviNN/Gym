function useDragSort(ids, commit) {
  const ref = useRef(null), els = useRef({}), landing = useRef(null);
  const [drag, setDrag] = useState(null);
  const scrollerOf = el => { for (let n = el && el.parentElement; n && n !== document.body; n = n.parentElement) { try { const cs = window.getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return n; } catch (e) { quiet(e); } } return null; };
  const top = sc => sc ? sc.scrollTop : window.scrollY;
  const calc = () => {
    const d = ref.current; if (!d) return;
    const dy = d.y - d.startY + top(d.sc) - d.st0;
    if (d.box2) {
      /* плитки в две колонки: место — ближайшая ячейка к центру перетаскиваемой */
      const dx = (d.x || d.startX) - d.startX, me = d.box2[d.id], cx = me.x + me.w / 2 + dx, cy = me.y + me.h / 2 + dy;
      let to = d.to, best = Infinity;
      d.ids.forEach((i, k) => { const r = d.box2[i], q = r && Math.hypot(r.x + r.w / 2 - cx, r.y + r.h / 2 - cy) - (k === d.to ? 12 : 0); if (r && q < best) { best = q; to = k; } });
      d.to = to;
      setDrag(p => (p && p.id === d.id && p.dy === dy && p.dx === dx && p.to === to) ? p : { id: d.id, dx, dy, to, ids: d.ids, from: d.ids.indexOf(d.id), gap: d.gap, box2: d.box2 });
      return;
    }
    const center = d.rects[d.id] + dy;
    const to = d.ids.filter(i => i !== d.id && d.rects[i] != null && d.rects[i] < center).length;
    d.to = to;
    setDrag(p => (p && p.id === d.id && p.dy === dy && p.to === to) ? p : { id: d.id, dy, to, ids: d.ids, from: d.ids.indexOf(d.id), gap: d.gap });
  };
  const start = (ev, id, grp) => {
    ev.preventDefault(); ev.stopPropagation();
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) { quiet(e); }
    begin(id, grp, ev.clientY, ev.clientX);
  };
  const begin = (id, grp, clientY, clientX) => {
    const list = grp || ids;
    try { localStorage.setItem(HOLD_KEY, '1'); } catch (e) { quiet(e); }
    const sc = scrollerOf(els.current[id]);
    const rects = {};
    let prevBottom = null, gapPx = 8;
    list.forEach(i => { const el = els.current[i]; if (el) { const r = el.getBoundingClientRect(); rects[i] = r.top + top(sc) + r.height / 2; if (prevBottom != null && r.top > prevBottom) gapPx = r.top - prevBottom; prevBottom = r.bottom; } });
    const b2 = {}; list.forEach(i => { const el = els.current[i]; if (el) { const r = el.getBoundingClientRect(); b2[i] = { x: r.left, y: r.top + top(sc), w: r.width, h: r.height }; } });
    const vals = Object.values(b2), box2 = b2[id] && vals.some((a, k) => vals.some((b, m) => m > k && Math.abs(a.x - b.x) > 24 && a.y < b.y + b.h - 8 && b.y < a.y + a.h - 8)) ? b2 : null;
    const me = els.current[id];
    const gap = me ? me.getBoundingClientRect().height + gapPx : 0;
    const box = sc ? sc.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    /* раскрывающиеся блоки обрезают содержимое — на время перетаскивания снимаем обрезку до прокручиваемого контейнера */
    const unclip = [];
    for (let n = me && me.parentElement; n && n !== document.body && n !== sc; n = n.parentElement) { try { if (window.getComputedStyle(n).overflow !== 'visible') { unclip.push([n, n.style.overflow]); n.style.overflow = 'visible'; } } catch (e) { quiet(e); } }
    const d = { id, ids: list.slice(), rects, box2, sc, box, unclip, gap, startX: clientX || 0, x: clientX || 0, startY: clientY, y: clientY, st0: top(sc), to: list.indexOf(id), raf: 0 };
    ref.current = d;
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { quiet(e); }
    const tick = () => {
      if (ref.current !== d) return;
      if (Math.abs(d.y - d.startY) > 12) d.moved = true;
      const up = d.y < d.box.top + 90 && d.y < d.startY, down = d.y > d.box.bottom - (sc ? 90 : 170) && d.y > d.startY;
      if (d.moved && (up || down)) { if (sc) sc.scrollTop += up ? -10 : 10; else window.scrollBy(0, up ? -12 : 12); }
      calc(); d.raf = requestAnimationFrame(tick);
    };
    calc(); d.raf = requestAnimationFrame(tick);
  };
  const move = ev => { const d = ref.current; if (!d) return; d.y = ev.clientY; d.x = ev.clientX; calc(); };
  const end = () => {
    const d = ref.current; if (!d) return;
    cancelAnimationFrame(d.raf); ref.current = null;
    (d.unclip || []).forEach(([n, v]) => { try { n.style.overflow = v; } catch (e) { quiet(e); } });
    try { const el = els.current[d.id]; if (el) { const q = el.getBoundingClientRect(); landing.current = { id: d.id, top: q.top, left: q.left, two: !!d.box2 }; } } catch (e) { quiet(e); }
    const others = d.ids.filter(i => i !== d.id);
    const order = [...others.slice(0, d.to), d.id, ...others.slice(d.to)];
    if (order.join('|') !== d.ids.join('|')) commit(order, d.ids);
    setDrag(null);
  };
  /* Приземление: карточка плавно переезжает из-под пальца на своё новое место (FLIP) */
  useLayoutEffect(() => {
    const L = landing.current; if (!L || drag) return;
    landing.current = null;
    const el = els.current[L.id]; if (!el) return;
    try {
      const q = el.getBoundingClientRect(), dy = L.top - q.top, dx = L.two ? L.left - q.left : 0;
      if (reduceMotion()) return;
      el.style.transition = 'none'; el.style.translate = dx + 'px ' + dy + 'px'; el.style.scale = '1.03'; el.style.zIndex = '25'; el.style.boxShadow = '0 18px 40px var(--shadow)';
      void el.offsetHeight;
      el.style.transition = 'translate var(--t-open) var(--ease), scale var(--t-open) var(--ease), box-shadow var(--t-open) var(--ease)';
      el.style.translate = '0 0'; el.style.scale = '1'; el.style.boxShadow = '';
      setTimeout(() => { try { el.style.transition = ''; el.style.translate = ''; el.style.scale = ''; el.style.zIndex = ''; } catch (e) { quiet(e); } }, 320);
    } catch (e) { quiet(e); }
  });
  /* Долгое нажатие на любую часть карточки: короткий тап остаётся тапом, свайп — прокруткой,
     удержание ~0,4 с поднимает карточку. Поля ввода и элементы с data-nodrag не участвуют. */
  const lp = useRef(null);
  const lpStop = () => { const L = lp.current; if (!L) return; clearTimeout(L.t); window.removeEventListener('pointermove', L.mv, true); window.removeEventListener('pointerup', L.up, true); window.removeEventListener('pointercancel', L.up, true); window.removeEventListener('touchmove', L.tm, { capture: true, passive: false }); lp.current = null; };
  const press = (id, grp) => ({
    onPointerDown: ev => {
      if (ev.button > 0 || ref.current || lp.current) return;
      const t = ev.target;
      if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[data-nodrag]')) return;
      const L = { id, grp, x: ev.clientX, y: ev.clientY, on: false };
      L.mv = e => { if (!L.on) { if (Math.abs(e.clientX - L.x) > 8 || Math.abs(e.clientY - L.y) > 8) lpStop(); return; } const d = ref.current; if (d) { d.y = e.clientY; d.x = e.clientX; calc(); } };
      L.up = () => {
        const was = L.on; lpStop();
        if (!was) return;
        end();
        /* отпускание после удержания — не нажатие: гасим следующий клик */
        const kill = e => { e.stopPropagation(); e.preventDefault(); };
        window.addEventListener('click', kill, true); setTimeout(() => window.removeEventListener('click', kill, true), 400);
      };
      L.tm = e => { if (L.on && e.cancelable) e.preventDefault(); };
      L.t = setTimeout(() => { L.on = true; try { if (window.getSelection) window.getSelection().removeAllRanges(); } catch (e) { quiet(e); } begin(id, grp, L.y, L.x); }, 420);
      lp.current = L;
      window.addEventListener('pointermove', L.mv, true); window.addEventListener('pointerup', L.up, true); window.addEventListener('pointercancel', L.up, true); window.addEventListener('touchmove', L.tm, { capture: true, passive: false });
    },
    onContextMenu: ev => { if (lp.current || ref.current) ev.preventDefault(); },
  });
  const pressStyle = { WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' };
  useEffect(() => () => { if (ref.current) cancelAnimationFrame(ref.current.raf); lpStop(); }, []);
  /* Остальные карточки расступаются: те, что между старым и новым местом, сдвигаются на высоту перетаскиваемой */
  const shift2 = id => {
    const o = drag.ids.filter(i => i !== drag.id); o.splice(drag.to, 0, drag.id);
    const a = drag.box2[id], b = drag.box2[drag.ids[o.indexOf(id)]];
    return a && b ? Math.round(b.x - a.x) + 'px ' + Math.round(b.y - a.y) + 'px' : '0 0';
  };
  const shiftOf = id => {
    if (!drag || drag.id === id) return 0;
    const o = drag.ids.indexOf(id); if (o < 0) return 0;
    const f = drag.from, t = drag.to;
    if (f < t && o > f && o <= t) return -drag.gap;
    if (f > t && o >= t && o < f) return drag.gap;
    return 0;
  };
  return {
    drag,
    itemRef: id => el => { els.current[id] = el; },
    itemStyle: id => {
      if (!drag || drag.ids.indexOf(id) < 0) return { position: 'relative' };
      if (drag.id === id) return { position: 'relative', zIndex: 25, translate: (drag.dx || 0) + 'px ' + drag.dy + 'px', scale: '1.03', boxShadow: '0 18px 40px var(--shadow)', outline: '1.5px solid var(--border-accent)', transition: 'scale var(--t-press) var(--ease), box-shadow var(--t-press) var(--ease)', cursor: 'grabbing' };
      return { position: 'relative', translate: drag.box2 ? shift2(id) : '0 ' + shiftOf(id) + 'px', transition: 'translate var(--dur) var(--ease)' };
    },
    press, pressStyle,
    handle: (id, label, grp) => <button type="button" aria-label={label || i18t("Drag to reorder exercise")} onPointerDown={ev => start(ev, id, grp)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onClick={ev => ev.stopPropagation()} className="w-8 h-10 -ms-1.5 flex items-center justify-center t-mut shrink-0" style={{ touchAction: 'none', cursor: 'grab', userSelect: 'none', WebkitUserSelect: 'none', color: drag && drag.id === id ? 'var(--accent)' : undefined, transition: 'color var(--dur) var(--ease)' }}><Icon n="grip" size={20} /></button>,
  };
}

/* Смахивание строки влево — удаление (как в списках iOS/Android). Короткий сдвиг возвращает строку на место. */
function SwipeRow({ onDelete, disabled, className, style, children }) {
  const ref = useRef(null), g = useRef(null);
  const [dx, setDx] = useState(0), [anim, setAnim] = useState(false), [gone, setGone] = useState(false);
  const TH = 84;
  const down = ev => {
    if (disabled || ev.button > 0) return;
    const t = ev.target;
    const f = t && t.closest ? t.closest('input,textarea') : null;
    if (f && f === document.activeElement) return; /* идёт ввод в поле — не мешаем выделению текста */
    g.current = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, mode: null };
  };
  const move = ev => {
    const G = g.current; if (!G || G.id !== ev.pointerId) return;
    const mx = ev.clientX - G.x, my = ev.clientY - G.y;
    if (!G.mode) {
      if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
      if (Math.abs(mx) > Math.abs(my) * 1.3 && mx < 0) { G.mode = 'x'; try { ref.current.setPointerCapture(ev.pointerId); } catch (e) { quiet(e); } setAnim(false); }
      else { g.current = null; return; }
    }
    const w = ref.current ? ref.current.offsetWidth : 300;
    let v = Math.min(0, mx); if (v < -w * 0.55) v = -w * 0.55 + (v + w * 0.55) * 0.3;
    setDx(v);
  };
  const up = () => {
    const G = g.current; g.current = null;
    if (!G || G.mode !== 'x') return;
    const kill = e => { e.stopPropagation(); e.preventDefault(); };
    window.addEventListener('click', kill, true); setTimeout(() => window.removeEventListener('click', kill, true), 350);
    setAnim(true);
    if (dx <= -TH) {
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { quiet(e); }
      setDx(-(ref.current ? ref.current.offsetWidth : 400)); setGone(true);
      try { localStorage.setItem(SWIPE_KEY, '1'); } catch (e) { quiet(e); }
      setTimeout(() => { onDelete(); setDx(0); setGone(false); setAnim(false); }, reduceMotion() ? 0 : 200);
    } else setDx(0);
  };
  const on = dx <= -TH;
  return (
    <div className="relative rounded-[var(--radius-control)]" style={{ overflow: dx || gone ? 'hidden' : undefined }}>
      {(dx < 0 || gone) && <div className="absolute inset-0 flex items-center justify-end pe-4 rounded-[var(--radius-control)]" aria-hidden="true" style={{ background: on ? 'var(--danger)' : 'var(--danger-soft)', color: on ? '#fff' : 'var(--danger)', transition: 'background var(--dur) var(--ease), color var(--dur) var(--ease)' }}><span className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ scale: on ? '1.08' : '1', transition: 'scale var(--t-press) var(--ease)' }}><Icon n="trash" size={17} />{i18t("Delete")}</span></div>}
      <div ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={className} style={{ ...style, position: 'relative', touchAction: 'pan-y', translate: dx ? dx + 'px 0' : undefined, transition: anim ? 'translate var(--t-open) var(--ease)' : 'none', background: dx < 0 ? 'var(--bg-card)' : undefined }}>{children}</div>
    </div>
  );
}

