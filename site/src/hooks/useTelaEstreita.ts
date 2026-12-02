import { useEffect, useState } from 'react'

const CONSULTA_ESTREITA = '(max-width: 640px)'

/** true em telas de celular; acompanha quando a pessoa gira o aparelho. */
export function useTelaEstreita(): boolean {
  const [estreito, setEstreito] = useState(() => window.matchMedia(CONSULTA_ESTREITA).matches)
  useEffect(() => {
    const media = window.matchMedia(CONSULTA_ESTREITA)
    const aoMudar = () => setEstreito(media.matches)
    media.addEventListener('change', aoMudar)
    return () => media.removeEventListener('change', aoMudar)
  }, [])
  return estreito
}
