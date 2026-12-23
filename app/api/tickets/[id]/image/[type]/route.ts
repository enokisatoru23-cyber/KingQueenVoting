import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Ticket from '@/models/Ticket'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; type: string }> }
) {
  try {
    const { id, type } = await params
    if (type !== 'front' && type !== 'back') {
      return NextResponse.json({ error: 'Invalid type, must be "front" or "back"' }, { status: 400 })
    }
    await dbConnect()
    console.log('Fetching ticket with id:', id)
    const ticket = await Ticket.findById(id)
    if (!ticket) {
      console.log('Ticket not found!')
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }

    const imageUrl = type === 'front' ? ticket.frontImageUrl : ticket.backImageUrl
    if (!imageUrl) {
      return NextResponse.json({ error: 'Ticket image not found' }, { status: 404 })
    }

    // Redirect to Cloudinary URL
    return NextResponse.redirect(imageUrl, 302)
  } catch (error) {
    console.error('Error getting ticket image:', error)
    return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 })
  }
}
