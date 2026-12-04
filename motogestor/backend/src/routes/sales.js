import { Router } from 'express'
import Motorcycle from '../models/Motorcycle.js'
import Sale from '../models/Sale.js'
import { saleSchema } from '../utils/validators.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const { start, end } = req.query
    const filter = {}

    if (start || end) {
      filter.saleDate = {}

      if (start) filter.saleDate.$gte = new Date(`${start}T00:00:00.000`)
      if (end) filter.saleDate.$lte = new Date(`${end}T23:59:59.999`)
    }

    const sales = await Sale.find(filter)
      .populate('motorcycle', 'brand model year color plate')
      .sort({ saleDate: -1 })
      .limit(1000)

    res.json(sales)
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const data = saleSchema.parse(req.body)

    const motorcycle = await Motorcycle.findOneAndUpdate(
      { _id: data.motorcycleId, status: { $in: ['disponivel', 'reservada'] } },
      { $set: { status: 'vendida' } },
      { new: true }
    )

    if (!motorcycle) {
      return res.status(409).json({
        message: 'Esta moto não está disponível ou já foi vendida'
      })
    }

    try {
      const sale = await Sale.create({
        motorcycle: motorcycle._id,
        motorcycleName: `${motorcycle.brand} ${motorcycle.model}`,
        salePrice: data.salePrice,
        paymentMethod: data.paymentMethod,
        saleDate: data.saleDate,
        notes: data.notes
      })

      return res.status(201).json(sale)
    } catch (error) {
      await Motorcycle.updateOne(
        { _id: motorcycle._id, status: 'vendida' },
        { $set: { status: 'disponivel' } }
      )

      throw error
    }
  } catch (error) {
    next(error)
  }
})

export default router
