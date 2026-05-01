'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Truck, Clock, LogOut, DollarSign, FileText, ChevronRight, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

interface DriverData {
  id: string
  name: string
  base_salary: number
}

interface TodayAttendance {
  clock_in: string | null
  clock_out: string | null
}

interface MonthlySummary {
  daysWorked: number
  otHours: number
  pendingClaims: number
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export default function DriverHome() {
  const router = useRouter()
  const [driver, setDriver] = useState<DriverData | null>(null)
  const [today, setToday] = useState<TodayAttendance>({ clock_in: null, clock_out: null })
  const [summary, setSummary] = useState<MonthlySummary>({ daysWorked: 0, otHours: 0, pendingClaims: 0 })
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/driver/me')
      if (res.status === 401) { router.push('/driver/login'); return }
      const data = await res.json()
      setDriver(data.driver)
      setToday(data.today)
      setSummary(data.summary)
    } catch {
      router.push('/driver/login')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleClock() {
    setActionLoading(true)
    const action = today.clock_in && !today.clock_out ? 'clockout' : 'clockin'
    try {
      const res = await fetch(`/api/driver/${action}`, { method: 'POST' })
      if (res.ok) await fetchData()
    } finally {
      setActionLoading(false)
    }
  }

  async function handleLogout() {
    await fetch('/api/driver/logout', { method: 'POST' })
    router.push('/')
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </main>
    )
  }

  const isClockedIn = !!today.clock_in && !today.clock_out
  const isClockedOut = !!today.clock_in && !!today.clock_out
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const monthStr = now.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })

  return (
    <main className="min-h-screen bg-slate-900 pb-8">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-orange-500 p-1.5 rounded-lg">
            <Truck className="h-4 w-4 text-white" />
          </div>
          <span className="text-white font-semibold">Adam&apos;s Fleet</span>
        </div>
        <button onClick={handleLogout} className="text-slate-400 hover:text-white flex items-center gap-1 text-sm transition-colors">
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 pt-6 space-y-5">
        {/* Greeting */}
        <div>
          <h2 className="text-white text-2xl font-bold">Hi, {driver?.name?.split(' ')[0]} 👋</h2>
          <p className="text-slate-400 text-sm mt-0.5">{dateStr}</p>
        </div>

        {/* Clock in/out card */}
        <div className={`rounded-2xl p-5 ${isClockedIn ? 'bg-green-600' : isClockedOut ? 'bg-slate-700' : 'bg-blue-600'}`}>
          {isClockedOut ? (
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="h-6 w-6 text-green-400" />
              <p className="text-white font-semibold">Day complete</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 mb-4">
              <Clock className={`h-6 w-6 ${isClockedIn ? 'text-green-200' : 'text-blue-200'}`} />
              <p className="text-white font-semibold">{isClockedIn ? 'Currently clocked in' : 'Not clocked in'}</p>
            </div>
          )}

          <div className="flex gap-4 text-sm mb-5">
            <div>
              <p className={`${isClockedIn ? 'text-green-200' : 'text-blue-200'} mb-0.5`}>Clock In</p>
              <p className="text-white font-medium">{today.clock_in ? formatTime(today.clock_in) : '—'}</p>
            </div>
            <div>
              <p className={`${isClockedIn ? 'text-green-200' : 'text-blue-200'} mb-0.5`}>Clock Out</p>
              <p className="text-white font-medium">{today.clock_out ? formatTime(today.clock_out) : '—'}</p>
            </div>
          </div>

          {!isClockedOut && (
            <button
              onClick={handleClock}
              disabled={actionLoading}
              className="w-full bg-white/20 hover:bg-white/30 disabled:opacity-50 text-white font-semibold rounded-xl py-3 transition-colors"
            >
              {actionLoading ? 'Please wait…' : isClockedIn ? 'Clock Out' : 'Clock In'}
            </button>
          )}
        </div>

        {/* Monthly summary */}
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">{monthStr}</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Days Worked', value: summary.daysWorked, unit: 'days' },
              { label: 'OT Hours', value: summary.otHours, unit: 'hrs' },
              { label: 'Pending Claims', value: summary.pendingClaims, unit: 'claims' },
            ].map(stat => (
              <div key={stat.label} className="bg-slate-800 rounded-xl p-3 text-center">
                <p className="text-white text-xl font-bold">{stat.value}</p>
                <p className="text-slate-400 text-xs mt-0.5">{stat.unit}</p>
                <p className="text-slate-500 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">Quick Actions</p>
          <div className="space-y-2">
            <Link href="/driver/claim" className="flex items-center gap-4 bg-slate-800 hover:bg-slate-750 rounded-xl px-4 py-3.5 transition-colors group">
              <div className="bg-amber-500/10 p-2 rounded-lg">
                <DollarSign className="h-5 w-5 text-amber-400" />
              </div>
              <span className="text-white font-medium flex-1">Claim Allowance</span>
              <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
            </Link>
            <Link href="/driver/payslip" className="flex items-center gap-4 bg-slate-800 hover:bg-slate-750 rounded-xl px-4 py-3.5 transition-colors group">
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <FileText className="h-5 w-5 text-blue-400" />
              </div>
              <span className="text-white font-medium flex-1">View Payslip</span>
              <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
