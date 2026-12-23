'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import BottomNavigation from '@/components/BottomNavigation'
import YouTubeLive from '@/components/YouTubeLive'

export default function Home() {
  const router = useRouter()
  const [ticket, setTicket] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const isVIP = Boolean(ticket?.isVIP)

  useEffect(() => {
    const storedTicketId = localStorage.getItem('ticketId')
    if (!storedTicketId || storedTicketId === 'undefined') {
      localStorage.removeItem('ticketId')
      router.push('/login')
      return
    }
    loadTicket(storedTicketId)
  }, [router])

  const loadTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/tickets?id=${ticketId}`)
      const data = await res.json()
      
      if (!res.ok || !data || Array.isArray(data)) {
        localStorage.removeItem('ticketId')
        router.push('/login')
        return
      }
      
      // If we got a ticket and the stored ID is different (partial match), update localStorage
      if (data._id !== ticketId) {
        localStorage.setItem('ticketId', data._id)
      }
      
      setTicket(data)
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

  const ticketIdDisplay = ticket?._id ? ticket._id.slice(-8) : 'N/A'

  return (
    <div className="pb-48">
      <div className="p-6">
        <div className={`rounded-2xl p-6 mb-6 ${
          isVIP 
            ? 'bg-gradient-to-br from-amber-900 via-yellow-800 to-amber-900 border-2 border-yellow-500/30' 
            : 'bg-gradient-to-br from-royal-blue to-deep-purple'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <h1 className={`text-2xl font-bold ${isVIP ? 'text-yellow-300' : 'text-gold'}`}>
              Welcome! 👑
            </h1>
            {isVIP && (
              <span className="bg-yellow-400/20 text-yellow-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-yellow-400/30">
                VIP
              </span>
            )}
          </div>
          <p className={isVIP ? 'text-yellow-100' : 'text-slate-200'}>
            {isVIP ? 'Teacher' : 'Ticket'} #{ticketIdDisplay}
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-slate-400 text-sm">Food Credit</p>
            <p className="text-3xl font-bold text-gold">
              {Number(ticket?.food_credit || 0).toLocaleString()} MMK
            </p>
          </div>
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-slate-400 text-sm">Votes Cast</p>
            <p className="text-3xl font-bold text-white">
              {(ticket?.voted_king ? 1 : 0) + (ticket?.voted_queen ? 1 : 0)}/2
            </p>
          </div>
        </div>

        {isVIP && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6">
            <p className="text-yellow-400 text-sm font-medium mb-1">🌟 VIP Benefits</p>
            <p className="text-slate-300 text-xs">
              Enjoy priority seating, complimentary refreshments, and exclusive access to VIP area!
            </p>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={() => router.push('/contestants')}
            className={`w-full font-bold py-4 rounded-xl transition-colors ${
              isVIP 
                ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-amber-900 hover:from-yellow-400 hover:to-amber-500' 
                : 'bg-gold text-royal-blue hover:bg-yellow-300'
            }`}
          >
            Vote Now!
          </button>
          <button
            onClick={() => router.push('/wallet')}
            className="w-full bg-slate-700 text-white font-bold py-4 rounded-xl hover:bg-slate-600 transition-colors"
          >
            View Wallet
          </button>
        </div>
        
        <div className="mt-6">
          <YouTubeLive />
        </div>
      </div>
      <BottomNavigation />
    </div>
  )
}
