import { useSyncExternalStore } from 'react'

export type Tema = 'dia' | 'noite'

/** Tema do site (dia ou noite), compartilhado por todos os componentes. */

const CHAVE = 'conde-tema'
const ouvintes = new Set<() => void>()

function lerTemaSalvo(): Tema {
  try {
    return localStorage.getItem(CHAVE) === 'noite' ? 'noite' : 'dia'
  } catch {
    return 'dia'
  }
}

let temaAtual: Tema = lerTemaSalvo()
document.documentElement.dataset.tema = temaAtual

export function trocarTema() {
  temaAtual = temaAtual === 'dia' ? 'noite' : 'dia'
  document.documentElement.dataset.tema = temaAtual
  try {
    localStorage.setItem(CHAVE, temaAtual)
  } catch {
  }
  ouvintes.forEach((avisar) => avisar())
}

function inscrever(avisar: () => void) {
  ouvintes.add(avisar)
  return () => ouvintes.delete(avisar)
}

export function useTema(): Tema {
  return useSyncExternalStore(inscrever, () => temaAtual)
}
