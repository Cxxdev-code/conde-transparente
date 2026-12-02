import type { Anos, DespesasPorArea, ErroResposta, Fluxo, Pessoal, Receitas, Resumo, Subareas } from './tipos.ts'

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

// Esperas entre as tentativas (ms). Cobrem os ~15s em que a API reinicia numa atualização.
const ESPERAS = [1000, 2000, 4000, 8000]

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms))

/** Erros passageiros: sem conexão (0) ou falha do servidor (500+). 404 e 400 não mudam tentando de novo. */
const ehPassageiro = (erro: unknown) => erro instanceof ErroApi && (erro.status === 0 || erro.status >= 500)

/** Faz a requisição e, se a falha for passageira, tenta de novo algumas vezes antes de desistir. */
async function get<T>(caminho: string, params?: Record<string, string | number | undefined>): Promise<T> {
  for (let tentativa = 0; ; tentativa++) {
    try {
      return await getUmaVez<T>(caminho, params)
    } catch (erro) {
      if (!ehPassageiro(erro) || tentativa >= ESPERAS.length) throw erro
      await esperar(ESPERAS[tentativa])
    }
  }
}

async function getUmaVez<T>(caminho: string, params?: Record<string, string | number | undefined>): Promise<T> {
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

export const buscarDespesasPorArea = (ano?: number) => get<DespesasPorArea>('/api/despesas-por-area', { ano })

export const buscarSubareas = (codFuncao: number, ano?: number) =>
  get<Subareas>(`/api/despesas-por-area/${codFuncao}/subareas`, { ano })

export const buscarFluxo = (ano?: number) => get<Fluxo>('/api/fluxo', { ano })

/** Sem ano: a série histórica inteira (todos os quadrimestres). */
export const buscarPessoal = (ano?: number) => get<Pessoal[]>('/api/pessoal', { ano })
