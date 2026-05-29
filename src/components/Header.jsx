import { useEffect, useState } from 'react'
import { HeartPulse } from 'lucide-react'
import { useClock } from '../hooks/useClock'
import { isDeepSeekConfigured } from '../utils/aiStream'

export default function Header() {
  const { timeStr } = useClock()
  const deepSeekOn = isDeepSeekConfigured()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3.5 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-xl border-b border-stone-200 shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollTo('hero')}>
        <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/25 flex items-center justify-center">
          <HeartPulse className="w-5 h-5 text-orange-400" />
        </div>
        <div>
          <h1 className={`text-base font-bold ${scrolled ? 'text-stone-800' : 'text-white'}`}>NeuroGuard</h1>
          <p className={`text-[11px] ${scrolled ? 'text-stone-400' : 'text-stone-400'}`}>帕金森 AI 智能监护</p>
        </div>
      </div>

      <nav className={`hidden md:flex items-center gap-6 text-sm ${scrolled ? 'text-stone-500' : 'text-stone-300'}`}>
        {[
          { label: '功能介绍', id: 'features' },
          { label: '实时演示', id: 'demo' },
          { label: '机器人', id: 'video' },
          { label: 'AI 大白', id: 'ai-showcase' },
        ].map((link) => (
          <button key={link.id} onClick={() => scrollTo(link.id)}
            className={`hover:text-orange-500 transition-colors ${scrolled ? 'hover:text-orange-600' : 'hover:text-orange-300'}`}>
            {link.label}
          </button>
        ))}
      </nav>

      <div className={`flex items-center gap-4 text-xs ${scrolled ? 'text-stone-400' : 'text-stone-400'}`}>
        <span className={`px-2.5 py-1 rounded-lg hidden sm:inline ${deepSeekOn ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-stone-100 text-stone-500'}`}>
          {deepSeekOn ? 'AI 已连接' : 'AI 模拟模式'}
        </span>
        <span className={`font-mono tabular-nums ${scrolled ? 'text-stone-600' : 'text-stone-300'}`}>{timeStr}</span>
      </div>
    </header>
  )
}
