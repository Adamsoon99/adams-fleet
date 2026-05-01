'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Truck, LayoutDashboard, Users, Clock, DollarSign, FileText, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase'

const NAV = [
  { href: '/boss/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/boss/drivers',    label: 'Drivers',    icon: Users },
  { href: '/boss/attendance', label: 'Attendance', icon: Clock },
  { href: '/boss/allowances', label: 'Allowances', icon: DollarSign },
  { href: '/boss/payroll',    label: 'Payroll',    icon: FileText },
]

export default function BossNav({ active }: { active: string }) {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="bg-slate-900 text-white">
      <div className="max-w-5xl mx-auto px-5 flex items-center h-14 gap-6">
        <div className="flex items-center gap-2 mr-4">
          <div className="bg-orange-500 p-1 rounded-md">
            <Truck className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-sm">Adam&apos;s Fleet</span>
        </div>

        <div className="flex items-center gap-1 flex-1 overflow-x-auto">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                active === label.toLowerCase()
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Link>
          ))}
        </div>

        <button
          onClick={handleLogout}
          className="text-slate-400 hover:text-white flex items-center gap-1 text-sm transition-colors ml-2 shrink-0"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </nav>
  )
}
