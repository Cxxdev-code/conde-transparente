/*
 * Barcos ao fundo, no mar: veleiro, jangada (vela triangular, típica do Nordeste)
 * e canoa com remador. Todos balançam nas ondas; o deslocamento lento fica no CSS.
 */
import type { ReactNode } from 'react'

const SUAVE = '0.45 0 0.55 1;0.45 0 0.55 1'

interface Props {
  animar: boolean
  className?: string
  atraso?: number
}

/** Balanço de barco: inclina para os lados e sobe/desce com a onda. */
function Balanco({ animar, cx, cy, atraso, children }: { animar: boolean; cx: number; cy: number; atraso: number; children: ReactNode }) {
  return (
    <g>
      {animar && (
        <animateTransform attributeName="transform" type="translate" dur="2.6s" begin={`${-atraso}s`}
          repeatCount="indefinite" values="0 0;0 2.5;0 0" calcMode="spline" keySplines={SUAVE} />
      )}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="3.4s" begin={`${-atraso}s`}
            repeatCount="indefinite" values={`-3 ${cx} ${cy};3 ${cx} ${cy};-3 ${cx} ${cy}`} calcMode="spline" keySplines={SUAVE} />
        )}
        {children}
      </g>
    </g>
  )
}

export function Veleiro({ animar, className, atraso = 0 }: Props) {
  return (
    <svg className={className} viewBox="0 0 100 92" aria-hidden="true" focusable="false">
      <Balanco animar={animar} cx={50} cy={80} atraso={atraso}>
        {/* Bandeirinha tremulando */}
        <path d="M50 8L62 10L50 13Z" fill="var(--cor-hibisco)">
          {animar && (
            <animate attributeName="d" dur="0.7s" repeatCount="indefinite"
              values="M50 8L62 10L50 13Z;M50 8Q56 12 62 9L50 13Z;M50 8L62 10L50 13Z" />
          )}
        </path>
        <path d="M50 8V72" stroke="#6b4a2b" strokeWidth="2.5" />
        {/* Velas */}
        <path d="M52 14Q76 40 86 68H52Z" fill="#ffffff" stroke="#d5dde2" strokeWidth="1" />
        <path d="M48 20Q30 44 18 68H48Z" fill="#ffffff" stroke="#d5dde2" strokeWidth="1" />
        <path d="M48 44Q38 56 31 68H48Z" fill="var(--cor-mar-claro)" opacity="0.55" />
        {/* Casco */}
        <path d="M8 72H92L80 86H22Z" fill="#ffffff" stroke="#c9d3d8" strokeWidth="1" />
        <path d="M12 76H88" stroke="var(--cor-primaria)" strokeWidth="3" />
      </Balanco>
    </svg>
  )
}

export function Jangada({ animar, className, atraso = 0 }: Props) {
  return (
    <svg className={className} viewBox="0 0 100 92" aria-hidden="true" focusable="false">
      <Balanco animar={animar} cx={50} cy={80} atraso={atraso}>
        {/* Vela grande triangular, levemente inflada pelo vento */}
        <path d="M44 6Q74 36 82 74H44Z" fill="#fff8e8" stroke="#e2d3b0" strokeWidth="1">
          {animar && (
            <animate attributeName="d" dur="2.8s" begin={`${-atraso}s`} repeatCount="indefinite"
              values="M44 6Q74 36 82 74H44Z;M44 6Q80 34 82 74H44Z;M44 6Q74 36 82 74H44Z" />
          )}
        </path>
        <path d="M44 40Q66 52 72 62H44Z" fill="var(--cor-sol-laranja)" opacity="0.7" />
        <path d="M43 4V76" stroke="#6b4a2b" strokeWidth="2.5" />
        {/* Pescador sentado com chapéu de palha */}
        <circle cx="26" cy="64" r="4" fill="#8d5524" />
        <path d="M19 62Q26 55 33 62Z" fill="#e9c46a" />
        <path d="M26 68V76" stroke="#2a7fa8" strokeWidth="6" strokeLinecap="round" />
        {/* Toras da jangada */}
        <rect x="8" y="76" width="84" height="8" rx="4" fill="#a8743f" />
        <path d="M22 77V83M36 77V83M50 77V83M64 77V83M78 77V83" stroke="#74491f" strokeWidth="1.4" />
      </Balanco>
    </svg>
  )
}

export function Canoa({ animar, className, atraso = 0 }: Props) {
  return (
    <svg className={className} viewBox="0 0 110 56" aria-hidden="true" focusable="false">
      <Balanco animar={animar} cx={55} cy={42} atraso={atraso}>
        {/* Remador */}
        <circle cx="54" cy="14" r="5" fill="#c68642" />
        <path d="M47 12Q54 4 61 12Z" fill="var(--cor-hibisco)" />
        <path d="M54 20V34" stroke="#f4a259" strokeWidth="9" strokeLinecap="round" />
        {/* Remo: vai e volta */}
        <g>
          {animar && (
            <animateTransform attributeName="transform" type="rotate" dur="1.8s" begin={`${-atraso}s`}
              repeatCount="indefinite" values="-28 56 24;22 56 24;-28 56 24" calcMode="spline" keySplines={SUAVE} />
          )}
          <path d="M56 24L72 48" stroke="#6b4a2b" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="73" cy="50" rx="3" ry="6" fill="#6b4a2b" transform="rotate(-35 73 50)" />
          <path d="M54 24L58 26" stroke="#c68642" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* Casco */}
        <path d="M4 34Q55 52 106 34L98 31Q55 42 12 31Z" fill="#8c5427" />
        <path d="M12 31Q55 42 98 31" fill="none" stroke="#b9763b" strokeWidth="2" />
      </Balanco>
    </svg>
  )
}
