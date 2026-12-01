/*
 * Boi deitado na areia (com o cupim do gado do Nordeste) e colar de flores.
 * Animações: rabo abanando, cabeça acenando, orelha mexendo e piscada.
 */

const SUAVE = '0.45 0 0.55 1;0.45 0 0.55 1'
const CORES_COLAR = ['var(--cor-hibisco)', 'var(--cor-flor-amarela)', 'var(--cor-flor-roxa)', 'var(--cor-sol-laranja)', 'var(--cor-mar-claro)']

export default function Boi({ animar, className }: { animar: boolean; className?: string }) {
  const contas = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    const x = 150 + t * 62
    const y = 124 + Math.sin(t * Math.PI) * 10
    return { x, y, cor: CORES_COLAR[i % CORES_COLAR.length] }
  })

  return (
    <svg className={className} viewBox="0 0 240 190" aria-hidden="true" focusable="false">
      {/* Sombra no chão */}
      <ellipse cx="120" cy="176" rx="100" ry="9" fill="#000" opacity="0.12" />

      {/* Rabo */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="2.2s" repeatCount="indefinite"
            values="-12 42 120;16 42 120;-12 42 120" calcMode="spline" keySplines={SUAVE} />
        )}
        <path d="M42 120Q20 128 22 156" fill="none" stroke="var(--cor-boi-escuro)" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="22" cy="160" rx="7" ry="10" fill="var(--cor-boi-escuro)" />
      </g>

      {/* Corpo */}
      <ellipse cx="105" cy="130" rx="72" ry="42" fill="var(--cor-boi)" />
      <ellipse cx="112" cy="148" rx="52" ry="20" fill="var(--cor-boi-claro)" />
      <ellipse cx="62" cy="142" rx="26" ry="22" fill="var(--cor-boi-escuro)" opacity="0.35" />
      {/* Cupim */}
      <ellipse cx="140" cy="94" rx="26" ry="20" fill="var(--cor-boi-escuro)" />

      {/* Patas dobradas */}
      <rect x="146" y="150" width="24" height="26" rx="11" fill="var(--cor-boi)" />
      <rect x="174" y="152" width="24" height="24" rx="11" fill="var(--cor-boi)" />
      <rect x="148" y="168" width="20" height="9" rx="4" fill="var(--cor-casco)" />
      <rect x="176" y="168" width="20" height="9" rx="4" fill="var(--cor-casco)" />

      {/* Cabeça */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="4.5s" repeatCount="indefinite"
            values="-3 168 104;4 168 104;-3 168 104" calcMode="spline" keySplines={SUAVE} />
        )}
        {/* Chifres */}
        <path d="M168 66Q146 46 160 28" fill="none" stroke="var(--cor-chifre)" strokeWidth="9" strokeLinecap="round" />
        <path d="M204 66Q226 46 212 28" fill="none" stroke="var(--cor-chifre)" strokeWidth="9" strokeLinecap="round" />

        {/* Orelhas */}
        <g transform="rotate(-25 156 76)">
          <ellipse cx="148" cy="78" rx="15" ry="7" fill="var(--cor-boi)" />
          <ellipse cx="150" cy="78" rx="9" ry="3.5" fill="var(--cor-focinho)" />
        </g>
        <g>
          {animar && (
            <animateTransform attributeName="transform" type="rotate" dur="5s" repeatCount="indefinite"
              values="25 214 76;25 214 76;40 214 76;25 214 76" keyTimes="0;0.8;0.88;1" />
          )}
          <ellipse cx="224" cy="78" rx="15" ry="7" fill="var(--cor-boi)" />
          <ellipse cx="222" cy="78" rx="9" ry="3.5" fill="var(--cor-focinho)" />
        </g>

        <ellipse cx="186" cy="86" rx="31" ry="28" fill="var(--cor-boi)" />
        <ellipse cx="186" cy="62" rx="12" ry="7" fill="var(--cor-boi-escuro)" />

        {/* Olhos com piscada */}
        {[175, 197].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="82" rx="4.5" ry="5.5" fill="var(--cor-olho)">
              {animar && (
                <animate attributeName="ry" values="5.5;5.5;0.6;5.5" keyTimes="0;0.9;0.95;1" dur="4s" repeatCount="indefinite" />
              )}
            </ellipse>
            <circle cx={x + 1.5} cy="80" r="1.5" fill="#fff" />
          </g>
        ))}
        <circle cx="166" cy="94" r="5" fill="var(--cor-hibisco)" opacity="0.35" />
        <circle cx="206" cy="94" r="5" fill="var(--cor-hibisco)" opacity="0.35" />

        {/* Focinho */}
        <ellipse cx="187" cy="104" rx="22" ry="14" fill="var(--cor-focinho)" />
        <ellipse cx="180" cy="103" rx="3" ry="2.2" fill="var(--cor-narina)" />
        <ellipse cx="194" cy="103" rx="3" ry="2.2" fill="var(--cor-narina)" />
        <path d="M180 111Q187 115 194 111" fill="none" stroke="var(--cor-narina)" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Colar de flores */}
      {contas.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r="6.5" fill={c.cor} />
          <circle cx={c.x} cy={c.y} r="2.2" fill="var(--cor-sol)" />
        </g>
      ))}
    </svg>
  )
}
