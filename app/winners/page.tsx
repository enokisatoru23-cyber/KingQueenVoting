'use client'

import { awardKeys, awards, resultsFor, type Category, type Award } from '@/lib/voting'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Crown, Play, User, Calendar, Heart, Star } from 'lucide-react'

interface Candidate {
  _id: string
  category: Category
  number: number
  name: string
  department: string
  hobbies: string
  talents: string
  bio: string
  photo_url: string
  votes: number
}

type Phase = 'landing' | 'countdown' | 'reveal'

export default function WinnersPage() {
  const [phase, setPhase] = useState<Phase>('landing')
  const [activeCategory, setActiveCategory] = useState<Award | null>(null)
  const [countdown, setCountdown] = useState(5)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCandidates()
  }, [])

  const loadCandidates = async () => {
    try {
      const res = await fetch('/api/candidates?sortBy=votes')
      const data = await res.json()
      setCandidates(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load candidates', err)
    } finally {
      setLoading(false)
    }
  }

  const fireConfetti = (isMain: boolean = false) => {
    const duration = isMain ? 5 * 1000 : 3 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: isMain ? 40 : 30, spread: 360, ticks: isMain ? 100 : 60, zIndex: 0 }

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

    const interval: any = setInterval(() => {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        clearInterval(interval)
        return
      }

      const particleCount = (isMain ? 80 : 50) * (timeLeft / duration)

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      })
    }, isMain ? 200 : 250)
  }

  const startAnnouncement = (category: Award) => {
    setActiveCategory(category)
    // 10 seconds for King and Queen, 5 seconds for the other awards
    setCountdown(category === 'king' || category === 'queen' ? 10 : 5)
    setPhase('countdown')
  }

  const reset = () => {
    setPhase('landing')
    setActiveCategory(null)
  }

  // Countdown timer
  useEffect(() => {
    if (phase === 'countdown' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else if (phase === 'countdown' && countdown === 0) {
      setPhase('reveal')
      fireConfetti(activeCategory === 'king' || activeCategory === 'queen')
    }
  }, [phase, countdown, activeCategory])

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'prince': return 'text-purple-400'
      case 'princess': return 'text-pink-400'
      case 'king': return 'text-yellow-400'
      case 'queen': return 'text-gold'
      default: return 'text-white'
    }
  }

  const getCategoryBorder = (category: string) => {
    switch(category) {
      case 'prince': return 'border-purple-500'
      case 'princess': return 'border-pink-500'
      case 'king': return 'border-yellow-500'
      case 'queen': return 'border-gold'
      default: return 'border-slate-500'
    }
  }

  const getCategoryGradient = (category: string) => {
    switch(category) {
      case 'prince': return 'from-purple-600 to-purple-800'
      case 'princess': return 'from-pink-600 to-pink-800'
      case 'king': return 'from-yellow-600 to-gold'
      case 'queen': return 'from-gold to-yellow-600'
      default: return 'from-violet-500 to-pink-500'
    }
  }

  const winner = activeCategory ? resultsFor(candidates, activeCategory)[0] : null

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-royal-blue via-purple-900 to-deep-purple flex items-center justify-center">
        <div className="text-slate-400 text-lg">Loading winners...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-royal-blue via-purple-900 to-deep-purple overflow-hidden relative">
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-yellow-500/20"
            style={{
              width: Math.random() * 20 + 5,
              height: Math.random() * 20 + 5,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [null, -20, null],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen">
        <AnimatePresence mode="wait">
          {/* Phase 1: Landing Page - Buttons */}
          {phase === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-screen p-6"
            >
              <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-center mb-12"
              >
                <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gold via-yellow-400 to-gold mb-4" style={{ fontFamily: 'serif' }}>
                  👑 Vote Results 👑
                </h1>
                <p className="text-xl md:text-2xl text-slate-300">
                  Select a category to reveal the winner!
                </p>
              </motion.div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl w-full">
                {awardKeys.map(award => {
                  const leaders = resultsFor(candidates, award)
                  return (
                    <motion.button
                      key={award}
                      disabled={leaders.length !== 1}
                      whileHover={leaders.length === 1 ? { scale: 1.04 } : {}}
                      onClick={() => startAnnouncement(award)}
                      className={`bg-slate-900/80 border-2 rounded-2xl p-6 disabled:opacity-60 ${getCategoryBorder(award)}`}
                    >
                      <Crown size={32} className={`mx-auto mb-3 ${getCategoryColor(award)}`} />
                      <span className={`text-xl font-black uppercase ${getCategoryColor(award)}`}>
                        {awards[award]}
                      </span>
                      <div className="mt-3 text-slate-300">
                        {leaders.length === 1 ? <><Play size={18} className="inline mr-2" />Reveal</> :
                          leaders.length ? 'Tied' : 'No result yet'}
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* Phase 2: Countdown */}
          {phase === 'countdown' && activeCategory && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              className="flex flex-col items-center justify-center min-h-screen p-6"
            >
              <motion.div
                key={countdown}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring' }}
                className="text-center"
              >
                <h2 className={`text-3xl md:text-5xl font-bold mb-8 ${getCategoryColor(activeCategory)}`}>
                  Revealing {awards[activeCategory].toUpperCase()} in...
                </h2>
                <div className={`text-9xl md:text-[200px] font-black text-transparent bg-clip-text bg-gradient-to-r ${getCategoryGradient(activeCategory)}`} style={{ fontFamily: 'serif' }}>
                  {countdown}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Phase 3: Reveal */}
          {phase === 'reveal' && activeCategory && winner && (
            <WinnerProfile
              winner={winner}
              category={activeCategory}
              isMain={activeCategory === 'king' || activeCategory === 'queen'}
              onReset={reset}
              getCategoryColor={getCategoryColor}
              getCategoryBorder={getCategoryBorder}
              getCategoryGradient={getCategoryGradient}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function WinnerProfile({
  winner,
  category,
  isMain,
  onReset,
  getCategoryColor,
  getCategoryBorder,
  getCategoryGradient,
}: {
  winner: any
  category: Award
  isMain: boolean
  onReset: () => void
  getCategoryColor: (c: string) => string
  getCategoryBorder: (c: string) => string
  getCategoryGradient: (c: string) => string
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <motion.div
        key="profile"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: 'spring' }}
        className="w-full max-w-4xl"
      >
        {/* Title */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <Crown size={48} className={getCategoryColor(category)} />
            <h2 className={`text-4xl md:text-6xl font-black uppercase tracking-widest ${getCategoryColor(category)}`} style={{ fontFamily: 'serif' }}>
              YOUR {awards[category].toUpperCase()} 2027!
            </h2>
            <Crown size={48} className={getCategoryColor(category)} />
          </div>
        </motion.div>

        {/* Main Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Photo */}
          <motion.div
            initial={{ x: isMain ? -100 : -50, opacity: 0, rotate: -5 }}
            animate={{ x: 0, opacity: 1, rotate: 0 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: isMain ? 50 : 100 }}
            className="relative"
          >
            {/* Photo Frame */}
            <div className={`relative rounded-3xl overflow-hidden border-8 ${getCategoryBorder(category)} bg-slate-900 shadow-2xl`}>
              {/* Glow */}
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${getCategoryGradient(category)} blur-3xl opacity-50`}
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <img
                src={winner.photo_url}
                alt={winner.name}
                className="relative w-full h-80 md:h-96 object-cover"
              />
            </div>
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ x: isMain ? 100 : 50, opacity: 0, rotate: 5 }}
            animate={{ x: 0, opacity: 1, rotate: 0 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: isMain ? 50 : 100 }}
            className="flex flex-col justify-center gap-6"
          >
            <div className="bg-slate-900/80 backdrop-blur-sm border-4 border-slate-700 rounded-3xl p-8">
              <h3 className={`text-4xl md:text-5xl font-black text-white mb-4`} style={{ fontFamily: 'serif' }}>
                {winner.name}
              </h3>

              <div className="flex items-center gap-3 text-xl text-slate-300 mb-6">
                <User size={24} />
                <span>{winner.department}</span>
              </div>

              <div className="grid grid-cols-1 gap-4 mb-8">
                {winner.hobbies && (
                  <div className="flex items-center gap-3 bg-slate-800 rounded-xl p-4">
                    <Heart size={20} className="text-red-400" />
                    <div>
                      <p className="text-xs text-slate-400 uppercase tracking-wider">Hobbies</p>
                      <p className="text-white">{winner.hobbies}</p>
                    </div>
                  </div>
                )}
                {winner.talents && (
                  <div className="flex items-center gap-3 bg-slate-800 rounded-xl p-4">
                    <Star size={20} className="text-yellow-400" />
                    <div>
                      <p className="text-xs text-slate-400 uppercase tracking-wider">Talents</p>
                      <p className="text-white">{winner.talents}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className={`flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r ${getCategoryGradient(category)}`}>
                <span className="text-2xl font-black text-white">
                  🏆 {winner.votes} Votes 🏆
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bio */}
        {winner.bio && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mb-12"
          >
            <div className="bg-slate-900/80 backdrop-blur-sm border-4 border-slate-700 rounded-3xl p-8">
              <h4 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <Calendar size={24} />
                About {winner.name}
              </h4>
              <p className="text-lg text-slate-300 leading-relaxed">
                {winner.bio}
              </p>
            </div>
          </motion.div>
        )}

        {/* Back Button */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center"
        >
          <button
            onClick={onReset}
            className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-bold text-lg rounded-xl transition-all transform hover:scale-105"
          >
            ← Back to All Categories
          </button>
        </motion.div>
      </motion.div>
    </div>
  )
}
