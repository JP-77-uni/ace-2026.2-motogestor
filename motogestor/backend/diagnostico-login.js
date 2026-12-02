import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from './src/models/User.js'

async function main() {
  await mongoose.connect(process.env.MONGODB_URI)

  const email = process.env.ADMIN_EMAIL.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  const user = await User.findOne({ email }).select('+password')

  console.log('1. Conexão com MongoDB:', mongoose.connection.readyState === 1 ? 'OK' : 'FALHA')
  console.log('2. E-mail configurado:', Boolean(email))
  console.log('3. Usuário encontrado:', Boolean(user))
  console.log('4. Senha configurada:', Boolean(password))

  if (user) {
    console.log('5. E-mail corresponde:', user.email === email)
    console.log('6. Hash encontrado:', Boolean(user.password))
    console.log('7. Senha corresponde ao hash:', await bcrypt.compare(password, user.password))
  }
}

main()
  .catch(error => {
    console.error('ERRO:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect()
    }
  })
