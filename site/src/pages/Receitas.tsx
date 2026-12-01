import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { buscarReceitas } from '../api/cliente.ts'
import type { Receitas as DadosReceitas } from '../api/tipos.ts'
import { Carregando, Erro } from '../components/Estado.tsx'
import Grafico from '../components/Grafico.tsx'
import ListaOrigens from '../components/ListaOrigens.tsx'
import SeletorAno from '../components/SeletorAno.tsx'
import { useAnoSelecionado } from '../hooks/useAnoSelecionado.ts'
import { useApi } from '../hooks/useApi.ts'
import { formatarMoeda, formatarMoedaCompacta } from '../utils/formatar.ts'

function opcaoBarras(dados: DadosReceitas): EChartsOption {
  const origens = [...dados.origens].sort((a, b) => a.valor - b.valor)
  const cor = getComputedStyle(document.documentElement).getPropertyValue('--cor-grafico-1').trim()
  return {
    color: [cor],
    grid: { left: 8, right: 24, top: 8, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => formatarMoeda(Number(v)) },
    xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatarMoedaCompacta(v) } },
    yAxis: { type: 'category', data: origens.map((o) => o.origem) },
    series: [{ type: 'bar', data: origens.map((o) => o.valor) }],
  }
}

export default function Receitas() {
  const { anos, ano, definirAno } = useAnoSelecionado()
  const receitas = useApi(ano ? () => buscarReceitas(ano) : null, [ano])
  const option = useMemo(() => (receitas.dados ? opcaoBarras(receitas.dados) : null), [receitas.dados])

  if (anos.erro) return <Erro erro={anos.erro} />
  if (anos.carregando || !anos.dados) return <Carregando />

  return (
    <>
      <h1>Receitas</h1>
      <SeletorAno anos={anos.dados} ano={ano} aoMudar={definirAno} />
      {receitas.erro && <Erro erro={receitas.erro} />}
      {receitas.carregando && <Carregando />}
      {receitas.dados && option && (
        <>
          <p>Total arrecadado em {receitas.dados.ano}: <strong>{formatarMoeda(receitas.dados.total)}</strong></p>
          <div className="painel">
            <Grafico option={option} descricao={`Gráfico de barras com as origens da receita de ${receitas.dados.ano}`} />
          </div>
          <section className="secao" aria-labelledby="titulo-detalhe">
            <h2 id="titulo-detalhe">Detalhe por origem</h2>
            <div className="painel"><ListaOrigens origens={receitas.dados.origens} /></div>
          </section>
        </>
      )}
    </>
  )
}
