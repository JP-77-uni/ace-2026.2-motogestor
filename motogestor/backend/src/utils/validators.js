import { z } from 'zod'

const clean = value => value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
const nextYear = () => new Date().getFullYear() + 1

const text = (label, min, max) =>
  z
    .string({ error: `${label} é obrigatório` })
    .trim()
    .min(min, { error: `${label} é obrigatório` })
    .max(max, { error: `${label} deve ter no máximo ${max} caracteres` })

const plate = z
  .string({ error: 'Placa inválida' })
  .trim()
  .transform(clean)
  .refine(value => value === '' || /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(value), {
    error: 'Placa inválida. Use o formato ABC1D23 ou ABC1234'
  })
  .optional()
  .default('')

const chassis = z
  .string({ error: 'Chassi inválido' })
  .trim()
  .transform(clean)
  .refine(value => value === '' || (value.length >= 5 && value.length <= 25), {
    error: 'Chassi inválido. Confira os caracteres informados'
  })
  .optional()
  .default('')

const money = label =>
  z.coerce
    .number({ error: `${label} inválido` })
    .positive({ error: `${label} precisa ser maior que zero` })
    .max(10_000_000, { error: `${label} acima do limite permitido` })

export const motorcycleSchema = z.object({
  brand: text('Fabricante', 2, 60),
  model: text('Modelo', 1, 80),
  year: z.coerce
    .number({ error: 'Ano inválido' })
    .int({ error: 'Ano inválido' })
    .min(1950, { error: 'Ano deve ser 1950 ou posterior' })
    .refine(value => value <= nextYear(), { error: 'Ano não pode ser tão no futuro' }),
  color: text('Cor', 2, 40),
  price: money('Preço'),
  plate,
  chassis,
  description: z.string().trim().max(500, { error: 'Descrição muito longa' }).optional().default(''),
  status: z.enum(['disponivel', 'reservada', 'vendida'], { error: 'Situação inválida' }).optional()
})

export const saleSchema = z.object({
  motorcycleId: z
    .string({ error: 'Selecione uma moto' })
    .regex(/^[a-f\d]{24}$/i, { error: 'Selecione uma moto' }),
  salePrice: money('Valor da venda'),
  paymentMethod: z.enum(['pix', 'dinheiro', 'cartao', 'financiamento', 'outro'], {
    error: 'Forma de pagamento inválida'
  }),
  saleDate: z.coerce
    .date({ error: 'Data da venda inválida' })
    .refine(date => date.getFullYear() >= 2000, { error: 'Data da venda inválida' })
    .refine(date => date.getTime() <= Date.now() + 24 * 60 * 60 * 1000, {
      error: 'A data da venda não pode estar no futuro'
    }),
  notes: z.string().trim().max(500, { error: 'Observações muito longas' }).optional().default('')
})
