'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import BottomNavigation from '@/components/BottomNavigation'
import { Coffee } from 'lucide-react'

interface AgendaItem {
  _id: string
  title: string
  isCurrent: boolean
  status: 'upcoming' | 'live' | 'finished'
  startTime?: string
  endTime?: string
  resumeTime?: string
}

export default function AgendaPage() {
  const router = useRouter()
  const [agendas, setAgendas] = useState<AgendaItem[]>([])
  const [eventResumeTime, setEventResumeTime] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const storedTicketId = localStorage.getItem('ticketId')
    if (!storedTicketId || storedTicketId === 'undefined') {
      localStorage.removeItem('ticketId')
      router.push('/login')
      return
    }
    loadData()
    const interval = setInterval(loadData, 3000)
    return () => clearInterval(interval)
  }, [router])

  const loadData = async () => {
    try {
      const [agendasRes, settingsRes] = await Promise.all([
        fetch('/api/agenda'),
        fetch('/api/settings')
      ])
      const agendasData = await agendasRes.json()
      const settings = await settingsRes.json()
      setAgendas(agendasData || [])
      setEventResumeTime(settings.event_resume_time)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      upcoming: 'bg-slate-500 text-white',
      live: 'bg-green-500 text-white',
      finished: 'bg-purple-500 text-white'
    }
    return styles[status] || styles.upcoming
  }

  const getDotColor = (status: string) => {
    const colors: Record<string, string> = {
      upcoming: 'bg-slate-500',
      live: 'bg-green-500',
      finished: 'bg-purple-500'
    }
    return colors[status] || colors.upcoming
  }

  const formatTime = (timeStr: string) => {
    const date = new Date(timeStr)
    return date.toLocaleString()
  }

  const isResumeTimePassed = () => {
    if (!eventResumeTime) return false
    const resumeDate = new Date(eventResumeTime)
    return currentTime >= resumeDate
  }

  const findLastFinishedIndex = () => {
    let lastIndex = -1
    agendas.forEach((agenda, index) => {
      if (agenda.status === 'finished') {
        lastIndex = index
      }
    })
    return lastIndex
  }

  const lastFinishedIndex = findLastFinishedIndex()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <div className="pb-48">
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gold mb-8 text-center">Event Agenda</h1>

        <div className="relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-slate-700 -translate-x-1/2 z-0"></div>

          <div className="space-y-12">
            {agendas.map((agenda, index) => (
              <React.Fragment key={agenda._id}>
                <div className="relative flex items-center">
                  <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center z-10">
                    {agenda.status === 'live' && (
                      <div className={`w-10 h-10 ${getDotColor(agenda.status)} rounded-full animate-ping absolute`}></div>
                    )}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center z-20 border-4 border-slate-900 ${getDotColor(agenda.status)}`}>
                      {agenda.status === 'live' ? '▶' : '•'}
                    </div>
                  </div>

                  <div className={`flex-1 ${
                    index % 2 === 0 ? 'pr-1/2 text-right' : 'pl-1/2 text-left'
                  }`}>
                    <div className="p-4">
                      <div className="mb-2">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${getStatusBadge(agenda.status)}`}>
                          {agenda.status.toUpperCase()}
                        </span>
                      </div>
                      <h3 className={`text-xl font-bold ${
                        agenda.status === 'live' ? 'text-green-400 animate-pulse' :
                        agenda.status === 'finished' ? 'text-purple-400' : 'text-white'
                      }`}>
                        {agenda.title}
                      </h3>
                      
                      {(agenda.startTime || agenda.endTime) && (
                        <div className="text-sm text-slate-400 mt-1">
                          {agenda.startTime && <span>Start: {agenda.startTime}</span>}
                          {agenda.startTime && agenda.endTime && <span className="mx-2">•</span>}
                          {agenda.endTime && <span>End: {agenda.endTime}</span>}
                        </div>
                      )}
                      
                      {agenda.resumeTime && (
                        <div className="mt-2 flex items-center gap-2 justify-center">
                          <Coffee size={16} className="text-amber-400" />
                          <span className="text-amber-400 text-sm font-medium">
                            Resumes at {agenda.resumeTime}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {index === lastFinishedIndex && eventResumeTime && !isResumeTimePassed() && (
                  <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6 text-center relative z-30">
                    <Coffee size={32} className="mx-auto mb-4 text-amber-400" />
                    <h3 className="text-xl font-bold text-amber-400 mb-2">Event Break</h3>
                    <p className="text-amber-300">The event will resume at</p>
                    <p className="text-2xl font-bold text-amber-400 mt-2">{formatTime(eventResumeTime)}</p>
                  </div>
                )}
              </React.Fragment>
            ))}

            {agendas.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                No agenda items yet.
              </div>
            )}
          </div>
        </div>
      </div>
      <BottomNavigation />
    </div>
  )
}