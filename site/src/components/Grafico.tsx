import { BarChart, PieChart, SankeyChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { useEffect, useRef } from 'react'
import { useMovimentoReduzido } from '../hooks/useMovimentoReduzido.ts'
import { useVisivel } from '../hooks/useVisivel.ts'

// Só registramos o que usamos (bundle menor). Novos tipos de gráfico: adicione aqui.
echarts.use([BarChart, PieChart, SankeyChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer])

interface Props {
  option: EChartsOption
  /** Texto alternativo para leitores de tela. */
  descricao: string
}

/**
 * Envolve init/resize/dispose do ECharts. Reutilize para qualquer gráfico (barras, pizza, Sankey...).
 * O gráfico só é desenhado quando aparece na tela, para a animação de entrada ser vista.
 */
export default function Grafico({ option, descricao }: Props) {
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
    // notMerge = false: ao trocar de ano, as barras "andam" do valor antigo até o novo.
    instancia.current?.setOption({ ...option, animation: !reduzido })
  }, [option, visivel, reduzido])

  return <div ref={ref} className="grafico" role="img" aria-label={descricao} />
}
