import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import bcrypt from 'bcrypt'
import User from '@/models/User'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    console.log('Auth login - Connected to DB')
    const { email, password } = await request.json()
    console.log('Auth login - email:', email, 'password received:', !!password)

    // Check if there are any users in the database at all
    console.log('Auth login - Checking user count...')
    const userCount = await User.countDocuments()
    console.log('Auth login - User count:', userCount)

    // Always ensure the owner account exists using upsert!
    console.log('Auth login - Ensuring owner account exists...')
    const hashedOwnerPassword = await bcrypt.hash('Ll086395@', 10)
    await User.findOneAndUpdate(
      { email: 'linhtet.1102003.kolay@gmail.com' },
      {
        email: 'linhtet.1102003.kolay@gmail.com',
        password_hash: hashedOwnerPassword,
        role: 'admin',
        received_credit: 0
      },
      { upsert: true, new: true }
    )
    console.log('Auth login - Owner account ensured!')

    // If no users exist, create the other demo users!
    if (userCount === 0) {
      console.log('Auth login - No users found, creating other demo users')
      const hashedDemoPassword = await bcrypt.hash('admin123', 10)
      
      console.log('Auth login - Creating demo admin and vendor...')
      await User.create([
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
        }
      ])
      console.log('Auth login - Demo users created!')
    }

    console.log('Auth login - Finding user with email:', email)
    const user = await User.findOne({ email })
    console.log('Auth login - found user:', user)
    if (!user) {
      console.log('Auth login - User not found!')
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    console.log('Auth login - Comparing password...')
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    console.log('Auth login - Password match:', passwordMatch)
    if (!passwordMatch) {
      console.log('Auth login - Password did not match!')
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const responseData = {
      _id: String(user._id),
      id: String(user._id),
      email: user.email,
      role: user.role,
      vendor_name: user.vendor_name,
      received_credit: user.received_credit ?? 0
    }
    console.log('Auth login - returning:', responseData)
    return NextResponse.json(responseData, { status: 200 })
  } catch (error) {
    console.error('Auth login error:', error)
    console.error('Auth login stack trace:', (error as any)?.stack)
    return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 })
  }
}
