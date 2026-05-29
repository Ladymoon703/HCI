import {
  Activity,
  Brain,
  ChevronDown,
  Heart,
  Pill,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import Card from './Card'
import { useApp } from '../context/AppContext'

const iconByLabel = {
  震颤指数: Activity,
  步态稳定性: TrendingUp,
  认知反应: Brain,
  心率: Heart,
}

function MetricItem({ metric }) {
  const Icon = iconByLabel[metric.label] ?? Activity
  return (
    <div className="rounded-xl bg-zinc-800/50 p-3">
      <div className="flex items-center justify-between mb-1">
        <Icon className="w-3.5 h-3.5 text-zinc-500" />
        {metric.trend === 'down' && (
          <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
            <TrendingDown className="w-3 h-3" /> {metric.change}
          </span>
        )}
        {metric.trend === 'up' && (
          <span className="text-[10px] text-amber-400 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> {metric.change}
          </span>
        )}
        {metric.trend === 'neutral' && (
          <span className="text-[10px] text-zinc-500">{metric.change}</span>
        )}
      </div>
      <p className="text-[10px] text-zinc-500">{metric.label}</p>
      <p className="text-lg font-semibold text-zinc-100 font-mono mt-0.5">
        {metric.value}
        <span className="text-xs text-zinc-500 ml-0.5">{metric.unit}</span>
      </p>
    </div>
  )
}

export default function SideInfo() {
  const { patients, patient, activePatientId, switchPatient } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { meds, rehab, risk } = patient
  const medPct = Math.round((meds.done / meds.total) * 100)

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="flex flex-col gap-4 h-full min-h-0 overflow-y-auto">
      <Card bodyClassName="p-4">
        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-zinc-800/60 hover:bg-zinc-800 transition-colors"
          >
            <span className="w-11 h-11 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-lg font-bold text-blue-300">
              {patient.initial}
            </span>
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-semibold text-zinc-100 truncate">
                {patient.robotAddress ?? patient.name}
              </p>
              <p className="text-[11px] text-zinc-500">{patient.stage}</p>
            </div>
            <ChevronDown className={`w-4 h-4 text-zinc-500 ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl bg-zinc-900 border border-zinc-700 shadow-xl py-1">
              {patients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    switchPatient(p.id)
                    setOpen(false)
                  }}
                  className={`w-full px-3 py-2 text-left text-sm hover:bg-zinc-800 ${
                    p.id === activePatientId ? 'text-blue-400' : 'text-zinc-300'
                  }`}
                >
                  {p.robotAddress ?? p.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="text-[11px] text-zinc-500 mt-3 font-mono">
          {patient.age} 岁 · 监护 {patient.careDays} 天
        </p>
        <p className="text-[10px] text-zinc-600 font-mono mt-1 truncate">{patient.deviceId}</p>
      </Card>

      <Card title="健康指标" bodyClassName="p-3">
        <div className="grid grid-cols-2 gap-2">
          {patient.metrics.map((m) => (
            <MetricItem key={m.label} metric={m} />
          ))}
        </div>
      </Card>

      <Card title="用药依从" bodyClassName="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Pill className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-zinc-400">
            {meds.done}/{meds.total} 已完成
          </span>
        </div>
        <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-amber-500 rounded-full transition-all"
            style={{ width: `${medPct}%` }}
          />
        </div>
        <p className="text-[11px] text-zinc-500 mt-2">下次 {meds.next}</p>
      </Card>

      <Card title="康复完成度" bodyClassName="p-4">
        <div className="flex justify-between gap-1 items-end h-16">
          {['一', '二', '三', '四', '五', '六', '日'].map((day, i) => (
            <div key={day} className="flex flex-col items-center gap-1 flex-1">
              <div
                className="w-full rounded-md bg-blue-500/70"
                style={{ height: `${Math.max(rehab[i] || 0, 4)}px` }}
              />
              <span className="text-[9px] text-zinc-600">{day}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="AI 风险评估"
        bodyClassName="p-4"
        className={
          risk.level === '中'
            ? 'ring-1 ring-amber-500/30'
            : risk.level === '高'
              ? 'ring-1 ring-red-500/30'
              : ''
        }
      >
        <p className="text-2xl font-semibold text-zinc-100">{risk.level}</p>
        <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{risk.desc}</p>
      </Card>
    </div>
  )
}
