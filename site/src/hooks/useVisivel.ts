import { useEffect, useState, type RefObject } from 'react'

/** Fica true quando o elemento aparece na tela (e continua true depois). */
export function useVisivel(ref: RefObject<Element | null>, margem = '0px 0px -10% 0px'): boolean {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const elemento = ref.current
    if (!elemento || visivel) return

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisivel(true)
          observador.disconnect()
        }
      },
      { rootMargin: margem },
    )
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [ref, margem, visivel])

  return visivel
}
