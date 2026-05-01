'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Clock, DollarSign, CheckSquare, AlertCircle } from 'lucide-react'
import BossNav from '@/components/BossNav'

interface DashboardData {
  totalDrivers: number
  clockedInToday: number
  notClockedIn: string[]
  pendingAllowances: number
  currentMonth: string
}

export default function BossDashboard() {
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/boss/dashboard')
    if (res.status === 401) { router.push('/boss/login'); return }
    const d = await res.json()
    setData(d)
    setLoading(false)
  }, [router])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
      </main>
    )
  }

  if (!data) return null

  const absentCount = data.totalDrivers - data.clockedInToday

  return (
    <main className="min-h-screen bg-slate-50">
      <BossNav active="dashboard" />

      <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">
        <div>
          <h1 className="text-slate-900 text-2xl font-bold">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">{data.currentMonth} · Today&apos;s overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Users className="h-5 w-5 text-blue-600" />} bg="bg-blue-50" label="Total Drivers" value={data.totalDrivers} />
          <StatCard icon={<Clock className="h-5 w-5 text-green-600" />} bg="bg-green-50" label="Clocked In" value={data.clockedInToday} />
          <StatCard icon={<AlertCircle className="h-5 w-5 text-red-500" />} bg="bg-red-50" label="Not Yet In" value={absentCount} />
          <StatCard icon={<DollarSign className="h-5 w-5 text-amber-600" />} bg="bg-amber-50" label="Pending Claims" value={data.pendingAllowances} />
        </div>

        {/* Attendance breakdown */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Today&apos;s Attendance</h2>
            <span className="text-sm text-slate-500">{data.clockedInToday}/{data.totalDrivers} drivers</span>
          </div>

          {/* Progress bar */}
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: data.totalDrivers > 0 ? `${(data.clockedInToday / data.totalDrivers) * 100}%` : '0%' }}
            />
          </div>

          {data.notClockedIn.length > 0 ? (
            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-2">Not clocked in yet</p>
              <div className="flex flex-wrap gap-2">
                {data.notClockedIn.map(name => (
                  <span key={name} className="bg-red-50 text-red-700 border border-red-100 rounded-full px-3 py-1 text-xs font-medium">
                    {name}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-600">
              <CheckSquare className="h-4 w-4" />
              <span className="text-sm font-medium">All drivers clocked in!</span>
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { href: '/boss/allowances', label: 'Review Allowance Claims', count: data.pendingAllowances, color: 'orange' },
            { href: '/boss/attendance', label: 'Edit Attendance', count: null, color: 'blue' },
            { href: '/boss/payroll', label: 'View Payroll', count: null, color: 'green' },
          ].map(item => (
            <a
              key={item.href}
              href={item.href}
              className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-4 flex items-center justify-between hover:shadow-md transition-shadow group"
            >
              <span className="text-slate-700 font-medium text-sm">{item.label}</span>
              {item.count !== null && item.count > 0 && (
                <span className="bg-orange-100 text-orange-700 rounded-full px-2 py-0.5 text-xs font-bold">{item.count}</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </main>
  )
}

function StatCard({ icon, bg, label, value }: { icon: React.ReactNode; bg: string; label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className={`${bg} p-2 rounded-lg w-fit mb-3`}>{icon}</div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-slate-500 text-xs mt-0.5">{label}</p>
    </div>
  )
}
