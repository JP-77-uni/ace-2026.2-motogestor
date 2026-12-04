import test from 'node:test'
import assert from 'node:assert/strict'
import { motorcycleSchema, saleSchema } from '../src/utils/validators.js'

const valid = {
  brand: 'Honda',
  model: 'CG 160 Fan',
  year: 2022,
  color: 'Vermelha',
  price: '14500.50'
}

test('aceita uma moto válida e preenche os opcionais', () => {
  const data = motorcycleSchema.parse(valid)
  assert.equal(data.price, 14500.5)
  assert.equal(data.plate, '')
  assert.equal(data.chassis, '')
})

test('normaliza a placa (maiúsculas, sem hífen nem espaço)', () => {
  assert.equal(motorcycleSchema.parse({ ...valid, plate: 'abc-1d23' }).plate, 'ABC1D23')
  assert.equal(motorcycleSchema.parse({ ...valid, plate: ' abc 1234 ' }).plate, 'ABC1234')
})

test('recusa placa inválida com mensagem em português', () => {
  const result = motorcycleSchema.safeParse({ ...valid, plate: 'AB12' })
  assert.equal(result.success, false)
  assert.match(result.error.issues[0].message, /Placa inválida/)
})

test('recusa preço zero, negativo e acima do limite', () => {
  for (const price of ['0', '-5', '99999999']) {
    assert.equal(motorcycleSchema.safeParse({ ...valid, price }).success, false, price)
  }
})

test('recusa ano muito antigo ou muito no futuro', () => {
  assert.equal(motorcycleSchema.safeParse({ ...valid, year: 1900 }).success, false)
  assert.equal(motorcycleSchema.safeParse({ ...valid, year: 2100 }).success, false)
})

test('campos obrigatórios vazios dão mensagem clara', () => {
  const result = motorcycleSchema.safeParse({ ...valid, brand: '   ' })
  assert.equal(result.success, false)
  assert.equal(result.error.issues[0].message, 'Fabricante é obrigatório')
})

const sale = {
  motorcycleId: 'a'.repeat(24),
  salePrice: 9900,
  paymentMethod: 'pix',
  saleDate: new Date().toISOString()
}

test('aceita uma venda válida', () => {
  assert.equal(saleSchema.parse(sale).notes, '')
})

test('recusa venda com data no futuro, id inválido e pagamento desconhecido', () => {
  const future = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
  assert.equal(saleSchema.safeParse({ ...sale, saleDate: future }).success, false)
  assert.equal(saleSchema.safeParse({ ...sale, motorcycleId: '123' }).success, false)
  assert.equal(saleSchema.safeParse({ ...sale, paymentMethod: 'cheque' }).success, false)
})
