import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import type { Fluxo } from '../api/tipos.ts'
import { useTelaEstreita } from '../hooks/useTelaEstreita.ts'
import { useTema } from '../hooks/useTema.ts'
import { coresDoGrafico, lerCor } from '../utils/cores.ts'
import { formatarMoeda, formatarMoedaCompacta } from '../utils/formatar.ts'
import Grafico from './Grafico.tsx'

const OUTRAS = 'area-outras'

/*
 * Com 14 áreas, as menores viram fios finíssimos e os nomes se atropelam.
 * Só NO GRÁFICO, as áreas abaixo deste percentual da despesa são somadas em "Outras áreas"
 * (o tooltip lista quais são). A página Despesas mostra todas, uma por uma.
 */
const MINIMO_DESKTOP = 0.02
const MINIMO_CELULAR = 0.03

interface Ligacao { source: string; target: string; value: number }

function agruparAreasPequenas(fluxo: Fluxo, minimo: number) {
  const pequenas = new Set(
    fluxo.ligacoes
      .filter((l) => l.origem === 'prefeitura' && l.destino.startsWith('area-') && l.valor / fluxo.despesa < minimo)
      .map((l) => l.destino),
  )
  // Agrupar só compensa se juntar pelo menos 2 áreas.
  if (pequenas.size < 2) pequenas.clear()

  const nomesPequenas = fluxo.nos.filter((n) => pequenas.has(n.id)).map((n) => n.nome)
  const nos = fluxo.nos.filter((n) => !pequenas.has(n.id))
  const ligacoes: Ligacao[] = []
  let somaOutras = 0
  for (const l of fluxo.ligacoes) {
    if (pequenas.has(l.destino)) somaOutras += l.valor
    else ligacoes.push({ source: l.origem, target: l.destino, value: l.valor })
  }
  if (somaOutras > 0) {
    // "Outras áreas" fica antes do superávit, no fim da coluna das áreas.
    const posicao = nos.findIndex((n) => n.id === 'superavit')
    nos.splice(posicao === -1 ? nos.length : posicao, 0, { id: OUTRAS, nome: `Outras ${nomesPequenas.length} áreas` })
    ligacoes.push({ source: 'prefeitura', target: OUTRAS, value: somaOutras })
  }
  return { nos, ligacoes, nomesPequenas }
}

function opcaoSankey(fluxo: Fluxo, estreito: boolean): EChartsOption {
  const cores = coresDoGrafico()
  const texto = lerCor('--cor-texto')
  const fonte = lerCor('--fonte-base')
  const { nos, ligacoes, nomesPequenas } = agruparAreasPequenas(fluxo, estreito ? MINIMO_CELULAR : MINIMO_DESKTOP)

  const corDoNo = (id: string, i: number) => {
    if (id === 'prefeitura') return lerCor('--cor-primaria')
    if (id === 'deficit') return lerCor('--cor-negativo')
    if (id === 'superavit') return lerCor('--cor-positivo')
    if (id === OUTRAS) return lerCor('--cor-texto-suave')
    return cores[i % cores.length]
  }
  const nomePorId = new Map(nos.map((n) => [n.id, n.nome]))
  // No celular o gráfico tem largura mínima e desliza para o lado (CSS .fluxo-rolagem).
  const margem = estreito ? 150 : 196

  return {
    textStyle: { fontFamily: fonte, color: texto },
    tooltip: {
      trigger: 'item',
      backgroundColor: lerCor('--cor-papel'),
      borderColor: lerCor('--cor-moldura'),
      borderWidth: 2,
      textStyle: { color: texto, fontFamily: fonte },
      formatter: (p) => {
        const d = p as { dataType: string; data: { name?: string; source?: string; target?: string; value?: number }; value: number }
        if (d.dataType === 'edge') {
          return `${nomePorId.get(d.data.source!)} → ${nomePorId.get(d.data.target!)}<br/><strong>${formatarMoeda(d.data.value!)}</strong>`
        }
        const nome = nomePorId.get(d.data.name!) ?? ''
        const extra = d.data.name === OUTRAS ? `<br/><small>${nomesPequenas.join(', ')}</small>` : ''
        return `<strong>${nome}</strong><br/>${formatarMoeda(d.value)}${extra}`
      },
    },
    series: [
      {
        type: 'sankey',
        left: margem,
        right: margem,
        top: 48,
        bottom: 8,
        nodeWidth: estreito ? 14 : 18,
        nodeGap: estreito ? 20 : 24,
        nodeAlign: 'justify',
        layoutIterations: 0, // mantém a ordem da API (origens 1 a 5; áreas da maior para a menor)
        draggable: false,
        emphasis: { focus: 'adjacency' },
        data: nos.map((n, i) => ({ name: n.id, itemStyle: { color: corDoNo(n.id, i), borderWidth: 0 } })),
        links: ligacoes,
        lineStyle: { color: 'gradient', opacity: 0.38, curveness: 0.5 },
        label: {
          color: texto,
          fontWeight: 700,
          fontSize: estreito ? 11 : 12,
          lineHeight: estreito ? 13 : 15,
          textBorderWidth: 0,
          width: margem - 14,
          overflow: 'break',
          // Nome em cima, valor embaixo. O trecho entre parênteses sai só do rótulo, para caber;
          // o tooltip e a página Receitas mostram o nome oficial completo.
          formatter: (p) => {
            const nome = (nomePorId.get((p as { name: string }).name) ?? '').replace(/\s*\(.*\)$/, '')
            return `${nome}\n${formatarMoedaCompacta(Number((p as { value: number }).value))}`
          },
        },
        // Origens: nome à esquerda. Prefeitura: nome em cima. Áreas: nome à direita.
        levels: [
          { depth: 0, label: { position: 'left' } },
          { depth: 1, label: { position: 'top', width: 220, overflow: 'none' } },
          { depth: 2, label: { position: 'right' } },
        ],
        animationDuration: 1600,
        animationEasing: 'cubicOut',
      },
    ],
  }
}

/** O caminho do dinheiro: origens da receita → prefeitura → áreas de despesa. */
export default function GraficoFluxo({ fluxo }: { fluxo: Fluxo }) {
  const tema = useTema()
  const estreito = useTelaEstreita()
  // tema entra nas dependências: as cores são relidas do CSS quando o site troca de dia para noite.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const option = useMemo(() => opcaoSankey(fluxo, estreito), [fluxo, estreito, tema])

  return (
    <div className="fluxo-rolagem">
      {estreito && <p className="fluxo-rolagem__dica" aria-hidden="true">Arraste o gráfico para o lado →</p>}
      <Grafico option={option} className="grafico--fluxo"
      descricao={`Gráfico de fluxo de ${fluxo.ano}: ${formatarMoeda(fluxo.receita)} de receita, vindos de cada origem, passam pela prefeitura e chegam às áreas onde ${formatarMoeda(fluxo.despesa)} foram gastos.`} />
    </div>
  )
}
