import QRCode from 'qrcode'
import { ticketLoginUrl } from './ticket-login'
import cloudinary from './cloudinary'
import { Readable } from 'stream'

export async function uploadImageBufferToCloudinary(
  buffer: Buffer,
  ticketId: string,
  type: 'front' | 'back',
  isVIP: boolean = false
): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'fresher-welcome-ticket-qr',
        public_id: `${isVIP ? 'vip-' : ''}${ticketId}-${type}`,
        resource_type: 'image'
      },
      (error, result) => {
        if (error) reject(error)
        else resolve(result!.secure_url)
      }
    )
    Readable.from(buffer).pipe(uploadStream)
  })
}

export async function generateCloudinaryTicketUrl(
  ticketId: string,
  type: 'front' | 'back',
  isVIP: boolean = false,
  origin?: string
): Promise<string> {
  // Generate QR code as data URL
  const qrDataUrl = await QRCode.toDataURL(ticketLoginUrl(ticketId, origin), { width: 300, margin: 4 })
  
  // Upload QR code to Cloudinary in fresher-welcome-ticket-qr folder
  const qrUpload = await cloudinary.uploader.upload(qrDataUrl, {
    folder: 'fresher-welcome-ticket-qr',
    public_id: `qr-${ticketId}`,
  })

  // Select base template from ticket-template folder
  const baseImage = isVIP
    ? (type === 'front' ? 'ticket-template/Vip_front' : 'ticket-template/Vip_back')
    : (type === 'front' ? 'ticket-template/front' : 'ticket-template/back')

  // Cloudinary transformation to overlay QR code
  // VIP: left=240, top=368, width=224, height=221
  // Regular: left=224, top=402, width=223, height=227
  const qrLeft = isVIP ? '240' : '224'
  const qrTop = isVIP ? '368' : '402'
  const qrWidth = isVIP ? '224' : '223'
  const qrHeight = isVIP ? '221' : '227'

  const transformedUrl = cloudinary.url(baseImage, {
    secure: true,
    transformation: [
      {
        overlay: qrUpload.public_id,
        gravity: 'north_west',
        x: qrLeft,
        y: qrTop,
        width: qrWidth,
        height: qrHeight,
        crop: 'fill',
      },
    ],
  })

  return transformedUrl
}
