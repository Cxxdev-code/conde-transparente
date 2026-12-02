import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import type { Fluxo } from '../api/tipos.ts'
import { useTelaEstreita } from '../hooks/useTelaEstreita.ts'
import { useTema } from '../hooks/useTema.ts'
import { lerCor } from '../utils/cores.ts'
import { formatarMoeda, formatarMoedaCompacta } from '../utils/formatar.ts'
import Grafico from './Grafico.tsx'

const OUTRAS = 'area-outras'

/*
 * Com 14 áreas, as menores viram fios finíssimos e os nomes se atropelam.
 * Só NO GRÁFICO, as áreas abaixo deste percentual da despesa são somadas em "Outras áreas"
 * (o tooltip e a legenda dizem quais são). A página Despesas mostra todas, uma por uma.
 */
const MINIMO_DESKTOP = 0.02
const MINIMO_CELULAR = 0.04

/** Um nó já pronto para desenhar: nome, cor (variável CSS), valor e de que lado do gráfico fica. */
interface No {
  id: string
  nome: string
  cor: string
  valor: number
  lado: 'entrada' | 'meio' | 'saida'
}

interface Ligacao { source: string; target: string; value: number }

function variavelDaCor(id: string, i: number): string {
  if (id === 'prefeitura') return '--cor-primaria'
  if (id === 'deficit') return '--cor-negativo'
  if (id === 'superavit') return '--cor-positivo'
  if (id === OUTRAS) return '--cor-texto-suave'
  return `--cor-grafico-${(i % 6) + 1}`
}

function montarFluxo(fluxo: Fluxo, minimo: number) {
  const pequenas = new Set(
    fluxo.ligacoes
      .filter((l) => l.origem === 'prefeitura' && l.destino.startsWith('area-') && l.valor / fluxo.despesa < minimo)
      .map((l) => l.destino),
  )
  // Agrupar só compensa se juntar pelo menos 2 áreas.
  if (pequenas.size < 2) pequenas.clear()

  const nomesPequenas = fluxo.nos.filter((n) => pequenas.has(n.id)).map((n) => n.nome)
  const basicos = fluxo.nos.filter((n) => !pequenas.has(n.id))
  const ligacoes: Ligacao[] = []
  let somaOutras = 0
  for (const l of fluxo.ligacoes) {
    if (pequenas.has(l.destino)) somaOutras += l.valor
    else ligacoes.push({ source: l.origem, target: l.destino, value: l.valor })
  }
  if (somaOutras > 0) {
    // "Outras áreas" fica antes do superávit, no fim da coluna das áreas.
    const posicao = basicos.findIndex((n) => n.id === 'superavit')
    basicos.splice(posicao === -1 ? basicos.length : posicao, 0, { id: OUTRAS, nome: `Outras ${nomesPequenas.length} áreas` })
    ligacoes.push({ source: 'prefeitura', target: OUTRAS, value: somaOutras })
  }

  // Valor de cada nó = o que sai dele (lado da entrada) ou o que chega nele (lado da saída).
  const nos: No[] = basicos.map((n, i) => {
    const sai = ligacoes.filter((l) => l.source === n.id).reduce((s, l) => s + l.value, 0)
    const chega = ligacoes.filter((l) => l.target === n.id).reduce((s, l) => s + l.value, 0)
    const lado = n.id === 'prefeitura' ? 'meio' : chega > 0 ? 'saida' : 'entrada'
    return { id: n.id, nome: n.nome, cor: variavelDaCor(n.id, i), valor: lado === 'saida' ? chega : sai, lado }
  })
  return { nos, ligacoes, nomesPequenas }
}

type Montado = ReturnType<typeof montarFluxo>

function opcaoSankey({ nos, ligacoes, nomesPequenas }: Montado, estreito: boolean): EChartsOption {
  const texto = lerCor('--cor-texto')
  const fonte = lerCor('--fonte-base')
  const nomePorId = new Map(nos.map((n) => [n.id, n.nome]))
  // No celular, os nomes ficam na legenda embaixo: o gráfico usa a largura toda e não tem toque.
  const margem = estreito ? 6 : 196

  return {
    textStyle: { fontFamily: fonte, color: texto },
    tooltip: {
      show: !estreito,
      confine: true,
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
        top: estreito ? 40 : 48,
        bottom: 8,
        nodeWidth: estreito ? 12 : 18,
        nodeGap: estreito ? 8 : 24,
        nodeAlign: 'justify',
        layoutIterations: 0, // mantém a ordem da API (origens 1 a 5; áreas da maior para a menor)
        draggable: false,
        silent: estreito, // celular: nada para tocar
        emphasis: { focus: 'adjacency' },
        data: nos.map((n) => ({ name: n.id, itemStyle: { color: lerCor(n.cor), borderWidth: 0 } })),
        links: ligacoes,
        lineStyle: { color: 'gradient', opacity: 0.38, curveness: 0.5 },
        label: {
          show: !estreito,
          color: texto,
          fontWeight: 700,
          fontSize: 12,
          lineHeight: 15,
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
        // Origens: nome à esquerda. Prefeitura: nome em cima (também no celular). Áreas: nome à direita.
        levels: [
          { depth: 0, label: { position: 'left' } },
          { depth: 1, label: { show: true, position: 'top', width: 220, overflow: 'none', fontSize: estreito ? 11 : 12 } },
          { depth: 2, label: { position: 'right' } },
        ],
        animationDuration: 1600,
        animationEasing: 'cubicOut',
      },
    ],
  }
}

/** Celular: os nomes e valores do gráfico, em duas listas simples com a mesma cor de cada faixa. */
function Legenda({ nos, nomesPequenas }: Montado) {
  const item = (n: No) => (
    <li key={n.id}>
      <span className="legenda-fluxo__cor" style={{ background: `var(${n.cor})` }} aria-hidden="true" />
      <span className="legenda-fluxo__nome">
        {n.nome}
        {n.id === OUTRAS && <small>{nomesPequenas.join(', ')}</small>}
      </span>
      <span className="legenda-fluxo__valor">{formatarMoedaCompacta(n.valor)}</span>
    </li>
  )
  return (
    <div className="legenda-fluxo">
      <div>
        <h3>De onde veio</h3>
        <ul>{nos.filter((n) => n.lado === 'entrada').map(item)}</ul>
      </div>
      <div>
        <h3>Para onde foi</h3>
        <ul>{nos.filter((n) => n.lado === 'saida').map(item)}</ul>
      </div>
    </div>
  )
}

/** O caminho do dinheiro: origens da receita → prefeitura → áreas de despesa. */
export default function GraficoFluxo({ fluxo }: { fluxo: Fluxo }) {
  const tema = useTema()
  const estreito = useTelaEstreita()
  const montado = useMemo(() => montarFluxo(fluxo, estreito ? MINIMO_CELULAR : MINIMO_DESKTOP), [fluxo, estreito])
  // tema entra nas dependências: as cores são relidas do CSS quando o site troca de dia para noite.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const option = useMemo(() => opcaoSankey(montado, estreito), [montado, estreito, tema])

  return (
    <>
      <Grafico option={option} className="grafico--fluxo"
        descricao={`Gráfico de fluxo de ${fluxo.ano}: ${formatarMoeda(fluxo.receita)} de receita, vindos de cada origem, passam pela prefeitura e chegam às áreas onde ${formatarMoeda(fluxo.despesa)} foram gastos.`} />
      {estreito && <Legenda {...montado} />}
    </>
  )
}
