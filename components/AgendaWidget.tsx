'use client'

import { useEffect, useState } from 'react'

interface AgendaItem {
  _id: string
  title: string
  isCurrent: boolean
}

export default function AgendaWidget() {
  const [agendas, setAgendas] = useState<AgendaItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAgendas()
    const interval = setInterval(loadAgendas, 3000)
    return () => clearInterval(interval)
  }, [])

  const loadAgendas = async () => {
    try {
      const res = await fetch('/api/agenda')
      const data = await res.json()
      setAgendas(data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const currentAgenda = agendas.find(a => a.isCurrent)

  if (loading) {
    return (
      <div className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700">
        <div className="animate-pulse">
          <div className="h-6 bg-slate-700 rounded w-1/3 mb-4"></div>
          <div className="h-20 bg-slate-700 rounded mb-4"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700">
      <h2 className="text-xl font-bold text-gold mb-6 flex items-center gap-2">
        📅 Event Agenda
      </h2>

      {currentAgenda ? (
        <div className="p-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl text-center">
          <div className="mb-3">
            <span className="bg-green-500 text-white text-sm font-bold px-3 py-1 rounded-full animate-pulse">
              CURRENT
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white animate-pulse">
            {currentAgenda.title}
          </h3>
        </div>
      ) : agendas.length > 0 ? (
        <div className="text-center py-8 text-slate-400">
          No agenda is currently active.
        </div>
      ) : (
        <div className="text-center py-8 text-slate-400">
          No agenda items yet.
        </div>
      )}

      {agendas.filter(a => !a.isCurrent).length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-400 mb-3">Upcoming</h4>
          <div className="space-y-2">
            {agendas.filter(a => !a.isCurrent).map((agenda) => (
              <div key={agenda._id} className="p-3 bg-slate-700/30 rounded-lg border border-slate-600/30">
                <h5 className="font-medium text-slate-300">{agenda.title}</h5>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
