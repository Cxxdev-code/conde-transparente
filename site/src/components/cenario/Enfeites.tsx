import Flor from './Flor.tsx'

/** Cocos, concha e estrela-do-mar na areia (canto direito do rodapé). */
export function EnfeitesDaAreia({ animar, className }: { animar: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 140" aria-hidden="true" focusable="false">
      <ellipse cx="150" cy="128" rx="140" ry="8" fill="#000" opacity="0.08" />

      {/* Coco inteiro */}
      <circle cx="210" cy="96" r="30" fill="var(--cor-coco)" />
      <circle cx="198" cy="84" r="8" fill="var(--cor-coco-claro)" opacity="0.6" />
      <circle cx="222" cy="92" r="3" fill="var(--cor-tronco-escuro)" />
      <circle cx="214" cy="104" r="3" fill="var(--cor-tronco-escuro)" />

      {/* Coco aberto, com canudinho */}
      <g transform="rotate(-12 140 108)">
        <ellipse cx="140" cy="108" rx="30" ry="22" fill="var(--cor-coco)" />
        <ellipse cx="140" cy="100" rx="24" ry="12" fill="#fffdf5" />
        <ellipse cx="140" cy="100" rx="17" ry="7" fill="#e9f7fd" />
        <path d="M148 98L166 58" stroke="var(--cor-hibisco)" strokeWidth="5" strokeLinecap="round" />
        <path d="M166 58L178 54" stroke="var(--cor-hibisco)" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Concha */}
      <g transform="translate(262 112)">
        <path d="M-18 8Q-20 -14 0 -18Q20 -14 18 8Z" fill="#f7c9b4" stroke="#e39b7f" strokeWidth="2" />
        {[-12, -6, 0, 6, 12].map((x) => (
          <path key={x} d={`M0 8L${x} -14`} stroke="#e39b7f" strokeWidth="1.5" />
        ))}
      </g>

      {/* Estrela-do-mar girando bem devagar */}
      <g transform="translate(66 112)">
        <g>
          {animar && (
            <animateTransform attributeName="transform" type="rotate" values="-10;10;-10" dur="7s" repeatCount="indefinite" />
          )}
          <path
            d="M0 -22L6 -7L22 -7L9 3L14 19L0 9L-14 19L-9 3L-22 -7L-6 -7Z"
            fill="var(--cor-sol-laranja)" stroke="#d9661f" strokeWidth="2" strokeLinejoin="round"
          />
          {[[0, -10], [5, -2], [-5, -2], [3, 6], [-3, 6]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.6" fill="#fff3d6" />
          ))}
        </g>
      </g>

      <Flor x={28} y={92} raio={17} cor="var(--cor-hibisco)" animar={animar} />
      <Flor x={286} y={70} raio={14} cor="var(--cor-flor-amarela)" animar={animar} atraso={0.8} />
    </svg>
  )
}

/** Caranguejo que anda de lado (o movimento fica no CSS, classe .caranguejo). */
export function Caranguejo({ animar, className }: { animar: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 50" aria-hidden="true" focusable="false">
      {/* Pernas */}
      {[-1, 1].map((lado) =>
        [0, 1, 2].map((i) => (
          <path key={`${lado}-${i}`} d={`M${40 + lado * 14} ${30 + i * 4}l${lado * 14} ${6 + i * 2}`}
            stroke="var(--cor-caranguejo-escuro)" strokeWidth="3" strokeLinecap="round" />
        )),
      )}
      {/* Garras */}
      {[-1, 1].map((lado) => (
        <g key={lado}>
          {animar && (
            <animateTransform attributeName="transform" type="rotate" dur="0.8s" repeatCount="indefinite"
              values={`0 ${40 + lado * 18} 22;${lado * -12} ${40 + lado * 18} 22;0 ${40 + lado * 18} 22`} />
          )}
          <path d={`M${40 + lado * 14} 24Q${40 + lado * 24} 12 ${40 + lado * 26} 8`} stroke="var(--cor-caranguejo-escuro)"
            strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx={40 + lado * 27} cy="7" r="6" fill="var(--cor-caranguejo)" />
        </g>
      ))}
      <ellipse cx="40" cy="30" rx="17" ry="12" fill="var(--cor-caranguejo)" />
      {/* Olhinhos */}
      <path d="M35 20V14M45 20V14" stroke="var(--cor-caranguejo-escuro)" strokeWidth="2" />
      <circle cx="35" cy="13" r="3" fill="#fff" />
      <circle cx="45" cy="13" r="3" fill="#fff" />
      <circle cx="35" cy="13" r="1.5" fill="#222" />
      <circle cx="45" cy="13" r="1.5" fill="#222" />
    </svg>
  )
}

/** Nuvem fofa (o movimento de deslizar fica no CSS, classe .nuvem). */
export function Nuvem({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 70" aria-hidden="true" focusable="false">
      <path
        d="M20 60Q2 60 6 44Q10 30 28 34Q30 14 52 14Q70 6 84 22Q100 8 116 22Q140 18 140 40Q158 42 154 56Q152 62 140 62Z"
        fill="#ffffff" opacity="0.92"
      />
    </svg>
  )
}

/** Gaivota simples: um "v" curvo que bate as asas. */
export function Gaivota({ animar, className }: { animar: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 16" aria-hidden="true" focusable="false">
      <path d="M2 10Q11 0 20 10Q29 0 38 10" fill="none" stroke="var(--cor-texto)" strokeWidth="2.5" strokeLinecap="round">
        {animar && (
          <animate attributeName="d" dur="0.9s" repeatCount="indefinite"
            values="M2 10Q11 0 20 10Q29 0 38 10;M2 6Q11 12 20 10Q29 12 38 6;M2 10Q11 0 20 10Q29 0 38 10" />
        )}
      </path>
    </svg>
  )
}
