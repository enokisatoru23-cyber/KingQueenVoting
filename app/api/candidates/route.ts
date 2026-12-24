import { categories } from '@/lib/voting'
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Candidate from '@/models/Candidate'
import cloudinary from '@/lib/cloudinary'
import { generateEmbedding, combineCandidateText } from '@/lib/embeddings'

export const revalidate = 0
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(request.url)
    const sortBy = searchParams.get('sortBy') || 'number'
    const order = searchParams.get('order') || 'asc'
    const category = searchParams.get('category')

    const query: any = {}
    if (category) query.category = category

    const sortOptions: any = {}
    sortOptions[sortBy] = order === 'desc' ? -1 : 1

    const candidates = await Candidate.find(query).sort(sortOptions)
    const processedCandidates = candidates.map(c => ({
      ...c.toObject(),
      _id: String(c._id)
    }))
    return NextResponse.json(processedCandidates, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const formData = await request.formData()
    const photo = formData.get('photo') as File | null
    const candidateData: any = {
      category: formData.get('category'),
      number: parseInt(formData.get('number') as string),
      name: formData.get('name'),
      department: formData.get('department'),
      hobbies: formData.get('hobbies') || '',
      talents: formData.get('talents') || '',
      bio: formData.get('bio') || '',
      votes: 0
    }

    if (!categories.includes(candidateData.category)) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
    }

    if (photo && photo.size > 0) {
      const bytes = await photo.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const result = await new Promise((resolve: (value: any) => void, reject: (reason?: any) => void) => {
        cloudinary.uploader.upload_stream(
          { folder: 'fresher-welcome-candidates' },
          (error: any, result: any) => {
            if (error) reject(error)
            else resolve(result)
          }
        ).end(buffer)
      }) as any

      candidateData.photo_url = result.secure_url
    }

    const newCandidate = await Candidate.create(candidateData)
    
    try {
      const combinedText = combineCandidateText(newCandidate)
      const embedding = await generateEmbedding(combinedText)
      await Candidate.findByIdAndUpdate(newCandidate._id, { $set: { embedding } })
    } catch (embeddingError) {
      console.error('Error generating embedding for new candidate:', embeddingError)
    }

    return NextResponse.json({
      ...newCandidate.toObject(),
      _id: String(newCandidate._id)
    }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    const formData = await request.formData()
    const id = formData.get('id') as string
    const photo = formData.get('photo') as File | null
    const updateData: any = {
      category: formData.get('category'),
      number: parseInt(formData.get('number') as string),
      name: formData.get('name'),
      department: formData.get('department'),
      hobbies: formData.get('hobbies') || '',
      talents: formData.get('talents') || '',
      bio: formData.get('bio') || ''
    }

    if (photo && photo.size > 0) {
      const bytes = await photo.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const result = await new Promise((resolve: (value: any) => void, reject: (reason?: any) => void) => {
        cloudinary.uploader.upload_stream(
          { folder: 'fresher-welcome-candidates' },
          (error: any, result: any) => {
            if (error) reject(error)
            else resolve(result)
          }
        ).end(buffer)
      }) as any

      updateData.photo_url = result.secure_url
    }

    if (!categories.includes(updateData.category)) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
    }
    // A nomination with votes must stay in the category that earned them.
    const candidate = await Candidate.findOneAndUpdate(
      { _id: id, $or: [{ category: updateData.category }, { votes: 0 }] },
      { $set: updateData },
      { new: true, runValidators: true }
    )
    if (!candidate && await Candidate.exists({ _id: id })) {
      return NextResponse.json({ error: 'Cannot move a nominee after voting has started for them.' }, { status: 409 })
    }
    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    try {
      const combinedText = combineCandidateText(candidate)
      const embedding = await generateEmbedding(combinedText)
      await Candidate.findByIdAndUpdate(id, { $set: { embedding } })
    } catch (embeddingError) {
      console.error('Error generating embedding for updated candidate:', embeddingError)
    }

    return NextResponse.json({
      ...candidate.toObject(),
      _id: String(candidate._id)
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
      return NextResponse.json({ error: 'Candidate ID required' }, { status: 400 })
    }

    const result = await Candidate.findByIdAndDelete(id)
    if (!result) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Candidate deleted' }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
