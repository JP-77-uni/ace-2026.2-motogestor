import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Motorcycles from './pages/Motorcycles'
import Sales from './pages/Sales'
import { isLoggedIn } from './utils/auth'

function Protected({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={isLoggedIn() ? <Navigate to="/" replace /> : <Login />} />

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
    </ErrorBoundary>
  )
}
