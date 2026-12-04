import { Pencil, Trash2 } from 'lucide-react'
import MotoArt from './MotoArt'
import Plate from './Plate'
import Status from './Status'
import { colorFromName } from '../utils/colors'
import { money } from '../utils/format'

export default function MotorcycleCard({ item, onEdit, onDelete }) {
  const hex = colorFromName(item.color)
  const canEdit = item.status !== 'vendida' && onEdit
  const canDelete = item.status === 'disponivel' && onDelete

  return (
    <article className={`card moto-card is-${item.status}`} style={{ '--tint': hex }}>
      <div className="moto-art">
        <Status value={item.status} />
        <MotoArt color={hex} />
        <div className="moto-plate"><Plate value={item.plate} /></div>
      </div>
      <div className="moto-body">
        <h3>{item.brand} {item.model}</h3>
        <div className="moto-chips">
          <span className="chip">{item.year}</span>
          <span className="chip"><i className="color-dot" style={{ background: hex }} />{item.color}</span>
        </div>
        <div className="moto-foot">
          <span className="price">{money(item.price)}</span>
          <div className="moto-actions">
            {canEdit && (
              <button className="mini-button" onClick={() => onEdit(item)}>
                <Pencil size={14} /> Editar
              </button>
            )}
            {canDelete && (
              <button className="mini-button danger" onClick={() => onDelete(item)}>
                <Trash2 size={14} /> Excluir
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
