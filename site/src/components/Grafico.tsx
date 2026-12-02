import { BarChart, LineChart, PieChart, SankeyChart } from 'echarts/charts'
import { GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { useEffect, useRef } from 'react'
import { useMovimentoReduzido } from '../hooks/useMovimentoReduzido.ts'
import { useVisivel } from '../hooks/useVisivel.ts'

echarts.use([BarChart, LineChart, PieChart, SankeyChart, GridComponent, LegendComponent, MarkAreaComponent,
  MarkLineComponent, TooltipComponent, CanvasRenderer])

interface Props {
  option: EChartsOption
  descricao: string
  className?: string
}

/** Envolve init/resize/dispose do ECharts. */
export default function Grafico({ option, descricao, className }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const instancia = useRef<echarts.ECharts | null>(null)
  const visivel = useVisivel(ref)
  const reduzido = useMovimentoReduzido()

  useEffect(() => {
    if (!ref.current) return
    const chart = echarts.init(ref.current)
    instancia.current = chart
    const observador = new ResizeObserver(() => chart.resize())
    observador.observe(ref.current)
    return () => {
      observador.disconnect()
      chart.dispose()
      instancia.current = null
    }
  }, [])

  useEffect(() => {
    if (!visivel) return
    instancia.current?.setOption({ ...option, animation: !reduzido })
  }, [option, visivel, reduzido])

  return <div ref={ref} className={`grafico ${className ?? ''}`} role="img" aria-label={descricao} />
}
