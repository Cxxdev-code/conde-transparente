/*
 * Faixa de mar com duas camadas de ondas andando em velocidades diferentes.
 * O desenho tem o dobro da largura e se repete a cada 480px, então o
 * deslocamento de -480 volta ao início sem "pulo".
 */

const LARGURA = 2880
const COMPRIMENTO = 240

// Linha de cima da onda (usada para a espuma) e a mesma linha fechada até o fundo (água).
function onda(base: number, altura: number) {
  let linha = `M0 ${base}`
  for (let x = 0; x < LARGURA; x += COMPRIMENTO) {
    linha += `Q${x + COMPRIMENTO / 4} ${base - altura} ${x + COMPRIMENTO / 2} ${base}`
    linha += `T${x + COMPRIMENTO} ${base}`
  }
  return { linha, agua: `${linha}L${LARGURA} 120L0 120Z` }
}

const ONDA_FUNDO = onda(34, 12)
const ONDA_FRENTE = onda(52, 14)

export default function Ondas({ animar, className }: { animar: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="9s" repeatCount="indefinite" />
        )}
        <path d={ONDA_FUNDO.agua} fill="var(--cor-mar-claro)" />
      </g>
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="translate" values="-480 0;0 0" dur="6s" repeatCount="indefinite" />
        )}
        <path d={ONDA_FRENTE.agua} fill="var(--cor-mar)" />
        <path d={ONDA_FRENTE.linha} fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  )
}
