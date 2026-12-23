import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import mongoose from 'mongoose'
import Ticket from '@/models/Ticket'
import { generateCloudinaryTicketUrl, uploadImageBufferToCloudinary } from '@/lib/cloudinary-ticket'

// Disable caching for this route
export const revalidate = 0
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    console.log('TICKETS API: Starting request...')
    await dbConnect()
    console.log('TICKETS API: Connected to DB')
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    console.log('TICKETS API: id:', id, typeof id, id?.length)

    if (id && id.trim() !== '' && id !== 'undefined') {
      console.log('TICKETS API: Fetching single ticket')
      let ticket = null
      
      // Only try findById if it's a valid ObjectId (24 hex characters)
      if (mongoose.Types.ObjectId.isValid(id)) {
        ticket = await Ticket.findById(id)
      }
      
      // If not found or not a valid ObjectId, try partial match for 8-character IDs
      if (!ticket && id.length === 8) {
        const allTickets = await Ticket.find().sort({ createdAt: -1 })
        ticket = allTickets.find(t => String(t._id).endsWith(id))
      }
      
      if (!ticket) {
        return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
      }
      
      // Ensure default values, correct types, and stringify _id
      const ticketObj = {
        ...ticket.toObject(),
        _id: String(ticket._id),
        food_credit: Number(ticket.food_credit ?? (ticket.isVIP ? 10000 : 5000)),
        voted_king: Boolean(ticket.voted_king ?? false),
        voted_queen: Boolean(ticket.voted_queen ?? false),
        is_scanned: Boolean(ticket.is_scanned ?? false),
        disabled: Boolean(ticket.disabled ?? false),
        isVIP: Boolean(ticket.isVIP ?? false),
        frontImageUrl: ticket.frontImageUrl,
        backImageUrl: ticket.backImageUrl
      }
      return NextResponse.json(ticketObj, { status: 200 })
    }

    console.log('TICKETS API: Fetching all tickets from DB')
    const tickets = await Ticket.find().sort({ createdAt: -1 })
    console.log('Tickets found in DB (count):', tickets.length)
    
    // Ensure correct types and stringify _id for all tickets
    const processedTickets = tickets.map(ticket => ({
      ...ticket.toObject(),
      _id: String(ticket._id),
      food_credit: Number(ticket.food_credit ?? (ticket.isVIP ? 10000 : 5000)),
      voted_king: Boolean(ticket.voted_king ?? false),
      voted_queen: Boolean(ticket.voted_queen ?? false),
      is_scanned: Boolean(ticket.is_scanned ?? false),
      disabled: Boolean(ticket.disabled ?? false),
      isVIP: Boolean(ticket.isVIP ?? false),
      frontImageUrl: ticket.frontImageUrl,
      backImageUrl: ticket.backImageUrl
    }))
    console.log('Processed tickets to return:', processedTickets.map(t => t._id))
    return NextResponse.json(processedTickets, { status: 200 })
  } catch (error) {
    console.error('TICKETS API: ERROR:', error)
    console.error('TICKETS API: ERROR Stack:', (error as Error).stack)
    return NextResponse.json({ 
      error: 'Internal Server Error', 
      message: (error as Error).message, 
      stack: process.env.NODE_ENV === 'development' ? (error as Error).stack : undefined 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { count, credit, isVIP } = body

    // Create tickets one by one with unique IDs
    const newTickets = []
    for (let i = 0; i < (count || 10); i++) {
      const ticket = new Ticket({
        food_credit: Number(credit || (isVIP ? 10000 : 5000)),
        voted_king: false,
        voted_queen: false,
        is_scanned: false,
        disabled: true,
        isVIP: Boolean(isVIP || false),
        frontImageUrl: '',
        backImageUrl: ''
      })
      const savedTicket = await ticket.save()
      
      let frontUrl: string
      let backUrl: string

      if (process.env.NODE_ENV === 'development') {
        // Development: Use local sharp generation + save to tickets folder + upload to Cloudinary
        // Dynamic import to avoid sharp issues on Vercel
        const { generateTicketImage } = await import('@/lib/ticket-images')
        const frontBuffer = await generateTicketImage(String(savedTicket._id), 'front', savedTicket.isVIP, true, request.nextUrl.origin)
        const backBuffer = await generateTicketImage(String(savedTicket._id), 'back', savedTicket.isVIP, true, request.nextUrl.origin)
        frontUrl = await uploadImageBufferToCloudinary(frontBuffer, String(savedTicket._id), 'front', savedTicket.isVIP)
        backUrl = await uploadImageBufferToCloudinary(backBuffer, String(savedTicket._id), 'back', savedTicket.isVIP)
      } else {
        // Production: Use Cloudinary transformations only (no sharp)
        frontUrl = await generateCloudinaryTicketUrl(String(savedTicket._id), 'front', savedTicket.isVIP, request.nextUrl.origin)
        backUrl = await generateCloudinaryTicketUrl(String(savedTicket._id), 'back', savedTicket.isVIP, request.nextUrl.origin)
      }
      
      // Update ticket with URLs
      savedTicket.frontImageUrl = frontUrl
      savedTicket.backImageUrl = backUrl
      await savedTicket.save()
      
      newTickets.push(savedTicket)
    }

    console.log('Created tickets with IDs:', newTickets.map(t => String(t._id)))

    // Process tickets to ensure correct types and stringify _id
    const processedTickets = newTickets.map(ticket => ({
      ...ticket.toObject(),
      _id: String(ticket._id),
      food_credit: Number(ticket.food_credit ?? (ticket.isVIP ? 10000 : 5000)),
      voted_king: Boolean(ticket.voted_king ?? false),
      voted_queen: Boolean(ticket.voted_queen ?? false),
      is_scanned: Boolean(ticket.is_scanned ?? false),
      disabled: Boolean(ticket.disabled ?? false),
      isVIP: Boolean(ticket.isVIP ?? false),
      frontImageUrl: ticket.frontImageUrl,
      backImageUrl: ticket.backImageUrl
    }))

    return NextResponse.json(processedTickets, { status: 201 })
  } catch (error) {
    console.error('POST tickets error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    console.log('PUT tickets API: id:', id, typeof id, id?.length)
    if (!id || id === 'undefined' || id.trim() === '') {
      console.log('PUT tickets API: missing ID')
      return NextResponse.json({ error: 'Ticket ID is required' }, { status: 400 })
    }
    const body = await request.json()
    console.log('PUT tickets API: body:', body)

    let ticket = null
    
    // First try to find ticket by ID or partial ID
    if (mongoose.Types.ObjectId.isValid(id)) {
      ticket = await Ticket.findById(id)
      console.log('PUT tickets API: found by ObjectId:', ticket?._id)
    }
    if (!ticket && id.length === 8) {
      const allTickets = await Ticket.find().sort({ createdAt: -1 })
      ticket = allTickets.find(t => String(t._id).endsWith(id))
      console.log('PUT tickets API: found by partial ID:', ticket?._id)
    }
    
    if (!ticket) {
      console.log('PUT tickets API: ticket not found')
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }
    
    // Now update the ticket we found
    const updateData = {
      ...body,
      food_credit: body.food_credit !== undefined ? Number(body.food_credit) : ticket.food_credit
    }
    console.log('PUT tickets API: updateData:', updateData)
    const updatedTicket = await Ticket.findByIdAndUpdate(
      ticket._id,
      { $set: updateData },
      { new: true }
    )
    
    // Ensure default values, correct types, and stringify _id
    const ticketObj = {
      ...updatedTicket!.toObject(),
      _id: String(updatedTicket!._id),
      food_credit: Number(updatedTicket!.food_credit ?? 5000),
      voted_king: Boolean(updatedTicket!.voted_king ?? false),
      voted_queen: Boolean(updatedTicket!.voted_queen ?? false),
      is_scanned: Boolean(updatedTicket!.is_scanned ?? false),
      disabled: Boolean(updatedTicket!.disabled ?? false),
      isVIP: Boolean(updatedTicket!.isVIP ?? false)
    }

    return NextResponse.json(ticketObj, { status: 200 })
  } catch (error) {
    console.error('PUT tickets API ERROR:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id || id === 'undefined' || id.trim() === '') {
      return NextResponse.json({ error: 'Ticket ID is required' }, { status: 400 })
    }

    let ticket = null
    
    // First try to find ticket by ID or partial ID
    if (mongoose.Types.ObjectId.isValid(id)) {
      ticket = await Ticket.findById(id)
    }
    if (!ticket && id.length === 8) {
      const allTickets = await Ticket.find().sort({ createdAt: -1 })
      ticket = allTickets.find(t => String(t._id).endsWith(id))
    }
    
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }
    
    // Now delete the ticket we found
    await Ticket.findByIdAndDelete(ticket._id)

    return NextResponse.json({ message: 'Ticket deleted' }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
