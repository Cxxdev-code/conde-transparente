import { buscarReceitas, buscarResumo } from '../api/cliente.ts'
import { Carregando, Erro } from '../components/Estado.tsx'
import ListaOrigens from '../components/ListaOrigens.tsx'
import SeletorAno from '../components/SeletorAno.tsx'
import { useAnoSelecionado } from '../hooks/useAnoSelecionado.ts'
import { useApi } from '../hooks/useApi.ts'
import { formatarMoedaCompacta, formatarPercentual } from '../utils/formatar.ts'

export default function Inicio() {
  const { anos, ano, definirAno } = useAnoSelecionado()
  const resumo = useApi(ano ? () => buscarResumo(ano) : null, [ano])
  const receitas = useApi(ano ? () => buscarReceitas(ano) : null, [ano])

  if (anos.erro) return <Erro erro={anos.erro} />
  if (anos.carregando || !anos.dados) return <Carregando />

  const r = resumo.dados

  return (
    <>
      <h1>Para onde vai o dinheiro de Conde</h1>
      <SeletorAno anos={anos.dados} ano={ano} aoMudar={definirAno} />

      {resumo.erro && <Erro erro={resumo.erro} />}
      {resumo.carregando && <Carregando />}
      {r && (
        <>
          {!r.anoCompleto && (
            <p className="estado">Dados parciais de {r.ano}: até o {r.bimestre}º bimestre.</p>
          )}
          <ul className="cartoes">
            <li className="cartao">
              <h2 className="cartao__titulo">Recebeu</h2>
              <p className="cartao__valor">{formatarMoedaCompacta(r.receita)}</p>
              <p className="cartao__nota">Receita total</p>
            </li>
            <li className="cartao">
              <h2 className="cartao__titulo">Gastou</h2>
              <p className="cartao__valor">{formatarMoedaCompacta(r.despesaLiquidada)}</p>
              <p className="cartao__nota">Despesa liquidada</p>
            </li>
            <li className="cartao">
              <h2 className="cartao__titulo">Saldo</h2>
              <p className={`cartao__valor ${r.saldo >= 0 ? 'valor--positivo' : 'valor--negativo'}`}>
                {formatarMoedaCompacta(r.saldo)}
              </p>
              <p className="cartao__nota">{r.saldo >= 0 ? 'Sobrou' : 'Gastou mais do que recebeu'}</p>
            </li>
            <li className="cartao">
              <h2 className="cartao__titulo">Gasto com pessoal</h2>
              <p className="cartao__valor">{formatarPercentual(r.pessoalPercentual)}</p>
              <p className="cartao__nota">{r.pessoalSituacao}</p>
            </li>
          </ul>
        </>
      )}

      <section className="secao" aria-labelledby="titulo-origens">
        <h2 id="titulo-origens">De onde vem o dinheiro</h2>
        {receitas.erro && <Erro erro={receitas.erro} />}
        {receitas.carregando && <Carregando />}
        {receitas.dados && (
          <div className="painel">
            <ListaOrigens origens={receitas.dados.origens} />
          </div>
        )}
        <div className="secao placeholder">Em breve: diagrama Sankey do caminho do dinheiro</div>
      </section>
    </>
  )
}
