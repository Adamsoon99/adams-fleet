'use client'

import Link from 'next/link'
import { Truck, BarChart3, Shield } from 'lucide-react'

export default function RoleSelector() {
  return (
    <main className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
      {/* Logo */}
      <div className="mb-14 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="bg-orange-500 p-3 rounded-2xl">
            <Truck className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Adam&apos;s Fleet</h1>
        </div>
        <p className="text-slate-400 text-base">Driver management &amp; payroll</p>
      </div>

      {/* Role cards */}
      <div className="w-full max-w-sm space-y-4">
        <Link
          href="/driver/login"
          className="flex items-center gap-5 bg-white hover:bg-slate-50 active:bg-slate-100 rounded-2xl px-6 py-5 shadow-lg transition-all duration-150 group"
        >
          <div className="bg-blue-100 p-3 rounded-xl group-hover:bg-blue-200 transition-colors">
            <Truck className="h-7 w-7 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-slate-900 font-semibold text-lg">I&apos;m a Driver</p>
            <p className="text-slate-500 text-sm">Clock in, claim allowances, view payslip</p>
          </div>
          <svg className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>

        <Link
          href="/boss/login"
          className="flex items-center gap-5 bg-white hover:bg-slate-50 active:bg-slate-100 rounded-2xl px-6 py-5 shadow-lg transition-all duration-150 group"
        >
          <div className="bg-orange-100 p-3 rounded-xl group-hover:bg-orange-200 transition-colors">
            <BarChart3 className="h-7 w-7 text-orange-600" />
          </div>
          <div className="flex-1">
            <p className="text-slate-900 font-semibold text-lg">I&apos;m the Boss</p>
            <p className="text-slate-500 text-sm">View payroll, manage drivers, approve claims</p>
          </div>
          <svg className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      <div className="mt-10 flex items-center gap-2 text-slate-600 text-xs">
        <Shield className="h-3.5 w-3.5" />
        <span>Secure payroll management</span>
      </div>
    </main>
  )
}
