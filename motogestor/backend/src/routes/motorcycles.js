import { Router } from 'express'
import Motorcycle from '../models/Motorcycle.js'
import Sale from '../models/Sale.js'
import { motorcycleSchema } from '../utils/validators.js'

const router = Router()
const statuses = ['disponivel', 'reservada', 'vendida']
const notFound = { message: 'Moto não encontrada' }

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim().slice(0, 60)
    const status = String(req.query.status || '')
    const filter = {}

    if (statuses.includes(status)) filter.status = status

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')

      filter.$or = [
        { brand: regex },
        { model: regex },
        { color: regex },
        { plate: regex }
      ]
    }

    const motorcycles = await Motorcycle.find(filter).sort({ createdAt: -1 }).limit(1000)
    res.json(motorcycles)
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const motorcycle = await Motorcycle.findById(req.params.id)

    if (!motorcycle) return res.status(404).json(notFound)

    res.json(motorcycle)
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const data = motorcycleSchema.parse(req.body)

    if (data.status === 'vendida') {
      return res.status(400).json({
        message: 'Para marcar uma moto como vendida, use o registro de venda'
      })
    }

    const motorcycle = await Motorcycle.create(data)
    res.status(201).json(motorcycle)
  } catch (error) {
    next(error)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    const data = motorcycleSchema.parse(req.body)

    if (data.status === 'vendida') {
      return res.status(400).json({
        message: 'Para marcar uma moto como vendida, use o registro de venda'
      })
    }

    const current = await Motorcycle.findById(req.params.id)

    if (!current) return res.status(404).json(notFound)

    if (current.status === 'vendida') {
      return res.status(409).json({ message: 'Motos vendidas não podem ser editadas' })
    }

    Object.assign(current, data)
    await current.save()

    res.json(current)
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const motorcycle = await Motorcycle.findById(req.params.id)

    if (!motorcycle) return res.status(404).json(notFound)

    if (motorcycle.status !== 'disponivel') {
      return res.status(409).json({
        message: 'Só é possível excluir motos com a situação disponível'
      })
    }

    const hasSale = await Sale.exists({ motorcycle: motorcycle._id })

    if (hasSale) {
      return res.status(409).json({
        message: 'Esta moto tem histórico de venda e não pode ser excluída'
      })
    }

    await motorcycle.deleteOne()
    res.json({ message: 'Moto excluída com sucesso' })
  } catch (error) {
    next(error)
  }
})

export default router
