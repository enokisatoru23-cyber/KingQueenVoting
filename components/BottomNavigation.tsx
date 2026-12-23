'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Home, Users, Wallet, Calendar } from 'lucide-react'

export default function BottomNavigation() {
  const router = useRouter()
  const pathname = usePathname()

  const navItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'agenda', label: 'Agenda', icon: Calendar, path: '/agenda' },
    { id: 'contestants', label: 'Contestants', icon: Users, path: '/contestants' },
    { id: 'wallet', label: 'Wallet', icon: Wallet, path: '/wallet' },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-800 border-t border-slate-700 z-50">
      <div className="flex justify-around py-3">
        {navItems.map((item) => {
          const isActive = pathname === item.path
          return (
            <button
              key={item.id}
              onClick={() => router.push(item.path)}
              className={`flex flex-col items-center gap-1 px-4 py-2 transition-all ${
                isActive ? 'text-yellow-400' : 'text-slate-400'
              }`}
            >
              <item.icon size={24} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
