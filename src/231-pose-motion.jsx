/* ---------- Движение схемы: промежуточная поза между началом и концом ---------- */
/* Кости поворачиваются, а не сжимаются. Рука или нога, которая стоит на месте (пол, перекладина), там и остаётся: сустав между ней и телом
   находим по длине двух костей. t — от 0 (начало) до 1 (конец) */
function poseAt(A, B, t) {
  if (!B || t >= 1) return B || A;
  if (t <= 0) return A;
  /* дальняя рука или нога, которой в начале не видно, выходит из-за ближней */
  A = { ...A }; ['e', 'w', 'k', 'a', 't'].forEach(k => { if (B[k + 2] && !A[k + 2] && A[k]) A[k + 2] = A[k]; });
  const mix = (a, b) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t), q = {};
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), has = (...k) => k.every(x => Array.isArray(A[x]) && Array.isArray(B[x])), still = k => dist(A[k], B[k]) < 5;
  /* конец кости: угол и длина меняются плавно, поворот — в ближнюю сторону */
  const turn = (from, k) => {
    const a = [A[k][0] - A[from][0], A[k][1] - A[from][1]], b = [B[k][0] - B[from][0], B[k][1] - B[from][1]];
    const x = Math.atan2(a[1], a[0]), d = Math.atan2(b[1], b[0]) - x, an = x + Math.atan2(Math.sin(d), Math.cos(d)) * t, r = mix(Math.hypot(...a), Math.hypot(...b));
    return [q[from][0] + Math.cos(an) * r, q[from][1] + Math.sin(an) * r];
  };
  const bend = (P, r, m, e) => (P[m][0] - P[r][0]) * (P[e][1] - P[r][1]) - (P[m][1] - P[r][1]) * (P[e][0] - P[r][0]);
  const limb = (r, m, e) => {
    if (!has(m, e)) return;
    q[e] = mix(A[e], B[e]);
    const u = bend(A, r, m, e), w = bend(B, r, m, e);
    if (!still(e) || (Math.abs(u) > 60 && Math.abs(w) > 60 && u * w < 0)) { if (still(e)) q[m] = mix(A[m], B[m]); else { q[m] = turn(r, m); q[e] = turn(m, e); } return; }
    const l1 = mix(dist(A[r], A[m]), dist(B[r], B[m])), l2 = mix(dist(A[m], A[e]), dist(B[m], B[e])), d = Math.max(0.01, dist(q[r], q[e]));
    const x = Math.max(-l1, Math.min(l1, (l1 * l1 - l2 * l2 + d * d) / (2 * d))), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * (u + w >= 0 ? -1 : 1), n = [(q[e][0] - q[r][0]) / d, (q[e][1] - q[r][1]) / d];
    q[m] = [q[r][0] + n[0] * x - n[1] * h, q[r][1] + n[1] * x + n[0] * h];
  };
  Object.keys(A).forEach(k => { q[k] = A[k] && B[k] != null ? mix(A[k], B[k]) : A[k]; });
  if (A.sl) { limb('sl', 'el', 'wl'); limb('sr', 'er', 'wr'); limb('pl', 'kl', 'al'); limb('pr', 'kr', 'ar'); if (A.a2 && B.a2) q.a2 = dist(A.a2, A.al) < 1 ? q.al : q.a2; return q; }
  if (has('k', 'p') && still('k') && !still('p')) q.p = turn('k', 'p');
  if (has('p', 's') && !still('s')) q.s = turn('p', 's');
  q.h = turn('s', 'h');
  limb('s', 'e', 'w'); limb('s', 'e2', 'w2'); limb('p', 'k', 'a'); limb('p', 'k2', 'a2');
  if (has('t')) q.t = turn('a', 't');
  if (has('t2', 'a2')) q.t2 = turn('a2', 't2');
  if (has('n')) q.n = turn('w', 'n');
  return q;
}
/* Ход времени: плавно туда, пауза, плавно обратно, пауза. ms — сколько прошло */
const POSE_GO = 1300, POSE_HOLD = 600;
const poseTime = ms => {
  const x = ms % (2 * (POSE_GO + POSE_HOLD)), ease = v => (1 - Math.cos(Math.PI * v)) / 2;
  return x < POSE_HOLD ? 0 : x < POSE_HOLD + POSE_GO ? ease((x - POSE_HOLD) / POSE_GO) : x < 2 * POSE_HOLD + POSE_GO ? 1 : 1 - ease((x - 2 * POSE_HOLD - POSE_GO) / POSE_GO);
};
const poseOf = lib => (lib && POSE[lib.pose || POSE_OF[lib.name]]) || null;
/* Схема крупно. Если в системе выключена анимация, фигура стоит, пока человек сам не нажмёт «Показать движение» */
function PoseSheet({ lib, title, about, tip, onClose }) {
  useDialogFocus(onClose);
  const moves = !!poseOf(lib).b, [run, setRun] = useState(() => moves && !reduceMotion()), [t, setT] = useState(null), ms = useRef(0);
  useEffect(() => {
    if (!run) return;
    let id = 0, was = 0;
    const step = now => { if (was) ms.current += Math.min(50, now - was); was = now; setT(poseTime(ms.current)); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [run]);
  return ReactDOM.createPortal(
    <div className="veil fixed inset-0" style={{ zIndex: 90 }} role="dialog" aria-modal="true" aria-label={title} onClick={ev => ev.stopPropagation()}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-app)', opacity: 0.72 }} onClick={onClose} />
      <div className="enter absolute left-0 right-0 bottom-0 gutter" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--bg-card)] flex flex-col overflow-hidden" style={{ border: '1px solid var(--border-accent)', maxHeight: '88vh' }}>
          <div className="min-h-0 overflow-y-auto p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="min-w-0 text-[20px] font-bold leading-snug break-words" style={{ letterSpacing: '-0.02em' }}>{title}</h2>
              <button aria-label={i18t("Close")} onClick={onClose} className="w-11 h-11 rounded-full bg-[var(--bg-control)] t-sec flex items-center justify-center shrink-0" style={tapStyle}><Icon n="x" size={17} /></button>
            </div>
            <div className="mt-2 flex justify-center" data-pose-t={t == null ? '' : Math.round(t * 100)}><ExPose lib={lib} size={272} at={t} label={i18t("Diagram: {{n}}", { n: title })} /></div>
            {moves && <button onClick={() => setRun(r => !r)} className="mt-3 mx-auto h-11 px-4 rounded-full text-[14px] font-semibold flex items-center gap-2" style={{ ...tapStyle, ...btnSoft }}><Icon n={run ? 'pause' : 'play'} size={15} />{run ? RQ('Остановить', 'Pause') : RQ('Показать движение', 'Show the movement')}</button>}
            {about && <p className="mt-3 text-[14px] t-sec leading-snug">{about}</p>}
            {tip && <p className="mt-1.5 text-[14px] leading-snug"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{tip}</p>}
          </div>
        </div>
      </div>
    </div>, document.body);
}
/* Маленькая схема, которая по нажатию открывается крупно. Значок в углу подсказывает, что фигура двигается */
function PoseButton({ lib, size, title, about, tip, className = '' }) {
  const [open, setOpen] = useState(false), P = poseOf(lib);
  if (!P) return null;
  return (
    <>
      <button type="button" data-pose-open="" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={RQ('Показать крупно', 'Show larger') + ': ' + title} className={'relative block ' + className} style={tapStyle}>
        <ExPose lib={lib} size={size} />
        {P.b && <span aria-hidden="true" className="absolute flex items-center justify-center rounded-full" style={{ right: -4, bottom: -4, width: 20, height: 20, background: 'var(--accent-low)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}><Icon n="play" size={9} /></span>}
      </button>
      {open && <PoseSheet lib={lib} title={title} about={about} tip={tip} onClose={() => setOpen(false)} />}
    </>
  );
}
