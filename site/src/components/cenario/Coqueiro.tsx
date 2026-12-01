import Flor from './Flor.tsx'

/*
 * Coqueiro desenhado em SVG. Cada folha (fronde) é gerada ao longo de uma curva:
 * uma nervura central com folíolos finos dos dois lados, mais longos no meio.
 * As animações usam <animateTransform> (SMIL), que gira em torno de um ponto exato.
 */

type Ponto = [number, number]

const arred = (n: number) => Math.round(n * 10) / 10

// Ponto e direção numa curva de Bézier quadrática (P0 = origem).
function curva(p1: Ponto, p2: Ponto, t: number): { p: Ponto; tan: Ponto } {
  const u = 1 - t
  const p: Ponto = [2 * u * t * p1[0] + t * t * p2[0], 2 * u * t * p1[1] + t * t * p2[1]]
  const d: Ponto = [2 * u * p1[0] + 2 * t * (p2[0] - p1[0]), 2 * u * p1[1] + 2 * t * (p2[1] - p1[1])]
  const tam = Math.hypot(d[0], d[1]) || 1
  return { p, tan: [d[0] / tam, d[1] / tam] }
}

function gerarFronde(comprimento: number, queda: number) {
  const p1: Ponto = [comprimento * 0.45, -comprimento * 0.22]
  const p2: Ponto = [comprimento, comprimento * queda]
  const largura = comprimento * 0.3
  const total = 17
  let baixo = ''
  let cima = ''

  for (let i = 1; i <= total; i++) {
    const t = i / (total + 1)
    const { p, tan } = curva(p1, p2, t)
    const a = curva(p1, p2, Math.max(t - 0.025, 0)).p
    const b = curva(p1, p2, Math.min(t + 0.03, 1)).p
    const normal: Ponto = [-tan[1], tan[0]]
    const tam = largura * Math.pow(Math.sin(Math.PI * t), 0.6)
    const pontaBaixo: Ponto = [p[0] + normal[0] * tam + tan[0] * tam * 0.55, p[1] + normal[1] * tam + tan[1] * tam * 0.55]
    const pontaCima: Ponto = [
      p[0] - normal[0] * tam * 0.85 + tan[0] * tam * 0.55,
      p[1] - normal[1] * tam * 0.85 + tan[1] * tam * 0.55,
    ]
    baixo += `M${arred(a[0])} ${arred(a[1])}L${arred(pontaBaixo[0])} ${arred(pontaBaixo[1])}L${arred(b[0])} ${arred(b[1])}Z`
    cima += `M${arred(a[0])} ${arred(a[1])}L${arred(pontaCima[0])} ${arred(pontaCima[1])}L${arred(b[0])} ${arred(b[1])}Z`
  }

  const nervura = `M0 0Q${arred(p1[0])} ${arred(p1[1])} ${arred(p2[0])} ${arred(p2[1])}`
  return { baixo, cima, nervura }
}

interface Fronde {
  angulo: number
  comprimento: number
  queda: number
  espelhada?: boolean
}

// Folhas de trás para a frente (as de cima ficam atrás).
const FRONDES: Fronde[] = [
  { angulo: -80, comprimento: 120, queda: 0.15 },
  { angulo: -82, comprimento: 115, queda: 0.15, espelhada: true },
  { angulo: -40, comprimento: 170, queda: 0.25 },
  { angulo: -45, comprimento: 160, queda: 0.25, espelhada: true },
  { angulo: -5, comprimento: 190, queda: 0.45 },
  { angulo: -8, comprimento: 185, queda: 0.45, espelhada: true },
  { angulo: 30, comprimento: 170, queda: 0.65 },
  { angulo: 28, comprimento: 165, queda: 0.7, espelhada: true },
  { angulo: 65, comprimento: 130, queda: 0.6 },
  { angulo: 62, comprimento: 125, queda: 0.6, espelhada: true },
]

const FORMAS = FRONDES.map((f) => ({ ...f, ...gerarFronde(f.comprimento, f.queda) }))

// Tronco: curva da base até a copa, com os anéis típicos do coqueiro.
const BASE: Ponto = [250, 760]
const CONTROLE: Ponto = [305, 450]
const COPA: Ponto = [170, 175]

function aneisDoTronco(): string {
  let d = ''
  for (let t = 0.06; t < 0.97; t += 0.055) {
    const u = 1 - t
    const x = u * u * BASE[0] + 2 * u * t * CONTROLE[0] + t * t * COPA[0]
    const y = u * u * BASE[1] + 2 * u * t * CONTROLE[1] + t * t * COPA[1]
    const dx = 2 * u * (CONTROLE[0] - BASE[0]) + 2 * t * (COPA[0] - CONTROLE[0])
    const dy = 2 * u * (CONTROLE[1] - BASE[1]) + 2 * t * (COPA[1] - CONTROLE[1])
    const tam = Math.hypot(dx, dy)
    const nx = -dy / tam
    const ny = dx / tam
    const meio = 15 - t * 4
    d += `M${arred(x - nx * meio)} ${arred(y - ny * meio)}Q${arred(x + dx / tam * 4)} ${arred(y + dy / tam * 4)} ${arred(x + nx * meio)} ${arred(y + ny * meio)}`
  }
  return d
}

const ANEIS = aneisDoTronco()
const TRONCO = `M${BASE[0]} ${BASE[1]}Q${CONTROLE[0]} ${CONTROLE[1]} ${COPA[0]} ${COPA[1]}`

interface Props {
  animar: boolean
  className?: string
}

export default function Coqueiro({ animar, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 420 760" aria-hidden="true" focusable="false">
      {/* Tronco */}
      <path d={TRONCO} fill="none" stroke="var(--cor-tronco-escuro)" strokeWidth="34" strokeLinecap="round" />
      <path d={TRONCO} fill="none" stroke="var(--cor-tronco)" strokeWidth="26" strokeLinecap="round" />
      <path d={TRONCO} fill="none" stroke="var(--cor-tronco-claro)" strokeWidth="7" strokeLinecap="round" transform="translate(-7 0)" opacity="0.6" />
      <path d={ANEIS} fill="none" stroke="var(--cor-tronco-escuro)" strokeWidth="2.5" opacity="0.55" />

      {/* Copa: balança inteira, devagar */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="6s" repeatCount="indefinite"
            values={`-1.5 ${COPA[0]} ${COPA[1]};2 ${COPA[0]} ${COPA[1]};-1.5 ${COPA[0]} ${COPA[1]}`}
            calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
        )}
        <g transform={`translate(${COPA[0]} ${COPA[1]})`}>
          {FORMAS.map((f, i) => (
            <g key={i}>
              {animar && (
                // Balanço normal com uma rajada de vento mais forte no meio do ciclo.
                <animateTransform attributeName="transform" type="rotate" repeatCount="indefinite"
                  dur={`${7 + (i % 4) * 0.5}s`} begin={`${-(i * 0.23).toFixed(2)}s`}
                  values="-3 0 0;4 0 0;-2 0 0;10 0 0;6 0 0;-3 0 0" keyTimes="0;0.22;0.45;0.62;0.72;1"
                  calcMode="spline"
                  keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.3 0 0.4 1;0.45 0 0.55 1;0.45 0 0.55 1" />
              )}
              <g transform={`${f.espelhada ? 'scale(-1 1) ' : ''}rotate(${f.angulo})`}>
                <path d={f.cima} fill="var(--cor-folha-clara)" />
                <path d={f.baixo} fill="var(--cor-folha)" />
                <path d={f.nervura} fill="none" stroke="var(--cor-folha-escura)" strokeWidth="3" strokeLinecap="round" />
              </g>
            </g>
          ))}

          {/* Cacho de cocos: balança como um pêndulo */}
          <g>
            {animar && (
              <animateTransform attributeName="transform" type="rotate" dur="2.6s" repeatCount="indefinite"
                values="-7 0 0;8 0 0;-7 0 0" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
            )}
            {([[-15, 16], [11, 18], [-2, 33]] as Ponto[]).map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="14" fill="var(--cor-coco)" />
                <circle cx={x - 4} cy={y - 5} r="4" fill="var(--cor-coco-claro)" opacity="0.7" />
              </g>
            ))}
          </g>
        </g>
      </g>

      {/* Flores na base */}
      <Flor x={205} y={725} raio={22} cor="var(--cor-hibisco)" animar={animar} />
      <Flor x={300} y={735} raio={18} cor="var(--cor-flor-amarela)" animar={animar} atraso={1.1} />
      <Flor x={160} y={748} raio={15} cor="var(--cor-flor-roxa)" animar={animar} atraso={0.6} />
    </svg>
  )
}
