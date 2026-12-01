import { useEffect, useState } from 'react'

const CONSULTA = '(prefers-reduced-motion: reduce)'

/**
 * true quando a pessoa pediu ao sistema para "reduzir movimento"
 * (ex.: quem tem labirintite). Nesse caso o site mostra tudo parado.
 */
export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(() => window.matchMedia(CONSULTA).matches)

  useEffect(() => {
    const media = window.matchMedia(CONSULTA)
    const aoMudar = () => setReduzido(media.matches)
    media.addEventListener('change', aoMudar)
    return () => media.removeEventListener('change', aoMudar)
  }, [])

  return reduzido
}
