export const money = value =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)

export const paymentLabels = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  cartao: 'Cartão',
  financiamento: 'Financiamento',
  outro: 'Outro'
}

export function dateParts(value) {
  const d = new Date(value)
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
    year: d.getFullYear(),
    iso: d.toISOString()
  }
}
