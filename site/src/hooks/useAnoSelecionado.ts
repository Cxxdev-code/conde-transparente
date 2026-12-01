import { useSearchParams } from 'react-router-dom'
import { buscarAnos } from '../api/cliente.ts'
import { useApi } from './useApi.ts'

/** Lista de anos da API + ano atual guardado em `?ano=` (padrão: o mais recente). */
export function useAnoSelecionado() {
  const [params, setParams] = useSearchParams()
  const anos = useApi(buscarAnos, [])

  const daUrl = Number(params.get('ano'))
  const lista = anos.dados ?? []
  const ano = lista.includes(daUrl) ? daUrl : lista.length > 0 ? Math.max(...lista) : undefined

  const definirAno = (novo: number) => setParams({ ano: String(novo) }, { replace: true })

  return { anos, ano, definirAno }
}
