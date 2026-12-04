import { Router } from 'express'
import Motorcycle from '../models/Motorcycle.js'
import Sale from '../models/Sale.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const [total, available, reserved, sold, sales, recentSales] =
      await Promise.all([
        Motorcycle.countDocuments(),
        Motorcycle.countDocuments({ status: 'disponivel' }),
        Motorcycle.countDocuments({ status: 'reservada' }),
        Motorcycle.countDocuments({ status: 'vendida' }),
       Sale.aggregate([
          {
            $group: {
              _id: null,
              revenue: { $sum: '$salePrice' },
              count: { $sum: 1 }
            }
          }
        ]),
        Sale.find().sort({ saleDate: -1 }).limit(5).lean()
      ])

    res.json({
      total,
      available,
      reserved,
      sold,
      revenue: Math.round((sales[0]?.revenue || 0) * 100) / 100,
      salesCount: sales[0]?.count || 0,
      recentSales
    })
  } catch (error) {
    next(error)
  }
})

export default router