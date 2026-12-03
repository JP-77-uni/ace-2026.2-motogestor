import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Motorcycles from './pages/Motorcycles'
import Sales from './pages/Sales'

function Protected({ children }) {
  return sessionStorage.getItem('motogestor_token')
    ? children
    : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={
        <Protected>
          <Layout />
        </Protected>
      }>
        <Route index element={<Dashboard />} />
        <Route path="motocicletas" element={<Motorcycles />} />
        <Route path="vendas" element={<Sales />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}