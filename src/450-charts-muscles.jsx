function BarsChart({ cur, prev, hasPrev }) {
  const max = Math.max(1, ...cur, ...(hasPrev ? prev : [0]));
  const H = 96, base = 116, n = Math.max(3, WEEKS.length), gw = 320 / n, bw = Math.min(34, (gw - (n > 5 ? 12 : 22)) / 2 - 3), two = hasPrev, fs = n > 4 ? 9 : n > 3 ? 10 : 11, im = UNIT.sys === 'imperial';
  /* единица одна на весь график: тонны, а если всё меньше тонны, то кг; в фунтах привычное «k» */
  const big = max * (im ? KG_LBS : 1) >= 1000, lab = v => { const x = im ? v * KG_LBS : v; return big ? fmtN(n > 5 ? Math.round(x / 1000) : Math.round(x / 100) / 10) + (im ? 'k' : RQ(' т', ' t')) : fmtN(Math.round(x)); };
  return (
    <svg viewBox="0 0 320 140" className="w-full" role="img" aria-label={i18t("Weekly volume: current and previous cycle")}>
      <line x1="0" y1={base} x2="320" y2={base} strokeWidth="1" style={{ stroke: 'var(--border-subtle)' }} />
      {WEEKS.map((w, i) => {
        const cx = gw * i + gw / 2;
        const hc = cur[i] / max * H, hp = prev[i] / max * H;
        return (
          <g key={i}>
            {two && <rect x={cx - bw - 3} y={base - hp} width={bw} height={Math.max(hp, 0)} rx="6" style={{ fill: 'var(--accent-low)' }} />}
            <rect x={two ? cx + 3 : cx - bw / 2} y={base - hc} width={bw} height={Math.max(hc, 0)} rx="6" style={{ fill: 'var(--accent)' }} />
            {hasPrev && prev[i] > 0 && <text x={cx - bw / 2 - 3} y={base - hp - 5} textAnchor="middle" fontSize={fs} style={{ fill: 'var(--text-secondary)' }}>{lab(prev[i])}</text>}
            {cur[i] > 0 && <text x={two ? cx + bw / 2 + 3 : cx} y={base - hc - 5} textAnchor="middle" fontSize={fs} fontWeight="600" style={{ fill: 'var(--text-primary)' }}>{lab(cur[i])}</text>}
            <text x={cx} y="134" textAnchor="middle" fontSize="11" style={{ fill: 'var(--text-secondary)' }}>{n > 4 ? w.n : i18t("Week") + ' ' + w.n}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Карта мышц ---------- */
const MUSCLES = new Proxy({ chest: "Chest", fdelt: "Front delts", sdelt: "Side delts", rdelt: "Rear delts", biceps: "Biceps", fore: "Forearms", triceps: "Triceps", lats: "Lats", upback: "Upper back", lback: "Lower back", abs: "Abs", quads: "Quads", hams: "Hamstrings", glutes: "Glutes", calves: "Calves", traps: "Traps", obl: "Obliques", add: "Inner thigh", abd: "Outer hip" }, { get: (t, k) => typeof t[k] === 'string' ? i18t(t[k]) : t[k] });
const EX_MUSCLES = {
  e1: { lats: 100, upback: 100, rdelt: 50, biceps: 50 },
  e2: { calves: 100 },
  e3: { triceps: 100 }, e11: { triceps: 100 }, e12: { biceps: 100, fore: 60 }, e13: { quads: 100 },
  e4: { chest: 100, triceps: 60, fdelt: 40 },
  e5: { rdelt: 100, upback: 50 },
  e6: { calves: 100 },
  e14: { calves: 100 },
  e7: { chest: 100, fdelt: 30 },
  e8: { quads: 100, glutes: 50 },
  e9: { sdelt: 100 },
  e10: { hams: 100, glutes: 60, lback: 40 },
};
const KW = [
  [/(сведен|приведен)[а-яё]* (ног|бед)|adduct|adduktor/, { glutes: 30, hams: 30 }],
  [/отведен[а-яё]* (ног|бед)|hip abduct|abduktion|abduktor/, { glutes: 100 }],
  [/кист(и|ей|ями|ях)(?![а-я])|запяст|предплеч|эспандер|wrist|forearm|handgelenk|unterarm/, { fore: 100 }],
  [/зоттман|zottman/, { biceps: 100, fore: 70 }],
  [/фермер|farmer/, { upback: 100, abs: 60, fore: 70 }],
  [/румын|становая|deadlift/, { hams: 100, glutes: 60, lback: 40 }],
  [/присед|squat|выпад|жим ног|разгибан[а-яё]* ног|гакк/, { quads: 100, glutes: 50 }],
  [/икр|носк|calf/, { calves: 100 }],
  [/ягодичн|мост/, { glutes: 100, hams: 40 }],
  [/сгибан[а-яё]* ног|бицепс бедра|hamstring/, { hams: 100, glutes: 30 }],
  [/брусья|отжиман/, { chest: 100, triceps: 60, fdelt: 40 }],
  [/жим[а-яё]* [а-яё ]*(плеч|над головой|сидя)|армейск|арнольд/, { fdelt: 100, sdelt: 50, triceps: 40 }],
  [/обратн[а-яё]* (бабочк|разводк)|задн[а-яё]* дельт|реверс|face ?pull|тяга к лицу/, { rdelt: 100, upback: 50 }],
  [/бабочк|сведен|разводк|кроссовер|пек[- ]?дек|pec/, { chest: 100, fdelt: 30 }],
  [/жим/, { chest: 100, triceps: 50, fdelt: 40 }],
  [/трицепс|французск|разгибан[а-яё]* (рук|обратн|на блоке)|triceps/, { triceps: 100 }],
  [/бицепс|сгибан[а-яё]* рук|молот|biceps|curl/, { biceps: 100 }],
  [/подтягив|верхн[а-яё]* блок|тяга сверху/, { lats: 100, biceps: 50, upback: 40 }],
  [/тяг|гребл|row/, { lats: 100, upback: 100, rdelt: 50, biceps: 50 }],
  [/мах|разведен[а-яё]* в сторон|средн[а-яё]* дельт|lateral/, { sdelt: 100 }],
  [/пресс|скрутив|планк|подъ[её]м ног|crunch/, { abs: 100 }],
  [/гиперэкст|поясниц/, { lback: 100, glutes: 40, hams: 30 }],
];
const subMus = {};
const ALTS = {
  chest: [["Barbell bench press", { chest: 100, triceps: 50, fdelt: 40 }], ["Dumbbell bench press", { chest: 100, triceps: 50, fdelt: 40 }], ["Seated chest press machine", { chest: 100, triceps: 50, fdelt: 30 }], ["Dips", { chest: 100, triceps: 60, fdelt: 40 }], ["Cable crossover", { chest: 100, fdelt: 30 }]],
  lats: [["Lat pulldown", { lats: 100, biceps: 50, upback: 40 }], ["Pull-ups", { lats: 100, biceps: 50, upback: 40 }], ["Seated cable row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["One-arm dumbbell row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["Lever row machine", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }]],
  upback: [["Seated cable row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["One-arm dumbbell row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["Lever row machine", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }], ["Barbell bent-over row", { lats: 100, upback: 100, rdelt: 50, biceps: 50 }]],
  rdelt: [["Reverse pec deck", { rdelt: 100, upback: 50 }], ["Cable face pull", { rdelt: 100, upback: 50 }], ["Bent-over dumbbell flyes", { rdelt: 100, upback: 50 }], ["Cable rear delt flyes", { rdelt: 100, upback: 50 }]],
  fdelt: [["Seated dumbbell press", { fdelt: 100, sdelt: 50, triceps: 40 }], ["Shoulder press machine", { fdelt: 100, sdelt: 50, triceps: 40 }], ["Overhead press", { fdelt: 100, sdelt: 50, triceps: 40 }], ["Dumbbell front raise", { fdelt: 100 }]],
  sdelt: [["Dumbbell lateral raise", { sdelt: 100 }], ["Lateral raise machine", { sdelt: 100 }], ["Cable lateral raise", { sdelt: 100 }], ["Barbell upright row", { sdelt: 100, upback: 40 }]],
  biceps: [["Barbell curl", { biceps: 100 }], ["Dumbbell curl", { biceps: 100 }], ["Hammer curl", { biceps: 100, fore: 60 }], ["Cable curl", { biceps: 100 }]],
  triceps: [["Skull crusher", { triceps: 100 }], ["Cable triceps extension", { triceps: 100 }], ["Reverse-grip extensions", { triceps: 100 }], ["Close-grip bench press", { triceps: 100, chest: 50, fdelt: 30 }]],
  quads: [["Leg press", { quads: 100, glutes: 50 }], ["Hack squat", { quads: 100, glutes: 50 }], ["Dumbbell lunges", { quads: 100, glutes: 50 }], ["Front squat", { quads: 100, glutes: 50 }], ["Leg extension", { quads: 100 }]],
  hams: [["Dumbbell Romanian deadlift", { hams: 100, glutes: 60, lback: 40 }], ["Lying leg curl", { hams: 100, glutes: 30 }], ["Seated leg curl", { hams: 100, glutes: 30 }], ["Back extension", { lback: 100, glutes: 40, hams: 30 }]],
  glutes: [["Glute bridge", { glutes: 100, hams: 40 }], ["Reverse lunges", { glutes: 100, quads: 60 }], ["High-foot leg press", { glutes: 100, quads: 60 }], ["Dumbbell Romanian deadlift", { hams: 100, glutes: 60, lback: 40 }]],
  calves: [["Seated calf raise", { calves: 100 }], ["Standing calf raise", { calves: 100 }], ["Calf press on leg press", { calves: 100 }], ["Dumbbell calf raise", { calves: 100 }]],
  abs: [["Crunches", { abs: 100 }], ["Hanging leg raise", { abs: 100 }], ["Plank", { abs: 100 }], ["Cable crunch", { abs: 100 }]],
  fore: [["Dumbbell wrist curl", { fore: 100 }], ["Dumbbell reverse wrist curl", { fore: 100 }], ["Barbell wrist curl", { fore: 100 }], ["Cable wrist curl", { fore: 100 }], ["Hand gripper", { fore: 100 }]],
  lback: [["Back extension", { lback: 100, glutes: 40, hams: 30 }], ["Deadlift", { hams: 100, glutes: 60, lback: 40 }], ["Good morning", { lback: 100, glutes: 40, hams: 30 }]],
};
const _libNm = { k: null, m: null };
const libByName = n => {
  const k = CUR.res + '|' + i18t(LIB[0].name); /* перевод подгружается позже, поэтому ключ — сам перевод */
  if (_libNm.k !== k) { _libNm.k = k; _libNm.m = new Map(); LIB.forEach(l => [i18t(l.name), l.name].forEach(x => { const q = x.trim().toLowerCase(); if (!_libNm.m.has(q)) _libNm.m.set(q, l); })); }
  return _libNm.m.get(n) || null;
};
const mapText = name => { const n = String(name || '').trim().toLowerCase(), l = libByName(n); return (n + (l ? ' | ' + l.name.toLowerCase() : '')).replace(/ё/g, 'е'); };
const rawWeights = (id, name) => {
  if (id && subMus[id]) return subMus[id];
  if (id && TPL_MUS[id]) return TPL_MUS[id];
  if (id && LIB_MUS[id]) return LIB_MUS[id];
  const n = String(name || '').trim().toLowerCase(), l = libByName(n);
  if (l && l.w) return l.w; /* точное название из библиотеки надёжнее догадки по словам: «французский жим» — не грудь */
  for (const [re, w] of KW) if (re.test(n)) return w;
  return EX_MUSCLES[id] || null;
};
/* Доли мышц упражнения. Считаются часто, поэтому результат помним по исходным долям и названию */
const _exW = new WeakMap(), NO_W = {};
const exWeights = (id, name) => {
  const raw = rawWeights(id, name) || NO_W, t = mapText(name);
  let m = _exW.get(raw); if (!m) { m = new Map(); _exW.set(raw, m); }
  if (!m.has(t)) { const o = bodyParts(t, raw); m.set(t, Object.keys(o).length ? o : null); }
  return m.get(t);
};

/* ---------- Каталог программ ---------- */
const i18k = s => s;
const X = (name, step, rest) => [name, step, rest || 0];
const ALT_W = {};
Object.keys(ALTS).forEach(g => ALTS[g].forEach(([n, w]) => { if (!ALT_W[n]) ALT_W[n] = w; }));
const W_FALL = { "Squat": { quads: 100, glutes: 50 }, "Romanian deadlift": { hams: 100, glutes: 60, lback: 40 }, "Pec deck / chest fly": { chest: 100, fdelt: 30 }, "Dip machine press": { chest: 100, triceps: 60, fdelt: 40 } };
Object.assign(W_FALL, {"Seated cable fly": {"chest": 100, "fdelt": 30}, "Cable crossover": {"chest": 100, "fdelt": 30}, "Deficit push-ups": {"chest": 100, "triceps": 60, "fdelt": 40, "abs": 30}, "Incline Smith machine press": {"chest": 100, "fdelt": 60, "triceps": 50}, "Half-kneeling one-arm pulldown": {"lats": 100, "biceps": 50, "upback": 30}, "Meadows row": {"lats": 100, "upback": 100, "rdelt": 50, "biceps": 50}, "Deficit Pendlay row": {"lats": 100, "upback": 100, "rdelt": 50, "biceps": 50, "lback": 40}, "Dumbbell pullover": {"lats": 100, "chest": 50, "triceps": 30}, "Kelso shrug": {"upback": 100}, "Behind-the-back cable lateral raise": {"sdelt": 100}, "Cable Y-raise": {"sdelt": 100, "upback": 50, "rdelt": 40}, "Reverse cable crossover": {"rdelt": 100, "upback": 50}, "Lean-away dumbbell lateral raise": {"sdelt": 100}, "Bayesian cable curl": {"biceps": 100}, "Katana cable extension": {"triceps": 100}, "Smith machine JM press": {"triceps": 100, "chest": 40}, "Cable triceps kickback": {"triceps": 100}, "Cross-body cable extension": {"triceps": 100}, "Lean-back leg extension": {"quads": 100}, "Reverse Nordic curl": {"quads": 100}, "Sissy squat": {"quads": 100}, "Smith machine elevated lunge": {"glutes": 100, "quads": 80, "hams": 30}, "45-degree glute extension": {"glutes": 100, "hams": 60, "lback": 30}, "Smith machine good morning": {"hams": 100, "glutes": 60, "lback": 50}, "Single-leg hip thrust": {"glutes": 100, "hams": 40}, "Cable hip abduction": {"glutes": 100}, "Hip adduction machine": {"glutes": 30, "hams": 30}, "Single-leg Romanian deadlift": {"hams": 100, "glutes": 60, "lback": 30}, "Machine crunch": {"abs": 100}});
Object.assign(W_FALL, {"Incline barbell bench press": {chest: 100, fdelt: 60, triceps: 50}, "Incline dumbbell press": {chest: 100, fdelt: 60, triceps: 40}, "Decline bench press": {chest: 100, triceps: 50, fdelt: 30}, "Smith machine bench press": {chest: 100, triceps: 50, fdelt: 40}, "Incline chest press machine": {chest: 100, fdelt: 60, triceps: 40}, "Dumbbell flyes": {chest: 100, fdelt: 30}, "Low-to-high cable fly": {chest: 100, fdelt: 40}, "Push-ups": {chest: 100, triceps: 60, fdelt: 40, abs: 30}, "Floor press": {chest: 100, triceps: 70, fdelt: 40}, "Chin-ups": {lats: 100, biceps: 70, upback: 40}, "Neutral-grip pull-ups": {lats: 100, biceps: 60, upback: 40}, "Assisted pull-up machine": {lats: 100, biceps: 50, upback: 40}, "Close-grip lat pulldown": {lats: 100, biceps: 60, upback: 40}, "Straight-arm pulldown": {lats: 100, upback: 30}, "T-bar row": {lats: 100, upback: 100, rdelt: 50, biceps: 50}, "Chest-supported dumbbell row": {upback: 100, lats: 80, rdelt: 60, biceps: 40}, "Pendlay row": {lats: 100, upback: 100, rdelt: 50, biceps: 40, lback: 40}, "Inverted row": {upback: 100, lats: 80, rdelt: 50, biceps: 50}, "Rack pull": {lback: 100, upback: 80, glutes: 60, hams: 40}, "Barbell shrug": {upback: 100}, "Dumbbell shrug": {upback: 100}, "Machine lat pulldown": {lats: 100, biceps: 50, upback: 40}, "Single-arm cable row": {lats: 100, upback: 70, rdelt: 40, biceps: 40}, "Arnold press": {fdelt: 100, sdelt: 60, triceps: 40}, "Push press": {fdelt: 100, triceps: 60, sdelt: 50, quads: 30}, "Smith machine shoulder press": {fdelt: 100, sdelt: 50, triceps: 40}, "Landmine press": {fdelt: 100, chest: 50, triceps: 40}, "Cable front raise": {fdelt: 100}, "Cable upright row": {sdelt: 100, upback: 60}, "Seated rear delt raise": {rdelt: 100, upback: 50}, "Band pull-apart": {rdelt: 100, upback: 60}, "Lying lateral raise": {sdelt: 100}, "EZ-bar curl": {biceps: 100}, "Preacher curl": {biceps: 100}, "Incline dumbbell curl": {biceps: 100}, "Concentration curl": {biceps: 100}, "Machine curl": {biceps: 100}, "Reverse curl": {biceps: 100, fore: 70}, "Rope hammer curl": {biceps: 100, fore: 60}, "Rope pushdown": {triceps: 100}, "Overhead dumbbell triceps extension": {triceps: 100}, "Overhead cable triceps extension": {triceps: 100}, "Dumbbell skull crusher": {triceps: 100}, "Triceps kickback": {triceps: 100}, "Bench dips": {triceps: 100, chest: 40, fdelt: 40}, "Triceps dip machine": {triceps: 100, chest: 30}, "Goblet squat": {quads: 100, glutes: 60, abs: 30}, "Bulgarian split squat": {quads: 100, glutes: 80}, "Walking lunges": {quads: 100, glutes: 80}, "Step-ups": {quads: 100, glutes: 70}, "Smith machine squat": {quads: 100, glutes: 50}, "Box squat": {quads: 100, glutes: 70, hams: 30}, "Pendulum squat": {quads: 100, glutes: 40}, "Belt squat": {quads: 100, glutes: 60}, "Single-leg leg press": {quads: 100, glutes: 60}, "Sumo deadlift": {glutes: 100, quads: 60, hams: 60, lback: 50, upback: 40}, "Trap bar deadlift": {quads: 80, glutes: 100, hams: 50, lback: 50, upback: 50}, "Hip thrust": {glutes: 100, hams: 40}, "Cable pull-through": {glutes: 100, hams: 60}, "Kettlebell swing": {glutes: 100, hams: 70, lback: 40}, "Nordic hamstring curl": {hams: 100}, "Hip abduction machine": {glutes: 100}, "Cable glute kickback": {glutes: 100}, "Single-leg calf raise": {calves: 100}, "Hanging knee raise": {abs: 100}, "Captain's chair leg raise": {abs: 100}, "Reverse crunch": {abs: 100}, "Decline crunch": {abs: 100}, "Bicycle crunch": {abs: 100}, "Ab wheel rollout": {abs: 100, lats: 30}, "Side plank": {abs: 100, glutes: 30}, "Russian twist": {abs: 100}, "Pallof press": {abs: 100}, "Dead bug": {abs: 100}, "Farmer's walk": {upback: 100, abs: 60, fore: 70}, "Barbell wrist curl": {fore: 100}, "Dumbbell wrist curl": {fore: 100}, "Barbell reverse wrist curl": {fore: 100}, "Dumbbell reverse wrist curl": {fore: 100}, "Behind-the-back wrist curl": {fore: 100}, "Cable wrist curl": {fore: 100}, "Wrist roller": {fore: 100}, "Hand gripper": {fore: 100}, "Dumbbell forearm rotation": {fore: 100}, "Plate pinch hold": {fore: 100}, "Dead hang": {fore: 100, lats: 30}, "Zottman curl": {biceps: 100, fore: 70}});
/* Добавлены в 1.89 */
Object.assign(W_FALL, {"Decline dumbbell press": {chest: 100, triceps: 50, fdelt: 30}, "Incline dumbbell flyes": {chest: 100, fdelt: 40}, "Dumbbell squeeze press": {chest: 100, triceps: 60, fdelt: 30}, "Incline push-ups": {chest: 100, triceps: 60, fdelt: 30, abs: 30}, "Knee push-ups": {chest: 100, triceps: 60, fdelt: 40}, "Dumbbell bent-over row": {lats: 100, upback: 100, rdelt: 50, biceps: 50}, "Smith machine row": {lats: 100, upback: 100, rdelt: 50, biceps: 50}, "Chest-supported T-bar row": {upback: 100, lats: 100, rdelt: 50, biceps: 50}, "Negative pull-ups": {lats: 100, biceps: 50, upback: 40}, "Superman": {lback: 100, glutes: 50}, "Smith machine shrug": {upback: 100}, "Standing dumbbell press": {fdelt: 100, sdelt: 50, triceps: 40}, "Seated barbell press": {fdelt: 100, sdelt: 50, triceps: 40}, "Plate front raise": {fdelt: 100}, "Dumbbell upright row": {sdelt: 100, upback: 40}, "Pike push-ups": {fdelt: 100, triceps: 60, sdelt: 40}, "Cross-body hammer curl": {biceps: 100, fore: 60}, "Spider curl": {biceps: 100}, "Dumbbell preacher curl": {biceps: 100}, "Diamond push-ups": {triceps: 100, chest: 60, fdelt: 40}, "Overhead barbell triceps extension": {triceps: 100}, "Bodyweight squat": {quads: 100, glutes: 50}, "Dumbbell squat": {quads: 100, glutes: 50}, "Barbell lunges": {quads: 100, glutes: 70}, "Lateral lunges": {quads: 100, glutes: 70, add: 60}, "Wall sit": {quads: 100, glutes: 30}, "Stiff-leg deadlift": {hams: 100, glutes: 60, lback: 50}, "Dumbbell deadlift": {hams: 100, glutes: 70, quads: 40, lback: 40}, "Dumbbell hip thrust": {glutes: 100, hams: 40}, "Single-leg glute bridge": {glutes: 100, hams: 40}, "Donkey kick": {glutes: 100}, "Standing leg curl": {hams: 100}, "Smith machine calf raise": {calves: 100}, "Cable hip adduction": {add: 100}, "Copenhagen plank": {add: 100, obl: 60, abs: 30}, "Banded lateral walk": {abd: 100, glutes: 60}, "Power clean": {glutes: 100, hams: 70, quads: 70, traps: 70, lback: 50, upback: 50}, "Sit-ups": {abs: 100}, "Lying leg raise": {abs: 100}, "Mountain climbers": {abs: 100, fdelt: 30, quads: 30}, "Hollow hold": {abs: 100}, "Cable woodchopper": {abs: 100}, "Dumbbell side bend": {abs: 100}, "Suitcase carry": {obl: 100, fore: 70, traps: 50, abs: 50}, "Bird dog": {lback: 100, glutes: 60, abs: 50}});
/* Добавлены в 1.90 */
Object.assign(W_FALL, {"Decline push-ups": {chest: 100, triceps: 60, fdelt: 50, abs: 30}, "Standing cable chest press": {chest: 100, triceps: 50, fdelt: 40}, "Reverse-grip lat pulldown": {lats: 100, biceps: 70, upback: 50}, "Wide-grip seated cable row": {upback: 100, rdelt: 60, lats: 60, biceps: 40}, "Reverse-grip bent-over row": {lats: 100, upback: 80, biceps: 60, lback: 40}, "Band-assisted pull-ups": {lats: 100, biceps: 50, upback: 40}, "Seal row": {lats: 100, upback: 100, rdelt: 50, biceps: 50}, "Reverse hyperextension": {lback: 100, glutes: 80, hams: 50}, "Cable external rotation": {rdelt: 60}, "Incline dumbbell Y-raise": {rdelt: 70, sdelt: 60, upback: 60}, "Handstand push-ups": {fdelt: 100, sdelt: 50, triceps: 70}, "Drag curl": {biceps: 100, fore: 30}, "High cable curl": {biceps: 100}, "One-arm cable pushdown": {triceps: 100}, "Split squat": {quads: 100, glutes: 80, hams: 30}, "Dumbbell sumo squat": {quads: 90, glutes: 80}, "Zercher squat": {quads: 100, glutes: 70, abs: 40, upback: 30}, "Curtsy lunge": {glutes: 100, quads: 80}, "Hip thrust machine": {glutes: 100, hams: 50}, "Stability ball leg curl": {hams: 100, glutes: 60}, "Dumbbell leg curl": {hams: 100}, "Side-lying leg raise": {abd: 100, glutes: 40}, "Box jumps": {quads: 100, glutes: 80, calves: 50}, "Jump squats": {quads: 100, glutes: 80, calves: 50}, "V-ups": {abs: 100}, "Toes-to-bar": {abs: 100, fore: 50, lats: 30}, "Flutter kicks": {abs: 100}, "Side plank hip raise": {abs: 100, glutes: 30}, "Plank shoulder taps": {abs: 100, fdelt: 40}});
/* Добавлены в 1.96: гири и другие */
Object.assign(W_FALL, {"Dumbbell floor press": {chest: 100, triceps: 70, fdelt: 40}, "Larsen press": {chest: 100, triceps: 60, fdelt: 40, abs: 30}, "Wide-grip pull-ups": {lats: 100, upback: 50, biceps: 40}, "Scapular pull-ups": {upback: 100, lats: 60, fore: 40}, "Feet-elevated inverted row": {lats: 100, upback: 100, biceps: 50, rdelt: 50, abs: 30}, "Cable shrug": {traps: 100, upback: 40, fore: 30}, "Z press": {fdelt: 100, sdelt: 60, triceps: 60, abs: 50}, "Half-kneeling dumbbell press": {fdelt: 100, sdelt: 60, triceps: 60, abs: 40, obl: 40}, "Waiter curl": {biceps: 100, fore: 40}, "Seated dumbbell curl": {biceps: 100, fore: 40}, "Bodyweight triceps extension": {triceps: 100, abs: 40, fdelt: 30}, "Overhead squat": {quads: 100, glutes: 60, fdelt: 50, sdelt: 50, upback: 40, abs: 40}, "Deficit deadlift": {hams: 100, glutes: 100, lback: 70, quads: 60, upback: 40, traps: 30}, "Front-foot elevated split squat": {quads: 100, glutes: 80, add: 40, hams: 30}, "Cossack squat": {quads: 100, add: 90, glutes: 70}, "Heel-elevated goblet squat": {quads: 100, glutes: 50, abs: 30}, "Frog pump": {glutes: 100, abd: 40}, "Cable side bend": {obl: 100, abs: 40, lback: 30}, "Reverse plank": {glutes: 100, hams: 70, lback: 60, triceps: 40}, "Heel taps": {obl: 100, abs: 70}, "Kettlebell halo": {sdelt: 100, fdelt: 70, triceps: 40, abs: 40}, "Kettlebell high pull": {sdelt: 100, traps: 90, glutes: 70, hams: 50, upback: 40}});
Object.assign(W_FALL, {"Kettlebell floor press": {chest: 100, triceps: 60, fdelt: 40}, "Kettlebell row": {lats: 100, upback: 80, biceps: 50, rdelt: 40}, "Gorilla row": {lats: 100, upback: 90, biceps: 50, lback: 40}, "Kettlebell press": {fdelt: 100, sdelt: 60, triceps: 60, abs: 30}, "Kettlebell curl": {biceps: 100, fore: 60}, "Bottoms-up kettlebell hold": {fore: 100, fdelt: 30, biceps: 30}, "Kettlebell goblet squat": {quads: 100, glutes: 70, abs: 30}, "Kettlebell deadlift": {glutes: 100, hams: 80, quads: 50, lback: 60}, "Kettlebell clean": {glutes: 100, hams: 70, quads: 40, upback: 40, fore: 40}, "Kettlebell snatch": {glutes: 100, hams: 80, fdelt: 50, upback: 50, fore: 40}, "Kettlebell front rack lunge": {quads: 100, glutes: 80, hams: 40, abs: 30}, "Kettlebell single-leg deadlift": {hams: 100, glutes: 90, lback: 40}, "Turkish get-up": {abs: 100, fdelt: 70, glutes: 60, quads: 40}, "Kettlebell windmill": {obl: 100, abs: 60, glutes: 40, sdelt: 40}, "Kettlebell Russian twist": {obl: 100, abs: 80}, "Reverse-grip bench press": {chest: 100, triceps: 70, fdelt: 50}, "Dumbbell thruster": {quads: 100, glutes: 70, fdelt: 70, triceps: 40}, "Barbell calf raise": {calves: 100}, "Landmine squat": {quads: 100, glutes: 70, abs: 30}, "Pistol squat": {quads: 100, glutes: 80, abs: 30}, "Burpees": {quads: 100, chest: 60, fdelt: 40, abs: 40, glutes: 50}, "Medicine ball slam": {abs: 100, lats: 60, glutes: 40}, "Renegade row": {abs: 100, lats: 70, upback: 50, triceps: 30}, "L-sit": {abs: 100, triceps: 40}, "Dragon flag": {abs: 100, lats: 40}, "Bear plank hold": {abs: 100, quads: 40, fdelt: 30}});
[ALT_W, W_FALL].forEach(T => Object.keys(T).forEach(n => { T[n] = bodyParts(n.toLowerCase(), T[n]); }));
Object.keys(ALTS).forEach(g => ALTS[g].forEach(a => { a[1] = ALT_W[a[0]]; }));
const altsOf = names => names.map(n => [n, ALT_W[n] || W_FALL[n]]);
Object.assign(ALTS, {
  traps: altsOf(["Barbell shrug", "Dumbbell shrug", "Farmer's walk", "Kelso shrug"]),
  obl: altsOf(["Side plank", "Russian twist", "Cable woodchopper", "Pallof press", "Dumbbell side bend"]),
  add: altsOf(["Hip adduction machine", "Cable hip adduction", "Copenhagen plank", "Lateral lunges"]),
  abd: altsOf(["Hip abduction machine", "Cable hip abduction", "Banded lateral walk"]),
});
const PROG_TPL = [
  { id: "fullbody", name: i18k("Full Body"), tag: i18k("Whole body three times a week"), about: i18k("Every session trains all the major muscle groups with a few big compound lifts. Three days a week with rest days in between hit each muscle about every 48 hours."), days: "3", lvl: [0, 1], goals: ["mass", "strength", "fat"], focus: ["strength", "hypertrophy"], rec: [1, 1],
    pros: [i18k("Each muscle works three times a week, so the main lifts progress quickly"), i18k("Only three days a week: easy to fit around work and life"), i18k("A missed session is easy to move without breaking the plan"), i18k("Good for learning technique: the same lifts come around often")],
    cons: [i18k("Little volume per muscle in one session, so experienced lifters stall sooner"), i18k("Sessions feel long because the whole body works every time"), i18k("Little room for extra arm, shoulder and calf work")],
    split: [
      { name: i18k("Full Body A"), ex: [X(i18k("Squat"), 2.5), X(i18k("Barbell bench press"), 2.5), X(i18k("Barbell bent-over row"), 2.5), X(i18k("Dumbbell lateral raise"), 1.5), X(i18k("Cable crunch"), 2.5)] },
      { name: i18k("Full Body B"), ex: [X(i18k("Romanian deadlift"), 2.5), X(i18k("Overhead press"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Dumbbell curl"), 1.5), X(i18k("Cable triceps extension"), 1.5)] },
      { name: i18k("Full Body C"), ex: [X(i18k("Leg press"), 2.5), X(i18k("Dumbbell bench press"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Standing calf raise"), 2.5), X(i18k("Hammer curl"), 1.5)] }
    ] },
  { id: "upperlower", name: i18k("Upper / Lower"), tag: i18k("Upper and lower body on alternate days"), about: i18k("Four days a week: two upper-body sessions and two lower-body sessions. Each muscle group works twice a week, which balances volume and recovery well."), days: "4", lvl: [1, 1], goals: ["mass", "strength"], focus: ["hypertrophy", "strength"], rec: [1, 1],
    pros: [i18k("Each muscle twice a week: a proven frequency for growth"), i18k("Enough volume per session without marathon workouts"), i18k("Upper and lower days alternate, so one half of the body rests while the other works"), i18k("Suits beginners moving on and experienced lifters alike")],
    cons: [i18k("Four fixed days a week: a missed session shifts the whole schedule"), i18k("Upper days are long: chest, back, shoulders and arms in one session"), i18k("Legs get only two sessions a week, and both are hard")],
    split: [
      { name: i18k("Upper A"), ex: [X(i18k("Barbell bench press"), 2.5), X(i18k("Barbell bent-over row"), 2.5), X(i18k("Overhead press"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Cable triceps extension"), 1.5), X(i18k("Dumbbell curl"), 1.5)] },
      { name: i18k("Lower A"), ex: [X(i18k("Squat"), 2.5), X(i18k("Romanian deadlift"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Lying leg curl"), 2.5), X(i18k("Standing calf raise"), 2.5)] },
      { name: i18k("Upper B"), ex: [X(i18k("Dumbbell bench press"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Seated dumbbell press"), 2.5), X(i18k("Pull-ups"), 2.5), X(i18k("Skull crusher"), 1.5), X(i18k("Hammer curl"), 1.5)] },
      { name: i18k("Lower B"), ex: [X(i18k("Deadlift"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Seated leg curl"), 2.5), X(i18k("Glute bridge"), 2.5), X(i18k("Seated calf raise"), 2.5)] }
    ] },
  { id: "ppl", name: i18k("Push / Pull / Legs"), tag: i18k("Pushing, pulling and legs on separate days"), about: i18k("Muscles are grouped by movement: Push trains chest, shoulders and triceps, Pull trains back and biceps, Legs trains the lower body. Run it as 3 days a week, or repeat the three sessions twice for a 6-day week."), days: "3–6", lvl: [1, 2], goals: ["mass"], focus: ["hypertrophy"], rec: [1, 2],
    pros: [i18k("Muscles that work together train together, so sessions don't overlap"), i18k("More exercises and sets per muscle than in a full-body session"), i18k("Scales from 3 to 6 days as your schedule and recovery allow"), i18k("Clear structure: easy to remember what comes next")],
    cons: [i18k("On the 3-day plan each muscle trains only once a week"), i18k("The 6-day plan leaves almost no days off and demands good recovery"), i18k("A missed day leaves a muscle group without a session that week")],
    split: [
      { name: i18k("Push day"), ex: [X(i18k("Barbell bench press"), 2.5), X(i18k("Seated dumbbell press"), 2.5), X(i18k("Dips"), 2.5), X(i18k("Dumbbell lateral raise"), 1.5), X(i18k("Cable triceps extension"), 1.5)] },
      { name: i18k("Pull day"), ex: [X(i18k("Barbell bent-over row"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Cable face pull"), 1.5), X(i18k("Barbell curl"), 1.5)] },
      { name: i18k("Legs day"), ex: [X(i18k("Squat"), 2.5), X(i18k("Romanian deadlift"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Lying leg curl"), 2.5), X(i18k("Standing calf raise"), 2.5)] }
    ] },
  { id: "phul", name: i18k("PHUL"), tag: i18k("Two strength days and two hypertrophy days"), about: i18k("Power Hypertrophy Upper Lower. Two heavy days build strength on the big lifts, two higher-volume days build muscle size. Upper and lower body each train twice a week."), days: "4", lvl: [1, 2], goals: ["strength", "mass"], focus: ["strength", "hypertrophy"], rec: [1, 2],
    pros: [i18k("Strength and muscle size are trained in one plan"), i18k("Heavy days use long rests, volume days use shorter ones"), i18k("Each muscle twice a week with a different stimulus"), i18k("A clear way to get stronger in bench, squat and deadlift")],
    cons: [i18k("Needs four training days and good recovery"), i18k("Heavy compound lifts are demanding for beginners"), i18k("Rep ranges come from the program's periodization, so power and volume days differ by exercise choice and rest time")],
    split: [
      { name: i18k("Upper Power"), ex: [X(i18k("Barbell bench press"), 2.5, 180), X(i18k("Barbell bent-over row"), 2.5, 180), X(i18k("Overhead press"), 2.5, 150), X(i18k("Lat pulldown"), 2.5, 120), X(i18k("Barbell curl"), 1.5, 90), X(i18k("Skull crusher"), 1.5, 90)] },
      { name: i18k("Lower Power"), ex: [X(i18k("Squat"), 2.5, 180), X(i18k("Deadlift"), 2.5, 180), X(i18k("Leg press"), 2.5, 120), X(i18k("Lying leg curl"), 2.5, 90), X(i18k("Standing calf raise"), 2.5, 90)] },
      { name: i18k("Upper Hypertrophy"), ex: [X(i18k("Dumbbell bench press"), 2.5, 90), X(i18k("Seated cable row"), 2.5, 90), X(i18k("Seated dumbbell press"), 2.5, 90), X(i18k("Dumbbell lateral raise"), 1.5, 60), X(i18k("Cable curl"), 1.5, 60), X(i18k("Cable triceps extension"), 1.5, 60)] },
      { name: i18k("Lower Hypertrophy"), ex: [X(i18k("Hack squat"), 2.5, 90), X(i18k("Romanian deadlift"), 2.5, 90), X(i18k("Leg extension"), 2.5, 60), X(i18k("Seated leg curl"), 2.5, 60), X(i18k("Seated calf raise"), 2.5, 60)] }
    ] },
  { id: "bro", name: i18k("Bro split"), tag: i18k("One muscle group a day, five days a week"), about: i18k("The classic bodybuilding split: chest, back, legs, shoulders and arms each get their own day. Every muscle group is hit hard once a week and then rests for six days."), days: "5", lvl: [1, 2], goals: ["mass"], focus: ["hypertrophy"], rec: [0, 1],
    pros: [i18k("Lots of volume and exercise variety for one muscle group in a session"), i18k("A full week of recovery for each muscle"), i18k("Focused sessions: all your energy goes to one muscle group"), i18k("Easy to add extra work for a lagging muscle group")],
    cons: [i18k("Each muscle trains only once a week, less often than most programs for growth"), i18k("Five days a week: a missed day leaves a muscle untrained for two weeks"), i18k("Less suited to beginners, who progress faster with higher frequency")],
    split: [
      { name: i18k("Chest day"), ex: [X(i18k("Barbell bench press"), 2.5), X(i18k("Dumbbell bench press"), 2.5), X(i18k("Dips"), 2.5), X(i18k("Pec deck / chest fly"), 1.5)] },
      { name: i18k("Back day"), ex: [X(i18k("Pull-ups"), 2.5), X(i18k("Barbell bent-over row"), 2.5), X(i18k("Lat pulldown"), 2.5), X(i18k("Seated cable row"), 2.5), X(i18k("Back extension"), 2.5)] },
      { name: i18k("Legs day"), ex: [X(i18k("Squat"), 2.5), X(i18k("Leg press"), 2.5), X(i18k("Romanian deadlift"), 2.5), X(i18k("Leg extension"), 2.5), X(i18k("Lying leg curl"), 2.5), X(i18k("Standing calf raise"), 2.5)] },
      { name: i18k("Shoulders day"), ex: [X(i18k("Overhead press"), 2.5), X(i18k("Dumbbell lateral raise"), 1.5), X(i18k("Reverse pec deck"), 1.5), X(i18k("Cable face pull"), 1.5)] },
      { name: i18k("Arms day"), ex: [X(i18k("Barbell curl"), 1.5), X(i18k("Skull crusher"), 1.5), X(i18k("Hammer curl"), 1.5), X(i18k("Cable triceps extension"), 1.5)] }
    ] }
];


/* ---------- Кардио, вес тела, недельные цели ---------- */
const CT = [
  { id: 'walk', name: i18k("Walking") }, { id: 'run', name: i18k("Running") }, { id: 'bike', name: i18k("Cycling") },
  { id: 'elliptical', name: i18k("Elliptical") }, { id: 'swim', name: i18k("Swimming") }, { id: 'row', name: i18k("Rowing") },
  { id: 'stairs', name: i18k("Stair climber") }, { id: 'hiit', name: i18k("Intervals") }, { id: 'other', name: i18k("Other") },
];
const CT_IDS = CT.map(x => x.id);
const FEEL_KEYS = [i18k("Very easy"), i18k("Easy"), i18k("Moderate"), i18k("Tough"), i18k("All-out")];
const ctName = id => i18t((CT.find(x => x.id === id) || CT[CT.length - 1]).name);
const KM_MI = 0.621371;
const dLab = () => UNIT.sys === 'imperial' ? i18t("mi") : i18t("km");
const fDist = km => fmtN(Math.round(km * (UNIT.sys === 'imperial' ? KM_MI : 1) * 10) / 10);
const parseDist = v => { const n = num(v); return n > 0 ? Math.round((UNIT.sys === 'imperial' ? n / KM_MI : n) * 1000) / 1000 : 0; };
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const isoDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00').getTime());
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
/* оценка расхода: MET × вес × время; для ходьбы, бега и велосипеда MET уточняется по скорости, если указана дистанция */
const cardioMet = (type, min, km) => {
  const sp = km > 0 && min > 0 ? km / (min / 60) : 0;
  switch (type) {
    case 'walk': return sp ? (sp < 3.2 ? 2.5 : sp < 4.5 ? 3 : sp < 5.6 ? 3.8 : sp < 6.5 ? 5 : 6.5) : 3.5;
    case 'run': return sp ? clampN(1.02 * sp, 6, 18) : 9;
    case 'bike': return sp ? (sp < 16 ? 4 : sp < 19 ? 6 : sp < 22 ? 8 : sp < 25 ? 10 : 12) : 7;
    case 'elliptical': return 5;
    case 'swim': return 6;
    case 'row': return 7;
    case 'stairs': return 8.8;
    case 'hiit': return 8;
    default: return 5;
  }
};
const estKcal = (type, min, km, kg) => Math.round(cardioMet(type, min, km) * kg * (min / 60));
const bodyKgAt = (state, date) => { const b = (state.body || []); let v = 0; b.forEach(x => { if (x.date <= date) v = x.kg; }); if (!v && b.length) v = b[0].kg; return v || 70; };
