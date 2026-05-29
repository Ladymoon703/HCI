import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { PATIENTS, getPatient } from '../data/patients'
import { formatTime } from '../utils/aiStream'

export const TREMOR_PROACTIVE_TEXT =
  '王大爷，我感觉到您的手抖得有些厉害，是到用药时间了吗？'

const AppContext = createContext(null)

const INITIAL_ALERTS = [
  {
    id: 'a1',
    level: 'warning',
    title: '步态不对称',
    message: '检测到左脚着地峰值偏低 12%，建议关注。',
    time: Date.now() - 120000,
    patientId: 'zhang',
  },
  {
    id: 'a2',
    level: 'info',
    title: '用药提醒',
    message: '14:00 左旋多巴服药窗口即将到达。',
    time: Date.now() - 60000,
    patientId: 'zhang',
  },
]

let msgId = 1000
let alertId = 100

export function AppProvider({ children }) {
  const [activePatientId, setActivePatientId] = useState('wang')
  const [messagesByPatient, setMessagesByPatient] = useState(() =>
    Object.fromEntries(PATIENTS.map((p) => [p.id, [...p.messages]])),
  )
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [streamingId, setStreamingId] = useState(null)
  const abortRef = useRef(null)
  const tremorCooldownRef = useRef(false)
  const [tremorAlert, setTremorAlertState] = useState({
    show: false,
    hz: 0,
    message: '',
  })

  const setTremorAlert = useCallback((payload) => {
    setTremorAlertState((prev) => ({ ...prev, ...payload }))
  }, [])

  const dismissTremorAlert = useCallback(() => {
    setTremorAlertState((prev) => ({ ...prev, show: false }))
  }, [])

  const patient = useMemo(() => getPatient(activePatientId), [activePatientId])
  const messages = messagesByPatient[activePatientId] ?? []

  const pushAlert = useCallback((alert) => {
    alertId += 1
    setAlerts((prev) => [
      {
        id: `a${alertId}`,
        time: Date.now(),
        patientId: activePatientId,
        ...alert,
      },
      ...prev,
    ])
  }, [activePatientId])

  const dismissAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const addMessage = useCallback((patientId, msg) => {
    setMessagesByPatient((prev) => ({
      ...prev,
      [patientId]: [...(prev[patientId] ?? []), msg],
    }))
  }, [])

  const updateMessage = useCallback((patientId, id, patch) => {
    setMessagesByPatient((prev) => ({
      ...prev,
      [patientId]: (prev[patientId] ?? []).map((m) =>
        m.id === id ? { ...m, ...patch } : m,
      ),
    }))
  }, [])

  const switchPatient = useCallback((id) => {
    abortRef.current?.abort()
    setStreamingId(null)
    setActivePatientId(id)
  }, [])

  /** 震颤频率连续超阈触发的机器人主动询问 */
  const triggerTremorProactiveAsk = useCallback(
    (patientId) => {
      if (tremorCooldownRef.current) return false
      const p = getPatient(patientId)
      const address = p.robotAddress ?? p.name
      const text =
        address === '王大爷'
          ? TREMOR_PROACTIVE_TEXT
          : `${address}，我感觉到您的手抖得有些厉害，是到用药时间了吗？`

      tremorCooldownRef.current = true
      setTimeout(() => {
        tremorCooldownRef.current = false
      }, 45000)

      msgId += 1
      const msg = {
        id: `m${msgId}`,
        role: 'robot',
        time: formatTime(),
        text,
        tag: '震颤监测',
      }
      setMessagesByPatient((prev) => ({
        ...prev,
        [patientId]: [...(prev[patientId] ?? []), msg],
      }))

      setTremorAlertState({
        show: true,
        hz: 0,
        message: '震颤频率连续超过 6Hz，已触发主动用药询问',
      })

      alertId += 1
      setAlerts((prev) => [
        {
          id: `a${alertId}`,
          time: Date.now(),
          patientId,
          level: 'warning',
          title: '手部震颤加剧',
          message: `震颤频率连续 3 秒超过 6Hz，已主动询问患者。`,
        },
        ...prev,
      ])
      return true
    },
    [],
  )

  const value = useMemo(
    () => ({
      patients: PATIENTS,
      patient,
      activePatientId,
      switchPatient,
      messages,
      messagesByPatient,
      addMessage,
      updateMessage,
      alerts: alerts.filter(
        (a) => !a.patientId || a.patientId === activePatientId,
      ),
      allAlerts: alerts,
      pushAlert,
      dismissAlert,
      streamingId,
      setStreamingId,
      abortRef,
      getNextMsgId: () => {
        msgId += 1
        return `m${msgId}`
      },
      triggerTremorProactiveAsk,
      resetTremorAlertCooldown: () => {
        tremorCooldownRef.current = false
      },
      tremorAlert,
      setTremorAlert,
      dismissTremorAlert,
    }),
    [
      patient,
      activePatientId,
      messages,
      messagesByPatient,
      alerts,
      streamingId,
      tremorAlert,
      switchPatient,
      addMessage,
      updateMessage,
      pushAlert,
      dismissAlert,
      triggerTremorProactiveAsk,
      setTremorAlert,
      dismissTremorAlert,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
