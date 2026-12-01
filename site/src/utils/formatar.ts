const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const percentual = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** R$ 137.647.524,65 */
export const formatarMoeda = (valor: number) => moeda.format(valor)

/** R$ 137,6 mi (valores menores que 1 milhão caem para o formato completo) */
export function formatarMoedaCompacta(valor: number): string {
  const abs = Math.abs(valor)
  const sinal = valor < 0 ? '-' : ''
  if (abs >= 1e9) return `${sinal}R$ ${(abs / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} bi`
  if (abs >= 1e6) return `${sinal}R$ ${(abs / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`
  if (abs >= 1e3) return `${sinal}R$ ${(abs / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  return moeda.format(valor)
}

/** Recebe o percentual já em pontos (60.74) e devolve "60,74%" */
export const formatarPercentual = (valor: number) => percentual.format(valor / 100)
