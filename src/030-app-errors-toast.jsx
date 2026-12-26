/* Переключатель тренировок: «Тренировка 1/2/3» на узком экране не превращаются в одинаковые «Трениро…».
   Общее начало названий уходит мелкой строкой наверх, отличие — крупно. */
function daySplit(names) {
  if (!names || names.length < 2) return null;
  const est = names.reduce((a, n) => a + String(n || '').length * 8 + 16, 0);
  const room = (typeof window !== 'undefined' ? Math.min(window.innerWidth, 720) : 400) - 72;
  if (est <= room) return null;
  const ws = names.map(n => String(n || '').trim().split(/\s+/));
  let k = 0;
  while (ws.every(w => w.length > k + 1 && w[k].toLowerCase() === ws[0][k].toLowerCase())) k++;
  if (!k) return null;
  const suf = ws.map(w => w.slice(k).join(' '));
  if (new Set(suf.map(x => x.toLowerCase())).size !== suf.length) return null;
  return { pre: ws[0].slice(0, k).join(' '), suf };
}
/* размер цифр в подходах; мельче --fld нельзя: iPhone увеличит страницу */
const SET_FS = 'max(var(--fld),clamp(16px,4.6vw,17px))', SET_FS_F = 'max(var(--fld),clamp(16px,calc(16px + (100vw - 320px)*.085),22px))';
/* Колонки строки подхода. Вес не уже, чем нужно числу «102,5» при этом размере цифр: место отдают повторы */
const setCols = (n, fs, rir, ok) => n + ' minmax(calc(' + fs + '*2.95 + 6px),1fr) minmax(0,1fr) ' + rir + ' ' + ok;
const SET_COLS = setCols('clamp(26px,8vw,32px)', SET_FS, 'clamp(42px,13vw,56px)', '48px'), SET_COLS_F = setCols('clamp(28px,8vw,36px)', SET_FS_F, 'clamp(44px,14vw,64px)', 'clamp(48px,15vw,56px)');
const APP = { version: '1.82.0', dev: 'DgrD otrYAd', email: 'borys.horlynskyi@gmail.com', tg: 'namorovin' };
const hostedPages = () => { try { return !!document.querySelector('link[rel="manifest"]') && /^https?:$/.test(window.location.protocol); } catch (e) { return false; } };
const copyText = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };
/* ---------- Журнал ошибок: только на устройстве, без записей о тренировках. Пишет window.__logErr из index.html (работает и до запуска приложения) ---------- */
const ERR_KEY = 'diary-errlog';
const logErr = (kind, e, where) => { try { if (window.__logErr) window.__logErr(kind, e, where); } catch (x) { /* журнал не должен ломать приложение */ } };
/* Ожидаемые отказы браузера (отменили окно, нет разрешения, палец уже убран) ошибками не считаются */
const quiet = e => { try { if (!e || /^(NotAllowedError|AbortError|InvalidStateError|NotFoundError|InvalidPointerId|SecurityError|NotSupportedError)$/.test(e.name || '')) return; logErr('quiet', e); } catch (x) { /* см. выше */ } };
const readErr = () => { try { const a = JSON.parse(localStorage.getItem(ERR_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x.m === 'string') : []; } catch (x) { return []; } };
const errTime = t => { const d = new Date(t); return d.toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }) + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function errReport(st, note, extra) {
  const L = ['GymOtrYAd ' + APP.version], a = readErr().slice().reverse(), g = f => { try { return f(); } catch (x) { return '?'; } };
  if (note) L.push('', String(note).trim().slice(0, 600));
  L.push('', g(() => navigator.userAgent), 'screen ' + g(() => window.innerWidth + '×' + window.innerHeight + ' @' + window.devicePixelRatio) + ' · ' + CUR.code + ' · ' + g(() => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'installed' : 'browser'));
  if (st) L.push([st.mode, st.level || 'pro', st.units || 'metric', st.ui && st.ui.theme].filter(Boolean).join(' · ') + ' · ' + g(() => Math.round(JSON.stringify(st).length / 1024)) + ' KB');
  if (extra) L.push('', String(extra).slice(0, 1200));
  L.push('', a.length ? 'log: ' + a.length : 'log: empty');
  a.forEach(x => L.push('[' + x.k + '] ' + new Date(x.t).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' + (x.n > 1 ? ' ×' + x.n : '') + (x.v && x.v !== APP.version ? ' v' + x.v : '') + ' ' + x.m + (x.w ? ' @' + x.w : '') + (x.s ? '\n   ' + x.s : '')));
  return L.join('\n').slice(0, 14000);
}
/* Чат с автором в Telegram с готовым текстом: https://core.telegram.org/api/links (draft_text). Адрес держим короче 8 КБ, длинный хвост журнала
   обрезается, поэтому полный текст заодно копируется. Половинки эмодзи убираем: на них encodeURIComponent падает */
const encText = s => encodeURIComponent(Array.from(String(s)).filter(c => !/^[\uD800-\uDFFF]$/.test(c)).join(''));
const tgUrl = text => { let t = String(text).trim(); while (encText(t).length > 7000) t = t.slice(0, Math.floor(t.length * 0.92)); return 'https://t.me/' + APP.tg + '?text=' + encText(t); };
const tgNote = copied => tpl(copied ? RQ('Открывается чат с {t} в Telegram. Если поле сообщения пустое, вставьте текст: он уже скопирован.', 'Opening a chat with {t} in Telegram. If the message field is empty, paste the text: it is already copied.') : RQ('Открывается чат с {t} в Telegram.', 'Opening a chat with {t} in Telegram.'), { t: '@' + APP.tg });
const toastBus = { fn: null, undo: null, back: null, drop: null };
const notify = m => { if (toastBus.fn) toastBus.fn(m); };
/* Простой режим: только главное. Нет поля — значит продвинутый (у тех, кто уже пользуется приложением) */
const isSimple = st => !!st && st.level === 'simple';
const undoable = m => { if (toastBus.undo) toastBus.undo(m); else notify(m); };
/* весь дневник заменили (сброс, загрузка копии, выход из примера): возвращать запись из прежнего уже некуда */
const dropUndo = () => { if (toastBus.drop) toastBus.drop(); };

/* ---------- Данные ---------- */
const ACCENT = 'var(--accent)';
