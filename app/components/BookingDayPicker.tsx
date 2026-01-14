'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

type BookingDayPickerProps = {
  defaultDay: string
}

export default function BookingDayPicker({ defaultDay }: BookingDayPickerProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedDay, setSelectedDay] = useState(defaultDay)
  const [todayValue, setTodayValue] = useState(defaultDay)

  useEffect(() => {
    setSelectedDay(searchParams.get('day') || defaultDay)
  }, [searchParams, defaultDay])

  useEffect(() => {
    const today = new Date()
    const year = today.getFullYear()
    const month = `${today.getMonth() + 1}`.padStart(2, '0')
    const day = `${today.getDate()}`.padStart(2, '0')
    setTodayValue(`${year}-${month}-${day}`)
  }, [])

  const handleChange = (value: string) => {
    setSelectedDay(value)
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('day', value)
    } else {
      params.delete('day')
    }
    const query = params.toString()
    router.push(query ? `?${query}` : '?')
  }

  const addDays = (dateValue: string, offset: number) => {
    const base = new Date(`${dateValue}T00:00:00`)
    base.setDate(base.getDate() + offset)
    const year = base.getFullYear()
    const month = `${base.getMonth() + 1}`.padStart(2, '0')
    const day = `${base.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return (
    <div className="flex items-center gap-2">
      <div className="inline-flex rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-600">
        <button
          type="button"
          onClick={() => handleChange(addDays(todayValue, -1))}
          className="px-2 py-1 hover:bg-slate-50"
        >
          Yesterday
        </button>
        <div className="w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => handleChange(todayValue)}
          className="px-2 py-1 hover:bg-slate-50"
        >
          Today
        </button>
        <div className="w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => handleChange(addDays(todayValue, 1))}
          className="px-2 py-1 hover:bg-slate-50"
        >
          Tomorrow
        </button>
      </div>
      <input
        type="date"
        className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700"
        value={selectedDay}
        onChange={(event) => handleChange(event.target.value)}
      />
    </div>
  )
}
