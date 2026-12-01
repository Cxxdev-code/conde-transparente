interface Props {
  x: number
  y: number
  raio: number
  cor: string
  animar: boolean
  atraso?: number
}

/** Flor de hibisco: 5 pétalas em volta de um miolo amarelo. Usada dentro de outros SVGs. */
export default function Flor({ x, y, raio, cor, animar, atraso = 0 }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="5s" begin={`${-atraso}s`}
            repeatCount="indefinite" values="-8 0 0;8 0 0;-8 0 0" />
        )}
        {[0, 72, 144, 216, 288].map((angulo) => (
          <ellipse key={angulo} cx="0" cy={-raio * 0.62} rx={raio * 0.5} ry={raio * 0.68}
            fill={cor} transform={`rotate(${angulo})`} />
        ))}
        <circle r={raio * 0.28} fill="var(--cor-sol)" />
        <circle r={raio * 0.12} fill="var(--cor-sol-laranja)" />
      </g>
    </g>
  )
}
