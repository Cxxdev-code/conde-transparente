import { useEffect, useRef, useState } from 'react'
import { RELIGIOES, TRADICOES } from '../dados/conde.ts'
import { useVisivel } from '../hooks/useVisivel.ts'
import { formatarPercentual } from '../utils/formatar.ts'
import Revelar from './Revelar.tsx'

/** Bonequinho de uma pessoa (cabeça + corpo), pintado com a cor da religião. */
function Pessoa({ cor }: { cor: string }) {
  return (
    <svg viewBox="0 0 20 30" aria-hidden="true" focusable="false">
      <circle cx="10" cy="6" r="5" fill={cor} />
      <path d="M2 29Q2 13 10 13Q18 13 18 29Z" fill={cor} />
    </svg>
  )
}

/*
 * "Se Conde fosse uma praça com 100 moradores": cada bonequinho é 1% da população.
 * Passar o mouse (ou focar) numa religião acende só os bonequinhos dela.
 */
const ATRASO_POR_PESSOA = 22 // ms entre um bonequinho e o próximo na entrada

function PracaDos100() {
  const ref = useRef<HTMLDivElement>(null)
  const visivel = useVisivel(ref)
  const [destaque, setDestaque] = useState<string | null>(null)
  // "pronta" = a animação de entrada terminou. A partir daí o realce é imediato,
  // sem o atraso escalonado da entrada (que chegava a mais de 2 segundos).
  const [pronta, setPronta] = useState(false)

  const pessoas = RELIGIOES.flatMap((r) => Array.from({ length: r.pessoas }, () => r))

  useEffect(() => {
    if (!visivel) return
    const tempoDaEntrada = pessoas.length * ATRASO_POR_PESSOA + 600
    const timer = setTimeout(() => setPronta(true), tempoDaEntrada)
    return () => clearTimeout(timer)
  }, [visivel, pessoas.length])

  function classeDaPessoa(nome: string): string {
    if (destaque === null) return 'praca__pessoa'
    if (destaque === nome) return 'praca__pessoa praca__pessoa--acesa'
    return 'praca__pessoa praca__pessoa--apagada'
  }

  return (
    <div ref={ref} className={`praca ${visivel ? 'praca--visivel' : ''} ${pronta ? 'praca--pronta' : ''}`}>
      <div className="praca__gente" role="img"
        aria-label={`Religião em Conde: ${RELIGIOES.map((r) => `${r.nome} ${formatarPercentual(r.percentual)}`).join(', ')}`}>
        {pessoas.map((r, i) => (
          <span
            key={i}
            className={classeDaPessoa(r.nome)}
            style={{ '--atraso': `${i * ATRASO_POR_PESSOA}ms` } as React.CSSProperties}
          >
            <Pessoa cor={r.cor} />
          </span>
        ))}
      </div>

      <ul className="praca__legenda">
        {RELIGIOES.map((r) => (
          <li key={r.nome}>
            <button
              type="button"
              className={`praca__chip ${destaque === r.nome ? 'praca__chip--ativo' : ''}`}
              style={{ '--cor-chip': r.cor } as React.CSSProperties}
              onMouseEnter={() => setDestaque(r.nome)}
              onMouseLeave={() => setDestaque(null)}
              onFocus={() => setDestaque(r.nome)}
              onBlur={() => setDestaque(null)}
              aria-pressed={destaque === r.nome}
            >
              <span className="praca__bolinha" aria-hidden="true" />
              <span className="praca__nome">{r.nome}</span>
              <strong>{formatarPercentual(r.percentual)}</strong>
            </button>
          </li>
        ))}
      </ul>
      <p className="ficha__fonte">
        Fonte: IBGE, Censo Demográfico 2022 (o dado de religião mais recente; o censo é feito a cada 10 anos) — moradores com 10 anos ou mais. Cada bonequinho representa cerca de 1% (arredondado).
      </p>
    </div>
  )
}

export default function FeETradicoes() {
  return (
    <section className="secao" aria-labelledby="titulo-fe">
      <Revelar>
        <h2 id="titulo-fe">Fé e <span className="marca-texto">tradições</span></h2>
        <p className="cabeca-pagina__lead">
          Se Conde fosse uma praça com 100 moradores, assim estaria dividida a fé de quem vive aqui.
          Passe o mouse em cada grupo.
        </p>
      </Revelar>

      <Revelar className="painel">
        <PracaDos100 />
      </Revelar>

      <ul className="tradicoes">
        {TRADICOES.map((t, i) => (
          <Revelar como="li" key={t.titulo} atraso={i * 120}>
            <article className="tradicao">
              <span className="tradicao__icone" aria-hidden="true">{t.icone}</span>
              {t.quando && <span className="tradicao__quando">{t.quando}</span>}
              <h3>{t.titulo}</h3>
              <p>{t.texto}</p>
              <a href={t.fonte.url} target="_blank" rel="noreferrer">Fonte: {t.fonte.nome}</a>
            </article>
          </Revelar>
        ))}
      </ul>
    </section>
  )
}
