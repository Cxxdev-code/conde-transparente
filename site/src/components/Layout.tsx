import { NavLink, Outlet, useSearchParams } from 'react-router-dom'
import { useMovimentoReduzido } from '../hooks/useMovimentoReduzido.ts'
import { useRolagem } from '../hooks/useRolagem.ts'
import { CeuDeFundo, PassagensNoCeu, TempoNasLaterais } from './cenario/Atmosfera.tsx'
import { BemTeVi, GarcaEmPe, GarcaVoando, Tesourao } from './cenario/Aves.tsx'
import { Canoa, Jangada, Veleiro } from './cenario/Barcos.tsx'
import Boi from './cenario/Boi.tsx'
import GuardaSol from './cenario/GuardaSol.tsx'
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
  useRolagem()

  // Mantém o ano escolhido ao navegar entre páginas.
  const [params] = useSearchParams()
  const ano = params.get('ano')
  const sufixo = ano ? `?ano=${encodeURIComponent(ano)}` : ''

  return (
    <div className="layout">
      <CeuDeFundo />
      <header className="ceu">
        <div className="ceu__nuvens" aria-hidden="true">
          <Nuvem className="nuvem nuvem--1" />
          <Nuvem className="nuvem nuvem--2" />
          <Nuvem className="nuvem nuvem--3" />
        </div>
        <div className="ceu__gaivotas" aria-hidden="true">
          <Gaivota animar={animar} className="gaivota gaivota--1" />
          <Gaivota animar={animar} className="gaivota gaivota--2" />
          <GarcaVoando animar={animar} className="voo voo--ceu-1" />
          <GarcaVoando animar={animar} className="voo voo--ceu-2" atraso={0.4} />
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

      <TempoNasLaterais />
      <Coqueiro animar={animar} className="coqueiro coqueiro--esquerda" />
      <Coqueiro animar={animar} className="coqueiro coqueiro--direita" />

      <main className="papel">
        <Outlet />
      </main>

      <footer className="praia">
        {/* Horizonte: aves voando e barcos no mar ao fundo */}
        <div className="praia__horizonte" aria-hidden="true">
          <GarcaVoando animar={animar} className="voo voo--1" />
          <GarcaVoando animar={animar} className="voo voo--2" atraso={0.3} />
          <GarcaVoando animar={animar} className="voo voo--3" atraso={0.6} />
          <Tesourao animar={animar} className="voo voo--tesourao" />
          <div className="praia__mar-fundo">
            <span className="brilho brilho--1" />
            <span className="brilho brilho--2" />
            <span className="brilho brilho--3" />
            <span className="brilho brilho--4" />
            <div className="barco barco--veleiro"><Veleiro animar={animar} /></div>
            <div className="barco barco--canoa"><Canoa animar={animar} atraso={1.2} /></div>
            <div className="barco barco--jangada"><Jangada animar={animar} atraso={0.6} /></div>
          </div>
        </div>

        <div className="praia__mar">
          <Ondas animar={animar} className="praia__ondas" />
        </div>

        <div className="praia__areia">
          <div className="praia__texto">
            <p>{FONTE}</p>
            <p className="praia__assinatura">Conde Transparente · as contas públicas de Conde-BA, explicadas</p>
          </div>

          <div className="praia__cena" aria-hidden="true">
            <GarcaEmPe animar={animar} className="praia__garca" />
            <Boi animar={animar} className="praia__boi" />
            <GuardaSol animar={animar} className="praia__guarda-sol praia__guarda-sol--1" acao="coco"
              corListra="var(--cor-hibisco)" corCadeira="var(--cor-mar)" pele="#8d5524" roupa="var(--cor-flor-amarela)" bermuda="var(--cor-primaria)" />
            <div className="praia__caranguejo">
              <Caranguejo animar={animar} className="caranguejo" />
            </div>
            <GuardaSol animar={animar} className="praia__guarda-sol praia__guarda-sol--2" acao="acenar" atraso={1.5}
              corListra="var(--cor-mar)" corCadeira="var(--cor-sol-laranja)" pele="#e0ac69" roupa="var(--cor-hibisco)" bermuda="var(--cor-folha)" />
            <EnfeitesDaAreia animar={animar} className="praia__enfeites" />
            <BemTeVi animar={animar} className="praia__bem-te-vi" />
          </div>
        </div>
      </footer>

      <PassagensNoCeu animar={animar} />
    </div>
  )
}
