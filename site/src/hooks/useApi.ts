import { useEffect, useState } from 'react'

export interface EstadoApi<T> {
  dados: T | null
  carregando: boolean
  erro: Error | null
}

interface Resultado<T> {
  chave: string
  dados: T | null
  erro: Error | null
}

/**
 * Executa `buscar` e controla carregando/erro/dados.
 * Refaz a busca quando `deps` mudam; passe `null` em `buscar` para pausar (ex.: ano ainda não definido).
 */
export function useApi<T>(buscar: (() => Promise<T>) | null, deps: unknown[]): EstadoApi<T> {
  const chave = deps.map(String).join('|')
  const [resultado, setResultado] = useState<Resultado<T> | null>(null)

  useEffect(() => {
    if (buscar === null) return
    let cancelado = false
    buscar().then(
      (dados) => {
        if (!cancelado) setResultado({ chave, dados, erro: null })
      },
      (erro: unknown) => {
        if (!cancelado) setResultado({ chave, dados: null, erro: erro instanceof Error ? erro : new Error(String(erro)) })
      },
    )
    return () => {
      cancelado = true
    }
    // `buscar` é recriado a cada render; a busca só deve refazer quando `chave` mudar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  // Enquanto o novo resultado não chega, "carregando" fica true, mas os dados anteriores
  // continuam na tela: assim os números animam do valor antigo até o novo ao trocar de ano.
  const atual = resultado?.chave === chave ? resultado : null
  const dadosAnteriores = resultado?.erro ? null : (resultado?.dados ?? null)
  return {
    dados: atual ? atual.dados : dadosAnteriores,
    erro: atual?.erro ?? null,
    carregando: buscar !== null && atual === null,
  }
}
