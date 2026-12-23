'use client'

import { readTicketId } from '@/lib/ticket-login'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { QrCode, Camera } from 'lucide-react'
import { Scanner } from '@yudiel/react-qr-scanner'

export default function LoginPage() {
  const router = useRouter()
  const [scanning, setScanning] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const pending = useRef(false)
  const handleScan = useCallback(async (ticketId: string) => {
    if (pending.current) return
    pending.current = true
    setLoading(true)
    setError('')
    try {
      const cleanTicketId = readTicketId(ticketId)
      if (!cleanTicketId) {
        setError('Invalid ticket ID')
        return
      }

      const res = await fetch(`/api/tickets?id=${cleanTicketId}`)
      if (!res.ok) {
        setError('Invalid ticket')
        return
      }
      const ticket = await res.json()
      
      if (!ticket || !ticket._id || Array.isArray(ticket)) {
        setError('Invalid ticket data')
        return
      }
      
      // Activate ticket if it's inactive
      if (ticket.disabled) {
        const updateRes = await fetch(`/api/tickets?id=${ticket._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ disabled: false }),
        })
        if (!updateRes.ok) {
          setError('Could not activate ticket. Please try again.')
          return
        }
      }
      
      // Always store full _id
      localStorage.setItem('ticketId', ticket._id)
      router.replace('/')
    } catch (e) {
      console.error('Login handleScan error:', e)
      setError('Something went wrong')
    } finally {
      pending.current = false
      setLoading(false)
      setScanning(false)
    }
  }, [router])

  useEffect(() => {
    if (!window.location.hash.startsWith('#ticketId=')) return
    const link = window.location.href
    window.history.replaceState(window.history.state, '', window.location.pathname)
    void handleScan(link)
  }, [handleScan])

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualCode) {
      handleScan(manualCode)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-royal-blue to-deep-purple rounded-full mb-4">
            <QrCode size={48} className="text-gold" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome!
          </h1>
          <p className="text-slate-400">
            Scan your ticket QR to enter
          </p>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-300 p-4 rounded-xl mb-4">
            {error}
          </div>
        )}

        {scanning ? (
          <div className="rounded-2xl overflow-hidden mb-4">
            <Scanner
              onScan={(result) => {
                if (result.length > 0) {
                  handleScan(result[0].rawValue)
                }
              }}
              onError={(error) => console.error(error)}
              constraints={{ facingMode: 'environment' }}
              classNames={{
                video: "w-full h-64 object-cover"
              }}
            />
            <button
              onClick={() => setScanning(false)}
              className="w-full bg-slate-700 text-white py-3 font-medium"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={() => setScanning(true)}
              className="w-full bg-gold text-royal-blue font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-yellow-300 transition-colors"
            >
              <Camera size={24} />
              Scan QR Code
            </button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-slate-900 text-slate-400">
                  or enter code manually
                </span>
              </div>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-4">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Enter ticket ID"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-700 text-white font-bold py-4 rounded-xl hover:bg-slate-600 transition-colors disabled:opacity-50"
              >
                {loading ? 'Checking...' : 'Enter'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
