import { Router } from 'express'
import Motorcycle from '../models/Motorcycle.js'
import Sale from '../models/Sale.js'
import { motorcycleSchema } from '../utils/validators.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = '' } = req.query
    const filter = {}

    if (status) filter.status = status

    if (search) {
      const regex = new RegExp(
        String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      )

      filter.$or = [
        { brand: regex },
        { model: regex },
        { color: regex },
        { plate: regex }
      ]
    }

    const motorcycles = await Motorcycle.find(filter).sort({ createdAt: -1 })
    res.json(motorcycles)
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const motorcycle = await Motorcycle.findById(req.params.id)

    if (!motorcycle) {
      return res.status(404).json({ message: 'Motocicleta não encontrada' })
    }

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
        message: 'Utilize o registro de venda para marcar uma motocicleta como vendida'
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
    const current = await Motorcycle.findById(req.params.id)

    if (!current) {
      return res.status(404).json({ message: 'Motocicleta não encontrada' })
    }

    if (current.status === 'vendida') {
      return res.status(409).json({
        message: 'Motocicletas vendidas não podem ser editadas'
      })
    }

    if (data.status === 'vendida') {
      return res.status(400).json({
        message: 'Utilize o registro de venda para marcar uma motocicleta como vendida'
      })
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

    if (!motorcycle) {
      return res.status(404).json({ message: 'Motocicleta não encontrada' })
    }

    if (motorcycle.status !== 'disponivel') {
      return res.status(409).json({
        message: 'Somente motocicletas disponíveis podem ser excluídas'
      })
    }

    const hasSale = await Sale.exists({ motorcycle: motorcycle._id })

    if (hasSale) {
      return res.status(409).json({
        message: 'Esta motocicleta possui histórico comercial e não pode ser excluída'
      })
    }

    await motorcycle.deleteOne()
    res.json({ message: 'Motocicleta excluída com sucesso' })
  } catch (error) {
    next(error)
  }
})

export default router