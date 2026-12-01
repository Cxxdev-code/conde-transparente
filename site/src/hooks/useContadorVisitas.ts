import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/*
 * Contador de visitas com o GoatCounter (grátis, sem cookies, respeita a LGPD).
 * Painel: https://<NOME>.goatcounter.com
 *
 * Como o site troca de página sem recarregar (React Router), o GoatCounter não
 * percebe a troca sozinho. Por isso este hook avisa o contador a cada página nova.
 * Visitas no "npm run dev" (localhost) são ignoradas pelo próprio GoatCounter.
 */

// Nome do painel no GoatCounter (o "NOME" de NOME.goatcounter.com). Vazio = contador desligado.
export const GOATCOUNTER = 'condetransparente'

interface GoatCounter {
  count: (dados: { path: string }) => void
}

declare global {
  interface Window {
    goatcounter?: GoatCounter & { no_onload?: boolean }
  }
}

function carregarScript() {
  if (document.getElementById('goatcounter')) return
  // no_onload: quem conta é o hook (inclusive a primeira página), para não contar duas vezes.
  window.goatcounter = { ...(window.goatcounter ?? {}), no_onload: true } as Window['goatcounter']
  const script = document.createElement('script')
  script.id = 'goatcounter'
  script.async = true
  script.src = 'https://gc.zgo.at/count.js'
  script.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`
  document.head.appendChild(script)
}

export function useContadorVisitas() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (!GOATCOUNTER) return
    carregarScript()

    // Espera o script carregar (na primeira página ele ainda está chegando).
    let tentativas = 0
    const contar = () => {
      if (window.goatcounter?.count) {
        window.goatcounter.count({ path: pathname })
      } else if (tentativas++ < 20) {
        setTimeout(contar, 250)
      }
    }
    contar()
  }, [pathname])
}
