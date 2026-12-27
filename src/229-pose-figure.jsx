/* ---------- Фигура на схемах: тот же человек, что в «Карте нагрузки» ----------
   Спереди и со спины мышцы берутся прямо из карты (SHAPES): каждая часть тела поворачивается вместе со своей костью.
   Вид сбоку нарисован здесь в тех же пропорциях. Работающие мышцы горят фиолетовым, помогающие приглушены. */
const vMid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const vUnit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
const vLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const vNum = v => Math.round(v * 10) / 10;
/* точка от o: along вдоль u, side вдоль n */
const vAt = (o, u, n, along, side) => `${vNum(o[0] + u[0] * along + n[0] * side)} ${vNum(o[1] + u[1] * along + n[1] * side)}`;
/* часть тела от a до b: r0 и r1 — полутолщина у концов, f и k — где она толще всего с двух сторон */
const limbPath = (a, b, r0, f, k, r1) => {
  const u = vUnit(a, b), n = [-u[1], u[0]], d = vLen(a, b), at = (t, w) => vAt(a, u, n, d * t, w);
  return `M${at(0, r0)} C${at(.25, f * 1.12)} ${at(.5, f * 1.08)} ${at(1, r1)} A${r1} ${r1} 0 0 0 ${at(1, -r1)} C${at(.5, -k * 1.08)} ${at(.25, -k * 1.12)} ${at(0, -r0)} A${r0} ${r0} 0 0 0 ${at(0, r0)} Z`;
};
/* брюшко мышцы: от t0 до t1 вдоль a→b, от w0 до w1 поперёк */
const bellyPath = (a, b, n, t0, t1, w0, w1) => {
  const u = vUnit(a, b), d = vLen(a, b), c = (w0 + w1) / 2, h = (w1 - w0) * .64, s = (t1 - t0) * .12, at = (t, w) => vAt(a, u, n, d * t, w);
  return `M${at(t0, c)} C${at(t0 + s, c + h)} ${at(t1 - s * 2.4, c + h)} ${at(t1, c)} C${at(t1 - s * 2.4, c - h)} ${at(t0 + s, c - h)} ${at(t0, c)} Z`;
};
/* Растяжка и упражнения, которых нет в библиотеке зала: какие мышцы показать */
const POSE_MUS = {
  hipOpen: { quads: 100, glutes: 40 }, fold: { hams: 100, lback: 40, calves: 40 }, catCow: { lback: 100, abs: 50, upback: 50 }, pike: { fdelt: 100, sdelt: 50, triceps: 60 },
  wallSit: { quads: 100, glutes: 50 }, superman: { lback: 100, glutes: 60, hams: 40 }, climber: { abs: 100, obl: 50, quads: 40, fdelt: 30 }, hollow: { abs: 100, obl: 40 },
  jumpRope: { calves: 100, quads: 40 }, jack: { calves: 100, sdelt: 50, abd: 50 }, march: { quads: 100, abs: 50, calves: 50 }, child: { lats: 100, lback: 60, glutes: 40 }, quad: { quads: 100 },
  door: { chest: 100, fdelt: 60 }, towelTwist: { fore: 100 }, fingerBand: { fore: 100 }, wristStretch: { fore: 100 }, lsit: { abs: 100, quads: 50, triceps: 50 }, kneeSqueeze: { add: 100 },
  slideCurl: { hams: 100, glutes: 60 }, rowBag: { lats: 100, upback: 80, biceps: 50, rdelt: 40 }, boxing: { fdelt: 100, triceps: 60, obl: 50, calves: 30 }, stairs: { quads: 100, glutes: 60, calves: 50 },
  skater: { glutes: 100, abd: 60, quads: 60, add: 40 }, neck: { traps: 100 }, figure4: { glutes: 100, abd: 60 }, calfWall: { calves: 100 }, cobra: { abs: 100, lback: 40 }, butterfly: { add: 100 },
  clam: { abd: 100, glutes: 70 }, hydrant: { abd: 100, glutes: 80 }, gmBody: { hams: 100, glutes: 70, lback: 60 }, buttKick: { hams: 100, calves: 60 }, triStretch: { triceps: 100, lats: 40 }, sideStretch: { obl: 100, lats: 70 }, kneeHug: { glutes: 100, lback: 50 }, wallAngel: { upback: 100, sdelt: 60, rdelt: 60, traps: 40 },
};
const POSE_STRETCH = new Set(['hipOpen', 'fold', 'catCow', 'child', 'quad', 'door', 'wristStretch', 'neck', 'figure4', 'calfWall', 'cobra', 'butterfly', 'triStretch', 'sideStretch', 'kneeHug']);
/* Мышцы упражнения для схемы: главные и помогающие */
const poseMuscles = (lib, key) => {
  /* у второго вида своя поза, а мышцы те же, что у первого */
  const own = POSE_MUS[key] ? key : Object.keys(POSE_MUS).find(k => POSE_VIEW2[k] && POSE_VIEW2[k][1] === key);
  const w = (lib.name && exWeights(null, lib.name)) || POSE_MUS[own] || {}, ids = Object.keys(w).filter(m => w[m] >= 30).sort((a, b) => w[b] - w[a]);
  const top = Math.min(80, w[ids[0]] || 0);
  return { main: ids.filter(m => w[m] >= top), help: ids.filter(m => w[m] < top) };
};

/* Части тела в координатах карты (левая половина, 200 × 400) */
const FIG_FRONT = {
  torso: 'M102 50L89.5 50C88.6 52 87.6 53.6 86 55C83.7 57.1 80 58.8 76 60.5C72 62.2 66.3 63.2 62 65C56 68 53 73 54 82C55 92 59 102 61 110C62 116 63 122 63 122C63.8 126.7 65 133 66 138C67 143 68.5 147.3 69 152C69.5 156.7 69.5 161.3 69 166C68.5 170.7 67.3 175.3 66 180C64.7 184.7 62.3 189 61 194C59 201 58 208 59 214C66 224 88 224 102 222Z',
  upper: 'M62 108C65 100 68 90 68 82C68 72 62 65 55 68C48 71 43 78 41 85C39 91 38.4 97 38 102C37.4 108 37 112 36 116C34 124 31 131 29 138C28 144 31 149 36 150C42 151 48 150 50 146C52 139 53 134 54.5 130C57 122 60 114 62 108Z',
  fore: 'M29 137C27 143 25 150 24 156C22.8 161 22 167 21 172C20 178 19 183 18 189L31 192C32 188 36.7 179.5 39 175C41.3 170.5 44 164.8 46 160C48 155 49.7 150.7 51 146C52.5 140 49 134 43 133C37 132 31 132 29 137Z',
  thigh: 'M57 214C56 226 57.5 240 59 252C60 259 61.7 267.5 63 274C64.5 281 66.5 287 67 292C67.5 300 72 306 79 306C86 306 91 302 92 297C93 292 94.5 288 95 284C96.5 276 97.3 268 98 262C99 253 99.5 245 99.5 236C99.5 226 99 214 96 206C92 195 84 190 76 191C66 192 58 202 57 214Z',
  shin: 'M67 291C67.8 296 68.3 299 68 303C67.7 307.3 65.7 312 65 317C64.3 322 63.7 327.3 64 333C64.3 338.7 65.8 345.3 67 351C68.2 356.7 70.1 362.3 71 367C71.9 371.7 72.8 375.7 72.5 379C72.2 382.3 70.6 384.7 69 387C67.4 389.3 63.5 391.3 63 393C62.5 394.7 63.2 396.3 66 397C68.8 397.7 76.7 397.8 80 397C83.3 396.2 84.8 394.7 86 392C87.2 389.3 87 384.3 87 381C87 377.7 85.8 375.8 86 372C86.2 368.2 87 363 88 358C89 353 91.1 347.3 92 342C92.9 336.7 93.6 331.2 93.5 326C93.4 320.8 91.8 315.3 91.5 311C91.2 306.7 92 303 92 300C92 293 88 288 80 288C73 288 67 286 67 291Z',
};
/* трицепс спереди виден узкой полосой снаружи плеча, на карте его нет */
const FIG_TRI = 'M42.5 110C38.5 115 34.5 125 31.5 135C32 139.5 36 140 38.5 137C40.5 130 42.5 119 42.5 110Z';
/* Вид сбоку, лицом вправо: [контур, { мышца: пучки }] */
const FIG_SIDE = {
  torso: ['M39 61C34 66 29 70 27 78C24 90 25 104 28 116C31 128 35 138 35 150C35 160 29 170 26 182C22 196 22 208 27 218C34 228 56 228 66 220C70 210 70 196 69 184C68 170 69 156 70 144C71 132 74 122 75 110C76 98 73 86 67 76C64 70 62 66 60 61Z', {
    traps: 'M40 63C37 67 32 70 30 76C34 82 40 84 46 82C48 75 47 68 45 63C44 61 41 61 40 63Z',
    upback: 'M28.5 81C26.5 90 26.5 98 28.5 104C34 104 42 102 47 98C45 92 40 86 34 84C31 83 29.5 79 28.5 81Z',
    lats: 'M30 107C32 118 35.5 130 38 141C41 147 47 145 50 138C53 128 55 114 54 102C48 102 36 106 30 107Z',
    chest: 'M59 78C57 81 56.5 84 56.5 87L71 87C69 82 66 78 64 76C62 75 60 76 59 78Z M56.5 89L71.8 89C73 93 73.6 96 73.6 99L57 100C56.3 96 56.3 92 56.5 89Z M57 102L73.6 101C73.6 106 72 110 68 111.5C64 112.5 59 110 57 102Z',
    abs: 'M63 117C67 116 70.8 116 71.6 118C71 122 70.5 126 70 129C68 130.5 64 130 62.5 129C62 125 62.5 121 63 117Z M62.3 132C65 131 68 131.5 69.4 132.5C68.9 137 68.4 141 68.2 144C66 145.5 63 145 61.8 144C61.6 140 61.8 136 62.3 132Z M61.7 147C64 146 67 146.5 68 147.5C67.6 152 67.4 156 67.3 160C65 161.5 63 161 61.9 160C61.6 156 61.6 151 61.7 147Z M62 163C64 162 66 162.5 67.2 163.5C67 174 67.4 184 67.3 194C66 198 65 196 64 190C63 182 62 172 62 163Z',
    obl: 'M56 116C52 126 49 136 47 146C45 154 44 160 46 168C50 174 56 178 61 180C60 168 59 156 59 144C59 134 60 124 60 117C59 115 57 114 56 116Z',
    lback: 'M37 146C35.5 154 31.5 164 29.5 172C33 176 40 176 43 172C42 164 43 156 43.5 150C41 149 39 148 37 146Z',
    abd: 'M47 174C43 176 43 184 47 190C51 196 57 198 61 194C62 188 59 182 55 178C52 175 49 173 47 174Z',
    glutes: 'M28 180C24 190 24 206 29 215C34 222 44 221 48 214C52 206 50 198 44 190C40 184 34 178 28 180Z',
  }],
  upper: ['M50 64C41 64 36 71 36 80C36 90 38 98 39 106C39.5 118 41 132 42 142C43 150 57 150 58 142C60 132 62 120 62 110C63 98 64 90 64 80C64 71 59 64 50 64Z', {
    rdelt: 'M46 68C40 70 37.5 77 38 84C38.5 90 40 95 43 99C44.5 92 45.5 84 46.5 76C47 72 47.5 67.5 46 68Z',
    fdelt: 'M54.5 68C60 70 62.5 77 62 84C61.5 91 59.5 97 56.5 100C56.5 92 55.5 84 54 76C53.5 72 53 67.5 54.5 68Z',
    sdelt: 'M50 67C48 72 47.5 82 46 90C46 96 48 104 50 108C52 104 55 96 54.8 90C54 82 52.5 72 51 67Z',
    biceps: 'M58 102C61 106 61 114 60 122C59 130 57 138 55 140C52.5 140 51.5 132 52 124C52.5 114 55 105 58 102Z',
    triceps: 'M41 99C39.5 105 40.5 116 41.5 124C42.5 130 43.5 134 45 133C46.5 126 46 116 45 108C44 103 42.5 97 41 99Z M47 108C46.8 116 47.6 126 47.4 136C48 141 50 140 50.4 134C50.8 126 51 118 50.5 112C49.5 111 48 110 47 108Z',
  }],
  fore: ['M41 138C39 148 40.5 158 42.5 168C44 177 44.5 185 44 194L56 194C55.5 186 57 176 58.5 167C60.5 156 61 146 59 138C57 132 43 132 41 138Z', {
    fore: 'M56 142C59 148 58.5 158 56.5 168C55 176 53.5 184 52 187C50.5 184 51 174 51.5 166C52 156 53 146 56 142Z M45 144C42.5 150 43 160 45 168C46 176 47 183 48.3 186C49.5 182 49.3 172 49 164C48.8 155 48 147 45 144Z',
  }],
  thigh: ['M50 184C36 184 28 194 28 208C28 224 31 240 34 256C36 270 37 284 37 296C37 306 44 310 50 310C58 310 63 305 64 297C66 284 70 268 72 250C73.5 234 73 218 70 204C67 192 60 184 50 184Z', {
    quads: 'M52 200C48 214 47 232 49 250C51 266 55 280 59 287C62 282 61 268 60 254C59 236 58 216 55 202C54 198 53 197 52 200Z M60 198C58 206 60 222 61.5 238C63 254 63 270 63.5 280C65.5 276 68 264 70 250C71.5 234 71 216 68 204C66 197 62 194 60 198Z',
    hams: 'M45 214C46 232 46 250 48.5 266C50 278 50 288 47 294C44 290 43 276 42 264C41 248 40 232 41 220C42 214 44 210 45 214Z M37 218C33 222 32 232 33.5 244C35 258 37 272 38.5 284C39.5 291 42 290 41.5 282C41 268 39.5 252 39 238C38.7 230 39 220 37 218Z',
  }],
  shin: ['M38 292C36 302 32 312 31 324C30 338 35 352 40 364C42 371 43 378 43 386L57 386C57 376 58 366 60 354C63 338 64 322 64 308C64 300 64 294 62 290C58 284 42 284 38 292Z', {
    calves: 'M37 304C33 312 32 324 34 336C36 346 40 354 43 356C45 348 45 334 44 322C43 314 41 304 37 304Z M46 310C46.5 322 48 336 47.5 350C48 360 49.5 366 51 360C53 348 53.5 332 52 320C51 314 47.5 306 46 310Z',
    rest: 'M57 306C55 314 56 330 57 346C58 354 58.5 350 59.5 342C61.5 330 62 316 61 308C60 303 58 302 57 306Z M56 288C60 286 63.5 290 63 296C62.5 301 58 302 55.5 299C54 296 54 290 56 288Z',
  }],
};
/* кости: откуда и куда идёт каждая часть, спереди и сбоку */
const FIG_BONE = { upper: [[56, 80], [44, 141]], fore: [[44, 141], [25, 190]], thigh: [[79, 206], [78, 298]], shin: [[78, 298], [78, 380]] };
const FIG_BONE_SIDE = { torso: [[50, 80], [50, 206]], upper: [[50, 80], [50, 143]], fore: [[50, 141], [50, 193]], thigh: [[50, 206], [50, 298]], shin: [[50, 298], [50, 380]] };
const FIG_K = .29; /* толщина частей: масштаб карты на схеме */
/* контур разбирается один раз: дальше меняются только координаты */
const _figPath = new Map();
const figMap = (d, at) => {
  let p = _figPath.get(d);
  if (!p) { p = d.match(/[A-Z][^A-Z]*/g).map(c => { const v = (c.slice(1).match(/-?[\d.]+/g) || []).map(Number); return [c[0], v.flatMap((x, i) => i % 2 ? [] : [[x, v[i + 1]]])]; }); _figPath.set(d, p); }
  return p.map(([c, pts]) => c + pts.map(z => at(z).map(vNum).join(' ')).join(' ')).join('');
};
/* перенос части с кости карты A→B на кость позы a→b. Длина подгоняется под позу, толщина и концы у суставов нет. flip: 1 или -1, зеркально */
const figBone = ([A, B], a, b, flip = 1, k = FIG_K) => {
  const U = vUnit(A, B), L = vLen(A, B), u = vUnit(a, b), l = vLen(a, b);
  return ([x, y]) => {
    const X = x - A[0], Y = y - A[1], t = X * U[0] + Y * U[1], w = (Y * U[0] - X * U[1]) * k * flip, s = t < 0 ? t * k : t > L ? l + (t - L) * k : t / L * l;
    return [a[0] + u[0] * s - u[1] * w, a[1] + u[1] * s + u[0] * w];
  };
};
let _figId = 0;

/* Одна поза. ghost — бледный силуэт начала под маленькой схемой, fine — крупная схема: мышцы с объёмом, как на карте */
function PoseFigure({ P, q, mus, ghost, fine, crownOnly }) {
  const [gid] = useState(() => 'fig-shade-' + (++_figId));
  const FILL = ghost ? 'var(--fig-far)' : 'var(--fig)', LINE = 'var(--fig-line)';
  const tone = m => mus.main.includes(m) ? 'var(--accent)' : mus.help.includes(m) ? 'var(--fig-help)' : 'var(--fig-rest)';
  /* работающие рисуются последними и чуть шире, чтобы их было видно и на маленькой схеме */
  const rank = m => mus.main.includes(m) ? 2 : mus.help.includes(m) ? 1 : 0;
  let i = 0;
  const line = (d, w = .8) => ghost ? null : <path key={'c' + i++} d={d} fill="none" stroke={LINE} strokeWidth={w} strokeLinecap="round" />;
  /* группа частей с одним общим контуром: внутри, на суставах, линий нет. join — заплатка, которая сращивает её с телом */
  const part = (paths, far, join) => <g key={'p' + i++}>
    {!ghost && paths.map(d => <path key={'l' + i++} d={d} fill="none" stroke={far ? 'var(--fig-rest)' : LINE} strokeWidth="1.3" strokeLinejoin="round" />)}
    {paths.concat(join || []).map(d => <path key={'f' + i++} d={d} fill={far ? 'var(--fig-far)' : FILL} />)}
  </g>;
  const muscles = list => ghost ? null : <g key={'m' + i++}>{list.filter(Boolean).sort((a, b) => rank(a[0]) - rank(b[0])).map(([m, d]) => <React.Fragment key={'f' + i++}><path d={d} fill={tone(m)} stroke={rank(m) ? tone(m) : 'none'} strokeWidth=".5" strokeLinejoin="round" />{fine && <path d={d} fill={`url(#${gid})`} />}</React.Fragment>)}</g>;
  const defs = fine && !ghost && <defs key="defs"><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".24" /></linearGradient></defs>;
  const front = !!P.a.sl, side = P.a.s ? q.f || poseFace(P) : 1;
  const fist = (e, w, hand) => { const u = vUnit(e, w); return limbPath([w[0] - u[0] * 1.2, w[1] - u[1] * 1.2], hand || [w[0] + u[0] * 1.9, w[1] + u[1] * 1.9], 1.9, 2.8, 2.8, 2.4); };

  /* рука сбоку (и на виде сверху): f — с какой стороны бицепс */
  const armSide = (s, e, w, f, far, hand) => {
    if (!s || !e || !w) return null;
    const up = figBone(FIG_BONE_SIDE.upper, s, e, f), lo = figBone(FIG_BONE_SIDE.fore, e, w, f), [U, um] = FIG_SIDE.upper, [F, fm] = FIG_SIDE.fore;
    return <g key={'a' + i++}>{part([figMap(U, up), figMap(F, lo), fist(e, w, hand)], far)}{!far && muscles([...Object.keys(um).map(m => [m, figMap(um[m], up)]), ['fore', figMap(fm.fore, lo)]])}</g>;
  };

  /* макушка: to — в какую сторону смотрит нос, 0 — его не видно */
  const crown = to => <g key="crown">{part([`M${q.h[0]} ${q.h[1] - 7.2} a5.8 7.2 0 1 1 -.01 0Z`])}{!ghost && to !== 0 && <path d={`M${q.h[0] - 1.6} ${q.h[1] + to * 6.7} L${q.h[0]} ${q.h[1] + to * 9.2} L${q.h[0] + 1.6} ${q.h[1] + to * 6.7} Z`} fill={LINE} />}</g>;

  if (crownOnly) return crown(0); /* вид от головы: голова ближе к зрителю, чем гриф */
  if (P.top) {
    const m = vMid(q.sl, q.sr), hands = vMid(q.wl, q.wr), A = P.a, B = { ...A, ...P.b }, to = Math.sign(A.wl[1] + A.wr[1] + B.wl[1] + B.wr[1] - 2 * (A.sl[1] + B.sl[1])) || -1, fwd = [0, to];
    const bend = (s, e, w) => { const c = (e[0] - s[0]) * (w[1] - e[1]) - (e[1] - s[1]) * (w[0] - e[0]), u = vUnit(s, e); return vLen(s, e) * vLen(e, w) * .12 < Math.abs(c) ? -Math.sign(c) : (hands[0] - s[0]) * -u[1] + (hands[1] - s[1]) * u[0] > 0 ? -1 : 1; };
    const one = (s, e, w) => armSide(s, e, w, bend(s, e, w));
    return <g>{defs}{part([limbPath(q.sl, q.sr, 5.4, 7.2, 7.2, 5.4)])}
      {muscles([[q.sl, 1], [q.sr, -1]].flatMap(([s, d]) => [['chest', bellyPath([s[0] + d, s[1]], [m[0] - d * .5, m[1]], fwd, .05, 1, 1, 6.4)], ['upback', bellyPath(s, m, fwd, .1, .94, -6.2, -1)]]))}
      {one(q.sl, q.el, q.wl)}{one(q.sr, q.er, q.wr)}
      {crown(to)}</g>;
  }

  /* голова без лица, как на карте: look — куда смотрит на виде сбоку, 0 — к зрителю или от него */
  const head = (h, neck, look) => {
    const u = vUnit(h, neck), s = look === -1 ? -1 : 1, n = [-u[1] * s, u[0] * s], sideways = look === 1 || look === -1, z = .87, at = (a, w) => vAt(h, u, n, a * z, w * z);
    const skull = sideways
      ? `M${at(-7.6, -.6)} C${at(-7.8, 4)} ${at(-5.4, 5.9)} ${at(-1.6, 5.9)} L${at(1.2, 7.4)} L${at(2, 6)} C${at(2.8, 6.4)} ${at(3.6, 6.2)} ${at(4, 5.6)} C${at(6.4, 5.8)} ${at(7.4, 4.2)} ${at(7, 2.4)} C${at(6.6, 0)} ${at(5.2, -2)} ${at(4.6, -4)} C${at(2, -7)} ${at(-7.2, -7.8)} ${at(-7.6, -.6)} Z`
      : figMap(HEAD, ([x, y]) => { const a = (y - 23) * .37, w = (x - 100) * .4; return [h[0] + u[0] * a + n[0] * w, h[1] + u[1] * a + n[1] * w]; });
    return <g key={'h' + i++}>{part(sideways || P.nn ? [limbPath(h, neck, 2.7, 2.7, 2.7, 3.6), skull] : [skull])}
      {sideways ? line(`M${at(-.4, -1.4)} Q${at(.8, -3)} ${at(2.4, -1)}`) : [1, -1].map(d => line(`M${at(-.6, d * 5.7)} Q${at(-.8, d * 7.2)} ${at(2.4, d * 5.1)}`))}</g>;
  };

  if (front) {
    const { sl, sr, pl, pr } = q, ms = vMid(sl, sr), mp = vMid(pl, pr), t = vUnit(ms, mp), x = vUnit(sl, sr), hx = vUnit(pl, pr), hang = vLen(ms, mp);
    /* наклон к зрителю: корпус короткий, сверху видна верхняя часть спины */
    const over = !P.back && !P.fr && hang < 21, back = P.back || q.bk || over, M = SHAPES[back ? 'back' : 'front'];
    const k0 = vLen(sl, sr) / 88, k1 = Math.max(vLen(pl, pr) / 47, .26);
    const nk = vUnit(ms, q.h), nx = [-nk[1], nk[0]], lean = !over && nk[0] * t[0] + nk[1] * t[1] < -.3 && Math.abs(nk[0] * t[1] - nk[1] * t[0]) > .1;
    /* корпус: ширина плеч и таза берётся из позы, между ними плавный переход */
    const body = d => ([X, Y]) => {
      const f = (Math.max(Y, over ? 64 : 0) - 80) / 126, c = Math.max(0, Math.min(1, f)), k = k0 + (k1 - k0) * c, w = (X - 100) * k * d, along = f < 0 ? f * 126 * FIG_K : f > 1 ? hang + (f - 1) * 126 * FIG_K : f * hang;
      /* шея идёт за головой: выше ключиц ось корпуса плавно переходит в ось шеи */
      const g = lean ? Math.max(0, Math.min(1, (70 - Y) / 14)) : 0, ax = [t[0] * (1 - g) - nk[0] * g, t[1] * (1 - g) - nk[1] * g], cr = [x[0] * (1 - g) + nx[0] * g, x[1] * (1 - g) + nx[1] * g];
      return [ms[0] + ax[0] * along + (cr[0] * (1 - c) + hx[0] * c) * w, ms[1] + ax[1] * along + (cr[1] * (1 - c) + hx[1] * c) * w];
    };
    const sides = [1, -1], limbs = [[sl, q.el, q.wl, pl, q.kl, q.al, 1], [sr, q.er, q.wr, pr, q.kr, q.ar, -1]];
    const bone = (n, a, b, d) => a && b && figBone(FIG_BONE[n], a, b, d);
    const put = (at, ids, n) => at ? ids.filter(m => M[m]).map(m => [n || (CHEST_PARTS.includes(m) ? 'chest' : m), figMap(M[m], at)]) : [];
    const [REST_KNEE, REST_SHIN] = BODY_REST.front.split(/(?=M75 312)/);
    const legs = limbs.map(([, , , p, k, a, d]) => {
      const th = bone('thigh', p, k, d), sh = bone('shin', k, a, d);
      return th && sh && { skin: [figMap(FIG_FRONT.thigh, th), figMap(FIG_FRONT.shin, sh)], mus: [...put(th, ['quads', 'hams', 'add']), ...put(sh, ['calves']), ...(back ? [['', figMap(BODY_REST.back, sh)]] : [['', figMap(REST_KNEE, sh)], ['', figMap(REST_SHIN, sh)]])] };
    }).filter(Boolean);
    /* плечо, прижатое к груди, рисуется поверх корпуса со своим контуром, остальные срастаются с ним, как на карте */
    const arms = limbs.map(([s, e, w, , , , d]) => {
      const up = bone('upper', s, e, d), lo = bone('fore', e, w, d);
      if (!up || !lo) return null;
      const near = ((e[0] - ms[0]) * x[0] + (e[1] - ms[1]) * x[1]) * -d < vLen(sl, sr) / 2 - 2 && (e[0] - ms[0]) * t[0] + (e[1] - ms[1]) * t[1] > 0;
      return { near, up: figMap(FIG_FRONT.upper, up), lo: [figMap(FIG_FRONT.fore, lo), fist(e, w)], join: limbPath(e, [e[0] + (s[0] - e[0]) * .2, e[1] + (s[1] - e[1]) * .2], 2.2, 2.3, 2.3, 2.3),
        upMus: [...put(up, ['sdelt', 'fdelt', 'rdelt', 'biceps', 'triceps']), !back && ['triceps', figMap(FIG_TRI, up)]], loMus: put(lo, ['fore']) };
    }).filter(Boolean);
    const joined = arms.filter(a => !a.near), torsoIds = ['traps', 'upback', 'lats', 'lback', 'chU', 'chM', 'chL', 'obl', 'abs', 'abd', 'glutes'];
    const armTop = <g key="arms">{arms.map((a, j) => <g key={j}>{a.near && part([a.up])}{a.near && muscles(a.upMus)}{part(a.lo, false, [a.join])}{muscles([...a.loMus, ...a.upMus.filter(m => m && !a.near)])}</g>)}</g>;
    /* со спины руки, сведённые перед грудью, скрыты корпусом */
    const hidden = P.back && q.wl[0] > sl[0] + 1 && q.wr[0] < sr[0] - 1 && q.wl[1] > q.h[1] + 6 && q.wr[1] > q.h[1] + 6;
    return <g>{defs}{hidden && armTop}
      {part([...legs.flatMap(l => l.skin), ...joined.map(a => a.up), ...sides.map(d => figMap(FIG_FRONT.torso, body(d))), ...(over ? [] : [limbPath(q.h, ms, 2.9, 2.9, 2.9, 3.4)])])}
      {muscles(legs.flatMap(l => l.mus))}{muscles(sides.flatMap(d => put(body(d), torsoIds)))}
      {over ? crown(0) : head(q.h, ms, 0)}{!hidden && armTop}</g>;
  }

  /* вид сбоку */
  /* q.cv — изгиб позвоночника: больше нуля спина круглая, меньше нуля прогиб */
  const spine = figBone(FIG_BONE_SIDE.torso, q.s, q.p, -side), tu = vUnit(q.s, q.p), tl = vLen(q.s, q.p);
  const trunk = !q.cv ? spine : z => { const v = spine(z), c = Math.max(0, Math.min(1, ((v[0] - q.s[0]) * tu[0] + (v[1] - q.s[1]) * tu[1]) / tl)), b = 4 * c * (1 - c) * -q.cv * side; return [v[0] - tu[1] * b, v[1] + tu[0] * b]; };
  const [T, tm] = FIG_SIDE.torso, on = ids => muscles(ids.map(m => [m, figMap(tm[m], trunk)]));
  const leg = (p, k, a, toe, far) => {
    if (!p || !k || !a) return null;
    const th = figBone(FIG_BONE_SIDE.thigh, p, k, -side), sh = figBone(FIG_BONE_SIDE.shin, k, a, -side), v = vUnit(k, a), t = P.nn ? [a[0] + v[0] * 3, a[1] + v[1] * 3] : toe, z = t && vUnit(a, t), [H, hm] = FIG_SIDE.thigh, [S, sm] = FIG_SIDE.shin;
    return <g key={'l' + i++}>{part([figMap(S, sh), figMap(H, th), t && limbPath([a[0] - z[0] * 2.4, a[1] - z[1] * 2.4], t, 2.6, 2.7, 2.7, 1.8)].filter(Boolean), far, far ? null : [limbPath(vMid(q.s, p), p, 3, 3.4, 3.4, 4.4)])}
      {!far && muscles([...Object.keys(hm).map(m => [m, figMap(hm[m], th)]), ...Object.keys(sm).map(m => [m, figMap(sm[m], sh)])])}</g>;
  };
  const arm = (s, e, w, far, hand) => {
    if (!s || !e || !w) return null;
    const flex = poseTurn(s, e, w); /* бицепс там, куда сгибается локоть */
    return armSide(s, e, w, Math.abs(flex) > 25 ? -Math.sign(flex) : -side, far, hand);
  };
  return <g>{defs}
    {arm(q.s, q.e2, q.w2, 1)}{leg(q.p, q.k2, q.a2, q.t2, 1)}
    {head(q.h, q.s, P.nn ? 0 : side)}{part([figMap(T, trunk)])}
    {on(['traps', 'upback', 'lats', 'lback', 'chest', 'abs', 'obl'])}
    {leg(q.p, q.k, q.a, q.t)}
    {on(['glutes', 'abd'])}
    {arm(q.s, q.e, q.w, 0, q.n)}
  </g>;
}

/* Подпись под крупной схемой: что означает цвет и какие мышцы работают */
function PoseMuscleKey({ lib }) {
  const key = lib.pose || POSE_OF[lib.name], { main, help } = poseMuscles(lib, key);
  const Row = ({ c, t, ids }) => ids.length > 0 && <div className="flex items-baseline gap-2"><span aria-hidden="true" className="shrink-0 rounded-full" style={{ width: 10, height: 10, background: c }} /><span><span className="font-semibold">{t}: </span><span className="t-sec">{ids.map(m => lowCase(MUSCLES[m])).join(', ')}</span></span></div>;
  if (!main.length) return null;
  return <div data-pose-muscles="" className="mt-3 text-[14px] leading-snug flex flex-col gap-1"><Row c="var(--accent)" t={POSE_STRETCH.has(key) ? RQ('Тянутся', 'Stretching') : RQ('Работают', 'Working')} ids={main} /><Row c="var(--fig-help)" t={RQ('Помогают', 'Helping')} ids={help} /></div>;
}
