import { AlertTriangle, Info, X, XCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'

const levelStyle = {
  info: {
    wrap: 'border-sky-500/25 bg-sky-500/10',
    icon: Info,
    iconColor: 'text-sky-400',
  },
  warning: {
    wrap: 'border-amber-500/30 bg-amber-500/10',
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
  },
  critical: {
    wrap: 'border-rose-500/30 bg-rose-500/10',
    icon: XCircle,
    iconColor: 'text-rose-400',
  },
}

export default function AlertBanner() {
  const { alerts, dismissAlert } = useApp()
  const top = alerts[0]
  if (!top) return null

  const style = levelStyle[top.level] ?? levelStyle.info
  const Icon = style.icon

  return (
    <div className="shrink-0 mx-5 mt-3">
      <div
        className={`flex items-center gap-4 px-5 py-3 rounded-2xl border backdrop-blur-md ${style.wrap}`}
      >
        <Icon className={`w-5 h-5 shrink-0 ${style.iconColor}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-100">{top.title}</p>
          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{top.message}</p>
        </div>
        <button
          type="button"
          onClick={() => dismissAlert(top.id)}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors"
          aria-label="关闭告警"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
