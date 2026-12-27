/* ---------- Схема крупно: начало и конец движения двумя картинками рядом ---------- */
const poseOf = lib => (lib && POSE[lib.pose || POSE_OF[lib.name]]) || null;
function PoseSheet({ lib, title, about, tip, onClose }) {
  useDialogFocus(onClose);
  /* у каждого упражнения четыре картинки: два вида, в каждом начало и конец */
  const [view1, pose2, view2] = poseView2(lib), hold = poseOf(lib).hold;
  const from = RQ('Начало', 'Start'), to = hold === 2 ? RQ('В движении', 'Moving') : hold ? RQ('Удержание', 'Hold') : RQ('Конец', 'End');
  /* вид уже подписан над рядом, поэтому внизу остаётся только подпись про хват или угол */
  const note = !lib.pose && POSE_NOTE[lib.name];
  const Pic = ({ of, only, name, view }) => (
    <figure data-pose-pic={only} className="min-w-0 rounded-[var(--radius-control)] bg-[var(--bg-control)] p-2 flex flex-col items-center">
      <figcaption className="text-[14px] font-semibold mb-1">{name}</figcaption>
      <ExPose lib={of} size={260} only={only} label={title + ': ' + (view ? view + ', ' : '') + name} />
    </figure>
  );
  const Pair = ({ of, view, names = [from, to] }) => (
    <div className="mt-3">
      <div className="mb-1.5 text-[14px] t-sec">{view}</div>
      <div className="grid grid-cols-2 gap-2"><Pic of={of} view={view} only="a" name={names[0]} /><Pic of={of} view={view} only="b" name={names[1]} /></div>
    </div>
  );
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
            <Pair of={lib} view={RQ(...VIEW_NAME[view1])} />
            <Pair of={{ ...lib, pose: pose2 }} view={RQ(...VIEW_NAME[view2])} names={view2 === 'steps' ? [RQ('Шаг 1', 'Step 1'), RQ('Шаг 2', 'Step 2')] : undefined} />
            {note && <div className="mt-2 text-[14px] text-center">{RQ(...note)}</div>}
            <PoseMuscleKey lib={lib} />
            {about && <p className="mt-3 text-[14px] t-sec leading-snug">{about}</p>}
            {tip && <p className="mt-1.5 text-[14px] leading-snug"><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{i18t("Tip")}: </span>{tip}</p>}
          </div>
        </div>
      </div>
    </div>, document.body);
}
/* Маленькая схема, которая по нажатию открывается крупно. Значок в углу подсказывает, что её можно увеличить */
function PoseButton({ lib, size, title, about, tip, className = '' }) {
  const [open, setOpen] = useState(false);
  if (!poseOf(lib)) return null;
  return (
    <>
      <button type="button" data-pose-open="" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={RQ('Показать крупно', 'Show larger') + ': ' + title} className={'relative block ' + className} style={tapStyle}>
        <ExPose lib={lib} size={size} />
        <span aria-hidden="true" className="absolute flex items-center justify-center rounded-full" style={{ right: -4, bottom: -4, width: 20, height: 20, background: 'var(--accent-low)', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}><Icon n="expand" size={10} /></span>
      </button>
      {open && <PoseSheet lib={lib} title={title} about={about} tip={tip} onClose={() => setOpen(false)} />}
    </>
  );
}
