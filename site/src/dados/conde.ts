/*
 * Informações sobre o município mostradas na seção "Conheça Conde".
 * Só entra aqui o que tem fonte. Os números de população vêm da API do IBGE
 * (servicodados.ibge.gov.br), consultada em 01/12/2026.
 */

export const MUNICIPIO = {
  nome: 'Conde',
  uf: 'Bahia',
  codigoIbge: 2908606,
  populacaoCenso2022: 23654, // IBGE, Censo Demográfico 2022 (agregado 4709)
  populacaoEstimada2025: 24460, // IBGE, estimativa da população residente (agregado 6579)
  mesorregiao: 'Nordeste Baiano', // IBGE, divisão regional
  regiaoImediata: 'Alagoinhas', // IBGE, divisão regional de 2017
}

export interface Foto {
  arquivo: string
  titulo: string
  descricao: string
  /** Texto alternativo para quem usa leitor de tela. */
  alt: string
}

// TODO: confirmar com o dono do projeto o nome de cada lugar e o autor de cada foto,
// para completar os títulos e o crédito antes de publicar o site.
export const FOTOS: Foto[] = [
  {
    arquivo: '/fotos/centro-igreja.jpg',
    titulo: 'A cidade vista de cima',
    descricao: 'Casas de telhado colonial em volta da igreja azul, com a mata e os coqueirais ao fundo.',
    alt: 'Vista aérea de Conde com uma igreja azul no centro, casas de telhado laranja e vegetação ao fundo',
  },
  {
    arquivo: '/fotos/por-do-sol-praia.webp',
    titulo: 'O sol sobre o mar',
    descricao: 'A orla com quiosques de madeira, calçadão e o céu dourado sobre o oceano.',
    alt: 'Sol baixo no horizonte sobre o mar, com quiosques e postes na orla',
  },
  {
    arquivo: '/fotos/rio-barracas.jpg',
    titulo: 'Barracas na beira do rio',
    descricao: 'Guarda-sóis de palha na margem de areia, com um barco azul e o rio de águas calmas.',
    alt: 'Fileira de guarda-sóis de palha na beira de um rio, com um barco azul na água',
  },
]
