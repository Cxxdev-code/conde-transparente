/* Ícones simples dos cartões do resumo (traço, herdam a cor do texto). */

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
}

export const IconeEntrada = () => (
  <svg {...base}><path d="M12 3v11" /><path d="m7 9 5 5 5-5" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
)

export const IconeSaida = () => (
  <svg {...base}><path d="M12 14V3" /><path d="m7 8 5-5 5 5" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
)

export const IconeBalanca = () => (
  <svg {...base}><path d="M12 3v18" /><path d="M7 21h10" /><path d="M4 7h16" /><path d="m4 7-2.5 6a3 3 0 0 0 5 0Z" /><path d="m20 7-2.5 6a3 3 0 0 0 5 0Z" /></svg>
)

export const IconePessoas = () => (
  <svg {...base}><circle cx="9" cy="8" r="3.2" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.6" /><path d="M16 14.2a5 5 0 0 1 5.5 5.8" /></svg>
)

export const IconeOnda = () => (
  <svg {...base}><path d="M2 12c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" /><path d="M2 17c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" /></svg>
)
