export default function Sobre() {
  return (
    <div className="texto">
      <h1>Sobre os dados</h1>
      <p>
        Todas as informações deste site vêm do SICONFI, sistema do Tesouro Nacional que reúne as
        declarações fiscais dos municípios. Os dados são declarados pela Prefeitura de Conde-BA.
      </p>
      <ul>
        <li>Receitas: RREO — Anexo 1 (Balanço Orçamentário).</li>
        <li>Despesas por área: RREO — Anexo 2 (Despesas por função e subfunção).</li>
        <li>Gastos com pessoal: RGF — Anexo 1 (Demonstrativo da Despesa com Pessoal).</li>
      </ul>
      <p>
        RREO é o Relatório Resumido da Execução Orçamentária (bimestral) e RGF é o Relatório de
        Gestão Fiscal (quadrimestral). Os valores são os declarados pelo município, sem ajustes.
      </p>
    </div>
  )
}
