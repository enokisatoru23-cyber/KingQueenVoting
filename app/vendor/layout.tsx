'use client'

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store, LogOut, Scan, History } from 'lucide-react';

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser');
    if (!authUserStr) {
      router.push('/auth/login');
      return;
    }

    const authUser = JSON.parse(authUserStr);
    if (authUser.role !== 'vendor') {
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
    <div className="min-h-screen bg-slate-900 pb-24">
      <header className="bg-slate-800 border-b border-slate-700 p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-royal-blue to-deep-purple rounded-lg">
              <Store size={24} className="text-gold" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Food Vendor</h1>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="p-4">
        {children}
      </main>
    </div>
  );
}
