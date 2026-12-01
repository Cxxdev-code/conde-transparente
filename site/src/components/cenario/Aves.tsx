/*
 * Aves comuns no litoral norte da Bahia:
 * - Garça-branca: nos manguezais e na beira d'água, voa com o pescoço recolhido.
 * - Tesourão (fragata): plana alto sobre o mar, asas compridas e cauda em tesoura.
 * - Bem-te-vi: o passarinho de barriga amarela que aparece em todo lugar.
 */

interface Props {
  animar: boolean
  className?: string
  /** Desloca o início da animação (segundos), para as aves não baterem asa juntas. */
  atraso?: number
}

const ASA_CIMA = 'M46 25Q50 2 28 3Q38 14 58 25Z'
const ASA_BAIXO = 'M46 27Q50 46 28 47Q38 36 58 27Z'
const ASA_MEIO = 'M46 26Q44 20 26 22Q38 24 58 26Z'

/** Garça-branca voando (vai para a direita), batendo as asas. */
export function GarcaVoando({ animar, className, atraso = 0 }: Props) {
  const inicio = `${-atraso}s`
  return (
    <svg className={className} viewBox="0 0 100 50" aria-hidden="true" focusable="false">
      {/* Asa de trás (mais escura, fora de fase) */}
      <path d={ASA_BAIXO} fill="#d9e3e8" transform="translate(-4 0)">
        {animar && (
          <animate attributeName="d" dur="0.9s" begin={inicio} repeatCount="indefinite"
            values={`${ASA_BAIXO};${ASA_MEIO};${ASA_CIMA};${ASA_MEIO};${ASA_BAIXO}`} />
        )}
      </path>
      {/* Pernas esticadas para trás */}
      <path d="M36 29L12 31M36 30L13 34" stroke="#2b2420" strokeWidth="1.6" strokeLinecap="round" />
      {/* Corpo, pescoço recolhido e cabeça */}
      <ellipse cx="50" cy="27" rx="17" ry="6" fill="#ffffff" />
      <path d="M62 25Q72 18 76 23" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="77" cy="22" r="4" fill="#ffffff" />
      <circle cx="78.5" cy="21" r="0.9" fill="#2b2420" />
      <path d="M80 22.5L95 25" stroke="#f2b705" strokeWidth="2.2" strokeLinecap="round" />
      {/* Asa da frente */}
      <path d={ASA_CIMA} fill="#ffffff" stroke="#e3ecef" strokeWidth="0.8">
        {animar && (
          <animate attributeName="d" dur="0.9s" begin={inicio} repeatCount="indefinite"
            values={`${ASA_CIMA};${ASA_MEIO};${ASA_BAIXO};${ASA_MEIO};${ASA_CIMA}`} />
        )}
      </path>
    </svg>
  )
}

const TESOURAO = 'M8 20Q32 6 50 19L60 22L70 19Q88 6 112 20Q88 13 72 24L60 30L48 24Q32 13 8 20Z'
const TESOURAO_FLEXIONADO = 'M8 16Q32 10 50 20L60 22L70 20Q88 10 112 16Q88 15 72 25L60 30L48 25Q32 15 8 16Z'

/** Tesourão (fragata) planando: quase não bate asa, só flexiona. */
export function Tesourao({ animar, className, atraso = 0 }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 44" aria-hidden="true" focusable="false">
      <path d={TESOURAO} fill="#2b2b33">
        {animar && (
          <animate attributeName="d" dur="3.2s" begin={`${-atraso}s`} repeatCount="indefinite"
            values={`${TESOURAO};${TESOURAO_FLEXIONADO};${TESOURAO}`} calcMode="spline"
            keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
        )}
      </path>
      {/* Cauda em forma de tesoura */}
      <path d="M58 28L52 42M62 28L68 42" stroke="#2b2b33" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="21" r="3.2" fill="#2b2b33" />
      <path d="M60 18L60 12" stroke="#5b5b66" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/** Bem-te-vi pousado: inclina a cabeça e balança a cauda. */
export function BemTeVi({ animar, className, atraso = 0 }: Props) {
  const inicio = `${-atraso}s`
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {/* Cauda */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="2.4s" begin={inicio} repeatCount="indefinite"
            values="0 44 40;0 44 40;-18 44 40;0 44 40" keyTimes="0;0.7;0.8;1" />
        )}
        <path d="M42 38L60 50L56 54L40 44Z" fill="#7a5a3a" />
      </g>
      {/* Patinhas */}
      <path d="M28 52L27 60M34 52L35 60M24 60H38" stroke="#3a2a1d" strokeWidth="1.8" strokeLinecap="round" />
      {/* Corpo: costas marrons, barriga amarela */}
      <ellipse cx="32" cy="40" rx="15" ry="13" fill="#8b6a45" />
      <ellipse cx="27" cy="44" rx="11" ry="10" fill="#ffd400" />
      {/* Cabeça: boné preto, faixa branca e garganta branca */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="3.4s" begin={inicio} repeatCount="indefinite"
            values="0 24 28;0 24 28;-14 24 28;-14 24 28;8 24 28;0 24 28" keyTimes="0;0.35;0.45;0.6;0.75;1" />
        )}
        <circle cx="22" cy="24" r="11" fill="#1f1f24" />
        <path d="M11 22Q22 16 33 21Q22 20 12 25Z" fill="#ffffff" />
        <path d="M13 28Q20 34 30 30Q24 26 13 28Z" fill="#ffffff" />
        <path d="M17 14Q22 11 27 14Q22 15 17 14Z" fill="#ffd400" />
        <circle cx="16.5" cy="24.5" r="1.6" fill="#ffffff" />
        <circle cx="16.5" cy="24.5" r="0.8" fill="#111" />
        <path d="M11 26L2 27.5L11 29Z" fill="#1f1f24" />
      </g>
    </svg>
  )
}

/** Garça-branca em pé na beira d'água: abaixa o pescoço para "pescar". */
export function GarcaEmPe({ animar, className }: Omit<Props, 'atraso'>) {
  return (
    <svg className={className} viewBox="0 0 70 110" aria-hidden="true" focusable="false">
      <ellipse cx="34" cy="106" rx="18" ry="3" fill="#000" opacity="0.12" />
      {/* Pernas compridas */}
      <path d="M30 70L28 104M38 70L40 104M28 104L22 106M40 104L46 106" stroke="#2b2420" strokeWidth="2" strokeLinecap="round" />
      {/* Corpo */}
      <path d="M18 58Q24 46 42 50Q54 54 52 66Q46 76 30 72Q20 70 18 58Z" fill="#ffffff" stroke="#e3ecef" strokeWidth="1" />
      <path d="M50 64Q58 74 54 80Q50 72 44 70Z" fill="#f1f5f7" />
      {/* Pescoço e cabeça (movem juntos) */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="6s" repeatCount="indefinite"
            values="0 26 52;0 26 52;-38 26 52;-38 26 52;0 26 52" keyTimes="0;0.55;0.65;0.78;1"
            calcMode="spline" keySplines="0 0 1 1;0.45 0 0.55 1;0 0 1 1;0.45 0 0.55 1" />
        )}
        <path d="M26 52Q14 40 24 30Q32 22 24 12" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        <circle cx="24" cy="11" r="5" fill="#ffffff" />
        <circle cx="22" cy="10" r="1" fill="#2b2420" />
        <path d="M20 11.5L4 14" stroke="#f2b705" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}
