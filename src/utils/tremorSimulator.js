/** 手部震颤：3–10 Hz 正弦波，采样间隔 ms */
export const TREMOR_TICK_MS = 50
export const TREMOR_HIGH_HZ = 6
export const TREMOR_HIGH_DURATION_MS = 3000
export const FREQ_MIN = 3
export const FREQ_MAX = 10
export const EXACERBATE_DURATION_MS = 10000

let exacerbateUntil = 0

/** 路演：强制进入高震颤频段（约 7.5–9.5 Hz） */
export function setTremorExacerbate(durationMs = EXACERBATE_DURATION_MS) {
  exacerbateUntil = Date.now() + durationMs
}

export function isTremorExacerbating() {
  return Date.now() < exacerbateUntil
}

/**
 * 在 [FREQ_MIN, FREQ_MAX] 内生成当前震颤频率（Hz）
 * 慢速正弦调制 + 微量抖动；模拟加剧时固定高频段
 */
export function computeTremorFrequency(timeSec) {
  if (isTremorExacerbating()) {
    return Math.min(FREQ_MAX, 7.5 + Math.random() * 2)
  }
  const base = 6.5 + 3.5 * Math.sin(timeSec * 0.35)
  const jitter = (Math.random() - 0.5) * 0.35
  return Math.min(FREQ_MAX, Math.max(FREQ_MIN, base + jitter))
}

/** 单点正弦采样：v = A·sin(2π·f·t) */
export function sampleTremorSine(phase) {
  return Math.sin(phase)
}

/**
 * 创建震颤状态机：追踪连续 >6Hz 时长，满足 3s 时返回 shouldTrigger
 */
export function createTremorTracker() {
  let highSince = null
  let armed = true

  return {
    /** @returns {boolean} 是否应触发系统事件 */
    update(hz) {
      if (hz > TREMOR_HIGH_HZ) {
        if (highSince === null) highSince = Date.now()
        if (armed && Date.now() - highSince >= TREMOR_HIGH_DURATION_MS) {
          armed = false
          return true
        }
      } else {
        highSince = null
      }
      return false
    },
    resetArm() {
      armed = true
      highSince = null
    },
    getHighDurationMs() {
      if (highSince === null) return 0
      return Date.now() - highSince
    },
    isAboveThreshold(hz) {
      return hz > TREMOR_HIGH_HZ
    },
  }
}
