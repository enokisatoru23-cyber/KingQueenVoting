'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit, Trash2 } from 'lucide-react'

interface User {
  _id: string
  email: string
  role: 'admin' | 'vendor'
  vendor_name?: string
  received_credit: number
  createdAt: string
}

export default function AdminAdminsPage() {
  const router = useRouter()
  const [admins, setAdmins] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<User | null>(null)
  const [form, setForm] = useState({
    email: '',
    password: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const authUserStr = localStorage.getItem('authUser')
    if (!authUserStr) {
      router.push('/auth/admin-login')
      return
    }

    const authUser = JSON.parse(authUserStr)
    if (authUser.role !== 'admin') {
      router.push('/auth/admin-login')
      return
    }

    fetchAdmins()
  }, [router])

  const fetchAdmins = async () => {
    try {
      const res = await fetch('/api/users', { cache: 'no-store' })
      const data = await res.json()
      setAdmins(data.filter((u: User) => u.role === 'admin'))
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setEditingAdmin(null)
    setForm({
      email: '',
      password: ''
    })
    setIsModalOpen(true)
  }

  const openEditModal = (admin: User) => {
    setEditingAdmin(admin)
    setForm({
      email: admin.email,
      password: ''
    })
    setIsModalOpen(true)
  }

  const saveAdmin = async () => {
    setSaving(true)
    try {
      const userData = {
        ...form,
        role: 'admin' as const
      }

      if (editingAdmin) {
        await fetch(`/api/users?id=${editingAdmin._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form.password ? userData : { email: form.email, role: 'admin' })
        })
      } else {
        await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        })
      }
      await fetchAdmins()
      setIsModalOpen(false)
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const deleteAdmin = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admin?')) return
    try {
      await fetch(`/api/users?id=${id}`, { method: 'DELETE' })
      await fetchAdmins()
    } catch (error) {
      console.error(error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-slate-300 text-lg">Loading admins...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Management</h1>
          <p className="text-slate-400">Manage admin accounts</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gold hover:bg-yellow-300 text-royal-blue px-6 py-3 rounded-xl font-bold transition-colors"
        >
          <Plus size={20} />
          Add Admin
        </button>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Created At</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {admins.map((admin) => (
                <tr key={admin._id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{admin.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                    {new Date(admin.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(admin)}
                        className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-yellow-400 transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => deleteAdmin(admin._id)}
                        className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  placeholder="admin@example.com"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Password {editingAdmin && '(leave blank to keep current)'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold"
                  placeholder="••••••••"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveAdmin}
                  disabled={saving}
                  className="flex-1 bg-gold hover:bg-yellow-300 text-royal-blue py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
