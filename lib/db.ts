import mongoose from 'mongoose'

let cached = (global as any).mongoose

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null }
}

async function dbConnect() {
  const MONGODB_URI = process.env.MONGODB_URI
  
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
  }

  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      family: 4, // Use IPv4, more reliable for some networks
    }

    console.log('dbConnect - Connecting to MongoDB...')
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose: any) => {
      console.log('dbConnect - Successfully connected to MongoDB!')
      return mongoose
    }).catch((err) => {
      console.error('dbConnect - MongoDB connection error:', err)
      throw err
    })
  }
  cached.conn = await cached.promise
  return cached.conn
}

export default dbConnect
