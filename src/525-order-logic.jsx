/* ---------- Порядок упражнений в тренировке: что даёт каждое место ----------
   Опора: обзор 11 исследований (Nunes и др., 2021): сила растёт лучше в упражнениях, стоящих первыми,
   заметной разницы для роста мышц не нашли. Остальное (спина, техника, отдых мышц) — практические доводы. */
const isMulti = w => isPressW(w) || isRowW(w) || (w.quads >= 60 && w.glutes >= 40) || (w.hams >= 60 && (w.glutes >= 40 || w.lback >= 30)) || (w.glutes >= 60 && (w.hams >= 40 || w.quads >= 40));
/* Свободный вес, стоя, нагрузка на спину: здесь усталость опаснее всего */
const HEAVY_RE = /^(front-|box-)?squat$|deadlift|rack-pull|bent-over-row|pendlay|t-bar|good-morning|overhead-press|push-press|power-clean/;
const musList = ms => { const s = ms.slice(0, 2).map(m => MUSCLES[m]); return (CUR.res === 'de' ? s : s.map(x => x.charAt(0).toLowerCase() + x.slice(1))).join(', '); };
/* Имя для фраз: своих кавычек внутри быть не должно */
const exLbl = e => String(e.name || '').trim().replace(/[«»„“”"]/g, '') || i18t("New exercise");
const orderItem = e => {
  const w = exWeights(e.id, e.name), l = libFor(e);
  if (!w) return { id: e.id, name: exLbl(e), w: null, main: [] };
  const main = Object.keys(w).filter(m => w[m] >= 60).sort((a, b) => w[b] - w[a]);
  const heavy = !!(l && HEAVY_RE.test(l.id));
  return { id: e.id, name: exLbl(e), w, main: main.length ? main : [Object.keys(w).sort((a, b) => w[b] - w[a])[0]], multi: heavy || isMulti(w), heavy };
};
/* Насколько p утомляет главные мышцы c: 2 — сильно, 1 — частично, 0 — нет */
const orderHit = (p, c) => {
  if (!p.w || !c.w) return { lvl: 0, ms: [] };
  const hard = c.main.filter(m => p.w[m] >= 60), soft = c.main.filter(m => p.w[m] >= 30);
  return hard.length ? { lvl: 2, ms: hard } : soft.length ? { lvl: 1, ms: soft } : { lvl: 0, ms: [] };
};
/* Пресс, поясница и хват не главные в приседе или тяге, но держат в них вес */
const orderStab = (p, c) => !p.w || !c.w || p.multi ? '' : c.heavy && /^(abs|obl|lback)$/.test(p.main[0]) ? 'core' : p.main[0] === 'fore' && (isRowW(c.w) || (c.heavy && c.w.hams >= 50)) ? 'grip' : '';
const stabTxt = k => k === 'core' ? RQ('Уставший корпус хуже держит спину в тяжёлых упражнениях.', 'A tired core holds your back worse in heavy lifts.') : RQ('Уставший хват ограничит вес в тягах.', 'A tired grip will limit your pulling weight.');
const orderReview = exs => {
  const xs = (exs || []).map(orderItem), n = xs.length;
  if (!n) return null;
  const f = xs[0], last = xs[n - 1], multis = xs.filter(x => x.multi);
  const pros = [], cons = [], add = (arr, k, t) => { if (!arr.some(x => x.k === k)) arr.push({ k, t }); };
  let pre = null, adj = false, fin = false;
  const rows = xs.map((c, i) => {
    if (!c.w) return { name: c.name, t: RQ('Не связано с мышцами, поэтому оценить место нельзя.', 'Not linked to muscles, so its place can\'t be judged.') };
    const m = musList(c.main);
    if (i === 0) return { name: c.name, t: c.multi ? RQ('Первым: сил больше всего, а базовому упражнению они нужнее.', 'First: you are freshest, and a compound lift needs that most.') : tpl(RQ('Первым: лучшие силы идут сюда: {m}.', 'First: your best effort goes here: {m}.'), { m }) };
    let hit = { lvl: 0, ms: [] }, by = null;
    for (let j = i - 1; j >= 0; j--) { const h = orderHit(xs[j], c); if (h.lvl > hit.lvl) { hit = h; by = xs[j]; } }
    const a = by && by.name, hm = musList(hit.ms);
    if (orderHit(xs[i - 1], c).lvl) adj = true;
    if (hit.lvl === 2) {
      if (by.multi && !c.multi) { fin = true; return { name: c.name, t: tpl(RQ('Догружает после упражнения «{a}»: {m}. Вес ниже, чем на свежие силы, и это нормально.', 'Finishes off after “{a}”: {m}. The weight will be lower than when fresh, and that is fine.'), { a, m: hm }) }; }
      if (!by.multi && c.multi) {
        if (!pre) pre = [by, c];
        add(cons, 'pre:' + by.id + ':' + c.id, tpl(RQ('«{a}» стоит раньше базового упражнения «{b}» и заранее утомляет: {m}. Из-за этого в базовом вы поднимете меньше.', '“{a}” comes before the compound “{b}” and tires in advance: {m}. You will lift less in “{b}”.'), { a, b: c.name, m: hm }));
      } else add(cons, 'same:' + by.id + ':' + c.id, tpl(RQ('«{a}» и «{b}» нагружают одно и то же: {m}. На второе останется меньше сил.', '“{a}” and “{b}” load the same muscles: {m}. The second one gets less of your strength.'), { a, b: c.name, m: hm }));
      return { name: c.name, t: tpl(RQ('Уже устали в упражнении «{a}»: {m}. Вес или повторы будут ниже, чем на свежие силы.', 'Already worked in “{a}”: {m}. Weight or reps will be lower than when fresh.'), { a, m: hm }) };
    }
    if (hit.lvl === 1) return { name: c.name, t: tpl(RQ('Уже немного поработали в упражнении «{a}»: {m}. Вес может быть чуть ниже.', 'Partly worked in “{a}”: {m}. The weight may be slightly lower.'), { a, m: hm }) };
    if (i === n - 1 && n > 2) return { name: c.name, t: tpl(RQ('В конце: {m}. Мышца ещё свежая, мешает только общая усталость.', 'At the end: {m}. The muscle is still fresh, only overall fatigue gets in the way.'), { m }) };
    return { name: c.name, t: tpl(RQ('Работает другое: {m}. Предыдущие мышцы в это время отдыхают.', 'Different muscles: {m}. The previous ones rest in the meantime.'), { m }) };
  });
  if (n === 1) return { n, rows, pros, cons, title: RQ('Одно упражнение: порядок не важен', 'One exercise: the order doesn\'t matter'), alt: '', pre: false };
  const firstMultiAt = xs.findIndex(x => x.multi);
  if (f.multi) add(pros, 'first', tpl(RQ('Базовое упражнение «{a}» стоит первым: сил больше всего, и сила в нём растёт быстрее', 'The compound “{a}” comes first: you are fresh, so its strength grows fastest'), { a: f.name }));
  else if (f.w) add(pros, 'first', tpl(RQ('Первым стоит «{a}», поэтому в приоритете: {m}', 'Starting with “{a}” gives priority to: {m}'), { a: f.name, m: musList(f.main) }));
  if (n > 2 && !adj && xs.every(x => x.w)) add(pros, 'alt', RQ('Соседние упражнения нагружают разные мышцы: одна работает, другая отдыхает', 'Neighbouring exercises load different muscles: one works while the other rests'));
  if (fin && !pre) add(pros, 'fin', RQ('Изолирующие идут после базовых и догружают уже поработавшие мышцы', 'Isolation work follows the compounds and finishes off muscles that already worked'));
  xs.forEach((x, i) => { if (x.heavy && i >= 2) add(cons, 'late:' + x.id, tpl(RQ('Тяжёлое упражнение «{a}» стоит не в начале: вес будет ниже, а техника и спина требуют больше внимания', 'The heavy “{a}” isn\'t near the start: expect less weight and watch your form and back'), { a: x.name })); });
  xs.forEach((c, i) => { const p = xs.slice(0, i).find(x => orderStab(x, c)); if (p) add(cons, 'stab:' + p.id + ':' + c.id, tpl(RQ('«{a}» стоит раньше, чем «{b}».', '“{a}” comes before “{b}”.'), { a: p.name, b: c.name }) + ' ' + stabTxt(orderStab(p, c))); });
  if (last.w && n > 2 && !cons.some(x => x.k === 'late:' + last.id)) add(cons, 'last:' + last.id, tpl(RQ('Меньше всего сил остаётся на упражнение «{a}» ({m}). Если это ваш приоритет, поставьте его раньше', '“{a}” ({m}) gets the least energy. If it is your priority, move it earlier'), { a: last.name, m: musList(last.main) }));
  let alt = '';
  if (pre) alt = tpl(RQ('Поставьте «{b}» раньше, чем «{a}»: в базовом вы поднимете больше, на изолирующее останется меньше сил.', 'Put “{b}” before “{a}”: you will lift more in the compound and have less left for the isolation work.'), { a: pre[0].name, b: pre[1].name });
  else if (last.w && f.w) {
    alt = tpl(RQ('Если «{x}» поставить первым, сила в этом упражнении будет расти быстрее, а в упражнении «{f}» — медленнее.', 'Put “{x}” first: its strength will grow faster, while “{f}” will progress more slowly.'), { x: last.name, f: f.name });
    const hurt = xs.slice(0, -1).find(c => c.multi && orderHit(last, c).lvl > 0);
    const stab = xs.slice(0, -1).map(c => orderStab(last, c)).find(Boolean);
    if (stab) alt += ' ' + stabTxt(stab);
    if (hurt) alt += ' ' + tpl(RQ('К тому же перед упражнением «{b}» уже устанут: {m}.', 'It would also pre-tire for “{b}”: {m}.'), { b: hurt.name, m: musList(orderHit(last, hurt).ms) });
  }
  const title = pre ? RQ('Изолирующее стоит раньше базового', 'An isolation exercise comes before a compound')
    : f.multi ? RQ('Сначала базовое, пока есть силы', 'Compound first, while you are fresh')
    : firstMultiAt > 0 ? RQ('Базовое упражнение стоит не первым', 'The compound exercise isn\'t first')
    : RQ('Только изолирующие: первым ставьте важное', 'Isolation only: put your priority first');
  return { n, rows, pros, cons, title, alt, pre: !!pre };
};
/* Что дала правка дня: перестановка, добавление, удаление, замена */
const orderDiff = (was, now) => {
  const A = was.map(e => e.id), B = now.map(e => e.id), out = [];
  const nm = (arr, id) => (arr.find(e => e.id === id) || {}).name || '', lb = (arr, id) => exLbl({ name: nm(arr, id) });
  const gone = A.filter(x => !B.includes(x)), came = B.filter(x => !A.includes(x));
  if (gone.length === 1 && came.length === 1 && A.length === B.length && A.indexOf(gone[0]) === B.indexOf(came[0])) out.push(tpl(RQ('«{a}» заменено на «{b}»', '“{a}” replaced with “{b}”'), { a: lb(was, gone[0]), b: lb(now, came[0]) }) + '.');
  else {
    came.slice(0, 2).forEach(id => { const it = orderItem(now.find(e => e.id === id)); out.push(tpl(RQ('Добавлено «{a}».', 'Added “{a}”.'), { a: it.name }) + (it.w ? ' ' + tpl(RQ('Нагружает: {m}.', 'Trains: {m}.'), { m: musList(it.main) }) : '')); });
    gone.slice(0, 2).forEach(id => { const it = orderItem(was.find(e => e.id === id)); const left = it.main.filter(m => !now.some(e => (exWeights(e.id, e.name) || {})[m] >= 60)); out.push(tpl(RQ('Убрано «{a}».', 'Removed “{a}”.'), { a: it.name }) + (it.w && left.length ? ' ' + tpl(RQ('В этот день больше не нагружается: {m}.', 'No longer trained that day: {m}.'), { m: musList(left) }) : '')); });
  }
  if (!gone.length && !came.length && A.join() !== B.join()) {
    /* переставлено то, без чего оба порядка совпадают; из двух соседей берём поднявшееся */
    const same = id => A.filter(x => x !== id).join() === B.filter(x => x !== id).join();
    const c = A.filter(same), id = c.find(x => B.indexOf(x) < A.indexOf(x)) || c[0];
    if (id) {
      const up = B.indexOf(id) < A.indexOf(id), p = [A.indexOf(id) + 1, B.indexOf(id) + 1];
      out.push(tpl(up ? RQ('«{a}» теперь раньше ({x} → {y}): сил на это упражнение больше, вес или повторы могут вырасти.', '“{a}” is earlier ({x} → {y}): more energy for it, so weight or reps may go up.') : RQ('«{a}» теперь позже ({x} → {y}): на это упражнение останется меньше сил.', '“{a}” is later ({x} → {y}): less energy is left for it.'), { a: lb(now, id), x: p[0], y: p[1] }));
      const sh = B.filter(x => x !== id && (up ? B.indexOf(x) > A.indexOf(x) : B.indexOf(x) < A.indexOf(x))).map(x => (CUR.res === 'de' ? '„' + lb(now, x) + '“' : CUR.res === 'ru' ? '«' + lb(now, x) + '»' : '“' + lb(now, x) + '”'));
      if (sh.length) out.push(tpl(up ? RQ('Сдвинулось ниже: {l}. Сюда дойдёт меньше сил.', 'Moved down: {l}. There will be less energy for it.') : RQ('Поднялось выше: {l}. Сюда дойдёт больше сил.', 'Moved up: {l}. There will be more energy for it.'), { l: sh.slice(0, 3).join(', ') + (sh.length > 3 ? '…' : '') }));
    }
  }
  if (!out.length) return null;
  const ra = orderReview(was), rb = orderReview(now), k = r => (r ? r.cons : []).filter(x => !x.k.startsWith('last:')), ks = r => k(r).map(x => x.k);
  return { text: out, worse: k(rb).filter(x => !ks(ra).includes(x.k)).map(x => x.t).slice(0, 2), better: k(ra).filter(x => !ks(rb).includes(x.k) && x.k.split(':').slice(1).every(id => B.includes(id))).map(x => x.t).slice(0, 2) };
};
/* Что дала правка всей программы: какие плюсы и минусы появились или ушли. Та же фраза с другим числом — не разница,
   с другим списком мышц — «теперь», а не пара «появился» и «ушёл» */
const reviewDiff = (a, b) => {
  if (!a || !b) return null;
  const k = s => (/^\D{8,}/.exec(s) || [s])[0].replace(/\d+/g, '#').trim();
  const kin = (x, y) => { const p = s => s.split(':')[0]; return (x.includes(':') && p(x) === p(y)) || x.slice(-18) === y.slice(-18); };
  const miss = (x, y) => x.filter(s => !y.some(z => k(z) === k(s)));
  const pn = miss(b.prosAll, a.prosAll), pg = miss(a.prosAll, b.prosAll), cn = miss(b.consAll, a.consAll), cg = miss(a.consAll, b.consAll);
  const o = { proNew: pn.filter(x => !pg.some(y => kin(x, y))), proGone: pg.filter(x => !pn.some(y => kin(x, y))), conNew: cn.filter(x => !cg.some(y => kin(x, y))), conGone: cg.filter(x => !cn.some(y => kin(x, y))) };
  o.now = [...pn.filter(x => !o.proNew.includes(x)), ...cn.filter(x => !o.conNew.includes(x))];
  return Object.values(o).some(x => x.length) ? o : null;
};

