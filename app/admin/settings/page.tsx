'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminSettingsPage() {
  const router = useRouter()
  const [youtubeLiveUrl, setYoutubeLiveUrl] = useState('')
  const [votingEnableTime, setVotingEnableTime] = useState('')
  const [votingCloseTime, setVotingCloseTime] = useState('')
  const [eventResumeTime, setEventResumeTime] = useState('')
  const [loading, setLoading] = useState(true)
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
    loadSettings()
  }, [router])

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/settings')
      const data = await res.json()
      if (data.youtube_live_url) {
        setYoutubeLiveUrl(data.youtube_live_url)
      }
      if (data.voting_enable_time) {
        setVotingEnableTime(data.voting_enable_time)
      }
      if (data.voting_close_time) {
        setVotingCloseTime(data.voting_close_time)
      }
      if (data.event_resume_time) {
        setEventResumeTime(data.event_resume_time)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await Promise.all([
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'youtube_live_url', value: youtubeLiveUrl }),
        }),
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'voting_enable_time', value: votingEnableTime }),
        }),
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'voting_close_time', value: votingCloseTime }),
        }),
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'event_resume_time', value: eventResumeTime }),
        }),
      ])
      alert('Settings saved!')
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="p-6 text-white">Loading...</div>
  }

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="space-y-6">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-gold mb-4">YouTube Live</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                YouTube Live URL
              </label>
              <input
                type="text"
                value={youtubeLiveUrl}
                onChange={(e) => setYoutubeLiveUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-gold mb-4">Voting Control</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                Enable Voting At
              </label>
              <input
                type="datetime-local"
                value={votingEnableTime}
                onChange={(e) => setVotingEnableTime(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                Close Voting At
              </label>
              <input
                type="datetime-local"
                value={votingCloseTime}
                onChange={(e) => setVotingCloseTime(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-gold mb-4">Event Control</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                Event Resumes At
              </label>
              <input
                type="datetime-local"
                value={eventResumeTime}
                onChange={(e) => setEventResumeTime(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-gold hover:bg-yellow-300 text-royal-blue font-bold py-3 px-6 rounded-xl disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
