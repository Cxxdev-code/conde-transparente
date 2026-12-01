/** Sol com raios girando devagar e um brilho que "respira". */
export default function Sol({ animar, className }: { animar: boolean; className?: string }) {
  const raios = Array.from({ length: 16 }, (_, i) => {
    const longo = i % 2 === 0
    const fim = longo ? 112 : 96
    return { angulo: i * 22.5, fim }
  })

  return (
    <svg className={className} viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sol-brilho">
          <stop offset="0" stopColor="var(--cor-sol)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--cor-sol)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sol-nucleo" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#fff6c2" />
          <stop offset="0.55" stopColor="var(--cor-sol)" />
          <stop offset="1" stopColor="var(--cor-sol-laranja)" />
        </radialGradient>
      </defs>

      {/* Brilho pulsando */}
      <circle cx="120" cy="120" r="118" fill="url(#sol-brilho)">
        {animar && <animate attributeName="r" values="100;120;100" dur="4s" repeatCount="indefinite" />}
      </circle>

      {/* Raios girando */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" from="0 120 120" to="360 120 120"
            dur="60s" repeatCount="indefinite" />
        )}
        {raios.map(({ angulo, fim }) => (
          <path key={angulo} d={`M114 60L120 ${120 - fim}L126 60Z`} transform={`rotate(${angulo} 120 120)`}
            fill="var(--cor-sol)" stroke="var(--cor-sol-laranja)" strokeWidth="2" strokeLinejoin="round" />
        ))}
        {animar && <animate attributeName="opacity" values="1;0.75;1" dur="3s" repeatCount="indefinite" />}
      </g>

      <circle cx="120" cy="120" r="56" fill="url(#sol-nucleo)" stroke="var(--cor-sol-laranja)" strokeWidth="3" />
    </svg>
  )
}
