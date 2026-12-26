import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { parseWorkoutCsv } from './load-app.mjs';

const HEVY = 'title,start_time,exercise_title,set_index,set_type,weight_kg,reps';
const STRONG = 'Date,Workout Name,Exercise Name,Set Order,Weight (kg),Reps';
const csv = (...lines) => lines.join('\n');
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} вместо ${b}`);

describe('parseWorkoutCsv: Hevy', () => {
  test('тренировка, упражнения и подходы', () => {
    const out = parseWorkoutCsv(csv(HEVY,
      '"Push","10 Jan 2025, 18:00","Bench Press (Barbell)",0,"warmup",40,10',
      '"Push","10 Jan 2025, 18:00","Bench Press (Barbell)",1,"normal",80.5,8',
      '"Push","10 Jan 2025, 18:00","Chest Dip",0,"normal",,12'));
    assert.deepEqual(out, {
      source: 'Hevy', unit: 'kg', nSets: 3,
      sessions: [{ date: '2025-01-10', title: 'Push', ex: [
        { name: 'Bench Press (Barbell)', sets: [{ w: 40, r: 10, wu: true }, { w: 80.5, r: 8, wu: false }] },
        { name: 'Chest Dip', sets: [{ w: 0, r: 12, wu: false }] },
      ] }],
    });
  });

  test('фунты переводятся в килограммы', () => {
    const out = parseWorkoutCsv(csv(HEVY.replace('weight_kg', 'weight_lbs'), 'A,2025-01-10,Squat,0,normal,220.462,5'));
    assert.equal(out.unit, 'lbs');
    near(out.sessions[0].ex[0].sets[0].w, 100);
  });
});

describe('parseWorkoutCsv: Strong', () => {
  test('основной формат, разминка отмечена W', () => {
    const out = parseWorkoutCsv(csv(STRONG,
      '2025-01-10 18:00:00,Legs,Squat (Barbell),W,60,5',
      '2025-01-10 18:00:00,Legs,Squat (Barbell),1,100,5'));
    assert.equal(out.source, 'Strong');
    assert.deepEqual(out.sessions[0].ex[0].sets, [{ w: 60, r: 5, wu: true }, { w: 100, r: 5, wu: false }]);
  });

  test('разделитель «;» и десятичная запятая', () => {
    const out = parseWorkoutCsv(csv(STRONG.replaceAll(',', ';'), '2025-01-10 18:00:00;Legs;Squat;1;102,5;5'));
    assert.equal(out.sessions[0].ex[0].sets[0].w, 102.5);
  });

  test('колонка Weight без единиц: решает выбор пользователя', () => {
    const t = csv(STRONG.replace('Weight (kg)', 'Weight'), '2025-01-10,Legs,Squat,1,100,5');
    assert.equal(parseWorkoutCsv(t, 'kg').sessions[0].ex[0].sets[0].w, 100);
    near(parseWorkoutCsv(t, 'lbs').sessions[0].ex[0].sets[0].w, 45.359);
  });

  test('единицы из заголовка важнее выбора пользователя', () => {
    const out = parseWorkoutCsv(csv(STRONG, '2025-01-10,Legs,Squat,1,100,5'), 'lbs');
    assert.equal(out.unit, 'kg');
    assert.equal(out.sessions[0].ex[0].sets[0].w, 100);
  });
});

describe('parseWorkoutCsv: колонка Weight Unit', () => {
  const weights = (hint, ...rows) => parseWorkoutCsv(csv('Date,Workout Name,Exercise Name,Set Order,Weight,Weight Unit,Reps',
    ...rows.map(r => `2025-01-10,Legs,Squat,1,${r},5`)), hint).sessions[0].ex[0].sets.map(x => x.w);

  test('единицы из файла важнее выбора пользователя', () => {
    near(weights('kg', '220.462,lbs')[0], 100);
    near(weights('kg', '220.462,LB')[0], 100);
    assert.deepEqual(weights('lbs', '100,kg'), [100]);
  });

  test('в одном файле могут быть и килограммы, и фунты', () => {
    const [a, b] = weights('kg', '100,kg', '220.462,lbs');
    assert.equal(a, 100);
    near(b, 100);
  });

  test('пустая единица: решает выбор пользователя', () => {
    assert.deepEqual(weights('kg', '100,'), [100]);
    near(weights('lbs', '100,')[0], 45.359);
  });
});

describe('parseWorkoutCsv: разбор файла', () => {
  test('BOM, CRLF, кавычки, запятые и переносы внутри полей', () => {
    const out = parseWorkoutCsv('\uFEFF' + [STRONG, '2025-01-10,"Legs, ""heavy""\nday",Squat,1,100,5', ''].join('\r\n'));
    assert.equal(out.sessions[0].title, 'Legs, "heavy"\nday');
  });

  test('строки без даты, упражнения или повторов пропускаются', () => {
    const out = parseWorkoutCsv(csv(STRONG,
      ',Legs,Squat,1,100,5', '2025-01-10,Legs,,1,100,5', '2025-01-10,Legs,Plank,1,0,0',
      '2025-01-10,Legs,Squat,Rest Timer,,', '2025-01-10,Legs,Squat,1,100,5'));
    assert.equal(out.nSets, 1);
    assert.equal(out.sessions[0].ex.length, 1);
  });

  test('тренировки идут по дате, разные названия в один день не смешиваются', () => {
    const out = parseWorkoutCsv(csv(STRONG,
      '2025-02-01,B,Squat,1,100,5', '2025-01-10,A,Squat,1,90,5', '2025-02-01,C,Squat,1,80,5'));
    assert.deepEqual(out.sessions.map(s => s.date + s.title), ['2025-01-10A', '2025-02-01B', '2025-02-01C']);
  });

  test('дата с точками читается как день.месяц.год', () => {
    assert.equal(parseWorkoutCsv(csv(STRONG, '05.02.2025,A,Squat,1,90,5')).sessions[0].date, '2025-02-05');
  });

  test('понятные ошибки: пустой файл и чужой формат', () => {
    assert.throws(() => parseWorkoutCsv(''), /empty/);
    assert.throws(() => parseWorkoutCsv(STRONG), /empty/);
    assert.throws(() => parseWorkoutCsv(csv(STRONG, '2025-01-10,Legs,Squat,1,100,0')), /empty/);
    assert.throws(() => parseWorkoutCsv(csv('a,b', '1,2')), /format/);
    assert.throws(() => parseWorkoutCsv(csv('Exercise Name,Reps', 'Squat,5')), /format/);
  });
});

describe('parseWorkoutCsv: даты через «/»', () => {
  const dates = (...ds) => parseWorkoutCsv(csv(STRONG, ...ds.map(d => `${d},A,Squat,1,90,5`))).sessions.map(s => s.date);

  test('месяц/день/год узнаётся по дню больше 12, и порядок действует на весь файл', () => {
    assert.deepEqual(dates('12/31/2024'), ['2024-12-31']);
    assert.deepEqual(dates('1/5/2025', '1/31/2025 18:00'), ['2025-01-05', '2025-01-31']);
  });

  test('день/месяц/год читается как раньше', () => {
    assert.deepEqual(dates('05/02/2025', '31/01/2025'), ['2025-01-31', '2025-02-05']);
  });

  test('порядок неясен: день/месяц/год', () => {
    assert.deepEqual(dates('05/02/2025'), ['2025-02-05']);
  });

  test('несуществующие даты пропускаются, а не портят импорт', () => {
    assert.deepEqual(dates('31.02.2025', '12.31.2025', '01.03.2025'), ['2025-03-01']);
    assert.deepEqual(dates('31/01/2025', '01/31/2025'), ['2025-01-31']);
  });
});

describe('parseWorkoutCsv: длинные названия упражнений', () => {
  test('подходы упражнения с названием длиннее 80 символов остаются вместе', () => {
    const name = 'x'.repeat(100);
    const { sessions } = parseWorkoutCsv(csv(STRONG, `2025-01-10,A,${name},1,90,5`, `2025-01-10,A,${name},2,95,5`));
    assert.equal(sessions[0].ex.length, 1);
    assert.equal(sessions[0].ex[0].name, 'x'.repeat(80));
    assert.deepEqual(sessions[0].ex[0].sets.map(x => x.w), [90, 95]);
  });
});
