'use client'

import { useEffect, useState } from 'react'

type Booking = {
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

type UpcomingBookingsProps = {
  bookings: Booking[]
}

export default function UpcomingBookings({ bookings }: UpcomingBookingsProps) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>(bookings)
  const [loading, setLoading] = useState(false)
  const [showAllBookings, setShowAllBookings] = useState(false)
  const [allBookings, setAllBookings] = useState<Booking[]>([])
  const [allLoading, setAllLoading] = useState(false)

  useEffect(() => {
    setUpcomingBookings(bookings)
  }, [bookings])

  useEffect(() => {
    const fetchUpcoming = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/bookings/upcoming?limit=5')
        const data = await response.json()
        if (response.ok) {
          setUpcomingBookings(data.bookings || [])
        }
      } catch (error) {
        // Ignore refresh errors, keep last known data.
      } finally {
        setLoading(false)
      }
    }

    fetchUpcoming()
    const interval = setInterval(fetchUpcoming, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!showAllBookings) {
      return
    }

    const fetchAll = async () => {
      setAllLoading(true)
      try {
        const response = await fetch('/api/bookings/upcoming?limit=200')
        const data = await response.json()
        if (response.ok) {
          setAllBookings(data.bookings || [])
        }
      } catch (error) {
        setAllBookings([])
      } finally {
        setAllLoading(false)
      }
    }

    fetchAll()
  }, [showAllBookings])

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
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Upcoming Bookings</h3>
            <div className="flex items-center gap-3">
              {loading && <span className="text-xs text-slate-500">Updating…</span>}
              <button
                type="button"
                onClick={() => setShowAllBookings(true)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View all
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">People</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Table</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {upcomingBookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                    No upcoming bookings found
                  </td>
                </tr>
              ) : (
                upcomingBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {new Date(booking.bookingDate).toLocaleDateString()} at {booking.bookingTime}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                      {booking.firstName} {booking.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {booking.numberOfPeople}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {booking.tableNumber || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                        {getStatusLabel(booking.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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

      {showAllBookings && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowAllBookings(false)}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">All Upcoming Bookings</h3>
                <p className="text-xs text-slate-500">Future dates only</p>
              </div>
              <button
                onClick={() => setShowAllBookings(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {allLoading ? (
                <p className="text-sm text-slate-500">Loading bookings...</p>
              ) : allBookings.length === 0 ? (
                <p className="text-sm text-slate-500">No upcoming bookings found.</p>
              ) : (
                allBookings.map((booking) => (
                  <button
                    key={`all-${booking.id}`}
                    type="button"
                    onClick={() => setSelectedBooking(booking)}
                    className="w-full text-left rounded-lg border border-slate-200 px-4 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-slate-900">
                        {booking.firstName} {booking.lastName}
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusColor(booking.status)}`}>
                        {getStatusLabel(booking.status)}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {new Date(booking.bookingDate).toLocaleDateString()} at {booking.bookingTime}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {booking.numberOfPeople} {booking.numberOfPeople === 1 ? 'person' : 'people'}
                      {booking.tableNumber ? ` · Table ${booking.tableNumber}` : ''}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
