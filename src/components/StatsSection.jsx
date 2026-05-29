import { useEffect, useRef, useState } from 'react'
import { Users, Clock, ShieldAlert, Heart } from 'lucide-react'

const STATS = [
  { icon: Users, value: 12483, suffix: '+', label: '累计服务用户', color: 'text-orange-500', bg: 'bg-orange-50' },
  { icon: Clock, value: 5230000, suffix: '+', label: '总监护时长 (小时)', color: 'text-amber-500', bg: 'bg-amber-50' },
  { icon: ShieldAlert, value: 47182, suffix: '', label: '成功预警次数', color: 'text-rose-500', bg: 'bg-rose-50' },
  { icon: Heart, value: 986, suffix: '%', label: '用户满意度', color: 'text-emerald-500', bg: 'bg-emerald-50', isPercentage: true },
]

function CountUpNumber({ target, suffix, isPercentage }) {
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !started) setStarted(true) }, { threshold: 0.5 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [started])

  useEffect(() => {
    if (!started) return
    const duration = 2000
    const steps = 60
    const inc = target / steps
    let cur = 0
    const t = setInterval(() => {
      cur += inc
      if (cur >= target) { setCount(target); clearInterval(t) }
      else setCount(Math.floor(cur))
    }, duration / steps)
    return () => clearInterval(t)
  }, [started, target])

  const formatted = isPercentage ? '98.6%'
    : count >= 10000 ? `${(count / 10000).toFixed(1)}万` : count.toLocaleString()

  return <span ref={ref} className="font-mono font-bold tabular-nums">{started ? formatted : '0'}{!isPercentage && suffix}</span>
}

export default function StatsSection() {
  return (
    <section className="section-py section-warm-tint section-sep-top">
      <div className="section-container">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-800 mb-4">
            值得信赖的<span className="text-gradient"> 健康伙伴</span>
          </h2>
          <p className="text-stone-500 text-lg max-w-xl mx-auto">用数据说话，NeuroGuard 已为数万家庭提供安心守护</p>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-12 card-depth border border-stone-100">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-7 h-7 ${s.color}`} />
                </div>
                <div className="text-2xl sm:text-3xl text-stone-800 mb-1">
                  <CountUpNumber target={s.value} suffix={s.suffix} isPercentage={s.isPercentage} />
                </div>
                <div className="text-xs text-stone-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
