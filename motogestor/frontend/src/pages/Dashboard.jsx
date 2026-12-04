import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Hourglass, Plus, Tags, TrendingUp, Wallet } from 'lucide-react'
import api from '../services/api'
import Donut from '../components/Donut'
import HeroDeco from '../components/HeroDeco'
import MotoArt from '../components/MotoArt'
import MotorcycleCard from '../components/MotorcycleCard'
import SalesLedger from '../components/SalesLedger'
import { getUser } from '../utils/auth'
import { getErrorMessage } from '../utils/errors'
import { money } from '../utils/format'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [motos, setMotos] = useState([])
  const [error, setError] = useState('')

  function load() {
    setError('')
    Promise.all([
      api.get('/dashboard'),
      api.get('/motorcycles').then(response => response.data).catch(() => null)
    ])
      .then(([dashboard, list]) => {
        setData(dashboard.data)
        setMotos(list)
      })
      .catch(err => setError(getErrorMessage(err, 'Não foi possível carregar os dados.')))
  }

  useEffect(load, [])

  if (error) {
    return (
      <div className="page">
        <div className="error-message" role="alert">{error}</div>
        <button className="secondary-button" onClick={load}>Tentar de novo</button>
      </div>
    )
  }

  if (!data) return <div className="page"><div className="loading">Carregando...</div></div>

  const inStock = data.available + data.reserved
  const stockValue = motos
    ? motos.filter(item => item.status !== 'vendida').reduce((sum, item) => sum + item.price, 0)
    : null
  const ticket = data.salesCount ? data.revenue / data.salesCount : 0
  const firstName = String(getUser().name || 'Administrador').split(' ')[0]

  const segments = [
    { label: 'disponíveis', value: data.available, color: '#16a34a' },
    { label: 'reservadas', value: data.reserved, color: '#e0a21b' },
    { label: 'vendidas', value: data.sold, color: '#2456d6' }
  ]

  const kpis = [
    {
      key: 'revenue',
      label: 'Faturamento registrado',
      value: money(data.revenue),
      note: `${data.salesCount} ${data.salesCount === 1 ? 'venda' : 'vendas'} no total`,
      icon: Wallet,
      featured: true
    },
    {
      key: 'ticket',
      label: 'Ticket médio',
      value: money(ticket),
      note: 'valor médio por venda',
      icon: TrendingUp
    },
    {
      key: 'stock',
      label: 'Valor em estoque',
      value: stockValue === null ? '—' : money(stockValue),
      note: `${inStock} ${inStock === 1 ? 'moto à venda' : 'motos à venda'}`,
      icon: Tags
    },
    {
      key: 'reserved',
      label: 'Reservadas',
      value: data.reserved,
      note: 'aguardando fechamento',
      icon: Hourglass
    }
  ]

  return (
    <div className="page">
      <section className="hero">
        <HeroDeco />
        <div className="hero-text">
          <p className="hero-hello">{greeting()}, {firstName}</p>
          {data.total === 0 ? (
            <h1 className="hero-title">
              <span>Estoque</span>
              <span className="outline">vazio</span>
            </h1>
          ) : (
            <h1 className="hero-title">
              <span>{inStock} {inStock === 1 ? 'moto' : 'motos'}</span>
              <span className="outline">no estoque</span>
            </h1>
          )}
          <p className="hero-sub">
            {data.total === 0
              ? 'Cadastre a primeira moto para começar a controlar a loja.'
              : `${data.available} disponíveis, ${data.reserved} reservadas e ${data.sold} já vendidas.`}
          </p>
          <div className="hero-actions">
            <Link className="btn-lime" to="/motocicletas?novo=1"><Plus size={18} /> Cadastrar moto</Link>
            <Link className="btn-ghost" to="/vendas?novo=1">Registrar venda</Link>
          </div>
        </div>
        <MotoArt night color="#3b72f0" className="hero-art" />
      </section>

      <section className="kpis" aria-label="Indicadores">
        {kpis.map(({ key, label, value, note, icon: Icon, featured }) => (
          <article key={key} className={`card kpi${featured ? ' featured' : ''}`}>
            <span className="kpi-icon"><Icon size={20} /></span>
            <span className="kpi-label">{label}</span>
            <strong className="kpi-value">{value}</strong>
            <span className="kpi-note">{note}</span>
          </article>
        ))}
      </section>

      <div className="dash-grid">
        <section className="card panel">
          <div className="panel-head">
            <h2>Últimas vendas</h2>
            <Link to="/vendas" className="text-link">Ver todas <ArrowUpRight size={16} /></Link>
          </div>
          {data.recentSales.length === 0 ? (
            <p className="empty-line">Nenhuma venda registrada ainda.</p>
          ) : (
            <SalesLedger sales={data.recentSales} />
          )}
        </section>

        <section className="card panel">
          <div className="panel-head">
            <h2>Estoque por situação</h2>
          </div>
          <Donut segments={segments} total={data.total} label={data.total === 1 ? 'moto' : 'motos'} />
          <ul className="legend">
            {segments.map(segment => (
              <li key={segment.label}>
                <i style={{ background: segment.color }} />
                <span>{segment.label}</span>
                <strong>{segment.value}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {motos && motos.length > 0 && (
        <section className="recent">
          <div className="panel-head">
            <h2>Cadastradas há pouco</h2>
            <Link to="/motocicletas" className="text-link">Ver estoque <ArrowUpRight size={16} /></Link>
          </div>
          <div className="moto-grid">
            {motos.slice(0, 4).map(item => <MotorcycleCard key={item._id} item={item} />)}
          </div>
        </section>
      )}
    </div>
  )
}
