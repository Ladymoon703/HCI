import { ArrowRight, Play } from 'lucide-react'

export default function Hero() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#1c1917]">
      <div className="hero-orb orb-animate-1 w-[500px] h-[500px] bg-amber-500 -top-32 -left-32" />
      <div className="hero-orb orb-animate-2 w-[400px] h-[400px] bg-orange-500 top-1/2 -right-20" />
      <div className="hero-orb orb-animate-3 w-[350px] h-[350px] bg-rose-400 -bottom-20 left-1/3" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1c1917]/30 via-transparent to-[#1c1917]" />

      <div className="section-container relative z-10 text-center py-20">
        <div className="animate-fade-in-up mb-6">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/15 border border-orange-500/25 text-orange-300 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            AI 驱动的帕金森居家监护方案
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          让关爱<span className="text-gradient"> 时刻在线</span>
        </h1>

        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-stone-400 leading-relaxed mb-10 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          NeuroGuard 融合 AI 大模型与可穿戴传感器技术，为帕金森患者提供全天候震颤监测、智能用药提醒和温暖的情感陪伴——如同家人般守护在您身边。
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.45s' }}>
          <button onClick={() => scrollTo('demo')}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-semibold text-base transition-all shadow-lg shadow-orange-900/30 hover:shadow-orange-800/40">
            <Play className="w-4 h-4 fill-current" />
            查看实时演示
          </button>
          <button onClick={() => scrollTo('ai-showcase')}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-stone-800/80 border border-stone-700/50 hover:bg-stone-700/80 text-stone-200 font-semibold text-base transition-all">
            体验 AI 大白
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          {[
            { value: '10,000+', label: '服务用户' },
            { value: '500万+', label: '监护时长 (小时)' },
            { value: '99.7%', label: '预警准确率' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white font-mono tracking-tight">{s.value}</div>
              <div className="text-xs text-stone-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#fef9f0] to-transparent pointer-events-none" />
    </section>
  )
}
