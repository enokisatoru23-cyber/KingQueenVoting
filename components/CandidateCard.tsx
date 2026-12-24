'use client'

import { labels, type Category } from '@/lib/voting'

import { useState } from 'react'
import { CheckCircle2, Crown } from 'lucide-react'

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
}

interface CandidateCardProps {
  candidate: Candidate
  hasVoted: boolean
  onVote: (candidateId: string) => void
  votingDisabled?: boolean
  disabledLabel?: string
}

export default function CandidateCard({
  candidate,
  hasVoted,
  onVote,
  votingDisabled = false,
  disabledLabel = 'Voting Not Open',
}: CandidateCardProps) {
  const [voting, setVoting] = useState(false)

  const handleVote = async () => {
    if (hasVoted || votingDisabled) return
    setVoting(true)
    try {
      await onVote(candidate._id)
    } finally {
      setVoting(false)
    }
  }

  return (
    <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
      <div className="relative">
        <img
          src={candidate.photo_url}
          alt={candidate.name}
          className="w-full h-64 object-cover"
        />
        <div className="absolute top-4 left-4 bg-gold text-royal-blue font-bold px-3 py-1 rounded-full text-sm">
          #{candidate.number}
        </div>
        <div className="absolute top-4 right-4 bg-royal-blue text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
          <Crown size={14} />
          {labels[candidate.category]}
        </div>
      </div>
      
      <div className="p-5">
        <h3 className="text-xl font-bold text-white mb-1">
          {candidate.name}
        </h3>
        <p className="text-slate-400 text-sm mb-4">
          {candidate.department}
        </p>
        
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-slate-700 rounded-lg p-2">
            <p className="text-xs text-slate-400">Hobbies</p>
            <p className="text-sm text-white">{candidate.hobbies}</p>
          </div>
          <div className="bg-slate-700 rounded-lg p-2">
            <p className="text-xs text-slate-400">Talents</p>
            <p className="text-sm text-white">{candidate.talents}</p>
          </div>
        </div>
        
        <p className="text-slate-300 text-sm mb-4 leading-relaxed">
          "{candidate.bio}"
        </p>

        <button
          onClick={handleVote}
          disabled={hasVoted || voting || votingDisabled}
          className={`w-full font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 ${
            hasVoted
              ? 'bg-green-700 text-white cursor-not-allowed'
              : votingDisabled
              ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
              : 'bg-gold text-royal-blue hover:bg-yellow-300'
          }`}
        >
          {hasVoted ? (
            <>
              <CheckCircle2 size={20} />
              Voted
            </>
          ) : votingDisabled ? (
            disabledLabel
          ) : voting ? (
            'Voting...'
          ) : (
            'Vote'
          )}
        </button>
      </div>
    </div>
  )
}
