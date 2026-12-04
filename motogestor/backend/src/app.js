import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'
import { parseOrigins } from './config/env.js'
import authRoutes from './routes/auth.js'
import motorcycleRoutes from './routes/motorcycles.js'
import salesRoutes from './routes/sales.js'
import dashboardRoutes from './routes/dashboard.js'
import { authenticate } from './middleware/auth.js'
import { errorHandler, notFound } from './middleware/errors.js'

function limiter(limit, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ message })
  })
}

export function createApp() {
  const app = express()
  const origins = parseOrigins(process.env.FRONTEND_URL)

  if (process.env.TRUST_PROXY) {
    app.set('trust proxy', Number(process.env.TRUST_PROXY))
  }

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({ origin: origins.length > 0 ? origins : false }))
  app.use(express.json({ limit: '20kb' }))

  app.use(
    '/api/auth/login',
    limiter(10, 'Muitas tentativas de login. Aguarde alguns minutos e tente de novo.')
  )
  app.use(
    '/api',
    limiter(1000, 'Muitas requisições em pouco tempo. Aguarde um instante e tente de novo.')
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

  app.use(notFound)
  app.use(errorHandler)

  return app
}
