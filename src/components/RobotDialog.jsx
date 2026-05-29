import { useEffect, useRef, useState } from 'react'
import { Bot, Loader2, Mic, Send, Sparkles, User } from 'lucide-react'
import Panel from './Panel'
import { useApp } from '../context/AppContext'
import { formatTime, isDeepSeekConfigured, streamAIResponse } from '../utils/aiStream'

function MessageBubble({ message, isStreaming }) {
  const isRobot = message.role === 'robot'

  return (
    <div className={`flex gap-3.5 ${isRobot ? '' : 'flex-row-reverse'}`}>
      <div
        className={`shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center ${
          isRobot
            ? 'avatar-robot text-white'
            : 'bg-slate-800/80 border border-white/10 text-slate-400'
        }`}
      >
        {isRobot ? <Bot className="w-5 h-5" /> : <User className="w-4 h-4" />}
      </div>
      <div className={`flex flex-col max-w-[82%] ${isRobot ? 'items-start' : 'items-end'}`}>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[11px] font-mono text-slate-500">{message.time}</span>
          {message.tag && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/25 font-medium">
              {message.tag}
            </span>
          )}
        </div>
        <div
          className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${
            isRobot
              ? 'bubble-robot text-slate-100 rounded-tl-md'
              : 'bubble-patient text-slate-50 rounded-tr-md'
          }`}
        >
          {message.text}
          {isStreaming && (
            <span className="inline-block w-0.5 h-4 ml-1 bg-sky-400 animate-pulse align-middle rounded-full" />
          )}
        </div>
      </div>
    </div>
  )
}

export default function RobotDialog() {
  const {
    patient,
    activePatientId,
    messages,
    addMessage,
    updateMessage,
    getNextMsgId,
    streamingId,
    setStreamingId,
    abortRef,
    pushAlert,
  } = useApp()
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const isLoading = streamingId !== null
  const deepSeekOn = isDeepSeekConfigured()

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, streamingId])

  async function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    const userMsg = {
      id: getNextMsgId(),
      role: 'patient',
      time: formatTime(),
      text: trimmed,
    }
    addMessage(activePatientId, userMsg)
    setInput('')

    const historyForApi = [...messages, userMsg]

    const botId = getNextMsgId()
    addMessage(activePatientId, {
      id: botId,
      role: 'robot',
      time: formatTime(),
      text: '',
      tag: null,
    })
    setStreamingId(botId)

    const controller = new AbortController()
    abortRef.current = controller

    let tag = null
    let accumulated = ''
    try {
      for await (const chunk of streamAIResponse(trimmed, {
        history: historyForApi,
        patient,
        signal: controller.signal,
      })) {
        if (typeof chunk === 'object' && chunk?.type === 'meta') {
          tag = chunk.tag
          updateMessage(activePatientId, botId, { tag })
          continue
        }
        accumulated += chunk
        updateMessage(activePatientId, botId, {
          text: accumulated,
          ...(tag ? { tag } : {}),
        })
      }
      if (trimmed.includes('跌倒') || trimmed.includes('晕')) {
        pushAlert({
          level: 'critical',
          title: '紧急安全事件',
          message: '患者报告跌倒/眩晕相关症状，已升级监护等级。',
        })
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        updateMessage(activePatientId, botId, {
          text: '抱歉，大白这边暂时有点卡顿，您稍后再跟我说，好吗？',
          tag: '系统',
        })
      }
    } finally {
      setStreamingId(null)
      abortRef.current = null
    }
  }

  function handleChip(label) {
    const prompts = {
      开始训练: '我想开始今天的步行训练',
      服药提醒: '请提醒我下次服药时间',
      联系家属: '请帮我联系家属',
    }
    sendMessage(prompts[label] ?? label)
  }

  return (
    <Panel
      title="大白 · 主动交互"
      icon={Sparkles}
      badge={
        <span
          className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
            isLoading
              ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
              : deepSeekOn
                ? 'text-emerald-400/90 bg-emerald-500/10 border-emerald-500/20'
                : 'text-amber-400/90 bg-amber-500/10 border-amber-500/20'
          }`}
        >
          {isLoading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
          )}
          {isLoading ? '大白思考中' : deepSeekOn ? 'DeepSeek' : '本地模拟'}
        </span>
      }
      className="h-full"
    >
      <div className="flex flex-col h-full min-h-0 bg-slate-950/20">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isStreaming={msg.id === streamingId}
            />
          ))}
        </div>

        <div className="shrink-0 px-5 py-4 border-t border-white/5 bg-slate-900/40">
          <div className="flex gap-2 mb-3 flex-wrap">
            {['开始训练', '服药提醒', '联系家属'].map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isLoading}
                onClick={() => handleChip(chip)}
                className="text-xs px-4 py-2 rounded-full border border-white/10 bg-white/5 text-slate-400 hover:border-sky-500/40 hover:text-sky-300 hover:bg-sky-500/10 transition-all disabled:opacity-40"
              >
                {chip}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-2.5 focus-within:border-sky-500/40 focus-within:ring-1 focus-within:ring-sky-500/20 transition-all"
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage(input)
            }}
          >
            <button
              type="button"
              className="p-2 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
              aria-label="语音输入"
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder={
                deepSeekOn ? '回复大白…' : '回复大白（未配置 API 时为本地模拟）…'
              }
              className="flex-1 bg-transparent text-sm text-slate-200 placeholder:text-slate-600 outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2.5 rounded-xl btn-primary text-white disabled:opacity-40 disabled:shadow-none"
              aria-label="发送"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </Panel>
  )
}
