import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const time = searchParams.get('time')

    if (!date || !time) {
      return NextResponse.json({ error: 'Date and time are required' }, { status: 400 })
    }

    const startDate = new Date(date)
    startDate.setHours(0, 0, 0, 0)
    const endDate = new Date(date)
    endDate.setHours(23, 59, 59, 999)

    const tables = await prisma.table.findMany({
      where: { restaurantId: session.restaurantId },
      select: { number: true },
    })

    const tableNumbers = tables.map((table) => table.number)

    if (tableNumbers.length === 0) {
      return NextResponse.json({
        availableTables: [],
        unavailableTables: [],
      })
    }

    const bookings = await prisma.booking.findMany({
      where: {
        restaurantId: session.restaurantId,
        bookingDate: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          in: ['CONFIRMED', 'COMPLETED'],
        },
        tableNumber: {
          in: tableNumbers,
        },
      },
      select: {
        tableNumber: true,
        bookingTime: true,
      },
    })

    const requestedTimeMinutes = parseInt(time.split(':')[0]) * 60 + parseInt(time.split(':')[1])
    const blockedTables = new Set<string>()
    const bookingSoonTables = new Set<string>()
    const nextBookingByTable = new Map<string, { time: string; minutesUntil: number }>()

    for (const booking of bookings) {
      if (!booking.tableNumber) {
        continue
      }
      const existingTimeMinutes = parseInt(booking.bookingTime.split(':')[0]) * 60
        + parseInt(booking.bookingTime.split(':')[1])
      const timeDiff = Math.abs(requestedTimeMinutes - existingTimeMinutes)
      if (timeDiff === 0) {
        blockedTables.add(booking.tableNumber)
      }
      if (existingTimeMinutes > requestedTimeMinutes && existingTimeMinutes <= requestedTimeMinutes + 60) {
        bookingSoonTables.add(booking.tableNumber)
      }
      if (existingTimeMinutes > requestedTimeMinutes) {
        const minutesUntil = existingTimeMinutes - requestedTimeMinutes
        const current = nextBookingByTable.get(booking.tableNumber)
        if (!current || minutesUntil < current.minutesUntil) {
          nextBookingByTable.set(booking.tableNumber, {
            time: booking.bookingTime,
            minutesUntil,
          })
        }
      }
    }

    const availableTables = tableNumbers.filter((table) => !blockedTables.has(table))

    return NextResponse.json({
      availableTables,
      unavailableTables: Array.from(blockedTables),
      bookingSoonTables: Array.from(bookingSoonTables),
      nextBookingByTable: Object.fromEntries(nextBookingByTable),
    })
  } catch (error) {
    console.error('Availability check error:', error)
    return NextResponse.json({ error: 'Failed to check availability' }, { status: 500 })
  }
}
