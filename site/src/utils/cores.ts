/** Lê uma variável CSS do tema atual (dia ou noite), para usar nos gráficos do ECharts. */
export const lerCor = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim()

/** As cores dos gráficos, na ordem (--cor-grafico-1 a 6). */
export const coresDoGrafico = () => [1, 2, 3, 4, 5, 6].map((n) => lerCor(`--cor-grafico-${n}`))
