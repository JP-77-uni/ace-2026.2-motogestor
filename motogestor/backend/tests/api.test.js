import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'

process.env.JWT_SECRET = 'segredo-de-teste-com-mais-de-trinta-e-dois-caracteres'
process.env.FRONTEND_URL = 'http://localhost:5173'

const { createApp } = await import('../src/app.js')

let server
let base
const token = jwt.sign({ id: 'teste', name: 'Teste' }, process.env.JWT_SECRET, { expiresIn: '1h' })
const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

before(async () => {
  server = createApp().listen(0)
  await new Promise(resolve => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}`
})

after(() => server.close())

test('health responde sem precisar de login', async () => {
  const res = await fetch(`${base}/api/health`)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'online')
})

test('rotas protegidas exigem login', async () => {
  for (const path of ['/api/motorcycles', '/api/sales', '/api/dashboard']) {
    const res = await fetch(base + path)
    assert.equal(res.status, 401, path)
  }
})

test('token inválido ou expirado é recusado', async () => {
  const expired = jwt.sign({ id: 'x' }, process.env.JWT_SECRET, { expiresIn: -10 })
  const res = await fetch(`${base}/api/dashboard`, { headers: { Authorization: `Bearer ${expired}` } })
  assert.equal(res.status, 401)
})

test('endereço desconhecido devolve JSON, não HTML', async () => {
  const res = await fetch(`${base}/api/nao-existe`)
  assert.equal(res.status, 404)
  assert.equal((await res.json()).message, 'Endereço não encontrado')
})

test('JSON malformado devolve 400 com mensagem', async () => {
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ quebrado'
  })
  assert.equal(res.status, 400)
  assert.match((await res.json()).message, /formato inválido/)
})

test('cadastro de moto inválido mostra o primeiro erro em português', async () => {
  const res = await fetch(`${base}/api/motorcycles`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ brand: '', model: 'CG', year: 2022, color: 'Preta', price: 1000 })
  })
  const body = await res.json()
  assert.equal(res.status, 400)
  assert.equal(body.message, 'Fabricante é obrigatório')
  assert.equal(body.errors[0].field, 'brand')
})

test('não deixa criar moto já como vendida', async () => {
  const res = await fetch(`${base}/api/motorcycles`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({
      brand: 'Honda', model: 'Biz', year: 2020, color: 'Preta', price: 9000, status: 'vendida'
    })
  })
  assert.equal(res.status, 400)
  assert.match((await res.json()).message, /registro de venda/)
})

test('venda sem moto selecionada é recusada antes de mexer no banco', async () => {
  const res = await fetch(`${base}/api/sales`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ salePrice: 100, paymentMethod: 'pix', saleDate: new Date().toISOString() })
  })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).message, 'Selecione uma moto')
})

test('CORS só libera o endereço configurado', async () => {
  const ok = await fetch(`${base}/api/health`, { headers: { Origin: 'http://localhost:5173' } })
  const bad = await fetch(`${base}/api/health`, { headers: { Origin: 'http://site-estranho.com' } })
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173')
  assert.equal(bad.headers.get('access-control-allow-origin'), null)
})
