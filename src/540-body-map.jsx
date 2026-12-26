/* Фигура: левая половина рисуется один раз и отражается. Мышца может состоять из нескольких пучков. */
const BODY = 'M100 42 L92 42 C92 50 90 54 84 57 C74 61 62 61 54 67 C45 73 41 85 40 97 C39 108 36 118 33 130 C30 143 27 156 24 170 C22 180 19 190 19 198 C19 206 24 210 28 206 C32 202 33 196 36 188 C41 174 48 160 52 146 C55 136 57 128 59 120 C62 130 65 140 67 150 C69 161 69 171 67 182 C63 196 61 210 62 228 C63 250 66 270 69 292 C70 302 68 312 67 324 C66 342 70 358 74 374 C75 382 74 386 69 391 L88 391 C90 386 89 380 89 372 C92 356 96 340 95 324 C94 314 95 306 96 296 C98 276 99 256 100 240';
const BODY_LINE = BODY.replace('M100 42 L92 42', 'M92 42');
const SHAPES = {
  front: {
    fdelt: "M71 64 C62 63 55 67 52 75 C53 84 56 92 60 98 C66 92 70 84 73 76 C74 71 73 67 71 64Z",
    sdelt: "M55 68 C46 73 42 84 41 97 C43 105 46 109 50 111 C54 108 57 104 58 99 C54 91 51 82 50 76Z",
    chU: "M99 71 C91 66 82 65 75 68 C75 76 72 84 68 90 C78 86 89 83 99 82Z",
    chM: "M99 84 C88 85 77 88 66.5 92.5 C65.5 94.5 64.5 96 63.3 97.5 C75 98 88 98 99 97.5Z",
    chL: "M99 99.5 C88 100 75 100 63.5 99.5 C66 108 74 114 84 114 C91 114 96 111 99 107Z",
    fore: "M42 153 C36 159 32 170 29 182 C27 190 28 195 31 196 C35 190 39 180 44 170 C48 162 51 155 51 151 C48 154 45 155 42 153Z",
    biceps: "M59 105 C53 110 47 114 44 122 C41 132 40 142 43 150 C49 152 53 148 55 142 C58 132 61 117 59 105Z",
    abs: "M99 118 L99 130 C95 131 90 131 86 129 C85 124 86 120 88 118 C92 119 96 119 99 118Z M99 133 L99 147 C95 148 90 148 86 146 L85 133 C90 134 95 134 99 133Z M99 150 L99 164 C95 165 91 165 87 163 L86 150 C90 151 95 151 99 150Z M99 167 L99 203 C93 197 89 186 88 167 C92 168 96 168 99 167Z",
    quads: "M67 212 C63 236 66 262 71 284 C74 292 78 292 79 285 C79 262 77 236 73 208 C71 205 68 207 67 212Z M76 207 C81 232 83 258 83 280 C84 291 90 291 91 281 C93 262 93 242 89 224 C86 215 81 209 76 207Z",
    calves: "M72 312 C68 328 70 346 76 362 C79 362 80 356 80 348 C80 334 77 320 72 312Z M92 312 C95 328 93 346 88 360 C85 360 85 352 86 344 C87 332 89 320 92 312Z",
  },
  back: {
    upback: "M99 47 C94 54 88 58 77 62 C83 70 88 80 91 92 C94 105 97 117 99 130Z M74 66 C70 74 67 82 66 90 C73 96 82 98 88 96 C86 84 82 74 74 66Z",
    rdelt: "M71 63 C58 62 46 71 41 90 C41 99 44 106 49 110 C56 104 62 96 64 88 C66 78 71 70 71 63Z",
    triceps: "M62 100 C55 106 48 112 44 120 C41 130 39 140 42 149 C46 151 49 146 51 140 C54 128 61 114 62 100Z M61 113 C59 122 56 134 53 145 C56 143 58 136 60 129 C62 123 62 117 61 113Z",
    fore: "M42 153 C36 159 32 170 29 182 C27 190 28 195 31 196 C35 190 39 180 44 170 C48 162 51 155 51 151 C48 154 45 155 42 153Z",
    lats: "M65 95 C66 108 67 122 70 136 C75 148 83 156 94 160 C95 148 93 132 90 117 C88 109 88 104 88 100 C80 102 72 100 65 95Z",
    lback: "M99 136 C97 146 97 155 96 164 C90 166 84 163 78 159 C77 168 77 176 79 184 C87 185 94 190 99 197Z",
    glutes: "M98 201 C92 193 82 188 74 189 C66 196 63 210 65 224 C70 234 82 239 92 235 C97 231 99 222 98 201Z",
    hams: "M66 231 C65 252 68 272 73 292 C77 297 80 292 80 286 C81 266 79 248 75 239Z M79 241 C83 256 85 272 85 289 C88 294 91 290 92 284 C95 266 97 252 96 239 C91 243 85 243 79 241Z",
    calves: "M72 303 C66 318 66 336 73 350 C79 352 82 344 82 334 C82 320 78 308 72 303Z M92 303 C97 318 96 334 90 348 C86 350 84 342 84 334 C85 320 87 309 92 303Z",
  },
};
/* Нейтральные части: шея, бока, голень. Подходы по ним не считаются. */
const BODY_REST = {
  front: "M91 51 C89 56 83 59 77 62 C84 63 92 65 99 67 L99 57Z M83 118 C77 119 70 117 64 110 C66 122 69 136 71 150 C72 162 72 172 71 182 C77 186 84 192 88 197 C85 184 83 170 82 156Z M92 224 C96 232 98 238 99 243 C98 258 97 268 95 277 C96 258 96 240 92 224Z",
  back: "M75 355 C78 362 80 370 81 380 C85 380 87 366 89 353 C85 355 80 356 75 355Z",
};
const FLIP = 'translate(200 0) scale(-1 1)';
/* Ступени недельной нагрузки: 0, 1–4, 5–9, 10–20, больше 20 подходов. Ориентир для роста — около 10. */
const LOAD_GOAL = 10;
const LOAD_STEPS = [['0', 'var(--sil-fill)', 1], ['1–4', 'var(--accent-mid)', 0.5], ['5–9', 'var(--accent-mid)', 1], ['10–20', 'var(--accent)', 1], ['>20', 'var(--accent-peak)', 1]];
const loadStep = v => v <= 0 ? 0 : v < 5 ? 1 : v < LOAD_GOAL ? 2 : v <= 20 ? 3 : 4;
const loadLabel = v => [i18t("Not trained"), RQ('Мало: хватает, чтобы сохранить форму', 'Low: enough to maintain'), RQ('Ниже ориентира, но рост возможен', 'Below the guideline, growth is still possible'), RQ('Хороший объём для роста', 'Good volume for growth'), RQ('Очень много: следите за восстановлением', 'Very high: watch your recovery')][loadStep(v)];
/* Мелкие мышцы на телефоне уже пальца: при промахе берём ближайшую в пределах 14 px */
const nearMuscle = (x, y) => {
  for (const r of [0, 4, 7, 10, 14]) for (let a = 0; a < 12; a++) {
    const el = document.elementFromPoint(x + r * Math.cos(a * Math.PI / 6), y + r * Math.sin(a * Math.PI / 6));
    const g = el && el.closest && el.closest('[data-mus]');
    if (g) return g.getAttribute('data-mus');
  }
  return null;
};
/* Названия для карты: грудь на рисунке разделена на отделы */
const mapName = m => m === 'chU' ? RQ('Верх груди', 'Upper chest') : m === 'chM' ? RQ('Середина груди', 'Middle chest') : m === 'chL' ? RQ('Низ груди', 'Lower chest') : MUSCLES[m];
const CHEST_PARTS = ['chU', 'chM', 'chL'];
const onSide = (view, m) => m === 'chest' ? view === 'front' : !!SHAPES[view][m];
/* val — подходы по мышцам, по ним выбирается цвет; mini — уменьшенная картинка другой стороны, без нажатий */
function BodyMap({ mini, view, val, sel, onSel }) {
  const [foc, setFoc] = useState(null); /* рамка фокуса только при обходе с клавиатуры, от касания её нет */
  const both = (d, p) => <><path d={d} {...p} /><g transform={FLIP}><path d={d} {...p} /></g></>;
  return (
    <svg viewBox="12 4 176 392" className="block w-full" {...(mini ? { 'aria-hidden': true, style: { pointerEvents: 'none' } } : { role: 'group', 'aria-label': view === 'front' ? i18t("Front view") : i18t("Back view") })} onClick={mini ? undefined : e => { const g = e.target.closest && e.target.closest('[data-mus]'), m = g ? g.getAttribute('data-mus') : nearMuscle(e.clientX, e.clientY); if (m) onSel(m); }}>
      <g style={{ fill: 'var(--sil-fill)' }} opacity="0.5">
        <ellipse cx="100" cy="25" rx="12.5" ry="16.5" />
        {both(BODY)}
      </g>
      <g fill="none" style={{ stroke: 'var(--sil-line)' }} strokeWidth="1.2" strokeLinejoin="round">
        <ellipse cx="100" cy="25" rx="12.5" ry="16.5" />
        {both(BODY_LINE)}
      </g>
      <g style={{ fill: 'var(--sil-fill)' }} opacity="0.6">{both(BODY_REST[view])}</g>
      {Object.keys(SHAPES[view]).map(id => {
        const v = val(id), on = sel === id || (sel === 'chest' && CHEST_PARTS.includes(id)), near = on || (CHEST_PARTS.includes(sel) && CHEST_PARTS.includes(id)), line = on || foc === id, [, c, o] = LOAD_STEPS[loadStep(v)];
        return (
          <g key={id} {...(mini ? {} : { 'data-mus': id, role: 'button', tabIndex: 0 })} aria-label={mini ? undefined : mapName(id) + ': ' + i18t("{{n}} sets", { n: fmtN(v) })} aria-pressed={mini ? undefined : on} onKeyUp={e => { if (e.key === 'Tab') setFoc(id); }} onBlur={() => setFoc(null)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel(id); } }} style={{ cursor: 'pointer', outline: 'none', opacity: sel && !near && !line ? 0.45 : 1, transition: 'opacity var(--dur) var(--ease)' }}>
            {both(SHAPES[view][id], { className: mini ? undefined : 'mus', style: { fill: c, fillOpacity: o, stroke: line ? 'var(--text-primary)' : 'none' }, strokeWidth: 1.8, strokeLinejoin: 'round' })}
          </g>
        );
      })}
    </svg>
  );
}

const installBus = { ev: null, subs: [] };
try {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installBus.ev = e; installBus.subs.forEach(f => f()); });
  window.addEventListener('appinstalled', () => { installBus.ev = null; installBus.subs.forEach(f => f()); });
} catch (e) { quiet(e); }

const BK_KEY = 'smart-training-diary-backup';
const readBk = () => { try { const p = JSON.parse(localStorage.getItem(BK_KEY) || 'null'); if (p && typeof p === 'object') { const at = typeof p.lastBackupAt === 'string' || typeof p.lastBackupAt === 'number' ? new Date(p.lastBackupAt).getTime() : NaN; const c = Number(p.lastBackupWorkoutsCount); if (isFinite(at)) return { at, count: isFinite(c) && c >= 0 ? Math.floor(c) : 0 }; } } catch (e) { quiet(e); } return null; };
const _cwMemo = { logs: null, program: null, programs: null, progId: null, v: 0 };
const tonShort = kg => { const im = UNIT.sys === 'imperial', v = im ? kg * KG_LBS : kg; return v >= 1000 ? fmtN(Math.round(v / 100) / 10) + (im ? 'k ' + wLab() : RQ(' т', ' t')) : fmtN(Math.round(v)) + ' ' + wLab(); };
const countWorkouts = state => {
  const m = _cwMemo;
  const nk = state && state.logs ? Object.keys(state.logs).length : 0;
  if (state && m.logs === state.logs && m.nk === nk && m.program === state.program && m.programs === state.programs && m.progId === state.progId) return m.v;
  const v = countWorkouts0(state);
  if (state) { m.logs = state.logs; m.nk = nk; m.program = state.program; m.programs = state.programs; m.progId = state.progId; m.v = v; }
  return v;
};
const countWorkouts0 = state => {
  let n = 0;
  try {
    programSets(state).forEach(ps => { for (let c = 1; c <= ps.maxCycle; c++) for (let w = 1; w <= PER_MAXW; w++) ps.program.forEach(d => {
      if (!d.exercises.length) return;
      const ok = exsAt(state.logs, d, c, w).every(e => { const lg = state.logs[lk(c, w, e.id)]; const ws = ((lg && lg.sets) || []).filter(x => !isWarmupSet(x)); return ws.length > 0 && ws.every(x => x.done); });
      if (ok) n += 1;
    }); });
  } catch (e) { quiet(e); }
  return n;
};

