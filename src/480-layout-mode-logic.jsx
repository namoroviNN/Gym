/* Расположение блоков: порядок, ширина, масштаб и скрытие применяются к DOM экрана; ключ блока — его заголовок */
const FLEX_W = { third: 'calc(33.333% - 8px)', half: 'calc(50% - 6px)', twothird: 'calc(66.666% - 4px)', full: '100%' };
const ZOOMS = [0.85, 0.92, 1, 1.1, 1.2];
const ARR_TABS = ['program', 'out', 'stats', 'c-log', 'c-weight', 'c-prog', 'c-stats'];
const arrangeKey = (el, i) => {
  const w = el.getAttribute && el.getAttribute('data-wid');
  if (w) return String(w).slice(0, 40);
  const h = el.querySelector && el.querySelector('h2,h1');
  const t = h ? String(h.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) : '';
  return t || '#' + i;
};
const arrInner = cont => Array.from(cont.children).find(c => c.getAttribute('data-arr-in') === '1') || null;
const arrEmpty = el => !Array.from(el.children).some(c => !c.classList.contains('arr-host') && (c.textContent.trim() || c.querySelector('svg,img,input,canvas,textarea')));
function clearArrange(cont) {
  const inner = arrInner(cont); if (inner) clearArrange(inner);
  Array.from(cont.children).forEach(el => { const s = el.style; s.order = ''; s.flex = ''; s.maxWidth = ''; s.zoom = ''; s.removeProperty('--fld'); s.display = ''; s.opacity = ''; s.position = ''; el.classList.remove('arr-on', 'arr-off', 'arr-hid', 'arr-sel'); Array.from(el.children).forEach(c => { if (c.classList && c.classList.contains('arr-host')) c.remove(); }); });
  cont.classList.remove('arr', 'arr-edit');
}
const arrangeRoot = root => { let c = root && root.firstElementChild; if (c && c.classList.contains('page') && c.children.length === 1) c = c.firstElementChild; return c; };
function applyArrange(root, tabId, lay, edit) {
  let cont = arrangeRoot(root);
  const out = [];
  out.fm = [];
  if (!cont) return out;
  const gated = tabId === 'program' && cont.getAttribute('data-arr') !== '1';
  const has = lay && ((lay.order && lay.order.length) || Object.keys(lay.cfg || {}).length);
  if (gated || !(edit || has)) { if (cont.classList.contains('arr') || cont.querySelector('.arr,.arr-host')) clearArrange(cont); return out; }
  /* Аналитика: блоки лежат внутри вложенного списка, всё снаружи закреплено */
  const inner = arrInner(cont);
  if (inner) { if (cont.classList.contains('arr')) clearArrange(cont); Array.from(cont.children).forEach(el => { if (el !== inner) el.classList.toggle('arr-off', !!edit); }); cont = inner; }
  cont.classList.add('arr'); cont.classList.toggle('arr-edit', !!edit);
  const all = Array.from(cont.children);
  const kids = [];
  all.forEach(el => { if (kids.length === 0 && el.querySelector && el.querySelector('h1')) { el.style.order = '-1'; el.style.flex = '0 0 100%'; el.classList.toggle('arr-off', !!edit); } else kids.push(el); });
  const seen = {};
  kids.forEach((el, i) => {
    let k = arrangeKey(el, i);
    if (seen[k]) { seen[k] += 1; k += '~' + seen[k]; } else seen[k] = 1;
    const grp = el.getAttribute('data-grp') || '';
    const movable = inner ? !!grp : !arrEmpty(el) && (el.tagName === 'SECTION' || (el.tagName === 'DIV' && !el.classList.contains('seg') && !el.getAttribute('role')));
    out.push({ el, key: k, movable, grp });
  });
  /* у дней программы и карточек аналитики порядок хранит сам экран — здесь они стоят как в разметке */
  const free = o => o.movable && !o.grp;
  const dom = out.filter(free).map(o => o.key);
  const ord = (lay && lay.order) || [];
  const fm = ord.filter(k => dom.includes(k)).concat(dom.filter(k => !ord.includes(k)));
  const slots = out.map((o, i) => free(o) ? i : -1).filter(i => i >= 0);
  const pos = {};
  fm.forEach((k, j) => { pos[k] = slots[j]; });
  out.forEach((o, i) => {
    const c = (lay && lay.cfg && lay.cfg[o.key]) || {};
    const dw = o.el.getAttribute('data-w'); o.w = dw === 'open' ? 'full' : c.w || (dw === 'half' ? 'half' : 'full'); o.s = c.s || 1; o.h = !!c.h;
    o.rank = free(o) ? pos[o.key] : i; o.peers = o.grp ? out.filter(x => x.movable && x.grp === o.grp).map(x => x.key) : fm;
    const s = o.el.style;
    s.order = String(o.rank * 10); s.flex = '0 0 ' + FLEX_W[o.w]; s.maxWidth = '100%';
    s.zoom = o.s === 1 ? '' : String(o.s); if (o.s < 1) s.setProperty('--fld', 'calc(var(--fld-b,16px)/' + o.s + ')'); else s.removeProperty('--fld');
    s.display = o.h && !edit ? 'none' : ''; s.opacity = '';
    o.el.classList.toggle('arr-on', !!edit && o.movable); o.el.classList.toggle('arr-off', !!edit && !o.movable); o.el.classList.toggle('arr-hid', !!edit && o.movable && o.h);
    s.position = edit && o.movable ? 'relative' : '';
    let host = null;
    Array.from(o.el.children).forEach(ch => { if (ch.classList && ch.classList.contains('arr-host')) host = ch; });
    if (edit && o.movable) { if (!host) { host = document.createElement('div'); host.className = 'arr-host'; o.el.insertBefore(host, o.el.firstChild); } o.host = host; }
    else { if (host) host.remove(); o.el.classList.remove('arr-sel'); }
  });
  out.fm = fm;
  return out;
}


/* ---------- Цели по силовым ---------- */
const GOAL_MAX = 24;
const rd1 = v => Math.round(v * 10) / 10;
const dayDiff = (a, b) => { const p = s => { const q = s.split('-').map(Number); return Date.UTC(q[0], q[1] - 1, q[2]); }; return Math.round((p(b) - p(a)) / 86400000); };
