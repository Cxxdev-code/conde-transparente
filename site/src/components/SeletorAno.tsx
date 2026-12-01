import { useId } from 'react'

interface Props {
  anos: number[]
  ano: number | undefined
  aoMudar: (ano: number) => void
}

export default function SeletorAno({ anos, ano, aoMudar }: Props) {
  const id = useId()
  return (
    <div className="seletor-ano">
      <label htmlFor={id}>Ano</label>
      <select id={id} value={ano ?? ''} onChange={(e) => aoMudar(Number(e.target.value))}>
        {[...anos].sort((a, b) => b - a).map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
    </div>
  )
}
