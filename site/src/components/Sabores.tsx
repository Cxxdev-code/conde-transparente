import { PRATOS } from '../dados/conde.ts'
import Revelar from './Revelar.tsx'

/** Culinária condense: cartões redondos que giram de leve e "abrem" a descrição no hover. */
export default function Sabores() {
  return (
    <section className="secao" aria-labelledby="titulo-sabores">
      <Revelar>
        <h2 id="titulo-sabores">Sabores de <span className="marca-texto">Conde</span></h2>
        <p className="cabeca-pagina__lead">Do mangue e do mar para a mesa: um pouco da culinária condense.</p>
      </Revelar>

      <ul className="sabores">
        {PRATOS.map((p, i) => (
          <Revelar como="li" key={p.nome} atraso={i * 150}>
            <figure className="prato">
              <div className="prato__foto">
                <img src={p.arquivo} alt={p.alt} loading="lazy" />
              </div>
              <figcaption>
                <strong>{p.nome}</strong>
                <span>{p.descricao}</span>
              </figcaption>
            </figure>
          </Revelar>
        ))}
      </ul>
    </section>
  )
}
