import { useEffect, useRef, useState } from 'react'
import { Loader2, Send, Bot, User, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatTime, isDeepSeekConfigured, streamAIResponse } from '../utils/aiStream'

function MessageBubble({ message, isStreaming }) {
  const isRobot = message.role === 'robot'

  return (
    <div className={`flex w-full mb-4 ${isRobot ? 'justify-start' : 'justify-end animate-in slide-in-from-right-2'}`}>
      <div className={`flex max-w-[85%] ${isRobot ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* 头像 */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 
          ${isRobot ? 'bg-blue-600/20 border border-blue-500/30 mr-2 animate-pulse-blue' : 'bg-slate-700 ml-2'}`}>
          {isRobot ? <Bot className="w-4 h-4 text-blue-400" /> : <User className="w-4 h-4 text-slate-300" />}
        </div>

        {/* 气泡 */}
        <div className={`flex flex-col ${isRobot ? 'items-start' : 'items-end'}`}>
          <div className={`px-4 py-2.5 rounded-2xl text-[13.5px] shadow-sm leading-relaxed
            ${isRobot 
              ? 'bg-slate-800/80 border border-slate-700/50 text-slate-100 rounded-tl-none' 
              : 'bg-blue-600 text-white rounded-tr-none'}`}>
            {message.text}
            {isStreaming && (
              <span className="inline-block w-1.5 h-1.5 ml-2 bg-blue-300 rounded-full animate-bounce" />
            )}
          </div>
          <span className="text-[10px] text-slate-500 mt-1.5 px-1 font-mono">{message.time}</span>
        </div>
      </div>
    </div>
  )
}

export default function ChatPanel() {
  const {
    patient, activePatientId, messages, addMessage, updateMessage,
    getNextMsgId, streamingId, setStreamingId, abortRef, pushAlert,
  } = useApp()
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const isLoading = streamingId !== null
  const deepSeekOn = isDeepSeekConfigured()

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streamingId])

  async function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return
    const userMsg = { id: getNextMsgId(), role: 'patient', time: formatTime(), text: trimmed }
    addMessage(activePatientId, userMsg)
    setInput('')
    const botId = getNextMsgId()
    addMessage(activePatientId, { id: botId, role: 'robot', time: formatTime(), text: '', tag: null })
    setStreamingId(botId)
    const controller = new AbortController()
    abortRef.current = controller
    let accumulated = ''
    try {
      for await (const chunk of streamAIResponse(trimmed, { history: [...messages, userMsg], patient, signal: controller.signal })) {
        if (typeof chunk === 'object' && chunk?.type === 'meta') continue
        accumulated += chunk
        updateMessage(activePatientId, botId, { text: accumulated })
      }
    } catch (e) {
      if (e.name !== 'AbortError') updateMessage(activePatientId, botId, { text: '大白网络有点波动，请稍后再试。' })
    } finally {
      setStreamingId(null)
    }
  }

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* 头部状态 */}
      <div className="px-5 py-3 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/20 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="text-sm font-semibold text-slate-200">大白助手</h3>
        </div>
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold bg-slate-800 px-2 py-0.5 rounded">
          {deepSeekOn ? 'AI Core Online' : 'Local Mode'}
        </div>
      </div>

      {/* 消息区域 */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar scroll-smooth">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3 opacity-40">
            <Sparkles className="w-8 h-8" />
            <p className="text-xs">我是你的专属大白，随时为你提供健康监护</p>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isStreaming={msg.id === streamingId} />
        ))}
      </div>

      {/* 底部输入 */}
      <div className="p-4 bg-slate-900/40 backdrop-blur-xl border-t border-slate-800/50">
        <div className="flex flex-wrap gap-2 mb-3">
          {['开始训练', '服药提醒', '联系家属'].map((chip) => (
            <button
              key={chip}
              disabled={isLoading}
              onClick={() => sendMessage(chip === '联系家属' ? '请帮我联系家属' : chip)}
              className="text-[11px] px-3 py-1 rounded-full bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:bg-blue-600/20 hover:text-blue-300 hover:border-blue-500/30 transition-all"
            >
              {chip}
            </button>
          ))}
        </div>
        <form className="relative" onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="与大白交流..."
            className="w-full pl-4 pr-12 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-slate-600"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1.5 p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 transition-all shadow-lg shadow-blue-900/20"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  )
}