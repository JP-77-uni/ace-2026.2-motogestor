import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

const initial = {
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
  price: '',
  plate: '',
  chassis: '',
  description: '',
  status: 'disponivel'
}

export default function MotorcycleForm({ motorcycle, onClose, onSave }) {
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (motorcycle) {
      setForm({
        ...initial,
        ...motorcycle,
        price: String(motorcycle.price)
      })
    } else {
      setForm(initial)
    }
  }, [motorcycle])

  function update(event) {
    setForm(current => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSave({
        ...form,
        year: Number(form.year),
        price: Number(form.price)
      })
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível salvar o cadastro.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <div className="modal-card">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">GESTÃO DE ESTOQUE</span>
            <h2>{motorcycle ? 'Editar motocicleta' : 'Nova motocicleta'}</h2>
          </div>
          <button className="icon-button" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Fabricante *</label>
              <input name="brand" value={form.brand} onChange={update} placeholder="Ex.: Honda" required maxLength={60} />
            </div>
            <div className="form-field">
              <label>Modelo *</label>
              <input name="model" value={form.model} onChange={update} placeholder="Ex.: CG 160 Fan" required maxLength={80} />
            </div>
            <div className="form-field">
              <label>Ano *</label>
              <input type="number" name="year" value={form.year} onChange={update} min="1900" max="2100" required />
            </div>
            <div className="form-field">
              <label>Cor *</label>
              <input name="color" value={form.color} onChange={update} placeholder="Ex.: Vermelha" required maxLength={40} />
            </div>
            <div className="form-field">
              <label>Preço de venda (R$) *</label>
              <input type="number" name="price" value={form.price} onChange={update} min="0.01" step="0.01" placeholder="0,00" required />
            </div>
            <div className="form-field">
              <label>Placa</label>
              <input name="plate" value={form.plate} onChange={update} placeholder="Opcional" maxLength={10} />
            </div>
            <div className="form-field full-field">
              <label>Chassi</label>
              <input name="chassis" value={form.chassis} onChange={update} placeholder="Opcional" maxLength={40} />
            </div>
            <div className="form-field full-field">
              <label>Descrição</label>
              <textarea name="description" value={form.description} onChange={update} placeholder="Informações adicionais sobre a motocicleta" maxLength={500} />
            </div>
            <div className="form-field full-field">
              <label>Situação</label>
              <select name="status" value={form.status} onChange={update}>
                <option value="disponivel">Disponível</option>
                <option value="reservada">Reservada</option>
              </select>
            </div>
          </div>
          {error && <div className="error-message">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancelar</button>
            <button className="primary-button" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar motocicleta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}