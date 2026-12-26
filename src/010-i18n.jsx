
const { useState, useEffect, useRef, useMemo, useLayoutEffect } = React;
const KEY = 'smart-training-diary-v1';

/* ---------- i18n: i18next (CDN) + запасной мини-движок с тем же API ---------- */
const LANG_KEY = 'smart-training-diary-lang';
/* Языки с готовым переводом. Чтобы добавить язык: положить locales/<res>.json и дописать строку сюда. code: код Apple, res: файл locales/<res>.json (региональные варианты делят один файл),
   native: название на самом языке, en: английское имя для поиска. Список правится в одном месте. */
const LANGS = [
  ['ru', 'ru', 'Русский', 'Russian'], ['en-US', 'en', 'English', 'English'], ['de', 'de', 'Deutsch', 'German']
].map(([code, res, native, en]) => ({ code, res, native, en, rtl: /^(ar|he)(-|$)/.test(code) }));
/* файлы, в которых перевод готов; остальные показывают английский (fallback) */
const READY_RES = new Set(/*__READY__*/[]);
const RES = { ru: /*__RES_RU__*/{}, en: /*__RES_EN__*/{}, de: /*__RES_DE__*/{} };
let CUR = LANGS.find(x => x.code === 'ru');
let OVERRIDE = null;
const LANG_SUBS = new Set();

const miniI18n = () => {
  const bundles = {};
  let lng = 'en';
  const rule = (l, n) => { try { return new Intl.PluralRules(l).select(n); } catch (e) { return n === 1 ? 'one' : 'other'; } };
  const pick = (l, key, v) => {
    const b = bundles[l];
    if (!b) return undefined;
    if (v && v.count != null) {
      const k = key + '_' + rule(l, Number(v.count));
      if (b[k] != null) return b[k];
      if (b[key + '_other'] != null) return b[key + '_other'];
    }
    return b[key] != null ? b[key] : undefined;
  };
  const chain = l => { const c = [l]; const i = String(l).indexOf('-'); if (i > 0) c.push(l.slice(0, i)); c.push('en'); return c; };
  return {
    isMini: true,
    init(o) { Object.keys(o.resources || {}).forEach(l => { bundles[l] = Object.assign({}, o.resources[l].translation); }); lng = o.lng || 'en'; },
    t(key, v) {
      const use = (v && v.lng) || lng;
      let s;
      for (const l of chain(use)) { s = pick(l, key, v); if (s != null) break; }
      if (s == null) s = key;
      return s;
    },
    changeLanguage(l) { lng = l; return Promise.resolve(); },
    addResourceBundle(l, ns, res) { bundles[l] = Object.assign(bundles[l] || {}, res); },
    hasResourceBundle(l) { return !!bundles[l]; }
  };
};
let i18n = null;
try {
  const lib = typeof window !== 'undefined' ? window.i18next : null;
  i18n = lib && lib.createInstance ? lib.createInstance() : miniI18n();
  i18n.init({
    lng: 'en', fallbackLng: 'en', resources: { en: { translation: RES.en }, ru: { translation: RES.ru }, de: { translation: RES.de } },
    keySeparator: false, nsSeparator: false, interpolation: { escapeValue: false }, returnNull: false, initImmediate: false
  });
} catch (e) {
  try { i18n = miniI18n(); i18n.init({ lng: 'en', resources: { en: { translation: RES.en }, ru: { translation: RES.ru }, de: { translation: RES.de } } }); } catch (e2) { i18n = null; }
}
/* ключ = английский текст: если перевода нет, показывается он сам; {{x}} подставляется в любом случае */
const i18t = (key, v) => {
  try {
    let s = i18n ? i18n.t(key, OVERRIDE ? Object.assign({}, v, { lng: OVERRIDE }) : v) : key;
    if (typeof s !== 'string') s = String(key);
    if (v && s.indexOf('{{') >= 0) s = s.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => v[k] != null ? String(v[k]) : m);
    return s;
  } catch (e) { return String(key); }
};
const i18p = (key, n, v) => i18t(key, Object.assign({}, v, { count: n }));
/* отчёт для AI-тренера и CSV остаются на русском независимо от языка интерфейса */
/* Перевод названий программы: известные названия (из словаря приложения) переводятся между русским и английским; свои названия не трогаются */
/* Названия из словаря приложения переводятся между всеми встроенными языками: любое известное название → английский ключ → нужный язык */
let RU2EN = null;
const ru2en = () => { if (!RU2EN) { RU2EN = {}; ['ru', 'de'].forEach(l => { const R = RES[l] || {}; Object.keys(R).forEach(k => { const v = R[k]; if (typeof v === 'string' && !(v in RU2EN) && !/_(one|other|few|many)$/.test(k)) RU2EN[v] = k; }); }); } return RU2EN; };
const trName = (name, target) => {
  const n = String(name == null ? '' : name);
  if (!n) return n;
  const key = ru2en()[n] || n;
  if (target === 'en') return key;
  const R = RES[target];
  return R && typeof R[key] === 'string' ? R[key] : (key !== n ? key : n);
};
const trProgram = (pr, target) => (Array.isArray(pr) ? pr : []).map(d => ({ ...d, name: trName(d.name, target), exercises: (d.exercises || []).map(e => ({ ...e, name: trName(e.name, target), ...(prevOf(e).length ? { prev: prevOf(e).map(x => ({ ...x, name: trName(x.name, target) })) } : {}), ...(Array.isArray(e.subs) ? { subs: e.subs.map(x => ({ ...x, name: trName(x.name, target) })) } : {}) })) }));
function translateNames(state, target) {
  const programs = {};
  Object.keys(state.programs || {}).forEach(k => { const v = state.programs[k]; programs[k] = v && Array.isArray(v.program) ? { ...v, program: trProgram(v.program, target) } : v; });
  return { ...state, program: trProgram(state.program, target), programs };
}
function countUntranslated(state, target) {
  let n = 0;
  const walk = pr => (pr || []).forEach(d => { if (trName(d.name, target) !== d.name) n++; (d.exercises || []).forEach(e => { if (trName(e.name, target) !== e.name) n++; }); });
  walk(state.program);
  Object.keys(state.programs || {}).forEach(k => { const v = state.programs[k]; if (v) walk(v.program); });
  return n;
}
const inRu = fn => { const p = OVERRIDE; OVERRIDE = 'ru'; try { return fn(); } finally { OVERRIDE = p; } };

const locCache = {};
const LOC = () => {
  const c = OVERRIDE ? 'ru-RU' : CUR.code;
  if (locCache[c]) return locCache[c];
  let out = 'en';
  try {
    const base = c.split('-')[0];
    const cand = /^(ar|hi|th)$/.test(base) ? c + '-u-nu-latn' : c;
    out = Intl.NumberFormat.supportedLocalesOf([cand]).length ? cand : 'en';
  } catch (e) { out = 'en'; }
  return (locCache[c] = out);
};
const weekdayShort = d => { try { return new Date(2024, 0, 1 + d).toLocaleDateString(LOC(), { weekday: 'short' }); } catch (e) { return String(d + 1); } };

/* немецкий в сборке для Vercel грузится отдельным файлом только при выборе языка; в одиночном файле он встроен */
const loadedRes = { en: true, ru: true, de: Object.keys(RES.de).length > 0 };
const loadRes = async res => {
  if (loadedRes[res] || !i18n) return true;
  try {
    const url = (typeof window !== 'undefined' && window.__LOCALE_URL && window.__LOCALE_URL[res]) || ('locales/' + res + '.json');
    const r = await fetch(url);
    if (!r.ok) return false;
    const data = await r.json();
    const flat = {};
    Object.keys(data).forEach(k => { if (typeof data[k] === 'string' && k.indexOf('@@') !== 0) flat[k] = data[k]; });
    i18n.addResourceBundle(res, 'translation', flat, true, true);
    RES[res] = Object.assign(RES[res] || {}, flat);
    loadedRes[res] = true;
    return true;
  } catch (e) { return false; }
};
const applyDoc = e => { try { const el = document.documentElement; el.setAttribute('lang', e.code); el.setAttribute('dir', e.rtl ? 'rtl' : 'ltr'); } catch (err) { quiet(err); } };
const setLanguage = (code, save) => {
  const e = LANGS.find(x => x.code === code) || LANGS.find(x => x.code === 'en-US');
  const finish = () => {
    CUR = e;
    try { if (i18n) i18n.changeLanguage(e.res); } catch (err) { quiet(err); }
    applyDoc(e);
    if (save !== false) { try { localStorage.setItem(LANG_KEY, e.code); } catch (err) { quiet(err); } }
    LANG_SUBS.forEach(fn => { try { fn(); } catch (err) { quiet(err); } });
  };
  if (loadedRes[e.res] || !i18n) { finish(); return Promise.resolve(); }
  return loadRes(e.res).then(finish, finish);
};
const matchLang = raw => {
  const p = String(raw || '').replace(/_/g, '-').toLowerCase().split('-');
  const full = p.join('-');
  const has = c => LANGS.some(x => x.code === c);
  const hit = LANGS.find(x => x.code.toLowerCase() === full);
  if (hit) return hit.code;
  let base = p[0];
  const rest = p.slice(1);
  if (base === 'nb' || base === 'nn') base = 'no';
  if (base === 'iw') base = 'he';
  if (base === 'in') base = 'id';
  let cand = null;
  if (base === 'zh') cand = rest.includes('hant') || rest.some(x => /^(tw|hk|mo)$/.test(x)) ? 'zh-Hant' : 'zh-Hans';
  else if (base === 'es') cand = rest.some(x => /^(mx|ar|cl|co|pe|ve|ec|gt|cu|bo|do|hn|py|sv|ni|cr|pa|uy|pr|us|419)$/.test(x)) ? 'es-MX' : 'es-ES';
  else if (base === 'pt') cand = rest.includes('pt') ? 'pt-PT' : 'pt-BR';
  else if (base === 'en') cand = rest.some(x => /^(gb|ie|nz|za|in)$/.test(x)) ? 'en-GB' : rest.includes('au') ? 'en-AU' : rest.includes('ca') ? 'en-CA' : 'en-US';
  else if (base === 'fr') cand = rest.includes('ca') ? 'fr-CA' : 'fr-FR';
  if (cand && has(cand)) return cand;
  const b = LANGS.find(x => x.code.split('-')[0].toLowerCase() === base);
  return b ? b.code : null;
};
/* порядок: сохранённый выбор → уже существующая установка остаётся на русском → язык устройства → английский */
const detectLang = () => {
  try { const s = localStorage.getItem(LANG_KEY); if (s && LANGS.some(x => x.code === s)) return s; } catch (e) { quiet(e); }
  try { if (localStorage.getItem(KEY)) return 'ru'; } catch (e) { quiet(e); }
  let list = [];
  try { list = (navigator.languages && navigator.languages.length ? Array.from(navigator.languages) : [navigator.language]).filter(Boolean); } catch (e) { quiet(e); }
  for (const raw of list) { const c = matchLang(raw); if (c) return c; }
  return 'en-US';
};
const useLang = () => {
  const [, bump] = useState(0);
  useEffect(() => { const fn = () => bump(x => x + 1); LANG_SUBS.add(fn); return () => { LANG_SUBS.delete(fn); }; }, []);
  return CUR.code;
};
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const L10 = (id, en) => { const a = [id]; Object.defineProperty(a, 1, { get: () => i18t(en), enumerable: true }); return a; };


