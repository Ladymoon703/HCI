export default function Card({ title, extra, children, className = '', bodyClassName = '' }) {
  return (
    <div
      className={`flex flex-col min-h-0 rounded-2xl bg-[#111827]/90 shadow-lg shadow-black/30 border border-zinc-800/60 overflow-hidden ${className}`}
    >
      {(title || extra) && (
        <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-zinc-800/50 shrink-0">
          {title && <h3 className="text-sm font-semibold text-zinc-100 tracking-tight">{title}</h3>}
          {extra}
        </header>
      )}
      <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
    </div>
  )
}
