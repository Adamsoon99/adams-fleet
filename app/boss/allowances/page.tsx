'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, ChevronDown } from 'lucide-react'
import BossNav from '@/components/BossNav'

interface Claim {
  id: string
  date: string
  type: string
  amount: number
  status: string
  note: string | null
  rejection_reason: string | null
  drivers: { name: string }
}

const TYPE_LABELS: Record<string, string> = { meal: '🍱 Meal', fuel: '⛽ Fuel', overnight: '🏨 Overnight' }
const STATUS_TABS = ['pending', 'approved', 'rejected'] as const

export default function AllowancesPage() {
  const router = useRouter()
  const [tab, setTab] = useState<typeof STATUS_TABS[number]>('pending')
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)
  const [rejectModal, setRejectModal] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const fetchClaims = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/boss/allowances?status=${tab}`)
    if (res.status === 401) { router.push('/boss/login'); return }
    const d = await res.json()
    setClaims(d.claims)
    setLoading(false)
  }, [tab, router])

  useEffect(() => { fetchClaims() }, [fetchClaims])

  async function approve(id: string) {
    setActionId(id)
    await fetch('/api/boss/allowances', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'approved' }),
    })
    setActionId(null)
    fetchClaims()
  }

  async function reject(id: string) {
    setActionId(id)
    await fetch('/api/boss/allowances', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'rejected', rejection_reason: rejectionReason }),
    })
    setActionId(null)
    setRejectModal(null)
    setRejectionReason('')
    fetchClaims()
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <BossNav active="allowances" />

      <div className="max-w-5xl mx-auto px-5 py-6">
        <h1 className="text-slate-900 text-2xl font-bold mb-6">Allowance Claims</h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-200 p-1 rounded-xl w-fit mb-6">
          {STATUS_TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
                tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-8 w-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" /></div>
        ) : claims.length === 0 ? (
          <div className="text-center py-16 text-slate-400">No {tab} claims.</div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Driver', 'Date', 'Type', 'Amount', 'Note', ''].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-slate-500 text-xs font-medium uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {claims.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-900">{c.drivers?.name}</td>
                    <td className="px-5 py-4 text-slate-600 text-sm">{c.date}</td>
                    <td className="px-5 py-4 text-sm">{TYPE_LABELS[c.type] || c.type}</td>
                    <td className="px-5 py-4 font-medium text-slate-900">RM {Number(c.amount).toFixed(2)}</td>
                    <td className="px-5 py-4 text-slate-500 text-sm max-w-xs truncate">
                      {c.note || c.rejection_reason || '—'}
                    </td>
                    <td className="px-5 py-4">
                      {tab === 'pending' && (
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            onClick={() => approve(c.id)}
                            disabled={actionId === c.id}
                            className="flex items-center gap-1 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => { setRejectModal(c.id); setRejectionReason('') }}
                            disabled={actionId === c.id}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4">
            <h2 className="font-semibold text-slate-900">Reject Claim</h2>
            <div>
              <label className="block text-slate-600 text-sm mb-1">Reason <span className="text-slate-400">(optional)</span></label>
              <input
                type="text"
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                placeholder="e.g. Duplicate claim"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setRejectModal(null)} className="flex-1 border border-slate-200 text-slate-700 rounded-xl py-2.5 text-sm font-medium hover:bg-slate-50">Cancel</button>
              <button onClick={() => reject(rejectModal)} className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl py-2.5 text-sm font-medium">Reject</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
