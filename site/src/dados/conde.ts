/*
 * Informações sobre o município mostradas na página "Conheça Conde".
 * Só entra aqui o que tem fonte. Os números vêm da API do IBGE
 * (servicodados.ibge.gov.br), consultada em 01/12/2026, sempre no dado mais recente publicado.
 */

export const MUNICIPIO = {
  nome: 'Conde',
  uf: 'Bahia',
  codigoIbge: 2908606,
  populacaoCenso2022: 23654, // Censo 2022 (agregado 4714)
  populacaoEstimada2026: 24484, // Estimativa da população residente 2026 (agregado 6579)
  areaKm2: 931.106, // Censo 2022 (agregado 4714)
  densidade: 25.4, // habitantes por km², Censo 2022 (agregado 4714)
  pibMilReais2023: 365282, // PIB dos Municípios 2023, a preços correntes (agregado 5938)
  mesorregiao: 'Nordeste Baiano',
  regiaoImediata: 'Alagoinhas',
}

/*
 * Religião — IBGE, Censo 2022 (agregado 10202): moradores com 10 anos ou mais
 * em domicílios particulares permanentes ocupados. Percentuais oficiais.
 * "pessoas" é quantas, de cada 100, para o desenho da praça (soma 100).
 */
export interface Religiao {
  nome: string
  percentual: number
  pessoas: number
  cor: string
}

export const RELIGIOES: Religiao[] = [
  { nome: 'Católicos', percentual: 58.58, pessoas: 59, cor: 'var(--cor-grafico-1)' },
  { nome: 'Evangélicos', percentual: 19.85, pessoas: 20, cor: 'var(--cor-grafico-2)' },
  { nome: 'Sem religião', percentual: 16.42, pessoas: 16, cor: 'var(--cor-tronco-claro)' },
  { nome: 'Outras religiosidades', percentual: 2.81, pessoas: 3, cor: 'var(--cor-grafico-5)' },
  { nome: 'Espíritas', percentual: 1.2, pessoas: 1, cor: 'var(--cor-grafico-3)' },
  { nome: 'Umbanda e Candomblé', percentual: 1.03, pessoas: 1, cor: 'var(--cor-grafico-4)' },
]

export interface Tradicao {
  icone: string
  titulo: string
  quando?: string
  texto: string
  fonte: { nome: string; url: string }
}

// Textos com base no material enviado pelo dono do projeto, com as fontes que ele indicou.
export const TRADICOES: Tradicao[] = [
  {
    icone: '⛪',
    titulo: 'Senhor do Bonfim, o padroeiro',
    quando: 'Janeiro',
    texto: 'A vida religiosa católica gira em torno da Paróquia Nosso Senhor do Bonfim. A festa do padroeiro tem missas, procissões e batizados.',
    fonte: { nome: 'Diocese de Alagoinhas', url: 'https://diocesedealagoinhas.com/paroquias/nosso-senhor-do-bonfim-conde/' },
  },
  {
    icone: '🏺',
    titulo: 'Lavagem das escadarias',
    quando: 'Quinta-feira antes da festa',
    texto: 'Baianas vestidas a caráter lavam as escadarias da igreja, com cortejo e música: o sincretismo das tradições afro-baianas.',
    fonte: { nome: 'Conde Bahia (blog)', url: 'https://condebahia.wordpress.com/2015/05/30/tradicao-religiosa/' },
  },
  {
    icone: '⛰️',
    titulo: 'Nossa Senhora do Monte',
    texto: 'No alto da Vila do Conde, a igreja é ponto de devoção e peregrinação que remonta às origens coloniais da cidade.',
    fonte: { nome: 'Conde Bahia (blog)', url: 'https://condebahia.wordpress.com/tag/igreja-nossa-senhora-do-monte/' },
  },
  {
    icone: '📖',
    titulo: 'Igrejas evangélicas',
    texto: 'Batistas, Assembleias de Deus e igrejas pentecostais formam o segundo maior grupo religioso, com templos na sede e no litoral.',
    fonte: { nome: 'IBGE, Censo 2022', url: 'https://sidra.ibge.gov.br/tabela/10202' },
  },
]

export interface Foto {
  arquivo: string
  titulo: string
  descricao: string
  /** Texto alternativo para quem usa leitor de tela. */
  alt: string
}

// TODO: confirmar com o dono do projeto o nome de cada lugar e o autor de cada foto.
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
  {
    arquivo: '/fotos/orla-tartarugas.jpg',
    titulo: 'Calçadão e área de desova',
    descricao: 'A placa avisa: ali as tartarugas marinhas sobem à areia para desovar. Barracas de palha e coqueiros na orla.',
    alt: 'Calçadão de pedras na praia com postes em forma de peixe, barracas de palha e uma placa sobre a desova de tartarugas marinhas',
  },
  {
    arquivo: '/fotos/festa-noite.jpg',
    titulo: 'Noite de festa',
    descricao: 'Praça lotada em frente ao palco iluminado, com barracas em volta.',
    alt: 'Vista aérea de uma multidão em uma praça à noite, diante de um palco com luzes coloridas',
  },
  {
    // TODO: confirmar o local. Falésias altas assim são típicas do Conde da Paraíba (Conde-PB).
    arquivo: '/fotos/falesia-coqueiros.jpg',
    titulo: 'Coqueiros à beira-mar',
    descricao: 'Do alto, a fileira de coqueiros na areia clara, as pedras na ponta da praia e o mar verde-azulado.',
    alt: 'Vista do alto de uma falésia com vegetação, uma praia de areia clara com coqueiros enfileirados e o mar verde-azulado',
  },
]

export interface Prato {
  arquivo: string
  nome: string
  descricao: string
  alt: string
}

// TODO: confirmar com o dono do projeto o nome exato de cada prato.
export const PRATOS: Prato[] = [
  {
    arquivo: '/fotos/prato-lambreta.jpg',
    nome: 'Lambreta',
    descricao: 'O marisco cozido no próprio caldo, com tempero verde e pimenta: petisco clássico da beira da praia.',
    alt: 'Prato branco com mariscos de concha aberta, cebolinha e pimentão',
  },
  {
    arquivo: '/fotos/prato-moqueca.jpg',
    nome: 'Moqueca de catado',
    descricao: 'Carne de crustáceo desfiada no caldo de dendê e leite de coco, com coentro e pimenta.',
    alt: 'Panela de barro com moqueca alaranjada de carne desfiada, coentro e fatias de pimenta',
  },
  {
    arquivo: '/fotos/aratu.jpg',
    nome: 'Aratu',
    descricao: 'O caranguejinho que sobe nas árvores do mangue. Da pesca no manguezal vem um dos sabores da região.',
    alt: 'Pequeno caranguejo escuro sobre o tronco de uma árvore',
  },
]
