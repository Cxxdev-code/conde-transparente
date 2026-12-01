import { FOTOS, MUNICIPIO } from '../dados/conde.ts'
import NumeroAnimado from './NumeroAnimado.tsx'
import Revelar from './Revelar.tsx'

const inteiro = new Intl.NumberFormat('pt-BR')
const formatarPessoas = (n: number) => inteiro.format(Math.round(n))

/** Seção com a bandeira, a população (IBGE) e fotos da cidade. */
export default function ConhecaConde() {
  return (
    <section className="secao conheca" aria-labelledby="titulo-conheca">
      <Revelar>
        <h2 id="titulo-conheca">Conheça <span className="marca-texto">Conde</span></h2>
        <p className="cabeca-pagina__lead">
          Antes dos números, o lugar: um município do litoral norte da Bahia, de praias, rios e coqueirais.
        </p>
      </Revelar>

      <Revelar className="ficha">
        <figure className="bandeira">
          <div className="bandeira__tecido">
            <img src="/fotos/bandeira-conde.jpg" alt="Bandeira de Conde: boi branco sobre vermelho, cocos verdes sobre branco e listras azuis com uma concha" width="200" height="140" />
          </div>
          <figcaption>Bandeira do município</figcaption>
        </figure>

        <dl className="ficha__dados">
          <div className="ficha__item ficha__item--destaque">
            <dt>Moradores (Censo 2022)</dt>
            <dd><NumeroAnimado valor={MUNICIPIO.populacaoCenso2022} formatar={formatarPessoas} duracao={2000} /></dd>
          </div>
          <div className="ficha__item">
            <dt>Estimativa para 2025</dt>
            <dd>{formatarPessoas(MUNICIPIO.populacaoEstimada2025)} pessoas</dd>
          </div>
          <div className="ficha__item">
            <dt>Região</dt>
            <dd>{MUNICIPIO.mesorregiao} · região de {MUNICIPIO.regiaoImediata}</dd>
          </div>
          <div className="ficha__item">
            <dt>Código IBGE</dt>
            <dd>{MUNICIPIO.codigoIbge}</dd>
          </div>
        </dl>
        <p className="ficha__fonte">Fonte: IBGE — Censo Demográfico 2022 e estimativas de população.</p>
      </Revelar>

      <ul className="galeria">
        {FOTOS.map((foto, i) => (
          <Revelar como="li" key={foto.arquivo} atraso={i * 150}>
            <figure className="polaroide" style={{ '--giro': `${[-2.5, 1.8, -1.2][i % 3]}deg` } as React.CSSProperties}>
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
