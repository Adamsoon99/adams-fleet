'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Pencil, X, Check } from 'lucide-react'
import BossNav from '@/components/BossNav'

interface Driver { id: string; name: string }
interface AttRow { driver_id: string; date: string; clock_in: string | null; clock_out: string | null; is_public_holiday: boolean; manual_edit: boolean }

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toISOString().slice(0, 16)
}
function toISO(local: string): string | null {
  if (!local) return null
  return new Date(local).toISOString()
}
function fmt(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit', hour12: true })
}
function hoursWorked(ci: string | null, co: string | null) {
  if (!ci || !co) return '—'
  const h = (new Date(co).getTime() - new Date(ci).getTime()) / 3_600_000
  return `${h.toFixed(1)}h`
}

export default function AttendancePage() {
  const router = useRouter()
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [attendance, setAttendance] = useState<AttRow[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<{ driverId: string; date: string } | null>(null)
  const [editForm, setEditForm] = useState({ clock_in: '', clock_out: '', is_public_holiday: false })
  const [saving, setSaving] = useState(false)

  const daysInMonth = new Date(year, month, 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const years = [now.getFullYear() - 1, now.getFullYear()]

  const fetchData = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/boss/attendance?month=${month}&year=${year}`)
    if (res.status === 401) { router.push('/boss/login'); return }
    const d = await res.json()
    setDrivers(d.drivers)
    setAttendance(d.attendance)
    setLoading(false)
  }, [month, year, router])

  useEffect(() => { fetchData() }, [fetchData])

  function getRow(driverId: string, day: number): AttRow | undefined {
    const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return attendance.find(a => a.driver_id === driverId && a.date === date)
  }

  function startEdit(driverId: string, day: number) {
    const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const row = getRow(driverId, day)
    setEditing({ driverId, date })
    setEditForm({
      clock_in: toLocalInput(row?.clock_in ?? null),
      clock_out: toLocalInput(row?.clock_out ?? null),
      is_public_holiday: row?.is_public_holiday ?? false,
    })
  }

  async function saveEdit() {
    if (!editing) return
    setSaving(true)
    await fetch('/api/boss/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        driver_id: editing.driverId,
        date: editing.date,
        clock_in: toISO(editForm.clock_in),
        clock_out: toISO(editForm.clock_out),
        is_public_holiday: editForm.is_public_holiday,
      }),
    })
    setEditing(null)
    setSaving(false)
    fetchData()
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <BossNav active="attendance" />

      <div className="max-w-full px-5 py-6">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-slate-900 text-2xl font-bold flex-1">Attendance</h1>
          <div className="relative">
            <select value={month} onChange={e => setMonth(Number(e.target.value))} className="appearance-none bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-orange-400 pr-8">
              {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select value={year} onChange={e => setYear(Number(e.target.value))} className="appearance-none bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-orange-400 pr-8">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="h-8 w-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm bg-white">
            <table className="text-xs min-w-max">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-4 py-3 text-slate-500 font-medium sticky left-0 bg-white z-10 min-w-32">Driver</th>
                  {days.map(d => (
                    <th key={d} className="px-2 py-3 text-slate-500 font-medium text-center min-w-16">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {drivers.map(driver => (
                  <tr key={driver.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900 sticky left-0 bg-white border-r border-slate-100">{driver.name}</td>
                    {days.map(day => {
                      const row = getRow(driver.id, day)
                      const isToday = new Date().toISOString().startsWith(`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`)
                      return (
                        <td key={day} className={`px-2 py-3 text-center relative group ${isToday ? 'bg-blue-50' : ''}`}>
                          {row?.clock_in ? (
                            <div className={`inline-flex flex-col items-center ${row.is_public_holiday ? 'text-orange-600' : 'text-green-700'}`}>
                              <span>{fmt(row.clock_in)}</span>
                              <span className="text-slate-400">{fmt(row.clock_out)}</span>
                              <span className="font-medium">{hoursWorked(row.clock_in, row.clock_out)}</span>
                            </div>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                          <button
                            onClick={() => startEdit(driver.id, day)}
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-slate-700 transition-opacity"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Edit Attendance</h2>
              <button onClick={() => setEditing(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <p className="text-slate-500 text-sm">{drivers.find(d => d.id === editing.driverId)?.name} · {editing.date}</p>
            <div className="space-y-3">
              {(['clock_in', 'clock_out'] as const).map(field => (
                <div key={field}>
                  <label className="block text-slate-600 text-sm mb-1 capitalize">{field.replace('_', ' ')}</label>
                  <input
                    type="datetime-local"
                    value={editForm[field]}
                    onChange={e => setEditForm(f => ({ ...f, [field]: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                  />
                </div>
              ))}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.is_public_holiday}
                  onChange={e => setEditForm(f => ({ ...f, is_public_holiday: e.target.checked }))}
                  className="rounded border-slate-300"
                />
                <span className="text-slate-700 text-sm">Public Holiday (2× pay)</span>
              </label>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setEditing(null)} className="flex-1 border border-slate-200 text-slate-700 rounded-xl py-2.5 text-sm font-medium hover:bg-slate-50">Cancel</button>
              <button onClick={saveEdit} disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-medium">
                {saving ? 'Saving…' : <><Check className="h-4 w-4 inline mr-1" />Save</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
