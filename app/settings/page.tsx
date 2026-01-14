'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/app/components/DashboardLayout'

interface Table {
  id: string
  number: string
}

export default function SettingsPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [newTableNumber, setNewTableNumber] = useState('')
  const [resettingCustomers, setResettingCustomers] = useState(false)

  const fetchTables = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/tables')
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Failed to load tables')
        return
      }
      setTables(data.tables || [])
    } catch (err) {
      setError('Failed to load tables')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTables()
  }, [])

  const addTable = async () => {
    const trimmed = newTableNumber.trim()
    if (!trimmed) {
      setError('Table number is required')
      return
    }

    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: trimmed }),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Failed to add table')
        return
      }
      setTables((prev) => [...prev, data.table])
      setNewTableNumber('')
    } catch (err) {
      setError('Failed to add table')
    } finally {
      setSaving(false)
    }
  }

  const removeTable = async (tableId: string) => {
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`/api/tables/${tableId}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Failed to remove table')
        return
      }
      setTables((prev) => prev.filter((table) => table.id !== tableId))
    } catch (err) {
      setError('Failed to remove table')
    } finally {
      setSaving(false)
    }
  }

  const sortedTables = [...tables].sort((a, b) => parseInt(a.number) - parseInt(b.number))

  const resetCustomers = async () => {
    const confirmed = window.confirm('This will permanently delete all data for this restaurant (customers, bookings, orders, tables, and logs). Continue?')
    if (!confirmed) {
      return
    }

    setResettingCustomers(true)
    setError('')
    try {
      const response = await fetch('/api/customers/reset', { method: 'POST' })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Failed to reset customers')
        return
      }
    } catch (err) {
      setError('Failed to reset customers')
    } finally {
      setResettingCustomers(false)
    }
  }

  return (
    <DashboardLayout restaurantName="Restaurant">
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Settings</h2>
            <p className="text-slate-600">Manage core configuration for your restaurant</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Table Numbers</h3>
              <p className="text-sm text-slate-600">Add or remove tables used for bookings.</p>
            </div>
            <span className="text-xs text-slate-500">{tables.length} tables</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-slate-700 mb-2">New Table Number</label>
              <input
                type="text"
                value={newTableNumber}
                onChange={(e) => setNewTableNumber(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 bg-white"
                placeholder="e.g., 12"
              />
            </div>
            <button
              onClick={addTable}
              disabled={saving}
              className="px-5 py-3 rounded-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400"
            >
              {saving ? 'Saving...' : 'Add Table'}
            </button>
          </div>

          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

          {loading ? (
            <p className="text-sm text-slate-500">Loading tables...</p>
          ) : sortedTables.length === 0 ? (
            <p className="text-sm text-slate-500">No tables configured yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {sortedTables.map((table) => (
                <div key={table.id} className="flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-100">
                  <span className="text-slate-700 font-semibold">Table {table.number}</span>
                  <button
                    onClick={() => removeTable(table.id)}
                    className="text-slate-400 hover:text-red-600"
                    aria-label={`Remove table ${table.number}`}
                    disabled={saving}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6 mt-6">
          <div className="flex items-start justify-between mb-4">
            <div>
      <h3 className="text-lg font-bold text-red-700">Danger Zone</h3>
      <p className="text-sm text-slate-600">Reset all data for this restaurant.</p>
            </div>
          </div>
          <button
            onClick={resetCustomers}
            disabled={resettingCustomers}
            className="px-5 py-3 rounded-lg font-semibold bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400"
          >
          {resettingCustomers ? 'Resetting...' : 'Reset All Data'}
        </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
