import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { buscarPessoal } from '../api/cliente.ts'
import type { Pessoal as DadosPessoal } from '../api/tipos.ts'
import { Carregando, Erro } from '../components/Estado.tsx'
import Grafico from '../components/Grafico.tsx'
import Revelar from '../components/Revelar.tsx'
import { useApi } from '../hooks/useApi.ts'
import { useTelaEstreita } from '../hooks/useTelaEstreita.ts'
import { useTema } from '../hooks/useTema.ts'
import { lerCor } from '../utils/cores.ts'
import { formatarMoeda, formatarPercentual } from '../utils/formatar.ts'

const rotulo = (p: DadosPessoal, curto: boolean) => (curto ? `${p.quadrimestre}º/${String(p.ano).slice(2)}` : `${p.quadrimestre}º quad. ${p.ano}`)

/** Rótulo do eixo: no computador, quadrimestre em cima e ano embaixo. */
const rotuloEixo = (p: DadosPessoal, curto: boolean) => (curto ? rotulo(p, true) : `${p.quadrimestre}º quad.\n${p.ano}`)

/** Variável CSS da cor da situação, na mesma escala do medidor da página inicial. */
function variavelDaSituacao(p: DadosPessoal): string {
  if (p.percentual > p.limiteMaximo) return '--cor-negativo'
  if (p.percentual > p.limitePrudencial) return '--cor-sol-laranja'
  if (p.percentual > p.limiteAlerta) return '--cor-flor-amarela'
  return '--cor-positivo'
}
const corDaSituacao = (p: DadosPessoal) => `var(${variavelDaSituacao(p)})`

function opcaoLinha(serie: DadosPessoal[], estreito: boolean): EChartsOption {
  const texto = lerCor('--cor-texto')
  const textoSuave = lerCor('--cor-texto-suave')
  const fonte = lerCor('--fonte-base')
  const negativo = lerCor('--cor-negativo')
  const laranja = lerCor('--cor-sol-laranja')
  const amarela = lerCor('--cor-flor-amarela')
  // Os limites vêm do próprio relatório (RGF); são os mesmos em todos os quadrimestres.
  const { limiteAlerta, limitePrudencial, limiteMaximo } = serie[serie.length - 1]
  const maiorValor = Math.max(...serie.map((p) => p.percentual), limiteMaximo)
  const topoEixo = Math.ceil((maiorValor + 3) / 5) * 5

  const linhaLimite = (valor: number, nome: string, cor: string) => ({
    yAxis: valor,
    lineStyle: { color: cor, type: 'dashed' as const, width: 2 },
    // No celular os nomes dos limites ficam na legenda embaixo do gráfico (em cima da linha, atrapalhavam).
    label: { show: !estreito, formatter: `${nome} ${formatarPercentual(valor)}`, color: cor, fontWeight: 700 as const, position: 'insideEndTop' as const, textBorderWidth: 0 },
  })

  return {
    textStyle: { fontFamily: fonte, color: texto },
    grid: { left: 8, right: estreito ? 12 : 24, top: 24, bottom: 8, containLabel: true },
    // Celular: sem balão ao tocar (os valores estão nos cartões abaixo). Computador: balão preso dentro do gráfico.
    tooltip: {
      show: !estreito,
      confine: true,
      trigger: 'axis',
      backgroundColor: lerCor('--cor-papel'),
      borderColor: lerCor('--cor-moldura'),
      borderWidth: 2,
      textStyle: { color: texto, fontFamily: fonte },
      formatter: (params) => {
        const p = serie[(params as { dataIndex: number }[])[0].dataIndex]
        return `<strong>${rotulo(p, false)}</strong><br/>${formatarPercentual(p.percentual)} da receita corrente líquida<br/><small>${p.situacao}</small>`
      },
    },
    xAxis: {
      type: 'category',
      data: serie.map((p) => rotuloEixo(p, estreito)),
      axisLabel: { color: textoSuave, fontWeight: 600, interval: 0, rotate: estreito ? 45 : 0, lineHeight: 15 },
      axisLine: { lineStyle: { color: lerCor('--cor-moldura') } },
    },
    yAxis: {
      type: 'value',
      min: 40,
      max: topoEixo,
      axisLabel: { color: textoSuave, formatter: (v: number) => `${v}%` },
      splitLine: { lineStyle: { type: 'dashed', color: lerCor('--cor-borda') } },
    },
    series: [
      {
        type: 'line',
        data: serie.map((p) => ({ value: p.percentual, itemStyle: { color: lerCor(variavelDaSituacao(p)) } })),
        symbolSize: estreito ? 9 : 12,
        silent: estreito,
        lineStyle: { width: 4, color: lerCor('--cor-primaria') },
        label: { show: !estreito, position: 'top', fontWeight: 800, color: texto, textBorderWidth: 0, formatter: (p) => formatarPercentual(Number(p.value)) },
        markLine: {
          silent: true,
          symbol: 'none',
          data: [
            linhaLimite(limiteMaximo, 'Máximo', negativo),
            linhaLimite(limitePrudencial, 'Prudencial', laranja),
            linhaLimite(limiteAlerta, 'Alerta', amarela),
          ],
        },
        markArea: {
          silent: true,
          itemStyle: { color: negativo, opacity: 0.08 },
          data: [[{ yAxis: limiteMaximo }, { yAxis: topoEixo }]],
        },
        animationDuration: 1800,
        animationEasing: 'cubicOut',
      },
    ],
  }
}

export default function Pessoal() {
  const pessoal = useApi(() => buscarPessoal(), [])
  const tema = useTema()
  const estreito = useTelaEstreita()
  const serie = pessoal.dados
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const option = useMemo(() => (serie && serie.length > 0 ? opcaoLinha(serie, estreito) : null), [serie, estreito, tema])

  const recentes = serie ? [...serie].reverse() : []

  return (
    <>
      <header className="cabeca-pagina">
        <h1>Gasto com <span className="marca-texto">pessoal</span></h1>
        <p className="cabeca-pagina__lead">
          A Lei de Responsabilidade Fiscal (LRF) limita quanto a prefeitura pode gastar com salários, encargos e
          aposentadorias: no máximo <strong>54%</strong> da receita corrente líquida. Antes disso há dois avisos,
          o limite de <strong>alerta</strong> (48,6%) e o <strong>prudencial</strong> (51,3%).
        </p>
      </header>

      {pessoal.erro && <Erro erro={pessoal.erro} />}
      {pessoal.carregando && !serie && <Carregando />}
      {serie && option && (
        <>
          <Revelar className="painel">
            <Grafico option={option} className="grafico--pessoal"
              descricao={`Gráfico de linha do gasto com pessoal por quadrimestre, de ${rotulo(serie[0], false)} a ${rotulo(serie[serie.length - 1], false)}, comparado aos limites da LRF`} />
            {estreito && (
              <ul className="legenda-limites" aria-label="Limites da LRF no gráfico">
                <li style={{ '--cor-limite': 'var(--cor-negativo)' } as React.CSSProperties}>Máximo {formatarPercentual(serie[serie.length - 1].limiteMaximo)}</li>
                <li style={{ '--cor-limite': 'var(--cor-sol-laranja)' } as React.CSSProperties}>Prudencial {formatarPercentual(serie[serie.length - 1].limitePrudencial)}</li>
                <li style={{ '--cor-limite': 'var(--cor-flor-amarela)' } as React.CSSProperties}>Alerta {formatarPercentual(serie[serie.length - 1].limiteAlerta)}</li>
              </ul>
            )}
          </Revelar>

          <section className="secao" aria-labelledby="titulo-quadrimestres">
            <Revelar><h2 id="titulo-quadrimestres">Quadrimestre a quadrimestre</h2></Revelar>
            <p className="texto-apoio">
              O percentual de cada quadrimestre considera os 12 meses anteriores. Do mais recente para o mais antigo:
            </p>
            <ul className="quadrimestres">
              {recentes.map((p, i) => (
                <Revelar como="li" key={`${p.ano}-${p.quadrimestre}`} atraso={Math.min(i, 6) * 80}>
                  <article className="quadrimestre" style={{ '--cor-situacao': corDaSituacao(p) } as React.CSSProperties}>
                    <h3>{rotulo(p, false)}</h3>
                    <p className="quadrimestre__percentual">{formatarPercentual(p.percentual)}</p>
                    <p className="quadrimestre__situacao">{p.situacao}</p>
                    <dl>
                      <dt>Gasto com pessoal</dt><dd>{formatarMoeda(p.despesaPessoal)}</dd>
                      <dt>Receita corrente líquida</dt><dd>{formatarMoeda(p.rclAjustada)}</dd>
                    </dl>
                  </article>
                </Revelar>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  )
}
