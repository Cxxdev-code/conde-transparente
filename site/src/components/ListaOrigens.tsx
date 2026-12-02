import type { OrigemReceita } from '../api/tipos.ts'
import ListaBarras from './ListaBarras.tsx'

/** Origens da receita como barras (usa a ListaBarras). */
export default function ListaOrigens({ origens }: { origens: OrigemReceita[] }) {
  return <ListaBarras itens={origens.map((o) => ({ chave: o.origem, nome: o.origem, valor: o.valor, percentual: o.percentual }))} />
}
