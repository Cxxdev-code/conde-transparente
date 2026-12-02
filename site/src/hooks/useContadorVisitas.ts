import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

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
