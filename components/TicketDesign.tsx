'use client'

import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { ticketLoginUrl } from '@/lib/ticket-login'

interface TicketDesignProps {
  ticket: any
}

export default function TicketDesign({ ticket }: TicketDesignProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const frontRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  const isVIP = Boolean(ticket?.isVIP)

  useEffect(() => {
    if (ticket?._id) {
      QRCode.toDataURL(ticketLoginUrl(ticket._id), { width: 240, margin: 4 }).then(setQrDataUrl)
    }
  }, [ticket?._id])

  const ticketIdDisplay = ticket?._id ? ticket._id.slice(-8).toUpperCase() : 'N/A'
  const foodCredit = Number(ticket?.food_credit ?? (isVIP ? 10000 : 5000))

  return (
    <div className="space-y-6">
      <div ref={frontRef} className={
        isVIP
          ? 'w-full max-w-md mx-auto bg-gradient-to-br from-amber-900 via-yellow-800 to-amber-900 rounded-3xl overflow-hidden shadow-2xl border-2 border-yellow-500/30 p-6'
          : 'w-full max-w-md mx-auto bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-950 rounded-3xl overflow-hidden shadow-2xl border border-indigo-700/50 p-6'
      }>
        <div className="text-center mb-8">
          <div className={
            isVIP
              ? 'inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full mb-4 shadow-lg'
              : 'inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-4 shadow-lg'
          }>
            <span className="text-4xl">👑</span>
          </div>
          {isVIP && (
            <span className="inline-block bg-yellow-400/20 text-yellow-300 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-yellow-400/30 mb-2">
              TEACHER VIP PASS
            </span>
          )}
          <h1 className={
            isVIP
              ? 'text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-amber-300 tracking-wide'
              : 'text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400 tracking-wide'
          }>
            FRESHER WELCOME
          </h1>
          <p className={
            isVIP ? 'text-yellow-100 text-sm mt-2 font-medium tracking-wider uppercase'
            : 'text-indigo-200 text-sm mt-2 font-medium tracking-wider uppercase'
          }>
            King & Queen Selection
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 my-6">
          <div className={
            isVIP
              ? 'h-px bg-gradient-to-r from-transparent via-yellow-300 to-transparent flex-1'
              : 'h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent flex-1'
          }></div>
          <div className={
            isVIP ? 'w-3 h-3 bg-yellow-300 rounded-full' : 'w-3 h-3 bg-yellow-400 rounded-full'
          }></div>
          <div className={
            isVIP
              ? 'h-px bg-gradient-to-r from-transparent via-yellow-300 to-transparent flex-1'
              : 'h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent flex-1'
          }></div>
        </div>

        <div className="text-center mb-8">
          <p className={
            isVIP ? 'text-yellow-200 text-xs uppercase tracking-widest mb-1'
            : 'text-indigo-300 text-xs uppercase tracking-widest mb-1'
          }>
            {isVIP ? 'VIP Ticket Code' : 'Ticket Code'}
          </p>
          <p className="text-3xl font-black text-white font-mono tracking-widest">
            #{ticketIdDisplay}
          </p>
        </div>

        <div className="flex justify-center mb-6">
          <div className={
            isVIP
              ? 'bg-gradient-to-br from-yellow-100 to-yellow-200 p-4 rounded-2xl shadow-xl'
              : 'bg-white p-4 rounded-2xl shadow-xl'
          }>
            {qrDataUrl && <img src={qrDataUrl} alt="QR Code" className="w-40 h-40" />}
          </div>
        </div>

        <div className={
          isVIP ? 'text-center text-yellow-200 text-xs space-y-1'
          : 'text-center text-indigo-300 text-xs space-y-1'
        }>
          <p>{isVIP ? '👨‍🏫 Teacher Entry Pass' : '🎓 Student Entry Pass'}</p>
          <p>📅 Valid on Event Day</p>
          <p>🍔 Food Credit: {foodCredit.toLocaleString()} MMK</p>
        </div>
      </div>

      <div ref={backRef} className={
        isVIP
          ? 'w-full max-w-md mx-auto bg-gradient-to-br from-amber-900 via-yellow-900 to-amber-900 rounded-3xl overflow-hidden shadow-2xl border border-yellow-700/50 p-6'
          : 'w-full max-w-md mx-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50 p-6'
      }>
        <h2 className="text-xl font-bold mb-6 text-center text-yellow-400">
          {isVIP ? 'VIP Event Details 👑' : 'Event Details'}
        </h2>

        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-slate-700/30 rounded-xl">
            <span className="text-2xl">📍</span>
            <div>
              <p className={
                isVIP
                  ? 'text-yellow-300 text-xs uppercase tracking-wider mb-1'
                  : 'text-slate-400 text-xs uppercase tracking-wider mb-1'
              }>Venue</p>
              <p className="text-white font-semibold">Main Campus Auditorium</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-slate-700/30 rounded-xl">
            <span className="text-2xl">📅</span>
            <div>
              <p className={
                isVIP
                  ? 'text-yellow-300 text-xs uppercase tracking-wider mb-1'
                  : 'text-slate-400 text-xs uppercase tracking-wider mb-1'
              }>Date & Time</p>
              <p className="text-white font-semibold">To Be Announced</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-slate-700/30 rounded-xl">
            <span className="text-2xl">🎤</span>
            <div>
              <p className={
                isVIP
                  ? 'text-yellow-300 text-xs uppercase tracking-wider mb-1'
                  : 'text-slate-400 text-xs uppercase tracking-wider mb-1'
              }>Organized By</p>
              <p className="text-white font-semibold">Student Council Committee</p>
            </div>
          </div>

          <div className={
            isVIP
              ? 'flex items-start gap-3 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-xl'
              : 'flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl'
          }>
            <span className="text-2xl">⚠️</span>
            <div>
              <p className={
                isVIP
                  ? 'text-yellow-300 text-xs uppercase tracking-wider mb-1'
                  : 'text-yellow-400 text-xs uppercase tracking-wider mb-1'
              }>Important Note</p>
              <p className="text-slate-300 text-sm">
                {isVIP
                  ? 'VIP ticket includes priority seating and complimentary refreshments. Valid for one teacher only.'
                  : 'This ticket is valid for one person only. Do not lose your ticket.'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700">
          <p className="text-center text-slate-500 text-xs">
            Ticket Status: <span className={ticket?.disabled ? 'text-red-400' : 'text-green-400'}>
              {ticket?.disabled ? 'DISABLED' : 'ACTIVE'}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
