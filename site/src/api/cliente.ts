import type { Anos, ErroResposta, Receitas, Resumo } from './tipos.ts'

/** Erro lançado quando a API responde com status fora de 2xx. */
export class ErroApi extends Error {
  status: number
  erro: string
  caminho: string

  constructor(corpo: ErroResposta) {
    super(corpo.mensagem)
    this.name = 'ErroApi'
    this.status = corpo.status
    this.erro = corpo.erro
    this.caminho = corpo.caminho
  }
}

function montarUrl(caminho: string, params: Record<string, string | number | undefined> = {}): string {
  const busca = new URLSearchParams()
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined) busca.set(chave, String(valor))
  }
  const query = busca.toString()
  // URL relativa: em dev o proxy do Vite cuida; em produção o nginx.
  return query ? `${caminho}?${query}` : caminho
}

async function get<T>(caminho: string, params?: Record<string, string | number | undefined>): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(montarUrl(caminho, params), { headers: { Accept: 'application/json' } })
  } catch {
    throw new ErroApi({
      status: 0,
      erro: 'Sem conexão',
      mensagem: 'Não foi possível conectar à API. Tente novamente em instantes.',
      caminho,
    })
  }

  if (!resposta.ok) {
    let corpo: ErroResposta
    try {
      corpo = (await resposta.json()) as ErroResposta
    } catch {
      corpo = {
        status: resposta.status,
        erro: resposta.statusText,
        mensagem: `Erro ${resposta.status} ao consultar a API.`,
        caminho,
      }
    }
    throw new ErroApi(corpo)
  }
  return (await resposta.json()) as T
}

export const buscarAnos = () => get<Anos>('/api/anos')

export const buscarResumo = (ano?: number) => get<Resumo>('/api/resumo', { ano })

export const buscarReceitas = (ano?: number) => get<Receitas>('/api/receitas', { ano })

// TODO (endpoints futuros, ainda não implementados):
// export const buscarDespesasPorArea = (ano?: number) => get<DespesaPorArea[]>('/api/despesas-por-area', { ano })
// export const buscarSubareas = (codFuncao: string, ano?: number) =>
//   get<Subarea[]>(`/api/despesas-por-area/${codFuncao}/subareas`, { ano })
// export const buscarFluxo = (ano?: number) => get<Fluxo>('/api/fluxo', { ano })
// export const buscarPessoal = (ano?: number) => get<Pessoal>('/api/pessoal', { ano })
