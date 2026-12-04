import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { HandCoins, LayoutDashboard, LogOut, Menu, Warehouse, X } from 'lucide-react'
import BrandMark from './BrandMark'
import { clearSession, getUser } from '../utils/auth'

const links = [
  { to: '/', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/motocicletas', label: 'Estoque', icon: Warehouse },
  { to: '/vendas', label: 'Vendas', icon: HandCoins }
]

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const user = getUser()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const onKey = event => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  function logout() {
    clearSession()
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="mobilebar">
        <button className="icon-button" aria-label="Abrir menu" onClick={() => setOpen(true)}>
          <Menu size={22} />
        </button>
        <BrandMark size={30} />
        <strong>MotoGestor</strong>
      </header>

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="side-brand">
          <BrandMark />
          <div>
            <strong>MotoGestor</strong>
            <span>Senador Pompeu – CE</span>
          </div>
          <button className="icon-button side-close" aria-label="Fechar menu" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <p className="side-label">Menu</p>
        <nav className="side-nav" aria-label="Principal">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="store-card">
            <span className="store-plate">PRIME</span>
            <div>
              <strong>Prime Promotora</strong>
              <span>Venda de motos</span>
            </div>
          </div>
          <div className="user-row">
            <span className="avatar">{user.name?.charAt(0).toUpperCase()}</span>
            <div>
              <strong>{user.name}</strong>
              <span>Administrador</span>
            </div>
            <button className="icon-button" aria-label="Sair" title="Sair" onClick={logout}>
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
