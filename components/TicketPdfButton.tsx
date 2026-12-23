import { useState } from 'react'
import { Download } from 'lucide-react'

export default function TicketPdfButton({ tickets, vip = false }: {
  tickets: { _id: string }[]
  vip?: boolean
}) {
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const { createTicketPdf } = await import('@/lib/ticket-pdf')
      const pdf = await createTicketPdf(tickets, vip)
      pdf.save(vip ? 'vip-tickets.pdf' : 'tickets.pdf')
    } catch (error) {
      console.error(error)
      alert('Could not create the ticket PDF. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="text-right">
      <button
        onClick={download}
        disabled={busy || !tickets.length}
        className="inline-flex items-center gap-2 bg-gold hover:bg-yellow-300 text-royal-blue px-6 py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
      >
        <Download size={20} />
        {busy ? 'Preparing PDF...' : 'Download All PDF'}
      </button>
      <p className="mt-2 text-xs text-slate-300">A4 portrait, actual size, double-sided, flip on long edge</p>
    </div>
  )
}
