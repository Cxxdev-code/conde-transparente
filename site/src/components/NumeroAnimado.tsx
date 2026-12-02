import { useEffect, useRef, useState } from 'react'
import { useMovimentoReduzido } from '../hooks/useMovimentoReduzido.ts'
import { useVisivel } from '../hooks/useVisivel.ts'

interface Props {
  valor: number
  formatar: (n: number) => string
  duracao?: number
}

const suavizar = (t: number) => 1 - Math.pow(1 - t, 3)

/** Número que conta até o valor quando aparece na tela. */
export default function NumeroAnimado({ valor, formatar, duracao = 1400 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const visivel = useVisivel(ref)
  const reduzido = useMovimentoReduzido()
  const [mostrado, setMostrado] = useState(0)
  const anterior = useRef(0)

  useEffect(() => {
    if (!visivel) return
    if (reduzido) {
      anterior.current = valor
      return
    }

    const inicio = anterior.current
    const comeco = performance.now()
    let quadro = 0

    const passo = (agora: number) => {
      const t = Math.min((agora - comeco) / duracao, 1)
      const atual = t === 1 ? valor : inicio + (valor - inicio) * suavizar(t)
      setMostrado(atual)
      if (t < 1) {
        quadro = requestAnimationFrame(passo)
      } else {
        anterior.current = valor
      }
    }

    quadro = requestAnimationFrame(passo)
    return () => {
      cancelAnimationFrame(quadro)
      anterior.current = valor
    }
  }, [valor, visivel, reduzido, duracao])

  return (
    <span ref={ref} className="numero-animado">
      <span aria-hidden="true">{formatar(reduzido ? valor : mostrado)}</span>
      <span className="sr-only">{formatar(valor)}</span>
    </span>
  )
}
