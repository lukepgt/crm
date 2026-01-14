'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/app/components/DashboardLayout'
import BookingForm from '@/app/components/BookingForm'

interface Table {
  id: string
  number: string
}

export default function AvailabilityPage() {
  const [availabilityDate, setAvailabilityDate] = useState(() => new Date().toISOString().split('T')[0])
  const [availabilityTime, setAvailabilityTime] = useState('19:00')
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')
  const [availableTables, setAvailableTables] = useState<string[] | null>(null)
  const [unavailableTables, setUnavailableTables] = useState<string[] | null>(null)
  const [bookingSoonTables, setBookingSoonTables] = useState<string[] | null>(null)
  const [nextBookingByTable, setNextBookingByTable] = useState<Record<string, { time: string; minutesUntil: number }> | null>(null)
  const [selectedFreeTable, setSelectedFreeTable] = useState<string | null>(null)
  const [tables, setTables] = useState<Table[]>([])
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [showWalkInForm, setShowWalkInForm] = useState(false)
  const [walkInName, setWalkInName] = useState('')
  const [walkInError, setWalkInError] = useState('')
  const [walkInSaving, setWalkInSaving] = useState(false)

  const sortedTables = [...tables].sort((a, b) => parseInt(a.number) - parseInt(b.number))

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await fetch('/api/tables')
        const data = await response.json()
        if (response.ok) {
          setTables(data.tables || [])
        }
      } catch (error) {
        setTables([])
      }
    }

    fetchTables()
  }, [])

  const fetchAvailability = async () => {
    setAvailabilityLoading(true)
    setAvailabilityError('')
    try {
      const response = await fetch(`/api/bookings/availability?date=${availabilityDate}&time=${availabilityTime}`)
      const data = await response.json()
      if (!response.ok) {
        setAvailabilityError(data.error || 'Failed to check availability')
        return
      }
      setAvailableTables(data.availableTables || [])
      setUnavailableTables(data.unavailableTables || [])
      setBookingSoonTables(data.bookingSoonTables || [])
      setNextBookingByTable(data.nextBookingByTable || {})
      setSelectedFreeTable(null)
    } catch (error) {
      setAvailabilityError('Failed to check availability')
    } finally {
      setAvailabilityLoading(false)
    }
  }

  const handleWalkInSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setWalkInError('')

    const name = walkInName.trim()
    if (!name) {
      setWalkInError('Customer name is required')
      return
    }

    if (!selectedFreeTable) {
      setWalkInError('Please select a free table first')
      return
    }

    const [firstName, ...rest] = name.split(' ')
    const lastName = rest.join(' ').trim() || 'Walk-in'

    setWalkInSaving(true)
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          numberOfPeople: '1',
          bookingDate: `${availabilityDate}T00:00:00`,
          bookingTime: availabilityTime,
          tableNumber: selectedFreeTable,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        setWalkInError(data.error || 'Failed to create walk-in booking')
        return
      }
      setShowWalkInForm(false)
      setWalkInName('')
      await fetchAvailability()
    } catch (error) {
      setWalkInError('Failed to create walk-in booking')
    } finally {
      setWalkInSaving(false)
    }
  }

  return (
    <DashboardLayout restaurantName="Restaurant">
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Availability Checker</h2>
            <p className="text-slate-600">Find free tables for a specific date and time</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Date</label>
              <input
                type="date"
                value={availabilityDate}
                onChange={(e) => setAvailabilityDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Time</label>
              <input
                type="time"
                value={availabilityTime}
                onChange={(e) => setAvailabilityTime(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 bg-white"
              />
            </div>
            <div>
              <button
                onClick={fetchAvailability}
                disabled={availabilityLoading}
                className="w-full px-4 py-3 rounded-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400"
              >
                {availabilityLoading ? 'Checking...' : 'Check Availability'}
              </button>
            </div>
          </div>
          {availabilityError && (
            <p className="mt-4 text-sm text-red-600">{availabilityError}</p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Free Tables</h3>
              <span className="text-sm text-slate-500">{availableTables ? availableTables.length : 0}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(availableTables || []).length === 0 ? (
                <span className="text-slate-500">No free tables yet</span>
              ) : (
                (availableTables || [])
                  .sort((a, b) => parseInt(a) - parseInt(b))
                  .map((table) => {
                    const isBookingSoon = (bookingSoonTables || []).includes(table)
                    const isSelected = selectedFreeTable === table
                    return (
                      <button
                        type="button"
                        key={`free-${table}`}
                        onClick={() => setSelectedFreeTable(isSelected ? null : table)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold transition-colors ${
                          isSelected
                            ? 'bg-green-200 text-green-900'
                            : 'bg-green-100 text-green-800 hover:bg-green-200'
                        }`}
                      >
                        {table}
                        {isBookingSoon && (
                          <span
                            className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-amber-900"
                            title="Booking coming soon"
                          >
                            !
                          </span>
                        )}
                      </button>
                    )
                  })
              )}
            </div>
            {selectedFreeTable && (
              <div className="mt-3 space-y-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  {nextBookingByTable?.[selectedFreeTable]
                    ? (() => {
                      const nextBooking = nextBookingByTable[selectedFreeTable]
                      const hours = Math.floor(nextBooking.minutesUntil / 60)
                      const minutes = nextBooking.minutesUntil % 60
                      const timeParts = []
                      if (hours > 0) {
                        timeParts.push(`${hours}h`)
                      }
                      timeParts.push(`${minutes}m`)
                      return `Table ${selectedFreeTable} is free for ${timeParts.join(' ')}. Next booking at ${nextBooking.time}.`
                    })()
                    : `Table ${selectedFreeTable} has no more bookings today.`}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowBookingForm(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                  >
                    Create a booking for table {selectedFreeTable}?
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWalkInForm(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
                  >
                    Walk-in for table {selectedFreeTable}?
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Booked Tables</h3>
              <span className="text-sm text-slate-500">{unavailableTables ? unavailableTables.length : 0}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(unavailableTables || []).length === 0 ? (
                <span className="text-slate-500">No booked tables yet</span>
              ) : (
                (unavailableTables || [])
                  .sort((a, b) => parseInt(a) - parseInt(b))
                  .map((table) => (
                    <span key={`booked-${table}`} className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">
                      {table}
                    </span>
                  ))
              )}
            </div>
          </div>
        </div>

        {!availableTables && !unavailableTables && (
          <div className="mt-6 text-sm text-slate-500">
            Tables configured: {sortedTables.map((table) => table.number).join(', ')}
          </div>
        )}

      </div>

      {showBookingForm && selectedFreeTable && (
        <BookingForm
          selectedDate={new Date(`${availabilityDate}T00:00:00`)}
          onClose={() => setShowBookingForm(false)}
          onSuccess={() => {
            fetchAvailability()
            setShowBookingForm(false)
          }}
          initialData={{
            bookingTime: availabilityTime,
            tableNumber: selectedFreeTable,
          }}
        />
      )}

      {showWalkInForm && selectedFreeTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Add Walk-in</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Table {selectedFreeTable} · {availabilityDate} at {availabilityTime}
                </p>
              </div>
              <button
                onClick={() => setShowWalkInForm(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleWalkInSubmit} className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Customer name</label>
                <input
                  type="text"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  autoFocus
                />
                {walkInError && <p className="mt-2 text-sm text-red-600">{walkInError}</p>}
              </div>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowWalkInForm(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={walkInSaving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-400"
                >
                  {walkInSaving ? 'Saving...' : 'Add walk-in'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
