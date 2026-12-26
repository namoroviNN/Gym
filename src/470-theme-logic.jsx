const BASE_DEPS = { bg: ['--bg-app'], card: ['--bg-card', '--bg-glass', '--accent-low'], control: ['--bg-control'], text: ['--text-primary', '--text-secondary', '--text-muted', '--border-subtle', '--sil-fill', '--sil-line'], accent: ['--accent', '--accent-soft', '--border-accent', '--accent-low', '--accent-peak', '--on-accent', '--glow-accent'], accent2: ['--accent-mid'], danger: ['--danger', '--danger-soft'] };
const THEME_BASES = {
  main: { bg: '#09090b', card: '#131217', control: '#1d1b24', text: '#f5f3fa', accent: '#b69df8', accent2: '#7c6a9e', danger: '#f27d72' },
  dark: { bg: '#000000', card: '#111113', control: '#1c1c1f', text: '#f2f2f7', accent: '#7aa7ff', accent2: '#4a6fb5', danger: '#ff6b60' },
  light: { bg: '#f2f2f7', card: '#ffffff', control: '#ececf1', text: '#1c1c1e', accent: '#6b4fd8', accent2: '#9b87e0', danger: '#d9382b' },
};
const THEME_IDS = ['main', 'dark', 'light', 'custom'];
const ACCENTS8 = [['#b69df8', i18k('Lilac')], ['#7aa7ff', i18k('Blue')], ['#5ac8fa', i18k('Cyan')], ['#30d158', i18k('Green')], ['#ffd60a', i18k('Yellow')], ['#ff9f0a', i18k('Orange')], ['#ff7ab8', i18k('Pink')], ['#a8e6cf', i18k('Mint')]];
const ACCENT_SWATCHES = ['#b69df8', '#7aa7ff', '#5ac8fa', '#30d158', '#ffd60a', '#ff9f0a', '#ff6b60', '#ff7ab8', '#a8e6cf', '#e9e0ff'];
const hexOk = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const colOk = v => typeof v === 'string' && (/^#[0-9a-fA-F]{6}$/.test(v) || /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[\d.]+\s*)?\)$/.test(v));
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgbaOf = (h, a) => { const c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
const mixHex = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return '#' + [0, 1, 2].map(i => Math.round(x[i] * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join(''); };
const lumOf = h => { const c = hexRgb(h); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; };
const parseCol = v => {
  const s = String(v || '').trim();
  let m = /^#([0-9a-fA-F]{6})$/.exec(s);
  if (m) return { hex: '#' + m[1].toLowerCase(), a: 1 };
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
  if (m) return { hex: '#' + [m[1], m[2], m[3]].map(x => clampN(+x, 0, 255).toString(16).padStart(2, '0')).join(''), a: m[4] != null ? clampN(parseFloat(m[4]) || 0, 0, 1) : 1 };
  return { hex: '#000000', a: 1 };
};
const fmtCol = (hex, a) => a >= 0.995 ? hex : rgbaOf(hex, Math.round(a * 100) / 100);
function deriveTokens(b) {
  const dark = lumOf(b.bg) < 0.5;
  return {
    '--bg-app': b.bg, '--bg-card': b.card, '--bg-control': b.control, '--bg-glass': rgbaOf(b.card, 0.78),
    '--text-primary': b.text, '--text-secondary': rgbaOf(b.text, dark ? 0.78 : 0.8), '--text-muted': rgbaOf(b.text, dark ? 0.68 : 0.72),
    '--border-subtle': rgbaOf(b.text, 0.08), '--border-accent': rgbaOf(b.accent, 0.3),
    '--accent': b.accent, '--accent-soft': rgbaOf(b.accent, 0.14), '--accent-mid': b.accent2,
    '--accent-low': mixHex(b.card, b.accent, 0.16), '--accent-peak': mixHex(b.accent, dark ? '#ffffff' : '#000000', 0.6),
    '--on-accent': lumOf(b.accent) > 0.6 ? '#0e0b16' : '#ffffff',
    '--danger': b.danger, '--danger-soft': rgbaOf(b.danger, 0.12), '--glow-accent': rgbaOf(b.accent, 0.35),
    '--sil-fill': rgbaOf(b.text, 0.08), '--sil-line': rgbaOf(b.text, 0.16), '--shadow': dark ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.15)',
  };
}
const LAYOUT_W = ['third', 'half', 'twothird', 'full'];
function normUi(u) {
  const o = u && typeof u === 'object' ? u : {};
  const cu = o.custom && typeof o.custom === 'object' ? o.custom : {};
  const cb = cu.base && typeof cu.base === 'object' ? cu.base : {};
  const base = {};
  BASE_KEYS.forEach(k => { base[k] = hexOk(cb[k]) ? cb[k].toLowerCase() : THEME_BASES.main[k]; });
  const over = {}, co = cu.over && typeof cu.over === 'object' ? cu.over : {};
  TOKEN_ROWS.forEach(r => { if (colOk(co[r[0]])) over[r[0]] = co[r[0]]; });
  const layout = {};
  if (o.layout && typeof o.layout === 'object' && !Array.isArray(o.layout)) Object.keys(o.layout).slice(0, 20).forEach(tab => {
    const l = o.layout[tab];
    if (!l || typeof l !== 'object') return;
    const order = (Array.isArray(l.order) ? l.order : []).filter(x => typeof x === 'string' && x.length > 0 && x.length <= 60).slice(0, 60);
    const cfg = {};
    if (l.cfg && typeof l.cfg === 'object') Object.keys(l.cfg).slice(0, 60).forEach(k => {
      const c = l.cfg[k];
      if (!c || typeof c !== 'object') return;
      const e = {};
      if (LAYOUT_W.includes(c.w) && c.w !== 'full') e.w = c.w;
      const s = Number(c.s);
      if (s >= 0.8 && s <= 1.3 && Math.abs(s - 1) > 0.001) e.s = Math.round(s * 100) / 100;
      if (c.h === true) e.h = true;
      if (Object.keys(e).length) cfg[k.slice(0, 60)] = e;
    });
    if (order.length || Object.keys(cfg).length) layout[String(tab).slice(0, 20)] = { order, cfg };
  });
  const rc = o.radius && typeof o.radius === 'object' ? o.radius : {};
  return {
    theme: THEME_IDS.includes(o.theme) ? o.theme : 'main', custom: { base, over },
    radius: { card: clampN(Math.round(num(rc.card)) || 24, 6, 36), control: clampN(Math.round(num(rc.control)) || 14, 4, 24) },
    zoom: clampN(Math.round(num(o.zoom)) || 100, 85, 150), layout, accent: hexOk(o.accent) ? o.accent.toLowerCase() : null,
  };
}
const contrastOf = (a, b) => { const l = h => { const c = hexRgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }; const x = l(a), y = l(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const fitAccent = (acc, base) => { const to = lumOf(base.bg) < 0.5 ? '#ffffff' : '#000000'; let c = acc; for (let i = 0; i <= 20; i++) { c = mixHex(acc, to, i * 0.05); if (contrastOf(c, base.card) >= 4.5 && contrastOf(c, base.control) >= 4.5) return c; } return c; };
const baseOfUi = ui => {
  if (ui.theme === 'custom') return ui.custom.base;
  const b = ui.theme === 'light' ? THEME_BASES.light : ui.theme === 'dark' ? THEME_BASES.dark : THEME_BASES.main;
  if (!ui.accent) return b;
  const acc = fitAccent(ui.accent, b);
  return { ...b, accent: acc, accent2: mixHex(acc, b.bg, lumOf(b.bg) < 0.5 ? 0.35 : 0.3) };
};
const themeVars = ui => {
  if (ui.theme === 'main' && !ui.accent) return null;
  const t = deriveTokens(baseOfUi(ui));
  if (ui.theme === 'custom') Object.keys(ui.custom.over).forEach(k => { t[k] = ui.custom.over[k]; });
  return t;
};
const appliedVars = { keys: [] };
function applyTheme(ui) {
  try {
    const root = document.documentElement, vars = themeVars(ui);
    appliedVars.keys.forEach(k => root.style.removeProperty(k));
    appliedVars.keys = [];
    if (vars) Object.keys(vars).forEach(k => { root.style.setProperty(k, vars[k]); appliedVars.keys.push(k); });
    root.style.setProperty('--radius-card', ui.radius.card + 'px'); root.style.setProperty('--radius-control', ui.radius.control + 'px');
    appliedVars.keys.push('--radius-card', '--radius-control');
    const dark = lumOf(baseOfUi(ui).bg) < 0.5;
    root.style.colorScheme = vars ? (dark ? 'dark' : 'light') : 'dark';
    let el = document.getElementById('app-theme');
    if (!el) { el = document.createElement('style'); el.id = 'app-theme'; document.head.appendChild(el); }
    /* крупный масштаб на телефоне: таблица подходов растёт, пока числа в неё помещаются, остальное — дальше */
    const z = ui.zoom / 100, sc = window.screen, wide = sc ? Math.min(sc.width, sc.height) : 400, cap = (cls, w) => { const fit = Math.max(1, wide / w); return z > fit ? '#root .' + cls + '{zoom:' + (fit / z).toFixed(3) + '}' : ''; };
    /* поля страницы с масштабом не растут: место нужнее числам. Крупные числа пошагового режима — такие, чтобы «102,5» было видно целиком */
    const step = Math.min(30, ((Math.min(wide, 448) - 32) / z - 54) / 2 / 2.95);
    const css = 'input[type=date]{color-scheme:' + (vars ? (dark ? 'dark' : 'light') : 'dark') + '}' + (ui.zoom !== 100 ? '#root{zoom:' + z + (z < 1 ? ';--fld-b:' + (16 / z).toFixed(2) + 'px;--fld:var(--fld-b)' : ';--gut:' + (16 / z).toFixed(2) + 'px;--step:' + step.toFixed(1) + 'px') + '}' + cap('sets', 360) + cap('sets-f', 400) + cap('dock', 375) : '');
    if (el.textContent !== css) el.textContent = css;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', vars ? vars['--bg-app'] : '#09090b');
  } catch (e) { quiet(e); }
}
try {
  const s = document.createElement('style');
  s.id = 'app-arrange';
  s.textContent = '.arr{display:flex!important;flex-wrap:wrap;gap:12px;align-items:stretch}.arr>*{margin:0!important;min-width:0;box-sizing:border-box}.arr-host{display:block;flex:none}'
    /* режим расположения: что можно двигать — в пунктирной рамке с лёгкой подложкой и свёрнуто до обзора; закреплённое приглушено */
    + '.arr-edit>.arr-on{max-height:148px;overflow:hidden!important;outline:1.5px dashed var(--accent);outline-offset:2px;border-radius:var(--radius-card);transition:max-height var(--t-open) var(--ease)}'
    + '.arr-edit>.arr-on.arr-sel{max-height:380px;outline-style:solid}.arr-off{opacity:.38;pointer-events:none;transition:opacity var(--dur) var(--ease)}.arr-off.seg{opacity:.75;pointer-events:auto}.arr-edit>.arr-hid>*:not(.arr-host){opacity:.3}'
    + '.arr-tap{position:absolute;inset:0;z-index:5;width:100%;border-radius:inherit;background:linear-gradient(180deg,transparent 60%,var(--bg-card) 100%),var(--accent-soft);animation:fade-in var(--dur) var(--ease)}';
  document.head.appendChild(s);
} catch (e) { quiet(e); }

