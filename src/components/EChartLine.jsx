import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'

export default function EChartLine({ data, color = '#3b82f6', height = 140 }) {
  const values = useMemo(() => data.map((d) => d.v ?? d), [data])

  const option = useMemo(
    () => ({
      animation: false,
      grid: { left: 8, right: 8, top: 12, bottom: 8, containLabel: false },
      xAxis: {
        type: 'category',
        show: false,
        data: values.map((_, i) => i),
        boundaryGap: false,
      },
      yAxis: {
        type: 'value',
        show: false,
        scale: true,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(17,24,39,0.95)',
        borderColor: 'rgba(63,63,70,0.5)',
        textStyle: { color: '#e4e4e7', fontSize: 11 },
        formatter: (params) => {
          const p = params[0]
          return `${Number(p.value).toFixed(3)}`
        },
      },
      series: [
        {
          type: 'line',
          data: values,
          smooth: true,
          symbol: 'none',
          lineStyle: { color, width: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: `${color}55` },
                { offset: 1, color: `${color}05` },
              ],
            },
          },
        },
      ],
    }),
    [values, color],
  )

  return (
    <ReactECharts
      option={option}
      style={{ height, width: '100%' }}
      opts={{ renderer: 'canvas' }}
      notMerge
      lazyUpdate
    />
  )
}
