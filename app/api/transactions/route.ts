import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import mongoose from 'mongoose'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const vendorId = searchParams.get('vendorId')
    const ticketId = searchParams.get('ticketId')

    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }
    const query: any = {}
    
    if (vendorId && vendorId !== 'undefined' && vendorId.trim() !== '') {
      query.vendor_id = new mongoose.Types.ObjectId(vendorId)
    }
    
    if (ticketId && ticketId !== 'undefined' && ticketId.trim() !== '') {
      // Handle full or partial ticket ID
      if (mongoose.Types.ObjectId.isValid(ticketId)) {
        query.ticket_id = new mongoose.Types.ObjectId(ticketId)
      } else if (ticketId.length === 8) {
        // Find all tickets and filter those matching partial ID
        const allTickets = await db.collection('tickets').find({}).toArray()
        const matchingTicketIds = allTickets
          .filter(t => String(t._id).startsWith(ticketId))
          .map(t => t._id)
        if (matchingTicketIds.length > 0) {
          query.ticket_id = { $in: matchingTicketIds }
        }
      }
    }

    const transactions = await db.collection('transactions').find(query).sort({ createdAt: -1 }).limit(20).toArray()
    
    // Get vendor names for transactions
    const vendorIds = [...new Set(transactions.map(tx => tx.vendor_id))]
    const vendors = await db.collection('users').find({ _id: { $in: vendorIds } }).toArray()
    const vendorMap = new Map(vendors.map(v => [String(v._id), v.vendor_name || 'Vendor']))
    
    // Ensure amount is a number and stringify _id
    const processedTransactions = transactions.map(tx => ({
      ...tx,
      _id: String(tx._id),
      ticket_id: String(tx.ticket_id),
      vendor_id: String(tx.vendor_id),
      vendor_name: vendorMap.get(String(tx.vendor_id)) || 'Vendor',
      amount: Number(tx.amount ?? 0)
    }))
    
    return NextResponse.json(processedTransactions, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const { ticketId, vendorId, amount } = await request.json()
    const numericAmount = Number(amount)
    console.log('Transactions API POST - received:', { ticketId, vendorId, amount, numericAmount })

    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }

    // Fetch ticket (handle partial IDs)
    let ticket = null
    if (mongoose.Types.ObjectId.isValid(ticketId)) {
      ticket = await db.collection('tickets').findOne({ _id: new mongoose.Types.ObjectId(ticketId) })
    }
    if (!ticket && ticketId.length === 8) {
      const allTickets = await db.collection('tickets').find({}).toArray()
      ticket = allTickets.find(t => String(t._id).startsWith(ticketId))
    }
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }

    const ticketCredit = Number(ticket.food_credit ?? 0)
    if (ticketCredit < numericAmount) {
      return NextResponse.json({ error: 'Insufficient funds' }, { status: 400 })
    }

    // Create transaction
    const transactionResult = await db.collection('transactions').insertOne({
      ticket_id: ticket._id,
      vendor_id: new mongoose.Types.ObjectId(vendorId),
      amount: numericAmount,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    console.log('Transactions API - transaction created:', transactionResult)

    // Update ticket
    await db.collection('tickets').updateOne(
      { _id: ticket._id },
      {
        $set: {
          food_credit: ticketCredit - numericAmount,
          is_scanned: true,
          updatedAt: new Date()
        }
      }
    )
    console.log('Transactions API - ticket updated')

    // Update vendor's received credit - NATIVE MONGODB UPDATE, NO MONGOOSE
    const vendorObjectId = new mongoose.Types.ObjectId(vendorId)
    const updateResult = await db.collection('users').updateOne(
      { _id: vendorObjectId },
      {
        $inc: { received_credit: numericAmount },
        $set: { updatedAt: new Date() }
      },
      { upsert: false }
    )
    console.log('Transactions API - vendor update result:', updateResult)

    // Verify update
    const updatedVendor = await db.collection('users').findOne({ _id: vendorObjectId })
    console.log('Transactions API - updated vendor:', updatedVendor)

    return NextResponse.json({ _id: String(transactionResult.insertedId), ticket_id: String(ticket._id), vendor_id: String(vendorObjectId), amount: numericAmount }, { status: 201 })
  } catch (error) {
    console.error('Transactions API POST error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
