import { Activity, MessageCircleHeart, Pill, TrendingUp } from 'lucide-react'

const FEATURES = [
  { icon: Activity, title: '实时震颤监测', desc: '高精度 IMU 传感器持续追踪手部震颤频率，智能识别异常波动，提前预警潜在风险。', color: 'text-orange-500', bg: 'bg-orange-100' },
  { icon: MessageCircleHeart, title: 'AI 大白陪伴', desc: '基于大语言模型的温暖对话，主动询问身体状况，提供情绪支持与康复鼓励。', color: 'text-amber-500', bg: 'bg-amber-100' },
  { icon: Pill, title: '智能用药管理', desc: '个性化用药提醒，追踪服药依从性，结合震颤数据智能推荐最佳服药窗口。', color: 'text-rose-500', bg: 'bg-rose-100' },
  { icon: TrendingUp, title: '康复进度追踪', desc: '可视化康复趋势图表，步态分析与运动能力评估，让每一次进步都被看见。', color: 'text-emerald-500', bg: 'bg-emerald-100' },
]

export default function FeatureCards() {
  return (
    <section id="features" className="section-py section-warm-light">
      <div className="section-container">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-600 text-xs font-semibold mb-4">核心能力</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-800 mb-4">
            全方位<span className="text-gradient"> 智能监护</span>
          </h2>
          <p className="text-stone-500 text-lg max-w-xl mx-auto">
            从震颤监测到情感陪伴，NeuroGuard 覆盖帕金森居家监护的每一个关键环节
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 card-depth card-depth-hover transition-all duration-300 border border-stone-100">
              <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                <f.icon className={`w-6 h-6 ${f.color}`} />
              </div>
              <h3 className="text-lg font-semibold text-stone-800 mb-2">{f.title}</h3>
              <p className="text-sm text-stone-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
