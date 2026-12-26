/* ---------- «Аналитика»: включить продвинутый режим, не уходя с экрана ---------- */
function MoreAnalytics({ setSt }) {
  const on = () => { undoable(i18t("Advanced mode on")); setSt(p => ({ ...p, level: 'pro' })); try { window.scrollTo(0, 0); } catch (e) { quiet(e); } };
  return (
    <section data-more-an="" className="p-4 rounded-[var(--radius-card)] bg-[var(--bg-control)]">
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><Icon n="chart" size={17} /></span>
        <div className="flex-1 min-w-0">
          <h2 className="text-[15px] font-semibold">{i18t("More analytics")}</h2>
          <p className="text-[13px] t-sec leading-snug">{RQ('Карта нагрузки, восстановление, цели, недельный разбор и AI-тренер есть в продвинутом режиме.', 'Load map, recovery, goals, weekly review and the AI coach are part of advanced mode.')}</p>
        </div>
      </div>
      <button onClick={on} className="mt-3 w-full h-11 rounded-[var(--radius-control)] text-[14px] font-semibold" style={btnSoft}>{RQ('Включить продвинутый режим', 'Turn on advanced mode')}</button>
      <p className="mt-2 text-[13px] t-sec leading-snug">{RQ('В дневнике тоже станет больше функций. Вернуть простой режим можно во вкладке «Прочее».', 'The diary gets more features too. You can switch back to simple mode in the More tab.')}</p>
    </section>
  );
}
