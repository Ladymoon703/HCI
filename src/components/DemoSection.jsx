import { useEffect, useMemo, useRef, useState } from 'react'
import { Zap, Shield, Eye } from 'lucide-react'
import EChartLine from './EChartLine'
import {
  TREMOR_HIGH_HZ, TREMOR_TICK_MS, computeTremorFrequency,
  sampleTremorSine, setTremorExacerbate, EXACERBATE_DURATION_MS,
} from '../utils/tremorSimulator'

export default function DemoSection() {
  const [tremorHz, setTremorHz] = useState(5)
  const [handBuffer, setHandBuffer] = useState(() => Array.from({ length: 120 }, (_, i) => ({ t: i, v: 0 })))
  const phaseRef = useRef(0)
  const timeSecRef = useRef(0)

  useEffect(() => {
    const timer = setInterval(() => {
      const hz = computeTremorFrequency(timeSecRef.current += (TREMOR_TICK_MS / 1000))
      const v = 0.8 * sampleTremorSine(phaseRef.current += (2 * Math.PI * hz * (TREMOR_TICK_MS / 1000)))
      setTremorHz(hz)
      setHandBuffer(prev => [...prev.slice(1), { t: prev.at(-1).t + 1, v }])
    }, TREMOR_TICK_MS)
    return () => clearInterval(timer)
  }, [])

  const handData = useMemo(() => handBuffer.map(p => ({ v: p.v })), [handBuffer])
  const isHigh = tremorHz > TREMOR_HIGH_HZ

  return (
    <section id="demo" className="section-py section-warm-white section-sep-top">
      <div className="section-container">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-600 text-xs font-semibold mb-4">
            <Eye className="w-3.5 h-3.5" />实时演示
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-800 mb-4">
            精准<span className="text-gradient"> 震颤监测</span>，防患于未然
          </h2>
          <p className="text-stone-500 text-lg max-w-xl mx-auto">
            高精度传感器 + AI 智能分析，为帕金森患者筑起一道看不见的安全防线
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-stone-500 leading-relaxed mb-8 text-base">
              NeuroGuard 采用高精度 IMU 惯性传感器，以毫秒级采样率持续追踪手部震颤频率。
              当系统检测到连续 3 秒以上的异常高频震颤（&gt;6Hz），AI 大白将主动启动干预对话，
              询问用药情况并联系家属——将安全隐患消除在萌芽阶段。
            </p>
            <div className="space-y-4">
              {[
                { icon: Shield, text: '50ms 高频采样，精准捕捉每一次震颤' },
                { icon: Zap, text: 'AI 主动预警，连续异常触发智能干预' },
                { icon: Eye, text: '可视化波形展示，震颤趋势一目了然' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-4 h-4 text-orange-500" />
                  </div>
                  <span className="text-sm text-stone-600">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`bg-white rounded-2xl p-6 card-depth border transition-all duration-500 ${isHigh ? 'ring-2 ring-red-400 border-red-200' : 'border-stone-100'}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-stone-700">实时震颤频率</h3>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className={`text-3xl font-mono font-bold ${isHigh ? 'text-red-500' : 'text-orange-500'}`}>{tremorHz.toFixed(1)}</span>
                  <span className="text-xs text-stone-400">Hz</span>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${isHigh ? 'bg-red-50 border-red-200 text-red-600' : 'bg-emerald-50 border-emerald-200 text-emerald-600'}`}>
                {isHigh ? '⚠ 异常震颤' : '● 正常范围'}
              </div>
            </div>
            <div className="h-[200px] w-full -mx-2">
              <EChartLine data={handData} color={isHigh ? '#ef4444' : '#f97316'} height={200} />
            </div>
            <button onClick={() => setTremorExacerbate(EXACERBATE_DURATION_MS)}
              className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold transition-all shadow-lg shadow-orange-900/20">
              <Zap className="w-4 h-4 fill-current" />
              模拟震颤加剧场景
            </button>
            <p className="text-[11px] text-stone-400 text-center mt-3">点击按钮模拟 10 秒高频震颤，体验 AI 主动预警机制</p>
          </div>
        </div>
      </div>
    </section>
  )
}
