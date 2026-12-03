import { z } from 'zod'

export const motorcycleSchema = z.object({
  brand: z.string().trim().min(2).max(60),
  model: z.string().trim().min(1).max(80),
  year: z.coerce.number().int().min(1900).max(2100),
  color: z.string().trim().min(2).max(40),
  price: z.coerce.number().positive(),
  plate: z.string().trim().max(10).optional().default(''),
  chassis: z.string().trim().max(40).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  status: z.enum(['disponivel', 'reservada', 'vendida']).optional()
})

export const saleSchema = z.object({
  motorcycleId: z.string().regex(/^[a-f\d]{24}$/i),
  salePrice: z.coerce.number().positive(),
  paymentMethod: z.enum([
    'pix',
    'dinheiro',
    'cartao',
    'financiamento',
    'outro'
  ]),
  saleDate: z.coerce.date(),
  notes: z.string().trim().max(500).optional().default('')
})