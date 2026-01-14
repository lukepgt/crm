'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Booking {
  id: string
  firstName: string
  lastName: string
  phone: string | null
  email: string | null
  numberOfPeople: number
  bookingTime: string
  tableNumber: string | null
  specialEvent: string | null
  notes: string | null
}

interface BookingFormProps {
  selectedDate: Date
  onClose: () => void
  onSuccess: () => void
  booking?: Booking | null
  initialData?: {
    bookingTime?: string
    tableNumber?: string
    numberOfPeople?: string
  }
}

export default function BookingForm({ selectedDate, onClose, onSuccess, booking, initialData }: BookingFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const isEditing = Boolean(booking)
  const [tables, setTables] = useState<string[]>([])
  const [tablesLoading, setTablesLoading] = useState(false)
  const [tablesError, setTablesError] = useState('')

  const defaultFormData = {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    numberOfPeople: '2',
    bookingTime: '19:00',
    tableNumber: '',
    specialEvent: '',
    notes: '',
  }

  const [formData, setFormData] = useState(defaultFormData)

  useEffect(() => {
    if (booking) {
      setFormData({
        firstName: booking.firstName,
        lastName: booking.lastName,
        phone: booking.phone || '',
        email: booking.email || '',
        numberOfPeople: booking.numberOfPeople.toString(),
        bookingTime: booking.bookingTime,
        tableNumber: booking.tableNumber || '',
        specialEvent: booking.specialEvent || '',
        notes: booking.notes || '',
      })
      return
    }

    if (initialData) {
      setFormData({
        ...defaultFormData,
        ...(initialData.bookingTime ? { bookingTime: initialData.bookingTime } : {}),
        ...(initialData.tableNumber ? { tableNumber: initialData.tableNumber } : {}),
        ...(initialData.numberOfPeople ? { numberOfPeople: initialData.numberOfPeople } : {}),
      })
      return
    }

    setFormData(defaultFormData)
  }, [booking, initialData])

  useEffect(() => {
    const fetchTables = async () => {
      setTablesLoading(true)
      setTablesError('')
      try {
        const response = await fetch('/api/tables')
        const data = await response.json()
        if (!response.ok) {
          setTablesError(data.error || 'Failed to load tables')
          return
        }
        const numbers = (data.tables || []).map((table: { number: string }) => table.number)
        setTables(numbers)
      } catch (err) {
        setTablesError('Failed to load tables')
      } finally {
        setTablesLoading(false)
      }
    }

    fetchTables()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(booking ? `/api/bookings/${booking.id}` : '/api/bookings', {
        method: booking ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          bookingDate: selectedDate.toISOString(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to save booking')
        return
      }

      onSuccess()
      onClose()
      router.refresh()
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const specialEvents = [
    { value: '', label: 'None' },
    { value: 'Birthday', label: 'Birthday' },
    { value: 'Anniversary', label: 'Anniversary' },
    { value: 'Business Meeting', label: 'Business Meeting' },
    { value: 'Celebration', label: 'Celebration' },
    { value: 'Other', label: 'Other' },
  ]

  const parseTimeToMinutes = (timeValue: string) => {
    const [hoursPart, minutesPart] = timeValue.split(':')
    const hours = Number.parseInt(hoursPart || '0', 10)
    const minutes = Number.parseInt(minutesPart || '0', 10)
    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return 0
    }
    return Math.min(1435, Math.max(0, hours * 60 + minutes))
  }

  const formatMinutesToTime = (minutes: number) => {
    const clamped = Math.min(1435, Math.max(0, minutes))
    const hours = Math.floor(clamped / 60)
    const mins = clamped % 60
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
  }

  const formatTimeLabel = (timeValue: string) => {
    const [hoursPart, minutesPart] = timeValue.split(':')
    const hours = Number.parseInt(hoursPart || '0', 10)
    const minutes = Number.parseInt(minutesPart || '0', 10)
    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return '12:00 AM'
    }
    const period = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 === 0 ? 12 : hours % 12
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`
  }

  const timeMinutes = parseTimeToMinutes(formData.bookingTime)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isEditing ? 'Edit Booking' : 'New Booking'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {selectedDate.toLocaleDateString('en-GB', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="John"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="+44 7123 456789"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="john@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Number of People <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={formData.numberOfPeople}
                onChange={(e) => setFormData({ ...formData, numberOfPeople: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Time <span className="text-red-500">*</span>
              </label>
              <div className="rounded-lg border border-slate-300 px-4 py-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500">Selected time</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatTimeLabel(formData.bookingTime)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1435"
                  step="15"
                  value={timeMinutes}
                  onChange={(e) => setFormData({ ...formData, bookingTime: formatMinutesToTime(Number(e.target.value)) })}
                  className="w-full accent-blue-500"
                  required
                />
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                  <span>12 AM</span>
                  <span>11:45 PM</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Table Number</label>
            <select
              value={formData.tableNumber}
              onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none bg-white"
            >
              <option value="">Unassigned</option>
              {(() => {
                const sortedTables = [...tables].sort((a, b) => parseInt(a) - parseInt(b))
                const withCurrent = formData.tableNumber && !sortedTables.includes(formData.tableNumber)
                  ? [formData.tableNumber, ...sortedTables]
                  : sortedTables

                if (tablesLoading) {
                  return (
                    <option value="" disabled>
                      Loading tables...
                    </option>
                  )
                }

                if (withCurrent.length === 0) {
                  return (
                    <option value="" disabled>
                      No tables configured
                    </option>
                  )
                }

                return withCurrent.map((table) => (
                  <option key={table} value={table}>
                    Table {table}
                  </option>
                ))
              })()}
            </select>
            <p className="mt-1 text-xs text-slate-500">Optional - Leave blank if not assigning a specific table</p>
            {tablesError && <p className="mt-1 text-xs text-red-600">{tablesError}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Special Event</label>
            <select
              value={formData.specialEvent}
              onChange={(e) => setFormData({ ...formData, specialEvent: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            >
              {specialEvents.map((event) => (
                <option key={event.value} value={event.value}>
                  {event.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
              placeholder="Dietary requirements, seating preferences, etc."
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/30"
            >
              {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
