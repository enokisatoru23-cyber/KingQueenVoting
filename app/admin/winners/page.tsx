'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Crown, Play, RefreshCw, Eye } from 'lucide-react'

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
}

export default function AdminWinnersPage() {
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [winners, setWinners] = useState<any>(null)

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser')
    if (!authUserStr) {
      router.push('/auth/admin-login')
      return
    }

    loadCandidates()
  }, [router])

  const loadCandidates = async () => {
    try {
      const res = await fetch('/api/candidates?sortBy=votes')
      const data = await res.json()
      setCandidates(data)
    } catch (err) {
      console.error('Failed to load candidates', err)
    } finally {
      setLoading(false)
    }
  }

  const determineWinners = () => {
    const kings = candidates.filter(c => c.category === 'king').sort((a, b) => b.votes - a.votes)
    const queens = candidates.filter(c => c.category === 'queen').sort((a, b) => b.votes - a.votes)

    setWinners({
      king: kings[0] || null,
      queen: queens[0] || null,
      prince: kings[1] || null,
      princess: queens[1] || null,
      kingRunnerUp: kings[1] || null,
      queenRunnerUp: queens[1] || null,
    })
  }

  useEffect(() => {
    if (!loading && candidates.length > 0) {
      determineWinners()
    }
  }, [loading, candidates])

  if (loading) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <div className="text-slate-400 text-lg">Loading winners...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Winners Announcement</h1>
          <p className="text-slate-400">Prepare the grand reveal for the event!</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={loadCandidates}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-colors"
          >
            <RefreshCw size={18} />
            Refresh Votes
          </button>
          <button
            onClick={() => window.open('/winners', '_blank')}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-bold transition-all"
          >
            <Eye size={18} />
            Preview Announcement
          </button>
        </div>
      </div>

      {winners && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {winners.prince && (
            <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Crown size={24} className="text-purple-400" />
                <span className="text-purple-400 font-bold uppercase tracking-wider">PRINCE</span>
              </div>
              <img
                src={winners.prince.photo_url}
                alt={winners.prince.name}
                className="w-full h-48 object-cover rounded-xl mb-4"
              />
              <h3 className="text-xl font-bold text-white">{winners.prince.name}</h3>
              <p className="text-slate-400">{winners.prince.department}</p>
              <p className="text-purple-400 font-bold mt-2">{winners.prince.votes} votes</p>
            </div>
          )}
          {winners.princess && (
            <div className="bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-pink-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Crown size={24} className="text-pink-400" />
                <span className="text-pink-400 font-bold uppercase tracking-wider">PRINCESS</span>
              </div>
              <img
                src={winners.princess.photo_url}
                alt={winners.princess.name}
                className="w-full h-48 object-cover rounded-xl mb-4"
              />
              <h3 className="text-xl font-bold text-white">{winners.princess.name}</h3>
              <p className="text-slate-400">{winners.princess.department}</p>
              <p className="text-pink-400 font-bold mt-2">{winners.princess.votes} votes</p>
            </div>
          )}
          {winners.king && (
            <div className="bg-gradient-to-br from-yellow-500/20 to-gold/20 border border-yellow-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Crown size={24} className="text-yellow-400" />
                <span className="text-yellow-400 font-bold uppercase tracking-wider">KING</span>
              </div>
              <img
                src={winners.king.photo_url}
                alt={winners.king.name}
                className="w-full h-48 object-cover rounded-xl mb-4"
              />
              <h3 className="text-xl font-bold text-white">{winners.king.name}</h3>
              <p className="text-slate-400">{winners.king.department}</p>
              <p className="text-yellow-400 font-bold mt-2">{winners.king.votes} votes</p>
            </div>
          )}
          {winners.queen && (
            <div className="bg-gradient-to-br from-gold/20 to-yellow-500/20 border border-gold/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Crown size={24} className="text-gold" />
                <span className="text-gold font-bold uppercase tracking-wider">QUEEN</span>
              </div>
              <img
                src={winners.queen.photo_url}
                alt={winners.queen.name}
                className="w-full h-48 object-cover rounded-xl mb-4"
              />
              <h3 className="text-xl font-bold text-white">{winners.queen.name}</h3>
              <p className="text-slate-400">{winners.queen.department}</p>
              <p className="text-gold font-bold mt-2">{winners.queen.votes} votes</p>
            </div>
          )}
        </div>
      )}

      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 text-center">
        <div className="max-w-2xl mx-auto">
          <Crown size={48} className="mx-auto mb-4 text-gold" />
          <h2 className="text-2xl font-bold text-white mb-2">Ready for the Grand Reveal?</h2>
          <p className="text-slate-400 mb-6">
            Open the public announcement page in a new window to show the winners to the audience!
          </p>
          <button
            onClick={() => window.open('/winners', '_blank')}
            className="flex items-center gap-3 mx-auto px-8 py-4 bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold text-royal-blue rounded-xl font-bold text-lg transition-all transform hover:scale-105"
          >
            <Play size={24} />
            Start Grand Reveal
          </button>
        </div>
      </div>
    </div>
  )
}
