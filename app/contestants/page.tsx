'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import CandidateCard from '@/components/CandidateCard'
import BottomNavigation from '@/components/BottomNavigation'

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

export default function ContestantsPage() {
  const router = useRouter()
  const [ticket, setTicket] = useState<any>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [activeTab, setActiveTab] = useState<'king' | 'queen'>('king')
  const [loading, setLoading] = useState(true)
  const [votingEnableTime, setVotingEnableTime] = useState<string | null>(null)
  const [votingCloseTime, setVotingCloseTime] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const isVIP = Boolean(ticket?.isVIP)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const isVotingEnabled = () => {
    if (!votingEnableTime) return false
    const enableTime = new Date(votingEnableTime)
    if (currentTime < enableTime) return false

    if (votingCloseTime) {
      const closeTime = new Date(votingCloseTime)
      if (currentTime > closeTime) return false
    }

    return true
  }

  useEffect(() => {
    const storedTicketId = localStorage.getItem('ticketId')
    if (!storedTicketId || storedTicketId === 'undefined') {
      localStorage.removeItem('ticketId')
      router.push('/login')
      return
    }
    loadData(storedTicketId)
  }, [router])

  const loadData = async (ticketId: string) => {
    try {
      const [ticketRes, candidatesRes, settingsRes] = await Promise.all([
        fetch(`/api/tickets?id=${ticketId}`),
        fetch('/api/candidates?sortBy=number'),
        fetch('/api/settings'),
      ])
      
      const ticketData = await ticketRes.json()
      const candidatesData = await candidatesRes.json()
      const settings = await settingsRes.json()
      
      if (!ticketRes.ok || !ticketData || Array.isArray(ticketData)) {
        localStorage.removeItem('ticketId')
        router.push('/login')
        return
      }
      
      if (ticketData._id !== ticketId) {
        localStorage.setItem('ticketId', ticketData._id)
      }
      
      setTicket(ticketData)
      setCandidates(candidatesData || [])
      setVotingEnableTime(settings.voting_enable_time)
      setVotingCloseTime(settings.voting_close_time)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (candidateId: string) => {
    if (!ticket) return
    const candidate = candidates.find((c) => c._id === candidateId)
    if (!candidate) return

    const res = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId, ticketId: ticket._id }),
    })

    if (!res.ok) {
      const errorData = await res.json()
      alert(errorData.error || 'Failed to vote')
      return
    }

    const updateField = candidate.category === 'king' ? 'voted_king' : 'voted_queen'

    setTicket((prev: any) => ({
      ...prev,
      [updateField]: true,
    }))
    setCandidates((prev) =>
      prev.map((c) =>
        c._id === candidateId ? { ...c, votes: c.votes + 1 } : c
      )
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  const filteredCandidates = candidates.filter((c) => c.category === activeTab)
  const hasVotedCategory = activeTab === 'king' ? ticket?.voted_king : ticket?.voted_queen

  const formatTime = (timeStr: string) => {
    const date = new Date(timeStr)
    return date.toLocaleString()
  }

  const getVotingStatusMessage = () => {
    if (!votingEnableTime) return { show: true, type: 'closed', msg: 'Voting Not Configured' }
    
    const enableTime = new Date(votingEnableTime)
    
    if (currentTime < enableTime) {
      return {
        show: true,
        type: 'upcoming',
        msg: `Voting will open at ${formatTime(votingEnableTime)}`
      }
    }
    
    if (votingCloseTime) {
      const closeTime = new Date(votingCloseTime)
      if (currentTime > closeTime) {
        return {
          show: true,
          type: 'closed',
          msg: `Voting closed at ${formatTime(votingCloseTime)}`
        }
      }
      return {
        show: true,
        type: 'open',
        msg: `Voting will close at ${formatTime(votingCloseTime)}`
      }
    }
    
    return { show: false }
  }

  const votingStatus = getVotingStatusMessage()

  const getDisabledLabel = () => {
    if (!votingEnableTime) return 'Voting Not Open'
    const enableTime = new Date(votingEnableTime)
    if (currentTime < enableTime) return 'Voting Not Open'
    if (votingCloseTime) {
      const closeTime = new Date(votingCloseTime)
      if (currentTime > closeTime) return 'Voting Closed'
    }
    return 'Voting Not Open'
  }

  return (
    <div className="pb-48">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">
            Contestants 👑
          </h1>
          {isVIP && (
            <span className="bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-yellow-500/30">
              VIP
            </span>
          )}
        </div>

        {votingStatus.show && votingStatus.type === 'upcoming' && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-amber-400">
              <span className="text-lg">⏰</span>
              <div>
                <p className="font-bold">Voting Not Yet Open</p>
                <p className="text-sm">{votingStatus.msg}</p>
              </div>
            </div>
          </div>
        )}

        {votingStatus.show && votingStatus.type === 'open' && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-green-400">
              <span className="text-lg">✅</span>
              <div>
                <p className="font-bold">Voting is Open!</p>
                <p className="text-sm">{votingStatus.msg}</p>
              </div>
            </div>
          </div>
        )}

        {votingStatus.show && votingStatus.type === 'closed' && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-red-400">
              <span className="text-lg">🔒</span>
              <div>
                <p className="font-bold">Voting Closed</p>
                <p className="text-sm">{votingStatus.msg}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('king')}
            className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
              activeTab === 'king'
                ? isVIP
                  ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-amber-900'
                  : 'bg-gold text-royal-blue'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            King Candidates
          </button>
          <button
            onClick={() => setActiveTab('queen')}
            className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
              activeTab === 'queen'
                ? isVIP
                  ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-amber-900'
                  : 'bg-gold text-royal-blue'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            Queen Candidates
          </button>
        </div>

        <div className="space-y-4">
          {filteredCandidates.map((candidate) => (
            <CandidateCard
              key={candidate._id}
              candidate={candidate}
              hasVoted={hasVotedCategory}
              onVote={handleVote}
              votingDisabled={!isVotingEnabled()}
              disabledLabel={getDisabledLabel()}
            />
          ))}
        </div>
      </div>
      <BottomNavigation />
    </div>
  )
}
