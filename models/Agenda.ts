import mongoose, { Schema, Document } from 'mongoose'

export interface IAgenda extends Document {
  title: string
  isCurrent: boolean
  status: 'upcoming' | 'live' | 'finished'
  startTime?: string
  endTime?: string
  resumeTime?: string
}

const AgendaSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    isCurrent: { type: Boolean, default: false },
    status: { 
      type: String, 
      enum: ['upcoming', 'live', 'finished'], 
      default: 'upcoming' 
    },
    startTime: { type: String },
    endTime: { type: String },
    resumeTime: { type: String }
  },
  { timestamps: true }
)

// Delete existing model if it exists to avoid schema conflicts
delete mongoose.models.Agenda

export default mongoose.model<IAgenda>('Agenda', AgendaSchema)
