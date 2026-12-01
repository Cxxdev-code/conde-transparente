import { ErroApi } from '../api/cliente.ts'

export function Carregando() {
  return (
    <p className="estado" role="status">
      <span className="carregando__coco" aria-hidden="true">🥥</span>
      Carregando…
    </p>
  )
}

export function Erro({ erro }: { erro: Error }) {
  const detalhe = erro instanceof ErroApi ? `${erro.erro} (${erro.status})` : null
  return (
    <div className="estado estado--erro" role="alert">
      <strong>Não foi possível carregar os dados.</strong>
      <p>{erro.message}</p>
      {detalhe && <small>{detalhe}</small>}
    </div>
  )
}
