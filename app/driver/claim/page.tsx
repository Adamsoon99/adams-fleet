'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { ALLOWANCE_RATES } from '@/lib/calculations'

const TYPES = [
  { key: 'meal',      label: 'Meal Allowance',      desc: `RM${ALLOWANCE_RATES.meal}/day`,      emoji: '🍱' },
  { key: 'fuel',      label: 'Fuel Allowance',       desc: `RM${ALLOWANCE_RATES.fuel}/day`,      emoji: '⛽' },
  { key: 'overnight', label: 'Overnight Allowance',  desc: `RM${ALLOWANCE_RATES.overnight}/night`, emoji: '🏨' },
]

export default function ClaimAllowance() {
  const router = useRouter()
  const [type, setType] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const minDate = yesterday.toISOString().split('T')[0]
  const maxDate = new Date().toISOString().split('T')[0]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!type) { setError('Please select an allowance type'); return }
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/driver/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, date, note, amount: ALLOWANCE_RATES[type] }),
      })
      if (!res.ok) {
        const d = await res.json()
        setError(d.error || 'Failed to submit claim')
        return
      }
      setSuccess(true)
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <main className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-green-500/10 p-5 rounded-full mb-5">
          <CheckCircle2 className="h-14 w-14 text-green-400" />
        </div>
        <h2 className="text-white text-2xl font-bold mb-2">Claim Submitted!</h2>
        <p className="text-slate-400 mb-8">Your claim is pending boss approval.</p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button onClick={() => { setSuccess(false); setType(''); setNote('') }} className="bg-slate-700 hover:bg-slate-600 text-white rounded-xl py-3 font-medium transition-colors">
            Submit Another
          </button>
          <Link href="/driver/home" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-medium transition-colors text-center">
            Back to Home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-900 pb-8">
      <div className="bg-slate-800 border-b border-slate-700 px-5 py-4 flex items-center gap-3">
        <Link href="/driver/home" className="text-slate-400 hover:text-white transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-white font-semibold text-lg">Claim Allowance</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-5 pt-6 space-y-6">
        {/* Type selector */}
        <div>
          <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">Allowance Type</label>
          <div className="space-y-2">
            {TYPES.map(t => (
              <button
                key={t.key}
                type="button"
                onClick={() => setType(t.key)}
                className={`w-full flex items-center gap-4 rounded-xl px-4 py-4 border-2 transition-all text-left ${
                  type === t.key
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                }`}
              >
                <span className="text-2xl">{t.emoji}</span>
                <div className="flex-1">
                  <p className="text-white font-medium">{t.label}</p>
                  <p className="text-slate-400 text-sm">{t.desc}</p>
                </div>
                <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${type === t.key ? 'border-blue-500' : 'border-slate-600'}`}>
                  {type === t.key && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">Date</label>
          <input
            type="date"
            value={date}
            min={minDate}
            max={maxDate}
            onChange={e => setDate(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
          />
          <p className="text-slate-500 text-xs mt-1">You can claim for today or yesterday only</p>
        </div>

        {/* Note */}
        <div>
          <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">Note <span className="text-slate-600">(optional)</span></label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="e.g. Overnight stay in Johor Bahru"
            rows={3}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 resize-none"
          />
        </div>

        {type && (
          <div className="bg-slate-800 rounded-xl px-4 py-3 flex items-center justify-between">
            <span className="text-slate-400">Claim Amount</span>
            <span className="text-white font-bold text-lg">RM {ALLOWANCE_RATES[type]}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading || !type}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3.5 transition-colors"
        >
          {loading ? 'Submitting…' : 'Submit Claim'}
        </button>
      </form>
    </main>
  )
}
