import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { useMovimentoReduzido } from '../hooks/useMovimentoReduzido.ts'
import { useRolagem } from '../hooks/useRolagem.ts'
import { trocarTema, useTema } from '../hooks/useTema.ts'
import { CeuDeFundo, PassagensNoCeu, TempoNasLaterais } from './cenario/Atmosfera.tsx'
import { BemTeVi, GarcaEmPe, GarcaVoando, Tesourao } from './cenario/Aves.tsx'
import { Canoa, Jangada, Veleiro } from './cenario/Barcos.tsx'
import Boi from './cenario/Boi.tsx'
import Coqueiro from './cenario/Coqueiro.tsx'
import { Caranguejo, EnfeitesDaAreia, Gaivota, Nuvem } from './cenario/Enfeites.tsx'
import GuardaSol from './cenario/GuardaSol.tsx'
import { Coruja, Estrelas, Lua, Morcego, Tartaruga, Vagalumes } from './cenario/Noite.tsx'
import Ondas from './cenario/Ondas.tsx'
import Sol from './cenario/Sol.tsx'

export const FONTE = 'Fonte: Tesouro Nacional — SICONFI (RREO e RGF), dados declarados pela Prefeitura de Conde-BA'

/*
 * Moldura do site: céu no topo, coqueiros nas laterais e praia no rodapé.
 * O conteúdo fica num "papel" no centro, sem nada por cima dos números.
 * Clicar no sol vira noite (e na lua, volta o dia). Elementos com a classe
 * "so-dia" ou "so-noite" aparecem só no tema correspondente (regra no CSS).
 */
export default function Layout() {
  const animar = !useMovimentoReduzido()
  const tema = useTema()
  useRolagem()

  // Ao trocar de página, começa do topo. Só olha o caminho (/conde, /receitas...):
  // trocar o ano (?ano=) na mesma página não deve fazer a tela pular.
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  // Mantém o ano escolhido ao navegar entre páginas.
  const [params] = useSearchParams()
  const ano = params.get('ano')
  const sufixo = ano ? `?ano=${encodeURIComponent(ano)}` : ''

  return (
    <div className="layout">
      <CeuDeFundo />
      <Estrelas className="estrelas estrelas--fundo so-noite" />

      <header className="ceu">
        <Estrelas className="estrelas so-noite" />
        <div className="ceu__nuvens" aria-hidden="true">
          <Nuvem className="nuvem nuvem--1" />
          <Nuvem className="nuvem nuvem--2" />
          <Nuvem className="nuvem nuvem--3" />
        </div>
        <div className="ceu__gaivotas" aria-hidden="true">
          <Gaivota animar={animar} className="gaivota gaivota--1 so-dia" />
          <Gaivota animar={animar} className="gaivota gaivota--2 so-dia" />
          <GarcaVoando animar={animar} className="voo voo--ceu-1 so-dia" />
          <GarcaVoando animar={animar} className="voo voo--ceu-2 so-dia" atraso={0.4} />
          <Morcego animar={animar} className="voo voo--ceu-1 voo--morcego so-noite" />
          <Morcego animar={animar} className="voo voo--ceu-2 voo--morcego so-noite" atraso={0.15} />
        </div>

        <button
          type="button"
          className="astro"
          onClick={trocarTema}
          aria-label={tema === 'dia' ? 'Mudar o site para o modo noite' : 'Mudar o site para o modo dia'}
          title={tema === 'dia' ? 'Clique no sol para anoitecer' : 'Clique na lua para amanhecer'}
        >
          {tema === 'dia' ? <Sol animar={animar} className="astro__desenho" /> : <Lua animar={animar} className="astro__desenho" />}
        </button>

        {/* Balão fora do sol, com uma seta curva apontando para ele (também troca o tema) */}
        <button type="button" className="dica-astro" onClick={trocarTema} tabIndex={-1} aria-hidden="true">
          <span className="dica-astro__texto">
            {tema === 'dia' ? 'Clique no sol para anoitecer 🌙' : 'Clique na lua para amanhecer ☀️'}
          </span>
          <svg className="dica-astro__seta" viewBox="0 0 90 70" focusable="false">
            <path d="M4 62Q46 64 78 14" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 7" />
            <path d="M64 16L80 10L82 28" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="container ceu__barra">
          <NavLink to={`/${sufixo}`} className="marca">
            <span className="marca__nome">Conde</span>
            <span className="marca__destaque">Transparente</span>
          </NavLink>
          <nav aria-label="Principal" className="menu">
            <NavLink to={`/${sufixo}`} end>Início</NavLink>
            <NavLink to={`/receitas${sufixo}`}>Receitas</NavLink>
            <NavLink to="/conde">Conheça Conde</NavLink>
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
        {/* Horizonte: aves e barcos de dia; coruja, vagalumes e o reflexo da lua de noite */}
        <div className="praia__horizonte" aria-hidden="true">
          <Estrelas className="estrelas so-noite" />
          <GarcaVoando animar={animar} className="voo voo--1 so-dia" />
          <GarcaVoando animar={animar} className="voo voo--2 so-dia" atraso={0.3} />
          <GarcaVoando animar={animar} className="voo voo--3 so-dia" atraso={0.6} />
          <Tesourao animar={animar} className="voo voo--tesourao so-dia" />
          <Coruja animar={animar} className="voo voo--coruja so-noite" />
          <Vagalumes quantidade={14} className="vagalumes so-noite" />
          <div className="praia__mar-fundo">
            <span className="brilho brilho--1" />
            <span className="brilho brilho--2" />
            <span className="brilho brilho--3" />
            <span className="brilho brilho--4" />
            <span className="reflexo-lua so-noite" />
            <div className="barco barco--veleiro so-dia"><Veleiro animar={animar} /></div>
            <div className="barco barco--canoa so-dia"><Canoa animar={animar} atraso={1.2} /></div>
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
            {/* Dia: gente na praia */}
            <GarcaEmPe animar={animar} className="praia__garca so-dia" />
            <Boi animar={animar} className="praia__boi so-dia" />
            <GuardaSol animar={animar} className="praia__guarda-sol praia__guarda-sol--1 so-dia" acao="coco"
              corListra="var(--cor-hibisco)" corCadeira="var(--cor-mar)" pele="#8d5524" roupa="var(--cor-flor-amarela)" bermuda="var(--cor-primaria)" />
            <div className="praia__caranguejo so-dia">
              <Caranguejo animar={animar} className="caranguejo" />
            </div>
            <GuardaSol animar={animar} className="praia__guarda-sol praia__guarda-sol--2 so-dia" acao="acenar" atraso={1.5}
              corListra="var(--cor-mar)" corCadeira="var(--cor-sol-laranja)" pele="#e0ac69" roupa="var(--cor-hibisco)" bermuda="var(--cor-folha)" />
            <EnfeitesDaAreia animar={animar} className="praia__enfeites" />
            <BemTeVi animar={animar} className="praia__bem-te-vi so-dia" />

            {/* Noite: praia vazia, tartarugas indo para o mar e vagalumes */}
            <Tartaruga animar={animar} className="tartaruga tartaruga--mae so-noite" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="filhote so-noite" style={{ '--i': i } as React.CSSProperties}>
                <Tartaruga animar={animar} atraso={i * 0.3} />
              </div>
            ))}
            <Vagalumes quantidade={22} className="vagalumes vagalumes--areia so-noite" />
          </div>
        </div>
      </footer>

      <PassagensNoCeu animar={animar} />

      {/* Atalho fixo no canto da tela: mesmo efeito de clicar no sol/lua */}
      <button type="button" className="botao-tema" onClick={trocarTema}
        aria-label={tema === 'dia' ? 'Mudar o site para o modo noite' : 'Mudar o site para o modo dia'}>
        <span aria-hidden="true">{tema === 'dia' ? '🌙' : '☀️'}</span>
        {tema === 'dia' ? 'Noite' : 'Dia'}
      </button>
    </div>
  )
}
