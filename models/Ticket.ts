import mongoose, { Schema, Document } from 'mongoose'

export interface ITicket extends Document {
  food_credit: number
  voted_king: boolean
  voted_queen: boolean
  is_scanned: boolean
  disabled: boolean
  isVIP: boolean
  frontImageUrl: string
  backImageUrl: string
  email?: string
  createdAt: Date
  updatedAt: Date
}

const TicketSchema: Schema = new Schema(
  {
    food_credit: { type: Number, default: 5000 },
    voted_king: { type: Boolean, default: false },
    voted_queen: { type: Boolean, default: false },
    is_scanned: { type: Boolean, default: false },
    disabled: { type: Boolean, default: true }, // New tickets are inactive by default
    isVIP: { type: Boolean, default: false }, // VIP ticket for teachers
    frontImageUrl: { type: String, default: '' },
    backImageUrl: { type: String, default: '' },
    email: { type: String, default: '' }, // Optional: email associated with ticket
  },
  { timestamps: true }
)

export default mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema)
