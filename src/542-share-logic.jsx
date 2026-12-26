/* ---------- Программа в ссылке ----------
   Программа целиком лежит в самой ссылке после #p= и нигде не хранится. Внутри только название, тренировки, упражнения, шаг веса, отдых и суперсеты:
   веса, записи и заметки не передаются. Упражнение из библиотеки — четыре знака кода, поэтому у друга оно будет на его языке. */
const SHARE_SITE = 'https://gymscope-eta.vercel.app/';
const SHARE_MAX = { days: 7, ex: 40, name: 100 };
const hash36 = (s, n) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).padStart(n, '0').slice(-n); };
const LIB_CODE = {};
LIB.forEach(l => { LIB_CODE[hash36(l.id, 4)] = l; });
const cleanTxt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const b64u = s => { let o = ''; new TextEncoder().encode(s).forEach(b => { o += String.fromCharCode(b); }); return btoa(o).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = s => { const a = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(a, c => c.charCodeAt(0))); };
/* Названия по умолчанию и из каталога передаём так, чтобы у друга они были на его языке: пусто — «Тренировка N», * — «День N», =… — из каталога */
const defDay = i => i18t("Workout") + ' ' + (i + 1);
const tplDays = () => [...new Set(PROG_TPL.flatMap(t => t.split.map(d => d.name)))];
const packDay = (d, i) => { const n = cleanTxt(d.name, SHARE_MAX.name); if (!n || n === defDay(i)) return ''; if (n === i18t("Day {{n}}", { n: i + 1 })) return '*'; const k = tplDays().find(x => i18t(x) === n); return k ? '=' + k : /^[*=]/.test(n) ? ' ' + n : n; };
const openDay = (t, i) => t === '' || t == null ? defDay(i) : t === '*' ? i18t("Day {{n}}", { n: i + 1 }) : t[0] === '=' && tplDays().includes(t.slice(1)) ? i18t(t.slice(1)) : cleanTxt(t, SHARE_MAX.name) || defDay(i);
/* Название готовой программы — тоже на языке друга */
const builtNames = () => ["From the author (for the lazy)", ...PROG_TPL.map(t => t.name)];
const packName = n => { const c = cleanTxt(n, SHARE_MAX.name), k = builtNames().find(x => i18t(x) === c); return k ? '=' + k : c[0] === '=' ? ' ' + c : c; };
const openName = t => t && t[0] === '=' && builtNames().includes(t.slice(1)) ? i18t(t.slice(1)) : cleanTxt(t, SHARE_MAX.name);
const sumOf = s => ['a', 'b', 'c'].map(x => hash36(x + s + x, 7)).join('');
const shareCode = (name, prog) => {
  const F = '\u001f', E = '\u001e', D = '\u001d';
  const days = prog.filter(d => d.exercises.length).slice(0, SHARE_MAX.days).map((d, i) => {
    const ss = [];
    return [packDay(d, i), ...d.exercises.slice(0, SHARE_MAX.ex).map(e => {
      const l = libFor(e), nm = cleanTxt(e.name, SHARE_MAX.name), own = !l || (nm !== l.name && nm !== i18t(l.name));
      const run = ssRunOf(d.exercises, e.id); let g = ''; if (run) { if (!ss.includes(e.ss)) ss.push(e.ss); g = String(ss.indexOf(e.ss) + 1); }
      const step = num(e.step) > 0 && (!l || num(e.step) !== l.step) ? String(num(e.step)) : '', rest = e.restSec > 0 ? String(Math.round(e.restSec)) : '';
      return [l ? hash36(l.id, 4) : '', step, g, rest, own ? nm : ''].join(F).replace(/\u001f+$/, '');
    })].join(E);
  });
  /* внутри — длинная контрольная сумма содержимого, снаружи — короткая от всей строки (её же проверяют прежние версии) */
  const inner = [packName(name), ...days].join(D), body = b64u(['2', sumOf(inner), inner].join(D));
  return body + hash36(body, 4);
};
/* Разбор: { name, prog } или { err }: bad — ссылка повреждена или обрезана, new — нужна более новая версия приложения */
const readShare = code => {
  try {
    const c = String(code || '').replace(/[^A-Za-z0-9_-]/g, ''); if (c.length < 8 || c.length > 40000) return { err: 'bad' };
    const body = c.slice(0, -4); if (hash36(body, 4) !== c.slice(-4)) return { err: 'bad' };
    const raw = unb64u(body), a = raw.split('\u001d'); if (a[0] !== '1' && a[0] !== '2') return { err: 'new' };
    if (a[0] === '2') { const sum = a.splice(1, 1)[0]; if (sum !== sumOf(a.slice(1).join('\u001d'))) return { err: 'bad' }; } /* '1' — ссылки из версий 1.59 и 1.60 */
    const tag = uid(); let unknown = false;
    const prog = a.slice(2, 2 + SHARE_MAX.days).map((t, di) => {
      const p = t.split('\u001e');
      return { id: tag + '-d' + (di + 1), name: openDay(p[0], di), exercises: p.slice(1, 1 + SHARE_MAX.ex).map((x, i) => {
        const [k, step, g, rest, own] = x.split('\u001f'), l = k ? LIB_CODE[k] : null, nm = cleanTxt(own, SHARE_MAX.name);
        if (k && !l) unknown = true;
        const s = num(step), r = Math.round(num(rest));
        return { id: 'x' + tag + di + '-' + i, name: nm || (l ? i18t(l.name) : i18t("New exercise")), step: s > 0 && s <= 50 ? s : l ? l.step : 2.5, note: '', ...(l ? { lib: l.id } : {}), ...(/^\d{1,2}$/.test(g || '') ? { ss: tag + 's' + di + '-' + g } : {}), ...(r > 0 && r <= 900 ? { restSec: r } : {}) };
      }) };
    }).filter(d => d.exercises.length);
    if (unknown) return { err: 'new' };
    if (!prog.length) return { err: 'bad' };
    registerLib(prog);
    return { name: openName(a[1]), prog, origin: originOf(a[1]) };
  } catch (e) { return { err: 'bad' }; }
};
/* Готовая программа, чьё имя стоит в ссылке: '=имя' → её id */
const originOf = t => { if (!t || t[0] !== '=') return ''; const k = t.slice(1); if (k === "From the author (for the lazy)") return 'main'; const x = PROG_TPL.find(p => p.name === k); return x ? x.id : ''; };
const builtProg = id => id === 'main' ? defaultState().program : (PROG_TPL.some(t => t.id === id) ? buildTplProgram(PROG_TPL.find(t => t.id === id)) : null);
const shareKey = e => { const l = libFor(e); return l ? l.id : cleanTxt(e.name, SHARE_MAX.name).toLowerCase(); };
/* Чем программа отличается от готовой с тем же именем: убрано, добавлено, другие названия тренировок, порядок */
const versionDiff = (id, prog) => {
  const o = builtProg(id); if (!o) return null;
  const all = p => p.flatMap(d => d.exercises), left = all(prog).slice(), gone = [];
  all(o).forEach(e => { const i = left.findIndex(x => shareKey(x) === shareKey(e)); if (i >= 0) left.splice(i, 1); else gone.push(exLbl(e)); });
  const names = prog.map((d, i) => o[i] && cleanTxt(o[i].name, 100) !== cleanTxt(d.name, 100) ? [o[i].name, d.name] : null).filter(Boolean);
  const same = o.map(d => d.exercises.map(shareKey).join()).join('|') === prog.map(d => d.exercises.map(shareKey).join()).join('|');
  return gone.length || left.length || names.length || !same ? { gone, came: left.map(exLbl), names, order: !gone.length && !left.length && !same } : null;
};
const diffText = v => { const l = xs => xs.slice(0, 4).join(', ') + (xs.length > 4 ? '…' : ''); return [v.gone.length ? RQ('Убрано: ', 'Removed: ') + l(v.gone) : '', v.came.length ? RQ('Добавлено: ', 'Added: ') + l(v.came) : '', v.names.length ? RQ('Названия: ', 'Names: ') + l(v.names.map(([a, b]) => a + ' → ' + b)) : '', v.order ? RQ('Другой порядок упражнений', 'Different exercise order') : ''].filter(Boolean); };
/* Перед отправкой ссылка читается обратно и сверяется с программой: состав, порядок, названия, шаг, отдых и суперсеты */
const shareFace = pr => JSON.stringify(pr.filter(d => d.exercises.length).map((d, i) => [cleanTxt(d.name, 1000) || defDay(i), d.exercises.map(e => { const l = libFor(e), run = ssRunOf(d.exercises, e.id); return [shareKey(e), cleanTxt(e.name, 1000), num(e.step) > 0 ? num(e.step) : l ? l.step : 2.5, e.restSec > 0 ? Math.round(e.restSec) : 0, run ? run.findIndex(x => x.id === e.id) + '/' + run.length : '']; })]));
const shareOk = (code, prog) => { const r = readShare(code); return !r.err && shareFace(r.prog) === shareFace(prog); };
/* Код из чего угодно: полной ссылки, сообщения со ссылкой или самого кода */
const codeFrom = t => { const s = String(t || ''), m = /[#?&]p=([A-Za-z0-9_-]+)/.exec(s); if (m) return m[1]; const x = s.trim(); return /^[A-Za-z0-9_-]{12,}$/.test(x) ? x : ''; };
/* Свой сайт ссылается сам на себя; из просмотра внутри Claude, с компьютера разработчика и т. п. ссылка ведёт на основной сайт */
const shareUrl = code => { let b = SHARE_SITE; try { if (location.protocol === 'https:' && !/claude/i.test(location.hostname) && topLevel()) b = location.origin + '/'; } catch (e) { quiet(e); } return b + '#p=' + code; };
/* Та же программа уже есть? Сравниваем состав, а не названия */
const progBody = pr => pr.filter(d => d.exercises.length).map(d => d.exercises.map(e => { const l = libFor(e); return l ? l.id : cleanTxt(e.name, 60).toLowerCase(); }).join(',')).join('|');
const sameProg = (st, pr) => { const s = progBody(pr); return [st.progId || 'main', 'main', ...customIds(st), ...PROG_TPL.map(t => t.id)].find(id => progBody(progOf(st, id)) === s) || ''; };
const addShared = (p, id, name, prog) => ({ ...p, programs: { ...(p.programs || {}), [id]: { name, program: prog, cycle: 1, maxCycle: 1, week: 1, day: prog[0].id, plan: {} } } });

/* QR-код: байтовый режим, версии 1–20, коррекция M, а если не помещается — L. Возвращает матрицу или null */
const QR_EC = { M: [[10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16], 0], L: [[7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28], [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8], 1] };
const qrRaw = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return Math.floor(r / 8); };
const gfMul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
const qrMatrix = text => {
  const data = Array.from(new TextEncoder().encode(text)); let v = 0, lv = '', cap = 0;
  for (const [L0, max] of [['M', 13], ['L', 20]]) { for (let i = 1; i <= max && !v; i++) { const c = qrRaw(i) - QR_EC[L0][0][i - 1] * QR_EC[L0][1][i - 1]; if (4 + (i < 10 ? 8 : 16) + data.length * 8 <= c * 8) { v = i; lv = L0; cap = c; } } if (v) break; }
  if (!v) return null;
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(b => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < cap * 8; p ^= 0xec ^ 0x11) put(p, 8);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  /* блоки и коды Рида — Соломона */
  const ec = QR_EC[lv][0][v - 1], nb = QR_EC[lv][1][v - 1], raw = qrRaw(v), short = nb - raw % nb, sl = Math.floor(raw / nb);
  const gen = Array(ec).fill(0); gen[ec - 1] = 1; let root = 1;
  for (let i = 0; i < ec; i++) { for (let j = 0; j < ec; j++) { gen[j] = gfMul(gen[j], root); if (j + 1 < ec) gen[j] ^= gen[j + 1]; } root = gfMul(root, 2); }
  const blocks = []; let k = 0;
  for (let i = 0; i < nb; i++) { const dat = cw.slice(k, k + sl - ec + (i < short ? 0 : 1)); k += dat.length; const rem = Array(ec).fill(0); dat.forEach(b => { const f = b ^ rem.shift(); rem.push(0); gen.forEach((g, j) => { rem[j] ^= gfMul(g, f); }); }); if (i < short) dat.push(-1); blocks.push(dat.concat(rem)); }
  const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach(b => { if (b[i] >= 0) all.push(b[i]); });
  const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(0)), fn = Array.from({ length: n }, () => Array(n).fill(false));
  const set = (x, y, d) => { m[y][x] = d ? 1 : 0; fn[y][x] = true; };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4); } });
  const al = []; if (v > 1) { const c = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (c * 2 - 2)) * 2; for (let p = n - 7; al.length < c - 1; p -= st) al.unshift(p); al.unshift(6); }
  al.forEach((x, i) => al.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const fmt = mask => { const d = (QR_EC[lv][2] << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1); };
  fmt(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3); set(a, c, (b >>> i) & 1); set(c, a, (b >>> i) & 1); } }
  let i = 0;
  for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert; if (!fn[y][x] && i < all.length * 8) { m[y][x] = (all[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = q => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASK[q](x, y) === 0) m[y][x] ^= 1; };
  /* штраф: длинные полосы, квадраты 2×2, ложные метки и перекос цвета */
  const bad = () => {
    let p = 0, dark = 0; const line = f => { for (let a = 0; a < n; a++) { let run = 0, col = -1, s = ''; for (let b = 0; b < n; b++) { const c = f(a, b); s += c; if (c === col) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { col = c; run = 1; } } for (let q = s.indexOf('1011101'); q >= 0; q = s.indexOf('1011101', q + 1)) if (s.slice(q + 7, q + 11) === '0000' || (q >= 4 && s.slice(q - 4, q) === '0000')) p += 40; } };
    line((a, b) => m[a][b]); line((a, b) => m[b][a]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { dark += m[y][x]; if (x + 1 < n && y + 1 < n && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3; }
    return p + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  };
  let best = 0, bp = Infinity; for (let q = 0; q < 8; q++) { flip(q); fmt(q); const p = bad(); if (p < bp) { bp = p; best = q; } flip(q); }
  flip(best); fmt(best);
  return m;
};
