import { Bot } from 'lucide-react'

export default function VideoSection() {
  return (
    <section id="video" className="section-py section-warm-tint section-sep-top">
      <div className="section-container">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-200 text-amber-700 text-xs font-semibold mb-4">
            <Bot className="w-3.5 h-3.5" />
            具身智能
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-stone-800 mb-4">
            实体机器人<span className="text-gradient"> 现场演示</span>
          </h2>
          <p className="text-stone-500 text-lg max-w-xl mx-auto">
            NeuroGuard 不仅是一个软件平台，更可与实体机器人协同工作，
            为患者提供看得见、摸得着的 AI 陪伴体验
          </p>
        </div>

        {/* Video — constrained to half page width */}
        <div className="max-w-sm mx-auto">
          <div className="bg-white rounded-2xl overflow-hidden card-depth border border-stone-100">
            <video className="w-full h-auto bg-black" controls preload="metadata">
              <source src="/robot-demo.mp4" type="video/mp4" />
              您的浏览器不支持视频播放
            </video>
          </div>
          <p className="text-center text-xs text-stone-400 mt-4">
            NeuroGuard 具身机器人原型演示 — 帕金森患者交互测试
          </p>
        </div>
      </div>
    </section>
  )
}
