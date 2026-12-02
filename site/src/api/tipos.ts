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

export interface AreaDespesa {
  codFuncao: number
  area: string
  valor: number
  percentual: number
}

export interface DespesasPorArea {
  ano: number
  total: number
  areas: AreaDespesa[]
}

export interface SubareaDespesa {
  subarea: string
  valor: number
  /** Percentual em relação ao total da área (não da prefeitura). */
  percentual: number
}

export interface Subareas {
  ano: number
  codFuncao: number
  area: string
  total: number
  subareas: SubareaDespesa[]
}

/** Nó do Sankey: "origem-N", "prefeitura", "area-COD", "deficit" ou "superavit". */
export interface NoFluxo {
  id: string
  nome: string
}

export interface LigacaoFluxo {
  origem: string
  destino: string
  valor: number
}

export interface Fluxo {
  ano: number
  receita: number
  despesa: number
  saldo: number
  nos: NoFluxo[]
  ligacoes: LigacaoFluxo[]
}

export interface Pessoal {
  ano: number
  quadrimestre: number
  rclAjustada: number
  despesaPessoal: number
  percentual: number
  limiteAlerta: number
  limitePrudencial: number
  limiteMaximo: number
  situacao: string
}
