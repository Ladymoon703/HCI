export default function Panel({ title, icon: Icon, badge, children, className = '', accent }) {
  return (
    <section
      className={`panel-glass flex flex-col min-h-0 rounded-2xl overflow-hidden ${className}`}
    >
      <header className="panel-glass-header flex items-center justify-between gap-3 px-5 py-3.5 shrink-0">
        <div className="flex items-center gap-3">
          {Icon && (
            <span
              className={`icon-box flex items-center justify-center w-9 h-9 rounded-xl text-sky-300 ${
                accent === 'violet' ? '!from-violet-500/20 !border-violet-400/30 !text-violet-300' : ''
              }`}
            >
              <Icon className="w-4 h-4" />
            </span>
          )}
          <h2 className="text-[15px] font-semibold tracking-tight text-slate-50">{title}</h2>
        </div>
        {badge}
      </header>
      <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
    </section>
  )
}
