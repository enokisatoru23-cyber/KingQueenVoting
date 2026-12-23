import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const role = searchParams.get('role')
    console.log('Users API GET - id:', id, 'role:', role)

    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }
    const query: any = {}
    if (role) query.role = role

    if (id && id !== 'undefined' && id.trim() !== '') {
      const user = await db.collection('users').findOne({ _id: new mongoose.Types.ObjectId(id) })
      console.log('Users API GET - found user:', user)
      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
      // Ensure received_credit is present and a number, and stringify _id
      const userWithCredit = {
        ...user,
        _id: String(user._id),
        received_credit: Number(user.received_credit ?? 0)
      }
      return NextResponse.json(userWithCredit, { status: 200 })
    }

    const users = await db.collection('users').find(query).sort({ createdAt: -1 }).toArray()
    console.log('Users API GET - returning all users:', users)
    // Ensure received_credit is present, number, and stringify _id for all users
    const usersWithCredit = users.map(u => ({
      ...u,
      _id: String(u._id),
      received_credit: Number(u.received_credit ?? 0)
    }))
    return NextResponse.json(usersWithCredit, { status: 200 })
  } catch (error) {
    console.error('Users API GET error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const { email, password, role, vendor_name } = await request.json()
    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }

    const existingUser = await db.collection('users').findOne({ email })
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const insertResult = await db.collection('users').insertOne({
      email,
      password_hash: hashedPassword,
      role,
      vendor_name,
      received_credit: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const newUser = await db.collection('users').findOne({ _id: insertResult.insertedId })
    // Stringify _id and ensure received_credit is number
    return NextResponse.json({
      ...newUser,
      _id: String(newUser?._id),
      received_credit: Number(newUser?.received_credit ?? 0)
    }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id || id === 'undefined' || id.trim() === '') {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }
    const body = await request.json()
    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }

    const updateData: any = {
      ...body,
      updatedAt: new Date()
    }

    if (body.password) {
      updateData.password_hash = await bcrypt.hash(body.password, 10)
      delete updateData.password
    }

    const updateResult = await db.collection('users').updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: updateData }
    )

    if (updateResult.matchedCount === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const updatedUser = await db.collection('users').findOne({ _id: new mongoose.Types.ObjectId(id) })
    // Stringify _id and ensure received_credit is number
    return NextResponse.json({
      ...updatedUser,
      _id: String(updatedUser?._id),
      received_credit: Number(updatedUser?.received_credit ?? 0)
    }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id || id === 'undefined' || id.trim() === '') {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }
    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }

    const deleteResult = await db.collection('users').deleteOne({ _id: new mongoose.Types.ObjectId(id) })
    if (deleteResult.deletedCount === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'User deleted' }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
