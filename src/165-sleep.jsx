/* ---------- Сон из заметок «Вне зала» ----------
   Длительность вписывают как угодно: «7 ч 30 мин», «7:30», «7,5», «450 мин», «23:00–7:00», «7–8».
   Возвращает часы или null, если это не похоже на длительность сна. */
function sleepHours(text, free) {
  const s = String(text == null ? '' : text).toLowerCase().replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\s*½/g, '$1.5').replace(/(\d+)\s+с половиной/g, '$1.5');
  const ok = h => (h > 0 && h <= 16 ? h : null), n = parseFloat;
  let m = s.match(/(\d+(?:\.\d+)?)\s*(?:ч|h|std|stund)[а-яёa-z]*\.?\s*(?:(?:и|and|und)\s+)?(?:(\d{1,2})\s*(?:м|m|$))?/);
  if (m && !/\d\s*[-–—]\s*$/.test(s.slice(0, m.index))) return ok(n(m[1]) + (m[2] ? n(m[2]) / 60 : 0));
  if (free) return null; /* в комментарии верим только числу с «ч»: там бывает и «проснулся 3 раза» */
  m = s.match(/(\d{1,2}):(\d{2})\s*(?:[-–—]|до|to|bis)\s*(\d{1,2}):(\d{2})/);
  if (m) return ok(((n(m[3]) * 60 + n(m[4]) - n(m[1]) * 60 - n(m[2]) + 1440) % 1440) / 60);
  m = s.match(/(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)/);
  if (m) { const a = n(m[1]), b = n(m[2]); return a < b ? ok((a + b) / 2) : a >= 18 && a <= 24 && b <= 12 ? ok(b + 24 - a) : null; }
  m = s.match(/(\d{1,2}):(\d{2})/);
  if (m) return ok(n(m[1]) + n(m[2]) / 60);
  m = s.match(/(\d+)\s*(?:м|m)/);
  if (m) return ok(n(m[1]) / 60);
  m = s.match(/^\s*[~≈]?\s*(\d+(?:\.\d+)?)\s*(?:$|[.;,(])/) || s.match(/^\D*\s(\d+(?:\.\d+)?)\s*$/);
  return m ? ok(n(m[1])) : null;
}
const noteSleep = n => (n.amount ? sleepHours(n.amount) : sleepHours(n.text, true));
/* Среднее за дни from…to: несколько записей одного дня складываются (ночь и дневной сон). null, если часов нигде нет */
function sleepAvg(notes, from, to) {
  const by = {};
  (notes || []).forEach(n => {
    if (!n || n.tag !== 'sleep' || !(n.date >= from && n.date <= to)) return;
    const h = noteSleep(n);
    if (h != null) by[n.date] = Math.min(24, (by[n.date] || 0) + h);
  });
  const v = Object.values(by);
  return v.length ? { h: v.reduce((t, x) => t + x, 0) / v.length, n: v.length } : null;
}
function fmtHours(h) {
  const t = Math.round(h * 60), H = Math.floor(t / 60), M = t % 60;
  return (H ? tpl(RQ('{h} ч', '{h} h'), { h: H }) : '') + (H && M ? ' ' : '') + (M || !H ? tpl(RQ('{m} мин', '{m} min'), { m: M }) : '');
}
/* Подпись к виду заметки в разборе недели: у сна часы, у остального число записей */
const noteSum = (r, t) => {
  const tg = TAGS.find(x => x.id === t), name = tg ? tg.name : t;
  if (t === 'sleep' && r.sleep) return name + ': ' + (r.sleep.n > 1 ? RQ('в среднем ', 'average ') : '') + fmtHours(r.sleep.h);
  return name + ': ' + tpl(RQ('записей {n}', 'entries {n}'), { n: r.notes[t] });
};
