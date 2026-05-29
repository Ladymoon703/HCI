import { AlertTriangle, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function GlobalAlert() {
  const { tremorAlert, dismissTremorAlert } = useApp()

  if (!tremorAlert.show) return null

  return (
    <div className="fixed top-14 left-0 right-0 z-50 px-4 pointer-events-none">
      <div
        role="alert"
        className="pointer-events-auto mx-auto max-w-4xl flex items-center gap-3 px-5 py-3 rounded-xl bg-red-600/75 backdrop-blur-md border border-red-400/30 shadow-lg shadow-red-900/40 animate-[slideDown_0.35s_ease-out]"
      >
        <AlertTriangle className="w-5 h-5 text-red-100 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">全局预警 · 手部震颤加剧</p>
          <p className="text-xs text-red-100/90 mt-0.5 truncate">
            {tremorAlert.message}
            {tremorAlert.hz > 0 && (
              <span className="ml-2 font-mono tabular-nums">{tremorAlert.hz.toFixed(1)} Hz</span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={dismissTremorAlert}
          className="p-1.5 rounded-lg text-red-100/80 hover:text-white hover:bg-red-500/40 transition-colors"
          aria-label="关闭预警"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
