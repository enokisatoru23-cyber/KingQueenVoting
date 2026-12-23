'use client'

import { useEffect, useState } from 'react'

export default function YouTubeLive() {
  const [youtubeLiveUrl, setYoutubeLiveUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/settings?key=youtube_live_url')
      const data = await res.json()
      setYoutubeLiveUrl(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const extractYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return match && match[2].length === 11 ? match[2] : null
  }

  if (loading) {
    return (
      <div className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700">
        <div className="animate-pulse">
          <div className="h-6 bg-slate-700 rounded w-1/3 mb-4" />
          <div className="aspect-video bg-slate-700 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!youtubeLiveUrl) {
    return (
      <div className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-gold mb-4 flex items-center gap-2">
          📺 YouTube Live Stream
        </h2>
        <p className="text-slate-400">No live stream available yet. Check back soon!</p>
      </div>
    )
  }

  const videoId = extractYouTubeId(youtubeLiveUrl)
  if (!videoId) {
    return (
      <div className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-gold mb-4 flex items-center gap-2">
          📺 YouTube Live Stream
        </h2>
        <p className="text-slate-400">Invalid YouTube URL.</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700">
      <h2 className="text-xl font-bold text-gold mb-4 flex items-center gap-2">
        📺 YouTube Live Stream
      </h2>
      <div className="aspect-video w-full rounded-xl overflow-hidden">
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=0`}
          title="YouTube Live Stream"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
    </div>
  )
}
