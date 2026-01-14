'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

const sortOptions = [
  { label: 'Booking date (newest)', value: 'booking_newest' },
  { label: 'Booking date (oldest)', value: 'booking_oldest' },
  { label: 'Name (A-Z)', value: 'name_asc' },
  { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Visits (high to low)', value: 'visits_desc' },
  { label: 'Visits (low to high)', value: 'visits_asc' },
  { label: 'Spend (high to low)', value: 'spend_desc' },
  { label: 'Spend (low to high)', value: 'spend_asc' },
]

export default function CustomerSort() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)
  const [selectedSort, setSelectedSort] = useState(sortOptions[0].value)

  useEffect(() => {
    const sort = searchParams.get('sort') || sortOptions[0].value
    setSelectedSort(sort)
  }, [searchParams])

  const activeLabel =
    sortOptions.find(option => option.value === selectedSort)?.label || sortOptions[0].label

  const handleSortChange = (value: string) => {
    setSelectedSort(value)
    setIsOpen(false)

    const params = new URLSearchParams(searchParams.toString())
    if (value === sortOptions[0].value) {
      params.delete('sort')
    } else {
      params.set('sort', value)
    }

    const query = params.toString()
    router.push(query ? `?${query}` : '?')
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L15 12.414V17a1 1 0 01-.553.894l-4 2A1 1 0 019 19v-6.586L3.293 6.707A1 1 0 013 6V4z" />
        </svg>
        <span>{activeLabel}</span>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-lg shadow-lg z-20 py-2">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSortChange(option.value)}
                className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                  selectedSort === option.value
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {option.label}
                {selectedSort === option.value && (
                  <svg className="inline w-4 h-4 ml-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
