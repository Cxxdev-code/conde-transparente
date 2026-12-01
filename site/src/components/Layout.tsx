import { NavLink, Outlet, useSearchParams } from 'react-router-dom'

export const FONTE = 'Fonte: Tesouro Nacional — SICONFI (RREO e RGF), dados declarados pela Prefeitura de Conde-BA'

export default function Layout() {
  // Mantém o ano escolhido ao navegar entre páginas.
  const [params] = useSearchParams()
  const ano = params.get('ano')
  const sufixo = ano ? `?ano=${encodeURIComponent(ano)}` : ''

  return (
    <div className="layout">
      <header className="cabecalho">
        <div className="container">
          <NavLink to={`/${sufixo}`} className="cabecalho__nome">
            Conde Transparente
          </NavLink>
          <nav aria-label="Principal">
            <NavLink to={`/${sufixo}`} end>Início</NavLink>
            <NavLink to={`/receitas${sufixo}`}>Receitas</NavLink>
            <NavLink to="/sobre">Sobre os dados</NavLink>
          </nav>
        </div>
      </header>
      <main className="principal container">
        <Outlet />
      </main>
      <footer className="rodape">
        <div className="container">
          <p>{FONTE}</p>
        </div>
      </footer>
    </div>
  )
}
