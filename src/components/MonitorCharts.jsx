import { useEffect, useMemo, useRef, useState } from 'react'
import { Radio, Zap, Activity, AlertTriangle } from 'lucide-react'
import EChartLine from './EChartLine'
import { useApp } from '../context/AppContext'
import { generateWaveform } from '../utils/waveform'
import {
  TREMOR_HIGH_HZ, TREMOR_TICK_MS, computeTremorFrequency,
  createTremorTracker, sampleTremorSine, setTremorExacerbate,
  EXACERBATE_DURATION_MS, isTremorExacerbating,
} from '../utils/tremorSimulator'

function ChartCard({ title, value, unit, color, data, height = 140, isAlert }) {
  return (
    <div className={`glass-card rounded-2xl p-4 transition-all duration-500 ${isAlert ? 'ring-2 ring-red-500/50 bg-red-500/5' : ''}`}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">{title}</h4>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-xl font-mono font-bold ${isAlert ? 'text-red-400' : 'text-slate-100'}`}>{value}</span>
            <span className="text-[10px] text-slate-500 font-medium">{unit}</span>
          </div>
        </div>
        <div className={`p-2 rounded-lg ${isAlert ? 'bg-red-500/20' : 'bg-slate-800/50'}`}>
          <Activity className={`w-4 h-4 ${isAlert ? 'text-red-400' : 'text-blue-400'}`} />
        </div>
      </div>
      <div className="h-[120px] w-full -mx-2">
        <EChartLine data={data} color={isAlert ? '#ef4444' : color} height={height} />
      </div>
    </div>
  )
}

export default function MonitorCharts() {
  const { patient, activePatientId, triggerTremorProactiveAsk, setTremorAlert, dismissTremorAlert } = useApp()
  const [tremorHz, setTremorHz] = useState(5)
  const [exacerbating, setExacerbating] = useState(false)
  const [handBuffer, setHandBuffer] = useState(() => Array.from({ length: 120 }, (_, i) => ({ t: i, v: 0 })))
  const [auxBuffers, setAuxBuffers] = useState([{ id: 'emg', label: 'EMG 肌电对冲', color: '#10b981', points: [] }])
  
  const trackerRef = useRef(createTremorTracker())
  const phaseRef = useRef(0)
  const timeSecRef = useRef(0)

  useEffect(() => {
    const timer = setInterval(() => {
      const hz = computeTremorFrequency(timeSecRef.current += (TREMOR_TICK_MS / 1000))
      const v = 0.8 * (patient.sensorAmp?.imu ?? 1) * sampleTremorSine(phaseRef.current += (2 * Math.PI * hz * (TREMOR_TICK_MS / 1000)))
      setTremorHz(hz)
      setHandBuffer(prev => [...prev.slice(1), { t: prev.at(-1).t + 1, v }])
      if (trackerRef.current.update(hz)) triggerTremorProactiveAsk(activePatientId)
      
      const isHigh = hz > TREMOR_HIGH_HZ
      setTremorAlert({ show: isHigh, hz, message: isHigh ? '检测到持续异常震颤' : '' })
    }, TREMOR_TICK_MS)
    return () => clearInterval(timer)
  }, [patient.id])

  const handData = useMemo(() => handBuffer.map(p => ({ v: p.v })), [handBuffer])

  return (
    <div className="grid grid-cols-1 gap-4 h-full content-start overflow-y-auto custom-scrollbar pr-1">
      <ChartCard 
        title="实时震颤频率 (IMU)"
        value={tremorHz.toFixed(1)}
        unit="Hz"
        color="#3b82f6"
        data={handData}
        isAlert={tremorHz > TREMOR_HIGH_HZ}
      />

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] uppercase font-bold text-slate-500">步态稳定性</span>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-2xl font-mono font-bold text-emerald-400">85%</span>
            <div className="w-12 h-1 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: '85%' }} />
            </div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] uppercase font-bold text-slate-500">今日依从性</span>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-2xl font-mono font-bold text-blue-400">92%</span>
            <Sparkles className="w-4 h-4 text-blue-400/50" />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-4 mt-2">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Radio className="w-4 h-4 text-blue-500" />
            控制与仿真
          </h4>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            <span className="text-[9px] text-blue-400 font-bold uppercase">System Active</span>
          </div>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => setTremorExacerbate(EXACERBATE_DURATION_MS)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-900/40"
          >
            <Zap className="w-4 h-4 fill-current" />
            模拟震颤加剧交互场景
          </button>
          
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-[11px] text-slate-400 leading-tight">
              AI 逻辑：当检测到持续 3 秒的高频震颤（&gt;6.0Hz）时，大白将自动启动主动干预对话流。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}