import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import bcrypt from 'bcrypt'
import Ticket from '@/models/Ticket'
import Candidate from '@/models/Candidate'
import User from '@/models/User'
import Setting from '@/models/Setting'

export async function GET(_request: NextRequest) {
  console.log('INIT API: Starting initialization')
  try {
    console.log('INIT API: Connecting to DB')
    await dbConnect()

    console.log('INIT API: Checking existing data')
    const existingUsers = await User.countDocuments()
    const existingCandidates = await Candidate.countDocuments()
    const existingSettings = await Setting.countDocuments()

    // Only insert settings if they don't exist
    if (existingSettings === 0) {
      console.log('INIT API: Inserting settings')
      await Setting.insertMany([
        { key: 'show_live_results', value: 'false' },
        { key: 'default_food_credit', value: '5000' }
      ])
    }

    // Hash passwords
    console.log('INIT API: Hashing password')
    const hashedOwnerPassword = await bcrypt.hash('Ll086395@', 10)
    const hashedDemoPassword = await bcrypt.hash('admin123', 10)

    // Only insert users if they don't exist
    if (existingUsers === 0) {
      console.log('INIT API: Inserting users')
      await User.insertMany([
        {
          email: 'linhtet.1102003.kolay@gmail.com',
          password_hash: hashedOwnerPassword,
          role: 'admin',
          received_credit: 0
        },
        {
          email: 'admin@university.edu',
          password_hash: hashedDemoPassword,
          role: 'admin',
          received_credit: 0
        },
        {
          email: 'vendor@restaurant.com',
          password_hash: hashedDemoPassword,
          role: 'vendor',
          vendor_name: 'Demo Restaurant',
          received_credit: 0
        },
      ])
    }

    // Only insert candidates if they don't exist
    if (existingCandidates === 0) {
      console.log('INIT API: Inserting candidates')
      await Candidate.insertMany([
        {
          category: 'king',
          number: 1,
          name: 'John Smith',
          department: 'Computer Science',
          hobbies: 'Gaming, Basketball',
          talents: 'Singing, Beatbox',
          bio: 'Excited to be part of this!',
          photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
          votes: 0
        },
        {
          category: 'king',
          number: 2,
          name: 'Mike Johnson',
          department: 'Business Administration',
          hobbies: 'Reading, Travel',
          talents: 'Public Speaking',
          bio: 'Let\'s make this memorable!',
          photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
          votes: 0
        },
        {
          category: 'queen',
          number: 1,
          name: 'Sarah Williams',
          department: 'Psychology',
          hobbies: 'Dancing, Painting',
          talents: 'Ballet, Piano',
          bio: 'Honored to be a candidate!',
          photo_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
          votes: 0
        },
        {
          category: 'queen',
          number: 2,
          name: 'Emily Davis',
          department: 'Biology',
          hobbies: 'Hiking, Cooking',
          talents: 'Guitar, Songwriting',
          bio: 'Thanks for your support!',
          photo_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
          votes: 0
        },
      ])
    }

    console.log('INIT API: DONE!')

    return NextResponse.json({ message: 'Database initialized successfully!' }, { status: 200 })
  } catch (error) {
    console.error('INIT API ERROR:', error)
    return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 })
  }
}
