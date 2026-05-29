import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from 'recharts'
import { Activity, AlertTriangle, Radio, Zap } from 'lucide-react'
import Panel from './Panel'
import { useApp } from '../context/AppContext'
import { generateWaveform } from '../utils/waveform'
import {
  TREMOR_HIGH_HZ,
  TREMOR_TICK_MS,
  computeTremorFrequency,
  createTremorTracker,
  isTremorExacerbating,
  sampleTremorSine,
  setTremorExacerbate,
  EXACERBATE_DURATION_MS,
} from '../utils/tremorSimulator'

const BUFFER_LEN = 120

const AUX_SENSORS = [
  { id: 'emg', label: 'EMG 肌电', unit: 'mV', color: '#34d399', key: 'emg' },
  { id: 'gait', label: '步态压力', unit: 'kPa', color: '#a78bfa', key: 'gait' },
]

function WaveChart({
  id,
  label,
  unit,
  color,
  chartData,
  sampleRate,
  extraRight,
  alert,
}) {
  const latest = chartData[chartData.length - 1]?.v ?? 0

  return (
    <div className={`chart-card p-4 ${alert ? 'chart-card-alert' : ''}`}>
      <div className="flex items-center justify-between mb-1 gap-2">
        <span className="text-sm font-medium text-slate-200 flex items-center gap-1.5">
          {alert && <AlertTriangle className="w-3 h-3 text-amber-400" />}
          {label}
        </span>
        <span className="font-mono text-[10px] text-slate-500 shrink-0">
          {extraRight ?? (
            <>
              {sampleRate} Hz ·{' '}
              <span style={{ color }}>
                {(latest * 100).toFixed(1)} {unit}
              </span>
            </>
          )}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={alert ? 88 : 72}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <YAxis hide domain={[-1.2, 1.2]} />
          {alert && (
            <ReferenceLine y={0} stroke="#334155" strokeDasharray="2 2" />
          )}
          <Tooltip
            contentStyle={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 8,
              fontSize: 11,
              fontFamily: 'JetBrains Mono, monospace',
            }}
            labelFormatter={(t) => `${t}s`}
            formatter={(v) => [Number(v).toFixed(3), unit]}
          />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={alert ? 2 : 1.5}
            fill={`url(#fill-${id})`}
            isAnimationActive={false}
            dot={false}
            activeDot={{ r: 3, fill: color, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function SensorWaveform() {
  const { patient, activePatientId, triggerTremorProactiveAsk, resetTremorAlertCooldown } =
    useApp()

  const [tremorHz, setTremorHz] = useState(5)
  const [highDurationMs, setHighDurationMs] = useState(0)
  const [exacerbating, setExacerbating] = useState(false)
  const [handBuffer, setHandBuffer] = useState(() =>
    Array.from({ length: BUFFER_LEN }, (_, i) => ({ t: i, v: 0 })),
  )
  const [auxBuffers, setAuxBuffers] = useState(() =>
    AUX_SENSORS.map((s) => ({
      ...s,
      points: generateWaveform(60, 0, patient.sensorAmp[s.key]).map((v, i) => ({
        t: i,
        v,
      })),
    })),
  )

  const trackerRef = useRef(createTremorTracker())
  const phaseRef = useRef(0)
  const timeSecRef = useRef(0)

  /* 手部震颤：setInterval 驱动 3–10Hz 正弦波 + 超 6Hz 连续 3s 检测 */
  useEffect(() => {
    trackerRef.current.resetArm()
    phaseRef.current = 0
    timeSecRef.current = 0
    setHighDurationMs(0)

    const timer = setInterval(() => {
      const dt = TREMOR_TICK_MS / 1000
      timeSecRef.current += dt

      const hz = computeTremorFrequency(timeSecRef.current)
      phaseRef.current += 2 * Math.PI * hz * dt
      const amplitude = 0.85 * (patient.sensorAmp?.imu ?? 1)
      const v = amplitude * sampleTremorSine(phaseRef.current)

      setTremorHz(hz)
      setHandBuffer((prev) => {
        const lastT = prev[prev.length - 1]?.t ?? 0
        return [...prev.slice(1), { t: lastT + 1, v }]
      })

      if (trackerRef.current.update(hz)) {
        triggerTremorProactiveAsk(activePatientId)
      }
      const duration = trackerRef.current.getHighDurationMs()
      setHighDurationMs(trackerRef.current.isAboveThreshold(hz) ? duration : 0)
      setExacerbating(isTremorExacerbating())
    }, TREMOR_TICK_MS)

    return () => clearInterval(timer)
  }, [patient.id, activePatientId, triggerTremorProactiveAsk])

  /* 辅助传感器 */
  useEffect(() => {
    const amp = patient.sensorAmp
    setAuxBuffers(
      AUX_SENSORS.map((s) => ({
        ...s,
        points: generateWaveform(60, 0, amp[s.key]).map((v, i) => ({ t: i, v })),
      })),
    )
    let phase = 0
    const timer = setInterval(() => {
      phase += 0.12
      setAuxBuffers((prev) =>
        prev.map((s) => {
          const raw = generateWaveform(1, phase, amp[s.key])[0]
          const points = [
            ...s.points.slice(1),
            { t: s.points[s.points.length - 1].t + 1, v: raw },
          ]
          return { ...s, points }
        }),
      )
    }, 150)
    return () => clearInterval(timer)
  }, [patient.id, patient.sensorAmp])

  const handChartData = useMemo(
    () => handBuffer.map((p) => ({ t: (p.t % BUFFER_LEN).toString(), v: p.v })),
    [handBuffer],
  )

  const auxChartDataList = useMemo(
    () =>
      auxBuffers.map((b) => b.points.map((p) => ({ t: (p.t % 60).toString(), v: p.v }))),
    [auxBuffers],
  )

  const isHighTremor = tremorHz > TREMOR_HIGH_HZ
  const highProgress = Math.min(100, (highDurationMs / 3000) * 100)

  function handleSimulateExacerbate() {
    setTremorExacerbate(EXACERBATE_DURATION_MS)
    trackerRef.current.resetArm()
    resetTremorAlertCooldown()
    setExacerbating(true)
  }

  return (
    <Panel
      title="传感器实时波形"
      icon={Activity}
      badge={
        <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
          <Radio className="w-3 h-3 animate-pulse-dot" />
          Live
        </span>
      }
      className="h-full"
    >
      <div className="flex flex-col gap-4 p-5 overflow-y-auto h-full">
        <WaveChart
          id="hand-tremor"
          label="手部震颤"
          unit="g"
          color="#22d3ee"
          chartData={handChartData}
          sampleRate={Math.round(1000 / TREMOR_TICK_MS)}
          alert={isHighTremor}
          extraRight={
            <span className="flex items-center gap-2">
              <span
                className={`font-semibold tabular-nums ${
                  isHighTremor ? 'text-amber-400' : 'text-cyan-400'
                }`}
              >
                {tremorHz.toFixed(1)} Hz
              </span>
              {isHighTremor && (
                <span className="text-amber-500/80 text-[9px]">
                  高颤 {highProgress.toFixed(0)}%
                </span>
              )}
            </span>
          }
        />

        {auxBuffers.map((sensor, i) => (
          <WaveChart
            key={sensor.id}
            id={sensor.id}
            label={sensor.label}
            unit={sensor.unit}
            color={sensor.color}
            chartData={auxChartDataList[i]}
            sampleRate={sensor.id === 'emg' ? 500 : 100}
          />
        ))}

        <div className="rounded-md border border-slate-800/50 bg-slate-900/40 px-3 py-2">
          <div className="flex justify-between text-[10px] text-slate-500 mb-1">
            <span>震颤频段 {TREMOR_HIGH_HZ}Hz 持续监测</span>
            <span className="font-mono text-slate-400">3–10 Hz</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${
                isHighTremor ? 'bg-amber-500' : 'bg-cyan-500/40'
              }`}
              style={{ width: `${isHighTremor ? highProgress : 0}%` }}
            />
          </div>
          <p className="text-[9px] text-slate-600 mt-1">
            连续 3 秒 &gt; 6Hz 将触发大白主动用药询问
          </p>
          <button
            type="button"
            onClick={handleSimulateExacerbate}
            className={`mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all btn-amber ${
              exacerbating ? 'text-amber-200 ring-1 ring-amber-500/40' : 'text-amber-400'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {exacerbating ? '加剧模拟中…' : '模拟加剧'}
          </button>
        </div>

        <div className="mt-auto pt-2 grid grid-cols-3 gap-2 text-center">
          {['连接', '采样', '缓冲'].map((label, idx) => (
            <div
              key={label}
              className="rounded-md border border-slate-800/50 bg-slate-900/40 py-2 px-1"
            >
              <p className="text-[10px] text-slate-500">{label}</p>
              <p className="font-mono text-xs text-cyan-400 mt-0.5">
                {idx === 0 ? '3/3' : idx === 1 ? '100%' : '12ms'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}
