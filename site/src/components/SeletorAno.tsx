interface Props {
  anos: number[]
  ano: number | undefined
  aoMudar: (ano: number) => void
}

/** Anos em "pílulas": o ano escolhido fica preenchido (aria-pressed para leitores de tela). */
export default function SeletorAno({ anos, ano, aoMudar }: Props) {
  return (
    <div className="anos" role="group" aria-label="Escolha o ano">
      <span className="anos__rotulo" aria-hidden="true">Ano</span>
      {[...anos].sort((a, b) => b - a).map((a) => (
        <button key={a} type="button" className="ano" aria-pressed={a === ano} onClick={() => aoMudar(a)}>
          {a}
        </button>
      ))}
    </div>
  )
}
