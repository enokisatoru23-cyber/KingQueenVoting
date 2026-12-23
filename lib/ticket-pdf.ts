import jsPDF from 'jspdf'
import QRCode from 'qrcode'
import { ticketLoginUrl } from './ticket-login'
import front from '../assets/front.png'
import back from '../assets/back.png'
import vipFront from '../assets/Vip_front.png'
import vipBack from '../assets/Vip_back.png'

async function artwork(src: string) {
  const response = await fetch(src)
  if (!response.ok) throw new Error('Ticket artwork unavailable')
  return new Uint8Array(await response.arrayBuffer())
}

export async function createTicketPdf(tickets: readonly { _id: string }[], vip: boolean) {
  const [face, reverse] = await Promise.all([
    artwork((vip ? vipFront : front).src),
    artwork((vip ? vipBack : back).src),
  ])
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })
  doc.viewerPreferences({ Duplex: 'DuplexFlipLongEdge', PrintScaling: 'None' })
  const width = 63
  const height = 90
  const left = (doc.internal.pageSize.getWidth() - 3 * width) / 2
  const top = (doc.internal.pageSize.getHeight() - 3 * height) / 2
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6)
  doc.setDrawColor(90)
  doc.setLineWidth(0.15)

  for (let start = 0; start < tickets.length; start += 9) {
    const sheet = tickets.slice(start, start + 9)
    for (const isBack of [false, true]) {
      if (start || isBack) doc.addPage()
      // Keep cut marks in the margins, clear of the artwork.
      for (let i = 0; i <= 3; i++) {
        const x = left + i * width
        const y = top + i * height
        for (const edge of [top - 4, top + 3 * height + 1]) doc.line(x, edge, x, edge + 3)
        for (const edge of [left - 4, left + 3 * width + 1]) doc.line(edge, y, edge + 3, y)
      }
      for (const [index, ticket] of sheet.entries()) {
        // Mirror slots across the entire sheet, including empty slots on the last sheet.
        const col = index % 3
        const x = left + (isBack ? 2 - col : col) * width
        const y = top + Math.floor(index / 3) * height
        const id = '#' + ticket._id.slice(-8).toUpperCase()
        if (isBack) {
          doc.addImage(reverse, 'PNG', x, y, width, height, 'back')
          doc.setTextColor(255, 255, 255)
          doc.text(id, x + width / 2, y + 73, { align: 'center' })
        } else {
          doc.addImage(face, 'PNG', x, y, width, height, 'front')
          const qr = await QRCode.toDataURL(ticketLoginUrl(ticket._id), { width: 360, margin: 4 })
          const size = vip ? 18 : 19
          doc.addImage(qr, 'PNG', x + (width - size) / 2, y + (vip ? 32.8 : 37.2), size, size, ticket._id, 'FAST')
          doc.setTextColor(12, 20, 44)
          doc.text(id, x + width / 2, y + (vip ? 52.5 : 58.4), { align: 'center' })
        }
      }
    }
    await new Promise(resolve => setTimeout(resolve, 0))
  }
  return doc
}
