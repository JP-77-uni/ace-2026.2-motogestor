import { useEffect, useState } from 'react'
import { CalendarDays, CircleDollarSign, Plus, TrendingUp, X } from 'lucide-react'
import api from '../services/api'

const money = value => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
}).format(value || 0)

const date = value => new Date(value).toLocaleDateString('pt-BR')

const methods = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  cartao: 'Cartão',
  financiamento: 'Financiamento',
  outro: 'Outro'
}

export default function Sales() {
  const [sales, setSales] = useState([])
  const [available, setAvailable] = useState([])
  const [modal, setModal] = useState(false)
  const [motorcycleId, setMotorcycleId] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('pix')
  const [saleDate, setSaleDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dateStart, setDateStart] = useState('')
  const [dateEnd, setDateEnd] = useState('')

  async function load() {
    try {
      const [salesResponse, motorcyclesResponse] = await Promise.all([
        api.get('/sales'),
        api.get('/motorcycles', { params: { status: 'disponivel' } })
      ])
      setSales(salesResponse.data)
      setAvailable(motorcyclesResponse.data)
    } catch {
      setError('Não foi possível carregar os dados comerciais.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const selected = available.find(item => item._id === motorcycleId)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/sales', {
        motorcycleId,
        salePrice: Number(salePrice),
        paymentMethod,
        saleDate: new Date(`${saleDate}T12:00:00`).toISOString(),
        notes
      })
      setModal(false)
      setMotorcycleId('')
      setSalePrice('')
      setNotes('')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível registrar a venda.')
    } finally {
      setLoading(false)
    }
  }

  const filtered = sales.filter(sale => {
    const current = new Date(sale.saleDate)
    const start = dateStart ? new Date(`${dateStart}T00:00:00`) : null
    const end = dateEnd ? new Date(`${dateEnd}T23:59:59`) : null
    return (!start || current >= start) && (!end || current <= end)
  })

  const total = filtered.reduce((sum, sale) => sum + sale.salePrice, 0)

  return (
    <div className="sales-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">MOVIMENTAÇÃO COMERCIAL</span>
          <h1>Vendas</h1>
          <p>Registre negociações e acompanhe o histórico comercial.</p>
        </div>
        <button className="primary-button" onClick={() => {
          setError('')
          setModal(true)
        }}>
          <Plus size={18} /> Registrar venda
        </button>
      </div>

      <section className="stats-grid sales-stats">
        <article className="stat-card">
          <div className="stat-top"><span>Vendas no filtro</span><div className="stat-icon"><TrendingUp size={20} /></div></div>
          <strong className="stat-value">{filtered.length}</strong>
          <span className="stat-detail">Operações encontradas</span>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>Valor comercializado</span><div className="stat-icon"><CircleDollarSign size={20} /></div></div>
          <strong className="stat-value">{money(total)}</strong>
          <span className="stat-detail">Soma das vendas filtradas</span>
        </article>
      </section>

      <section className="panel filters-panel date-filters">
        <div className="date-filter">
          <CalendarDays size={17} />
          <label>De</label>
          <input type="date" value={dateStart} onChange={event => setDateStart(event.target.value)} />
        </div>
        <div className="date-filter">
          <label>Até</label>
          <input type="date" value={dateEnd} onChange={event => setDateEnd(event.target.value)} />
        </div>
        <button className="secondary-button" onClick={() => {
          setDateStart('')
          setDateEnd('')
        }}>Limpar período</button>
      </section>

      {error && !modal && <div className="error-message">{error}</div>}

      <section className="panel table-panel">
        <div className="panel-heading">
          <div><h2>Histórico de vendas</h2><p>Registros das negociações concluídas</p></div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <CircleDollarSign size={34} />
            <strong>Nenhuma venda neste período</strong>
            <span>Quando uma negociação for registrada, ela aparecerá aqui.</span>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Motocicleta</th><th>Data</th><th>Pagamento</th><th>Valor</th></tr></thead>
              <tbody>
                {filtered.map(sale => (
                  <tr key={sale._id}>
                    <td><strong>{sale.motorcycleName}</strong></td>
                    <td>{date(sale.saleDate)}</td>
                    <td>{methods[sale.paymentMethod] || sale.paymentMethod}</td>
                    <td className="table-money">{money(sale.salePrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal && (
        <div className="modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setModal(false)
        }}>
          <div className="modal-card">
            <div className="modal-heading">
              <div><span className="eyebrow">NOVA OPERAÇÃO</span><h2>Registrar venda</h2></div>
              <button className="icon-button" onClick={() => setModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-grid">
                <div className="form-field full-field">
                  <label>Motocicleta *</label>
                  <select value={motorcycleId} onChange={event => {
                    setMotorcycleId(event.target.value)
                    const item = available.find(m => m._id === event.target.value)
                    setSalePrice(item ? String(item.price) : '')
                  }} required>
                    <option value="">Selecione uma motocicleta</option>
                    {available.map(item => (
                      <option key={item._id} value={item._id}>{item.brand} {item.model} — {item.year}</option>
                    ))}
                  </select>
                  {available.length === 0 && <span className="field-help">Não existem motocicletas disponíveis para venda.</span>}
                </div>
                {selected && (
                  <div className="selected-vehicle full-field">
                    <span>Preço cadastrado</span>
                    <strong>{money(selected.price)}</strong>
                  </div>
                )}
                <div className="form-field">
                  <label>Valor da venda (R$) *</label>
                  <input type="number" min="0.01" step="0.01" value={salePrice} onChange={event => setSalePrice(event.target.value)} required />
                </div>
                <div className="form-field">
                  <label>Data da venda *</label>
                  <input type="date" value={saleDate} onChange={event => setSaleDate(event.target.value)} required />
                </div>
                <div className="form-field full-field">
                  <label>Forma de pagamento *</label>
                  <select value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}>
                    <option value="pix">Pix</option>
                    <option value="dinheiro">Dinheiro</option>
                    <option value="cartao">Cartão</option>
                    <option value="financiamento">Financiamento</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div className="form-field full-field">
                  <label>Observações</label>
                  <textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={500} placeholder="Observações comerciais opcionais" />
                </div>
              </div>
              {error && <div className="error-message">{error}</div>}
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancelar</button>
                <button className="primary-button" disabled={loading || available.length === 0}>
                  {loading ? 'Registrando...' : 'Confirmar venda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}