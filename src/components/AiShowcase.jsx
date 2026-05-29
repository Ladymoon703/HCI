import { useEffect, useRef, useState } from 'react'
import { Loader2, Send, Bot, User, Sparkles, Heart } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatTime, isDeepSeekConfigured, streamAIResponse } from '../utils/aiStream'

function MessageBubble({ message, isStreaming }) {
  const isRobot = message.role === 'robot'
  return (
    <div className={`flex w-full mb-4 ${isRobot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] ${isRobot ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1
          ${isRobot ? 'bg-orange-100 border border-orange-200 mr-2 animate-pulse-coral' : 'bg-stone-100 ml-2'}`}>
          {isRobot ? <Bot className="w-4 h-4 text-orange-500" /> : <User className="w-4 h-4 text-stone-400" />}
        </div>
        <div className={`flex flex-col ${isRobot ? 'items-start' : 'items-end'}`}>
          <div className={`px-4 py-2.5 rounded-2xl text-[13.5px] shadow-sm leading-relaxed
            ${isRobot ? 'bg-white border border-stone-100 text-stone-700 rounded-tl-none'
              : 'bg-orange-500 text-white rounded-tr-none'}`}>
            {message.text}
            {isStreaming && <span className="inline-block w-1.5 h-1.5 ml-2 bg-orange-200 rounded-full animate-bounce" />}
          </div>
          <span className="text-[10px] text-stone-400 mt-1.5 px-1 font-mono">{message.time}</span>
        </div>
      </div>
    </div>
  )
}

export default function AiShowcase() {
  const { patient, activePatientId, messages, addMessage, updateMessage, getNextMsgId, streamingId, setStreamingId, abortRef } = useApp()
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const isLoading = streamingId !== null
  const deepSeekOn = isDeepSeekConfigured()

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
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
    } finally { setStreamingId(null) }
  }

  return (
    <section id="ai-showcase" className="section-py section-warm-white section-sep-top">
      <div className="section-container">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold mb-4">
            <Heart className="w-3.5 h-3.5" />AI 大白
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-800 mb-4">
            温暖<span className="text-gradient"> 情感陪伴</span>，不只是监测
          </h2>
          <p className="text-stone-500 text-lg max-w-xl mx-auto">
            NeuroGuard 的大白不仅是监护工具，更是温暖的陪伴者。基于大语言模型，它理解您的需求，主动关心您的状态。
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl overflow-hidden card-depth border border-stone-100">
            <div className="px-5 py-3 border-b border-stone-100 flex justify-between items-center bg-orange-50/50">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-semibold text-stone-700">大白助手</h3>
              </div>
              <div className="text-[10px] uppercase tracking-widest text-stone-400 font-bold bg-stone-100 px-2 py-0.5 rounded">
                {deepSeekOn ? 'AI Core Online' : 'Local Mode'}
              </div>
            </div>
            <div ref={scrollRef} className="h-[320px] overflow-y-auto px-4 py-6 custom-scrollbar bg-stone-50/30">
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-stone-400 space-y-3 opacity-50">
                  <Sparkles className="w-8 h-8" />
                  <p className="text-xs">我是你的专属大白，随时为你提供健康监护</p>
                </div>
              )}
              {messages.map((msg) => <MessageBubble key={msg.id} message={msg} isStreaming={msg.id === streamingId} />)}
            </div>
            <div className="p-4 bg-white border-t border-stone-100">
              <div className="flex flex-wrap gap-2 mb-3">
                {['开始训练', '服药提醒', '联系家属'].map((chip) => (
                  <button key={chip} disabled={isLoading}
                    onClick={() => sendMessage(chip === '联系家属' ? '请帮我联系家属' : chip)}
                    className="text-[11px] px-3 py-1 rounded-full bg-stone-50 border border-stone-200 text-stone-500 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 transition-all">
                    {chip}
                  </button>
                ))}
              </div>
              <form className="relative" onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}>
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                  placeholder="与大白交流..."
                  className="w-full pl-4 pr-12 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-700 focus:outline-none focus:border-orange-300 focus:ring-1 focus:ring-orange-200 transition-all placeholder:text-stone-400" />
                <button type="submit" disabled={isLoading || !input.trim()}
                  className="absolute right-2 top-1.5 p-1.5 rounded-lg bg-orange-500 text-white hover:bg-orange-400 disabled:opacity-40 transition-all shadow-lg shadow-orange-900/10">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
