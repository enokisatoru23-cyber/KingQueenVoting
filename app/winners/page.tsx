'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Crown, Play, User, Calendar, Heart, Star } from 'lucide-react'

interface Candidate {
  _id: string
  category: 'king' | 'queen'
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
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(5)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [winners, setWinners] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCandidates()
  }, [])

  const loadCandidates = async () => {
    try {
      const res = await fetch('/api/candidates?sortBy=votes')
      const data = await res.json()
      setCandidates(data)

      const kings = data.filter((c: Candidate) => c.category === 'king').sort((a: Candidate, b: Candidate) => b.votes - a.votes)
      const queens = data.filter((c: Candidate) => c.category === 'queen').sort((a: Candidate, b: Candidate) => b.votes - a.votes)

      setWinners({
        prince: kings[1] || null,
        princess: queens[1] || null,
        king: kings[0] || null,
        queen: queens[0] || null,
        kingRunnerUp: kings[1] || null,
        queenRunnerUp: queens[1] || null,
      })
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

  const startAnnouncement = (category: string) => {
    setActiveCategory(category)
    // 10 seconds for King and Queen, 5 seconds for Prince and Princess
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
      default: return 'from-slate-600 to-slate-700'
    }
  }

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

              <div className="grid grid-cols-2 gap-4 md:gap-8 max-w-4xl w-full">
                {/* Prince Button */}
                {winners?.prince && (
                  <motion.button
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => startAnnouncement('prince')}
                    className="flex flex-col items-center gap-4 p-8 bg-slate-900/80 backdrop-blur-sm border-4 border-purple-500/50 rounded-3xl hover:border-purple-400 hover:shadow-2xl hover:shadow-purple-500/25 transition-all"
                  >
                    <Crown size={48} className="text-purple-400" />
                    <span className="text-2xl md:text-3xl font-black text-purple-400 uppercase tracking-wider">
                      PRINCE
                    </span>
                    <div className="text-slate-400">
                      <Play size={20} className="inline mr-2" />
                      Click to Reveal
                    </div>
                  </motion.button>
                )}

                {/* Princess Button */}
                {winners?.princess && (
                  <motion.button
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => startAnnouncement('princess')}
                    className="flex flex-col items-center gap-4 p-8 bg-slate-900/80 backdrop-blur-sm border-4 border-pink-500/50 rounded-3xl hover:border-pink-400 hover:shadow-2xl hover:shadow-pink-500/25 transition-all"
                  >
                    <Crown size={48} className="text-pink-400" />
                    <span className="text-2xl md:text-3xl font-black text-pink-400 uppercase tracking-wider">
                      PRINCESS
                    </span>
                    <div className="text-slate-400">
                      <Play size={20} className="inline mr-2" />
                      Click to Reveal
                    </div>
                  </motion.button>
                )}

                {/* King Button */}
                {winners?.king && (
                  <motion.button
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    whileHover={{ scale: 1.1, y: -10 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => startAnnouncement('king')}
                    className="flex flex-col items-center gap-4 p-10 bg-slate-900/80 backdrop-blur-sm border-4 border-yellow-500/50 rounded-3xl hover:border-yellow-400 hover:shadow-2xl hover:shadow-yellow-500/40 transition-all col-span-2 md:col-span-1"
                  >
                    <div className="flex gap-2">
                      <Crown size={48} className="text-yellow-400" />
                      <Crown size={48} className="text-gold" />
                      <Crown size={48} className="text-yellow-400" />
                    </div>
                    <span className="text-3xl md:text-4xl font-black text-yellow-400 uppercase tracking-wider">
                      KING
                    </span>
                    <div className="text-slate-400 text-lg">
                      <Play size={24} className="inline mr-2" />
                      GRAND REVEAL
                    </div>
                  </motion.button>
                )}

                {/* Queen Button */}
                {winners?.queen && (
                  <motion.button
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    whileHover={{ scale: 1.1, y: -10 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => startAnnouncement('queen')}
                    className="flex flex-col items-center gap-4 p-10 bg-slate-900/80 backdrop-blur-sm border-4 border-gold/50 rounded-3xl hover:border-gold hover:shadow-2xl hover:shadow-gold/40 transition-all col-span-2 md:col-span-1"
                  >
                    <div className="flex gap-2">
                      <Crown size={48} className="text-gold" />
                      <Crown size={48} className="text-yellow-400" />
                      <Crown size={48} className="text-gold" />
                    </div>
                    <span className="text-3xl md:text-4xl font-black text-gold uppercase tracking-wider">
                      QUEEN
                    </span>
                    <div className="text-slate-400 text-lg">
                      <Play size={24} className="inline mr-2" />
                      GRAND REVEAL
                    </div>
                  </motion.button>
                )}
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
                  Revealing {activeCategory.toUpperCase()} in...
                </h2>
                <div className={`text-9xl md:text-[200px] font-black text-transparent bg-clip-text bg-gradient-to-r ${getCategoryGradient(activeCategory)}`} style={{ fontFamily: 'serif' }}>
                  {countdown}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Phase 3: Reveal */}
          {phase === 'reveal' && activeCategory && winners?.[activeCategory] && (
            <WinnerProfile
              winner={winners[activeCategory]}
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
  category: string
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
              YOUR {category.toUpperCase()} 2027!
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
