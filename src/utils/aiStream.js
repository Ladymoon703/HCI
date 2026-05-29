import {
  buildDeepSeekMessages,
  formatDeepSeekError,
  isDeepSeekConfigured,
  streamDeepSeekChat,
} from '../api/deepseek'

const MOCK_REPLIES = [
  {
    keywords: ['训练', '步行', '锻炼', '运动'],
    tag: '康复指导',
    text: '好的，我为您准备好了今天的步行方案，咱们慢慢走、别着急，我会在旁边陪着您。',
  },
  {
    keywords: ['药', '服药', '提醒'],
    tag: '用药管理',
    text: '是该留意用药时间了。您先喝口水，我帮您看看今天的服药安排，咱们按医嘱来，不慌。',
  },
  {
    keywords: ['家属', '联系', '电话'],
    tag: '家属联动',
    text: '好的，我这就帮您联系家属，也把今天的身体状况简单跟他们说一下，您放心。',
  },
  {
    keywords: ['疼', '痛', '不舒服'],
    tag: '症状关注',
    text: '您先找个地方坐下歇一歇，别着急起身。我陪着您，要是还是不舒服，咱们再联系医生。',
  },
  {
    keywords: ['跌倒', '晕', '摔'],
    tag: '安全告警',
    text: '您先扶好，慢慢深呼吸，别怕，我在这儿。有没有哪里疼？需要的话我马上帮您联系家属。',
  },
]

const DEFAULT_REPLY = {
  tag: '大白',
  text: '我在呢。您有什么需要，尽管跟我说，咱们慢慢来。',
}

function pickMockReply(userText, address) {
  const lower = userText.toLowerCase()
  const hit = MOCK_REPLIES.find((r) => r.keywords.some((k) => lower.includes(k)))
  const base = hit ?? DEFAULT_REPLY
  const greeting = address ? `${address}，` : ''
  return { tag: base.tag, text: greeting + base.text }
}

/**
 * 用户回复时调用：优先 DeepSeek（大白人设），否则本地模拟流式
 * @param {string} userText
 * @param {object} options
 * @param {Array} options.history 含本次用户消息在内的对话历史
 * @param {object} options.patient 当前患者
 * @param {AbortSignal} options.signal
 */
export async function* streamAIResponse(
  userText,
  { history = [], patient, signal } = {},
) {
  const address = patient?.robotAddress ?? patient?.name

  if (isDeepSeekConfigured()) {
    try {
      const apiMessages = buildDeepSeekMessages(history, {
        robotAddress: patient?.robotAddress,
        name: patient?.name,
        stage: patient?.stage,
        age: patient?.age,
      })

      yield { type: 'meta', tag: '大白' }

      for await (const chunk of streamDeepSeekChat(apiMessages, { signal })) {
        yield chunk
      }
      return
    } catch (err) {
      if (signal?.aborted) return
      yield { type: 'meta', tag: '系统' }
      yield formatDeepSeekError(err)
      return
    }
  }

  const { tag, text } = pickMockReply(userText, address)
  yield { type: 'meta', tag }
  const chunkSize = 2
  for (let i = 0; i < text.length; i += chunkSize) {
    if (signal?.aborted) return
    yield text.slice(i, i + chunkSize)
    await new Promise((r) => setTimeout(r, 28 + Math.random() * 22))
  }
}

export function formatTime(date = new Date()) {
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export { isDeepSeekConfigured }
