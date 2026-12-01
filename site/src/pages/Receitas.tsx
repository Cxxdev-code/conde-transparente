import { useEffect, useMemo, useState } from 'react'
import type { EChartsOption } from 'echarts'
import { buscarReceitas } from '../api/cliente.ts'
import type { Receitas as DadosReceitas } from '../api/tipos.ts'
import { Carregando, Erro } from '../components/Estado.tsx'
import Grafico from '../components/Grafico.tsx'
import ListaOrigens from '../components/ListaOrigens.tsx'
import NumeroAnimado from '../components/NumeroAnimado.tsx'
import Revelar from '../components/Revelar.tsx'
import SeletorAno from '../components/SeletorAno.tsx'
import { useAnoSelecionado } from '../hooks/useAnoSelecionado.ts'
import { useApi } from '../hooks/useApi.ts'
import { useTema, type Tema } from '../hooks/useTema.ts'
import { formatarMoeda, formatarMoedaCompacta, formatarPercentual } from '../utils/formatar.ts'

const lerCor = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim()

// Celular: os nomes vão para cima de cada barra, para as barras usarem a largura toda.
function opcaoBarras(dados: DadosReceitas, tema: Tema, estreito: boolean): EChartsOption {
  const cores = [1, 2, 3, 4, 5].map((n) => lerCor(`--cor-grafico-${n}`))
  const texto = lerCor('--cor-texto')
  const textoSuave = lerCor('--cor-texto-suave')
  const fonte = lerCor('--fonte-base')

  // A ordem da API (1 a 5) define a cor; o gráfico mostra da maior para a menor.
  const itens = dados.origens
    .map((o, i) => ({ ...o, cor: cores[i % cores.length] }))
    .sort((a, b) => a.valor - b.valor)

  return {
    textStyle: { fontFamily: fonte, color: texto },
    grid: estreito
      ? { left: 4, right: 62, top: 26, bottom: 6, containLabel: true }
      : { left: 8, right: 90, top: 10, bottom: 10, containLabel: true },
    tooltip: {
      trigger: 'item',
      backgroundColor: lerCor('--cor-papel'),
      borderColor: lerCor('--cor-moldura'),
      borderWidth: 2,
      textStyle: { color: texto, fontFamily: fonte },
      formatter: (p) => {
        const item = itens[(p as { dataIndex: number }).dataIndex]
        return `<strong>${item.origem}</strong><br/>${formatarMoeda(item.valor)} · ${formatarPercentual(item.percentual)}`
      },
    },
    xAxis: {
      type: 'value',
      axisLabel: { show: !estreito, color: textoSuave, formatter: (v: number) => formatarMoedaCompacta(v) },
      splitLine: { lineStyle: { type: 'dashed', color: lerCor('--cor-borda') } },
    },
    yAxis: {
      type: 'category',
      data: itens.map((o) => o.origem),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: lerCor('--cor-moldura') } },
      axisLabel: estreito
        ? // dentro do gráfico, alinhado à esquerda e acima da barra
          { inside: true, align: 'left', verticalAlign: 'bottom', padding: [0, 0, 16, 2], color: texto, fontWeight: 700, fontSize: 12, width: Math.max(160, window.innerWidth - 150), overflow: 'truncate' }
        : { width: 190, overflow: 'break', fontWeight: 600, color: texto },
    },
    series: [
      {
        type: 'bar',
        barWidth: estreito ? '34%' : '58%',
        data: itens.map((o) => ({
          value: o.valor,
          itemStyle: { color: o.cor, borderRadius: [0, 12, 12, 0] },
        })),
        // textBorderWidth 0: sem o contorno claro padrão, que de noite parecia texto duplicado
        label: {
          show: true, position: 'right', fontWeight: 800, color: texto, textBorderWidth: 0,
          fontSize: estreito ? 11 : 12, formatter: (p) => formatarMoedaCompacta(Number(p.value)),
        },
        emphasis: { focus: 'self', itemStyle: { shadowBlur: 16, shadowColor: tema === 'noite' ? 'rgba(124,198,232,0.5)' : 'rgba(11,110,143,0.35)' } },
        showBackground: true,
        backgroundStyle: { color: lerCor('--cor-trilho'), borderRadius: [0, 12, 12, 0] },
        // Barras crescem uma depois da outra, com um leve "quique" no final.
        animationDuration: 1400,
        animationEasing: 'elasticOut',
        animationDelay: (i: number) => (itens.length - 1 - i) * 160,
        animationDurationUpdate: 900,
        animationEasingUpdate: 'cubicInOut',
      },
    ],
  }
}

const CONSULTA_ESTREITA = '(max-width: 640px)'

/** true em telas de celular; acompanha quando a pessoa gira o aparelho. */
function useTelaEstreita(): boolean {
  const [estreito, setEstreito] = useState(() => window.matchMedia(CONSULTA_ESTREITA).matches)
  useEffect(() => {
    const media = window.matchMedia(CONSULTA_ESTREITA)
    const aoMudar = () => setEstreito(media.matches)
    media.addEventListener('change', aoMudar)
    return () => media.removeEventListener('change', aoMudar)
  }, [])
  return estreito
}

export default function Receitas() {
  const { anos, ano, definirAno } = useAnoSelecionado()
  const receitas = useApi(ano ? () => buscarReceitas(ano) : null, [ano])
  const tema = useTema() // as cores do gráfico mudam de dia para noite
  const estreito = useTelaEstreita()
  const option = useMemo(
    () => (receitas.dados ? opcaoBarras(receitas.dados, tema, estreito) : null),
    [receitas.dados, tema, estreito],
  )

  if (anos.erro) return <Erro erro={anos.erro} />
  if (anos.carregando || !anos.dados) return <Carregando />

  return (
    <>
      <header className="cabeca-pagina">
        <h1>De onde vem a <span className="marca-texto">receita</span></h1>
        <p className="cabeca-pagina__lead">
          Todo o dinheiro que entrou nos cofres da prefeitura no ano, separado pela origem.
        </p>
      </header>

      <SeletorAno anos={anos.dados} ano={ano} aoMudar={definirAno} />
      {receitas.erro && <Erro erro={receitas.erro} />}
      {receitas.carregando && !receitas.dados && <Carregando />}
      {receitas.dados && option && (
        <>
          <p className="total-destaque">
            Total arrecadado em {receitas.dados.ano}:{' '}
            <strong><NumeroAnimado valor={receitas.dados.total} formatar={formatarMoeda} duracao={1800} /></strong>
          </p>
          <Revelar className="painel">
            <Grafico option={option} descricao={`Gráfico de barras com as origens da receita de ${receitas.dados.ano}`} />
          </Revelar>
          <section className="secao" aria-labelledby="titulo-detalhe">
            <Revelar><h2 id="titulo-detalhe">Detalhe por origem</h2></Revelar>
            <Revelar className="painel"><ListaOrigens origens={receitas.dados.origens} /></Revelar>
          </section>
        </>
      )}
    </>
  )
}
