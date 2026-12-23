import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Agenda from '@/models/Agenda'

export const revalidate = 0
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      const agenda = await Agenda.findById(id)
      if (!agenda) {
        return NextResponse.json({ error: 'Agenda not found' }, { status: 404 })
      }
      return NextResponse.json({ ...agenda.toObject(), _id: String(agenda._id) }, { status: 200 })
    }

    const agendas = await Agenda.find().sort({ createdAt: 1 })
    const processedAgendas = agendas.map((a: any) => ({
      ...a.toObject(),
      _id: String(a._id)
    }))
    return NextResponse.json(processedAgendas, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const newAgenda = await Agenda.create(body)
    return NextResponse.json({
      ...newAgenda.toObject(),
      _id: String(newAgenda._id)
    }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { id, ...updateData } = body

    // If setting isCurrent to true, unset all others
    if (updateData.isCurrent === true) {
      await Agenda.updateMany({}, { isCurrent: false })
    }

    const agenda = await Agenda.findByIdAndUpdate(id, updateData, { new: true })
    if (!agenda) {
      return NextResponse.json({ error: 'Agenda not found' }, { status: 404 })
    }
    return NextResponse.json({
      ...agenda.toObject(),
      _id: String(agenda._id)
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
    if (!id) {
      return NextResponse.json({ error: 'Agenda ID required' }, { status: 400 })
    }
    const result = await Agenda.findByIdAndDelete(id)
    if (!result) {
      return NextResponse.json({ error: 'Agenda not found' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Agenda deleted' }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
