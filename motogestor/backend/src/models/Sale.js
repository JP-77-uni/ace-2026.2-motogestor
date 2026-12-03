import mongoose from 'mongoose'

const saleSchema = new mongoose.Schema(
  {
    motorcycle: { type: mongoose.Schema.Types.ObjectId, ref: 'Motorcycle', required: true },
    motorcycleName: { type: String, required: true, trim: true },
    salePrice: { type: Number, required: true, min: 0.01 },
    paymentMethod: {
      type: String,
      enum: ['pix', 'dinheiro', 'cartao', 'financiamento', 'outro'],
      default: 'pix'
    },
    saleDate: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 500, default: '' }
  },
  { timestamps: true }
)

saleSchema.index({ saleDate: -1 })

export default mongoose.model('Sale', saleSchema)