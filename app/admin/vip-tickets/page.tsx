'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Download, CheckCircle, XCircle, Edit, Trash2, Eye } from 'lucide-react'
import QRCodeLib from 'qrcode'
import jsPDF from 'jspdf'
import TicketDesign from '@/components/TicketDesign'

interface TicketType {
  _id: string
  food_credit: number
  voted_king: boolean
  voted_queen: boolean
  is_scanned: boolean
  disabled: boolean
  isVIP: boolean
  createdAt: string
  qrDataUrl?: string
}

export default function AdminVIPTicketsPage() {
  const router = useRouter()
  const [tickets, setTickets] = useState<TicketType[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [ticketCount, setTicketCount] = useState('10')
  const [creditAmount, setCreditAmount] = useState('10000') // VIP has higher credit
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editForm, setEditForm] = useState<Partial<TicketType>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser')
    if (!authUserStr) {
      router.push('/auth/login')
      return
    }

    const authUser = JSON.parse(authUserStr)
    if (authUser.role !== 'admin') {
      router.push('/auth/login')
      return
    }

    fetchTickets()
  }, [router])

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets', { cache: 'no-store' })
      const data = await res.json()
      console.log('Fetched tickets data:', data)

      const allTickets = Array.isArray(data) ? data : []
      const vipTickets = allTickets.filter((t: any) => t.isVIP)

      const ticketsWithQRs = await Promise.all(
        vipTickets.map(async (ticket: any) => ({
          ...ticket,
          food_credit: Number(ticket.food_credit ?? 10000),
          qrDataUrl: await QRCodeLib.toDataURL(ticket._id, { width: 200 }),
        }))
      )
      console.log('VIP tickets with QRs:', ticketsWithQRs)

      setTickets(ticketsWithQRs)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const generateTickets = async () => {
    setGenerating(true)
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          count: ticketCount, 
          credit: creditAmount,
          isVIP: true
        }),
      })
      
      if (res.ok) {
        await fetchTickets()
      }
    } catch (e) {
      console.error(e)
    } finally {
      setGenerating(false)
    }
  }

  const toggleDisable = async (ticket: TicketType) => {
    try {
      console.log('Toggling VIP ticket:', ticket._id, !ticket.disabled)
      await fetch(`/api/tickets?id=${ticket._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disabled: !ticket.disabled }),
      })
      await fetchTickets()
    } catch (e) {
      console.error(e)
    }
  }

  const deleteTicket = async (ticketId: string) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return
    try {
      await fetch(`/api/tickets?id=${ticketId}`, {
        method: 'DELETE',
      })
      await fetchTickets()
    } catch (e) {
      console.error(e)
    }
  }

  const downloadTicketImage = async (ticketId: string, type: 'front' | 'back') => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/image/${type}`)
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `vip-ticket-${ticketId.slice(-8)}-${type}.png`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
    }
  }

  const downloadPDF = async () => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const qrSize = 40
    const margin = 15
    const cols = 4
    const rows = 5
    const cellWidth = (pageWidth - margin * 2) / cols
    const cellHeight = (pageHeight - margin * 2) / rows

    let currentTicket = 0
    const ticketsPerPage = cols * rows

    for (let page = 0; page < Math.ceil(tickets.length / ticketsPerPage); page++) {
      if (page > 0) doc.addPage()

      for (let row = 0; row < rows && currentTicket < tickets.length; row++) {
        for (let col = 0; col < cols && currentTicket < tickets.length; col++) {
          const ticket = tickets[currentTicket]
          const x = margin + col * cellWidth
          const y = margin + row * cellHeight

          if (ticket.qrDataUrl) {
            doc.addImage(ticket.qrDataUrl, 'PNG', x + (cellWidth - qrSize) / 2, y + 5, qrSize, qrSize)
          }

          const ticketIdDisplay = ticket._id ? ticket._id.slice(-8) : 'N/A'
          doc.setFontSize(8)
          doc.text(`VIP Ticket #${ticketIdDisplay}`, x + cellWidth / 2, y + qrSize + 12, { align: 'center' })
          doc.text(`${Number(ticket.food_credit).toLocaleString()} MMK`, x + cellWidth / 2, y + qrSize + 17, { align: 'center' })

          currentTicket++
        }
      }
    }

    doc.save('vip-tickets.pdf')
  }

  const updateTicket = async () => {
    setSaving(true)
    try {
      console.log('Updating VIP ticket:', selectedTicket?._id, editForm)
      const updateData = {
        food_credit: editForm.food_credit,
        is_scanned: editForm.is_scanned,
        disabled: editForm.disabled
      }
      await fetch(`/api/tickets?id=${selectedTicket?._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      })
      await fetchTickets()
      setIsEditModalOpen(false)
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-slate-300 text-lg">Loading VIP tickets...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">VIP Ticket Management 👑</h1>
          <p className="text-slate-400">Generate and manage VIP tickets for teachers</p>
        </div>
        <button
          onClick={downloadPDF}
          className="flex items-center gap-2 bg-gold hover:bg-yellow-300 text-royal-blue px-6 py-3 rounded-xl font-bold transition-colors"
        >
          <Download size={20} />
          Download All PDF
        </button>
      </div>

      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Plus size={20} className="text-gold" />
          Generate New VIP Tickets
        </h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-slate-300 text-sm font-medium mb-2">Number of Tickets</label>
            <input
              type="number"
              value={ticketCount}
              onChange={(e) => setTicketCount(e.target.value)}
              min="1"
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
            />
          </div>
          <div className="flex-1">
            <label className="block text-slate-300 text-sm font-medium mb-2">Food Credit (MMK)</label>
            <input
              type="number"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              min="0"
              step="1"
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={generateTickets}
              disabled={generating}
              className="w-full md:w-auto bg-gold hover:bg-yellow-300 text-royal-blue px-8 py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              {generating ? 'Generating...' : 'Generate VIP Tickets'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">VIP Ticket ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Credit</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Votes</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {tickets.map((ticket) => {
                const ticketIdDisplay = ticket._id ? ticket._id.slice(-8) : 'N/A'
                return (
                  <tr key={ticket._id} className="hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-200">#{ticketIdDisplay}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gold">
                      {Number(ticket.food_credit).toLocaleString()} MMK
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className={ticket.voted_king ? 'text-green-400' : 'text-slate-500'}>K</span>
                        <span className={ticket.voted_queen ? 'text-green-400' : 'text-slate-500'}>Q</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                          ticket.disabled ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                        }`}>
                          {ticket.disabled ? <XCircle size={12} /> : <CheckCircle size={12} />}
                          {ticket.disabled ? 'Disabled' : 'Active'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setSelectedTicket(ticket); setIsModalOpen(true) }}
                          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-blue-400 transition-colors"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => downloadTicketImage(ticket._id, 'front')}
                          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-yellow-400 transition-colors"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => { setSelectedTicket(ticket); setEditForm({ ...ticket }); setIsEditModalOpen(true) }}
                          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-yellow-400 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => toggleDisable(ticket)}
                          className={`p-2 rounded-lg transition-colors ${
                            ticket.disabled ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                          }`}
                        >
                          {ticket.disabled ? <CheckCircle size={16} /> : <XCircle size={16} />}
                        </button>
                        <button
                          onClick={() => deleteTicket(ticket._id)}
                          className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && selectedTicket && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-900 rounded-3xl p-8 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">VIP Ticket Preview 👑</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>
            <div className="space-y-6">
              <TicketDesign ticket={{ ...selectedTicket, isVIP: true }} />
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => downloadTicketImage(selectedTicket._id, 'front')}
                  className="px-6 py-3 bg-gradient-to-br from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg"
                >
                  Download Front
                </button>
                <button
                  onClick={() => downloadTicketImage(selectedTicket._id, 'back')}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all shadow-lg"
                >
                  Download Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isEditModalOpen && selectedTicket && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Edit VIP Ticket</h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Food Credit (MMK)</label>
                <input
                  type="number"
                  value={editForm.food_credit}
                  onChange={(e) => setEditForm({ ...editForm, food_credit: Number(e.target.value) })}
                  min="0"
                  step="1"
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-scanned"
                  checked={editForm.is_scanned}
                  onChange={(e) => setEditForm({ ...editForm, is_scanned: e.target.checked })}
                  className="w-4 h-4 text-gold focus:ring-gold"
                />
                <label htmlFor="edit-scanned" className="text-slate-300">Scanned</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-disabled"
                  checked={editForm.disabled}
                  onChange={(e) => setEditForm({ ...editForm, disabled: e.target.checked })}
                  className="w-4 h-4 text-gold focus:ring-gold"
                />
                <label htmlFor="edit-disabled" className="text-slate-300">Disabled</label>
              </div>
              <button
                onClick={updateTicket}
                disabled={saving}
                className="w-full bg-gold hover:bg-yellow-300 text-royal-blue font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
