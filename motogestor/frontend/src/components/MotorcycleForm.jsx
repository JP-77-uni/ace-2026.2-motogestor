import { useEffect, useState } from 'react'
import Modal from './Modal'
import { getErrorMessage } from '../utils/errors'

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

const normalizers = {
  plate: value => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7),
  chassis: value => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 25)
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
    const { name, value } = event.target
    const normalize = normalizers[name]

    setForm(current => ({
      ...current,
      [name]: normalize ? normalize(value) : value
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
      setError(getErrorMessage(err, 'Não foi possível salvar o cadastro.'))
    } finally {
      setLoading(false)
    }
  }

  const maxYear = new Date().getFullYear() + 1

  return (
    <Modal title={motorcycle ? 'Editar moto' : 'Nova moto'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="brand">Fabricante *</label>
            <input id="brand" name="brand" value={form.brand} onChange={update} placeholder="Ex.: Honda" required maxLength={60} />
          </div>
          <div className="form-field">
            <label htmlFor="model">Modelo *</label>
            <input id="model" name="model" value={form.model} onChange={update} placeholder="Ex.: CG 160 Fan" required maxLength={80} />
          </div>
          <div className="form-field">
            <label htmlFor="year">Ano *</label>
            <input id="year" type="number" name="year" value={form.year} onChange={update} min="1950" max={maxYear} required />
          </div>
          <div className="form-field">
            <label htmlFor="color">Cor *</label>
            <input id="color" name="color" value={form.color} onChange={update} placeholder="Ex.: Vermelha" required maxLength={40} />
          </div>
          <div className="form-field">
            <label htmlFor="price">Preço de venda (R$) *</label>
            <input id="price" type="number" name="price" value={form.price} onChange={update} min="0.01" step="0.01" placeholder="0,00" required />
          </div>
          <div className="form-field">
            <label htmlFor="plate">Placa</label>
            <input id="plate" name="plate" value={form.plate} onChange={update} placeholder="ABC1D23" maxLength={7} autoComplete="off" />
          </div>
          <div className="form-field full-field">
            <label htmlFor="chassis">Chassi</label>
            <input id="chassis" name="chassis" value={form.chassis} onChange={update} placeholder="Opcional" maxLength={25} autoComplete="off" />
          </div>
          <div className="form-field full-field">
            <label htmlFor="description">Descrição</label>
            <textarea id="description" name="description" value={form.description} onChange={update} placeholder="Informações adicionais sobre a moto" maxLength={500} />
          </div>
          <div className="form-field full-field">
            <label htmlFor="status">Situação</label>
            <select id="status" name="status" value={form.status} onChange={update}>
              <option value="disponivel">Disponível</option>
              <option value="reservada">Reservada</option>
            </select>
          </div>
        </div>
        {error && <div className="error-message" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>Cancelar</button>
          <button className="primary-button" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar moto'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
