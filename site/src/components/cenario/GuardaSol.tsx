/*
 * Guarda-sol listrado com uma pessoa na cadeira de praia.
 * Animações: o guarda-sol balança com o vento e a pessoa bebe água de coco ou acena.
 */

const SUAVE = '0.45 0 0.55 1;0.45 0 0.55 1'
const TOPO: [number, number] = [85, 30]

interface Props {
  animar: boolean
  className?: string
  corListra: string
  corCadeira: string
  pele: string
  roupa: string
  bermuda: string
  acao: 'coco' | 'acenar'
  atraso?: number
}

// Gomos do guarda-sol: fatias saindo do topo até a borda de baixo.
const BORDA = Array.from({ length: 7 }, (_, i) => 12 + i * (146 / 6))
const GOMOS = BORDA.slice(0, -1).map((x, i) => `M${TOPO[0]} ${TOPO[1]}L${x} 64L${BORDA[i + 1]} 64Z`)
const BABADO = Array.from({ length: 12 }, (_, i) => `M${12 + i * 12.17} 62q6.08 9 12.17 0`).join('')

export default function GuardaSol({ animar, className, corListra, corCadeira, pele, roupa, bermuda, acao, atraso = 0 }: Props) {
  const inicio = `${-atraso}s`
  const idClip = `copa-${corListra.replace(/[^a-z0-9]/gi, '')}-${acao}`

  return (
    <svg className={className} viewBox="0 0 170 172" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={idClip}>
          <path d="M12 64Q85 -8 158 64Z" />
        </clipPath>
      </defs>

      {/* Sombra e canga na areia */}
      <ellipse cx="96" cy="166" rx="64" ry="6" fill="#000" opacity="0.12" />
      <path d="M50 160L140 156L150 166L58 170Z" fill={corListra} opacity="0.55" />

      {/* Guarda-sol balançando no vento (gira em torno do pé, na areia) */}
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="rotate" dur="3.8s" begin={inicio} repeatCount="indefinite"
            values="-1.5 90 168;2 90 168;-1.5 90 168" calcMode="spline" keySplines={SUAVE} />
        )}
        <path d={`M${TOPO[0]} ${TOPO[1]}L90 168`} stroke="#e8e2d4" strokeWidth="3.5" strokeLinecap="round" />
        <g clipPath={`url(#${idClip})`}>
          {GOMOS.map((d, i) => (
            <path key={i} d={d} fill={i % 2 === 0 ? corListra : '#ffffff'} />
          ))}
        </g>
        <path d={BABADO} fill={corListra} />
        <circle cx={TOPO[0]} cy={TOPO[1] - 1} r="3.5" fill={corListra} />
      </g>

      {/* Cadeira de praia */}
      <path d="M72 152L62 168M116 152L126 168M86 148L80 168" stroke="#7a5230" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 100L72 100L86 146L72 148Z" fill={corCadeira} />
      <path d="M62 112L76 112M66 124L80 124M69 136L83 136" stroke="#ffffff" strokeWidth="2.5" opacity="0.8" />
      <path d="M72 146H122L120 153H72Z" fill={corCadeira} />

      {/* Pessoa */}
      <path d="M90 142L120 134" stroke={bermuda} strokeWidth="13" strokeLinecap="round" />
      <path d="M120 134L130 160" stroke={pele} strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="134" cy="162" rx="7" ry="3.5" fill={pele} />
      <path d="M88 142L76 112" stroke={roupa} strokeWidth="18" strokeLinecap="round" />
      <circle cx="73" cy="96" r="10" fill={pele} />
      <rect x="70" y="93" width="12" height="4" rx="2" fill="#1f1f24" />
      <ellipse cx="72" cy="88" rx="16" ry="4" fill="#e9c46a" />
      <path d="M62 88Q72 74 82 88Z" fill="#e9c46a" />
      <path d="M63 86Q72 82 81 86" stroke={corListra} strokeWidth="2.5" fill="none" />

      {/* Braço: bebe água de coco ou acena */}
      <g>
        {animar && acao === 'coco' && (
          <animateTransform attributeName="transform" type="rotate" dur="6s" begin={inicio} repeatCount="indefinite"
            values="0 80 116;0 80 116;-48 80 116;-48 80 116;0 80 116" keyTimes="0;0.5;0.62;0.8;1"
            calcMode="spline" keySplines={`0 0 1 1;${SUAVE};0 0 1 1`} />
        )}
        {animar && acao === 'acenar' && (
          <animateTransform attributeName="transform" type="rotate" dur="4s" begin={inicio} repeatCount="indefinite"
            values="0 80 116;0 80 116;-20 80 116;10 80 116;-20 80 116;10 80 116;0 80 116"
            keyTimes="0;0.55;0.65;0.73;0.81;0.89;1" />
        )}
        {acao === 'coco' ? (
          <>
            <path d="M80 116L100 122L108 110" fill="none" stroke={pele} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="110" cy="104" r="8" fill="var(--cor-folha-clara)" />
            <path d="M110 97L104 86" stroke="var(--cor-hibisco)" strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M80 116L98 102L100 80" fill="none" stroke={pele} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="100" cy="77" r="5" fill={pele} />
          </>
        )}
      </g>
    </svg>
  )
}
