import test from 'node:test'
import assert from 'node:assert/strict'
import { ensureAdmin } from '../src/config/admin.js'

function fakeUsers(existing = []) {
  const created = []
  return {
    created,
    findOne: async ({ email }) => existing.find(user => user.email === email) || null,
    estimatedDocumentCount: async () => existing.length,
    create: async data => { created.push(data) }
  }
}

const env = { ADMIN_NAME: 'Admin', ADMIN_EMAIL: 'Admin@Loja.com', ADMIN_PASSWORD: 'SenhaForte2026' }

test('cria o administrador quando ainda não existe', async () => {
  const users = fakeUsers()
  await ensureAdmin(env, users)
  assert.equal(users.created.length, 1)
  assert.equal(users.created[0].email, 'admin@loja.com')
  assert.notEqual(users.created[0].password, env.ADMIN_PASSWORD)
})

test('não mexe em nada se o administrador já existe, mesmo com senha curta no .env', async () => {
  const users = fakeUsers([{ email: 'admin@loja.com' }])
  await ensureAdmin({ ...env, ADMIN_PASSWORD: 'curta' }, users)
  assert.equal(users.created.length, 0)
})

test('recusa criar o primeiro usuário com senha fraca', async () => {
  await assert.rejects(ensureAdmin({ ...env, ADMIN_PASSWORD: 'curta' }, fakeUsers()), /ADMIN_PASSWORD/)
})

test('sem variáveis de admin, segue normalmente se já há usuários', async () => {
  const users = fakeUsers([{ email: 'outro@loja.com' }])
  await ensureAdmin({}, users)
  assert.equal(users.created.length, 0)
})

test('sem variáveis de admin e sem usuários, explica o que fazer', async () => {
  await assert.rejects(ensureAdmin({}, fakeUsers()), /ADMIN_EMAIL/)
})
