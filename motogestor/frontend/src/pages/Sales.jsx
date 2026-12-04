import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CircleDollarSign, Download, Plus, Receipt, TrendingUp } from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import SalesLedger from '../components/SalesLedger'
import { money, paymentLabels } from '../utils/format'
import { getErrorMessage } from '../utils/errors'
import { csvNumber, downloadCsv } from '../utils/csv'

const today = () => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export default function Sales() {
  const [sales, setSales] = useState([])
  const [available, setAvailable] = useState([])
  const [modal, setModal] = useState(false)
  const [motorcycleId, setMotorcycleId] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('pix')
  const [saleDate, setSaleDate] = useState(today)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dateStart, setDateStart] = useState('')
  const [dateEnd, setDateEnd] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  async function load() {
    try {
      const [salesResponse, motorcyclesResponse] = await Promise.all([
        api.get('/sales'),
        api.get('/motorcycles')
      ])
      setSales(salesResponse.data)
      setAvailable(motorcyclesResponse.data.filter(item => item.status !== 'vendida'))
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível carregar as vendas.'))
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (searchParams.get('novo') === '1') {
      openModal()
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  function openModal() {
    setError('')
    setSaleDate(today())
    setModal(true)
  }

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
      setError(getErrorMessage(err, 'Não foi possível registrar a venda.'))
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

  function exportCsv() {
    downloadCsv(
      'vendas-motogestor.csv',
      ['Data', 'Moto', 'Pagamento', 'Valor (R$)', 'Observações'],
      filtered.map(sale => [
        new Date(sale.saleDate).toLocaleDateString('pt-BR'),
        sale.motorcycleName,
        paymentLabels[sale.paymentMethod] || sale.paymentMethod,
        csvNumber(sale.salePrice),
        sale.notes
      ])
    )
  }

  const ticket = filtered.length ? total / filtered.length : 0

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Vendas</h1>
          <p className="sub">Histórico das negociações e totais por período.</p>
        </div>
        <div className="head-actions">
          <button className="secondary-button" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download size={18} /> Exportar planilha
          </button>
          <button className="primary-button" onClick={openModal}>
            <Plus size={18} /> Registrar venda
          </button>
        </div>
      </header>

      <section className="stats" aria-label="Totais do período">
        <article className="card stat">
          <span className="kpi-icon"><CircleDollarSign size={22} /></span>
          <span>Total vendido</span>
          <strong>{money(total)}</strong>
        </article>
        <article className="card stat">
          <span className="kpi-icon"><Receipt size={22} /></span>
          <span>Vendas</span>
          <strong>{filtered.length}</strong>
        </article>
        <article className="card stat">
          <span className="kpi-icon"><TrendingUp size={22} /></span>
          <span>Ticket médio</span>
          <strong>{money(ticket)}</strong>
        </article>
      </section>

      <section className="card toolbar dates">
        <div className="form-field">
          <label htmlFor="date-start">De</label>
          <input id="date-start" type="date" value={dateStart} max={dateEnd || undefined} onChange={event => setDateStart(event.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="date-end">Até</label>
          <input id="date-end" type="date" value={dateEnd} min={dateStart || undefined} onChange={event => setDateEnd(event.target.value)} />
        </div>
        <button className="secondary-button" onClick={() => {
          setDateStart('')
          setDateEnd('')
        }}>
          Limpar período
        </button>
      </section>

      {error && !modal && (
        <div className="error-message" role="alert">
          {error} <button className="text-button" onClick={load}>Tentar de novo</button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card empty">
          <p>Nenhuma venda neste período.</p>
          <p className="empty-hint">Quando você registrar uma venda, ela aparece aqui.</p>
        </div>
      ) : (
        <section className="card">
          <SalesLedger sales={filtered} />
        </section>
      )}

      {modal && (
        <Modal title="Registrar venda" onClose={() => setModal(false)}>
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-field full-field">
                <label htmlFor="sale-moto">Moto *</label>
                <select id="sale-moto" value={motorcycleId} onChange={event => {
                  setMotorcycleId(event.target.value)
                  const item = available.find(m => m._id === event.target.value)
                  setSalePrice(item ? String(item.price) : '')
                }} required>
                  <option value="">Selecione uma moto</option>
                  {available.map(item => (
                    <option key={item._id} value={item._id}>
                      {item.brand} {item.model}, {item.year}{item.plate ? `, ${item.plate}` : ''}
                      {item.status === 'reservada' ? ' (reservada)' : ''}
                    </option>
                  ))}
                </select>
                {available.length === 0 && (
                  <span className="field-help">Não há motos à venda. Cadastre uma no estoque.</span>
                )}
              </div>
              {selected && (
                <div className="selected-vehicle full-field">
                  <span>Preço cadastrado</span>
                  <strong>{money(selected.price)}</strong>
                </div>
              )}
              <div className="form-field">
                <label htmlFor="sale-price">Valor da venda (R$) *</label>
                <input id="sale-price" type="number" min="0.01" step="0.01" value={salePrice} onChange={event => setSalePrice(event.target.value)} required />
              </div>
              <div className="form-field">
                <label htmlFor="sale-date">Data da venda *</label>
                <input id="sale-date" type="date" value={saleDate} max={today()} onChange={event => setSaleDate(event.target.value)} required />
              </div>
              <div className="form-field full-field">
                <label htmlFor="sale-payment">Forma de pagamento *</label>
                <select id="sale-payment" value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}>
                  {Object.entries(paymentLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="form-field full-field">
                <label htmlFor="sale-notes">Observações</label>
                <textarea id="sale-notes" value={notes} onChange={event => setNotes(event.target.value)} maxLength={500} placeholder="Opcional" />
              </div>
            </div>
            {error && <div className="error-message" role="alert">{error}</div>}
            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancelar</button>
              <button className="primary-button" disabled={loading || available.length === 0}>
                {loading ? 'Registrando...' : 'Confirmar venda'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
