'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, UserX, UserCheck, X, Check } from 'lucide-react'
import BossNav from '@/components/BossNav'

interface Driver {
  id: string
  name: string
  phone: string
  base_salary: number
  is_active: boolean
}

interface FormState {
  name: string
  phone: string
  pin: string
  base_salary: string
}

const EMPTY_FORM: FormState = { name: '', phone: '', pin: '', base_salary: '' }

export default function DriversPage() {
  const router = useRouter()
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Driver | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchDrivers = useCallback(async () => {
    const res = await fetch('/api/boss/drivers')
    if (res.status === 401) { router.push('/boss/login'); return }
    const data = await res.json()
    setDrivers(data.drivers)
    setLoading(false)
  }, [router])

  useEffect(() => { fetchDrivers() }, [fetchDrivers])

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowModal(true)
  }

  function openEdit(d: Driver) {
    setEditing(d)
    setForm({ name: d.name, phone: d.phone, pin: '', base_salary: String(d.base_salary) })
    setError('')
    setShowModal(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const body = {
      name: form.name,
      phone: form.phone,
      base_salary: parseFloat(form.base_salary),
      ...(form.pin ? { pin: form.pin } : {}),
    }

    const res = await fetch(editing ? `/api/boss/drivers/${editing.id}` : '/api/boss/drivers', {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const d = await res.json()
      setError(d.error || 'Failed to save')
      setSaving(false)
      return
    }

    setShowModal(false)
    fetchDrivers()
    setSaving(false)
  }

  async function toggleActive(d: Driver) {
    await fetch(`/api/boss/drivers/${d.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !d.is_active }),
    })
    fetchDrivers()
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <BossNav active="drivers" />

      <div className="max-w-5xl mx-auto px-5 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-slate-900 text-2xl font-bold">Drivers</h1>
            <p className="text-slate-500 text-sm mt-0.5">{drivers.filter(d => d.is_active).length} active drivers</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-colors">
            <Plus className="h-4 w-4" />
            Add Driver
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-slate-500 text-xs font-medium uppercase tracking-wide">Name</th>
                  <th className="text-left px-5 py-3 text-slate-500 text-xs font-medium uppercase tracking-wide">Phone</th>
                  <th className="text-right px-5 py-3 text-slate-500 text-xs font-medium uppercase tracking-wide">Base Salary</th>
                  <th className="text-center px-5 py-3 text-slate-500 text-xs font-medium uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {drivers.map(d => (
                  <tr key={d.id} className={`hover:bg-slate-50 ${!d.is_active ? 'opacity-50' : ''}`}>
                    <td className="px-5 py-4 text-slate-900 font-medium">{d.name}</td>
                    <td className="px-5 py-4 text-slate-600 text-sm">{d.phone}</td>
                    <td className="px-5 py-4 text-slate-900 text-right">RM {Number(d.base_salary).toLocaleString()}</td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${d.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                        {d.is_active ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        {d.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => openEdit(d)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => toggleActive(d)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
                          {d.is_active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {drivers.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-slate-400 py-12">No drivers yet. Add your first driver.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">{editing ? 'Edit Driver' : 'Add Driver'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {(['name', 'phone', 'base_salary'] as const).map(field => (
                <div key={field}>
                  <label className="block text-slate-600 text-sm font-medium mb-1 capitalize">
                    {field === 'base_salary' ? 'Base Salary (MYR)' : field}
                  </label>
                  <input
                    type={field === 'base_salary' ? 'number' : field === 'phone' ? 'tel' : 'text'}
                    value={form[field]}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    required
                    min={field === 'base_salary' ? 0 : undefined}
                    step={field === 'base_salary' ? '0.01' : undefined}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
                  />
                </div>
              ))}
              <div>
                <label className="block text-slate-600 text-sm font-medium mb-1">
                  4-Digit PIN {editing && <span className="text-slate-400 font-normal">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  value={form.pin}
                  onChange={e => setForm(f => ({ ...f, pin: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                  required={!editing}
                  maxLength={4}
                  inputMode="numeric"
                  placeholder="••••"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-slate-200 text-slate-700 rounded-xl py-2.5 text-sm font-medium hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-medium transition-colors">
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
