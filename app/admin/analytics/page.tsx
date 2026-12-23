'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BarChart3, Eye, EyeOff } from 'lucide-react'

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

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [showLiveResults, setShowLiveResults] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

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

    fetchData()
  }, [router])

  const fetchData = async () => {
    try {
      const [candidatesRes, settingsRes] = await Promise.all([
        fetch('/api/candidates?sortBy=number'),
        fetch('/api/settings?key=show_live_results'),
      ])

      const candidatesData = await candidatesRes.json()
      const settingsData = await settingsRes.json()

      setCandidates(candidatesData || [])
      if (settingsData) {
        setShowLiveResults(settingsData.value === 'true')
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const toggleLiveResults = async () => {
    setUpdating(true)
    try {
      const newValue = !showLiveResults
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'show_live_results', value: String(newValue) }),
      })
      setShowLiveResults(newValue)
    } catch (error) {
      console.error(error)
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-slate-300 text-lg">Loading analytics...</div>
      </div>
    )
  }

  const kings = candidates.filter((c) => c.category === 'king')
  const queens = candidates.filter((c) => c.category === 'queen')
  const maxKingVotes = Math.max(...kings.map((c) => c.votes), 1)
  const maxQueenVotes = Math.max(...queens.map((c) => c.votes), 1)
  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0)

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Live Analytics</h1>
          <p className="text-slate-400">Real-time voting data and insights</p>
        </div>

        <button
          onClick={toggleLiveResults}
          disabled={updating}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 ${
            showLiveResults
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-white'
          }`}
        >
          {showLiveResults ? <Eye size={20} /> : <EyeOff size={20} />}
          {showLiveResults ? 'Live Results Visible' : 'Live Results Hidden'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-xl">
              <BarChart3 size={28} className="text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Votes</p>
              <p className="text-3xl font-bold text-white">{totalVotes}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl">
              <BarChart3 size={28} className="text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">King Candidates</p>
              <p className="text-3xl font-bold text-white">{kings.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-pink-500 to-pink-700 rounded-xl">
              <BarChart3 size={28} className="text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Queen Candidates</p>
              <p className="text-3xl font-bold text-white">{queens.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BarChart3 size={20} className="text-yellow-400" />
            King Candidates - Live Votes
          </h2>
          <div className="space-y-4">
            {kings.map((candidate) => (
              <CandidateProgressBar
                key={candidate._id}
                candidate={candidate}
                maxVotes={maxKingVotes}
                color="from-blue-500 to-blue-700"
              />
            ))}
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BarChart3 size={20} className="text-pink-400" />
            Queen Candidates - Live Votes
          </h2>
          <div className="space-y-4">
            {queens.map((candidate) => (
              <CandidateProgressBar
                key={candidate._id}
                candidate={candidate}
                maxVotes={maxQueenVotes}
                color="from-pink-500 to-pink-700"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function CandidateProgressBar({
  candidate,
  maxVotes,
  color,
}: {
  candidate: Candidate
  maxVotes: number
  color: string
}) {
  const percentage = (candidate.votes / maxVotes) * 100

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={candidate.photo_url}
            alt={candidate.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <p className="text-white font-medium">
              #{candidate.number} {candidate.name}
            </p>
            <p className="text-slate-400 text-xs">{candidate.department}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-white font-bold">{candidate.votes} votes</p>
          <p className="text-slate-500 text-xs">{percentage.toFixed(0)}%</p>
        </div>
      </div>
      <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
