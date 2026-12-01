import { FOTOS, MUNICIPIO } from '../dados/conde.ts'
import NumeroAnimado from './NumeroAnimado.tsx'
import Revelar from './Revelar.tsx'

const inteiro = new Intl.NumberFormat('pt-BR')
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const formatarPessoas = (n: number) => inteiro.format(Math.round(n))

/** Bandeira, números do IBGE e fotos da cidade. */
export default function ConhecaConde() {
  return (
    <section className="secao conheca" aria-labelledby="titulo-conheca">
      <Revelar className="ficha">
        <figure className="bandeira">
          <div className="bandeira__tecido">
            <img src="/fotos/bandeira-conde.jpg" alt="Bandeira de Conde: boi branco sobre vermelho, cocos verdes sobre branco e listras azuis com uma concha" width="200" height="140" />
          </div>
          <figcaption>Bandeira do município</figcaption>
        </figure>

        <dl className="ficha__dados">
          <div className="ficha__item ficha__item--destaque">
            <dt>Moradores em 2026 (estimativa)</dt>
            <dd><NumeroAnimado valor={MUNICIPIO.populacaoEstimada2026} formatar={formatarPessoas} duracao={2000} /></dd>
          </div>
          <div className="ficha__item">
            <dt>Moradores no Censo 2022</dt>
            <dd>{formatarPessoas(MUNICIPIO.populacaoCenso2022)} pessoas (último censo)</dd>
          </div>
          <div className="ficha__item">
            <dt>Área do município</dt>
            <dd>{decimal.format(MUNICIPIO.areaKm2)} km²</dd>
          </div>
          <div className="ficha__item">
            <dt>Densidade em 2026</dt>
            {/* Calculada: estimativa de 2026 dividida pela área do município */}
            <dd>{decimal.format(MUNICIPIO.populacaoEstimada2026 / MUNICIPIO.areaKm2)} moradores por km²</dd>
          </div>
          <div className="ficha__item">
            <dt>PIB (2023, o mais recente)</dt>
            <dd>R$ {decimal.format(MUNICIPIO.pibMilReais2023 / 1000)} milhões</dd>
          </div>
          <div className="ficha__item">
            <dt>Região</dt>
            <dd>{MUNICIPIO.mesorregiao} · região de {MUNICIPIO.regiaoImediata}</dd>
          </div>
        </dl>
        <p className="ficha__fonte">
          Fonte: IBGE — Estimativas de População 2026, Censo Demográfico 2022 (área e último censo) e PIB dos Municípios 2023,
          o mais recente publicado (o IBGE divulga o PIB municipal com cerca de 2 anos de atraso). Densidade de 2026 calculada
          pela estimativa dividida pela área.
        </p>
      </Revelar>

      <ul className="galeria">
        {FOTOS.map((foto, i) => (
          <Revelar como="li" key={foto.arquivo} atraso={(i % 3) * 150}>
            <figure className="polaroide" style={{ '--giro': `${[-2.5, 1.8, -1.2, 2.2, -1.8][i % 5]}deg` } as React.CSSProperties}>
              <div className="polaroide__moldura">
                <img src={foto.arquivo} alt={foto.alt} loading="lazy" />
              </div>
              <figcaption>
                <strong>{foto.titulo}</strong>
                <span>{foto.descricao}</span>
              </figcaption>
            </figure>
          </Revelar>
        ))}
      </ul>
    </section>
  )
}
