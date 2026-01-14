import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limitParam = searchParams.get('limit')
    const limit = limitParam ? Number.parseInt(limitParam, 10) : 5
    const safeLimit = Number.isNaN(limit) ? 5 : Math.min(Math.max(limit, 1), 200)

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const bookings = await prisma.booking.findMany({
      where: {
        restaurantId: session.restaurantId,
        bookingDate: {
          gte: todayStart,
        },
      },
      orderBy: [
        { bookingDate: 'asc' },
        { bookingTime: 'asc' },
      ],
      take: safeLimit,
    })

    return NextResponse.json({
      bookings: bookings.map((booking) => ({
        ...booking,
        bookingDate: booking.bookingDate.toISOString(),
      })),
    })
  } catch (error) {
    console.error('Fetch upcoming bookings error:', error)
    return NextResponse.json({ error: 'Failed to fetch upcoming bookings' }, { status: 500 })
  }
}
