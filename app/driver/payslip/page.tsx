'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronDown } from 'lucide-react'
import Link from 'next/link'

interface PayslipData {
  month: number
  year: number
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

function fmt(n: number) {
  return n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function DriverPayslip() {
  const router = useRouter()
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [payslip, setPayslip] = useState<PayslipData | null>(null)
  const [driverName, setDriverName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/driver/payslip?month=${month}&year=${year}`)
      .then(res => {
        if (res.status === 401) { router.push('/driver/login'); return null }
        return res.json()
      })
      .then(data => {
        if (data) {
          setPayslip(data.payslip)
          setDriverName(data.driverName)
        }
      })
      .finally(() => setLoading(false))
  }, [month, year, router])

  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years = [now.getFullYear() - 1, now.getFullYear()]

  return (
    <main className="min-h-screen bg-slate-900 pb-8">
      <div className="bg-slate-800 border-b border-slate-700 px-5 py-4 flex items-center gap-3">
        <Link href="/driver/home" className="text-slate-400 hover:text-white transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-white font-semibold text-lg">My Payslip</h1>
      </div>

      <div className="px-5 pt-5 space-y-5">
        {/* Month/Year picker */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <select
              value={month}
              onChange={e => setMonth(Number(e.target.value))}
              className="w-full appearance-none bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 pr-10"
            >
              {months.map(m => <option key={m} value={m}>{MONTHS[m - 1]}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative w-28">
            <select
              value={year}
              onChange={e => setYear(Number(e.target.value))}
              className="w-full appearance-none bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 pr-10"
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          </div>
        ) : payslip ? (
          <>
            {/* Header */}
            <div className="bg-blue-600 rounded-2xl p-5">
              <p className="text-blue-200 text-sm">Adam&apos;s Fleet</p>
              <p className="text-white font-bold text-xl mt-1">{driverName}</p>
              <p className="text-blue-200 text-sm">{MONTHS[month - 1]} {year}</p>
              <div className="mt-4 pt-4 border-t border-blue-500">
                <p className="text-blue-200 text-xs">Net Pay</p>
                <p className="text-white text-3xl font-bold">RM {fmt(payslip.total)}</p>
              </div>
            </div>

            {/* Breakdown */}
            <div className="bg-slate-800 rounded-2xl divide-y divide-slate-700">
              <Row label="Base Salary" value={`RM ${fmt(payslip.baseSalary)}`} />
              <Row label={`OT Pay (${payslip.otHours} hrs)`} value={`+ RM ${fmt(payslip.otPay)}`} positive />
              <Row label="Approved Allowances" value={`+ RM ${fmt(payslip.allowances)}`} positive />
              {payslip.absentDays > 0 && (
                <Row label={`Absent Deduction (${payslip.absentDays} days)`} value={`− RM ${fmt(payslip.absentDeduction)}`} negative />
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-xs">Days Worked</p>
                <p className="text-white text-xl font-bold mt-1">{payslip.daysWorked}</p>
              </div>
              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-xs">OT Hours</p>
                <p className="text-white text-xl font-bold mt-1">{payslip.otHours}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-slate-400">No payslip data for this period.</p>
          </div>
        )}
      </div>
    </main>
  )
}

function Row({ label, value, positive, negative }: { label: string; value: string; positive?: boolean; negative?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <span className="text-slate-300 text-sm">{label}</span>
      <span className={`font-medium text-sm ${positive ? 'text-green-400' : negative ? 'text-red-400' : 'text-white'}`}>
        {value}
      </span>
    </div>
  )
}
