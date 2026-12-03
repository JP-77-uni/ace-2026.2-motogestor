import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'
import { ZodError } from 'zod'
import { connectDatabase } from './config/database.js'
import User from './models/User.js'
import authRoutes from './routes/auth.js'
import motorcycleRoutes from './routes/motorcycles.js'
import salesRoutes from './routes/sales.js'
import dashboardRoutes from './routes/dashboard.js'
import { authenticate } from './middleware/auth.js'

const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: process.env.FRONTEND_URL }))
app.use(express.json({ limit: '20kb' }))

app.use(
  '/api/auth/login',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false
  })
)

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/motorcycles', authenticate, motorcycleRoutes)
app.use('/api/sales', authenticate, salesRoutes)
app.use('/api/dashboard', authenticate, dashboardRoutes)

app.use((error, req, res, next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Verifique os campos informados',
      errors: error.issues
    })
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Já existe um registro com essa identificação'
    })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Identificador inválido' })
  }

  console.error(error)

  res.status(500).json({
    message: 'Não foi possível concluir a operação'
  })
})

const port = process.env.PORT || 5000

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET precisa ter pelo menos 32 caracteres')
  }

  await connectDatabase()

  const email = process.env.ADMIN_EMAIL.toLowerCase()
  const existing = await User.findOne({ email })

  if (!existing) {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)

    await User.create({
      name: process.env.ADMIN_NAME,
      email,
      password
    })
  }

  app.listen(port, () => {
    console.log(`MotoGestor disponível na porta ${port}`)
  })
}

start().catch(error => {
  console.error(error)
  process.exit(1)
})