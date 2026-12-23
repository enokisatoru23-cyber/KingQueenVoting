import mongoose, { Schema, Document } from 'mongoose'

export interface ITransaction extends Document {
  ticket_id: mongoose.Types.ObjectId
  vendor_id: mongoose.Types.ObjectId
  amount: number
  createdAt: Date
}

const TransactionSchema: Schema = new Schema(
  {
    ticket_id: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
    vendor_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
)

export default mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema)
