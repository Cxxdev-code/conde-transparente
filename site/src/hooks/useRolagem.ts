import { useEffect } from 'react'

/**
 * Publica o quanto a página foi rolada (de 0 no topo a 1 no fim) na variável CSS --rolagem.
 * O CSS usa esse número para trocar a cor do céu e passar o avião, as aves e a chuva.
 * Atualiza no máximo uma vez por quadro (requestAnimationFrame), para não pesar.
 */
export function useRolagem() {
  useEffect(() => {
    const raiz = document.documentElement
    let quadro = 0

    const atualizar = () => {
      quadro = 0
      const maximo = raiz.scrollHeight - window.innerHeight
      const progresso = maximo > 0 ? Math.min(Math.max(window.scrollY / maximo, 0), 1) : 0
      raiz.style.setProperty('--rolagem', progresso.toFixed(4))
    }

    const agendar = () => {
      if (quadro === 0) quadro = requestAnimationFrame(atualizar)
    }

    atualizar()
    window.addEventListener('scroll', agendar, { passive: true })
    window.addEventListener('resize', agendar)
    // O conteúdo chega depois (dados da API), e a altura da página muda: recalcula.
    const observador = new ResizeObserver(agendar)
    observador.observe(document.body)

    return () => {
      window.removeEventListener('scroll', agendar)
      window.removeEventListener('resize', agendar)
      observador.disconnect()
      cancelAnimationFrame(quadro)
    }
  }, [])
}
