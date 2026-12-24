import { categories, type Category } from '../lib/voting'
import mongoose, { Schema, Document } from 'mongoose'

export interface ICandidate extends Document {
  category: Category
  number: number
  name: string
  department: string
  hobbies: string
  talents: string
  bio: string
  photo_url: string
  votes: number
  embedding?: number[]
  createdAt: Date
  updatedAt: Date
}

const CandidateSchema: Schema = new Schema(
  {
    category: {
      type: String,
      required: true,
      enum: categories,
    },
    number: { type: Number, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    hobbies: { type: String, default: '' },
    talents: { type: String, default: '' },
    bio: { type: String, default: '' },
    photo_url: {
      type: String,
      default: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    },
    votes: { type: Number, default: 0 },
    embedding: { type: [Number], required: false, default: undefined },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
)

export default mongoose.models.Candidate || mongoose.model<ICandidate>('Candidate', CandidateSchema)
