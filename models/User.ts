import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  email: string
  password_hash: string
  role: 'admin' | 'vendor'
  vendor_name?: string
  received_credit: number
  createdAt: Date
}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ['admin', 'vendor'],
    },
    vendor_name: { type: String },
    received_credit: { type: Number, default: 0 },
  },
  { 
    strict: false, // Allow extra fields if needed
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
)

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
