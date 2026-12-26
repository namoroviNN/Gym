import test from 'node:test';
import assert from 'node:assert/strict';
import { sleepHours, sleepAvg } from './load-app.mjs';

test('длительность сна понимается в разных записях', () => {
  const cases = { '7 ч 30 мин': 7.5, '7ч30': 7.5, '7,5': 7.5, '7.5 ч': 7.5, '7:30': 7.5, '7 h 30 min': 7.5, '7,5 Std.': 7.5, '7 часов': 7, '8 часов, 2 раза вставал': 8, '450 мин': 7.5, '23:30–7:00': 7.5, '23-7': 8, '7–8 ч': 7.5, '7-8': 7.5, '7 с половиной': 7.5, '7½': 7.5, '6': 6, 'спал 4': 4, '~7': 7, '6 ч и 45 мин': 6.75 };
  for (const [s, h] of Object.entries(cases)) assert.equal(sleepHours(s), h, s);
});

test('то, что не похоже на длительность, не считается', () => {
  for (const s of ['', null, 'плохо', '8 из 10', '3 раза просыпался', '23:30', '80%', '0']) assert.equal(sleepHours(s), null, String(s));
});

test('в комментарии засчитывается только число с часами', () => {
  assert.equal(sleepHours('спал 6 ч, вставал 2 раза', true), 6);
  assert.equal(sleepHours('встал в 6:30', true), null);
  assert.equal(sleepHours('проснулся 3 раза', true), null);
});

test('среднее по дням: сон одного дня складывается, чужие виды и дни вне срока не входят', () => {
  const n = (date, amount, tag = 'sleep') => ({ date, amount, tag, text: '' });
  const a = [n('2026-12-24', '7'), n('2026-12-25', '6 ч'), n('2026-12-25', '1 ч'), n('2026-12-26', '8:30'), n('2026-12-26', 'хорошо'), n('2026-12-26', '20 мин', 'sauna'), n('2026-12-10', '3')];
  assert.deepEqual(sleepAvg(a, '2026-12-20', '2026-12-26'), { h: 7.5, n: 3 });
  assert.equal(sleepAvg([n('2026-12-26', 'хорошо')], '2026-12-20', '2026-12-26'), null);
  assert.equal(sleepAvg(undefined, '2026-12-20', '2026-12-26'), null);
});
