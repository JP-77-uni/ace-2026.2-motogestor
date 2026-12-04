import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/models/User.js'

const [newPassword, emailArg] = process.argv.slice(2)
const email = String(emailArg || process.env.ADMIN_EMAIL || '').trim().toLowerCase()

async function main() {
  if (!newPassword || newPassword.length < 8) {
    throw new Error('Informe a nova senha (mínimo 8 caracteres). Exemplo: npm run admin:senha -- "NovaSenha2026"')
  }

  if (!email) {
    throw new Error('Informe o e-mail do usuário como segundo argumento ou defina ADMIN_EMAIL no .env.')
  }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })

  const user = await User.findOne({ email })

  if (!user) {
    throw new Error('Nenhum usuário encontrado com esse e-mail.')
  }

  user.password = await bcrypt.hash(newPassword, 12)
  await user.save()

  console.log('Senha alterada com sucesso.')
}

main()
  .catch(error => {
    console.error(`Erro: ${error.message}`)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
  })
