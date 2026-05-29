import {
  Activity,
  Brain,
  Calendar,
  Heart,
  Pill,
  TrendingDown,
  TrendingUp,
  User,
} from 'lucide-react'
import Panel from './Panel'
import { useApp } from '../context/AppContext'

const iconByLabel = {
  震颤指数: Activity,
  步态稳定性: TrendingUp,
  认知反应: Brain,
  心率: Heart,
}

const colorMap = {
  cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  violet: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
  rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
}

const riskColor = {
  低: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300/90',
  中: 'border-amber-500/20 bg-amber-500/5 text-amber-300/90',
  高: 'border-rose-500/20 bg-rose-500/5 text-rose-300/90',
}

function MetricCard({ metric }) {
  const Icon = iconByLabel[metric.label] ?? Activity
  const colors = colorMap[metric.color]

  return (
    <div className="metric-card rounded-xl p-3.5">
      <div className="flex items-start justify-between">
        <span className={`inline-flex p-1.5 rounded-md border ${colors}`}>
          <Icon className="w-3.5 h-3.5" />
        </span>
        {metric.trend === 'down' && (
          <span className="flex items-center gap-0.5 text-[10px] text-emerald-400">
            <TrendingDown className="w-3 h-3" />
            {metric.change}
          </span>
        )}
        {metric.trend === 'up' && (
          <span
            className={`flex items-center gap-0.5 text-[10px] ${
              metric.label === '震颤指数' ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            <TrendingUp className="w-3 h-3" />
            {metric.change}
          </span>
        )}
        {metric.trend === 'neutral' && (
          <span className="text-[10px] text-slate-500">{metric.change}</span>
        )}
      </div>
      <p className="text-[10px] text-slate-500 mt-2">{metric.label}</p>
      <p className="font-mono text-xl font-semibold text-slate-100 mt-0.5">
        {metric.value}
        <span className="text-xs font-normal text-slate-500 ml-0.5">{metric.unit}</span>
      </p>
    </div>
  )
}

export default function HealthStats() {
  const { patient } = useApp()
  const { meds, rehab, risk } = patient
  const medPct = Math.round((meds.done / meds.total) * 100)

  return (
    <Panel title="患者健康数据" icon={User} className="h-full">
      <div className="flex flex-col gap-4 p-5 overflow-y-auto h-full">
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-sky-500/10 via-transparent to-emerald-500/5 p-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500/25 to-emerald-500/15 border border-sky-400/30 flex items-center justify-center text-xl font-bold text-sky-200 shadow-lg shadow-sky-500/10">
            {patient.initial}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">
              {patient.name} · {patient.age} 岁
            </p>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
              {patient.stage} · 监护第 {patient.careDays} 天
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {patient.metrics.map((m) => (
            <MetricCard key={m.label} metric={m} />
          ))}
        </div>

        <div className="metric-card rounded-xl p-3.5">
          <div className="flex items-center gap-2 mb-3">
            <Pill className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-medium text-slate-300">今日用药依从</span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500/80 to-amber-400 transition-all duration-500"
                style={{ width: `${medPct}%` }}
              />
            </div>
            <span className="font-mono text-xs text-amber-400">
              {meds.done}/{meds.total}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">下次：{meds.next}</p>
        </div>

        <div className="metric-card rounded-xl p-3.5">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-xs font-medium text-slate-300">本周康复完成度</span>
          </div>
          <div className="flex justify-between gap-1">
            {['一', '二', '三', '四', '五', '六', '日'].map((day, i) => (
              <div key={day} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`w-full rounded-sm transition-all duration-300 ${
                    rehab[i] > 0 ? 'bg-cyan-500/60' : 'bg-slate-800'
                  }`}
                  style={{ height: `${Math.max(rehab[i] || 0, 4)}px` }}
                />
                <span className="text-[9px] text-slate-600">{day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`mt-auto rounded-lg border p-3 ${riskColor[risk.level] ?? riskColor['低']}`}>
          <p className="text-[10px] uppercase tracking-wider opacity-70 font-mono">AI 风险评估</p>
          <p className="text-sm mt-1">今日跌倒风险：{risk.level}</p>
          <p className="text-[10px] text-slate-500 mt-1">{risk.desc}</p>
        </div>
      </div>
    </Panel>
  )
}
