import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bike, LockKeyhole, Mail, ArrowRight, ShieldCheck } from 'lucide-react'
import api from '../services/api'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      sessionStorage.setItem('motogestor_token', data.token)
      sessionStorage.setItem('motogestor_user', JSON.stringify(data.user))
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível entrar. Verifique sua conexão.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-screen">
      <section className="login-art">
        <div className="login-art-content">
          <div className="brand login-brand">
            <div className="brand-symbol"><Bike size={27} /></div>
            <div>
              <strong>MOTOGESTOR</strong>
              <span>GESTÃO COMERCIAL</span>
            </div>
          </div>
          <div className="login-message">
            <span className="eyebrow">CONTROLE • ORGANIZAÇÃO • RESULTADOS</span>
            <h1>O controle da sua operação começa aqui.</h1>
            <p>Uma gestão mais simples para acompanhar cada motocicleta e cada venda.</p>
          </div>
          <div className="login-art-bottom">
            <ShieldCheck size={19} />
            <span>Ambiente de acesso administrativo</span>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="login-mobile-brand">
            <Bike size={28} />
            <strong>MOTOGESTOR</strong>
          </div>
          <span className="eyebrow">ACESSO RESTRITO</span>
          <h2>Bem-vindo de volta.</h2>
          <p>Entre com suas credenciais para acessar o painel.</p>
          <label>E-mail administrativo</label>
          <div className="field-with-icon">
            <Mail size={18} />
            <input
              type="email"
              placeholder="admin@empresa.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <label>Senha</label>
          <div className="field-with-icon">
            <LockKeyhole size={18} />
            <input
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={event => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button className="primary-button login-submit" disabled={loading}>
            {loading ? 'Verificando...' : 'Entrar no sistema'}
            <ArrowRight size={18} />
          </button>
          <div className="login-security">
            <ShieldCheck size={17} />
            <span>Suas informações são utilizadas para a gestão interna da empresa.</span>
          </div>
        </form>
      </section>
    </div>
  )
}