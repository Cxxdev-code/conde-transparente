import { useRef } from 'react'
import { useVisivel } from '../hooks/useVisivel.ts'
import { formatarMoeda, formatarPercentual } from '../utils/formatar.ts'

const CORES = ['var(--cor-grafico-1)', 'var(--cor-grafico-2)', 'var(--cor-grafico-3)', 'var(--cor-grafico-4)',
  'var(--cor-grafico-5)', 'var(--cor-grafico-6)']

export interface ItemBarra {
  chave: string | number
  nome: string
  valor: number
  percentual: number
}

interface Props {
  itens: ItemBarra[]
  /** Texto depois do percentual (ex.: "do total", "da área"). */
  sufixoPercentual?: string
  /** Se informado, cada linha vira um botão (ex.: abrir o detalhe de uma área). */
  aoEscolher?: (item: ItemBarra) => void
  escolhido?: string | number | null
  /** Rótulo para leitores de tela de cada botão: recebe o nome do item. */
  rotuloBotao?: (nome: string) => string
}

/**
 * Lista de barras que crescem quando aparecem na tela.
 * A maior ocupa a barra inteira; as outras são proporcionais a ela.
 */
export default function ListaBarras({ itens, sufixoPercentual = 'do total', aoEscolher, escolhido, rotuloBotao }: Props) {
  const ref = useRef<HTMLUListElement>(null)
  const visivel = useVisivel(ref)
  const maior = Math.max(...itens.map((o) => o.valor), 1)

  return (
    <ul ref={ref} className={`barras ${visivel ? 'revelar--visivel' : ''}`}>
      {itens.map((item, i) => {
        const estilo = {
          '--cor-barra': CORES[i % CORES.length],
          '--largura': `${Math.max((item.valor / maior) * 100, 1.5)}%`,
          '--atraso': `${Math.min(i, 10) * 110}ms`,
        } as React.CSSProperties

        const conteudo = (
          <>
            <span className="barras__nome">{item.nome}</span>
            <span className="barras__valor">
              {formatarMoeda(item.valor)}
              <small>{formatarPercentual(item.percentual)} {sufixoPercentual}</small>
            </span>
            <span className="barras__trilho" aria-hidden="true">
              <span className="barras__preenchido" style={{ display: 'block' }} />
            </span>
          </>
        )

        return aoEscolher ? (
          <li key={item.chave}>
            <button type="button" className="barras__item barras__item--botao" style={estilo}
              aria-pressed={escolhido === item.chave} aria-label={rotuloBotao?.(item.nome)}
              onClick={() => aoEscolher(item)}>
              {conteudo}
            </button>
          </li>
        ) : (
          <li key={item.chave} className="barras__item" style={estilo}>{conteudo}</li>
        )
      })}
    </ul>
  )
}
