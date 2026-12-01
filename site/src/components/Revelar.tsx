import { useRef, type ElementType, type ReactNode } from 'react'
import { useVisivel } from '../hooks/useVisivel.ts'

interface Props {
  children: ReactNode
  /** Atraso em milissegundos, para elementos aparecerem um depois do outro. */
  atraso?: number
  como?: ElementType
  className?: string
}

/** Faz o conteúdo surgir (subindo e aparecendo) quando entra na tela. */
export default function Revelar({ children, atraso = 0, como: Tag = 'div', className = '' }: Props) {
  const ref = useRef<HTMLElement>(null)
  const visivel = useVisivel(ref)

  return (
    <Tag
      ref={ref}
      className={`revelar ${visivel ? 'revelar--visivel' : ''} ${className}`.trim()}
      style={{ '--atraso': `${atraso}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  )
}
