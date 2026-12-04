const palette = [
  ['vermelh', '#d62839'],
  ['vinho', '#7b1e3a'],
  ['bord', '#7b1e3a'],
  ['azul', '#2563eb'],
  ['pret', '#262e3a'],
  ['branc', '#f4f6fa'],
  ['prata', '#a7b1c0'],
  ['cinza', '#8a94a3'],
  ['grafite', '#4b5563'],
  ['verde', '#1f9d55'],
  ['amarel', '#f5c518'],
  ['laranja', '#f97316'],
  ['marrom', '#7a4b2a'],
  ['rosa', '#ec4899'],
  ['rox', '#7c3aed'],
  ['dourad', '#c99a2e'],
  ['bege', '#d6c3a3']
]

export function colorFromName(name) {
  const text = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

  const found = palette.find(([key]) => text.includes(key))
  return found ? found[1] : '#5b7fb5'
}
