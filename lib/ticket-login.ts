export function ticketLoginUrl(ticketId: string, origin?: string) {
  const configured = process.env.NEXT_PUBLIC_FRONTEND_URL?.trim()
  const current = origin || (typeof window !== 'undefined' ? window.location.origin : '')
  const base = configured && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(configured).hostname)
    ? configured
    : current || configured
  if (!base) throw new Error('Set NEXT_PUBLIC_FRONTEND_URL before generating tickets')
  const url = new URL('/login', base)
  // Keep the ticket out of the initial page request and referrer.
  url.hash = new URLSearchParams({ ticketId }).toString()
  return url.href
}

export function readTicketId(input: string) {
  const value = input.trim()
  if (/^https?:/i.test(value)) {
    try {
      const url = new URL(value)
      if (url.pathname !== '/login') return ''
      const id = new URLSearchParams(url.hash.slice(1)).get('ticketId') || ''
      return /^[a-f0-9]{24}$/i.test(id) ? id.toLowerCase() : ''
    } catch {
      return ''
    }
  }
  const id = value.replace(/^#/, '').replace(/\s/g, '')
  return /^(?:[a-f0-9]{8}|[a-f0-9]{24})$/i.test(id) ? id.toLowerCase() : ''
}
