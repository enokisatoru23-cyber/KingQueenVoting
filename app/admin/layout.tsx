'use client'

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
    Home,
    Users,
    Ticket,
    BarChart3,
    LogOut,
    Crown,
    Calendar,
    Settings as SettingsIcon
  } from 'lucide-react';

const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, href: '/admin' },
    { id: 'agenda', label: 'Event Agenda', icon: Calendar, href: '/admin/agenda' },
    { id: 'tickets', label: 'Ticket Management', icon: Ticket, href: '/admin/tickets' },
    { id: 'vip-tickets', label: 'VIP Ticket Management', icon: Crown, href: '/admin/vip-tickets' },
    { id: 'admins', label: 'Admin Management', icon: Users, href: '/admin/admins' },
    { id: 'vendors', label: 'Vendor Management', icon: Users, href: '/admin/vendors' },
    { id: 'candidates', label: 'Candidates', icon: Crown, href: '/admin/candidates' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/admin/analytics' },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, href: '/admin/settings' },
    { id: 'winners', label: 'Winners Announcement', icon: Crown, href: '/admin/winners' },
  ];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser');
    if (!authUserStr) {
      router.push('/auth/login');
      return;
    }

    const authUser = JSON.parse(authUserStr);
    if (authUser.role !== 'admin') {
      router.push('/auth/login');
      return;
    }

    setUser(authUser);
    setLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('authUser');
    router.push('/auth/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-300 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex">
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-royal-blue to-deep-purple rounded-lg">
              <Crown size={24} className="text-gold" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Fresher Welcome</h1>
              <p className="text-xs text-slate-400">Admin Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <button
                key={item.id}
                onClick={() => router.push(item.href)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-gold/10 text-gold border border-gold/20'
                    : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 mb-4 p-3 bg-slate-700 rounded-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-royal-blue to-deep-purple rounded-full flex items-center justify-center">
              <Users size={18} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user.email}</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Admin</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl transition-colors"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
