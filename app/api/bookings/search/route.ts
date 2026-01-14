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
    const query = (searchParams.get('q') || '').trim()

    if (!query) {
      return NextResponse.json({ bookings: [] })
    }

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const bookings = await prisma.booking.findMany({
      where: {
        restaurantId: session.restaurantId,
        bookingDate: {
          gte: todayStart,
        },
        OR: [
          { firstName: { contains: query, mode: 'insensitive' } },
          { lastName: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: [
        { bookingDate: 'asc' },
        { bookingTime: 'asc' },
      ],
      take: 20,
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Booking search error:', error)
    return NextResponse.json({ error: 'Failed to search bookings' }, { status: 500 })
  }
}
