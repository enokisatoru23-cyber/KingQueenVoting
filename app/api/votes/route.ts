import { categories, voteField } from '@/lib/voting'
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import mongoose from 'mongoose'
import Setting from '@/models/Setting'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }
    const { candidateId, ticketId } = await request.json()
    if (!candidateId || !ticketId) {
      return NextResponse.json({ error: 'Candidate ID and Ticket ID are required' }, { status: 400 })
    }

    // Check if voting is enabled
    const votingEnableSetting = await Setting.findOne({ key: 'voting_enable_time' })
    if (votingEnableSetting && votingEnableSetting.value) {
      const enableTime = new Date(votingEnableSetting.value)
      const now = new Date()
      if (now < enableTime) {
        return NextResponse.json(
          { error: `Voting is not yet open. Voting will open at ${enableTime.toLocaleString()}` },
          { status: 400 }
        )
      }
    }

    // Check if voting is closed
    const votingCloseSetting = await Setting.findOne({ key: 'voting_close_time' })
    if (votingCloseSetting && votingCloseSetting.value) {
      const closeTime = new Date(votingCloseSetting.value)
      const now = new Date()
      if (now > closeTime) {
        return NextResponse.json(
          { error: `Voting is closed. Voting closed at ${closeTime.toLocaleString()}` },
          { status: 400 }
        )
      }
    }

    if (!mongoose.isObjectIdOrHexString(candidateId) || !mongoose.isObjectIdOrHexString(ticketId)) {
      return NextResponse.json({ error: 'Invalid ticket or candidate ID' }, { status: 400 })
    }
    const nominee = new mongoose.Types.ObjectId(candidateId)
    const ticket = new mongoose.Types.ObjectId(ticketId)
    const session = await mongoose.startSession()
    try {
      const failure = await session.withTransaction(async () => {
        const candidate = await db.collection('candidates').findOne({ _id: nominee }, { session })
        if (!candidate || !categories.includes(candidate.category)) {
          return 'Invalid candidate or category'
        }
        const category = candidate.category
        const field = voteField(category)
        const now = new Date()
        // Claim one slot atomically. Missing flags on older tickets are unused votes.
        const claim = await db.collection('tickets').updateOne(
          { _id: ticket, disabled: { $ne: true }, [field]: { $ne: true } },
          { $set: { [field]: true, updatedAt: now } },
          { session }
        )
        if (!claim.matchedCount) {
          const existing = await db.collection('tickets').findOne({ _id: ticket }, { session })
          return existing?.[field] ? 'Already voted for this category' : 'Invalid or inactive ticket'
        }
        await db.collection('votes').insertOne({
          candidate_id: nominee, ticket_id: ticket, category, createdAt: now, updatedAt: now,
        }, { session })
        await db.collection('candidates').updateOne(
          { _id: nominee, category },
          { $inc: { votes: 1 }, $set: { updatedAt: now } },
          { session }
        )
      })
      if (failure) {
        const status = failure === 'Already voted for this category' ? 409 : 400
        return NextResponse.json({ error: failure }, { status })
      }
    } finally {
      await session.endSession()
    }

    return NextResponse.json({ message: 'Vote recorded' }, { status: 201 })
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'Already voted for this candidate' }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
