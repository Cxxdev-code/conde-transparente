/*
 * Elementos da noite: lua, estrelas, morcego, coruja, tartarugas e vagalumes.
 * Só aparecem com o tema "noite" (quem decide é o Layout e o CSS).
 */

interface Props {
  animar: boolean
  className?: string
  atraso?: number
}

/** Lua cheia com crateras e um brilho que pulsa. */
export function Lua({ animar, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lua-brilho">
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lua-face" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset="1" stopColor="#e7dcc0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="120" r="110" fill="url(#lua-brilho)">
        {animar && <animate attributeName="r" values="95;115;95" dur="5s" repeatCount="indefinite" />}
      </circle>
      <circle cx="120" cy="120" r="58" fill="url(#lua-face)" />
      <circle cx="100" cy="104" r="11" fill="#d8cba8" opacity="0.7" />
      <circle cx="140" cy="132" r="15" fill="#d8cba8" opacity="0.6" />
      <circle cx="132" cy="96" r="6" fill="#d8cba8" opacity="0.7" />
      <circle cx="104" cy="146" r="7" fill="#d8cba8" opacity="0.5" />
    </svg>
  )
}

/*
 * Campo de estrelas piscando (posições fixas, para não mudar a cada visita).
 * A parte fracionária de múltiplos de números irracionais espalha os pontos
 * de forma uniforme, sem formar colunas ou linhas.
 */
const fracao = (n: number) => n - Math.floor(n)
const ESTRELAS = Array.from({ length: 70 }, (_, i) => ({
  x: fracao(i * 0.6180339887) * 100,
  y: fracao(i * 0.7548776662 + 0.31) * 90,
  tam: 1 + (i % 3) * 0.7,
  atraso: (i % 7) * 0.6,
}))

export function Estrelas({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      {ESTRELAS.map((e, i) => (
        <span
          key={i}
          className="estrela"
          style={{ left: `${e.x}%`, top: `${e.y}%`, width: e.tam * 2, height: e.tam * 2, animationDelay: `${-e.atraso}s` } as React.CSSProperties}
        />
      ))}
      <span className="estrela-cadente" />
    </div>
  )
}

/** Morcego batendo as asas. */
export function Morcego({ animar, className, atraso = 0 }: Props) {
  const cima = 'M20 12Q14 0 2 4Q8 8 6 12Q12 10 14 14Q18 12 20 14Q22 12 26 14Q28 10 34 12Q32 8 38 4Q26 0 20 12Z'
  const baixo = 'M20 12Q14 20 2 18Q8 15 6 13Q12 16 14 14Q18 16 20 16Q22 16 26 14Q28 16 34 13Q32 15 38 18Q26 20 20 12Z'
  return (
    <svg className={className} viewBox="0 0 40 22" aria-hidden="true" focusable="false">
      <path d={cima} fill="#1b1530">
        {animar && <animate attributeName="d" dur="0.3s" begin={`${-atraso}s`} repeatCount="indefinite" values={`${cima};${baixo};${cima}`} />}
      </path>
      <circle cx="20" cy="12" r="3.5" fill="#1b1530" />
      <path d="M18 9L17 6L19 8M22 9L23 6L21 8" fill="#1b1530" />
    </svg>
  )
}

/** Coruja voando, com olhos amarelos acesos. */
export function Coruja({ animar, className, atraso = 0 }: Props) {
  const cima = 'M22 20Q10 0 0 6Q8 14 12 22Z'
  const baixo = 'M22 22Q10 40 0 34Q8 28 12 22Z'
  return (
    <svg className={className} viewBox="0 0 70 44" aria-hidden="true" focusable="false">
      <path d={cima} fill="#7a5c3e" transform="translate(48 0) scale(-1 1) translate(-22 0)">
        {animar && <animate attributeName="d" dur="0.7s" begin={`${-atraso}s`} repeatCount="indefinite" values={`${cima};${baixo};${cima}`} />}
      </path>
      <ellipse cx="36" cy="24" rx="15" ry="12" fill="#9c7a52" />
      <ellipse cx="36" cy="28" rx="9" ry="7" fill="#d9c3a0" />
      <circle cx="31" cy="20" r="4.5" fill="#ffd23f" />
      <circle cx="41" cy="20" r="4.5" fill="#ffd23f" />
      <circle cx="31" cy="20" r="2" fill="#1f1f24" />
      <circle cx="41" cy="20" r="2" fill="#1f1f24" />
      <path d="M34 24L36 28L38 24Z" fill="#e8a33d" />
      <path d="M26 13L29 8L31 13M46 13L43 8L41 13" fill="#7a5c3e" />
      <path d={cima} fill="#8a6a46" transform="translate(14 0)">
        {animar && <animate attributeName="d" dur="0.7s" begin={`${-atraso}s`} repeatCount="indefinite" values={`${cima};${baixo};${cima}`} />}
      </path>
    </svg>
  )
}

/** Tartaruga marinha vista de cima, mexendo as nadadeiras. */
export function Tartaruga({ animar, className, atraso = 0 }: Props) {
  return (
    <svg className={className} viewBox="0 0 60 70" aria-hidden="true" focusable="false">
      {/* Nadadeiras (mexem alternado, como quem "rema" na areia) */}
      {([[-1, 22], [1, 22], [-1, 48], [1, 48]] as const).map(([lado, y], i) => (
        <g key={i}>
          {animar && (
            <animateTransform attributeName="transform" type="rotate" dur="1.2s" begin={`${-(atraso + (i % 2) * 0.6)}s`}
              repeatCount="indefinite" values={`0 ${30 + lado * 12} ${y};${lado * 25} ${30 + lado * 12} ${y};0 ${30 + lado * 12} ${y}`} />
          )}
          <ellipse cx={30 + lado * 20} cy={y + (y < 30 ? -4 : 4)} rx={y < 30 ? 11 : 7} ry="4.5"
            transform={`rotate(${lado * (y < 30 ? -30 : 30)} ${30 + lado * 20} ${y})`} fill="#5f8f5a" />
        </g>
      ))}
      {/* Cabeça */}
      <ellipse cx="30" cy="9" rx="7" ry="8" fill="#6fa868" />
      <circle cx="27" cy="7" r="1.3" fill="#1f1f24" />
      <circle cx="33" cy="7" r="1.3" fill="#1f1f24" />
      {/* Casco */}
      <ellipse cx="30" cy="36" rx="17" ry="21" fill="#7a5a34" />
      <ellipse cx="30" cy="36" rx="13" ry="17" fill="#9c7a46" />
      <path d="M30 20V52M18 30L42 30M18 42L42 42" stroke="#7a5a34" strokeWidth="2" />
    </svg>
  )
}

/** Vagalumes: pontinhos que piscam e flutuam (posições e tempos variados). */
export function Vagalumes({ quantidade, className }: { quantidade: number; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: quantidade }, (_, i) => (
        <span
          key={i}
          className="vagalume"
          style={{
            left: `${(i * 47.3) % 100}%`,
            top: `${(i * 29.7) % 90}%`,
            animationDelay: `${-((i * 0.77) % 6)}s, ${-((i * 0.41) % 3)}s`,
            animationDuration: `${6 + (i % 5)}s, ${2 + (i % 3)}s`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
