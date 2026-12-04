import 'dotenv/config'
import mongoose from 'mongoose'
import { validateEnv } from './config/env.js'
import { connectDatabase } from './config/database.js'
import { ensureAdmin } from './config/admin.js'
import { createApp } from './app.js'

async function start() {
  validateEnv()
  await connectDatabase()
  await ensureAdmin()

  const port = Number(process.env.PORT) || 5000
  const server = createApp().listen(port, () => {
    console.log(`MotoGestor disponível na porta ${port}`)
  })

  server.on('error', error => {
    if (error.code === 'EADDRINUSE') {
      console.error(`\nA porta ${port} já está em uso. Feche o outro servidor ou mude o PORT no .env.\n`)
    } else {
      console.error(error)
    }
    process.exit(1)
  })

  async function shutdown(signal) {
    console.log(`\nEncerrando (${signal})...`)
    setTimeout(() => process.exit(1), 10000).unref()
    server.close(async () => {
      await mongoose.disconnect()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

process.on('unhandledRejection', error => {
  console.error('Erro não tratado:', error)
})

start().catch(error => {
  console.error(`\nNão foi possível iniciar: ${error.message}\n`)
  process.exit(1)
})
