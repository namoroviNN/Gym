/* ---------- Фигура на схемах: тот же вид, что у «Карты нагрузки» ----------
   Тело тёмное, на нём мышцы; работающие горят фиолетовым, помогающие приглушены, снаряд светлый. */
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
};
const POSE_STRETCH = new Set(['hipOpen', 'fold', 'catCow', 'child', 'quad', 'door', 'wristStretch', 'neck', 'figure4', 'calfWall', 'cobra', 'butterfly']);
/* Мышцы упражнения для схемы: главные и помогающие */
const poseMuscles = (lib, key) => {
  const w = (lib.name && exWeights(null, lib.name)) || POSE_MUS[key] || {}, ids = Object.keys(w).filter(m => w[m] >= 30).sort((a, b) => w[b] - w[a]);
  const top = Math.min(80, w[ids[0]] || 0);
  return { main: ids.filter(m => w[m] >= top), help: ids.filter(m => w[m] < top) };
};

/* Одна поза. ghost — бледный силуэт начала под маленькой схемой */
function PoseFigure({ P, q, mus, ghost }) {
  const FILL = ghost ? 'var(--fig-far)' : 'var(--fig)', LINE = 'var(--fig-line)', HAIR = 'var(--fig-hair)';
  const tone = m => mus.main.includes(m) ? 'var(--accent)' : mus.help.includes(m) ? 'var(--fig-help)' : 'var(--fig-rest)';
  /* работающие рисуются последними и чуть шире, чтобы их было видно и на маленькой схеме */
  const rank = m => mus.main.includes(m) ? 2 : mus.help.includes(m) ? 1 : 0;
  let i = 0;
  const fill = (d, c, o) => <path key={'f' + i++} d={d} fill={c} opacity={o} />;
  /* группа частей с одним общим контуром: внутри, на суставах, линий нет. join — заплатка, которая сращивает её с телом */
  const part = (paths, far, join) => <g key={'p' + i++}>
    {!ghost && paths.map(d => <path key={'l' + i++} d={d} fill="none" stroke={far ? 'var(--fig-rest)' : LINE} strokeWidth="1.8" strokeLinejoin="round" />)}
    {paths.concat(join || []).map(d => fill(d, far ? 'var(--fig-far)' : FILL))}
  </g>;
  const muscles = (...list) => ghost ? null : <g key={'m' + i++}>{list.filter(Boolean).sort((a, b) => rank(a[0]) - rank(b[0])).map(([m, d]) => <path key={'f' + i++} d={d} fill={tone(m)} stroke={rank(m) ? tone(m) : 'none'} strokeWidth="1.1" strokeLinejoin="round" />)}</g>;
  const line = (d, w = .9, c = LINE) => ghost ? null : <path key={'c' + i++} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const front = !!P.a.sl, side = P.a.s ? q.f || poseFace(P) : 1;

  /* рука: n — сторона бицепса; strips — какие мышцы плеча видны с этого ракурса: [мышца, от, до] поперёк */
  const arm = (s, e, w, n, far, hand, cap, strips) => {
    if (!s || !e || !w) return null;
    const u = vUnit(e, w), fu = vUnit(s, e), long = vLen(s, e) > 7, fn = [-u[1], u[0]], tip = hand || [w[0] + u[0] * 1.8, w[1] + u[1] * 1.8];
    const paths = [limbPath(s, e, 4.2, 3.9, 3.9, 2.8), limbPath(e, w, 2.9, 3.6, 3.4, 2.1), limbPath([w[0] - u[0], w[1] - u[1]], tip, 2.4, 2.9, 2.9, 2.5)];
    return <g key={'a' + i++}>{part(paths, far)}
      {!far && muscles(...(long ? [...strips.map(([m, a, b]) => [m, bellyPath(s, e, n, .3, .98, a, b)]), ...cap.map(([m, a, b]) => [m, bellyPath([s[0] - fu[0] * 3, s[1] - fu[1] * 3], e, n, 0, .5, a, b)])] : [[cap[0][0], bellyPath([s[0] - fu[0] * 3, s[1] - fu[1] * 3], e, n, 0, 1, -3, 3)]]), ['fore', bellyPath(e, w, fn, .04, .8, -2.5, 2.5)])}
      {!far && line(`M${vAt(w, u, fn, -1.4, 2.1)} L${vAt(w, u, fn, -1.4, -2.1)}`, .8)}</g>;
  };

  if (P.top) {
    const m = vMid(q.sl, q.sr), hands = vMid(q.wl, q.wr), A = P.a, B = { ...A, ...P.b }, to = Math.sign(A.wl[1] + A.wr[1] + B.wl[1] + B.wr[1] - 2 * (A.sl[1] + B.sl[1])) || -1, fwd = [0, to];
    const bend = (s, e, w) => { const c = (e[0] - s[0]) * (w[1] - e[1]) - (e[1] - s[1]) * (w[0] - e[0]), u = vUnit(s, e); return vLen(s, e) * vLen(e, w) * .12 < Math.abs(c) ? [-u[1] * Math.sign(c), u[0] * Math.sign(c)] : (hands[0] - s[0]) * -u[1] + (hands[1] - s[1]) * u[0] > 0 ? [-u[1], u[0]] : [u[1], -u[0]]; };
    const one = (s, e, w) => arm(s, e, w, bend(s, e, w), false, null, [['sdelt', -1.4, 1.4], ['fdelt', 1.5, 4], ['rdelt', -4, -1.5]], [['biceps', .2, 3.4], ['triceps', -3.4, -.2]]);
    return <g>{part([limbPath(q.sl, q.sr, 6, 7.4, 7.4, 6)])}
      {muscles(['chest', bellyPath([q.sl[0] + 1, q.sl[1]], [m[0] - .5, m[1]], fwd, .05, 1, 1, 6.6)], ['chest', bellyPath([q.sr[0] - 1, q.sr[1]], [m[0] + .5, m[1]], fwd, .05, 1, 1, 6.6)], ['upback', bellyPath(q.sl, m, fwd, .1, 1, -6.4, -1)], ['upback', bellyPath(q.sr, m, fwd, .1, 1, -6.4, -1)])}
      {one(q.sl, q.el, q.wl)}{one(q.sr, q.er, q.wr)}
      <ellipse cx={q.h[0]} cy={q.h[1]} rx="7.2" ry="8.2" fill={ghost ? FILL : HAIR} stroke={ghost ? 'none' : LINE} strokeWidth="1" />
      {!ghost && fill(`M${q.h[0] - 1.8} ${q.h[1] + to * 7.6} L${q.h[0]} ${q.h[1] + to * 10.6} L${q.h[0] + 1.8} ${q.h[1] + to * 7.6} Z`, LINE)}</g>;
  }

  /* голова: look — куда смотрит на виде сбоку, 0 — лицом к зрителю, 'back' — затылком, 'top' — видна макушка */
  const head = (h, neck, look) => {
    const u = vUnit(h, neck), s = typeof look === 'number' && look ? look : 1, n = [-u[1] * s, u[0] * s], sideways = look === 1 || look === -1, at = (a, w) => vAt(h, u, n, a, w);
    const skull = sideways
      ? `M${at(-7.4, -.6)} C${at(-7.6, 4)} ${at(-5, 5.9)} ${at(-1.6, 5.9)} L${at(1.2, 7.7)} L${at(2, 6)} C${at(2.8, 6.4)} ${at(3.6, 6.2)} ${at(4, 5.6)} C${at(6.4, 5.8)} ${at(7.4, 4.2)} ${at(7, 2.4)} C${at(6.6, 0)} ${at(5.2, -2)} ${at(4.6, -4)} C${at(2, -7)} ${at(-7, -7.6)} ${at(-7.4, -.6)} Z`
      : `M${at(-7.6, 0)} C${at(-7.6, 7.6)} ${at(2, 7)} ${at(5, 4)} Q${at(7.4, 1.8)} ${at(7.4, 0)} Q${at(7.4, -1.8)} ${at(5, -4)} C${at(2, -7)} ${at(-7.6, -7.6)} ${at(-7.6, 0)} Z`;
    const hair = sideways ? `M${at(-3.4, 5.6)} C${at(-6, 6.2)} ${at(-9, 3.4)} ${at(-8.2, -1)} C${at(-7.8, -7.6)} ${at(1, -7.6)} ${at(3.6, -4.6)} C${at(2.2, -2.6)} ${at(.8, -1.8)} ${at(-1, -1.6)} C${at(-3, 1)} ${at(-3.6, 3)} ${at(-3.4, 5.6)} Z`
      : look === 'back' || look === 'top' ? `M${at(-8.2, 0)} C${at(-8.4, 8)} ${at(1, 7.4)} ${at(4, 4.2)} Q${at(5.4, 0)} ${at(4, -4.2)} C${at(1, -7.4)} ${at(-8.4, -8)} ${at(-8.2, 0)} Z`
        : `M${at(-1.2, 5.9)} C${at(-6, 7.6)} ${at(-8.6, 4)} ${at(-8.4, 0)} C${at(-8.6, -4)} ${at(-6, -7.6)} ${at(-1.2, -5.9)} C${at(-3.6, -4.6)} ${at(-4.6, -2)} ${at(-4.2, 0)} C${at(-4.6, 2)} ${at(-3.6, 4.6)} ${at(-1.2, 5.9)} Z`;
    return <g key={'h' + i++}>{part([limbPath(h, neck, 3.2, 3.2, 3.2, 4.2), skull])}{!ghost && fill(hair, HAIR)}
      {!ghost && sideways && <>{line(`M${at(-.6, 3.4)} L${at(-.6, 4.7)}`, 1.3)}{line(`M${at(-.4, -1.4)} Q${at(.8, -3)} ${at(2.2, -1.2)}`)}{line(`M${at(4, 3.8)} L${at(3.9, 5.2)}`)}</>}
      {!ghost && look === 0 && <>{line(`M${at(-.4, 2.5)} L${at(.1, 2.5)} M${at(-.4, -2.5)} L${at(.1, -2.5)}`, 1.5)}{line(`M${at(4.1, 1.5)} Q${at(4.8, 0)} ${at(4.1, -1.5)}`)}</>}
    </g>;
  };

  if (front) {
    const { sl, sr, pl, pr } = q, ms = vMid(sl, sr), mp = vMid(pl, pr), t = vUnit(ms, mp), x = vUnit(sl, sr), hx = vUnit(pl, pr), hang = vLen(ms, mp);
    /* наклон к зрителю: корпус короткий, сверху видна верхняя часть спины */
    const over = !P.back && hang < 21, back = P.back || over;
    const L = (f, w) => vAt([ms[0] + (mp[0] - ms[0]) * f, ms[1] + (mp[1] - ms[1]) * f], t, x, 0, w), wide = vLen(sl, sr) / 2, hip = Math.max(vLen(pl, pr) / 2 + 3.6, 8.4);
    const torso = `M${vAt(ms, t, x, -4.6, -3)} L${vAt(ms, t, x, -4.6, 3)} Q${vAt(sr, t, x, -3.6, -2)} ${vAt(sr, t, x, -.5, 3)} C${L(.32, wide + 2)} ${L(.5, hip - 1)} ${L(.68, hip - 1.4)} Q${L(.9, hip - .4)} ${vAt(mp, t, hx, 3, hip)} L${vAt(mp, t, hx, 3, -hip)} Q${L(.9, -hip + .4)} ${L(.68, -hip + 1.4)} C${L(.5, -hip + 1)} ${L(.32, -wide - 2)} ${vAt(sl, t, x, -.5, -3)} Q${vAt(sl, t, x, -3.6, 2)} ${vAt(ms, t, x, -4.6, -3)} Z`;
    const both = f => [f(-1), f(1)];
    const leg = (p, k, a, out) => {
      if (!p || !k || !a) return null;
      const u = vUnit(p, k), n = [u[1] * out, -u[0] * out], v = vUnit(k, a), nv = [v[1] * out, -v[0] * out], foot = P.back ? [a[0] + out * 1.4, a[1] + 2.4] : [a[0] + out * 2.8, a[1] + 2.4], shoe = limbPath(a, foot, 2.5, 3.1, 3.1, 2.9);
      return <g key={'l' + i++}>{part([limbPath(p, k, 5, 5.8, 5.8, 3.6), limbPath(k, a, 3.6, 4.5, 4.5, 2.3), shoe])}{!ghost && fill(shoe, HAIR)}
        {P.back ? muscles(['hams', bellyPath(p, k, n, .2, .95, .3, 4.6)], ['hams', bellyPath(p, k, n, .2, .95, -4.4, -.3)], ['calves', bellyPath(k, a, nv, .04, .66, .3, 4)], ['calves', bellyPath(k, a, nv, .04, .72, -3.8, -.3)])
          : muscles(['add', bellyPath(p, k, n, -.02, .62, -5.2, -2)], ['quads', bellyPath(p, k, n, .04, .9, 1, 4.9)], ['quads', bellyPath(p, k, n, .08, 1, -2.2, .9)], ['calves', bellyPath(k, a, nv, .08, .66, 1.8, 3.9)], ['calves', bellyPath(k, a, nv, .08, .66, -3.9, -1.8)])}
        {!P.back && line(`M${vNum(k[0] - 1.9)} ${vNum(k[1] + 1)} q1.9 1.7 3.8 0`)}</g>;
    };
    const armOf = (s, e, w, out) => {
      if (!s || !e || !w) return null;
      const u = vUnit(s, e), n = [u[1] * out, -u[0] * out], low = u[1] > .35, tri = low ? 1 : -1; /* поднятая рука показывает трицепс снизу, опущенная — снаружи */
      return back
        ? arm(s, e, w, n, false, null, [['sdelt', 1.4, 4], ['rdelt', -3.6, 1.2]], [['triceps', -3.3, 3.3]])
        : arm(s, e, w, n, false, null, [['sdelt', .8, 4], ['fdelt', -3.6, .6]], tri > 0 ? [['biceps', -3.4, 1.3], ['triceps', 1.5, 3.8]] : [['biceps', -1.3, 3.4], ['triceps', -3.8, -1.5]]);
    };
    const chest = d => `M${L(.08, d * .7)} C${L(.02, d * wide * .5)} ${L(.02, d * wide * .8)} ${L(.12, d * wide * .92)} C${L(.3, d * wide * 1.02)} ${L(.4, d * wide * .62)} ${L(.36, d * .7)} Z`;
    const traps = `M${L(-.22, 0)} L${L(-.18, 2.4)} Q${L(-.08, wide * .5)} ${L(-.03, wide * .86)} Q${L(.14, wide * .42)} ${L(.24, 3)} L${L(.5, 0)} L${L(.24, -3)} Q${L(.14, -wide * .42)} ${L(-.03, -wide * .86)} Q${L(-.08, -wide * .5)} ${L(-.18, -2.4)} Z`;
    const lat = d => `M${L(.27, d * (wide + .4))} C${L(.24, d * wide * .5)} ${L(.34, d * 2.6)} ${L(.5, d * 1.4)} C${L(.62, d * 1.2)} ${L(.72, d * 2)} ${L(.76, d * 3)} C${L(.66, d * (hip - 1.6))} ${L(.46, d * (wide - .6))} ${L(.27, d * (wide + .4))} Z`;
    const body = over ? muscles(...both(d => ['lats', bellyPath(ms, mp, x, .4, 1.05, Math.min(d * 1, d * (wide - 1)), Math.max(d * 1, d * (wide - 1)))]), ...both(d => ['upback', bellyPath(ms, mp, x, -.02, .5, Math.min(d * 2, d * (wide - .5)), Math.max(d * 2, d * (wide - .5)))]), ['traps', `M${L(-.2, -3)} L${L(-.2, 3)} L${L(.3, 0)} Z`])
      : P.back ? muscles(...both(d => ['upback', bellyPath(ms, mp, x, .06, .36, Math.min(d * 2.6, d * (wide - .6)), Math.max(d * 2.6, d * (wide - .6)))]), ...both(d => ['lats', lat(d)]), ['traps', traps], ...both(d => ['lback', bellyPath(ms, mp, x, .58, .94, Math.min(d * .3, d * 2.9), Math.max(d * .3, d * 2.9))]), ...both(d => ['glutes', bellyPath(ms, vAt(mp, t, hx, 6, 0).split(' ').map(Number), x, .82, 1.12, Math.min(d * .4, d * (hip - .8)), Math.max(d * .4, d * (hip - .8)))]))
        : muscles(...both(d => ['traps', `M${L(-.2, d * 2.4)} L${L(-.09, d * wide * .62)} L${L(-.02, d * 2)} Z`]), ...both(d => ['chest', chest(d)]), ...both(d => ['obl', bellyPath(ms, mp, x, .4, .9, Math.min(d * 3.9, d * (hip - 1)), Math.max(d * 3.9, d * (hip - 1)))]), ...[.4, .52, .64].flatMap(f => both(d => ['abs', bellyPath([ms[0] + (mp[0] - ms[0]) * f, ms[1] + (mp[1] - ms[1]) * f], [ms[0] + (mp[0] - ms[0]) * (f + .12), ms[1] + (mp[1] - ms[1]) * (f + .12)], x, .02, .98, Math.min(d * .3, d * 3.5), Math.max(d * .3, d * 3.5))])), ['abs', `M${L(.78, -3)} Q${L(.76, 0)} ${L(.78, 3)} L${L(1.02, .4)} L${L(1.02, -.4)} Z`], ...both(d => ['abd', bellyPath(ms, mp, x, .84, 1.16, Math.min(d * (hip - 3), d * (hip - .4)), Math.max(d * (hip - 3), d * (hip - .4)))]));
    const arms = <g key="arms">{armOf(sl, q.el, q.wl, -1)}{armOf(sr, q.er, q.wr, 1)}</g>;
    const joins = [[pl, q.kl], [pr, q.kr]].filter(z => z[1]).map(([p, k]) => limbPath(p, [p[0] + (k[0] - p[0]) * .16, p[1] + (k[1] - p[1]) * .16], 4.2, 4.6, 4.6, 4.4));
    /* со спины руки, сведённые перед грудью, скрыты корпусом */
    const hidden = P.back && q.wl[0] > sl[0] + 1 && q.wr[0] < sr[0] - 1 && q.wl[1] > q.h[1] + 6;
    return <g>{hidden && arms}{!over && head(q.h, ms, P.back ? 'back' : 0)}{leg(pl, q.kl, q.al, -1)}{leg(pr, q.kr, q.ar, 1)}{part([torso], false, joins)}{body}{over && head(q.h, ms, 'top')}{!hidden && arms}</g>;
  }

  /* вид сбоку */
  const u = vUnit(q.s, q.p), n = [-u[1] * side, u[0] * side], d = vLen(q.s, q.p), T = (f, w) => vAt(q.s, u, n, d * f, w);
  const leg = (p, k, a, toe, far) => {
    if (!p || !k || !a) return null;
    const v = vUnit(k, a), t = P.nn ? [a[0] + v[0] * 3, a[1] + v[1] * 3] : toe, z = t && vUnit(a, t), shoe = t && limbPath([a[0] - z[0] * 2.6, a[1] - z[1] * 2.6], t, 3, 3, 3, 2.2), m = vUnit(p, k), nm = [-m[1] * side, m[0] * side], nv = [-v[1] * side, v[0] * side];
    const S = (from, to, r0, f, b, r1) => side > 0 ? limbPath(from, to, r0, f, b, r1) : limbPath(from, to, r0, b, f, r1);
    return <g key={'l' + i++}>{part([S(k, a, 3.6, 3.3, 5.2, 2.3), S(p, k, 5.4, 6, 5.2, 3.7), shoe].filter(Boolean), far, far ? null : [limbPath(vMid(q.s, p), p, 3, 3.4, 3.4, 4.4)])}{!ghost && !far && shoe && fill(shoe, HAIR)}
      {!far && muscles(['hams', bellyPath(p, k, nm, .16, .98, -4.8, -.4)], ['quads', bellyPath(p, k, nm, .04, .96, .3, 5.4)], ['calves', bellyPath(k, a, nv, .02, .68, -4.7, -.5)])}
      {!far && line(`M${vAt(k, m, nm, -2, 2)} Q${vAt(k, m, nm, .4, .4)} ${vAt(k, m, nm, 2.2, 2)}`)}</g>;
  };
  const armSide = (s, e, w, far, hand) => {
    if (!s || !e || !w) return null;
    const a = vUnit(s, e), flex = poseTurn(s, e, w), f = Math.abs(flex) > 25 ? Math.sign(flex) : side; /* бицепс там, куда сгибается локоть */
    return arm(s, e, w, [-a[1] * f, a[0] * f], far, hand, [['fdelt', 1.5, 4.2], ['rdelt', -4.2, -1.5], ['sdelt', -1.7, 1.7]], [['biceps', .2, 3.6], ['triceps', -3.6, -.2]]);
  };
  const torso = `M${T(-.13, 1)} C${T(-.06, 5)} ${T(.12, 7)} ${T(.28, 7)} S${T(.6, 4.8)} ${T(.76, 5.2)} S${T(1.04, 5.6)} ${T(1.08, 3)} L${T(1.1, -4)} C${T(1, -7.8)} ${T(.86, -6.8)} ${T(.72, -4.5)} S${T(.36, -6.8)} ${T(.18, -6.8)} S${T(-.1, -4)} ${T(-.13, 1)} Z`;
  const B = (m, t0, t1, w0, w1) => [m, bellyPath(q.s, q.p, n, t0, t1, w0, w1)];
  return <g>
    {armSide(q.s, q.e2, q.w2, 1)}{leg(q.p, q.k2, q.a2, q.t2, 1)}
    {head(q.h, q.s, P.nn ? 0 : side)}{part([torso])}
    {muscles(B('traps', -.14, .2, -5, -1.4), B('upback', .1, .42, -6.2, -1.6), B('lats', .26, .74, -5.4, .4), B('lback', .48, .9, -5, -1), B('chest', .04, .36, .8, 6.6), B('abs', .36, 1, 1.4, 5.4), B('obl', .46, .92, -1.2, 1.4))}
    {leg(q.p, q.k, q.a, q.t)}
    {muscles(['glutes', bellyPath(q.s, q.p, n, .84, 1.18, -7, -.4)], ['abd', bellyPath(q.s, q.p, n, .84, 1.06, -.2, 3)])}
    {armSide(q.s, q.e, q.w, 0, q.n)}
  </g>;
}

/* Подпись под крупной схемой: что означает цвет и какие мышцы работают */
function PoseMuscleKey({ lib }) {
  const key = lib.pose || POSE_OF[lib.name], { main, help } = poseMuscles(lib, key);
  const Row = ({ c, t, ids }) => ids.length > 0 && <div className="flex items-baseline gap-2"><span aria-hidden="true" className="shrink-0 rounded-full" style={{ width: 10, height: 10, background: c }} /><span><span className="font-semibold">{t}: </span><span className="t-sec">{ids.map(m => lowCase(MUSCLES[m])).join(', ')}</span></span></div>;
  if (!main.length) return null;
  return <div data-pose-muscles="" className="mt-3 text-[14px] leading-snug flex flex-col gap-1"><Row c="var(--accent)" t={POSE_STRETCH.has(key) ? RQ('Тянутся', 'Stretching') : RQ('Работают', 'Working')} ids={main} /><Row c="var(--fig-help)" t={RQ('Помогают', 'Helping')} ids={help} /></div>;
}
