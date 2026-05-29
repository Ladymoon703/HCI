/** 生成模拟传感器波形点 */
export function generateWaveform(length = 80, phase = 0, amplitude = 1, noise = 0.08) {
  return Array.from({ length }, (_, i) => {
    const t = (i / length) * Math.PI * 4 + phase
    const tremor = Math.sin(t * 3.2) * 0.35 * amplitude
    const base = Math.sin(t) * 0.5 * amplitude
    const drift = Math.sin(t * 0.4 + phase * 0.3) * 0.2
    const random = (Math.random() - 0.5) * noise
    return base + tremor + drift + random
  })
}

export function pointsToSvgPath(points, width, height, padding = 8) {
  if (points.length < 2) return ''
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1
  const stepX = (width - padding * 2) / (points.length - 1)

  const coords = points.map((y, i) => {
    const x = padding + i * stepX
    const normalized = (y - min) / range
    const py = height - padding - normalized * (height - padding * 2)
    return `${x},${py}`
  })

  return `M ${coords.join(' L ')}`
}
