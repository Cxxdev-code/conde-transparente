import type { ReactNode } from 'react'
import { buscarFluxo, buscarReceitas, buscarResumo } from '../api/cliente.ts'
import type { Resumo } from '../api/tipos.ts'
import { Link } from 'react-router-dom'
import { Carregando, Erro } from '../components/Estado.tsx'
import GraficoFluxo from '../components/GraficoFluxo.tsx'
import { IconeBalanca, IconeEntrada, IconeOnda, IconePessoas, IconeSaida } from '../components/Icones.tsx'
import ListaOrigens from '../components/ListaOrigens.tsx'
import NumeroAnimado from '../components/NumeroAnimado.tsx'
import Revelar from '../components/Revelar.tsx'
import SeletorAno from '../components/SeletorAno.tsx'
import { useAnoSelecionado } from '../hooks/useAnoSelecionado.ts'
import { useApi } from '../hooks/useApi.ts'
import { formatarMoeda, formatarMoedaCompacta, formatarPercentual } from '../utils/formatar.ts'

// Limites da LRF para o gasto com pessoal do Executivo municipal (% da Receita Corrente Líquida).
const LIMITE_MAXIMO = 54
const LIMITE_PRUDENCIAL = 51.3
const LIMITE_ALERTA = 48.6
const ESCALA_MEDIDOR = 70 // o medidor vai de 0% a 70%

function corDoPessoal(percentual: number): string {
  if (percentual > LIMITE_MAXIMO) return 'var(--cor-negativo)'
  if (percentual > LIMITE_PRUDENCIAL) return 'var(--cor-sol-laranja)'
  if (percentual > LIMITE_ALERTA) return 'var(--cor-flor-amarela)'
  return 'var(--cor-positivo)'
}

interface CartaoProps {
  titulo: string
  icone: ReactNode
  cor: string
  atraso: number
  children: ReactNode
}

function Cartao({ titulo, icone, cor, atraso, children }: CartaoProps) {
  return (
    <Revelar como="li" atraso={atraso}>
      <article className="cartao" style={{ '--cor-cartao': cor } as React.CSSProperties}>
        <div className="cartao__topo">
          <span className="cartao__icone">{icone}</span>
          <h2 className="cartao__titulo">{titulo}</h2>
        </div>
        {children}
      </article>
    </Revelar>
  )
}

function CartoesDoResumo({ r }: { r: Resumo }) {
  const corPessoal = corDoPessoal(r.pessoalPercentual)
  const preenchido = Math.min(r.pessoalPercentual / ESCALA_MEDIDOR, 1) * 100

  return (
    <ul className="cartoes">
      <Cartao titulo="Recebeu" icone={<IconeEntrada />} cor="var(--cor-mar)" atraso={0}>
        <p className="cartao__valor"><NumeroAnimado valor={r.receita} formatar={formatarMoedaCompacta} /></p>
        <p className="cartao__nota">Receita total do ano</p>
      </Cartao>

      <Cartao titulo="Gastou" icone={<IconeSaida />} cor="var(--cor-sol-laranja)" atraso={120}>
        <p className="cartao__valor"><NumeroAnimado valor={r.despesaLiquidada} formatar={formatarMoedaCompacta} /></p>
        <p className="cartao__nota">Despesa liquidada (serviço entregue)</p>
      </Cartao>

      <Cartao titulo="Saldo" icone={<IconeBalanca />} cor={r.saldo >= 0 ? 'var(--cor-positivo)' : 'var(--cor-negativo)'} atraso={240}>
        <p className={`cartao__valor ${r.saldo >= 0 ? 'valor--positivo' : 'valor--negativo'}`}>
          <NumeroAnimado valor={r.saldo} formatar={formatarMoedaCompacta} />
        </p>
        <p className="cartao__nota">{r.saldo >= 0 ? 'Sobrou dinheiro no ano' : 'Gastou mais do que recebeu'}</p>
      </Cartao>

      <Cartao titulo="Gasto com pessoal" icone={<IconePessoas />} cor={corPessoal} atraso={360}>
        <p className="cartao__valor"><NumeroAnimado valor={r.pessoalPercentual} formatar={formatarPercentual} /></p>
        <p className="cartao__nota">{r.pessoalSituacao}</p>
        <div className="medidor" style={{ '--cor-medidor': corPessoal, '--preenchido': `${preenchido}%` } as React.CSSProperties}
          role="img" aria-label={`${formatarPercentual(r.pessoalPercentual)} da receita corrente líquida; o limite máximo da LRF é ${LIMITE_MAXIMO}%`}>
          <div className="medidor__barra" />
          <span className="medidor__limite" style={{ left: `${(LIMITE_MAXIMO / ESCALA_MEDIDOR) * 100}%` }} />
        </div>
        <div className="medidor__legenda" aria-hidden="true">
          <span>0%</span>
          <span>limite da LRF: {LIMITE_MAXIMO}%</span>
        </div>
      </Cartao>
    </ul>
  )
}

export default function Inicio() {
  const { anos, ano, definirAno } = useAnoSelecionado()
  const resumo = useApi(ano ? () => buscarResumo(ano) : null, [ano])
  const receitas = useApi(ano ? () => buscarReceitas(ano) : null, [ano])
  const fluxo = useApi(ano ? () => buscarFluxo(ano) : null, [ano])

  if (anos.erro) return <Erro erro={anos.erro} />
  if (anos.carregando || !anos.dados) return <Carregando />

  const r = resumo.dados

  return (
    <>
      <header className="cabeca-pagina">
        <h1>Para onde vai o <span className="marca-texto">dinheiro</span> de Conde</h1>
        <p className="cabeca-pagina__lead">
          As contas da Prefeitura de Conde-BA em linguagem simples: quanto entrou, quanto saiu e de onde veio cada real.
        </p>
      </header>

      <SeletorAno anos={anos.dados} ano={ano} aoMudar={definirAno} />

      {resumo.erro && <Erro erro={resumo.erro} />}
      {resumo.carregando && !r && <Carregando />}
      {r && (
        <>
          {!r.anoCompleto && (
            <p className="aviso">☀️ Ano em andamento: dados de {r.ano} até o {r.bimestre}º bimestre.</p>
          )}
          <CartoesDoResumo r={r} />
        </>
      )}

      <section className="secao" aria-labelledby="titulo-origens">
        <Revelar>
          <h2 id="titulo-origens" className="secao__titulo">
            <span className="cartao__icone" style={{ '--cor-cartao': 'var(--cor-mar)' } as React.CSSProperties}><IconeOnda /></span>
            De onde vem o dinheiro
          </h2>
        </Revelar>
        {receitas.erro && <Erro erro={receitas.erro} />}
        {receitas.carregando && !receitas.dados && <Carregando />}
        {receitas.dados && (
          <Revelar className="painel">
            <ListaOrigens origens={receitas.dados.origens} />
          </Revelar>
        )}
      </section>

      <section className="secao" aria-labelledby="titulo-fluxo">
        <Revelar>
          <h2 id="titulo-fluxo" className="secao__titulo">
            <span className="cartao__icone" style={{ '--cor-cartao': 'var(--cor-sol-laranja)' } as React.CSSProperties}><IconeSaida /></span>
            O caminho do dinheiro
          </h2>
        </Revelar>
        <p className="texto-apoio">
          Cada faixa é dinheiro: à esquerda, de onde ele veio; no meio, a prefeitura; à direita, a área onde foi gasto.
          Passe o dedo ou o mouse numa faixa para ver o valor.
        </p>
        {fluxo.erro && <Erro erro={fluxo.erro} />}
        {fluxo.carregando && !fluxo.dados && <Carregando />}
        {fluxo.dados && (
          <>
            <Revelar className="painel">
              <GraficoFluxo fluxo={fluxo.dados} />
            </Revelar>
            {fluxo.dados.saldo !== 0 && (
              <p className="texto-apoio">
                {fluxo.dados.saldo < 0
                  ? <>Em {fluxo.dados.ano}, a prefeitura gastou <strong>{formatarMoeda(-fluxo.dados.saldo)}</strong> a mais do que recebeu no ano. Essa diferença aparece como <strong>“Gasto acima da receita”</strong>.</>
                  : <>Em {fluxo.dados.ano}, sobraram <strong>{formatarMoeda(fluxo.dados.saldo)}</strong>. Essa diferença aparece como <strong>“Sobra do ano”</strong>.</>}
              </p>
            )}
            <p className="links-secao">
              <Link to={`/despesas?ano=${fluxo.dados.ano}`}>Ver todas as áreas de despesa →</Link>
              <Link to={`/receitas?ano=${fluxo.dados.ano}`}>Ver as receitas em detalhe →</Link>
            </p>
          </>
        )}
      </section>

      <Revelar className="secao">
        <Link to="/conde" className="convite">
          <img src="/fotos/centro-igreja.jpg" alt="" />
          <span className="convite__texto">
            <strong>Conheça Conde</strong>
            <span>Fotos, a bandeira, a fé, as tradições e os sabores da cidade</span>
          </span>
          <span className="convite__seta" aria-hidden="true">→</span>
        </Link>
      </Revelar>
    </>
  )
}
