import { useEffect, useRef, useState } from 'react'
import { buscarDespesasPorArea, buscarSubareas } from '../api/cliente.ts'
import { Carregando, Erro } from '../components/Estado.tsx'
import ListaBarras from '../components/ListaBarras.tsx'
import NumeroAnimado from '../components/NumeroAnimado.tsx'
import Revelar from '../components/Revelar.tsx'
import SeletorAno from '../components/SeletorAno.tsx'
import { useAnoSelecionado } from '../hooks/useAnoSelecionado.ts'
import { useApi } from '../hooks/useApi.ts'
import { formatarMoeda } from '../utils/formatar.ts'

/** Detalhe de uma área: no que ela gastou (subfunções do RREO Anexo 2). */
function DetalheDaArea({ codFuncao, ano, aoFechar }: { codFuncao: number; ano: number; aoFechar: () => void }) {
  const detalhe = useApi(() => buscarSubareas(codFuncao, ano), [codFuncao, ano])
  const ref = useRef<HTMLElement>(null)

  // No celular o detalhe aparece embaixo da lista inteira: leva a tela até ele.
  useEffect(() => {
    if (window.matchMedia('(max-width: 1000px)').matches) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return (
    <section ref={ref} className="painel detalhe-area" aria-live="polite" aria-labelledby="titulo-detalhe-area">
      <div className="detalhe-area__topo">
        <h2 id="titulo-detalhe-area">
          {detalhe.dados ? <>No que <span className="marca-texto">{detalhe.dados.area}</span> gastou</> : 'Detalhe da área'}
        </h2>
        <button type="button" className="botao-fechar" onClick={aoFechar} aria-label="Fechar o detalhe da área">✕</button>
      </div>
      {detalhe.erro && <Erro erro={detalhe.erro} />}
      {detalhe.carregando && !detalhe.dados && <Carregando />}
      {detalhe.dados && (
        <>
          <p className="total-destaque">
            Total da área em {detalhe.dados.ano}: <strong>{formatarMoeda(detalhe.dados.total)}</strong>
          </p>
          <ListaBarras sufixoPercentual="da área"
            itens={detalhe.dados.subareas.map((s) => ({ chave: s.subarea, nome: s.subarea, valor: s.valor, percentual: s.percentual }))} />
        </>
      )}
    </section>
  )
}

export default function Despesas() {
  const { anos, ano, definirAno } = useAnoSelecionado()
  const despesas = useApi(ano ? () => buscarDespesasPorArea(ano) : null, [ano])
  // Área aberta no detalhe, junto com o ano em que foi escolhida: ao trocar de ano, o detalhe fecha.
  const [aberta, setAberta] = useState<{ codFuncao: number; ano: number } | null>(null)
  const areaAberta = aberta && aberta.ano === ano ? aberta.codFuncao : null

  if (anos.erro) return <Erro erro={anos.erro} />
  if (anos.carregando || !anos.dados) return <Carregando />

  return (
    <>
      <header className="cabeca-pagina">
        <h1>Para onde vai a <span className="marca-texto">despesa</span></h1>
        <p className="cabeca-pagina__lead">
          Quanto a prefeitura gastou em cada área no ano, como educação, saúde e administração.
          Toque numa área para ver no que ela gastou.
        </p>
      </header>

      <SeletorAno anos={anos.dados} ano={ano} aoMudar={definirAno} />
      {despesas.erro && <Erro erro={despesas.erro} />}
      {despesas.carregando && !despesas.dados && <Carregando />}
      {despesas.dados && ano && (
        <>
          <p className="total-destaque">
            Total gasto em {despesas.dados.ano}:{' '}
            <strong><NumeroAnimado valor={despesas.dados.total} formatar={formatarMoeda} duracao={1800} /></strong>
            <small className="total-destaque__nota">Despesa liquidada: o serviço ou a compra já foi entregue.</small>
          </p>

          <div className={`despesas ${areaAberta !== null ? 'despesas--com-detalhe' : ''}`}>
            <Revelar className="painel">
              <ListaBarras
                itens={despesas.dados.areas.map((a) => ({ chave: a.codFuncao, nome: a.area, valor: a.valor, percentual: a.percentual }))}
                escolhido={areaAberta}
                aoEscolher={(item) => setAberta(areaAberta === item.chave ? null : { codFuncao: Number(item.chave), ano })}
                rotuloBotao={(nome) => `Ver no que ${nome} gastou`}
              />
            </Revelar>
            {areaAberta !== null && (
              <DetalheDaArea key={`${areaAberta}-${ano}`} codFuncao={areaAberta} ano={ano} aoFechar={() => setAberta(null)} />
            )}
          </div>
        </>
      )}
    </>
  )
}
