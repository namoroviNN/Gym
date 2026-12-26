/* ics: '' — настроено, но файл для календаря ещё не сохранён; дата — когда сохранён; undefined — запись до 1.79, неизвестно */
function normRem(r) {
  const o = r && typeof r === 'object' ? r : {};
  const tm = v => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
  const days = Array.isArray(o.days) ? o.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : [0, 2, 4];
  return { days: [...new Set(days)].sort(), time: tm(o.time) || '18:30', mins: [30, 45, 60, 75, 90, 120].includes(o.mins) ? o.mins : 60, weigh: o.weigh !== false, wDay: Number.isInteger(o.wDay) && o.wDay >= 0 && o.wDay <= 6 ? o.wDay : 0, wTime: tm(o.wTime) || '07:30', ics: typeof o.ics === 'string' ? o.ics : undefined };
}
function buildIcs(rem, title, weighTitle, alarmText, fromDate) {
  const r = normRem(rem);
  const pad2 = n => String(n).padStart(2, '0');
  const [y, mo, d] = fromDate.split('-').map(Number);
  const start0 = new Date(y, mo - 1, d);
  const firstOn = wd => { const t = new Date(start0); const cur = (t.getDay() + 6) % 7; t.setDate(t.getDate() + ((wd - cur + 7) % 7)); return t; };
  const dt = (date, hm, addMin) => { const [h, m] = hm.split(':').map(Number); const t = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m + (addMin || 0)); return t.getFullYear() + pad2(t.getMonth() + 1) + pad2(t.getDate()) + 'T' + pad2(t.getHours()) + pad2(t.getMinutes()) + '00'; };
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GymOtrYAd//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const ev = (uid, date, hm, mins, rule, sum) => {
    L.push('BEGIN:VEVENT', 'UID:' + uid + '@smart-training-diary', 'DTSTAMP:' + stamp, 'DTSTART:' + dt(date, hm), 'DTEND:' + dt(date, hm, mins), 'RRULE:' + rule, 'SUMMARY:' + esc(sum),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(alarmText), 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT');
  };
  if (r.days.length) {
    const first = r.days.map(firstOn).sort((a, b) => a - b)[0];
    ev('workout-' + r.days.join(''), first, r.time, r.mins, 'FREQ=WEEKLY;BYDAY=' + r.days.map(i => ICS_DAYS[i]).join(','), title);
  }
  if (r.weigh) ev('weigh-' + r.wDay, firstOn(r.wDay), r.wTime, 5, 'FREQ=WEEKLY;BYDAY=' + ICS_DAYS[r.wDay], weighTitle);
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
