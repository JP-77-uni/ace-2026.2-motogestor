import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bike,
  CircleDollarSign,
  ShoppingBag,
  TrendingUp,
  ArrowUpRight,
  Plus,
  CalendarDays,
  Activity
} from 'lucide-react'
import api from '../services/api'

const money = value => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
}).format(value || 0)

const date = value => new Date(value).toLocaleDateString('pt-BR')

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard')
      .then(response => setData(response.data))
      .catch(() => setError('Não foi possível carregar os indicadores.'))
  }, [])

  if (error) return <div className="error-message">{error}</div>
  if (!data) return <div className="loading">Carregando painel...</div>

  const cards = [
    { label: 'Motocicletas cadastradas', value: data.total, icon: Bike, detail: 'Total no sistema' },
    { label: 'Disponíveis', value: data.available, icon: ShoppingBag, detail: 'Prontas para negociação' },
    { label: 'Vendas realizadas', value: data.salesCount, icon: TrendingUp, detail: 'Operações registradas' },
    { label: 'Faturamento registrado', value: money(data.revenue), icon: CircleDollarSign, detail: 'Valor bruto das vendas' }
  ]

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">PAINEL ADMINISTRATIVO</span>
          <h1>Visão geral</h1>
          <p>Acompanhe o movimento da sua operação em um só lugar.</p>
        </div>
        <div className="heading-date">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
          })}
        </div>
      </div>

      <section className="welcome-banner">
        <div>
          <span>CONTROLE COMERCIAL</span>
          <h2>Uma operação mais organizada.</h2>
          <p>Consulte seu estoque, acompanhe as vendas e mantenha suas informações atualizadas.</p>
        </div>
        <div className="banner-icon"><Bike size={82} strokeWidth={1.1} /></div>
      </section>

      <div className="section-title">
        <div>
          <h2>Indicadores da operação</h2>
          <p>Dados atualizados a partir dos registros do sistema.</p>
        </div>
        <Activity size={20} />
      </div>

      <section className="stats-grid">
        {cards.map(({ label, value, icon: Icon, detail }) => (
          <article className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <div className="stat-icon"><Icon size={20} /></div>
            </div>
            <strong className="stat-value">{value}</strong>
            <span className="stat-detail">{detail}</span>
          </article>
        ))}
      </section>

      <section className="middle-grid">
        <article className="panel inventory-panel">
          <div className="panel-heading">
            <div>
              <h2>Distribuição do estoque</h2>
              <p>Situação atual das motocicletas</p>
            </div>
            <Bike size={21} />
          </div>
          {[
            { name: 'Disponíveis', value: data.available, color: 'gold' },
            { name: 'Reservadas', value: data.reserved, color: 'blue' },
            { name: 'Vendidas', value: data.sold, color: 'green' }
          ].map(item => (
            <div className="inventory-row" key={item.name}>
              <div className="inventory-label">
                <span><i className={`dot ${item.color}`} />{item.name}</span>
                <strong>{item.value}</strong>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${item.color}`}
                  style={{ width: `${data.total ? item.value / data.total * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
          <Link to="/motocicletas" className="text-link">
            Consultar estoque <ArrowUpRight size={16} />
          </Link>
        </article>

        <article className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Ações rápidas</h2>
              <p>Acesse as principais operações</p>
            </div>
          </div>
          <Link to="/motocicletas?novo=1" className="quick-action">
            <div className="quick-icon"><Plus size={20} /></div>
            <div><strong>Cadastrar motocicleta</strong><span>Adicionar unidade ao estoque</span></div>
            <ArrowUpRight size={17} />
          </Link>
          <Link to="/vendas" className="quick-action">
            <div className="quick-icon"><TrendingUp size={20} /></div>
            <div><strong>Registrar venda</strong><span>Registrar uma negociação</span></div>
            <ArrowUpRight size={17} />
          </Link>
        </article>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Vendas recentes</h2>
            <p>Últimas operações registradas</p>
          </div>
          <Link to="/vendas" className="text-link">Ver histórico <ArrowUpRight size={16} /></Link>
        </div>
        {data.recentSales.length === 0 ? (
          <div className="empty-state">
            <ShoppingBag size={30} />
            <strong>Nenhuma venda registrada</strong>
            <span>As vendas realizadas aparecerão aqui.</span>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>Motocicleta</th><th>Data</th><th>Pagamento</th><th>Valor</th></tr>
              </thead>
              <tbody>
                {data.recentSales.map(sale => (
                  <tr key={sale._id}>
                    <td><strong>{sale.motorcycleName}</strong></td>
                    <td>{date(sale.saleDate)}</td>
                    <td>{sale.paymentMethod}</td>
                    <td className="table-money">{money(sale.salePrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}