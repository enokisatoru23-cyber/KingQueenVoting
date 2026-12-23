import QRCode from 'qrcode'
import { ticketLoginUrl } from './ticket-login'
import sharp from 'sharp'
import path from 'path'
import fs from 'fs/promises'

export async function generateTicketImage(
  ticketId: string, 
  type: 'front' | 'back', 
  isVIP: boolean = false,
  saveToFile = false,
  origin?: string
) {
  const frontPath = path.join(process.cwd(), 'assets', isVIP ? 'Vip_front.png' : 'front.png')
  const backPath = path.join(process.cwd(), 'assets', isVIP ? 'Vip_back.png' : 'back.png')
  
  const qrDataUrl = await QRCode.toDataURL(ticketLoginUrl(ticketId, origin), { width: 300, margin: 4 })
  const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64')
  
  // Resize QR code: VIP has 224x221, regular has 223x227
  const qrWidth = isVIP ? 224 : 223
  const qrHeight = isVIP ? 221 : 227
  const resizedQrBuffer = await sharp(qrBuffer)
    .resize(qrWidth, qrHeight, { fit: 'fill' })
    .png()
    .toBuffer()

  let imageBuffer: Buffer
  if (type === 'front') {
    // Position QR exactly: VIP has left 240, top 368; regular has left 224, top 402
    const qrLeft = isVIP ? 240 : 224
    const qrTop = isVIP ? 368 : 402
    imageBuffer = await sharp(frontPath)
      .composite([
        {
          input: resizedQrBuffer,
          left: qrLeft,
          top: qrTop,
        }
      ])
      .png()
      .toBuffer()
  } else {
    // For back, just return as is
    imageBuffer = await sharp(backPath).png().toBuffer()
  }

  // Save to file if requested (only in development)
  if (saveToFile && process.env.NODE_ENV === 'development') {
    const ticketsFolder = path.join(process.cwd(), 'tickets')
    try {
      await fs.access(ticketsFolder)
    } catch {
      await fs.mkdir(ticketsFolder, { recursive: true })
    }
    
    const fileName = `${isVIP ? 'vip-' : ''}${ticketId}-${type}.png`
    const filePath = path.join(ticketsFolder, fileName)
    await fs.writeFile(filePath, imageBuffer)
    console.log(`Saved ticket image to ${filePath}`)
  }

  return imageBuffer
}
