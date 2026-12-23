'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit, Trash2, Play, CheckCircle } from 'lucide-react'

interface AgendaItem {
  _id: string
  title: string
  isCurrent: boolean
  status: 'upcoming' | 'live' | 'finished'
  startTime?: string
  endTime?: string
  resumeTime?: string
}

export default function AdminAgendaPage() {
  const router = useRouter()
  const [agendas, setAgendas] = useState<AgendaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAgenda, setEditingAgenda] = useState<AgendaItem | null>(null)
  const [formData, setFormData] = useState<Partial<AgendaItem>>({
    title: '',
    status: 'upcoming'
  })

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser')
    if (!authUserStr) {
      router.push('/auth/login')
      return
    }
    const authUser = JSON.parse(authUserStr)
    if (authUser.role !== 'admin') {
      router.push('/auth/login')
      return
    }
    loadAgendas()
  }, [router])

  const loadAgendas = async () => {
    try {
      const res = await fetch('/api/agenda')
      const data = await res.json()
      setAgendas(data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingAgenda) {
        await fetch('/api/agenda', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, id: editingAgenda._id }),
        })
      } else {
        await fetch('/api/agenda', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
      }
      await loadAgendas()
      setIsModalOpen(false)
      setEditingAgenda(null)
      setFormData({ title: '', status: 'upcoming' })
    } catch (err) {
      console.error(err)
    }
  }

  const handleSetStatus = async (id: string, status: AgendaItem['status']) => {
    try {
      await fetch('/api/agenda', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, isCurrent: status === 'live' }),
      })
      await loadAgendas()
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (agenda: AgendaItem) => {
    setEditingAgenda(agenda)
    setFormData({
      title: agenda.title,
      status: agenda.status,
      startTime: agenda.startTime,
      endTime: agenda.endTime,
      resumeTime: agenda.resumeTime
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return
    try {
      await fetch(`/api/agenda?id=${id}`, { method: 'DELETE' })
      await loadAgendas()
    } catch (err) {
      console.error(err)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      upcoming: 'bg-slate-500 text-white',
      live: 'bg-green-500 text-white animate-pulse',
      finished: 'bg-purple-500 text-white'
    }
    return styles[status] || styles.upcoming
  }

  if (loading) {
    return <div className="p-6 text-white">Loading...</div>
  }

  return (
    <div className="p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Event Agenda</h1>
        <button
          onClick={() => { setEditingAgenda(null); setIsModalOpen(true) }}
          className="flex items-center gap-2 bg-gold hover:bg-yellow-300 text-royal-blue px-6 py-3 rounded-xl font-bold"
        >
          <Plus size={20} />
          Add Agenda
        </button>
      </div>

      <div className="space-y-4">
        {agendas.map((agenda) => (
          <div
            key={agenda._id}
            className={`bg-slate-800 rounded-xl p-4 border-2 ${agenda.isCurrent ? 'border-green-500' : 'border-slate-700'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${getStatusBadge(agenda.status)}`}>
                  {agenda.status.toUpperCase()}
                </span>
                <h3 className={`text-xl font-bold ${
                  agenda.status === 'live' ? 'text-green-400' : 
                  agenda.status === 'finished' ? 'text-purple-400' : 'text-white'
                }`}>
                  {agenda.title}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {agenda.status === 'upcoming' && (
                  <button
                    onClick={() => handleSetStatus(agenda._id, 'live')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg"
                  >
                    <Play size={16} />
                    Start
                  </button>
                )}
                {agenda.status === 'live' && (
                  <button
                    onClick={() => handleSetStatus(agenda._id, 'finished')}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg"
                  >
                    <CheckCircle size={16} />
                    Finish
                  </button>
                )}
                {agenda.status !== 'finished' && (
                  <button
                    onClick={() => handleEdit(agenda)}
                    className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-yellow-400"
                  >
                    <Edit size={16} />
                  </button>
                )}
                {agenda.status !== 'finished' && (
                  <button
                    onClick={() => handleDelete(agenda._id)}
                    className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
            {(agenda.startTime || agenda.endTime || agenda.resumeTime) && (
              <div className="mt-3 text-sm text-slate-400 flex gap-4">
                {agenda.startTime && <span>Start: {agenda.startTime}</span>}
                {agenda.endTime && <span>End: {agenda.endTime}</span>}
                {agenda.resumeTime && <span>Resume: {agenda.resumeTime}</span>}
              </div>
            )}
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{editingAgenda ? 'Edit Agenda' : 'Add Agenda'}</h2>
              <button
                onClick={() => { setIsModalOpen(false); setEditingAgenda(null) }}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="live">Live</option>
                  <option value="finished">Finished</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Start Time</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">End Time</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Resume Time</label>
                <input
                  type="time"
                  value={formData.resumeTime}
                  onChange={(e) => setFormData({ ...formData, resumeTime: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gold hover:bg-yellow-300 text-royal-blue font-bold py-3 rounded-xl"
              >
                {editingAgenda ? 'Update' : 'Add'} Agenda
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
