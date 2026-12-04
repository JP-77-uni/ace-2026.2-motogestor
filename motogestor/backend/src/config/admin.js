import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { validateAdminEnv } from './env.js'

export async function ensureAdmin(env = process.env, users = User) {
  const email = String(env.ADMIN_EMAIL || '').trim().toLowerCase()

  if (email && (await users.findOne({ email }))) return

  if (!email && (await users.estimatedDocumentCount()) > 0) return

  validateAdminEnv(env)

  await users.create({
    name: env.ADMIN_NAME.trim(),
    email,
    password: await bcrypt.hash(env.ADMIN_PASSWORD, 12)
  })

  console.log('Administrador criado')
}
