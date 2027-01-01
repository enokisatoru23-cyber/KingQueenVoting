'use client'

import { categories, votesCast } from '@/lib/voting'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Ticket,
  Users,
  Crown,
  TrendingUp,
  Activity,
  CheckCircle
} from 'lucide-react'

interface Stats {
  totalTickets: number
  activeTickets: number
  votedTickets: number
  totalCandidates: number
  totalVotes: number
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats>({
    totalTickets: 0,
    activeTickets: 0,
    votedTickets: 0,
    totalCandidates: 0,
    totalVotes: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

    fetchStats()
  }, [router])

  const fetchStats = async () => {
    try {
      setError(null)
      const [ticketsRes, candidatesRes] = await Promise.all([
        fetch('/api/tickets'),
        fetch('/api/candidates'),
      ])
      
      if (!ticketsRes.ok) {
        const errorText = await ticketsRes.text()
        throw new Error(`Tickets API error: ${ticketsRes.status} - ${errorText}`)
      }
      
      if (!candidatesRes.ok) {
        const errorText = await candidatesRes.text()
        throw new Error(`Candidates API error: ${candidatesRes.status} - ${errorText}`)
      }
      
      const tickets = await ticketsRes.json()
      const candidates = await candidatesRes.json()
      
      const totalTickets = tickets.length
      const activeTickets = tickets.filter((t: any) => !t.disabled).length
      const votedTickets = tickets.filter((t: any) => votesCast(t) === categories.length).length
      const totalCandidates = candidates.length
      const totalVotes = candidates.reduce((sum: number, c: any) => sum + c.votes, 0)

      setStats({
      totalTickets,
      activeTickets,
      votedTickets,
      totalCandidates,
      totalVotes,
    })
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to load stats')
    } finally {
      setLoading(false)
    }
  };

  const statCards = [
    { label: 'Total Tickets', value: stats.totalTickets, icon: Ticket, color: 'from-blue-500 to-blue-700' },
    { label: 'Active Tickets', value: stats.activeTickets, icon: Users, color: 'from-green-500 to-green-700' },
    { label: 'Completed Ballots', value: stats.votedTickets, icon: CheckCircle, color: 'from-purple-500 to-purple-700' },
    { label: 'Candidates', value: stats.totalCandidates, icon: Crown, color: 'from-yellow-500 to-yellow-700' },
    { label: 'Total Votes', value: stats.totalVotes, icon: TrendingUp, color: 'from-pink-500 to-pink-700' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-slate-400">Welcome to the Fresher Welcome admin portal!</p>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-xl p-4">
          {error}
          <button 
            onClick={fetchStats}
            className="ml-4 bg-red-700 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center min-h-64">
          <div className="text-slate-300 text-lg">Loading stats...</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((card, index) => (
              <div key={index} className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-br ${card.color} rounded-xl`}>
                    <card.icon size={28} className="text-white" />
                  </div>
                  <Activity size={20} className="text-slate-500" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1">{card.label}</p>
                  <p className="text-3xl font-bold text-white">{card.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => window.location.href = '/admin/tickets'}
                  className="p-4 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors text-left"
                >
                  <Ticket className="text-gold mb-2" size={24} />
                  <span className="text-white font-medium block">Generate Tickets</span>
                  <span className="text-slate-400 text-xs">Create new student tickets</span>
                </button>
                <button
                  onClick={() => window.location.href = '/admin/candidates'}
                  className="p-4 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors text-left"
                >
                  <Crown className="text-gold mb-2" size={24} />
                  <span className="text-white font-medium block">Manage Candidates</span>
                  <span className="text-slate-400 text-xs">Manage nominees in all {categories.length} categories</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">System Status</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Live Results</span>
                  <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm font-medium">
                    Configurable
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Database</span>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                    Connected
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Voting System</span>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
