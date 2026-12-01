import { useRef } from 'react'
import type { OrigemReceita } from '../api/tipos.ts'
import { useVisivel } from '../hooks/useVisivel.ts'
import { formatarMoeda, formatarPercentual } from '../utils/formatar.ts'

const CORES = ['var(--cor-grafico-1)', 'var(--cor-grafico-2)', 'var(--cor-grafico-3)', 'var(--cor-grafico-4)', 'var(--cor-grafico-5)']

/**
 * Origens da receita como barras que crescem quando aparecem na tela.
 * A maior origem ocupa a barra inteira; as outras são proporcionais a ela.
 */
export default function ListaOrigens({ origens }: { origens: OrigemReceita[] }) {
  const ref = useRef<HTMLUListElement>(null)
  const visivel = useVisivel(ref)
  const maior = Math.max(...origens.map((o) => o.valor), 1)

  return (
    <ul ref={ref} className={`barras ${visivel ? 'revelar--visivel' : ''}`}>
      {origens.map((o, i) => (
        <li
          key={o.origem}
          className="barras__item"
          style={{
            '--cor-barra': CORES[i % CORES.length],
            '--largura': `${Math.max((o.valor / maior) * 100, 1.5)}%`,
            '--atraso': `${i * 140}ms`,
          } as React.CSSProperties}
        >
          <span className="barras__nome">{o.origem}</span>
          <span className="barras__valor">
            {formatarMoeda(o.valor)}
            <small>{formatarPercentual(o.percentual)} do total</small>
          </span>
          <span className="barras__trilho" aria-hidden="true">
            <span className="barras__preenchido" style={{ display: 'block' }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
