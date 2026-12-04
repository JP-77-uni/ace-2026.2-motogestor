import test from 'node:test'
import assert from 'node:assert/strict'
import { parseOrigins, validateAdminEnv, validateEnv } from '../src/config/env.js'

const base = {
  MONGODB_URI: 'mongodb://127.0.0.1:27018/teste',
  JWT_SECRET: 'x'.repeat(40),
  FRONTEND_URL: 'http://localhost:5173'
}

test('aceita configuração completa', () => {
  assert.doesNotThrow(() => validateEnv(base))
})

test('avisa quais variáveis estão faltando', () => {
  assert.throws(() => validateEnv({ ...base, MONGODB_URI: '' }), /MONGODB_URI/)
})

test('recusa JWT_SECRET curto ou de exemplo', () => {
  assert.throws(() => validateEnv({ ...base, JWT_SECRET: 'curta' }), /JWT_SECRET/)
  assert.throws(
    () => validateEnv({ ...base, JWT_SECRET: 'COLOQUE_UMA_CHAVE_SECRETA_FORTE_AQUI_123456' }),
    /JWT_SECRET/
  )
})

test('aceita vários endereços do site, separados por vírgula', () => {
  assert.deepEqual(
    parseOrigins('http://localhost:5173, http://127.0.0.1:5173/'),
    ['http://localhost:5173', 'http://127.0.0.1:5173']
  )
})

test('exige senha de administrador forte ao criar o primeiro usuário', () => {
  const admin = { ADMIN_NAME: 'Admin', ADMIN_EMAIL: 'a@b.com', ADMIN_PASSWORD: 'curta' }
  assert.throws(() => validateAdminEnv(admin), /ADMIN_PASSWORD/)
  assert.throws(() => validateAdminEnv({ ...admin, ADMIN_EMAIL: 'sem-arroba' }), /ADMIN_EMAIL/)
  assert.doesNotThrow(() => validateAdminEnv({ ...admin, ADMIN_PASSWORD: 'SenhaForte2026' }))
})
