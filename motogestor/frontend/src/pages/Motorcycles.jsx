import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, LayoutGrid, List, Plus, Search } from 'lucide-react'
import api from '../services/api'
import MotorcycleCard from '../components/MotorcycleCard'
import MotorcycleForm from '../components/MotorcycleForm'
import Modal from '../components/Modal'
import Plate from '../components/Plate'
import Status, { statusLabels } from '../components/Status'
import { money } from '../utils/format'
import { getErrorMessage } from '../utils/errors'
import { csvNumber, downloadCsv } from '../utils/csv'

const plain = value =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const tabs = [
  { value: '', label: 'Todas' },
  { value: 'disponivel', label: 'Disponíveis' },
  { value: 'reservada', label: 'Reservadas' },
  { value: 'vendida', label: 'Vendidas' }
]

function savedView() {
  try {
    return localStorage.getItem('motogestor_view') === 'list' ? 'list' : 'cards'
  } catch {
    return 'cards'
  }
}

export default function Motorcycles() {
  const [motorcycles, setMotorcycles] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState(savedView)
  const [editing, setEditing] = useState(null)
  const [modal, setModal] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  async function load() {
    setLoading(true)
    try {
      const { data } = await api.get('/motorcycles')
      setMotorcycles(data)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível carregar o estoque.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (searchParams.get('novo') === '1') {
      setEditing(null)
      setModal(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  function changeView(next) {
    setView(next)
    try {
      localStorage.setItem('motogestor_view', next)
    } catch {
      // sem armazenamento local, a escolha vale só nesta visita
    }
  }

  const counts = useMemo(() => {
    const result = { '': motorcycles.length, disponivel: 0, reservada: 0, vendida: 0 }
    motorcycles.forEach(item => { result[item.status] += 1 })
    return result
  }, [motorcycles])

  const visible = useMemo(() => {
    const words = plain(search).split(/\s+/).filter(Boolean)
    return motorcycles.filter(item => {
      if (status && item.status !== status) return false
      const text = plain(`${item.brand} ${item.model} ${item.color} ${item.plate} ${item.year}`)
      return words.every(word => text.includes(word))
    })
  }, [motorcycles, search, status])

  async function save(data) {
    if (editing) {
      await api.put(`/motorcycles/${editing._id}`, data)
    } else {
      await api.post('/motorcycles', data)
    }
    await load()
  }

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/motorcycles/${toDelete._id}`)
      setToDelete(null)
      await load()
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Não foi possível excluir.'))
    } finally {
      setDeleting(false)
    }
  }

  function openNew() {
    setEditing(null)
    setModal(true)
  }

  function openEdit(item) {
    setEditing(item)
    setModal(true)
  }

  function askDelete(item) {
    setDeleteError('')
    setToDelete(item)
  }

  function exportCsv() {
    downloadCsv(
      'estoque-motogestor.csv',
      ['Fabricante', 'Modelo', 'Ano', 'Cor', 'Placa', 'Chassi', 'Situação', 'Preço (R$)'],
      visible.map(item => [
        item.brand, item.model, item.year, item.color,
        item.plate, item.chassis, statusLabels[item.status], csvNumber(item.price)
      ])
    )
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Estoque</h1>
          <p className="sub">Cadastre, consulte e acompanhe cada moto da loja.</p>
        </div>
        <div className="head-actions">
          <button className="secondary-button" onClick={exportCsv} disabled={visible.length === 0}>
            <Download size={18} /> Exportar planilha
          </button>
          <button className="primary-button" onClick={openNew}>
            <Plus size={18} /> Cadastrar moto
          </button>
        </div>
      </header>

      <section className="card toolbar">
        <div className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Buscar moto"
            placeholder="Buscar por moto, placa, cor ou ano"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>
        <div className="tabs" role="group" aria-label="Filtrar por situação">
          {tabs.map(tab => (
            <button
              key={tab.value}
              className="tab"
              aria-pressed={status === tab.value}
              onClick={() => setStatus(tab.value)}
            >
              {tab.label} <span className="tab-count">{counts[tab.value]}</span>
            </button>
          ))}
        </div>
        <div className="view-toggle" role="group" aria-label="Modo de exibição">
          <button aria-pressed={view === 'cards'} aria-label="Ver em cartões" title="Cartões" onClick={() => changeView('cards')}>
            <LayoutGrid size={18} />
          </button>
          <button aria-pressed={view === 'list'} aria-label="Ver em lista" title="Lista" onClick={() => changeView('list')}>
            <List size={18} />
          </button>
        </div>
      </section>

      {error && (
        <div className="error-message" role="alert">
          {error} <button className="text-button" onClick={load}>Tentar de novo</button>
        </div>
      )}

      {loading && motorcycles.length === 0 ? (
        <div className="moto-grid" aria-label="Carregando estoque">
          {[1, 2, 3].map(n => <div key={n} className="card skeleton" />)}
        </div>
      ) : visible.length === 0 && !error ? (
        <div className="card empty">
          <p>{motorcycles.length === 0 ? 'Nenhuma moto cadastrada.' : 'Nenhuma moto encontrada.'}</p>
          <p className="empty-hint">
            {motorcycles.length === 0
              ? 'Cadastre a primeira moto para começar.'
              : 'Mude a busca ou o filtro de situação.'}
          </p>
          {motorcycles.length === 0 && (
            <button className="primary-button" onClick={openNew}>Cadastrar moto</button>
          )}
        </div>
      ) : view === 'cards' ? (
        <>
          <p className="count-line"><strong>{visible.length}</strong> {visible.length === 1 ? 'moto' : 'motos'}</p>
          <div className="moto-grid">
            {visible.map(item => (
              <MotorcycleCard key={item._id} item={item} onEdit={openEdit} onDelete={askDelete} />
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="count-line"><strong>{visible.length}</strong> {visible.length === 1 ? 'moto' : 'motos'}</p>
          <ul className="card stock-list">
            {visible.map(item => (
              <li className="stock-row" key={item._id}>
                <div className="stock-plate"><Plate value={item.plate} /></div>
                <div className="stock-info">
                  <strong>{item.brand} {item.model}</strong>
                  <span>{item.year}, {item.color}</span>
                </div>
                <div className="stock-status"><Status value={item.status} /></div>
                <span className="price stock-price">{money(item.price)}</span>
                <div className="stock-actions">
                  {item.status !== 'vendida' && (
                    <button className="mini-button" onClick={() => openEdit(item)}>Editar</button>
                  )}
                  {item.status === 'disponivel' && (
                    <button className="mini-button danger" onClick={() => askDelete(item)}>Excluir</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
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

      {toDelete && (
        <Modal title="Excluir moto?" onClose={() => setToDelete(null)} narrow>
          <p className="confirm-text">
            {toDelete.brand} {toDelete.model}
            {toDelete.plate ? ` (${toDelete.plate})` : ''} sai do estoque. Isso não pode ser desfeito.
          </p>
          {deleteError && <div className="error-message" role="alert">{deleteError}</div>}
          <div className="modal-actions">
            <button className="secondary-button" onClick={() => setToDelete(null)}>Cancelar</button>
            <button className="danger-button" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Excluindo...' : 'Excluir moto'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
