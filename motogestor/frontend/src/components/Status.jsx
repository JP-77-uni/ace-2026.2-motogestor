export const statusLabels = {
  disponivel: 'Disponível',
  reservada: 'Reservada',
  vendida: 'Vendida'
}

export default function Status({ value }) {
  return <span className={`status status-${value}`}>{statusLabels[value] || value}</span>
}
