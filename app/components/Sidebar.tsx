'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import LogoutButton from './LogoutButton'
import logo from '@/logo/logo.only.png'

interface SidebarProps {
  restaurantName: string
}

export default function Sidebar({ restaurantName }: SidebarProps) {
  const pathname = usePathname()
  const [analyticsOpen, setAnalyticsOpen] = useState(true)
  const [bookingsOpen, setBookingsOpen] = useState(true)
  const [customersOpen, setCustomersOpen] = useState(true)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)

  const isActive = (path: string) => pathname === path
  const adminEmail = 'luke.prof@outlook.com'

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch('/api/auth/session')
        const data = await response.json()
        const email = data?.session?.email?.trim()?.toLowerCase()
        setIsAdmin(email === adminEmail)
      } catch (error) {
        setIsAdmin(false)
      }
    }

    fetchSession()
  }, [])

  return (
    <div className="h-screen w-64 bg-white border-r border-slate-200 flex flex-col">
      {/* Logo & Restaurant Name */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0 bg-white">
            <Image src={logo} alt="CRM logo" className="w-full h-full object-cover scale-[2]" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-slate-900 truncate">{restaurantName}</h1>
            <p className="text-xs text-slate-500">CRM Dashboard</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        {isAdmin === true ? (
          <div className="space-y-1">
            <Link
              href="/admin/restaurants"
              className={`flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive('/admin/restaurants')
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m-7 4h8a2 2 0 002-2V6a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Admin Overview</span>
            </Link>
          </div>
        ) : isAdmin === false ? (
          <div className="space-y-1">
          {/* Dashboard Section */}
          <div>
            <button
              onClick={() => setAnalyticsOpen(!analyticsOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Analytics</span>
              </div>
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${analyticsOpen ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {analyticsOpen && (
              <div className="ml-6 mt-1 space-y-1">
                <Link
                  href="/dashboard"
                  className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive('/dashboard')
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Overview
                </Link>
              </div>
            )}
          </div>

          {/* Bookings Section */}
          <div>
            <button
              onClick={() => setBookingsOpen(!bookingsOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Bookings</span>
              </div>
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${bookingsOpen ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {bookingsOpen && (
              <div className="ml-6 mt-1 space-y-1">
                <Link
                  href="/bookings"
                  className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive('/bookings')
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Booking Calendar
                </Link>
                <Link
                  href="/bookings/find"
                  className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive('/bookings/find')
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Find a Booking
                </Link>
                <Link
                  href="/availability"
                  className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive('/availability')
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Availability Checker
                </Link>
              </div>
            )}
          </div>

          {/* Customers Section */}
          <div>
            <button
              onClick={() => setCustomersOpen(!customersOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Customers</span>
              </div>
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${customersOpen ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {customersOpen && (
              <div className="ml-6 mt-1 space-y-1">
                <Link
                  href="/customers"
                  className={`block px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive('/customers')
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Customers
                </Link>
              </div>
            )}
          </div>

          {/* Settings Section */}
          <div>
            <Link
              href="/settings"
              className="flex items-center space-x-3 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Settings</span>
            </Link>
          </div>
          </div>
        ) : null}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-200">
        <LogoutButton />
      </div>
    </div>
  )
}
