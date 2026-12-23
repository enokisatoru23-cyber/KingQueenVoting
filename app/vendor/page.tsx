'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { QrCode, CheckCircle, XCircle, DollarSign, History } from 'lucide-react'
import { Html5QrcodeScanner } from 'html5-qrcode'

interface Ticket {
  _id: string
  food_credit: number
  is_scanned: boolean
}

interface Transaction {
  _id: string
  ticket_id: string
  amount: number
  createdAt: string
}

interface User {
  _id: string
  email: string
  role: 'admin' | 'vendor'
  vendor_name?: string
  received_credit: number
}

export default function VendorPage() {
  const [user, setUser] = useState<User | null>(null)
  const [scanning, setScanning] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [amount, setAmount] = useState('')
  const [processing, setProcessing] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const scannerRef = useRef<HTMLDivElement>(null)
  const qrScannerRef = useRef<Html5QrcodeScanner | null>(null)
  const router = useRouter()

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser')
    if (!authUserStr) {
      router.push('/auth/vendor-login')
      return
    }

    const authUser = JSON.parse(authUserStr)
    if (authUser.role !== 'vendor') {
      router.push('/auth/vendor-login')
      return
    }

    const userId = authUser._id || authUser.id
    if (userId) {
      setUser({ ...authUser, _id: userId })
      fetchData(userId)
    }
  }, [router])

  const fetchData = async (vendorId: string) => {
    try {
      console.log('Vendor fetchData - vendorId:', vendorId)
      // Fetch transactions
      const transactionsRes = await fetch(`/api/transactions?vendorId=${vendorId}`, { cache: 'no-store' })
      const transactionsData = await transactionsRes.json()
      console.log('Vendor fetchData - transactions:', transactionsData)
      setTransactions(Array.isArray(transactionsData) ? transactionsData : [])

      // Fetch user details to get received_credit
      const userRes = await fetch(`/api/users?id=${vendorId}`, { cache: 'no-store' })
      console.log('Vendor fetchData - userRes status:', userRes.status)
      const userData = await userRes.json()
      console.log('Vendor fetchData - userData:', userData)
      if (userData && userData._id) {
        console.log('Vendor fetchData - setting user with received_credit:', userData.received_credit)
        // Force a re-render by creating a new object
        setUser({ ...userData })
      }
    } catch (error) {
      console.error('Vendor fetchData error:', error)
    }
  }

  const startScanner = () => {
    setScanning(true)
    setMessage(null)
    setSelectedTicket(null)
    setAmount('')
  }

  useEffect(() => {
    if (scanning && scannerRef.current) {
      qrScannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      )

      qrScannerRef.current.render(
        async (decodedText) => {
          await handleScan(decodedText)
        },
        (_error) => {
          // Ignore scanner errors like "No MultiFormat Readers" - they're normal when no QR is in view
        }
      )
    }

    return () => {
      if (qrScannerRef.current) {
        qrScannerRef.current.clear().catch(() => {})
      }
    }
  }, [scanning])

  const handleScan = async (ticketId: string) => {
    try {
      // Clean the ticket ID - remove any non-alphanumeric characters
      const cleanedTicketId = ticketId.replace(/[^a-zA-Z0-9]/g, '')
      console.log('Vendor handleScan - initial ticket:', ticketId, 'cleaned:', cleanedTicketId)

      const res = await fetch(`/api/tickets?id=${cleanedTicketId}`, { cache: 'no-store' })
      if (!res.ok) {
        setMessage({ type: 'error', text: 'Invalid ticket!' })
        return
      }

      const ticket = await res.json()

      // Ensure correct types
      const processedTicket = {
        ...ticket,
        food_credit: Number(ticket.food_credit ?? 50)
      }

      if (!processedTicket.is_scanned) {
        await fetch('/api/tickets', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: processedTicket._id, is_scanned: true }),
          cache: 'no-store'
        })
      }

      setSelectedTicket(processedTicket)
      setScanning(false)
      if (qrScannerRef.current) {
        qrScannerRef.current.clear().catch((err) => console.error(err))
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Something went wrong!' })
    }
  }

  const processPayment = async () => {
    if (!selectedTicket || !amount || !user) {
      console.log('Process payment - missing required fields:', { selectedTicket, amount, user })
      return
    }

    const paymentAmount = parseFloat(amount)
    console.log('Process payment - paymentAmount:', paymentAmount, 'user._id:', user._id)
    if (paymentAmount <= 0 || paymentAmount > selectedTicket.food_credit) {
      setMessage({ type: 'error', text: 'Invalid amount or insufficient funds!' })
      return
    }

    setProcessing(true)
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: selectedTicket._id, vendorId: user._id, amount: paymentAmount }),
        cache: 'no-store'
      })
      console.log('Process payment - response status:', res.status)

      if (res.ok) {
        const updatedTicket = await fetch(`/api/tickets?id=${selectedTicket._id}`, { cache: 'no-store' }).then(r => r.json())
        setMessage({ type: 'success', text: `Payment of ${paymentAmount.toLocaleString()} MMK processed!` })
        setSelectedTicket(updatedTicket)
        setAmount('')
        await fetchData(user._id)
      } else {
        const errorData = await res.json()
        console.log('Process payment - error:', errorData)
        setMessage({ type: 'error', text: 'Failed to process payment!' })
      }
    } catch (error) {
      console.error('Process payment - error:', error)
      setMessage({ type: 'error', text: 'Failed to process payment!' })
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      {message && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 ${
            message.type === 'success'
              ? 'bg-green-900/30 border border-green-700 text-green-300'
              : 'bg-red-900/30 border border-red-700 text-red-300'
          }`}
        >
          {message.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Total Received Credit */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <DollarSign size={20} className="text-slate-400" />
          Total Received
        </h3>
        <p className="text-4xl font-bold text-gold">{Number(user?.received_credit || 0).toLocaleString()} MMK</p>
      </div>

      {scanning ? (
        <div className="bg-slate-800 rounded-2xl overflow-hidden mb-4">
          <div id="qr-reader" ref={scannerRef}></div>
          <button
            onClick={() => {
              setScanning(false)
              if (qrScannerRef.current) {
                qrScannerRef.current.clear().catch((err) => console.error(err))
              }
            }}
            className="w-full bg-slate-700 text-white py-3 font-medium"
          >
            Cancel
          </button>
        </div>
      ) : selectedTicket ? (
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-6">Ticket Details</h2>

          <div className="bg-gradient-to-br from-royal-blue to-deep-purple rounded-xl p-4 mb-6">
            <p className="text-slate-300 text-sm mb-1">Ticket ID</p>
            <p className="text-white font-mono text-lg mb-4">#{selectedTicket._id ? selectedTicket._id.slice(-8) : 'N/A'}</p>
            <div>
              <p className="text-slate-300 text-sm mb-1">Remaining Credit</p>
              <p className="text-3xl font-bold text-gold">{Number(selectedTicket.food_credit).toLocaleString()} MMK</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Amount (MMK)</label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  step="1"
                  min="0"
                  max={selectedTicket.food_credit}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-4 text-white text-xl font-medium focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <button
              onClick={processPayment}
              disabled={processing || !amount || parseFloat(amount) <= 0}
              className="w-full bg-gold hover:bg-yellow-300 text-royal-blue py-4 rounded-xl font-bold text-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : 'Process Payment'}
            </button>

            <button
              onClick={() => setSelectedTicket(null)}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white py-4 rounded-xl font-medium transition-colors"
            >
              Scan New Ticket
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={startScanner}
          className="w-full bg-gradient-to-br from-royal-blue to-deep-purple rounded-2xl p-8 text-center hover:opacity-90 transition-opacity"
        >
          <QrCode size={64} className="text-gold mx-auto mb-4" />
          <p className="text-2xl font-bold text-white mb-2">Scan Ticket</p>
          <p className="text-slate-300">Tap to start scanning</p>
        </button>
      )}

      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <History size={20} className="text-slate-400" />
          Recent Transactions
        </h3>
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No transactions yet</p>
          ) : (
            transactions.map((tx) => {
              const ticketIdDisplay = tx.ticket_id ? tx.ticket_id.slice(-8) : 'N/A'
              return (
                <div key={tx._id} className="flex items-center justify-between p-3 bg-slate-700 rounded-xl">
                  <div>
                    <p className="text-sm text-slate-300">Ticket #{ticketIdDisplay}</p>
                    <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="text-lg font-bold text-gold">+{Number(tx.amount).toLocaleString()} MMK</p>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
