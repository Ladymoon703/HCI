import { HeartPulse, ArrowRight } from 'lucide-react'

export default function Footer() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <footer className="section-warm-dark">
      <div className="section-py">
        <div className="section-container text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            准备好体验<span className="text-gradient"> NeuroGuard</span> 了吗？
          </h2>
          <p className="text-stone-300 text-lg mb-10 max-w-lg mx-auto">为您的家人提供全天候 AI 监护，让关爱不再有距离</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button onClick={() => scrollTo('demo')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-semibold transition-all shadow-lg shadow-orange-900/30">
              预约演示 <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => scrollTo('ai-showcase')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-stone-700/80 border border-stone-600/50 hover:bg-stone-600/80 text-stone-200 font-semibold transition-all">
              体验 AI 大白
            </button>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-700/50">
        <div className="section-container py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
              <HeartPulse className="w-4 h-4 text-orange-400" />
            </div>
            <span className="text-sm font-semibold text-stone-200">NeuroGuard</span>
            <span className="text-xs text-stone-500">· 帕金森 AI 监护方案</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-stone-500">
            <a href="#" className="hover:text-stone-300 transition-colors">关于我们</a>
            <a href="#" className="hover:text-stone-300 transition-colors">隐私政策</a>
            <a href="#" className="hover:text-stone-300 transition-colors">使用条款</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
