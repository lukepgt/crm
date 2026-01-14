'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/app/components/DashboardLayout'

interface Booking {
  id: string
  firstName: string
  lastName: string
  phone: string | null
  email: string | null
  numberOfPeople: number
  bookingDate: string
  bookingTime: string
  tableNumber: string | null
  specialEvent: string | null
  notes: string | null
  status: string
}

export default function FindBookingPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Booking[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (trimmed.length < 2) {
      setSearchResults([])
      setSearchError('')
      setSearching(false)
      return
    }

    const timer = setTimeout(() => {
      fetchSearchResults(trimmed)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const fetchSearchResults = async (query: string) => {
    setSearching(true)
    setSearchError('')
    try {
      const response = await fetch(`/api/bookings/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      if (!response.ok) {
        setSearchError(data.error || 'Failed to search bookings')
        setSearchResults([])
        return
      }
      setSearchResults(data.bookings || [])
    } catch (error) {
      setSearchError('Failed to search bookings')
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-700 border-green-200'
      case 'CANCELLED':
        return 'bg-red-100 text-red-700 border-red-200'
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'NO_SHOW':
        return 'bg-amber-100 text-amber-700 border-amber-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  const getStatusLabel = (status: string) => {
    if (status === 'CONFIRMED') {
      return 'BOOKED'
    }
    return status
  }

  return (
    <DashboardLayout restaurantName="Restaurant">
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Find a Booking</h2>
            <p className="text-slate-600">Search upcoming bookings by customer name</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Start typing a name..."
              className="w-full md:max-w-sm border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            {searching && (
              <span className="text-sm text-slate-500">Searching...</span>
            )}
            {searchError && (
              <span className="text-sm text-red-600">{searchError}</span>
            )}
          </div>
          {searchQuery.trim().length >= 2 && (
            <div className="mt-4">
              {searchResults.length === 0 && !searching ? (
                <p className="text-sm text-slate-500">No upcoming bookings found for that name.</p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {searchResults.map((booking) => (
                    <button
                      key={`search-${booking.id}`}
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900">
                          {booking.firstName} {booking.lastName}
                        </div>
                        <div className="text-sm text-slate-600">
                          {new Date(booking.bookingDate).toLocaleDateString()} at {booking.bookingTime}
                        </div>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {booking.numberOfPeople} {booking.numberOfPeople === 1 ? 'person' : 'people'}
                        {booking.tableNumber ? ` · Table ${booking.tableNumber}` : ''}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedBooking.firstName} {selectedBooking.lastName}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {new Date(selectedBooking.bookingDate).toLocaleDateString('en-GB', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })} at {selectedBooking.bookingTime}
                </p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap gap-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(selectedBooking.status)}`}>
                  {getStatusLabel(selectedBooking.status)}
                </span>
                {selectedBooking.specialEvent && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 border border-purple-200">
                    {selectedBooking.specialEvent}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Guests</p>
                  <p className="text-base font-semibold">{selectedBooking.numberOfPeople}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Table</p>
                  <p className="text-base font-semibold">{selectedBooking.tableNumber || 'Unassigned'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Phone</p>
                  <p className="text-base font-semibold">{selectedBooking.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Email</p>
                  <p className="text-base font-semibold">{selectedBooking.email || '—'}</p>
                </div>
              </div>

              {selectedBooking.notes && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">Notes</p>
                  <p className="text-sm text-slate-700">{selectedBooking.notes}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
