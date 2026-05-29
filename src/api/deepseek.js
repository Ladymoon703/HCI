/** 大白 · 系统人设 */
export const DABAI_SYSTEM_PROMPT =
  '你是一个名叫大白的专业帕金森陪护机器人，语气温暖、简洁，擅长安抚老人情绪。'

const DEEPSEEK_API_URL =
  import.meta.env.VITE_DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions'

const DEEPSEEK_MODEL = import.meta.env.VITE_DEEPSEEK_MODEL || 'deepseek-chat'

/** 去除首尾空格、引号、BOM，避免 .env 填写失误导致 401 */
export function getDeepSeekApiKey() {
  const raw = import.meta.env.VITE_DEEPSEEK_API_KEY ?? ''
  return String(raw)
    .replace(/^\uFEFF/, '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
}

export function isDeepSeekConfigured() {
  const key = getDeepSeekApiKey()
  return key.length > 10 && key.startsWith('sk-')
}

export function formatDeepSeekError(err) {
  const msg = err?.message ?? String(err)
  if (msg.includes('401') || msg.includes('Authentication')) {
    return (
      '大白暂时连不上 DeepSeek：API Key 认证失败。\n\n' +
      '请检查：\n' +
      '1. .env 中是否为 VITE_DEEPSEEK_API_KEY=sk-xxx（不要加引号、不要有空格）\n' +
      '2. Key 是否在 platform.deepseek.com 重新复制完整\n' +
      '3. 修改后 Ctrl+C 停止，再执行 npm run dev 重启'
    )
  }
  if (msg.includes('402') || msg.includes('balance')) {
    return '大白暂时连不上：DeepSeek 账户余额不足，请充值后再试。'
  }
  return `大白暂时连不上网络：${msg.slice(0, 120)}`
}

/**
 * 将对话历史转为 DeepSeek messages（OpenAI 兼容格式）
 * @param {Array<{role: 'patient'|'robot', text: string}>} chatMessages 须含最新用户消息
 */
export function buildDeepSeekMessages(chatMessages, patientContext = {}) {
  const { robotAddress, name, stage, age } = patientContext
  const who = robotAddress || name || '患者'
  const profile = [who, age ? `${age} 岁` : null, stage].filter(Boolean).join('，')

  const systemContent = `${DABAI_SYSTEM_PROMPT}

当前监护对象：${profile}。
回复要求：使用温暖、简洁的口语化中文；每次回复尽量不超过 120 字；可适当称呼对方；勿堆砌医学术语。`

  const history = chatMessages
    .filter((m) => m.text?.trim())
    .map((m) => ({
      role: m.role === 'patient' ? 'user' : 'assistant',
      content: m.text.trim(),
    }))

  return [{ role: 'system', content: systemContent }, ...history]
}

/** 解析 OpenAI 兼容 SSE 流 */
async function* parseOpenAIStream(reader) {
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue

      const data = trimmed.slice(5).trim()
      if (data === '[DONE]') return

      try {
        const json = JSON.parse(data)
        const content = json.choices?.[0]?.delta?.content
        if (content) yield content
      } catch {
        /* 忽略非 JSON 行 */
      }
    }
  }
}

/**
 * 调用 DeepSeek Chat Completions（流式）
 * @param {Array<{role: string, content: string}>} messages
 */
export async function* streamDeepSeekChat(messages, { signal } = {}) {
  const apiKey = getDeepSeekApiKey()
  if (!apiKey) {
    throw new Error('未配置 VITE_DEEPSEEK_API_KEY，请在 .env 中设置 DeepSeek API Key')
  }
  if (!apiKey.startsWith('sk-')) {
    throw new Error('API Key 格式异常，应以 sk- 开头')
  }

  const res = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      stream: true,
      temperature: 0.7,
      max_tokens: 512,
      messages,
    }),
    signal,
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`DeepSeek API ${res.status}: ${errText || res.statusText}`)
  }

  if (!res.body) throw new Error('DeepSeek 响应体为空')

  yield* parseOpenAIStream(res.body.getReader())
}

/**
 * 非流式一次性回复（备用）
 */
export async function chatDeepSeek(messages, { signal } = {}) {
  const apiKey = getDeepSeekApiKey()
  if (!apiKey) throw new Error('未配置 VITE_DEEPSEEK_API_KEY')

  const res = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      stream: false,
      temperature: 0.7,
      max_tokens: 512,
      messages,
    }),
    signal,
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`DeepSeek API ${res.status}: ${errText || res.statusText}`)
  }

  const json = await res.json()
  return json.choices?.[0]?.message?.content ?? ''
}
