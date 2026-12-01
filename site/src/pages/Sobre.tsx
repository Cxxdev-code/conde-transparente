import Revelar from '../components/Revelar.tsx'

const FONTES = [
  {
    sigla: 'RREO · Anexo 1',
    titulo: 'Receitas',
    texto: 'Balanço Orçamentário: quanto a prefeitura arrecadou no ano e de onde veio cada parte.',
  },
  {
    sigla: 'RREO · Anexo 2',
    titulo: 'Despesas por área',
    texto: 'Despesas por função e subfunção: quanto foi gasto em educação, saúde, administração e outras áreas.',
  },
  {
    sigla: 'RGF · Anexo 1',
    titulo: 'Gasto com pessoal',
    texto: 'Demonstrativo da Despesa com Pessoal: o percentual da receita usado com salários, comparado aos limites da LRF.',
  },
]

export default function Sobre() {
  return (
    <>
      <header className="cabeca-pagina">
        <h1>Sobre os <span className="marca-texto">dados</span></h1>
        <p className="cabeca-pagina__lead">
          Todas as informações deste site vêm do SICONFI, o sistema do Tesouro Nacional que reúne as
          declarações fiscais dos municípios. Quem declara os números é a própria Prefeitura de Conde-BA.
        </p>
      </header>

      <ul className="fontes">
        {FONTES.map((f, i) => (
          <Revelar como="li" key={f.sigla} atraso={i * 140}>
            <article className="fonte-card">
              <span className="fonte-card__sigla">{f.sigla}</span>
              <h2>{f.titulo}</h2>
              <p>{f.texto}</p>
            </article>
          </Revelar>
        ))}
      </ul>

      <Revelar className="texto">
        <p>
          <strong>RREO</strong> é o Relatório Resumido da Execução Orçamentária, publicado a cada dois meses (bimestre).{' '}
          <strong>RGF</strong> é o Relatório de Gestão Fiscal, publicado a cada quatro meses (quadrimestre).
        </p>
        <p>
          Os valores são mostrados exatamente como foram declarados pelo município, sem ajustes. Quando o ano ainda
          não terminou, o site avisa até qual bimestre os dados vão.
        </p>
      </Revelar>
    </>
  )
}
