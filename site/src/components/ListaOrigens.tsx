import type { OrigemReceita } from '../api/tipos.ts'
import { formatarMoeda, formatarPercentual } from '../utils/formatar.ts'

export default function ListaOrigens({ origens }: { origens: OrigemReceita[] }) {
  return (
    <ul className="lista-origens">
      {origens.map((o) => (
        <li key={o.origem}>
          <span>{o.origem}</span>
          <span className="lista-origens__valor">
            {formatarMoeda(o.valor)}
            <small>{formatarPercentual(o.percentual)}</small>
          </span>
        </li>
      ))}
    </ul>
  )
}
