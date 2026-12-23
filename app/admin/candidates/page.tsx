'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Crown, Plus, Edit, Trash2, Upload } from 'lucide-react'

interface Candidate {
  _id: string
  category: 'king' | 'queen'
  number: number
  name: string
  department: string
  hobbies: string
  talents: string
  bio: string
  photo_url: string
  votes: number
  createdAt: string
}

const defaultCandidate: Partial<Candidate> = {
  category: 'king',
  number: 1,
  name: '',
  department: '',
  hobbies: '',
  talents: '',
  bio: '',
  photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
}

export default function AdminCandidatesPage() {
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null)
  const [formData, setFormData] = useState<Partial<Candidate>>({ ...defaultCandidate })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser')
    if (!authUserStr) {
      router.push('/auth/admin-login')
      return
    }

    const authUser = JSON.parse(authUserStr)
    if (authUser.role !== 'admin') {
      router.push('/auth/admin-login')
      return
    }

    fetchCandidates()
  }, [router])

  const fetchCandidates = async () => {
    try {
      const res = await fetch('/api/candidates?sortBy=number')
      setCandidates(await res.json() || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate)
    setFormData({ ...candidate })
    setShowModal(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this candidate?')) return
    try {
      await fetch(`/api/candidates?id=${id}`, { method: 'DELETE' })
      fetchCandidates()
    } catch (error) {
      console.error(error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const formDataToSend = new FormData()

      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formDataToSend.append(key, value.toString())
        }
      })

      if (selectedFile) {
        formDataToSend.append('photo', selectedFile)
      }

      if (editingCandidate) {
        formDataToSend.append('id', editingCandidate._id)
        await fetch('/api/candidates', {
          method: 'PUT',
          body: formDataToSend,
        })
      } else {
        await fetch('/api/candidates', {
          method: 'POST',
          body: formDataToSend,
        })
      }

      fetchCandidates()
      setShowModal(false)
      setEditingCandidate(null)
      setFormData({ ...defaultCandidate })
      setSelectedFile(null)
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-slate-300 text-lg">Loading candidates...</div>
      </div>
    )
  }

  const kings = candidates.filter((c) => c.category === 'king')
  const queens = candidates.filter((c) => c.category === 'queen')

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Candidates Management</h1>
          <p className="text-slate-400">Manage King and Queen contestants</p>
        </div>
        <button
          onClick={() => {
            setEditingCandidate(null)
            setFormData({ ...defaultCandidate })
            setShowModal(true)
          }}
          className="flex items-center gap-2 bg-gold hover:bg-yellow-300 text-royal-blue px-6 py-3 rounded-xl font-bold transition-colors"
        >
          <Plus size={20} />
          Add Candidate
        </button>
      </div>

      <div>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Crown size={20} className="text-gold" />
          King Candidates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {kings.map((candidate) => (
            <CandidateCard
              key={candidate._id}
              candidate={candidate}
              onEdit={() => handleEdit(candidate)}
              onDelete={() => handleDelete(candidate._id)}
            />
          ))}
        </div>

        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Crown size={20} className="text-yellow-400" />
          Queen Candidates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {queens.map((candidate) => (
            <CandidateCard
              key={candidate._id}
              candidate={candidate}
              onEdit={() => handleEdit(candidate)}
              onDelete={() => handleDelete(candidate._id)}
            />
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                {editingCandidate ? 'Edit Candidate' : 'Add New Candidate'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value as 'king' | 'queen' }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  >
                    <option value="king">King</option>
                    <option value="queen">Queen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Candidate Number</label>
                  <input
                    type="number"
                    value={formData.number}
                    onChange={(e) => setFormData((prev) => ({ ...prev, number: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData((prev) => ({ ...prev, department: e.target.value }))}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Hobbies</label>
                  <input
                    type="text"
                    value={formData.hobbies}
                    onChange={(e) => setFormData((prev) => ({ ...prev, hobbies: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Talents</label>
                  <input
                    type="text"
                    value={formData.talents}
                    onChange={(e) => setFormData((prev) => ({ ...prev, talents: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Profile Photo</label>
                <div className="flex flex-col items-center gap-4">
                  <img
                    src={
                      selectedFile ? URL.createObjectURL(selectedFile) : formData.photo_url
                    }
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-full border-2 border-slate-700"
                  />
                  <label className="cursor-pointer flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl transition-colors">
                    <Upload size={16} />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setSelectedFile(e.target.files[0])
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-gold hover:bg-yellow-300 text-royal-blue py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Candidate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function CandidateCard({
  candidate,
  onEdit,
  onDelete,
}: {
  candidate: Candidate
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
      <img
        src={candidate.photo_url}
        alt={candidate.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <span className="text-xs font-bold text-gold bg-gold/10 px-2 py-1 rounded-full">
              #{candidate.number}
            </span>
            <h3 className="text-lg font-bold text-white">{candidate.name}</h3>
            <p className="text-slate-400 text-sm">{candidate.department}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gold">{candidate.votes}</p>
            <p className="text-xs text-slate-500">votes</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={onEdit}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg flex items-center justify-center gap-1 transition-colors"
          >
            <Edit size={16} />
            Edit
          </button>
          <button
            onClick={onDelete}
            className="flex-1 bg-red-900/30 hover:bg-red-900/50 text-red-400 py-2 rounded-lg flex items-center justify-center gap-1 transition-colors"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
