/*
 * O "dia" que passa enquanto a pessoa rola a página:
 *   começo  -> céu azul, nuvens fofas e cirros
 *   ~25%    -> passa um avião
 *   ~50%    -> um bando de andorinhas; o céu fecha e chove
 *   ~75%    -> papagaios passam, a chuva vai embora e aparece o arco-íris
 *   fim     -> céu dourado de pôr do sol, chegando na praia
 * Quem decide o que aparece é o CSS, usando a variável --rolagem (0 a 1).
 */

import { Coruja, Morcego } from './Noite.tsx'

interface Props {
  animar: boolean
}

/** Nuvem de chuva: cinza, mais pesada e escura embaixo. */
function NuvemDeChuva({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 90" aria-hidden="true" focusable="false">
      <path d="M26 76Q4 76 8 58Q12 42 34 46Q36 22 62 22Q84 10 102 30Q122 14 142 30Q172 24 174 52Q196 54 192 70Q190 78 176 78Z" fill="#8f9aa6" />
      <path d="M30 78Q20 70 40 66Q70 72 100 66Q130 72 160 66Q182 70 176 78Z" fill="#6f7b88" />
    </svg>
  )
}

/** Cirro: nuvem alta, fina e esticada pelo vento. */
function Cirro({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 40" aria-hidden="true" focusable="false">
      <path d="M6 28Q60 6 140 14Q190 18 214 8" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <path d="M30 34Q90 18 170 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

/** Cúmulo: a nuvem fofa de dia bonito. */
function Cumulo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 90" aria-hidden="true" focusable="false">
      <path d="M22 80Q2 80 6 62Q10 46 30 50Q30 26 56 24Q70 4 96 16Q114 2 134 20Q164 18 164 48Q182 50 178 68Q176 80 162 80Z" fill="#ffffff" />
      <path d="M26 80Q60 70 100 74Q140 70 162 80Z" fill="#e6f3fa" />
    </svg>
  )
}

/** Avião de pequeno porte com faixa e rastro branco. */
function Aviao({ animar }: Props) {
  return (
    <svg viewBox="0 0 320 70" aria-hidden="true" focusable="false">
      {/* Rastro */}
      <path d="M0 36H118" stroke="var(--cor-sol-laranja)" strokeWidth="4" strokeLinecap="round" opacity="0.85" strokeDasharray="14 10" />
      {/* Faixa puxada pelo avião */}
      <path d="M120 36L140 36" stroke="#6b5b4d" strokeWidth="1.5" />
      <g>
        {animar && (
          <animateTransform attributeName="transform" type="translate" dur="0.8s" repeatCount="indefinite" values="0 0;0 2;0 0" />
        )}
        <rect x="140" y="22" width="110" height="28" rx="4" fill="#fffbf2" stroke="var(--cor-moldura)" strokeWidth="2" />
        <text x="195" y="41" textAnchor="middle" fontWeight="800" fontSize="15" fill="var(--cor-primaria)"
          style={{ fontFamily: 'var(--fonte-titulo)' }}>
          Conde-BA ☀
        </text>
      </g>
      {/* Avião */}
      <g transform="translate(254 14)">
        <path d="M0 22Q2 14 14 14H46Q60 14 64 22Q60 30 46 30H14Q2 30 0 22Z" fill="#ffffff" stroke="#c9d3d8" strokeWidth="1.5" />
        <path d="M24 14L32 0H40L36 14Z" fill="var(--cor-primaria)" />
        <path d="M24 30L34 44H42L36 30Z" fill="var(--cor-primaria)" />
        <path d="M2 22L-6 10H2L8 18Z" fill="var(--cor-sol-laranja)" />
        <circle cx="52" cy="20" r="3" fill="#bfe8f8" />
        <circle cx="42" cy="20" r="3" fill="#bfe8f8" />
        <circle cx="32" cy="20" r="3" fill="#bfe8f8" />
        <path d="M64 22H68" stroke="#6b5b4d" strokeWidth="2" />
        <ellipse cx="68" cy="22" rx="1.5" ry="8" fill="#6b5b4d" opacity="0.7">
          {animar && <animate attributeName="ry" values="8;2;8" dur="0.12s" repeatCount="indefinite" />}
        </ellipse>
        <circle cx="-4" cy="10" r="2" fill="#ff3b3b">
          {animar && <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />}
        </circle>
      </g>
    </svg>
  )
}

/** Andorinha: asas pontudas em "m" batendo rápido. */
function Andorinha({ animar, atraso }: Props & { atraso: number }) {
  const cima = 'M2 12Q10 2 18 10L20 12L22 10Q30 2 38 12Q30 8 22 14L20 16L18 14Q10 8 2 12Z'
  const baixo = 'M2 8Q10 16 18 12L20 12L22 12Q30 16 38 8Q30 14 22 15L20 16L18 15Q10 14 2 8Z'
  return (
    <svg viewBox="0 0 40 20" aria-hidden="true" focusable="false">
      <path d={cima} fill="#26324a">
        {animar && <animate attributeName="d" dur="0.35s" begin={`${-atraso}s`} repeatCount="indefinite" values={`${cima};${baixo};${cima}`} />}
      </path>
      <path d="M19 15L17 20M21 15L23 20" stroke="#26324a" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/** Papagaio verde com cabeça amarela e azul, voando para a esquerda. */
function Papagaio({ animar, atraso }: Props & { atraso: number }) {
  const cima = 'M30 22Q26 2 46 0Q40 12 40 24Z'
  const baixo = 'M30 24Q24 44 44 46Q38 34 40 24Z'
  return (
    <svg viewBox="0 0 80 46" aria-hidden="true" focusable="false">
      <path d="M52 24L78 30L74 34L50 28Z" fill="#2f8f4e" />
      <path d={baixo} fill="#1d5e33" transform="translate(4 0)">
        {animar && <animate attributeName="d" dur="0.5s" begin={`${-atraso}s`} repeatCount="indefinite" values={`${baixo};${cima};${baixo}`} />}
      </path>
      <ellipse cx="38" cy="24" rx="16" ry="8" fill="#4fb069" />
      <circle cx="22" cy="20" r="8" fill="#4fb069" />
      <path d="M16 15Q22 10 28 16Q22 18 16 15Z" fill="#ffd23f" />
      <path d="M18 14Q20 11 24 12" stroke="#3c7fd6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="19" cy="19" r="1.6" fill="#1f1f24" />
      <path d="M14 20Q8 22 12 27Q14 24 16 24Z" fill="#2b2420" />
      <path d="M44 24L54 30" stroke="#e8467c" strokeWidth="2" strokeLinecap="round" />
      <path d={cima} fill="#2f8f4e">
        {animar && <animate attributeName="d" dur="0.5s" begin={`${-atraso}s`} repeatCount="indefinite" values={`${cima};${baixo};${cima}`} />}
      </path>
    </svg>
  )
}

function ArcoIris({ className }: { className?: string }) {
  const cores = ['#e8467c', '#ff8f2e', '#ffd23f', '#4fb069', '#4dc0e3', '#9b5de5']
  return (
    <svg className={className} viewBox="0 0 200 110" aria-hidden="true" focusable="false">
      {cores.map((cor, i) => (
        <path key={cor} d={`M${10 + i * 8} 106A${90 - i * 8} ${90 - i * 8} 0 0 1 ${190 - i * 8} 106`}
          fill="none" stroke={cor} strokeWidth="8" opacity="0.75" />
      ))}
    </svg>
  )
}

/** Céu de fundo (atrás de tudo): três camadas de cor que se revezam conforme a rolagem. */
export function CeuDeFundo() {
  return (
    <div className="ceu-fundo" aria-hidden="true">
      <div className="ceu-fundo__dia" />
      <div className="ceu-fundo__chuva" />
      <div className="ceu-fundo__tarde" />
    </div>
  )
}

/** Nuvens, chuva e arco-íris nas laterais (atrás do conteúdo). */
export function TempoNasLaterais() {
  return (
    <div className="tempo" aria-hidden="true">
      {(['esquerda', 'direita'] as const).map((lado) => (
        <div key={lado} className={`tempo__lado tempo__lado--${lado}`}>
          <Cumulo className="tempo__cumulo" />
          <Cirro className="tempo__cirro" />
          <div className="tempo__temporal">
            <NuvemDeChuva className="tempo__nuvem-chuva" />
            <div className="chuva">
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} className="chuva__gota" style={{ '--i': i } as React.CSSProperties} />
              ))}
            </div>
          </div>
          {lado === 'direita' && <ArcoIris className="tempo__arco-iris" />}
        </div>
      ))}
    </div>
  )
}

/** O que cruza a tela inteira por cima (avião e bandos de aves), ligado à rolagem. */
export function PassagensNoCeu({ animar }: Props) {
  return (
    <div className="passagens" aria-hidden="true">
      <div className="passagem passagem--aviao"><Aviao animar={animar} /></div>
      <div className="passagem passagem--andorinhas">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="andorinha" style={{ '--i': i } as React.CSSProperties}>
            {/* De dia andorinhas; de noite, morcegos no mesmo bando */}
            <span className="so-dia"><Andorinha animar={animar} atraso={i * 0.07} /></span>
            <span className="so-noite"><Morcego animar={animar} atraso={i * 0.05} /></span>
          </div>
        ))}
      </div>
      <div className="passagem passagem--papagaios">
        {[0, 1].map((i) => (
          <div key={i} className="papagaio" style={{ '--i': i } as React.CSSProperties}>
            <span className="so-dia"><Papagaio animar={animar} atraso={i * 0.2} /></span>
            <span className="so-noite"><Coruja animar={animar} atraso={i * 0.3} /></span>
          </div>
        ))}
      </div>
    </div>
  )
}
