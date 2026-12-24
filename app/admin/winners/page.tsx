'use client'

import { awardKeys, awards, resultsFor, type Category } from '@/lib/voting'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Crown, Play, RefreshCw, Eye } from 'lucide-react'

interface Candidate {
  _id: string
  category: Category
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
      setCandidates(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load candidates', err)
    } finally {
      setLoading(false)
    }
  }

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {awardKeys.map(award => {
          const leaders = resultsFor(candidates, award)
          return (
            <section key={award} className="bg-slate-800 border border-gold/30 rounded-2xl p-6">
              <h2 className="flex gap-2 items-center text-gold font-bold mb-4">
                <Crown size={20} /> {awards[award]}
              </h2>
              {!leaders.length && <p className="text-slate-400">No result yet</p>}
              {leaders.length > 1 && <p className="text-amber-300 mb-2">Tie. Reveal paused.</p>}
              {leaders.map(winner => (
                <div key={winner._id} className="mb-3">
                  <img src={winner.photo_url} alt={winner.name} className="w-full h-48 rounded-xl object-cover mb-3" />
                  <h3 className="text-xl font-bold text-white">{winner.name}</h3>
                  <p className="text-slate-400">{winner.department}</p>
                  <p className="text-gold font-bold mt-2">{winner.votes} votes</p>
                </div>
              ))}
            </section>
          )
        })}
      </div>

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
