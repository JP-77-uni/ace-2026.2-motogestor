import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Plus,
  Search,
  Bike,
  Pencil,
  Trash2,
  X,
  Filter
} from 'lucide-react'
import api from '../services/api'
import MotorcycleForm from '../components/MotorcycleForm'

const money = value => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
}).format(value || 0)

const statusLabels = {
  disponivel: 'Disponível',
  reservada: 'Reservada',
  vendida: 'Vendida'
}

export default function Motorcycles() {
  const [motorcycles, setMotorcycles] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState(null)
  const [modal, setModal] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  async function load() {
    setLoading(true)
    try {
      const { data } = await api.get('/motorcycles', {
        params: { search, status }
      })
      setMotorcycles(data)
      setError('')
    } catch {
      setError('Não foi possível carregar o estoque.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [search, status])

  useEffect(() => {
    if (searchParams.get('novo') === '1') {
      setEditing(null)
      setModal(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  async function save(data) {
    if (editing) {
      await api.put(`/motorcycles/${editing._id}`, data)
    } else {
      await api.post('/motorcycles', data)
    }
    await load()
  }

  async function remove(id) {
    if (!window.confirm('Deseja realmente excluir esta motocicleta?')) return
    try {
      await api.delete(`/motorcycles/${id}`)
      await load()
    } catch (err) {
      window.alert(err.response?.data?.message || 'Não foi possível excluir.')
    }
  }

  function openEdit(item) {
    setEditing(item)
    setModal(true)
  }

  return (
    <div className="listing-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CONTROLE DE VEÍCULOS</span>
          <h1>Estoque de motocicletas</h1>
          <p>Cadastre, consulte e organize as unidades da empresa.</p>
        </div>
        <button className="primary-button" onClick={() => {
          setEditing(null)
          setModal(true)
        }}>
          <Plus size={18} /> Nova motocicleta
        </button>
      </div>

      <section className="panel filters-panel">
        <div className="search-box">
          <Search size={19} />
          <input
            placeholder="Buscar por fabricante, modelo, cor ou placa..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          {search && <button onClick={() => setSearch('')}><X size={16} /></button>}
        </div>
        <div className="filter-select">
          <Filter size={17} />
          <select value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">Todas as situações</option>
            <option value="disponivel">Disponíveis</option>
            <option value="reservada">Reservadas</option>
            <option value="vendida">Vendidas</option>
          </select>
        </div>
      </section>

      <div className="list-summary">
        <span><strong>{motorcycles.length}</strong> motocicletas encontradas</span>
        <span>Dados do estoque</span>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Carregando estoque...</div>
      ) : motorcycles.length === 0 ? (
        <div className="empty-state panel">
          <Bike size={38} />
          <strong>Nenhuma motocicleta encontrada</strong>
          <span>Cadastre uma unidade ou altere os filtros de pesquisa.</span>
          <button className="primary-button" onClick={() => setModal(true)}>
            <Plus size={17} /> Cadastrar motocicleta
          </button>
        </div>
      ) : (
        <div className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Motocicleta</th>
                  <th>Ano</th>
                  <th>Cor</th>
                  <th>Preço</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {motorcycles.map(item => (
                  <tr key={item._id}>
                    <td>
                      <div className="vehicle-cell">
                        <div className="vehicle-icon"><Bike size={20} /></div>
                        <div>
                          <strong>{item.brand} {item.model}</strong>
                          <span>{item.plate || 'Sem placa cadastrada'}</span>
                        </div>
                      </div>
                    </td>
                    <td>{item.year}</td>
                    <td>{item.color}</td>
                    <td className="table-money">{money(item.price)}</td>
                    <td><span className={`status status-${item.status}`}>{statusLabels[item.status]}</span></td>
                    <td>
                      <div className="table-actions">
                        {item.status !== 'vendida' && (
                          <button className="icon-button" title="Editar" onClick={() => openEdit(item)}>
                            <Pencil size={17} />
                          </button>
                        )}
                        {item.status === 'disponivel' && (
                          <button className="icon-button danger-icon" title="Excluir" onClick={() => remove(item._id)}>
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <MotorcycleForm
          motorcycle={editing}
          onClose={() => {
            setModal(false)
            setEditing(null)
          }}
          onSave={save}
        />
      )}
    </div>
  )
}