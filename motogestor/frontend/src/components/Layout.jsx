import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Bike,
  ChartNoAxesCombined,
  LogOut,
  Menu,
  X,
  ShieldCheck
} from 'lucide-react'
import { useState } from 'react'

export default function Layout() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const user = JSON.parse(
    sessionStorage.getItem('motogestor_user') || '{"name":"Administrador"}'
  )

  function logout() {
    sessionStorage.removeItem('motogestor_token')
    sessionStorage.removeItem('motogestor_user')
    navigate('/login')
  }

  const links = [
    { to: '/', label: 'Visão geral', icon: LayoutDashboard, end: true },
    { to: '/motocicletas', label: 'Estoque', icon: Bike },
    { to: '/vendas', label: 'Vendas', icon: ChartNoAxesCombined }
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-symbol"><Bike size={25} /></div>
          <div>
            <strong>MOTOGESTOR</strong>
            <span>GESTÃO COMERCIAL</span>
          </div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="side-caption">MENU PRINCIPAL</div>
        <nav className="side-nav">
          {links.map(link => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              >
                <Icon size={19} />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note">
            <ShieldCheck size={20} />
            <div>
              <strong>Ambiente protegido</strong>
              <span>Acesso administrativo</span>
            </div>
          </div>
          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            Encerrar sessão
          </button>
        </div>
      </aside>
      {menuOpen && <div className="mobile-overlay" onClick={() => setMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="breadcrumb">PRIME PROMOTORA <span>/</span> PAINEL DE GESTÃO</div>
          <div className="user-area">
            <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <strong>{user.name}</strong>
              <span>Administrador</span>
            </div>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
        <footer className="footer">
          <span>MotoGestor</span>
          <span>Controle comercial de motocicletas</span>
        </footer>
      </main>
    </div>
  )
}