import { NavLink, Outlet, useSearchParams } from 'react-router-dom'
import { useMovimentoReduzido } from '../hooks/useMovimentoReduzido.ts'
import Boi from './cenario/Boi.tsx'
import Coqueiro from './cenario/Coqueiro.tsx'
import { Caranguejo, EnfeitesDaAreia, Gaivota, Nuvem } from './cenario/Enfeites.tsx'
import Ondas from './cenario/Ondas.tsx'
import Sol from './cenario/Sol.tsx'

export const FONTE = 'Fonte: Tesouro Nacional — SICONFI (RREO e RGF), dados declarados pela Prefeitura de Conde-BA'

/*
 * Moldura do site: céu com sol no topo, coqueiros nas laterais e praia no rodapé.
 * O conteúdo fica num "papel" claro no centro, sem nada por cima dos números.
 */
export default function Layout() {
  const animar = !useMovimentoReduzido()

  // Mantém o ano escolhido ao navegar entre páginas.
  const [params] = useSearchParams()
  const ano = params.get('ano')
  const sufixo = ano ? `?ano=${encodeURIComponent(ano)}` : ''

  return (
    <div className="layout">
      <header className="ceu">
        <div className="ceu__nuvens" aria-hidden="true">
          <Nuvem className="nuvem nuvem--1" />
          <Nuvem className="nuvem nuvem--2" />
          <Nuvem className="nuvem nuvem--3" />
        </div>
        <div className="ceu__gaivotas" aria-hidden="true">
          <Gaivota animar={animar} className="gaivota gaivota--1" />
          <Gaivota animar={animar} className="gaivota gaivota--2" />
        </div>
        <Sol animar={animar} className="ceu__sol" />

        <div className="container ceu__barra">
          <NavLink to={`/${sufixo}`} className="marca">
            <span className="marca__nome">Conde</span>
            <span className="marca__destaque">Transparente</span>
          </NavLink>
          <nav aria-label="Principal" className="menu">
            <NavLink to={`/${sufixo}`} end>Início</NavLink>
            <NavLink to={`/receitas${sufixo}`}>Receitas</NavLink>
            <NavLink to="/sobre">Sobre os dados</NavLink>
          </nav>
        </div>
      </header>

      <Coqueiro animar={animar} className="coqueiro coqueiro--esquerda" />
      <Coqueiro animar={animar} className="coqueiro coqueiro--direita" />

      <main className="papel">
        <Outlet />
      </main>

      <footer className="praia">
        <div className="praia__mar">
          <Ondas animar={animar} className="praia__ondas" />
        </div>
        <div className="praia__areia">
          <Boi animar={animar} className="praia__boi" />
          <div className="praia__caranguejo" aria-hidden="true">
            <Caranguejo animar={animar} className="caranguejo" />
          </div>
          <EnfeitesDaAreia animar={animar} className="praia__enfeites" />
          <div className="praia__texto">
            <p>{FONTE}</p>
            <p className="praia__assinatura">Conde Transparente · as contas públicas de Conde-BA, explicadas</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
