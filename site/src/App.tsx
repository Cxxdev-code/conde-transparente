import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.tsx'
import Conde from './pages/Conde.tsx'
import Despesas from './pages/Despesas.tsx'
import Inicio from './pages/Inicio.tsx'
import Pessoal from './pages/Pessoal.tsx'
import Receitas from './pages/Receitas.tsx'
import Sobre from './pages/Sobre.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="receitas" element={<Receitas />} />
          <Route path="despesas" element={<Despesas />} />
          <Route path="pessoal" element={<Pessoal />} />
          <Route path="conde" element={<Conde />} />
          <Route path="sobre" element={<Sobre />} />
          <Route path="*" element={<p className="estado">Página não encontrada.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
