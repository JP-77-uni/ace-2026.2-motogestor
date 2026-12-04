import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import api from '../services/api'
import BrandMark from '../components/BrandMark'
import HeroDeco from '../components/HeroDeco'
import MotoArt from '../components/MotoArt'
import { saveSession, takeNotice } from '../utils/auth'
import { getErrorMessage } from '../utils/errors'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice] = useState(takeNotice)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      saveSession(data.token, data.user)
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível entrar.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <section className="login-hero">
        <HeroDeco />
        <div className="login-brand">
          <BrandMark size={44} />
          <strong>MotoGestor</strong>
        </div>
        <div className="login-copy">
          <h1 className="hero-title">
            <span>Estoque e vendas</span>
            <span className="outline">sob controle</span>
          </h1>
          <p>Cadastre as motos, registre cada venda e acompanhe o caixa da loja em um só lugar.</p>
        </div>
        <MotoArt night color="#3b72f0" className="login-art" />
      </section>

      <section className="login-side">
        <form className="login-card" onSubmit={submit}>
          <div className="login-band">Senador Pompeu – CE</div>
          <div className="login-body">
            <h2>Entrar</h2>
            <p>Use o e-mail e a senha do administrador.</p>
            {notice && <div className="notice">{notice}</div>}
            <div className="form-field">
              <label htmlFor="email">E-mail</label>
              <div className="input-icon">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  autoComplete="username"
                  required
                  autoFocus
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="password">Senha</label>
              <div className="input-icon">
                <Lock size={18} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  onClick={() => setShowPassword(value => !value)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && <div className="error-message" role="alert">{error}</div>}
            <button className="primary-button login-submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
