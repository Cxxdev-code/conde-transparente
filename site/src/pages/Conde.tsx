import ConhecaConde from '../components/ConhecaConde.tsx'
import FeETradicoes from '../components/FeETradicoes.tsx'
import Sabores from '../components/Sabores.tsx'

export default function Conde() {
  return (
    <>
      <header className="cabeca-pagina">
        <h1>Conheça <span className="marca-texto">Conde</span></h1>
        <p className="cabeca-pagina__lead">
          Antes dos números, o lugar: um município do litoral norte da Bahia, de praias, rios, mangues e coqueirais.
        </p>
      </header>
      <ConhecaConde />
      <FeETradicoes />
      <Sabores />
    </>
  )
}
