import mongoose from 'mongoose'

const motorcycleSchema = new mongoose.Schema({
  brand: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: Number,
    required: true,
    min: 1900,
    max: 2100
  },
  color: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  plate: {
    type: String,
    trim: true,
    uppercase: true,
    default: ''
  },
  chassis: {
    type: String,
    trim: true,
    uppercase: true,
    default: ''
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['disponivel', 'reservada', 'vendida'],
    default: 'disponivel'
  }
}, { timestamps: true })

motorcycleSchema.index({ brand: 1, model: 1 })
motorcycleSchema.index({ status: 1 })
motorcycleSchema.index(
  { plate: 1 },
  { unique: true, partialFilterExpression: { plate: { $gt: '' } } }
)

export default mongoose.model('Motorcycle', motorcycleSchema)