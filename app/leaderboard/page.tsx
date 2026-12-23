'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import BottomNavigation from '@/components/BottomNavigation'
import { Trophy, Crown } from 'lucide-react'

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

export default function LeaderboardPage() {
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [activeTab, setActiveTab] = useState<'king' | 'queen'>('king')
  const [loading, setLoading] = useState(true)
  const [showLiveResults, setShowLiveResults] = useState(false)

  useEffect(() => {
    const storedTicketId = localStorage.getItem('ticketId')
    if (!storedTicketId || storedTicketId === 'undefined') {
      localStorage.removeItem('ticketId')
      router.push('/login')
      return
    }
    loadData()
  }, [router])

  const loadData = async () => {
    try {
      const [candidatesRes, settingsRes] = await Promise.all([
        fetch('/api/candidates?sortBy=votes&order=desc'),
        fetch('/api/settings?key=show_live_results'),
      ])
      const candidatesData = await candidatesRes.json()
      const settingsData = await settingsRes.json()
      
      setCandidates(candidatesData || [])
      if (settingsData) {
        setShowLiveResults(settingsData.value === 'true')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  const filteredCandidates = candidates.filter((c) => c.category === activeTab)

  const getRankStyle = (index: number) => {
    switch (index) {
      case 0:
        return 'text-yellow-400'
      case 1:
        return 'text-gray-400'
      case 2:
        return 'text-amber-700'
      default:
        return 'text-slate-400'
    }
  }

  return (
    <div className="pb-24">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Trophy size={28} className="text-gold" />
          Leaderboard
        </h1>
        
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('king')}
            className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
              activeTab === 'king'
                ? 'bg-gold text-royal-blue'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            King
          </button>
          <button
            onClick={() => setActiveTab('queen')}
            className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
              activeTab === 'queen'
                ? 'bg-gold text-royal-blue'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            Queen
          </button>
        </div>

        <div className="space-y-3">
          {filteredCandidates.map((candidate, index) => (
            <div
              key={candidate._id}
              className="bg-slate-800 rounded-xl p-4 flex items-center gap-4"
            >
              <div className={`text-2xl font-bold w-10 text-center ${getRankStyle(index)}`}>
                {index + 1}
              </div>
              <img
                src={candidate.photo_url}
                alt={candidate.name}
                className="w-14 h-14 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="text-white font-medium">#{candidate.number} {candidate.name}</p>
                <p className="text-slate-400 text-sm">{candidate.department}</p>
              </div>
              <div className="text-right">
                {showLiveResults ? (
                  <>
                    <p className="text-gold font-bold text-xl">{candidate.votes}</p>
                    <p className="text-slate-500 text-xs">votes</p>
                  </>
                ) : (
                  <p className="text-slate-500 text-xs">Results hidden</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNavigation />
    </div>
  )
}
