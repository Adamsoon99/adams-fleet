'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Download, Lock, Unlock } from 'lucide-react'
import BossNav from '@/components/BossNav'

interface PayrollRow {
  driverId: string
  driverName: string
  baseSalary: number
  daysWorked: number
  otHours: number
  otPay: number
  allowances: number
  absentDays: number
  absentDeduction: number
  total: number
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

function fmt(n: number) { return n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

export default function PayrollPage() {
  const router = useRouter()
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [payroll, setPayroll] = useState<PayrollRow[]>([])
  const [period, setPeriod] = useState<{ locked_at: string | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [locking, setLocking] = useState(false)

  const fetchPayroll = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/boss/payroll?month=${month}&year=${year}`)
    if (res.status === 401) { router.push('/boss/login'); return }
    const d = await res.json()
    setPayroll(d.payroll)
    setPeriod(d.period)
    setLoading(false)
  }, [month, year, router])

  useEffect(() => { fetchPayroll() }, [fetchPayroll])

  async function toggleLock() {
    setLocking(true)
    const action = period?.locked_at ? 'unlock' : 'lock'
    await fetch('/api/boss/payroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, year, action }),
    })
    setLocking(false)
    fetchPayroll()
  }

  function exportCSV() {
    const headers = ['Driver','Days Worked','OT Hours','Base Salary','OT Pay','Allowances','Absent Deduction','Total']
    const rows = payroll.map(r => [
      r.driverName, r.daysWorked, r.otHours,
      r.baseSalary, r.otPay, r.allowances, r.absentDeduction, r.total
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `adams-fleet-payroll-${year}-${String(month).padStart(2,'0')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const grandTotal = payroll.reduce((sum, r) => sum + r.total, 0)
  const isLocked = !!period?.locked_at

  return (
    <main className="min-h-screen bg-slate-50">
      <BossNav active="payroll" />

      <div className="max-w-6xl mx-auto px-5 py-6">
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <h1 className="text-slate-900 text-2xl font-bold flex-1">Payroll</h1>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select value={month} onChange={e => setMonth(Number(e.target.value))} className="appearance-none bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-orange-400 pr-8">
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select value={year} onChange={e => setYear(Number(e.target.value))} className="appearance-none bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-orange-400 pr-8">
                {[now.getFullYear() - 1, now.getFullYear()].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <button onClick={exportCSV} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl px-4 py-2 text-sm font-medium transition-colors">
            <Download className="h-4 w-4" /> Export CSV
          </button>

          <button
            onClick={toggleLock}
            disabled={locking}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
              isLocked
                ? 'bg-amber-100 hover:bg-amber-200 text-amber-700'
                : 'bg-slate-900 hover:bg-slate-700 text-white'
            }`}
          >
            {isLocked ? <><Unlock className="h-4 w-4" /> Unlock</> : <><Lock className="h-4 w-4" /> Lock Period</>}
          </button>
        </div>

        {isLocked && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-amber-700 text-sm mb-4 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Payroll locked on {new Date(period!.locked_at!).toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-8 w-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" /></div>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full min-w-max">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Driver','Days','OT Hrs','Base Salary','OT Pay','Allowances','Absent Ded.','Total Pay'].map(h => (
                      <th key={h} className={`px-4 py-3 text-slate-500 text-xs font-medium uppercase tracking-wide ${h === 'Driver' ? 'text-left' : 'text-right'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {payroll.map(r => (
                    <tr key={r.driverId} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5 font-medium text-slate-900">{r.driverName}</td>
                      <td className="px-4 py-3.5 text-right text-slate-600">{r.daysWorked}</td>
                      <td className="px-4 py-3.5 text-right text-slate-600">{r.otHours}</td>
                      <td className="px-4 py-3.5 text-right text-slate-700">RM {fmt(r.baseSalary)}</td>
                      <td className="px-4 py-3.5 text-right text-green-600">+ RM {fmt(r.otPay)}</td>
                      <td className="px-4 py-3.5 text-right text-green-600">+ RM {fmt(r.allowances)}</td>
                      <td className="px-4 py-3.5 text-right text-red-500">− RM {fmt(r.absentDeduction)}</td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900">RM {fmt(r.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50">
                    <td colSpan={7} className="px-4 py-3.5 font-semibold text-slate-700">Grand Total</td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 text-base">RM {fmt(grandTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
