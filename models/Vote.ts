import { categories, type Category } from '../lib/voting'
import mongoose, { Schema, Document } from 'mongoose'

export interface IVote extends Document {
  category: Category
  candidate_id: mongoose.Types.ObjectId
  ticket_id: mongoose.Types.ObjectId
  createdAt: Date
}

const VoteSchema: Schema = new Schema(
  {
    category: { type: String, enum: categories, required: true },
    candidate_id: { type: Schema.Types.ObjectId, ref: 'Candidate', required: true },
    ticket_id: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
)

VoteSchema.index({ ticket_id: 1, candidate_id: 1 }, { unique: true })

export default mongoose.models.Vote || mongoose.model<IVote>('Vote', VoteSchema)
