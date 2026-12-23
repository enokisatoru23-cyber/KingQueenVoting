'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import BottomNavigation from '@/components/BottomNavigation'
import { Wallet, Crown, History } from 'lucide-react'

interface Transaction {
  _id: string
  vendor_name: string
  amount: number
  createdAt: string
}

export default function WalletPage() {
  const router = useRouter()
  const [ticket, setTicket] = useState<any>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const isVIP = Boolean(ticket?.isVIP)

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
      const [ticketRes, transactionsRes] = await Promise.all([
        fetch(`/api/tickets?id=${ticketId}`),
        fetch(`/api/transactions?ticketId=${ticketId}`)
      ])
      
      const ticketData = await ticketRes.json()
      const transactionsData = await transactionsRes.json()
      
      if (!ticketRes.ok || !ticketData || Array.isArray(ticketData)) {
        localStorage.removeItem('ticketId')
        router.push('/login')
        return
      }
      
      // If we got a ticket and the stored ID is different (partial match), update localStorage
      if (ticketData._id !== ticketId) {
        localStorage.setItem('ticketId', ticketData._id)
      }
      
      // Ensure food_credit is a number
      const processedTicket = {
        ...ticketData,
        food_credit: Number(ticketData.food_credit ?? (ticketData.isVIP ? 10000 : 5000))
      }
      
      setTicket(processedTicket)
      setTransactions(transactionsData || [])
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">
            My Wallet 💳
          </h1>
          {isVIP && (
            <span className="bg-yellow-400/20 text-yellow-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-yellow-400/30 flex items-center gap-1">
              <Crown size={12} />
              VIP
            </span>
          )}
        </div>
        
        <div className={`rounded-2xl p-6 ${
          isVIP
            ? 'bg-gradient-to-br from-amber-900 via-yellow-800 to-amber-900 border-2 border-yellow-500/30'
            : 'bg-gradient-to-br from-royal-blue to-deep-purple'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <Wallet size={32} className={isVIP ? 'text-yellow-300' : 'text-gold'} />
            <span className={`text-sm ${isVIP ? 'text-yellow-100' : 'text-slate-300'}`}>
              {isVIP ? 'Teacher' : 'Ticket'} #{ticketIdDisplay}
            </span>
          </div>
          <div>
            <p className={`text-sm mb-1 ${isVIP ? 'text-yellow-200' : 'text-slate-300'}`}>Available Balance</p>
            <p className="text-4xl font-bold text-white">
              {Number(ticket?.food_credit ?? 0).toLocaleString()} MMK
            </p>
          </div>
        </div>

        {isVIP && (
          <div className="mt-6 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
            <p className="text-yellow-400 text-sm font-medium mb-2">🌟 VIP Wallet Benefits</p>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Complimentary refreshments</li>
              <li>• Priority access to food stalls</li>
              <li>• Higher initial credit</li>
            </ul>
          </div>
        )}

        {/* Transaction History */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <History size={20} className="text-slate-400" />
            Transaction History
          </h2>
          
          {transactions.length === 0 ? (
            <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
              <p className="text-slate-400">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx._id} className="bg-slate-800 rounded-xl p-4 border border-slate-700 flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{tx.vendor_name}</p>
                    <p className="text-slate-400 text-xs">
                      {new Date(tx.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <p className="text-gold font-bold text-lg">
                    -{Number(tx.amount).toLocaleString()} MMK
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <BottomNavigation />
    </div>
  )
}
