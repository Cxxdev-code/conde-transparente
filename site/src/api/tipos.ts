// Tipos espelhando exatamente o JSON da API (nomes dos campos em português).

export type Anos = number[]

export interface Resumo {
  ano: number
  bimestre: number
  pessoalQuadrimestre: number
  anoCompleto: boolean
  receita: number
  despesaEmpenhada: number
  despesaLiquidada: number
  despesaPaga: number
  saldo: number
  pessoalPercentual: number
  pessoalSituacao: string
}

export interface OrigemReceita {
  origem: string
  valor: number
  percentual: number
}

export interface Receitas {
  ano: number
  total: number
  origens: OrigemReceita[]
}

export interface ErroResposta {
  status: number
  erro: string
  mensagem: string
  caminho: string
}

// TODO (endpoints futuros): tipos de /api/despesas-por-area, /api/despesas-por-area/{codFuncao}/subareas,
// /api/fluxo (nós e links do Sankey) e /api/pessoal.
